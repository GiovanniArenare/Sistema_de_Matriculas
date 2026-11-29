
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    GraduationCap,
    Mail,
    Lock,
    ArrowRight,
    Eye,
    EyeOff
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import "./Login.css";

export default function Login() {

    const { login } = useAuth();
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [senha, setSenha] = useState("");
    const [mostrarSenha, setMostrarSenha] = useState(false);
    const [erro, setErro] = useState("");
    const [enviando, setEnviando] = useState(false);

    async function handleSubmit(e) {

        e.preventDefault();

        setErro("");
        setEnviando(true);

        try {

            const usuario = await login(email, senha);

            const permissoes = usuario.permissoes || [];

            if (permissoes.includes("ROLE_ALUNO")) {
                navigate("/aluno");

            } else if (permissoes.includes("ROLE_PROFESSOR")) {
                navigate("/professor");

            } else if (permissoes.includes("ROLE_SECRETARIA")) {
                navigate("/secretaria");

            } else {
                setErro("Perfil de usuário não reconhecido.");
            }

        } catch (error) {

            if (error.response?.status === 401) {
                setErro("E-mail ou senha incorretos.");

            } else if (error.response?.status === 403) {
                setErro("Você não possui permissão para acessar o sistema.");

            } else {
                setErro("Não foi possível conectar ao servidor.");
            }

        } finally {
            setEnviando(false);
        }
    }

    return (
        <main className="login-page">

            <section className="login-container">

                <div className="login-brand">

                    <div className="login-logo">
                        <GraduationCap size={34} />
                    </div>

                    <h1>Matrícula Fácil</h1>

                    <p>SISTEMA DE GESTÃO ACADÊMICA</p>

                </div>

                <div className="login-content">

                    <div className="login-heading">

                        <h2>Bem-vindo!</h2>

                        <p>
                            Entre com suas credenciais para
                            acessar o sistema.
                        </p>

                    </div>

                    <form onSubmit={handleSubmit}>

                        <div className="login-field">

                            <label htmlFor="email">
                                E-mail institucional
                            </label>

                            <div className="login-input">

                                <Mail size={19} />

                                <input
                                    id="email"
                                    type="email"
                                    placeholder="seu.email@universidade.com"
                                    value={email}
                                    onChange={e => setEmail(e.target.value)}
                                    autoComplete="username"
                                    required
                                />

                            </div>

                        </div>

                        <div className="login-field">

                            <label htmlFor="senha">
                                Senha
                            </label>

                            <div className="login-input">

                                <Lock size={19} />

                                <input
                                    id="senha"
                                    type={mostrarSenha ? "text" : "password"}
                                    placeholder="Digite sua senha"
                                    value={senha}
                                    onChange={e => setSenha(e.target.value)}
                                    autoComplete="current-password"
                                    required
                                />

                                <button
                                    type="button"
                                    className="login-mostrar-senha"
                                    onClick={() =>
                                        setMostrarSenha(anterior => !anterior)
                                    }
                                    aria-label={
                                        mostrarSenha
                                            ? "Ocultar senha"
                                            : "Mostrar senha"
                                    }
                                    title={
                                        mostrarSenha
                                            ? "Ocultar senha"
                                            : "Mostrar senha"
                                    }
                                >

                                    {mostrarSenha
                                        ? <EyeOff size={19} />
                                        : <Eye size={19} />
                                    }

                                </button>

                            </div>

                        </div>

                        {erro && (
                            <div
                                className="login-error"
                                role="alert"
                            >
                                {erro}
                            </div>
                        )}

                        <button
                            type="submit"
                            className="login-button"
                            disabled={enviando}
                        >

                            {enviando
                                ? "Entrando..."
                                : "Entrar no sistema"
                            }

                            {!enviando && <ArrowRight size={19} />}

                        </button>

                    </form>

                    <div className="login-footer">

                        Acesso exclusivo para alunos,
                        professores e secretaria.

                    </div>

                </div>

            </section>

            <footer className="login-copyright">
                Sistema de Matrículas Universitárias
            </footer>

        </main>
    );
}
