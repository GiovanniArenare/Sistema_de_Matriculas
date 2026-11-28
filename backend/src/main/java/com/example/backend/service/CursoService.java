package com.example.backend.service;

import com.example.backend.model.Curso;
import com.example.backend.model.Disciplina;
import com.example.backend.repository.CursoRepository;
import com.example.backend.repository.DisciplinaRepository;
import com.example.backend.repository.CurriculoRepository;

import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
public class CursoService {

    private final CursoRepository cursoRepository;
    private final DisciplinaRepository disciplinaRepository;
    private final CurriculoRepository curriculoRepository;

    public CursoService(
            CursoRepository cursoRepository,
            DisciplinaRepository disciplinaRepository,
            CurriculoRepository curriculoRepository) {

        this.cursoRepository = cursoRepository;
        this.disciplinaRepository = disciplinaRepository;
        this.curriculoRepository = curriculoRepository;
    }

    public List<Curso> listarTodos() {
        return cursoRepository.findAll();
    }

    public Curso buscarPorId(String id) {
        return cursoRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Curso não encontrado."
                ));
    }

    public List<Curso> buscarPorNome(String nome) {
        return cursoRepository.findByNomeContainingIgnoreCase(nome);
    }

    public Curso cadastrar(Curso curso) {

        validarCurso(curso);

        if (cursoRepository.existsByNomeIgnoreCase(curso.getNome())) {
            throw new IllegalArgumentException(
                    "Já existe um curso cadastrado com este nome."
            );
        }

        curso.setId(null);
        curso.setDisciplinas(
                validarDisciplinas(curso.getDisciplinas())
        );

        return cursoRepository.save(curso);
    }

    public Curso atualizar(String id, Curso dados) {

        Curso curso = buscarPorId(id);

        validarCurso(dados);

        cursoRepository.findByNomeIgnoreCase(dados.getNome())
                .ifPresent(existente -> {
                    if (!existente.getId().equals(id)) {
                        throw new IllegalArgumentException(
                                "Já existe outro curso com este nome."
                        );
                    }
                });

        curso.setNome(dados.getNome());
        curso.setTotalCreditos(dados.getTotalCreditos());

        return cursoRepository.save(curso);
    }

    public Curso adicionarDisciplina(
            String cursoId,
            String disciplinaId) {

        Curso curso = buscarPorId(cursoId);

        Disciplina disciplina = disciplinaRepository
                .findById(disciplinaId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Disciplina não encontrada."
                ));

        List<Disciplina> disciplinas = new ArrayList<>();

        if (curso.getDisciplinas() != null) {
            disciplinas.addAll(curso.getDisciplinas());
        }

        boolean existente = disciplinas.stream()
                .anyMatch(d -> disciplinaId.equals(d.getId()));

        if (existente) {
            throw new IllegalArgumentException(
                    "A disciplina já está associada ao curso."
            );
        }

        disciplinas.add(disciplina);
        curso.setDisciplinas(disciplinas);

        return cursoRepository.save(curso);
    }

    public Curso removerDisciplina(
            String cursoId,
            String disciplinaId) {

        Curso curso = buscarPorId(cursoId);

        List<Disciplina> disciplinas = new ArrayList<>();

        if (curso.getDisciplinas() != null) {
            disciplinas.addAll(curso.getDisciplinas());
        }

        boolean removida = disciplinas.removeIf(
                d -> disciplinaId.equals(d.getId())
        );

        if (!removida) {
            throw new IllegalArgumentException(
                    "A disciplina não está associada ao curso."
            );
        }

        curso.setDisciplinas(disciplinas);

        return cursoRepository.save(curso);
    }

    public void excluir(String id) {

        Curso curso = buscarPorId(id);

        if (!curriculoRepository.findByCursoId(id).isEmpty()) {
            throw new IllegalStateException(
                    "Não é possível excluir um curso que possui currículos."
            );
        }

        cursoRepository.delete(curso);
    }

    private List<Disciplina> validarDisciplinas(
            List<Disciplina> disciplinas) {

        List<Disciplina> resultado = new ArrayList<>();
        Set<String> ids = new HashSet<>();

        if (disciplinas == null) {
            return resultado;
        }

        for (Disciplina disciplina : disciplinas) {

            if (disciplina == null
                    || disciplina.getId() == null
                    || disciplina.getId().isBlank()) {

                throw new IllegalArgumentException(
                        "O ID da disciplina é obrigatório."
                );
            }

            String id = disciplina.getId().trim();

            if (!ids.add(id)) {
                throw new IllegalArgumentException(
                        "Existem disciplinas duplicadas no curso."
                );
            }

            Disciplina existente = disciplinaRepository
                    .findById(id)
                    .orElseThrow(() -> new IllegalArgumentException(
                            "Disciplina não encontrada."
                    ));

            resultado.add(existente);
        }

        return resultado;
    }

    private void validarCurso(Curso curso) {

        if (curso == null) {
            throw new IllegalArgumentException(
                    "Os dados do curso são obrigatórios."
            );
        }

        if (curso.getNome() == null || curso.getNome().isBlank()) {
            throw new IllegalArgumentException(
                    "O nome do curso é obrigatório."
            );
        }

        if (curso.getTotalCreditos() <= 0) {
            throw new IllegalArgumentException(
                    "O total de créditos deve ser maior que zero."
            );
        }

        curso.setNome(curso.getNome().trim());
    }
}