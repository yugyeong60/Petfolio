package com.ssafy.petfolio.global.common.controller;

import com.ssafy.petfolio.global.common.service.SseService;
import com.ssafy.petfolio.global.security.auth.CustomUserDetails;
import io.swagger.v3.oas.annotations.Operation;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

@RestController
@RequestMapping("/api/v1/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final SseService sseService;

    @Operation(summary = "유저 통합 SSE 구독", description = "결제 내역 AI 동기화 등 유저 단위의 알림을 받기 위해 상시 연결합니다.")
    @GetMapping(value = "/subscribe", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public ResponseEntity<SseEmitter> subscribeToUserNotifications(@AuthenticationPrincipal CustomUserDetails userDetails) {

        String userIdStr = userDetails.getUserId().toString();

        SseEmitter emitter = sseService.subscribeWithCustomTimeout(userIdStr, 24 * 60 * 60 * 1000L);

        return ResponseEntity.ok(emitter);
    }
}
