package com.example.backend.service;

import com.example.backend.dto.AtualizacaoUsuarioDTO;
import com.example.backend.dto.UsuarioResponseDTO;
import com.example.backend.model.Usuario;
import com.example.backend.model.Aluno;
import com.example.backend.model.Professor;
import com.example.backend.model.Secretaria;
import com.example.backend.model.enums.PerfilUsuario;
import com.example.backend.repository.UsuarioRepository;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    public UsuarioService(
            UsuarioRepository usuarioRepository,
            PasswordEncoder passwordEncoder) {

        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public Usuario cadastrar(Usuario usuario, String senha) {

        if (usuarioRepository.existsByEmail(usuario.getEmail())) {
            throw new IllegalArgumentException(
                    "Já existe um usuário cadastrado com este e-mail."
            );
        }

        if (senha == null || senha.isBlank()) {
            throw new IllegalArgumentException(
                    "A senha não pode estar vazia."
            );
        }

        usuario.setSenhaHash(passwordEncoder.encode(senha));

        return usuarioRepository.save(usuario);
    }

    public List<UsuarioResponseDTO> listarPorPerfil(
            PerfilUsuario perfil) {

        return usuarioRepository.findByPerfil(perfil)
                .stream()
                .map(this::converterParaDTO)
                .toList();
    }

    public UsuarioResponseDTO buscarPorId(
            String id,
            PerfilUsuario perfil) {

        Usuario usuario = buscarUsuarioPorPerfil(id, perfil);

        return converterParaDTO(usuario);
    }

    public UsuarioResponseDTO atualizar(
            String id,
            PerfilUsuario perfil,
            AtualizacaoUsuarioDTO dto) {

        Usuario usuario = buscarUsuarioPorPerfil(id, perfil);

        String nome = dto.nome().trim();
        String email = dto.email().trim();

        if (nome.isBlank() || email.isBlank()) {
            throw new IllegalArgumentException(
                    "O nome e o e-mail são obrigatórios."
            );
        }

        if (!usuario.getEmail().equals(email)
                && usuarioRepository.existsByEmail(email)) {

            throw new IllegalArgumentException(
                    "Já existe um usuário cadastrado com este e-mail."
            );
        }

        if (usuario instanceof Aluno aluno) {

            if (dto.numeroMatricula() == null
                    || dto.numeroMatricula().isBlank()) {

                throw new IllegalArgumentException(
                        "O número de matrícula é obrigatório."
                );
            }

            aluno.setNumeroMatricula(
                    dto.numeroMatricula().trim()
            );

        } else if (usuario instanceof Professor professor) {

            if (dto.registro() == null
                    || dto.registro().isBlank()) {

                throw new IllegalArgumentException(
                        "O registro do professor é obrigatório."
                );
            }

            professor.setRegistro(dto.registro().trim());

        } else {

            throw new IllegalArgumentException(
                    "Este perfil não permite atualização por esta operação."
            );
        }

        usuario.setNome(nome);
        usuario.setEmail(email);

        Usuario atualizado = usuarioRepository.save(usuario);

        return converterParaDTO(atualizado);
    }

    private Usuario buscarUsuarioPorPerfil(
            String id,
            PerfilUsuario perfil) {

        Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Usuário não encontrado."
                ));

        if (usuario.getPerfil() != perfil) {

            throw new IllegalArgumentException(
                    "Usuário não encontrado para o perfil informado."
            );
        }

        return usuario;
    }

    private UsuarioResponseDTO converterParaDTO(Usuario usuario) {

        String numeroMatricula = null;
        String registro = null;
        String registroFuncional = null;

        if (usuario instanceof Aluno aluno) {

            numeroMatricula = aluno.getNumeroMatricula();

        } else if (usuario instanceof Professor professor) {

            registro = professor.getRegistro();

        } else if (usuario instanceof Secretaria secretaria) {

            registroFuncional = secretaria.getRegistroFuncional();
        }

        return new UsuarioResponseDTO(
                usuario.getId(),
                usuario.getNome(),
                usuario.getEmail(),
                usuario.getPerfil(),
                numeroMatricula,
                registro,
                registroFuncional
        );
    }
}