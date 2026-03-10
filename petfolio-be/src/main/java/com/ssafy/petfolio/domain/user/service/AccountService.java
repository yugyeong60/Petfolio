package com.ssafy.petfolio.domain.user.service; // 또는 account 도메인 패키지

import com.ssafy.petfolio.domain.user.dto.request.AccountLinkRequest;
import com.ssafy.petfolio.domain.user.entity.Account;
import com.ssafy.petfolio.domain.user.entity.User;
import com.ssafy.petfolio.domain.user.repository.AccountRepository;
import com.ssafy.petfolio.domain.user.repository.UserRepository;
import com.ssafy.petfolio.domain.user.dto.response.SsafyAccountInquiryResponse;
import com.ssafy.petfolio.global.common.service.SsafyApiClient;
import com.ssafy.petfolio.global.exception.BusinessException;
import com.ssafy.petfolio.global.common.response.code.GlobalErrorCode;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AccountService {

    private final AccountRepository accountRepository;
    private final UserRepository userRepository;
    private final SsafyApiClient ssafyApiClient;

    @Transactional
    public void linkAccount(Integer userId, AccountLinkRequest request) {
        // 1. 사용자 조회 및 userKey 획득
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.USER_NOT_FOUND)); // 커스텀 에러 맞춰서 써

        String userKey = user.getUserTokens(); // userKey가 들어있다고 가정

        // 2. SSAFY 금융망 계좌 조회 API 찔러서 유효성 검증
        SsafyAccountInquiryResponse response = ssafyApiClient.inquireDemandDepositAccount(userKey, request.getAccountNo());

        // 3. 정상 응답("H0000")인지 확인
        if (!"H0000".equals(response.getHeader().getResponseCode())) {
            throw new BusinessException(GlobalErrorCode.INVALID_ACCOUNT); // "유효하지 않은 계좌입니다"
        }

        // 4.  DB에 계좌 정보 저장
        // SSAFY API는 핀테크 이용번호를 주지 않으므로, UUID를 활용해 오픈뱅킹 스펙을 흉내 냄.
        // 나중에 진짜 금융망 연동 시 이 부분만 진짜 핀테크 이용번호 발급 API 결과로 치환하면 됨.
        Account newAccount = Account.builder()
                .user(user)
                .bankName(response.getRec().getBankName())
                .realAccountNumber(response.getRec().getAccountNo())
                .fintechUseNum(java.util.UUID.randomUUID().toString())
                .build();

        accountRepository.save(newAccount);
    }
}