
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    ArrowLeft,
    Plus,
    Search,
    RefreshCw,
    Users,
    UserRound,
    GraduationCap,
    Pencil,
    X,
    Mail,
    Lock,
    IdCard,
    AlertCircle,
    CheckCircle2,
    Eye,
    EyeOff
} from "lucide-react";

import {
    listarAlunos,
    cadastrarAluno,
    atualizarAluno
} from "../../services/alunoService";

import "./Professores.css";
import "./Alunos.css";

const formularioInicial = {
    nome: "",
    email: "",
    numeroMatricula: "",
    senha: ""
};

function obterMensagemErro(erro) {
    const dados = erro.response?.data;

    return dados?.mensagem ||
        dados?.message ||
        dados?.erro ||
        "Não foi possível realizar a operação.";
}

export default function Alunos() {

    const navigate = useNavigate();

    const [alunos, setAlunos] = useState([]);
    const [busca, setBusca] = useState("");

    const [carregando, setCarregando] = useState(true);
    const [salvando, setSalvando] = useState(false);

    const [erro, setErro] = useState("");
    const [sucesso, setSucesso] = useState("");
    const [erroFormulario, setErroFormulario] = useState("");

    const [modalAberto, setModalAberto] = useState(false);
    const [alunoEditando, setAlunoEditando] = useState(null);
    const [mostrarSenha, setMostrarSenha] = useState(false);

    const [formulario, setFormulario] = useState(formularioInicial);

    async function carregarAlunos() {
        try {
            setCarregando(true);
            setErro("");

            const dados = await listarAlunos();

            if (!Array.isArray(dados)) {
                throw new Error("Resposta inválida da API.");
            }

            setAlunos(dados);

        } catch (erro) {
            setErro(obterMensagemErro(erro));
        } finally {
            setCarregando(false);
        }
    }

    useEffect(() => {
        carregarAlunos();
    }, []);

    useEffect(() => {
        if (!sucesso) return;

        const timer = setTimeout(() => {
            setSucesso("");
        }, 4000);

        return () => clearTimeout(timer);

    }, [sucesso]);

    function abrirCadastro() {
        setAlunoEditando(null);
        setFormulario({ ...formularioInicial });
        setErroFormulario("");
        setMostrarSenha(false);
        setModalAberto(true);
    }

    function abrirEdicao(aluno) {
        setAlunoEditando(aluno);

        setFormulario({
            nome: aluno.nome || "",
            email: aluno.email || "",
            numeroMatricula: aluno.numeroMatricula || "",
            senha: ""
        });

        setErroFormulario("");
        setMostrarSenha(false);
        setModalAberto(true);
    }

    function fecharModal() {
        if (salvando) return;

        setModalAberto(false);
        setAlunoEditando(null);
        setFormulario({ ...formularioInicial });
        setErroFormulario("");
        setMostrarSenha(false);
    }

    function alterarCampo(evento) {
        const { name, value } = evento.target;

        setFormulario(anterior => ({
            ...anterior,
            [name]: value
        }));
    }

    async function salvarAluno(evento) {
        evento.preventDefault();

        setErroFormulario("");

        const dados = {
            nome: formulario.nome.trim(),
            email: formulario.email.trim()
        };

        if (
            !dados.nome ||
            !dados.email
        ) {
            setErroFormulario(
                "Preencha todos os campos obrigatórios."
            );

            return;
        }

        if (!alunoEditando && formulario.senha.length < 8) {
            setErroFormulario(
                "A senha deve ter pelo menos 8 caracteres."
            );

            return;
        }

        try {
            setSalvando(true);

            if (alunoEditando) {

                await atualizarAluno(
                    alunoEditando.id,
                    dados
                );

                setSucesso(
                    "Aluno atualizado com sucesso!"
                );

            } else {

                const cadastrado = await cadastrarAluno({
                    ...dados,
                    senha: formulario.senha
                });

                setSucesso(
                    `Aluno cadastrado com sucesso! Número de matrícula: ${cadastrado.numeroMatricula}`
                );
            }

            setModalAberto(false);
            setAlunoEditando(null);
            setFormulario({ ...formularioInicial });
            setMostrarSenha(false);

            await carregarAlunos();

        } catch (erro) {
            setErroFormulario(obterMensagemErro(erro));
        } finally {
            setSalvando(false);
        }
    }

    const alunosFiltrados = alunos.filter(aluno => {

        const termo = busca.trim().toLowerCase();

        return [
            aluno.nome,
            aluno.email,
            aluno.numeroMatricula
        ].some(valor =>
            String(valor || "")
                .toLowerCase()
                .includes(termo)
        );
    });

    return (
        <main className="professores-page alunos-page">

            {/* CABEÇALHO */}

            <header className="professores-header">

                <div className="professores-header-info">

                    <button
                        type="button"
                        className="professores-voltar"
                        onClick={() => navigate("/secretaria")}
                        aria-label="Voltar ao painel"
                    >
                        <ArrowLeft size={20} />
                    </button>

                    <div>

                        <span className="professores-eyebrow">
                            ADMINISTRAÇÃO ACADÊMICA
                        </span>

                        <h1>Gerenciamento de alunos</h1>

                        <p>
                            Cadastre, consulte e organize os
                            alunos da instituição.
                        </p>

                    </div>

                </div>

                <button
                    type="button"
                    className="professores-primary"
                    onClick={abrirCadastro}
                >
                    <Plus size={19} />
                    Novo aluno
                </button>

            </header>

            {/* INDICADORES */}

            <section className="professores-indicadores">

                <article className="professores-indicador">

                    <div className="professores-indicador-icon azul">
                        <Users size={24} />
                    </div>

                    <div>

                        <span>Total de alunos cadastrados</span>

                        <strong>
                            {carregando || erro
                                ? "—"
                                : alunos.length}
                        </strong>

                    </div>

                </article>

                <article className="professores-indicador">

                    <div className="professores-indicador-icon verde">
                        <GraduationCap size={24} />
                    </div>

                    <div>
                        <span>Perfil de acesso</span>
                        <strong>Aluno</strong>
                    </div>

                </article>

            </section>

            {/* NOTIFICAÇÕES */}

            {sucesso && (

                <div
                    className="professores-alerta sucesso"
                    role="status"
                >

                    <CheckCircle2 size={20} />

                    <span>{sucesso}</span>

                    <button
                        type="button"
                        onClick={() => setSucesso("")}
                        aria-label="Fechar aviso"
                    >
                        <X size={18} />
                    </button>

                </div>

            )}

            {erro && (

                <div
                    className="professores-alerta erro"
                    role="alert"
                >

                    <AlertCircle size={20} />

                    <span>{erro}</span>

                </div>

            )}

            {/* LISTAGEM */}

            <section className="professores-panel">

                <div className="professores-panel-header">

                    <div>

                        <h2>Alunos cadastrados</h2>

                        <p>
                            Consulte e gerencie os estudantes
                            da instituição.
                        </p>

                    </div>

                    <div className="professores-filtros">

                        <div className="professores-busca">

                            <Search size={18} />

                            <input
                                type="search"
                                placeholder="Buscar aluno..."
                                aria-label="Buscar aluno"
                                value={busca}
                                onChange={evento =>
                                    setBusca(evento.target.value)
                                }
                            />

                            {busca && (

                                <button
                                    type="button"
                                    onClick={() => setBusca("")}
                                    aria-label="Limpar busca"
                                >
                                    <X size={16} />
                                </button>

                            )}

                        </div>

                        <button
                            type="button"
                            className="professores-refresh"
                            onClick={carregarAlunos}
                            disabled={carregando}
                            title="Atualizar lista"
                            aria-label="Atualizar lista"
                        >

                            <RefreshCw
                                size={18}
                                className={
                                    carregando
                                        ? "professores-spin"
                                        : ""
                                }
                            />

                        </button>

                    </div>

                </div>

                {carregando ? (

                    <div className="professores-empty">

                        <RefreshCw
                            size={30}
                            className="professores-spin"
                        />

                        <strong>Carregando alunos...</strong>

                    </div>

                ) : erro ? (

                    <div className="professores-empty">

                        <AlertCircle size={30} />

                        <strong>
                            Não foi possível carregar a lista
                        </strong>

                        <p>
                            Utilize o botão de atualizar
                            para tentar novamente.
                        </p>

                    </div>

                ) : alunosFiltrados.length === 0 ? (

                    <div className="professores-empty">

                        <div className="professores-empty-icon">
                            <GraduationCap size={32} />
                        </div>

                        <strong>Nenhum aluno encontrado</strong>

                        <p>
                            {busca
                                ? "Tente pesquisar por outro termo."
                                : "Cadastre o primeiro aluno da instituição."}
                        </p>

                    </div>

                ) : (

                    <div className="professores-table-wrapper">

                        <table className="professores-table">

                            <thead>

                                <tr>
                                    <th>Aluno</th>
                                    <th>E-mail</th>
                                    <th>Matrícula</th>
                                    <th>Ações</th>
                                </tr>

                            </thead>

                            <tbody>

                                {alunosFiltrados.map(aluno => (

                                    <tr key={aluno.id}>

                                        <td>

                                            <div className="professores-identidade">

                                                <div className="professores-avatar">
                                                    <UserRound size={21} />
                                                </div>

                                                <div>

                                                    <strong>
                                                        {aluno.nome}
                                                    </strong>

                                                    <span>
                                                        Estudante
                                                    </span>

                                                </div>

                                            </div>

                                        </td>

                                        <td>

                                            <div className="professores-email">

                                                <Mail size={15} />

                                                {aluno.email}

                                            </div>

                                        </td>

                                        <td>

                                            <span className="professores-registro alunos-matricula">
                                                {aluno.numeroMatricula || "—"}
                                            </span>

                                        </td>

                                        <td>

                                            <button
                                                type="button"
                                                className="professores-editar"
                                                onClick={() =>
                                                    abrirEdicao(aluno)
                                                }
                                                title="Editar aluno"
                                                aria-label={`Editar ${aluno.nome}`}
                                            >
                                                <Pencil size={17} />
                                            </button>

                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>

                )}

                {!carregando && !erro && (

                    <footer className="professores-panel-footer">

                        Exibindo {alunosFiltrados.length} de{" "}
                        {alunos.length} alunos

                    </footer>

                )}

            </section>

            {/* MODAL */}

            {modalAberto && (

                <div
                    className="professores-overlay"
                    onClick={fecharModal}
                >

                    <section
                        className="professores-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="alunos-modal-titulo"
                        onClick={evento => evento.stopPropagation()}
                    >

                        <header className="professores-modal-header">

                            <div className="professores-modal-heading">

                                <div className="professores-modal-icon">

                                    {alunoEditando
                                        ? <Pencil size={23} />
                                        : <GraduationCap size={23} />}

                                </div>

                                <div>

                                    <h2 id="alunos-modal-titulo">

                                        {alunoEditando
                                            ? "Editar aluno"
                                            : "Novo aluno"}

                                    </h2>

                                    <p>

                                        {alunoEditando
                                            ? "Atualize os dados do estudante."
                                            : "Preencha os dados para cadastrar um estudante."}

                                    </p>

                                </div>

                            </div>

                            <button
                                type="button"
                                className="professores-modal-fechar"
                                onClick={fecharModal}
                                disabled={salvando}
                                aria-label="Fechar formulário"
                            >
                                <X size={22} />
                            </button>

                        </header>

                        <form onSubmit={salvarAluno}>

                            <div className="professores-modal-body">

                                {erroFormulario && (

                                    <div
                                        className="professores-alerta erro"
                                        role="alert"
                                    >

                                        <AlertCircle size={19} />

                                        <span>{erroFormulario}</span>

                                    </div>

                                )}

                                {/* NOME */}

                                <div className="professores-campo">

                                    <label htmlFor="aluno-nome">
                                        Nome completo *
                                    </label>

                                    <div className="professores-input">

                                        <UserRound size={18} />

                                        <input
                                            id="aluno-nome"
                                            name="nome"
                                            placeholder="Nome completo do aluno"
                                            value={formulario.nome}
                                            onChange={alterarCampo}
                                            disabled={salvando}
                                            required
                                            autoFocus
                                        />

                                    </div>

                                </div>

                                {/* E-MAIL */}

                                <div className="professores-campo">

                                    <label htmlFor="aluno-email">
                                        E-mail *
                                    </label>

                                    <div className="professores-input">

                                        <Mail size={18} />

                                        <input
                                            id="aluno-email"
                                            type="email"
                                            name="email"
                                            placeholder="aluno@universidade.com"
                                            value={formulario.email}
                                            onChange={alterarCampo}
                                            disabled={salvando}
                                            required
                                        />

                                    </div>

                                </div>

                                {/* MATRÍCULA */}

                                <div className="professores-campo">

                                    <label htmlFor="aluno-matricula">
                                        Número de matrícula
                                    </label>

                                    <div className="professores-input">

                                        <IdCard size={18} />

                                        <input
    id="aluno-matricula"
    name="numeroMatricula"
    value={alunoEditando
        ? formulario.numeroMatricula
        : "Gerado automaticamente"}
    readOnly
    className="identificador-automatico"
/>

                                    </div>

                                    <small>
                                        Identificação acadêmica do estudante.
                                    </small>

                                </div>

                                {/* SENHA */}

                                {!alunoEditando && (

                                    <div className="professores-campo">

                                        <label htmlFor="aluno-senha">
                                            Senha de acesso *
                                        </label>

                                        <div className="professores-input">

                                            <Lock size={18} />

                                            <input
                                                id="aluno-senha"
                                                type={
                                                    mostrarSenha
                                                        ? "text"
                                                        : "password"
                                                }
                                                name="senha"
                                                placeholder="Mínimo de 8 caracteres"
                                                value={formulario.senha}
                                                onChange={alterarCampo}
                                                minLength={8}
                                                autoComplete="new-password"
                                                disabled={salvando}
                                                required
                                            />

                                            <button
                                                type="button"
                                                className="professores-mostrar-senha"
                                                onClick={() =>
                                                    setMostrarSenha(anterior => !anterior)
                                                }
                                                aria-label={
                                                    mostrarSenha
                                                        ? "Ocultar senha"
                                                        : "Mostrar senha"
                                                }
                                            >

                                                {mostrarSenha
                                                    ? <EyeOff size={18} />
                                                    : <Eye size={18} />}

                                            </button>

                                        </div>

                                        <small>
                                            A senha será utilizada pelo aluno
                                            para acessar o sistema.
                                        </small>

                                    </div>

                                )}

                                <div className="professores-info">

                                    <GraduationCap size={20} />

                                    <div>

                                        <strong>Perfil de aluno</strong>

                                        <p>
                                            O estudante poderá consultar as
                                            disciplinas disponíveis e solicitar
                                            matrículas durante os períodos
                                            definidos pela Secretaria.
                                        </p>

                                    </div>

                                </div>

                            </div>

                            <footer className="professores-modal-footer">

                                <button
                                    type="button"
                                    className="professores-secondary"
                                    onClick={fecharModal}
                                    disabled={salvando}
                                >
                                    Cancelar
                                </button>

                                <button
                                    type="submit"
                                    className="professores-primary"
                                    disabled={salvando}
                                >

                                    {salvando
                                        ? "Salvando..."
                                        : alunoEditando
                                            ? "Salvar alterações"
                                            : "Cadastrar aluno"}

                                </button>

                            </footer>

                        </form>

                    </section>

                </div>

            )}

        </main>
    );
}

