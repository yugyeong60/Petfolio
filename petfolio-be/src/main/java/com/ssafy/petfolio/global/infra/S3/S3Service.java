package com.ssafy.petfolio.global.infra.S3;

import com.ssafy.petfolio.global.common.response.code.GlobalErrorCode;
import com.ssafy.petfolio.global.exception.BusinessException;
import io.awspring.cloud.s3.S3Exception;
import io.awspring.cloud.s3.S3Resource;
import io.awspring.cloud.s3.S3Template;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.net.URI;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class S3Service {

    private final S3Template s3Template;

    @Value("${spring.cloud.aws.s3.bucket}")
    private String bucket;

    // 등록
    public String uploadFile(MultipartFile file, String directory) {
        if (file == null || file.isEmpty()) {
            throw new BusinessException(GlobalErrorCode.FILE_UPLOAD_FAILED);
        }

        String fileName = directory + "/" + UUID.randomUUID() + "_" + file.getOriginalFilename();

        try (InputStream inputStream = file.getInputStream()) {

            S3Resource resource = s3Template.upload(bucket, fileName, inputStream);
            return resource.getURL().toString();

        } catch (IOException e) {
            log.error("file upload io error", e);
            throw new BusinessException(GlobalErrorCode.FILE_UPLOAD_FAILED);
        } catch (S3Exception e){
            log.error("s3 error", e);
            throw new BusinessException(GlobalErrorCode.FILE_UPLOAD_FAILED);
        }
    }

    public void deleteFile(String fileUrl) {
        try {

            String path = URI.create(fileUrl).getPath();
            String key = path.substring(1);
            s3Template.deleteObject(bucket, key);

        } catch (Exception e) {
            log.error("S3 File Delete Error", e);
            throw new BusinessException(GlobalErrorCode.FILE_DELETE_FAILED);
        }
    }
}
