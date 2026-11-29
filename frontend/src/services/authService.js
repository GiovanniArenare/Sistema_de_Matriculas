import api from "./api";

export async function login(email, senha) {

    const credentials = btoa(`${email.trim()}:${senha}`);

    const response = await api.get("/api/auth/me", {
        headers: {
            Authorization: `Basic ${credentials}`
        }
    });

    sessionStorage.setItem("basicAuth", credentials);

    return response.data;
}

export async function obterUsuarioAutenticado() {
    const response = await api.get("/api/auth/me");
    return response.data;
}

export function logout() {
    sessionStorage.removeItem("basicAuth");
}