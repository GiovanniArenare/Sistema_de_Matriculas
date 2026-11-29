
import api from "./api";

const BASE_URL = "/api/alunos";

// OFERTAS

export async function listarOfertasAluno() {
    const response = await api.get(
        `${BASE_URL}/ofertas`
    );

    return response.data;
}

export async function buscarOfertaAluno(id) {
    const response = await api.get(
        `${BASE_URL}/ofertas/${id}`
    );

    return response.data;
}

export async function listarOfertasPorSemestre(semestre) {
    const response = await api.get(
        `${BASE_URL}/ofertas/semestre`,
        {
            params: { semestre }
        }
    );

    return response.data;
}

// PERÍODOS

export async function listarPeriodosAluno() {
    const response = await api.get(
        `${BASE_URL}/periodos`
    );

    return response.data;
}

export async function buscarPeriodoAluno(semestre) {
    const response = await api.get(
        `${BASE_URL}/periodos/semestre`,
        {
            params: { semestre }
        }
    );

    return response.data;
}

export async function verificarPeriodoAluno(semestre) {
    const response = await api.get(
        `${BASE_URL}/periodos/aberto`,
        {
            params: { semestre }
        }
    );

    return response.data;
}

// MATRÍCULAS

export async function listarMinhasMatriculas() {
    const response = await api.get(
        `${BASE_URL}/matriculas`
    );

    return response.data;
}

export async function solicitarMatricula(ofertaId, tipo) {
    const response = await api.post(
        `${BASE_URL}/matriculas`,
        {
            ofertaId,
            tipo
        }
    );

    return response.data;
}

export async function cancelarMatricula(id) {
    const response = await api.patch(
        `${BASE_URL}/matriculas/${id}/cancelar`
    );

    return response.data;
}
