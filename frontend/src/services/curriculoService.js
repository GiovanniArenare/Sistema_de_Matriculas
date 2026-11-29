
import api from "./api";

export async function listarCurriculos() {
    const response = await api.get("/api/secretaria/curriculos");
    return response.data;
}

export async function buscarCurriculo(id) {
    const response = await api.get(`/api/secretaria/curriculos/${id}`);
    return response.data;
}

export async function buscarCurriculosPorCurso(cursoId) {
    const response = await api.get(
        `/api/secretaria/curriculos/curso/${cursoId}`
    );

    return response.data;
}

export async function cadastrarCurriculo(dados) {
    const response = await api.post(
        "/api/secretaria/curriculos",
        dados
    );

    return response.data;
}

export async function adicionarDisciplina(curriculoId, disciplinaId) {
    const response = await api.post(
        `/api/secretaria/curriculos/${curriculoId}/disciplinas/${disciplinaId}`
    );

    return response.data;
}

export async function removerDisciplina(curriculoId, disciplinaId) {
    const response = await api.delete(
        `/api/secretaria/curriculos/${curriculoId}/disciplinas/${disciplinaId}`
    );

    return response.data;
}
