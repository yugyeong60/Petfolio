package com.ssafy.petfolio.domain.user.service;

import com.ssafy.petfolio.domain.user.dto.request.CardLinkRequest;
import com.ssafy.petfolio.domain.user.dto.response.SsafyCardListResponse;
import com.ssafy.petfolio.domain.user.entity.Card;
import com.ssafy.petfolio.domain.user.entity.User;
import com.ssafy.petfolio.domain.user.repository.CardRepository;
import com.ssafy.petfolio.domain.user.repository.UserRepository;
import com.ssafy.petfolio.global.common.service.SsafyApiClient;
import com.ssafy.petfolio.global.exception.BusinessException;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class CardServiceTest {

    @InjectMocks
    private CardService cardService;

    @Mock
    private CardRepository cardRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private SsafyApiClient ssafyApiClient;

    @Test
    @DisplayName("카드 연동 성공 - 일치하는 카드 정보가 있으면 DB에 저장된다")
    void linkCard_Success() {
        // given
        Integer userId = 1;
        String userKey = "test-user-key";
        String validCardNo = "1001774890743462";
        String validCvc = "513";

        // 1. 유저 Mock 세팅
        User mockUser = User.builder().build();
        ReflectionTestUtils.setField(mockUser, "userTokens", userKey);
        when(userRepository.findById(userId)).thenReturn(Optional.of(mockUser));

        // 2. 프론트에서 넘어온 요청 DTO 세팅
        CardLinkRequest request = new CardLinkRequest();
        ReflectionTestUtils.setField(request, "cardNo", validCardNo);
        ReflectionTestUtils.setField(request, "cvc", validCvc);

        // 3. SSAFY API 가짜 응답 세팅 (성공 케이스)
        SsafyCardListResponse mockResponse = new SsafyCardListResponse();
        SsafyCardListResponse.Header header = new SsafyCardListResponse.Header();
        ReflectionTestUtils.setField(header, "responseCode", "H0000");

        SsafyCardListResponse.Rec rec = new SsafyCardListResponse.Rec();
        ReflectionTestUtils.setField(rec, "cardNo", validCardNo);
        ReflectionTestUtils.setField(rec, "cvc", validCvc);
        ReflectionTestUtils.setField(rec, "cardIssuerName", "KB국민카드");
        ReflectionTestUtils.setField(rec, "cardUniqueNo", "1001-2812dfc38f99476");

        ReflectionTestUtils.setField(mockResponse, "header", header);
        ReflectionTestUtils.setField(mockResponse, "rec", List.of(rec)); // 리스트로 세팅!

        when(ssafyApiClient.inquireSignUpCreditCardList(anyString())).thenReturn(mockResponse);

        // when
        cardService.linkCard(userId, request);

        // then
        // DB 저장이 1번 호출되었는지 검증
        verify(cardRepository, times(1)).save(any(Card.class));
    }

    @Test
    @DisplayName("카드 연동 실패 - CVC가 불일치하면 예외가 발생한다")
    void linkCard_Fail_InvalidCvc() {
        // given
        Integer userId = 1;
        String validCardNo = "1001774890743462";
        String wrongCvc = "999"; // 틀린 CVC 입력

        User mockUser = User.builder().build();
        ReflectionTestUtils.setField(mockUser, "userTokens", "test-user-key");
        when(userRepository.findById(userId)).thenReturn(Optional.of(mockUser));

        CardLinkRequest request = new CardLinkRequest();
        ReflectionTestUtils.setField(request, "cardNo", validCardNo);
        ReflectionTestUtils.setField(request, "cvc", wrongCvc);

        // SSAFY API는 정상 응답(진짜 카드 정보)을 준다고 가정
        SsafyCardListResponse mockResponse = new SsafyCardListResponse();
        SsafyCardListResponse.Header header = new SsafyCardListResponse.Header();
        ReflectionTestUtils.setField(header, "responseCode", "H0000");

        SsafyCardListResponse.Rec rec = new SsafyCardListResponse.Rec();
        ReflectionTestUtils.setField(rec, "cardNo", validCardNo);
        ReflectionTestUtils.setField(rec, "cvc", "513"); // API는 진짜 CVC(513)를 반환

        ReflectionTestUtils.setField(mockResponse, "header", header);
        ReflectionTestUtils.setField(mockResponse, "rec", List.of(rec));

        when(ssafyApiClient.inquireSignUpCreditCardList(anyString())).thenReturn(mockResponse);

        // when & then
        // 틀린 CVC를 보냈으므로 커스텀 에러가 터져야 함
        assertThatThrownBy(() -> cardService.linkCard(userId, request))
                .isInstanceOf(BusinessException.class);

        // 에러 터졌으니까 저장은 절대 일어나면 안 됨
        verify(cardRepository, never()).save(any(Card.class));
    }
}