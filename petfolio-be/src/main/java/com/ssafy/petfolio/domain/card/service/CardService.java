package com.ssafy.petfolio.domain.card.service;

import com.ssafy.petfolio.domain.card.dto.request.CardLinkRequest;
import com.ssafy.petfolio.domain.card.dto.response.CardSimpleResponse;
import com.ssafy.petfolio.domain.card.dto.response.SsafyCardListResponse;
import com.ssafy.petfolio.domain.card.entity.Card;
import com.ssafy.petfolio.domain.card.CardUsageCount;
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
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CardService {

    private final CardRepository cardRepository;
    private final UserRepository userRepository;
    private final SsafyApiClient ssafyApiClient;
    private final TransactionRepository transactionRepository;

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
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime startDate = LocalDateTime.of(now.getYear(), now.getMonth(), 1, 0, 0);
        LocalDateTime endDate = startDate.plusMonths(1);

        // 2. 유저의 카드 목록 조회
        List<Card> myCards = cardRepository.findByUserId(userId);

        // 이번 달 카드별 결제 횟수
        List<CardUsageCount> usageCounts = transactionRepository.countMonthlyTransactionsByUserId(userId, startDate, endDate);

        // 4. Map으로 변환
        Map<Long, Long> countMap = usageCounts.stream()
                .collect(Collectors.toMap(CardUsageCount::getCardId, CardUsageCount::getUsageCount));

        // 5. 최종 DTO 조립
        return myCards.stream()
                .map(card -> new CardSimpleResponse(
                        card.getId(),
                        card.getCardIssuerName(),
                        card.getCardName(),
                        maskCardNumber(card.getCardNo()),
                        countMap.getOrDefault(card.getId(), 0L),
                        card.isManual()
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
