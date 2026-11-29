
import api from "./api";

const BASE_URL = "/api/professores";

export async function listarMinhasOfertas() {

    const response = await api.get(
        `${BASE_URL}/minhas-ofertas/detalhadas`
    );

    return response.data;
}

export async function listarAlunosMatriculados(ofertaId) {

    const response = await api.get(
        `${BASE_URL}/minhas-ofertas/${ofertaId}/alunos`
    );

    return response.data;
}
