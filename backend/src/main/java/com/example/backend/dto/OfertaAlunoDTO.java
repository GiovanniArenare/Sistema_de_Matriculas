
package com.example.backend.dto;

import com.example.backend.model.enums.StatusOferta;

public record OfertaAlunoDTO(

        String id,

        String disciplinaId,
        String nomeDisciplina,
        String codigoDisciplina,
        int creditos,

        String professorId,
        String nomeProfessor,

        String semestre,

        int capacidadeMaxima,
        int quantidadeMatriculados,
        int vagasDisponiveis,

        StatusOferta status

) {}

