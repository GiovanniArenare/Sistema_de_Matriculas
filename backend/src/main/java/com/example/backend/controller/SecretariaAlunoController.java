package com.example.backend.controller;

import com.example.backend.dto.AtualizacaoUsuarioDTO;
import com.example.backend.dto.UsuarioResponseDTO;
import com.example.backend.model.enums.PerfilUsuario;
import com.example.backend.service.UsuarioService;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/secretaria/alunos")
public class SecretariaAlunoController {

    private final UsuarioService usuarioService;

    public SecretariaAlunoController(
            UsuarioService usuarioService) {

        this.usuarioService = usuarioService;
    }

    @GetMapping
    public ResponseEntity<List<UsuarioResponseDTO>> listar() {

        return ResponseEntity.ok(
                usuarioService.listarPorPerfil(
                        PerfilUsuario.ALUNO
                )
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<UsuarioResponseDTO> buscarPorId(
            @PathVariable String id) {

        return ResponseEntity.ok(
                usuarioService.buscarPorId(
                        id,
                        PerfilUsuario.ALUNO
                )
        );
    }

    @PutMapping("/{id}")
    public ResponseEntity<UsuarioResponseDTO> atualizar(
            @PathVariable String id,
            @Valid @RequestBody AtualizacaoUsuarioDTO dto) {

        return ResponseEntity.ok(
                usuarioService.atualizar(
                        id,
                        PerfilUsuario.ALUNO,
                        dto
                )
        );
    }
}