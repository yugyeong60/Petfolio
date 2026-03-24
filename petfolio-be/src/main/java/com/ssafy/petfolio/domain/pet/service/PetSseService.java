package com.ssafy.petfolio.domain.pet.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Slf4j
@Service
public class PetSseService {

    // 작업(jobId)별 SseEmitter를 관리하기 위한 맵
    private final Map<String, SseEmitter> emitters = new ConcurrentHashMap<>();

    // 기본 타임아웃 설정 (예: 1시간)
    private static final Long DEFAULT_TIMEOUT = 60L * 1000 * 60;

    /**
     * 클라이언트 SSE 연결 구독
     * @param jobId 연결할 작업 ID
     * @return SseEmitter 객체
     */
    public SseEmitter subscribe(String jobId) {
        SseEmitter emitter = new SseEmitter(DEFAULT_TIMEOUT);
        
        emitters.put(jobId, emitter);

        // 콜백 설정
        emitter.onCompletion(() -> {
            log.info("SSE 연결 정상 종료 (jobId: {})", jobId);
            emitters.remove(jobId);
        });
        emitter.onTimeout(() -> {
            log.info("SSE 연결 타임아웃 (jobId: {})", jobId);
            emitters.remove(jobId);
        });
        emitter.onError((e) -> {
            log.error("SSE 연결 중 에러 발생 (jobId: {})", jobId, e);
            emitters.remove(jobId);
        });

        // 503 Service Unavailable 에러를 방지하기 위해 첫 연결 시 더미 데이터 전송
        try {
            emitter.send(SseEmitter.event()
                    .name("connect")
                    .data("Connected successfully."));
            log.info("SSE 연결 성공 (jobId: {})", jobId);
        } catch (IOException e) {
            log.error("초기 SSE 이벤트 전송 실패 (jobId: {})", jobId, e);
            emitters.remove(jobId);
        }

        return emitter;
    }

    /**
     * 특정 작업 구독자에게 데이터 전송
     * @param jobId 데이터를 받을 작업 ID
     * @param eventName 이벤트 이름 (종류 구분을 위해 사용)
     * @param data 실제 전송할 데이터
     */
    public void sendToClient(String jobId, String eventName, Object data) {
        SseEmitter emitter = emitters.get(jobId);
        if (emitter != null) {
            try {
                emitter.send(SseEmitter.event()
                        .name(eventName)
                        .data(data));
                log.info("이벤트 전송 성공 - Event: {}, jobId: {}", eventName, jobId);
            } catch (IOException e) {
                log.error("이벤트 전송 실패 - Event: {}, jobId: {}", eventName, jobId, e);
                emitters.remove(jobId);
            }
        } else {
            log.debug("해당 작업의 활성화된 SSE 연결을 찾을 수 없습니다. (jobId: {})", jobId);
        }
    }
}
