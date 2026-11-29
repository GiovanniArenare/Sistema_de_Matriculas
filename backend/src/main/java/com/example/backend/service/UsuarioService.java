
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

    private final IdentificadorAcademicoService identificadorService;

    public UsuarioService(
            UsuarioRepository usuarioRepository,
            PasswordEncoder passwordEncoder,
            IdentificadorAcademicoService identificadorService) {

        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
        this.identificadorService = identificadorService;
    }

    // CADASTRAR USUÁRIO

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

        if (senha.length() < 8) {
            throw new IllegalArgumentException(
                    "A senha deve ter pelo menos 8 caracteres."
            );
        }

        // Gerar identificadores automaticamente

        if (usuario instanceof Aluno aluno) {

            aluno.setNumeroMatricula(
                    identificadorService.gerarMatriculaAluno()
            );

        } else if (usuario instanceof Professor professor) {

            professor.setRegistro(
                    identificadorService.gerarRegistroProfessor()
            );
        }

        usuario.setSenhaHash(
                passwordEncoder.encode(senha)
        );

        return usuarioRepository.save(usuario);
    }

    // LISTAR USUÁRIOS POR PERFIL

    public List<UsuarioResponseDTO> listarPorPerfil(
            PerfilUsuario perfil) {

        return usuarioRepository.findByPerfil(perfil)
                .stream()
                .map(this::converterParaDTO)
                .toList();
    }

    // BUSCAR USUÁRIO POR ID

    public UsuarioResponseDTO buscarPorId(
            String id,
            PerfilUsuario perfil) {

        Usuario usuario = buscarUsuarioPorPerfil(id, perfil);

        return converterParaDTO(usuario);
    }

    // ATUALIZAR USUÁRIO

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

        if (!(usuario instanceof Aluno)
                && !(usuario instanceof Professor)) {

            throw new IllegalArgumentException(
                    "Este perfil não permite atualização por esta operação."
            );
        }

        // Impedir alteração da matrícula do aluno

        if (usuario instanceof Aluno aluno) {

            if (dto.numeroMatricula() != null
                    && !dto.numeroMatricula().equals(
                            aluno.getNumeroMatricula())) {

                throw new IllegalArgumentException(
                        "O número de matrícula não pode ser alterado."
                );
            }
        }

        // Impedir alteração do registro do professor

        if (usuario instanceof Professor professor) {

            if (dto.registro() != null
                    && !dto.registro().equals(
                            professor.getRegistro())) {

                throw new IllegalArgumentException(
                        "O registro do professor não pode ser alterado."
                );
            }
        }

        // Somente nome e e-mail podem ser atualizados

        usuario.setNome(nome);
        usuario.setEmail(email);

        Usuario atualizado = usuarioRepository.save(usuario);

        return converterParaDTO(atualizado);
    }

    // BUSCAR USUÁRIO E VALIDAR PERFIL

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

    // CONVERTER USUÁRIO PARA DTO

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
