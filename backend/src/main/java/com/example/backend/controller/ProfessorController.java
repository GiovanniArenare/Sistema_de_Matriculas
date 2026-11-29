
package com.example.backend.controller;

import com.example.backend.model.OfertaDisciplina;
import com.example.backend.service.ProfessorConsultaService;
import com.example.backend.service.AlunoOfertaService;

import com.example.backend.dto.AlunoMatriculadoDTO;
import com.example.backend.dto.OfertaAlunoDTO;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.PathVariable;

import java.util.List;

@RestController
@RequestMapping("/api/professores")
public class ProfessorController {

    private final ProfessorConsultaService professorConsultaService;
    private final AlunoOfertaService alunoOfertaService;

    public ProfessorController(
            ProfessorConsultaService professorConsultaService,
            AlunoOfertaService alunoOfertaService) {

        this.professorConsultaService = professorConsultaService;
        this.alunoOfertaService = alunoOfertaService;
    }

    // Listar as ofertas do professor autenticado
    @GetMapping("/minhas-ofertas")
    public ResponseEntity<List<OfertaDisciplina>> listarMinhasOfertas(
            Authentication authentication) {

        String email = authentication.getName();

        List<OfertaDisciplina> ofertas =
                professorConsultaService.listarMinhasOfertas(email);

        return ResponseEntity.ok(ofertas);
    }

    // Listar as ofertas com informações completas das disciplinas
    @GetMapping("/minhas-ofertas/detalhadas")
    public ResponseEntity<List<OfertaAlunoDTO>> listarMinhasOfertasDetalhadas(
            Authentication authentication) {

        String email = authentication.getName();

        List<OfertaAlunoDTO> ofertas = professorConsultaService
                .listarMinhasOfertas(email)
                .stream()
                .map(alunoOfertaService::converterParaDTO)
                .toList();

        return ResponseEntity.ok(ofertas);
    }

    // Listar alunos matriculados em uma oferta do professor
    @GetMapping("/minhas-ofertas/{ofertaId}/alunos")
    public ResponseEntity<List<AlunoMatriculadoDTO>> listarAlunosMatriculados(
            @PathVariable String ofertaId,
            Authentication authentication) {

        String emailProfessor = authentication.getName();

        List<AlunoMatriculadoDTO> alunos =
                professorConsultaService.listarAlunosMatriculados(
                        emailProfessor,
                        ofertaId
                );

        return ResponseEntity.ok(alunos);
    }
}
