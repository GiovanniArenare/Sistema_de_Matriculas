
package com.example.backend.service;

import com.example.backend.dto.OfertaAlunoDTO;
import com.example.backend.model.Disciplina;
import com.example.backend.model.OfertaDisciplina;
import com.example.backend.model.Professor;
import com.example.backend.repository.DisciplinaRepository;
import com.example.backend.repository.UsuarioRepository;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AlunoOfertaService {

    private final OfertaDisciplinaService ofertaService;
    private final DisciplinaRepository disciplinaRepository;
    private final UsuarioRepository usuarioRepository;

    public AlunoOfertaService(
            OfertaDisciplinaService ofertaService,
            DisciplinaRepository disciplinaRepository,
            UsuarioRepository usuarioRepository) {

        this.ofertaService = ofertaService;
        this.disciplinaRepository = disciplinaRepository;
        this.usuarioRepository = usuarioRepository;
    }

    public List<OfertaAlunoDTO> listarTodas() {
        return ofertaService.listarTodas()
                .stream()
                .map(this::converterParaDTO)
                .toList();
    }

    public List<OfertaAlunoDTO> buscarPorSemestre(String semestre) {
        return ofertaService.buscarPorSemestre(semestre)
                .stream()
                .map(this::converterParaDTO)
                .toList();
    }

    public OfertaAlunoDTO buscarPorId(String id) {
        return converterParaDTO(
                ofertaService.buscarPorId(id)
        );
    }

    private OfertaAlunoDTO converterParaDTO(OfertaDisciplina oferta) {

        Disciplina disciplina = disciplinaRepository
                .findById(oferta.getDisciplinaId())
                .orElseThrow(() -> new IllegalStateException(
                        "Disciplina da oferta não encontrada."
                ));

        Professor professor = usuarioRepository
                .findById(oferta.getProfessorId())
                .filter(Professor.class::isInstance)
                .map(Professor.class::cast)
                .orElseThrow(() -> new IllegalStateException(
                        "Professor da oferta não encontrado."
                ));

        int vagasDisponiveis = Math.max(
                0,
                oferta.getCapacidadeMaxima()
                        - oferta.getQuantidadeMatriculados()
        );

        return new OfertaAlunoDTO(
                oferta.getId(),

                disciplina.getId(),
                disciplina.getNome(),
                disciplina.getCodigo(),
                disciplina.getCreditos(),

                professor.getId(),
                professor.getNome(),

                oferta.getSemestre(),

                oferta.getCapacidadeMaxima(),
                oferta.getQuantidadeMatriculados(),
                vagasDisponiveis,

                oferta.getStatus()
        );
    }
}
