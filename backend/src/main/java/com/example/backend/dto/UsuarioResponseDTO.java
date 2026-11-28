package com.example.backend.dto;

import com.example.backend.model.enums.PerfilUsuario;

public record UsuarioResponseDTO(

        String id,
        String nome,
        String email,
        PerfilUsuario perfil,
        String numeroMatricula,
        String registro,
        String registroFuncional

) {}