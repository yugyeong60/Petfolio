package com.ssafy.petfolio.domain.auth.oauth2;

import com.ssafy.petfolio.domain.auth.store.RefreshTokenStore;
import com.ssafy.petfolio.domain.user.entity.Provider;
import com.ssafy.petfolio.domain.user.entity.User;
import com.ssafy.petfolio.global.security.jwt.JwtTokenProvider;
import com.ssafy.petfolio.global.util.CookieUtil;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.security.core.Authentication;
import org.springframework.security.web.authentication.SimpleUrlAuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.time.LocalDateTime;

@Component
@RequiredArgsConstructor
public class OAuth2AuthenticationSuccessHandler extends SimpleUrlAuthenticationSuccessHandler {

    private final JwtTokenProvider jwtTokenProvider;
    private final RefreshTokenStore refreshTokenStore;
    private final CookieUtil cookieUtil;

    @Value("${oauth2.redirect-uri.onboarding}")
    private String onboardingRedirectUri;

    @Value("${oauth2.redirect-uri.home}")
    private String homeRedirectUri;

    @Value("${jwt.refresh-token-expiration}")
    private long refreshTokenExpirationMs;

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request,
                                        HttpServletResponse response,
                                        Authentication authentication) throws IOException {
        CustomOAuth2User oAuth2User = (CustomOAuth2User) authentication.getPrincipal();
        User user = oAuth2User.getUser();

        String accessToken = jwtTokenProvider.createAccessToken(user.getId(), user.getRole().name());
        String refreshToken = jwtTokenProvider.createRefreshToken(user.getId());
        LocalDateTime refreshTokenExpiresAt = jwtTokenProvider.getExpiration(refreshToken);

        refreshTokenStore.deleteByUser(user);
        refreshTokenStore.save(user, refreshToken, refreshTokenExpiresAt);

        long maxAgeSeconds = refreshTokenExpirationMs / 1000;
        response.addHeader(HttpHeaders.SET_COOKIE,
                cookieUtil.createRefreshTokenCookie(refreshToken, maxAgeSeconds).toString());

        String redirectUri = oAuth2User.isNewUser() ? onboardingRedirectUri : homeRedirectUri;
        getRedirectStrategy().sendRedirect(request, response,
                redirectUri + "?access_token=" + accessToken);
    }
}
