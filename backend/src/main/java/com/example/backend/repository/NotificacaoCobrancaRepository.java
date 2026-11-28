package com.example.backend.repository;

import java.util.List;

import org.springframework.data.mongodb.repository.MongoRepository;

import com.example.backend.model.NotificacaoCobranca;

public interface NotificacaoCobrancaRepository
        extends MongoRepository<NotificacaoCobranca, String> {

    List<NotificacaoCobranca> findByAlunoId(String alunoId);

    List<NotificacaoCobranca> findBySemestre(String semestre);

    List<NotificacaoCobranca> findByAlunoIdAndSemestre(
            String alunoId,
            String semestre);
}