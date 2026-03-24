package com.ssafy.petfolio.domain.transaction.service;

import com.ssafy.petfolio.domain.transaction.dto.request.UpdatePetExpenseRequest;
import com.ssafy.petfolio.domain.transaction.dto.response.TransactionSimpleResponse;
import com.ssafy.petfolio.domain.transaction.entity.Transaction;
import com.ssafy.petfolio.domain.transaction.repository.TransactionRepository;
import com.ssafy.petfolio.domain.user.dto.response.SsafyTransactionHistoryResponse;
import com.ssafy.petfolio.domain.card.entity.Card;
import com.ssafy.petfolio.domain.user.entity.User;
import com.ssafy.petfolio.domain.card.repository.CardRepository;
import com.ssafy.petfolio.domain.user.repository.UserRepository;
import com.ssafy.petfolio.global.common.SsafyApiClient;
import com.ssafy.petfolio.global.common.dto.SliceResponse;
import com.ssafy.petfolio.global.exception.BusinessException;
import com.ssafy.petfolio.global.common.response.code.GlobalErrorCode;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Slice;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import org.springframework.data.domain.Pageable;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Slf4j
@Service
@RequiredArgsConstructor
public class TransactionService {

    private final UserRepository userRepository;
    private final CardRepository cardRepository;
    private final TransactionRepository transactionRepository;
    private final SsafyApiClient ssafyApiClient;

    @Transactional
    public int syncTransactions(Integer userId, Integer cardId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.USER_NOT_FOUND));
        Card card = cardRepository.findById(cardId)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.NOT_FOUND));

        String userKey = user.getUserTokens();

        String startDate = LocalDate.now().minusMonths(1).format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        String endDate = LocalDate.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));

        SsafyTransactionHistoryResponse response = ssafyApiClient.getTransactionHistory(
            userKey, card.getCardNo(), card.getCvc(), startDate, endDate
        );
        List<SsafyTransactionHistoryResponse.TransactionDto> ssafyTransactions = response.getRec().getTransactionList();

        if (ssafyTransactions == null || ssafyTransactions.isEmpty()) {
            log.info("[Sync] 새로 동기화할 결제 내역이 없습니다.");
            return 0;
        }

        Set<String> existingUniqueNos = new HashSet<>(transactionRepository.findTransactionUniqueNosByCardId(cardId));

        List<Transaction> newTransactions = ssafyTransactions.stream()
                 .filter(tx -> !existingUniqueNos.contains(tx.getTransactionUniqueNo()))
                .map(tx -> {
                    return Transaction.builder()
                            .card(card)
                             .amount(Long.valueOf(tx.getTransactionBalance()))
                             .transactionUniqueNo(tx.getTransactionUniqueNo())
                             .isPetExpense(true) //TODO : 추후 AI 연동 시 추가
                             .merchantName(tx.getMerchantName())
                             .transactionDate(LocalDateTime.parse(
                                     tx.getTransactionDate() + tx.getTransactionTime(),
                                             DateTimeFormatter.ofPattern("yyyyMMddHHmmss")))
                             .build();
                })
                .toList();

        if (!newTransactions.isEmpty()) {
            transactionRepository.saveAll(newTransactions);
            log.info("[Sync] 총 {}건의 새로운 결제 내역이 동기화되었습니다.", newTransactions.size());
        }

        return newTransactions.size();
    }
    @Transactional(readOnly = true)
    public SliceResponse<TransactionSimpleResponse> getTransactionsByCard(Integer cardId, Integer userId, Pageable pageable) {

        Card card = cardRepository.findById(cardId)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.NOT_FOUND));

        if (!card.getUser().getId().equals(userId)) {
            log.warn("데이터 접근 권한 위반 감지. UserId: {}, CardId: {}", userId, cardId);
            throw new BusinessException(GlobalErrorCode.FORBIDDEN);
        }

        Slice<Transaction> transactionSlice = transactionRepository.findSliceByCardId(cardId, pageable);

        List<TransactionSimpleResponse> content = transactionSlice.getContent().stream()
                .map(t -> new TransactionSimpleResponse(
                        t.getId(),
                        t.getTransactionDate().toString(),
                        t.getMerchantName(),
                        t.getAmount(),
                        t.getCategory() != null ? t.getCategory().getId() : null,
                        t.getCategory() != null ? t.getCategory().getName() : null,
                        t.getIsPetExpense(),
                        t.getIsClassified()
                ))
                .toList();

        return SliceResponse.of(content, transactionSlice.hasNext());
    }

    @Transactional
    public void updatePetExpense(Long transactionId, Integer userId, UpdatePetExpenseRequest request) {

        Transaction transaction = transactionRepository.findById(transactionId)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.NOT_FOUND));

        if (!transaction.getCard().getUser().getId().equals(userId)) {
            throw new BusinessException(GlobalErrorCode.FORBIDDEN);
        }

        transaction.updatePetExpense(request.isPetExpense());
    }

}
