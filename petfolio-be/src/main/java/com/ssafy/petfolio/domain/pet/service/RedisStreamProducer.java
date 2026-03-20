package com.ssafy.petfolio.domain.pet.service;

import com.ssafy.petfolio.domain.pet.dto.request.GpuJobMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.connection.stream.ObjectRecord;
import org.springframework.data.redis.connection.stream.RecordId;
import org.springframework.data.redis.connection.stream.StreamRecords;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class RedisStreamProducer {

    private final RedisTemplate<String, Object> redisTemplate;

    private static final String STREAM_KEY = "gpu:job:stream";

    public void sendJob(GpuJobMessage message) {

        ObjectRecord<String, GpuJobMessage> record = StreamRecords.newRecord()
            .in(STREAM_KEY)
            .ofObject(message)
            .withId(RecordId.autoGenerate());

        RecordId recordId = redisTemplate.opsForStream().add(record);

        log.info("GPU 작업이 Redis Stream에 적재되었습니다. Stream Key: {}, Record ID: {}, Job ID: {}",
            STREAM_KEY, recordId, message.jobId());
    }
}
