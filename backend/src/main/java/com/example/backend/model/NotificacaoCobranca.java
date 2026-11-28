package com.example.backend.model;

import java.time.LocalDateTime;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "notificacoes_cobranca")
public class NotificacaoCobranca {

    @Id
    private String id;

    private String alunoId;
    private String semestre;
    private LocalDateTime dataEnvio;
    private String status;

    public NotificacaoCobranca() {
    }

    public NotificacaoCobranca(String id, String alunoId, String semestre) {

        if (alunoId == null || alunoId.isBlank()) {
            throw new IllegalArgumentException(
                    "O aluno é obrigatório.");
        }

        if (semestre == null || semestre.isBlank()) {
            throw new IllegalArgumentException(
                    "O semestre é obrigatório.");
        }

        this.id = id;
        this.alunoId = alunoId;
        this.semestre = semestre;
        this.status = "PENDENTE";
    }

    public void enviar() {

        if ("ENVIADA".equals(status)) {
            throw new IllegalStateException(
                    "A notificação já foi enviada.");
        }

        this.dataEnvio = LocalDateTime.now();
        this.status = "ENVIADA";
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getAlunoId() {
        return alunoId;
    }

    public void setAlunoId(String alunoId) {
        this.alunoId = alunoId;
    }

    public String getSemestre() {
        return semestre;
    }

    public void setSemestre(String semestre) {
        this.semestre = semestre;
    }

    public LocalDateTime getDataEnvio() {
        return dataEnvio;
    }

    public void setDataEnvio(LocalDateTime dataEnvio) {
        this.dataEnvio = dataEnvio;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}