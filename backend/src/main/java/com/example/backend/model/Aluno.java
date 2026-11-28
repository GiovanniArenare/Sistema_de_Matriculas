package com.example.backend.model;

public class Aluno extends Usuario {

    private String numeroMatricula;

    public Aluno() {
        super();
    }

    public Aluno(String id, String nome, String email,
                 String senhaHash, String numeroMatricula) {
        super(id, nome, email, senhaHash);
        this.numeroMatricula = numeroMatricula;
    }

    public String getNumeroMatricula() {
        return numeroMatricula;
    }

    public void setNumeroMatricula(String numeroMatricula) {
        this.numeroMatricula = numeroMatricula;
    }
}