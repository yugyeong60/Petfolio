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
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.USER_NOT_FOUND));

        String userKey = user.getUserTokens();

        SsafyCardListResponse response = ssafyApiClient.inquireSignUpCreditCardList(userKey);

        if (!"H0000".equals(response.getHeader().getResponseCode())) {
            throw new BusinessException(GlobalErrorCode.INTERNAL_SERVER_ERROR);
        }

        SsafyCardListResponse.Rec matchedCard = response.getRec().stream()
                .filter(c -> c.getCardNo().equals(request.getCardNo())
                        && c.getCvc().equals(request.getCvc()))
                .findFirst()
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.INVALID_CARD_INFO));

        String maskedCardNo = matchedCard.getCardNo().substring(0, 12) + "****";

        Card newCard = Card.builder()
                .user(user)
                .cardNo(maskedCardNo)
                .cardName(matchedCard.getCardName())
                .cvc(matchedCard.getCvc())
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

    // 카드 번호 마스킹 (예: 1234-****-****-5678)
    private String maskCardNumber(String cardNo) {
        if (cardNo == null || cardNo.isBlank()) {
            return "";
        }

        String cleanNo = cardNo.replaceAll("[^0-9]", "");

        if (cleanNo.length() < 15) {
            return cardNo;
        }

        return cleanNo.substring(0, 4) + "-****-****-" + cleanNo.substring(cleanNo.length() - 4);
    }
}
