
package com.example.backend.controller;

import com.example.backend.dto.OfertaAlunoDTO;
import com.example.backend.service.AlunoOfertaService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/alunos/ofertas")
public class AlunoOfertaController {

    private final AlunoOfertaService ofertaService;

    public AlunoOfertaController(AlunoOfertaService ofertaService) {
        this.ofertaService = ofertaService;
    }

    @GetMapping
    public ResponseEntity<List<OfertaAlunoDTO>> listarTodas() {
        return ResponseEntity.ok(ofertaService.listarTodas());
    }

    @GetMapping("/semestre")
    public ResponseEntity<List<OfertaAlunoDTO>> buscarPorSemestre(
            @RequestParam String semestre) {

        return ResponseEntity.ok(
                ofertaService.buscarPorSemestre(semestre)
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<OfertaAlunoDTO> buscarPorId(
            @PathVariable String id) {

        return ResponseEntity.ok(
                ofertaService.buscarPorId(id)
        );
    }
}
