package com.example.backend.service;

import com.example.backend.model.Disciplina;
import com.example.backend.repository.DisciplinaRepository;
import com.example.backend.repository.CursoRepository;
import com.example.backend.repository.CurriculoRepository;
import com.example.backend.repository.OfertaDisciplinaRepository;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class DisciplinaService {

    private final DisciplinaRepository disciplinaRepository;
    private final CursoRepository cursoRepository;
    private final CurriculoRepository curriculoRepository;
    private final OfertaDisciplinaRepository ofertaRepository;

    public DisciplinaService(
            DisciplinaRepository disciplinaRepository,
            CursoRepository cursoRepository,
            CurriculoRepository curriculoRepository,
            OfertaDisciplinaRepository ofertaRepository) {

        this.disciplinaRepository = disciplinaRepository;
        this.cursoRepository = cursoRepository;
        this.curriculoRepository = curriculoRepository;
        this.ofertaRepository = ofertaRepository;
    }

    public List<Disciplina> listarTodas() {
        return disciplinaRepository.findAll();
    }

    public Disciplina buscarPorId(String id) {
        return disciplinaRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Disciplina não encontrada."
                ));
    }

    public List<Disciplina> buscarPorNome(String nome) {
        return disciplinaRepository.findByNomeContainingIgnoreCase(nome);
    }

    public List<Disciplina> buscarPorCreditos(int creditos) {
        return disciplinaRepository.findByCreditos(creditos);
    }

    public Disciplina cadastrar(Disciplina disciplina) {

        validarDisciplina(disciplina);

        if (disciplinaRepository.existsByCodigoIgnoreCase(
                disciplina.getCodigo())) {

            throw new IllegalArgumentException(
                    "Já existe uma disciplina com este código."
            );
        }

        disciplina.setId(null);

        return disciplinaRepository.save(disciplina);
    }

    public Disciplina atualizar(String id, Disciplina dados) {

        Disciplina disciplina = buscarPorId(id);

        validarDisciplina(dados);

        disciplinaRepository.findByCodigoIgnoreCase(dados.getCodigo())
                .ifPresent(existente -> {
                    if (!existente.getId().equals(id)) {
                        throw new IllegalArgumentException(
                                "Já existe outra disciplina com este código."
                        );
                    }
                });

        disciplina.setCodigo(dados.getCodigo());
        disciplina.setNome(dados.getNome());
        disciplina.setCreditos(dados.getCreditos());

        return disciplinaRepository.save(disciplina);
    }

    public void excluir(String id) {

        Disciplina disciplina = buscarPorId(id);

        validarExclusao(id);

        disciplinaRepository.delete(disciplina);
    }

    private void validarExclusao(String id) {

        boolean vinculadaCurso = cursoRepository.findAll()
                .stream()
                .anyMatch(curso ->
                        curso.getDisciplinas() != null
                        && curso.getDisciplinas()
                                .stream()
                                .anyMatch(d ->
                                        d != null
                                        && id.equals(d.getId())
                                )
                );

        if (vinculadaCurso) {
            throw new IllegalStateException(
                    "Não é possível excluir uma disciplina vinculada a um curso."
            );
        }

        boolean vinculadaCurriculo = curriculoRepository.findAll()
                .stream()
                .anyMatch(curriculo ->
                        curriculo.getDisciplinaIds() != null
                        && curriculo.getDisciplinaIds().contains(id)
                );

        if (vinculadaCurriculo) {
            throw new IllegalStateException(
                    "Não é possível excluir uma disciplina vinculada a um currículo."
            );
        }

        if (!ofertaRepository.findByDisciplinaId(id).isEmpty()) {
            throw new IllegalStateException(
                    "Não é possível excluir uma disciplina que possui ofertas."
            );
        }
    }

    private void validarDisciplina(Disciplina disciplina) {

        if (disciplina == null) {
            throw new IllegalArgumentException(
                    "Os dados da disciplina são obrigatórios."
            );
        }

        if (disciplina.getCodigo() == null
                || disciplina.getCodigo().isBlank()) {

            throw new IllegalArgumentException(
                    "O código da disciplina é obrigatório."
            );
        }

        if (disciplina.getNome() == null
                || disciplina.getNome().isBlank()) {

            throw new IllegalArgumentException(
                    "O nome da disciplina é obrigatório."
            );
        }

        if (disciplina.getCreditos() <= 0) {
            throw new IllegalArgumentException(
                    "A quantidade de créditos deve ser maior que zero."
            );
        }

        disciplina.setCodigo(
                disciplina.getCodigo().trim().toUpperCase()
        );

        disciplina.setNome(disciplina.getNome().trim());
    }
}