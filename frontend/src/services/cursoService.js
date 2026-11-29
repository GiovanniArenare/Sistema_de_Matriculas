
import api from "./api";

export async function listarCursos() {
    const response = await api.get("/api/secretaria/cursos");
    return response.data;
}

export async function cadastrarCurso(dados) {
    const response = await api.post("/api/secretaria/cursos", dados);
    return response.data;
}

export async function atualizarCurso(id, dados) {
    const response = await api.put(`/api/secretaria/cursos/${id}`, dados);
    return response.data;
}

export async function excluirCurso(id) {
    await api.delete(`/api/secretaria/cursos/${id}`);
}
