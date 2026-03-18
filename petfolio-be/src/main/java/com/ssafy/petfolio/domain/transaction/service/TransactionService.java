package com.ssafy.petfolio.domain.transaction.service;

import com.ssafy.petfolio.domain.transaction.dto.UpdatePetExpenseRequest;
import com.ssafy.petfolio.domain.transaction.dto.response.TransactionSimpleResponse;
import com.ssafy.petfolio.domain.transaction.entity.Transaction;
import com.ssafy.petfolio.domain.transaction.repository.TransactionRepository;
import com.ssafy.petfolio.domain.user.dto.response.SsafyTransactionHistoryResponse;
import com.ssafy.petfolio.domain.user.entity.Card;
import com.ssafy.petfolio.domain.user.entity.User;
import com.ssafy.petfolio.domain.user.repository.CardRepository;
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

import java.awt.print.Pageable;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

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
        // 1. 유저 및 카드 검증
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.USER_NOT_FOUND));
        Card card = cardRepository.findById(cardId)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.NOT_FOUND));

        String userKey = user.getUserTokens();

        // 2. 조회 기간 세팅 (우선 최근 한 달)
        String startDate = LocalDate.now().minusMonths(1).format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        String endDate = LocalDate.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));

        // 3. SSAFY API 호출해서 결제 내역 쫙 긁어오기
        SsafyTransactionHistoryResponse response = ssafyApiClient.getTransactionHistory(
            userKey, card.getCardNo(), card.getCvc(), startDate, endDate
        );
        List<SsafyTransactionHistoryResponse.TransactionDto> ssafyTransactions = response.getRec().getTransactionList();

        if (ssafyTransactions == null || ssafyTransactions.isEmpty()) {
            log.info("[Sync] 새로 동기화할 결제 내역이 없습니다.");
            return 0;
        }

        // 4. DB에 이미 있는 결제 고유번호를 Set으로 가져오기 (조회 성능 최적화)
        Set<String> existingUniqueNos = new HashSet<>(transactionRepository.findTransactionUniqueNosByCardId(cardId));

        // 5. 중복 걸러내고 새로운 결제 내역만 엔티티로 변환
        List<Transaction> newTransactions = ssafyTransactions.stream()
                 .filter(tx -> !existingUniqueNos.contains(tx.getTransactionUniqueNo())) // 이미 있으면 버림!
                .map(tx -> {
                    return Transaction.builder()
                            .card(card)
                             .amount(Long.valueOf(tx.getTransactionBalance()))
                             .transactionUniqueNo(tx.getTransactionUniqueNo())
                             .isPetExpense(true) //추후 AI 연동 시 추가
                             .merchantName(tx.getMerchantName())
                             .transactionDate(LocalDateTime.parse(
                                     tx.getTransactionDate() + tx.getTransactionTime(),
                                             DateTimeFormatter.ofPattern("yyyyMMddHHmmss")))
                             .build();
                })
                .toList();

        // 6. 새로운 내역만 DB에 벌크 Insert
        if (!newTransactions.isEmpty()) {
            transactionRepository.saveAll(newTransactions);
            log.info("[Sync] 총 {}건의 새로운 결제 내역이 동기화되었습니다.", newTransactions.size());
        }

        return newTransactions.size(); // 새로 동기화된 건수 반환
    }
    @Transactional(readOnly = true)
    public SliceResponse<TransactionSimpleResponse> getTransactionsByCard(Integer cardId, Integer userId, Pageable pageable) {

        // 1. 카드 소유권 검증
        Card card = cardRepository.findById(cardId)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.NOT_FOUND));

        if (!card.getUser().getId().equals(userId)) {
            log.warn("데이터 접근 권한 위반 감지. UserId: {}, CardId: {}", userId, cardId);
            throw new BusinessException(GlobalErrorCode.FORBIDDEN);
        }

        // 2. 최적화된 Slice 페이징 조회
        Slice<Transaction> transactionSlice = transactionRepository.findSliceByCardId(cardId, pageable);

        // 3. 엔티티 -> DTO 매핑
        List<TransactionSimpleResponse> content = transactionSlice.getContent().stream()
                .map(t -> new TransactionSimpleResponse(
                        t.getId(),
                        t.getTransactionDate().toString(),
                        t.getMerchantName(),
                        t.getAmount(),
                        t.getCategory() != null ? t.getCategory().getId() : null,
                        t.getCategory() != null ? t.getCategory().getName() : null,
                        t.getIsPetExpense(),
                        t.getIsPetExpense()
                ))
                .toList();

        // 4. 프론트가 좋아하는 깔끔한 껍데기에 담아서 반환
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
