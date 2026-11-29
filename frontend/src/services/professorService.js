
import api from "./api";

export async function listarProfessores() {
    const response = await api.get("/api/secretaria/professores");
    return response.data;
}

export async function buscarProfessor(id) {
    const response = await api.get(
        `/api/secretaria/professores/${id}`
    );

    return response.data;
}

export async function cadastrarProfessor(dados) {
    const response = await api.post(
        "/api/secretaria/professores",
        {
            ...dados,
            perfil: "PROFESSOR"
        }
    );

    return response.data;
}

export async function atualizarProfessor(id, dados) {
    const response = await api.put(
        `/api/secretaria/professores/${id}`,
        dados
    );

    return response.data;
}
