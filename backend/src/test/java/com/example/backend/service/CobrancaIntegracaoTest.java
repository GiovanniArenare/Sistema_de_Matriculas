package com.example.backend.service;

import com.example.backend.model.Matricula;
import com.example.backend.model.NotificacaoCobranca;
import com.example.backend.model.OfertaDisciplina;
import com.example.backend.model.PeriodoMatricula;

import com.example.backend.model.enums.StatusMatricula;
import com.example.backend.model.enums.StatusOferta;
import com.example.backend.model.enums.TipoMatricula;

import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;

import org.springframework.dao.DuplicateKeyException;

import com.example.backend.repository.MatriculaRepository;
import com.example.backend.repository.NotificacaoCobrancaRepository;
import com.example.backend.repository.OfertaDisciplinaRepository;
import com.example.backend.repository.PeriodoMatriculaRepository;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
class CobrancaIntegracaoTest {

    @Autowired
    private PlatformTransactionManager transactionManager;

    @Autowired
    private CobrancaSimuladaService cobrancaService;

    @Autowired
    private PeriodoMatriculaService periodoService;

    @Autowired
    private PeriodoMatriculaRepository periodoRepository;

    @Autowired
    private OfertaDisciplinaRepository ofertaRepository;

    @Autowired
    private MatriculaRepository matriculaRepository;

    @Autowired
    private NotificacaoCobrancaRepository cobrancaRepository;

    private String semestre;
    private String periodoId;

    private final List<String> ofertaIds = new ArrayList<>();
    private final List<String> matriculaIds = new ArrayList<>();

    @BeforeEach
    void configurar() {

        semestre = "TESTE-COBRANCA-" + UUID.randomUUID();

        PeriodoMatricula periodo = new PeriodoMatricula(
                semestre,
                LocalDateTime.now().minusDays(1),
                LocalDateTime.now().plusDays(1));

        periodoId = periodoRepository.save(periodo).getId();
    }

    @AfterEach
    void limpar() {

        if (semestre != null) {
            cobrancaRepository.deleteAll(
                    cobrancaRepository.findBySemestre(semestre));
        }

        matriculaRepository.deleteAllById(matriculaIds);

        ofertaRepository.deleteAllById(ofertaIds);

        if (periodoId != null) {
            periodoRepository.deleteById(periodoId);
        }
    }

    private OfertaDisciplina criarOferta(int quantidade) {

        OfertaDisciplina oferta = new OfertaDisciplina(
                "disciplina-" + UUID.randomUUID(),
                "professor-teste",
                semestre);

        oferta.setQuantidadeMatriculados(quantidade);

        oferta = ofertaRepository.save(oferta);

        ofertaIds.add(oferta.getId());

        return oferta;
    }

    private Matricula criarMatricula(
            String alunoId,
            OfertaDisciplina oferta,
            boolean cancelada) {

        Matricula matricula = new Matricula(
                alunoId,
                oferta.getId(),
                TipoMatricula.PRIMEIRA_OPCAO);

        if (cancelada) {
            matricula.cancelar();
        }

        matricula = matriculaRepository.save(matricula);

        matriculaIds.add(matricula.getId());

        return matricula;
    }

    @Test
    void deveNotificarAlunosDeOfertaAtiva() {

        OfertaDisciplina oferta = criarOferta(3);

        criarMatricula("aluno-1", oferta, false);
        criarMatricula("aluno-2", oferta, false);
        criarMatricula("aluno-3", oferta, false);

        periodoService.encerrar(periodoId);

        List<NotificacaoCobranca> notificacoes = cobrancaRepository.findBySemestre(semestre);

        assertEquals(3, notificacoes.size());

        for (NotificacaoCobranca notificacao : notificacoes) {

            assertEquals("ENVIADA", notificacao.getStatus());
            assertEquals(semestre, notificacao.getSemestre());
            assertNotNull(notificacao.getDataEnvio());
        }

        assertEquals(
                StatusOferta.ATIVA,
                ofertaRepository.findById(oferta.getId())
                        .orElseThrow().getStatus());
    }

    @Test
    void deveNotificarAlunoUmaUnicaVezPorSemestre() {

        OfertaDisciplina oferta1 = criarOferta(3);
        OfertaDisciplina oferta2 = criarOferta(3);

        criarMatricula("aluno-1", oferta1, false);
        criarMatricula("aluno-2", oferta1, false);
        criarMatricula("aluno-3", oferta1, false);

        criarMatricula("aluno-1", oferta2, false);
        criarMatricula("aluno-2", oferta2, false);
        criarMatricula("aluno-3", oferta2, false);

        periodoService.encerrar(periodoId);

        assertEquals(
                3,
                cobrancaRepository.findBySemestre(semestre).size());

        assertEquals(
                1,
                cobrancaRepository.findByAlunoIdAndSemestre(
                        "aluno-1", semestre).size());
    }

    @Test
    void naoDeveNotificarAlunosComMatriculasIndeferidas() {

        OfertaDisciplina oferta = criarOferta(2);

        Matricula matricula1 = criarMatricula("aluno-1", oferta, false);

        Matricula matricula2 = criarMatricula("aluno-2", oferta, false);

        periodoService.encerrar(periodoId);

        assertTrue(
                cobrancaRepository.findBySemestre(semestre)
                        .isEmpty());

        assertEquals(
                StatusMatricula.INDEFERIDA,
                matriculaRepository.findById(matricula1.getId())
                        .orElseThrow().getStatus());

        assertEquals(
                StatusMatricula.INDEFERIDA,
                matriculaRepository.findById(matricula2.getId())
                        .orElseThrow().getStatus());
    }

