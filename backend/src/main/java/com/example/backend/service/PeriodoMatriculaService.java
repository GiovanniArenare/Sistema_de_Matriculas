package com.example.backend.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;
import java.util.HashSet;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.backend.model.PeriodoMatricula;
import com.example.backend.model.OfertaDisciplina;
import com.example.backend.model.Matricula;
import com.example.backend.model.ServicoCobranca;

import com.example.backend.model.enums.StatusMatricula;
import com.example.backend.model.enums.StatusOferta;

import com.example.backend.repository.PeriodoMatriculaRepository;
import com.example.backend.repository.OfertaDisciplinaRepository;
import com.example.backend.repository.MatriculaRepository;

@Service
public class PeriodoMatriculaService {

    private final PeriodoMatriculaRepository repository;
    private final OfertaDisciplinaRepository ofertaRepository;
    private final MatriculaRepository matriculaRepository;
    private final ServicoCobranca servicoCobranca;

    public PeriodoMatriculaService(
            PeriodoMatriculaRepository repository,
            OfertaDisciplinaRepository ofertaRepository,
            MatriculaRepository matriculaRepository,
            ServicoCobranca servicoCobranca) {

        this.repository = repository;
        this.ofertaRepository = ofertaRepository;
        this.matriculaRepository = matriculaRepository;
        this.servicoCobranca = servicoCobranca;
    }

    // Listar todos os períodos
    public List<PeriodoMatricula> listarTodos() {
        return repository.findAll();
    }

    public List<PeriodoMatricula> listarPeriodosPendentes() {
        return repository.findByEncerradoFalse();
    }

    // Buscar período pelo ID
    public PeriodoMatricula buscarPorId(String id) {

        return repository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Período de matrícula não encontrado."));
    }

    // Buscar período pelo semestre
    public PeriodoMatricula buscarPorSemestre(String semestre) {

        return repository.findBySemestre(semestre)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Não existe período de matrícula para o semestre informado."));
    }

    // Cadastrar novo período
    public PeriodoMatricula cadastrar(
            String semestre,
            LocalDateTime inicio,
            LocalDateTime fim) {

        if (semestre == null || semestre.isBlank()) {
            throw new IllegalArgumentException(
                    "O semestre é obrigatório.");
        }

        semestre = semestre.trim();

        if (repository.existsBySemestre(semestre)) {
            throw new IllegalArgumentException(
                    "Já existe um período de matrícula para este semestre.");
        }

        PeriodoMatricula periodo =
                new PeriodoMatricula(semestre, inicio, fim);

        return repository.save(periodo);
    }

    // Verificar se o semestre está aberto para matrículas
    public boolean estaAberto(String semestre) {

        PeriodoMatricula periodo = buscarPorSemestre(semestre);

        return periodo.estaAberto(LocalDateTime.now());
    }

    // Encerrar período e notificar o sistema de cobrança
    @Transactional
    public PeriodoMatricula encerrar(String id) {

        PeriodoMatricula periodo = buscarPorId(id);

        periodo.encerrar();

        List<OfertaDisciplina> ofertas =
                ofertaRepository.findBySemestre(
                        periodo.getSemestre());

        Set<String> alunosParaCobranca = new HashSet<>();

        for (OfertaDisciplina oferta : ofertas) {

            oferta.finalizarMatriculas();

            List<Matricula> matriculas =
                    matriculaRepository.findByOfertaIdAndStatus(
                            oferta.getId(),
                            StatusMatricula.INSCRITA);

            if (oferta.getStatus() == StatusOferta.CANCELADA) {

                for (Matricula matricula : matriculas) {
                    matricula.indeferir();
                }

                matriculaRepository.saveAll(matriculas);

            } else if (oferta.getStatus() == StatusOferta.ATIVA) {

                for (Matricula matricula : matriculas) {
                    alunosParaCobranca.add(
                            matricula.getAlunoId());
                }
            }
        }

        ofertaRepository.saveAll(ofertas);

        PeriodoMatricula periodoEncerrado =
                repository.save(periodo);

        // Notificar uma única vez cada aluno do semestre
        for (String alunoId : alunosParaCobranca) {

            servicoCobranca.receberInscricao(
                    alunoId,
                    periodo.getSemestre());
        }

        return periodoEncerrado;
    }
}