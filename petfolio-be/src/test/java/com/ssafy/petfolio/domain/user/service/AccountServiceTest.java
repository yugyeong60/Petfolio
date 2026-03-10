package com.ssafy.petfolio.domain.user.service;

import com.ssafy.petfolio.domain.user.dto.request.AccountLinkRequest;
import com.ssafy.petfolio.domain.user.dto.response.SsafyAccountInquiryResponse;
import com.ssafy.petfolio.domain.user.entity.User;
import com.ssafy.petfolio.domain.user.repository.AccountRepository;
import com.ssafy.petfolio.domain.user.repository.UserRepository;
import com.ssafy.petfolio.global.common.service.SsafyApiClient;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.Optional;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AccountServiceTest {

    @InjectMocks
    private AccountService accountService;

    @Mock
    private AccountRepository accountRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private SsafyApiClient ssafyApiClient;

    @Test
    @DisplayName("계좌 연동 성공 - SSAFY API 정상 응답 시 DB에 저장된다")
    void linkAccount_Success() {
        // given
        Integer userId = 1;
        AccountLinkRequest request = new AccountLinkRequest();
        ReflectionTestUtils.setField(request, "accountNo", "0016251994402601");

        User mockUser = User.builder()
            .userTokens("test-user-key")
            .build();
        ReflectionTestUtils.setField(mockUser, "userTokens", "test-user-key");

        when(userRepository.findById(userId)).thenReturn(Optional.of(mockUser));

        // 가짜 정상 응답 DTO 만들기
        SsafyAccountInquiryResponse mockResponse = new SsafyAccountInquiryResponse();
        SsafyAccountInquiryResponse.Header header = new SsafyAccountInquiryResponse.Header();
        ReflectionTestUtils.setField(header, "responseCode", "H0000");
        SsafyAccountInquiryResponse.Rec rec = new SsafyAccountInquiryResponse.Rec();
        ReflectionTestUtils.setField(rec, "bankName", "한국은행");
        ReflectionTestUtils.setField(rec, "accountNo", "0016251994402601");

        ReflectionTestUtils.setField(mockResponse, "header", header);
        ReflectionTestUtils.setField(mockResponse, "rec", rec);

        when(ssafyApiClient.inquireDemandDepositAccount(anyString(), anyString())).thenReturn(mockResponse);

        // when
        accountService.linkAccount(userId, request);

        // then
        verify(accountRepository, times(1)).save(any()); // DB 저장이 1번 호출되었는지 검증
    }
}