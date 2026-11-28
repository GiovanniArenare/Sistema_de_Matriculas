
package com.example.backend.controller;

import com.example.backend.model.PeriodoMatricula;
import com.example.backend.service.PeriodoMatriculaService;

import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/alunos/periodos")
public class AlunoPeriodoController {

    private final PeriodoMatriculaService service;

    public AlunoPeriodoController(
            PeriodoMatriculaService service) {

        this.service = service;
    }

    @GetMapping
    public List<PeriodoMatricula> listarTodos() {
        return service.listarTodos();
    }

    @GetMapping("/semestre")
    public PeriodoMatricula buscarPorSemestre(
            @RequestParam String semestre) {

        return service.buscarPorSemestre(semestre);
    }

    @GetMapping("/aberto")
    public Map<String, Object> verificarAberto(
            @RequestParam String semestre) {

        return Map.of(
                "semestre", semestre,
                "aberto", service.estaAberto(semestre)
        );
    }

    @GetMapping("/{id}")
    public PeriodoMatricula buscarPorId(
            @PathVariable String id) {

        return service.buscarPorId(id);
    }
}
