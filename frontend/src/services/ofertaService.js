
import api from "./api";

export async function listarOfertas() {
    const response = await api.get("/api/secretaria/ofertas");
    return response.data;
}

export async function buscarOferta(id) {
    const response = await api.get(
        `/api/secretaria/ofertas/${id}`
    );

    return response.data;
}

export async function buscarOfertasPorSemestre(semestre) {
    const response = await api.get(
        "/api/secretaria/ofertas/semestre",
        {
            params: { semestre }
        }
    );

    return response.data;
}

export async function buscarOfertasPorDisciplina(disciplinaId) {
    const response = await api.get(
        `/api/secretaria/ofertas/disciplina/${disciplinaId}`
    );

    return response.data;
}

export async function cadastrarOferta(dados) {
    const response = await api.post(
        "/api/secretaria/ofertas",
        dados
    );

    return response.data;
}
