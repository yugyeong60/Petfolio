package com.ssafy.petfolio.domain.user.service;

import com.ssafy.petfolio.domain.user.dto.request.CardLinkRequest;
import com.ssafy.petfolio.domain.user.dto.response.CardSimpleResponse;
import com.ssafy.petfolio.domain.user.dto.response.SsafyCardListResponse;
import com.ssafy.petfolio.domain.user.entity.Card;
import com.ssafy.petfolio.domain.user.entity.User;
import com.ssafy.petfolio.domain.user.repository.CardRepository;
import com.ssafy.petfolio.domain.user.repository.UserRepository;
import com.ssafy.petfolio.global.common.SsafyApiClient;
import com.ssafy.petfolio.global.exception.BusinessException;
import com.ssafy.petfolio.global.common.response.code.GlobalErrorCode;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CardService {

    private final CardRepository cardRepository;
    private final UserRepository userRepository;
    private final SsafyApiClient ssafyApiClient;

    @Transactional
    public void linkCard(Integer userId, CardLinkRequest request) {
        // 1. 유저 조회 및 userKey 획득
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.USER_NOT_FOUND));

        String userKey = user.getUserTokens();

        // 2. SSAFY 카드 목록 조회
        SsafyCardListResponse response = ssafyApiClient.inquireSignUpCreditCardList(userKey);

        if (!"H0000".equals(response.getHeader().getResponseCode())) {
            throw new BusinessException(GlobalErrorCode.INTERNAL_SERVER_ERROR);
        }

        // 3. 사용자가 입력한 카드번호/CVC가 실제 목록에 있는지 검증
        SsafyCardListResponse.Rec matchedCard = response.getRec().stream()
                .filter(c -> c.getCardNo().equals(request.getCardNo())
                        && c.getCvc().equals(request.getCvc()))
                .findFirst()
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.INVALID_CARD_INFO));

        // 4. 보안 마스킹 처리 (앞 12자리 + ****)
        String maskedCardNo = matchedCard.getCardNo().substring(0, 12) + "****";

        // 5. DB 저장
        Card newCard = Card.builder()
                .user(user)
                .cardNo(maskedCardNo)
                .cardName(matchedCard.getCardName())
                .cvc(matchedCard.getCvc()) // 원래 DB 저장 안하는게 맞지만 나중에 결제API 쏠때 필요할수도 있으니 우선 유지
                .cardIssuerName(matchedCard.getCardIssuerName())
                .cardUniqueNo(matchedCard.getCardUniqueNo())
                .build();

        cardRepository.save(newCard);
    }

    public List<CardSimpleResponse> getMyCards(Integer userId) {
        return cardRepository.findByUserId(userId).stream()
                .map(card -> new CardSimpleResponse(
                        card.getId(),
                        card.getCardIssuerName(),
                        card.getCardName(),
                        maskCardNumber(card.getCardNo())
                ))
                .toList();
    }

    // 마스킹 로직
    private String maskCardNumber(String cardNo) {
        if (cardNo == null || cardNo.isBlank()) {
            return "";
        }

        String cleanNo = cardNo.replaceAll("[^0-9]", "");

        if (cleanNo.length() < 15) {
            return cardNo;
        }

        // 3. 앞 4자리 - **** - **** - 뒤 4자리
        return cleanNo.substring(0, 4) + "-****-****-" + cleanNo.substring(cleanNo.length() - 4);
    }
}
