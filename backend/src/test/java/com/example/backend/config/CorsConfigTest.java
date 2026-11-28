package com.example.backend.config;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
class CorsConfigTest {

    private static final String ORIGEM_PERMITIDA =
            "http://localhost:5173";

    private static final String ORIGEM_BLOQUEADA =
            "https://site-nao-autorizado.example";

    @Autowired
    private WebApplicationContext context;

    private MockMvc mockMvc;

    @BeforeEach
    void configurar() {

        mockMvc = MockMvcBuilders
                .webAppContextSetup(context)
                .apply(springSecurity())
                .build();
    }

    @Test
    void devePermitirPreflightDeOrigemAutorizada()
            throws Exception {

        mockMvc.perform(options("/api/alunos/ofertas")
                .header("Origin", ORIGEM_PERMITIDA)
                .header("Access-Control-Request-Method", "GET"))

                .andExpect(status().isOk())
                .andExpect(header().string(
                        "Access-Control-Allow-Origin",
                        ORIGEM_PERMITIDA));
    }

    @Test
    void deveBloquearOrigemNaoAutorizada()
            throws Exception {

        mockMvc.perform(options("/api/alunos/ofertas")
                .header("Origin", ORIGEM_BLOQUEADA)
                .header("Access-Control-Request-Method", "GET"))

                .andExpect(status().isForbidden())
                .andExpect(header().doesNotExist(
                        "Access-Control-Allow-Origin"));
    }

    @Test
    void devePermitirCabecalhosDeAutenticacao()
            throws Exception {

        mockMvc.perform(options("/api/alunos/matriculas")
                .header("Origin", ORIGEM_PERMITIDA)
                .header("Access-Control-Request-Method", "POST")
                .header("Access-Control-Request-Headers",
                        "Authorization, Content-Type"))

                .andExpect(status().isOk())
                .andExpect(header().exists(
                        "Access-Control-Allow-Headers"));
    }

    @Test
    void deveBloquearMetodoNaoAutorizado()
            throws Exception {

        mockMvc.perform(options("/api/alunos/ofertas")
                .header("Origin", ORIGEM_PERMITIDA)
                .header("Access-Control-Request-Method", "TRACE"))

                .andExpect(status().isForbidden());
    }

    @Test
    void deveExigirAutenticacaoMesmoComOrigemPermitida()
            throws Exception {

        mockMvc.perform(get("/api/alunos/ofertas")
                .header("Origin", ORIGEM_PERMITIDA))

                .andExpect(status().isUnauthorized())
                .andExpect(header().string(
                        "Access-Control-Allow-Origin",
                        ORIGEM_PERMITIDA));
    }

    @Test
    void deveImpedirAlunoDeAcessarRotasDaSecretaria()
            throws Exception {

        mockMvc.perform(get("/api/secretaria/disciplinas")
                .with(user("aluno@teste.com").roles("ALUNO"))
                .header("Origin", ORIGEM_PERMITIDA))

                .andExpect(status().isForbidden());
    }

    @Test
    void devePermitirCredenciaisNaOrigemAutorizada()
            throws Exception {

        mockMvc.perform(options("/api/auth/me")
                .header("Origin", ORIGEM_PERMITIDA)
                .header("Access-Control-Request-Method", "GET")
                .header("Access-Control-Request-Headers",
                        "Authorization"))

                .andExpect(status().isOk())
                .andExpect(header().string(
                        "Access-Control-Allow-Credentials",
                        "true"));
    }
}