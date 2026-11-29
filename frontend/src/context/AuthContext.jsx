import {
    createContext,
    useContext,
    useEffect,
    useState
} from "react";

import {
    login as autenticar,
    obterUsuarioAutenticado,
    logout as encerrarSessao
} from "../services/authService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {

    const [usuario, setUsuario] = useState(null);
    const [carregando, setCarregando] = useState(true);

    useEffect(() => {

        async function verificarSessao() {

            const credentials = sessionStorage.getItem("basicAuth");

            if (!credentials) {
                setCarregando(false);
                return;
            }

            try {
                const dados = await obterUsuarioAutenticado();
                setUsuario(dados);

            } catch {
                encerrarSessao();
                setUsuario(null);

            } finally {
                setCarregando(false);
            }
        }

        verificarSessao();

    }, []);

    async function login(email, senha) {

        const dados = await autenticar(email, senha);

        setUsuario(dados);

        return dados;
    }

    function logout() {
        encerrarSessao();
        setUsuario(null);
    }

    return (
        <AuthContext.Provider
            value={{
                usuario,
                carregando,
                login,
                logout,
                autenticado: !!usuario
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}