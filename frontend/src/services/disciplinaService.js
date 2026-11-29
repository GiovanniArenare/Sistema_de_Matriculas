
import api from "./api";

export async function listarDisciplinas() {
    const response = await api.get("/api/secretaria/disciplinas");
    return response.data;
}

export async function cadastrarDisciplina(dados) {
    const response = await api.post("/api/secretaria/disciplinas", dados);
    return response.data;
}

export async function atualizarDisciplina(id, dados) {
    const response = await api.put(
        `/api/secretaria/disciplinas/${id}`,
        dados
    );

    return response.data;
}

export async function excluirDisciplina(id) {
    await api.delete(`/api/secretaria/disciplinas/${id}`);
}
