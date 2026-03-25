package com.ssafy.petfolio.domain.dev.service;

import com.ssafy.petfolio.domain.card.entity.Card;
import com.ssafy.petfolio.domain.user.dto.response.MockCardCreateResponse;
import com.ssafy.petfolio.domain.user.dto.response.SsafyCardCreateResponse;
import com.ssafy.petfolio.domain.user.entity.User;
import com.ssafy.petfolio.domain.card.repository.CardRepository;
import com.ssafy.petfolio.domain.user.repository.UserRepository;
import com.ssafy.petfolio.global.common.SsafyApiClient;
import com.ssafy.petfolio.global.exception.BusinessException;
import com.ssafy.petfolio.global.common.response.code.GlobalErrorCode;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Random;

@Slf4j
@Service
@RequiredArgsConstructor
public class DevMockService {

    private final UserRepository userRepository;
    private final CardRepository cardRepository;
    private final SsafyApiClient ssafyApiClient;

    // yml 파일에서 가맹점 ID 리스트를 캐싱해서 들고 옴
    @Value("${mock.merchants.pet}")
    private List<String> petMerchantIds;

    @Value("${mock.merchants.general}")
    private List<String> generalMerchantIds;

    public void generateMockTransactions(Integer userId, String cardNo, String cvc, int count) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.USER_NOT_FOUND));
        String userKey = user.getUserTokens();
        Random random = new Random();

        for (int i = 0; i < count; i++) {
            // 70% 확률로 일반 지출, 30% 확률로 펫 지출
            boolean isPetExpense = random.nextInt(10) < 3;
            String selectedMerchantId;
            int paymentBalance;

            if (isPetExpense) {
                // 펫 가맹점 풀에서 랜덤 픽 (3만 ~ 17만 원)
                selectedMerchantId = petMerchantIds.get(random.nextInt(petMerchantIds.size()));
                paymentBalance = (random.nextInt(15) + 3) * 10000;
            } else {
                // 일반 가맹점 풀에서 랜덤 픽 (5천 ~ 2만 5천 원)
                selectedMerchantId = generalMerchantIds.get(random.nextInt(generalMerchantIds.size()));
                paymentBalance = (random.nextInt(5) + 1) * 5000;
            }

            log.info("[Mock Data] 가맹점ID: {}, 금액: {}원 결제 API 호출", selectedMerchantId, paymentBalance);

            ssafyApiClient.createCreditCardTransaction(
                    userKey, cardNo, cvc, selectedMerchantId, paymentBalance
            );

            try {
                Thread.sleep(150); // API Rate Limit 방지
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
        }
        log.info("총 {}건의 더미 결제 데이터 생성 완료!", count);
    }

    public void createMockMerchants() {
        String[] petMerchants = {"싸피동물병원", "펫앤코","펫앤문" , "펫마인드", "문앤독", "싸피펫샵", "펫프렌즈", "몰리스펫샵", "폴리파크", "강형욱의 보듬컴퍼니", "펫클럽", "펫토피아"};
        String[] generalMerchants = {"바나프레소", "배달의민족", "무신사", "에이블리", "이민엽수제두바이쫀득쿠키", "GS25", "쿠팡", "헤이문", "올리브영", "메가커피", "안목 역삼점", "명동칼국수", "삼청동 수제비", "순남시레기", "김밥천국", "다이소", "모닝글로리", "싸피헤어", "헤어문", "은승문순대국밥"};

        for (String name : petMerchants) {
            try {
                ssafyApiClient.createMerchant(name);
                Thread.sleep(150);
            } catch (Exception e) {
                log.error("[Mock] 펫 가맹점 생성 실패 ({}): {}", name, e.getMessage());
            }
        }

        for (String name : generalMerchants) {
            try {
                ssafyApiClient.createMerchant(name);
                Thread.sleep(150); // API Rate Limit 방지용 매너 타임
            } catch (Exception e) {
                log.error("[Mock] 일반 가맹점 생성 실패 ({}): {}", name, e.getMessage());
            }
        }

        log.info("가맹점 자동 생성 완료.");
    }

    public MockCardCreateResponse createMockAccountAndCard(Integer userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.USER_NOT_FOUND));

        String userKey = user.getUserTokens();

        // 1. 계좌 생성 후 계좌번호 추출
        String accountNo = ssafyApiClient.createDemandDepositAccount(userKey);
        log.info("[Mock] 계좌 생성 완료: {}", accountNo);

        // 2. 추출한 계좌번호로 카드 생성
        SsafyCardCreateResponse.Rec cardRec = ssafyApiClient.createCreditCard(userKey, accountNo);
        log.info("[Mock] 카드 생성 완료: {} (CVC: {})", cardRec.cardNo(), cardRec.cvc());

        // 3. 보기 좋게 DTO로 말아서 리턴
        return new MockCardCreateResponse(cardRec.cardNo(), cardRec.cvc(), accountNo);
    }
}
