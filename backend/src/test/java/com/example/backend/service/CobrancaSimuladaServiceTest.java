package com.example.backend.service;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;

import com.example.backend.model.NotificacaoCobranca;
import com.example.backend.repository.NotificacaoCobrancaRepository;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class CobrancaSimuladaServiceTest {

    private NotificacaoCobrancaRepository repository;
    private CobrancaSimuladaService service;

    @BeforeEach
    void configurar() {

        repository = mock(NotificacaoCobrancaRepository.class);

        service = new CobrancaSimuladaService(repository);
    }

    @Test
    void deveRegistrarNotificacaoDeCobranca() {

        service.receberInscricao("aluno1", "2027/1");

        ArgumentCaptor<NotificacaoCobranca> captor =
                ArgumentCaptor.forClass(NotificacaoCobranca.class);

        verify(repository).insert(captor.capture());

        NotificacaoCobranca notificacao = captor.getValue();

        assertNotNull(notificacao.getId());
        assertEquals("aluno1", notificacao.getAlunoId());
        assertEquals("2027/1", notificacao.getSemestre());
        assertEquals("ENVIADA", notificacao.getStatus());
        assertNotNull(notificacao.getDataEnvio());
    }

    @Test
    void naoDeveGerarNotificacaoDuplicada() {

        when(repository.existsById(anyString()))
                .thenReturn(false, true);

        service.receberInscricao("aluno1", "2027/1");
        service.receberInscricao("aluno1", "2027/1");

        verify(repository, times(1))
                .insert(any(NotificacaoCobranca.class));
    }

    @Test
    void deveGerarNotificacoesParaSemestresDiferentes() {

        service.receberInscricao("aluno1", "2027/1");
        service.receberInscricao("aluno1", "2027/2");

        ArgumentCaptor<NotificacaoCobranca> captor =
                ArgumentCaptor.forClass(NotificacaoCobranca.class);

        verify(repository, times(2))
                .insert(captor.capture());

        assertNotEquals(
                captor.getAllValues().get(0).getId(),
                captor.getAllValues().get(1).getId());
    }

    @Test
    void deveRejeitarAlunoInvalido() {

        assertThrows(
                IllegalArgumentException.class,
                () -> service.receberInscricao("", "2027/1"));

        verifyNoInteractions(repository);
    }

    @Test
    void deveRejeitarSemestreInvalido() {

        assertThrows(
                IllegalArgumentException.class,
                () -> service.receberInscricao("aluno1", ""));

        verifyNoInteractions(repository);
    }
}