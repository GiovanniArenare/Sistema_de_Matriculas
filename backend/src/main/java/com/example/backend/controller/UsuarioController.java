
package com.example.backend.controller;

import com.example.backend.dto.CadastroUsuarioDTO;
import com.example.backend.factory.UsuarioFactory;
import com.example.backend.model.Usuario;
import com.example.backend.model.Aluno;
import com.example.backend.model.enums.PerfilUsuario;
import com.example.backend.service.UsuarioService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/usuarios")
public class UsuarioController {

    private final UsuarioService usuarioService;
    private final UsuarioFactory usuarioFactory;

    public UsuarioController(
            UsuarioService usuarioService,
            UsuarioFactory usuarioFactory) {

        this.usuarioService = usuarioService;
        this.usuarioFactory = usuarioFactory;
    }

    @PostMapping("/alunos")
    public ResponseEntity<?> cadastrarAluno(
            @Valid @RequestBody CadastroUsuarioDTO dto) {

        if (dto.perfil() != PerfilUsuario.ALUNO) {

            return ResponseEntity
                    .badRequest()
                    .body(Map.of(
                            "erro", "Este endpoint permite apenas alunos."
                    ));
        }

        try {

            Usuario usuario = usuarioFactory.criar(dto);

            Aluno salvo = (Aluno) usuarioService.cadastrar(
                    usuario,
                    dto.senha()
            );

            return ResponseEntity
                    .status(HttpStatus.CREATED)
                    .body(Map.of(
                            "mensagem", "Aluno cadastrado com sucesso!",
                            "id", salvo.getId(),
                            "nome", salvo.getNome(),
                            "email", salvo.getEmail(),
                            "numeroMatricula", salvo.getNumeroMatricula()
                    ));

        } catch (IllegalArgumentException e) {

            return ResponseEntity
                    .badRequest()
                    .body(Map.of(
                            "erro", e.getMessage()
                    ));
        }
    }
}
