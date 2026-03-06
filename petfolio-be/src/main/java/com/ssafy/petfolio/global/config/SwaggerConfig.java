package com.ssafy.petfolio.global.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class SwaggerConfig {

    @Bean
    public OpenAPI openAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("Petfolio API 명세서")
                        .description("반려동물 지출 관리 및 자체 페이(Pay) 시스템 API 문서입니다.")
                        .version("v1.0.0"));
    }
}