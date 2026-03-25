package com.ssafy.petfolio.domain.auth.service;

import com.ssafy.petfolio.domain.auth.store.EmailVerificationStore;
import com.ssafy.petfolio.domain.user.repository.UserRepository;
import com.ssafy.petfolio.global.common.response.code.GlobalErrorCode;
import com.ssafy.petfolio.global.exception.BusinessException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;

@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;
    private final EmailVerificationStore verificationStore;
    private final UserRepository userRepository;

    private final SecureRandom random = new SecureRandom();

    public void sendVerificationCode(String email) {
        if (userRepository.existsByEmail(email)) {
            throw new BusinessException(GlobalErrorCode.EMAIL_ALREADY_EXISTS);
        }

        if (verificationStore.incrementSendCount(email)) {
            throw new BusinessException(GlobalErrorCode.EMAIL_SEND_LIMIT_EXCEEDED);
        }

        String code = generateCode();
        verificationStore.save(email, code);

        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, false, "UTF-8");
            helper.setTo(email);
            helper.setSubject("[Petfolio] 이메일 인증 코드");
            helper.setText(buildEmailBody(code), true);
            mailSender.send(message);
        } catch (Exception e) {
            throw new BusinessException(GlobalErrorCode.EMAIL_SEND_FAILED);
        }
    }

    public void verifyCode(String email, String code) {
        if (verificationStore.isFailBlocked(email)) {
            throw new BusinessException(GlobalErrorCode.EMAIL_VERIFY_LIMIT_EXCEEDED);
        }

        String storedCode = verificationStore.find(email)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.EMAIL_CODE_EXPIRED));

        if (!storedCode.equals(code)) {
            verificationStore.incrementFailCount(email);
            throw new BusinessException(GlobalErrorCode.EMAIL_CODE_INVALID);
        }

        verificationStore.deleteCode(email);
        verificationStore.resetFailCount(email);
        verificationStore.saveVerified(email);
    }

    private String generateCode() {
        return String.format("%06d", random.nextInt(1_000_000));
    }

    private String buildEmailBody(String code) {
        return """
                <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto; padding: 32px;">
                  <h2 style="color: #333;">Petfolio 이메일 인증</h2>
                  <p style="color: #555;">아래 인증 코드를 입력해 주세요. 코드는 <strong>5분간</strong> 유효합니다.</p>
                  <div style="font-size: 36px; font-weight: bold; letter-spacing: 8px; color: #4A90D9; padding: 16px 0;">%s</div>
                  <p style="color: #999; font-size: 12px;">본 메일은 자동 발송되었습니다.</p>
                </div>
                """.formatted(code);
    }
}
