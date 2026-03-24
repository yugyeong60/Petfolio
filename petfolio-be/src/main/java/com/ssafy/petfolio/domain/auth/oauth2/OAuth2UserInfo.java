package com.ssafy.petfolio.domain.auth.oauth2;

import java.util.Map;

public class OAuth2UserInfo {

    private final Map<String, Object> attributes;

    public OAuth2UserInfo(Map<String, Object> attributes) {
        this.attributes = attributes;
    }

    public String getEmail() {
        Object value = attributes.get("email");
        if (value == null) throw new IllegalArgumentException("OAuth2 이메일 정보가 없습니다.");
        return (String) value;
    }

    public String getName() {
        Object value = attributes.get("name");
        if (value == null) throw new IllegalArgumentException("OAuth2 이름 정보가 없습니다.");
        return (String) value;
    }
}
