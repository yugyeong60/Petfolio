package com.ssafy.petfolio.domain.auth.dto.response;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class RegisterResponse {
    private Integer userId;
    private String email;
    private String nickname;
}