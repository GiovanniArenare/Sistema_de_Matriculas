
import api from "./api";

const BASE_URL = "/api/secretaria/periodos";

export async function listarPeriodos() {
    const response = await api.get(BASE_URL);
    return response.data;
}

export async function buscarPeriodo(id) {
    const response = await api.get(`${BASE_URL}/${id}`);
    return response.data;
}

export async function buscarPeriodoPorSemestre(semestre) {
    const response = await api.get(`${BASE_URL}/semestre`, {
        params: { semestre }
    });

    return response.data;
}

export async function verificarPeriodoAberto(semestre) {
    const response = await api.get(`${BASE_URL}/aberto`, {
        params: { semestre }
    });

    return response.data;
}

export async function cadastrarPeriodo(dados) {
    const response = await api.post(BASE_URL, dados);
    return response.data;
}

export async function encerrarPeriodo(id) {
    const response = await api.patch(
        `${BASE_URL}/${id}/encerrar`
    );

    return response.data;
}
