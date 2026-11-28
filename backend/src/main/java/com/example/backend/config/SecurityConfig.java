package com.example.backend.config;

import java.util.List;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

@Configuration
public class SecurityConfig {

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {

        CorsConfiguration configuration = new CorsConfiguration();

        configuration.setAllowedOrigins(List.of(
            "http://localhost:5173"
        ));

        configuration.setAllowedMethods(List.of(
            "GET",
            "POST",
            "PUT",
            "PATCH",
            "DELETE",
            "OPTIONS"
        ));

        configuration.setAllowedHeaders(List.of(
            "Authorization",
            "Content-Type",
            "Accept"
        ));

        configuration.setAllowCredentials(true);

        configuration.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source =
                new UrlBasedCorsConfigurationSource();

        source.registerCorsConfiguration("/api/**", configuration);

        return source;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http)
            throws Exception {

        http
            // Integração do CORS com Spring Security
            .cors(cors -> cors
                .configurationSource(corsConfigurationSource())
            )

            .authorizeHttpRequests(auth -> auth

                // Cadastro público somente de alunos
                .requestMatchers(
                    HttpMethod.POST,
                    "/api/usuarios/alunos"
                ).permitAll()

                .requestMatchers("/error").permitAll()

                // Secretaria
                .requestMatchers("/api/secretaria/**")
                    .hasRole("SECRETARIA")

                // Professores
                .requestMatchers("/api/professores/**")
                    .hasRole("PROFESSOR")

                // Alunos
                .requestMatchers("/api/alunos/**")
                    .hasRole("ALUNO")

                // Demais endpoints
                .anyRequest().authenticated()
            )

            // API sem sessão de autenticação
            .sessionManagement(session -> session
                .sessionCreationPolicy(SessionCreationPolicy.STATELESS)
            )

            // Configuração temporária para API HTTP Basic
            .csrf(csrf -> csrf
                .ignoringRequestMatchers("/api/**")
            )

            .httpBasic(basic -> {});

        return http.build();
    }
}