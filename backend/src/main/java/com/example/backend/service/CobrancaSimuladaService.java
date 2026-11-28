package com.example.backend.service;

import java.nio.charset.StandardCharsets;
import java.util.Base64;

import org.springframework.stereotype.Service;

import com.example.backend.model.NotificacaoCobranca;
import com.example.backend.model.ServicoCobranca;
import com.example.backend.repository.NotificacaoCobrancaRepository;

@Service
public class CobrancaSimuladaService implements ServicoCobranca {

    private final NotificacaoCobrancaRepository repository;

    public CobrancaSimuladaService(
            NotificacaoCobrancaRepository repository) {

        this.repository = repository;
    }

    @Override
    public void receberInscricao(String alunoId, String semestre) {

        NotificacaoCobranca notificacao =
                new NotificacaoCobranca(null, alunoId, semestre);

        String id = gerarId(alunoId, semestre);

        if (repository.existsById(id)) {
            return;
        }

        notificacao.setId(id);
        notificacao.enviar();

        repository.insert(notificacao);
    }

    private String gerarId(String alunoId, String semestre) {

        Base64.Encoder encoder =
                Base64.getUrlEncoder().withoutPadding();

        return encoder.encodeToString(
                alunoId.getBytes(StandardCharsets.UTF_8))
                + "."
                + encoder.encodeToString(
                semestre.getBytes(StandardCharsets.UTF_8));
    }
}