    @Test
    void naoDeveNotificarAlunoComMatriculaCancelada() {

        OfertaDisciplina oferta = criarOferta(3);

        criarMatricula("aluno-1", oferta, false);
        criarMatricula("aluno-2", oferta, false);
        criarMatricula("aluno-3", oferta, false);

        Matricula cancelada = criarMatricula("aluno-4", oferta, true);

        periodoService.encerrar(periodoId);

        assertEquals(
                3,
                cobrancaRepository.findBySemestre(semestre).size());

        assertTrue(
                cobrancaRepository.findByAlunoIdAndSemestre(
                        "aluno-4", semestre).isEmpty());

        assertEquals(
                StatusMatricula.CANCELADA,
                matriculaRepository.findById(cancelada.getId())
                        .orElseThrow().getStatus());
    }

    @Test
    void naoDeveDuplicarNotificacoesAoReencerrarPeriodo() {

        OfertaDisciplina oferta = criarOferta(3);

        criarMatricula("aluno-1", oferta, false);
        criarMatricula("aluno-2", oferta, false);
        criarMatricula("aluno-3", oferta, false);

        periodoService.encerrar(periodoId);

        assertThrows(
                IllegalStateException.class,
                () -> periodoService.encerrar(periodoId));

        assertEquals(
                3,
                cobrancaRepository.findBySemestre(semestre).size());
    }

    @Test
    void naoDeveDuplicarNotificacaoPersistida() {

        cobrancaService.receberInscricao("aluno-1", semestre);

        NotificacaoCobranca original = cobrancaRepository.findByAlunoIdAndSemestre(
                "aluno-1", semestre).get(0);

        cobrancaService.receberInscricao("aluno-1", semestre);

        List<NotificacaoCobranca> notificacoes = cobrancaRepository.findByAlunoIdAndSemestre(
                "aluno-1", semestre);

        assertEquals(1, notificacoes.size());

        assertEquals(
                original.getId(),
                notificacoes.get(0).getId());

        assertEquals(
                original.getDataEnvio(),
                notificacoes.get(0).getDataEnvio());
    }

    @Test
    void deveDesfazerAlteracoesQuandoEncerramentoFalhar() {

        OfertaDisciplina oferta1 = criarOferta(3);
        OfertaDisciplina oferta2 = criarOferta(3);

        criarMatricula("aluno-1", oferta1, false);
        criarMatricula("aluno-2", oferta1, false);
        criarMatricula("aluno-3", oferta1, false);

        // Forçar um estado que impede a finalização
        oferta2.setStatus(StatusOferta.ENCERRADA);
        ofertaRepository.save(oferta2);

        assertThrows(
                IllegalStateException.class,
                () -> periodoService.encerrar(periodoId));

        assertFalse(
                periodoRepository.findById(periodoId)
                        .orElseThrow().isEncerrado());

        assertEquals(
                StatusOferta.ABERTA,
                ofertaRepository.findById(oferta1.getId())
                        .orElseThrow().getStatus());

        assertTrue(
                cobrancaRepository.findBySemestre(semestre)
                        .isEmpty());
    }

    @Test
    void deveDesfazerNotificacaoQuandoTransacaoFalhar() {

        TransactionTemplate transaction = new TransactionTemplate(transactionManager);

        assertThrows(IllegalStateException.class, () -> {

            transaction.executeWithoutResult(status -> {

                cobrancaService.receberInscricao(
                        "aluno-1", semestre);

                assertEquals(
                        1,
                        cobrancaRepository
                                .findBySemestre(semestre).size());

                // Simular falha após gravar a notificação
                throw new IllegalStateException(
                        "Falha simulada na transação.");
            });
        });

        // A notificação deve ter sido desfeita
        assertTrue(
                cobrancaRepository.findBySemestre(semestre)
                        .isEmpty());
    }

    @Test
    void naoDeveDuplicarNotificacoesSimultaneas() throws Exception {

        ExecutorService executor = Executors.newFixedThreadPool(2);

        CountDownLatch inicio = new CountDownLatch(1);

        try {

            Future<Boolean> primeira = executor.submit(() -> {

                inicio.await();

                try {
                    cobrancaService.receberInscricao(
                            "aluno-1", semestre);

                    return true;

                } catch (DuplicateKeyException e) {
                    return false;
                }
            });

            Future<Boolean> segunda = executor.submit(() -> {

                inicio.await();

                try {
                    cobrancaService.receberInscricao(
                            "aluno-1", semestre);

                    return true;

                } catch (DuplicateKeyException e) {
                    return false;
                }
            });

            // Liberar as duas chamadas simultaneamente
            inicio.countDown();

            boolean resultado1 = primeira.get(30, TimeUnit.SECONDS);
            boolean resultado2 = segunda.get(30, TimeUnit.SECONDS);

            assertTrue(resultado1 || resultado2);

            assertEquals(
                    1,
                    cobrancaRepository.findByAlunoIdAndSemestre(
                            "aluno-1", semestre).size());

        } finally {
            executor.shutdownNow();
        }
    }
}