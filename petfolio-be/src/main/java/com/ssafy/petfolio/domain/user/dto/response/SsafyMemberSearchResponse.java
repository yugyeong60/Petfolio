package com.ssafy.petfolio.domain.user.dto.response;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@JsonIgnoreProperties(ignoreUnknown = true)
public record SsafyMemberSearchResponse(
        String userKey
) {}
