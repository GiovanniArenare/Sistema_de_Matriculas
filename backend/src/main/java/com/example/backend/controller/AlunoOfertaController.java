
package com.example.backend.controller;

import com.example.backend.model.OfertaDisciplina;
import com.example.backend.service.OfertaDisciplinaService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/alunos/ofertas")
public class AlunoOfertaController {

    private final OfertaDisciplinaService ofertaService;

    public AlunoOfertaController(OfertaDisciplinaService ofertaService) {
        this.ofertaService = ofertaService;
    }

    // Listar ofertas disponíveis para consulta
    @GetMapping
    public ResponseEntity<List<OfertaDisciplina>> listarTodas() {
        return ResponseEntity.ok(ofertaService.listarTodas());
    }

    // Buscar ofertas por semestre
    @GetMapping("/semestre")
    public ResponseEntity<List<OfertaDisciplina>> buscarPorSemestre(
            @RequestParam String semestre) {

        return ResponseEntity.ok(
                ofertaService.buscarPorSemestre(semestre));
    }

    // Buscar oferta pelo ID
    @GetMapping("/{id}")
    public ResponseEntity<OfertaDisciplina> buscarPorId(
            @PathVariable String id) {

        return ResponseEntity.ok(ofertaService.buscarPorId(id));
    }
}
