
package com.example.backend.controller;

import com.example.backend.dto.CadastroUsuarioDTO;
import com.example.backend.dto.AtualizacaoUsuarioDTO;
import com.example.backend.dto.UsuarioResponseDTO;
import com.example.backend.factory.UsuarioFactory;
import com.example.backend.model.Usuario;
import com.example.backend.model.Professor;
import com.example.backend.model.enums.PerfilUsuario;
import com.example.backend.service.UsuarioService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/secretaria/professores")
public class SecretariaProfessorController {

    private final UsuarioService usuarioService;
    private final UsuarioFactory usuarioFactory;

    public SecretariaProfessorController(
            UsuarioService usuarioService,
            UsuarioFactory usuarioFactory) {

        this.usuarioService = usuarioService;
        this.usuarioFactory = usuarioFactory;
    }

    // CADASTRAR PROFESSOR

    @PostMapping
    public ResponseEntity<?> cadastrarProfessor(
            @Valid @RequestBody CadastroUsuarioDTO dto) {

        if (dto.perfil() != PerfilUsuario.PROFESSOR) {

            return ResponseEntity.badRequest()
                    .body(Map.of(
                            "erro", "Este endpoint permite apenas professores."
                    ));
        }

        try {

            Usuario usuario = usuarioFactory.criar(dto);

            Professor salvo = (Professor) usuarioService.cadastrar(
                    usuario,
                    dto.senha()
            );

            return ResponseEntity
                    .status(HttpStatus.CREATED)
                    .body(Map.of(
                            "mensagem", "Professor cadastrado com sucesso!",
                            "id", salvo.getId(),
                            "nome", salvo.getNome(),
                            "email", salvo.getEmail(),
                            "registro", salvo.getRegistro()
                    ));

        } catch (IllegalArgumentException e) {

            return ResponseEntity.badRequest()
                    .body(Map.of(
                            "erro", e.getMessage()
                    ));
        }
    }

    // LISTAR PROFESSORES

    @GetMapping
    public ResponseEntity<List<UsuarioResponseDTO>> listar() {

        return ResponseEntity.ok(
                usuarioService.listarPorPerfil(
                        PerfilUsuario.PROFESSOR
                )
        );
    }

    // BUSCAR PROFESSOR POR ID

    @GetMapping("/{id}")
    public ResponseEntity<UsuarioResponseDTO> buscarPorId(
            @PathVariable String id) {

        return ResponseEntity.ok(
                usuarioService.buscarPorId(
                        id,
                        PerfilUsuario.PROFESSOR
                )
        );
    }

    // ATUALIZAR PROFESSOR

    @PutMapping("/{id}")
    public ResponseEntity<UsuarioResponseDTO> atualizar(
            @PathVariable String id,
            @Valid @RequestBody AtualizacaoUsuarioDTO dto) {

        return ResponseEntity.ok(
                usuarioService.atualizar(
                        id,
                        PerfilUsuario.PROFESSOR,
                        dto
                )
        );
    }
}
