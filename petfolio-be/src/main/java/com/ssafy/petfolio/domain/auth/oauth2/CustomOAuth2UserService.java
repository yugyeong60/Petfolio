package com.ssafy.petfolio.domain.auth.oauth2;

import com.ssafy.petfolio.domain.user.entity.Provider;
import com.ssafy.petfolio.domain.user.entity.Role;
import com.ssafy.petfolio.domain.user.entity.User;
import com.ssafy.petfolio.domain.user.entity.UserStatus;
import com.ssafy.petfolio.domain.user.repository.UserRepository;
import com.ssafy.petfolio.global.common.SsafyApiClient;
import com.ssafy.petfolio.global.common.response.code.GlobalErrorCode;
import com.ssafy.petfolio.global.exception.BusinessException;
import lombok.RequiredArgsConstructor;
import org.springframework.security.oauth2.client.userinfo.DefaultOAuth2UserService;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserRequest;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Service
@RequiredArgsConstructor
public class CustomOAuth2UserService extends DefaultOAuth2UserService {

    private final UserRepository userRepository;
    private final SsafyApiClient ssafyApiClient;

    @Override
    @Transactional
    public OAuth2User loadUser(OAuth2UserRequest userRequest) throws OAuth2AuthenticationException {
        OAuth2User oAuth2User = super.loadUser(userRequest);
        OAuth2UserInfo userInfo = new OAuth2UserInfo(oAuth2User.getAttributes());

        String email = userInfo.getEmail();
        Optional<User> existingUser = userRepository.findByEmail(email);

        if (existingUser.isPresent() && existingUser.get().getProvider() == Provider.LOCAL) {
            throw new BusinessException(GlobalErrorCode.SOCIAL_LOGIN_NOT_SUPPORTED);
        }

        boolean isNewUser = existingUser.isEmpty();
        User user = existingUser.orElseGet(() -> {
            String userKey = ssafyApiClient.createSsafyAccount(email);
            return userRepository.save(
                    User.builder()
                            .email(email)
                            .name(userInfo.getName())
                            .nickname(userInfo.getName())
                            .userTokens(userKey)
                            .provider(Provider.GOOGLE)
                            .role(Role.GUEST)
                            .status(UserStatus.ACTIVE)
                            .build()
            );
        });

        return new CustomOAuth2User(user, oAuth2User.getAttributes(), isNewUser);
    }
}
