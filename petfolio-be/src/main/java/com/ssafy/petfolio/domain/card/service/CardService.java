package com.ssafy.petfolio.domain.card.service;

import com.ssafy.petfolio.domain.card.dto.request.CardLinkRequest;
import com.ssafy.petfolio.domain.card.dto.response.CardSimpleResponse;
import com.ssafy.petfolio.domain.card.dto.response.SsafyCardListResponse;
import com.ssafy.petfolio.domain.card.entity.Card;
import com.ssafy.petfolio.domain.card.projection.CardSummaryProjection;
import com.ssafy.petfolio.domain.transaction.repository.TransactionDetailPetRepository;
import com.ssafy.petfolio.domain.transaction.repository.TransactionDetailRepository;
import com.ssafy.petfolio.domain.transaction.repository.TransactionRepository;
import com.ssafy.petfolio.domain.user.entity.User;
import com.ssafy.petfolio.domain.card.repository.CardRepository;
import com.ssafy.petfolio.domain.user.repository.UserRepository;
import com.ssafy.petfolio.global.common.SsafyApiClient;
import com.ssafy.petfolio.global.exception.BusinessException;
import com.ssafy.petfolio.global.common.response.code.GlobalErrorCode;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class CardService {

    private final CardRepository cardRepository;
    private final UserRepository userRepository;
    private final SsafyApiClient ssafyApiClient;
    private final TransactionRepository transactionRepository;
    private final TransactionDetailRepository transactionDetailRepository;
    private final TransactionDetailPetRepository transactionDetailPetRepository;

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

        String cardNo = matchedCard.getCardNo();

        Card newCard = Card.builder()
                .user(user)
                .cardNo(cardNo)
                .cardName(matchedCard.getCardName())
                .cvc(matchedCard.getCvc())
                .cardIssuerName(matchedCard.getCardIssuerName())
                .cardUniqueNo(matchedCard.getCardUniqueNo())
                .cardNickname(request.getCardNickname())
                .cardValidityPeriod(request.getCardValidityPeriod())
                .build();

        cardRepository.save(newCard);
    }

    @Transactional(readOnly = true)
    public List<CardSimpleResponse> getCardListSummary(Integer userId) {
        // 1. 현재 연도와 월 구하기
        LocalDateTime now = LocalDateTime.now();
        int currentYear = now.getYear();
        int currentMonth = now.getMonthValue();

        // 2. DB에서 카드 정보 + 이번 달 집계 데이터 한 방에 가져오기
        List<CardSummaryProjection> projections =
                cardRepository.findCardListWithMonthlySummary(userId, currentYear, currentMonth);

        // 3. 프론트엔드가 좋아하는 DTO로 말아서 리턴 (record 사용 추천)
        return projections.stream()
                .map(p -> new CardSimpleResponse(
                        p.getCardId(),
                        p.getCardIssuerName(),
                        p.getCardName(),
                        maskCardNumber(p.getCardNo()),
                        p.getMonthlyTotalAmount(),
                        p.getMonthlyTransactionCount(),
                        p.getIsManual(),
                        p.getCardNickname(),
                        p.getCardValidityPeriod()
                ))
                .toList();
    }

    @Transactional
    public void deleteCard(Integer userId, Integer cardId) {
        Card card = cardRepository.findById(cardId)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.NOT_FOUND));

        if (!card.getUser().getId().equals(userId)) {
            throw new BusinessException(GlobalErrorCode.FORBIDDEN);
        }

        transactionDetailPetRepository.deleteByCardId(cardId);
        transactionDetailRepository.deleteByCardId(cardId);
        transactionRepository.deleteByCardId(cardId);

        // 마지막으로 카드 본체 삭제
        cardRepository.delete(card);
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
