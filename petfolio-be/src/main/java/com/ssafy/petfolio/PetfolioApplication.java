package com.ssafy.petfolio;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;

@EnableJpaAuditing
@SpringBootApplication
public class PetfolioApplication {

	public static void main(String[] args) {
		SpringApplication.run(PetfolioApplication.class, args);
	}

}
