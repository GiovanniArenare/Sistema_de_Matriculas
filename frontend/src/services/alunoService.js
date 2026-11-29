
import api from "./api";

export async function listarAlunos() {
    const response = await api.get("/api/secretaria/alunos");
    return response.data;
}

export async function buscarAluno(id) {
    const response = await api.get(
        `/api/secretaria/alunos/${id}`
    );

    return response.data;
}

export async function cadastrarAluno(dados) {
    const response = await api.post(
        "/api/usuarios/alunos",
        {
            ...dados,
            perfil: "ALUNO"
        }
    );

    return response.data;
}

export async function atualizarAluno(id, dados) {
    const response = await api.put(
        `/api/secretaria/alunos/${id}`,
        dados
    );

    return response.data;
}
