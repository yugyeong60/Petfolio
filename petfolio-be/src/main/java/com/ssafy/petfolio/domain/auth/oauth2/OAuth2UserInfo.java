package com.ssafy.petfolio.domain.auth.oauth2;

import java.util.Map;

public class OAuth2UserInfo {

    private final Map<String, Object> attributes;

    public OAuth2UserInfo(Map<String, Object> attributes) {
        this.attributes = attributes;
    }

    public String getEmail() {
        Object value = attributes.get("email");
        return value != null ? (String) value : "";
    }

    public String getName() {
        Object value = attributes.get("name");
        return value != null ? (String) value : "";
    }
}
