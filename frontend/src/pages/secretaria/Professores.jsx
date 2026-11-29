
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
    listarProfessores,
    cadastrarProfessor,
    atualizarProfessor
} from "../../services/professorService";

import "./Professores.css";

const formularioInicial = {
    nome: "",
    email: "",
    registro: "",
    senha: ""
};

function obterMensagemErro(erro) {
    const dados = erro.response?.data;

    return dados?.mensagem ||
        dados?.message ||
        dados?.erro ||
        "Não foi possível realizar a operação.";
}

export default function Professores() {

    const navigate = useNavigate();

    const [professores, setProfessores] = useState([]);
    const [busca, setBusca] = useState("");
    const [carregando, setCarregando] = useState(true);
    const [salvando, setSalvando] = useState(false);

    const [erro, setErro] = useState("");
    const [sucesso, setSucesso] = useState("");
    const [erroFormulario, setErroFormulario] = useState("");

    const [modalAberto, setModalAberto] = useState(false);
    const [professorEditando, setProfessorEditando] = useState(null);
    const [mostrarSenha, setMostrarSenha] = useState(false);

    const [formulario, setFormulario] = useState(formularioInicial);

    async function carregarProfessores() {
        try {
            setCarregando(true);
            setErro("");

            const dados = await listarProfessores();

            setProfessores(
                Array.isArray(dados) ? dados : []
            );

        } catch (erro) {
            setErro(obterMensagemErro(erro));
        } finally {
            setCarregando(false);
        }
    }

    useEffect(() => {
        carregarProfessores();
    }, []);

    useEffect(() => {
        if (!sucesso) return;

        const timer = setTimeout(() => {
            setSucesso("");
        }, 4000);

        return () => clearTimeout(timer);
    }, [sucesso]);

    function abrirCadastro() {
        setProfessorEditando(null);
        setFormulario({ ...formularioInicial });
        setErroFormulario("");
        setMostrarSenha(false);
        setModalAberto(true);
    }

    function abrirEdicao(professor) {
        setProfessorEditando(professor);

        setFormulario({
            nome: professor.nome || "",
            email: professor.email || "",
            registro: professor.registro || "",
            senha: ""
        });

        setErroFormulario("");
        setMostrarSenha(false);
        setModalAberto(true);
    }

    function fecharModal() {
        if (salvando) return;

        setModalAberto(false);
        setProfessorEditando(null);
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

    async function salvarProfessor(evento) {
        evento.preventDefault();

        setErroFormulario("");

        const dados = {
            nome: formulario.nome.trim(),
            email: formulario.email.trim()
        };

        if (!dados.nome || !dados.email) {
            setErroFormulario(
                "Preencha todos os campos obrigatórios."
            );
            return;
        }

        if (!professorEditando && formulario.senha.length < 8) {
            setErroFormulario(
                "A senha deve ter pelo menos 8 caracteres."
            );
            return;
        }

        try {
            setSalvando(true);

            if (professorEditando) {
                await atualizarProfessor(
                    professorEditando.id,
                    dados
                );

                setSucesso(
                    "Professor atualizado com sucesso!"
                );

            } else {
                const cadastrado = await cadastrarProfessor({
                    ...dados,
                    senha: formulario.senha
                });

                setSucesso(
                    `Professor cadastrado com sucesso! Registro do professor: ${cadastrado.registro}`
                );
            }

            setModalAberto(false);
            setProfessorEditando(null);
            setFormulario({ ...formularioInicial });
            setMostrarSenha(false);

            await carregarProfessores();

        } catch (erro) {
            setErroFormulario(obterMensagemErro(erro));
        } finally {
            setSalvando(false);
        }
    }

    const professoresFiltrados = professores.filter(professor => {

        const termo = busca.trim().toLowerCase();

        return [
            professor.nome,
            professor.email,
            professor.registro
        ].some(valor =>
            String(valor || "").toLowerCase().includes(termo)
        );
    });

    return (
        <main className="professores-page">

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

                        <h1>Gerenciamento de professores</h1>

                        <p>
                            Cadastre, consulte e organize os
                            professores da instituição.
                        </p>
                    </div>

                </div>

                <button
                    type="button"
                    className="professores-primary"
                    onClick={abrirCadastro}
                >
                    <Plus size={19} />
                    Novo professor
                </button>

            </header>

            {/* INDICADORES */}

            <section className="professores-indicadores">

                <article className="professores-indicador">

                    <div className="professores-indicador-icon azul">
                        <Users size={24} />
                    </div>

                    <div>
                        <span>Total de professores cadastrados</span>
                        <strong>
                            {carregando || erro
                                ? "—"
                                : professores.length}
                        </strong>
                    </div>

                </article>

                <article className="professores-indicador">

                    <div className="professores-indicador-icon verde">
                        <GraduationCap size={24} />
                    </div>

                    <div>
                        <span>Perfil de acesso</span>
                        <strong>Professor</strong>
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
                        <h2>Professores cadastrados</h2>

                        <p>
                            Consulte e gerencie os docentes
                            da instituição.
                        </p>
                    </div>

                    <div className="professores-filtros">

                        <div className="professores-busca">

                            <Search size={18} />

                            <input
                                type="search"
                                placeholder="Buscar professor..."
                                aria-label="Buscar professor"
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
                            onClick={carregarProfessores}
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

                        <strong>Carregando professores...</strong>

                    </div>

                ) : erro ? (

                    <div className="professores-empty">
                        <AlertCircle size={30} />
                        <strong>Não foi possível carregar a lista</strong>
                        <p>Utilize o botão de atualizar para tentar novamente.</p>
                    </div>

                ) : professoresFiltrados.length === 0 ? (

                    <div className="professores-empty">

                        <div className="professores-empty-icon">
                            <Users size={32} />
                        </div>

                        <strong>Nenhum professor encontrado</strong>

                        <p>
                            {busca
                                ? "Tente pesquisar por outro termo."
                                : "Cadastre o primeiro professor da instituição."}
                        </p>

                    </div>

                ) : (

                    <div className="professores-table-wrapper">

                        <table className="professores-table">

                            <thead>
                                <tr>
                                    <th>Professor</th>
                                    <th>E-mail</th>
                                    <th>Registro</th>
                                    <th>Ações</th>
                                </tr>
                            </thead>

                            <tbody>

                                {professoresFiltrados.map(professor => (

                                    <tr key={professor.id}>

                                        <td>
                                            <div className="professores-identidade">

                                                <div className="professores-avatar">
                                                    <UserRound size={21} />
                                                </div>

                                                <div>
                                                    <strong>
                                                        {professor.nome}
                                                    </strong>

                                                    <span>
                                                        Docente
                                                    </span>
                                                </div>

                                            </div>
                                        </td>

                                        <td>
                                            <div className="professores-email">
                                                <Mail size={15} />
                                                {professor.email}
                                            </div>
                                        </td>

                                        <td>
                                            <span className="professores-registro">
                                                {professor.registro || "—"}
                                            </span>
                                        </td>

                                        <td>
                                            <button
                                                type="button"
                                                className="professores-editar"
                                                onClick={() =>
                                                    abrirEdicao(professor)
                                                }
                                                title="Editar professor"
                                                aria-label={`Editar ${professor.nome}`}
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

                <footer className="professores-panel-footer">
                    Exibindo {professoresFiltrados.length} de{" "}
                    {professores.length} professores
                </footer>

            </section>

            {/* MODAL DE CADASTRO E EDIÇÃO */}

            {modalAberto && (

                <div
                    className="professores-overlay"
                    onClick={fecharModal}
                >

                    <section
                        className="professores-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="professores-modal-titulo"
                        onClick={evento => evento.stopPropagation()}
                    >

                        <header className="professores-modal-header">

                            <div className="professores-modal-heading">

                                <div className="professores-modal-icon">
                                    {professorEditando
                                        ? <Pencil size={23} />
                                        : <Users size={23} />}
                                </div>

                                <div>

                                    <h2 id="professores-modal-titulo">
                                        {professorEditando
                                            ? "Editar professor"
                                            : "Novo professor"}
                                    </h2>

                                    <p>
                                        {professorEditando
                                            ? "Atualize os dados do docente."
                                            : "Preencha os dados para cadastrar um docente."}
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

                        <form onSubmit={salvarProfessor}>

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

                                <div className="professores-campo">

                                    <label htmlFor="professor-nome">
                                        Nome completo *
                                    </label>

                                    <div className="professores-input">

                                        <UserRound size={18} />

                                        <input
                                            id="professor-nome"
                                            name="nome"
                                            placeholder="Nome completo do professor"
                                            value={formulario.nome}
                                            onChange={alterarCampo}
                                            required
                                            autoFocus
                                        />

                                    </div>

                                </div>

                                <div className="professores-campo">

                                    <label htmlFor="professor-email">
                                        E-mail institucional *
                                    </label>

                                    <div className="professores-input">

                                        <Mail size={18} />

                                        <input
                                            id="professor-email"
                                            type="email"
                                            name="email"
                                            placeholder="professor@universidade.com"
                                            value={formulario.email}
                                            onChange={alterarCampo}
                                            required
                                        />

                                    </div>

                                </div>

                                <div className="professores-campo">

                                    <label htmlFor="professor-registro">
                                        Registro do professor
                                    </label>

                                    <div className="professores-input">

                                        <IdCard size={18} />

                                        <input
    id="professor-registro"
    name="registro"
    value={professorEditando
        ? formulario.registro
        : "Gerado automaticamente"}
    readOnly
    className="identificador-automatico"
/>

                                    </div>

                                </div>

                                {!professorEditando && (

                                    <div className="professores-campo">

                                        <label htmlFor="professor-senha">
                                            Senha de acesso *
                                        </label>

                                        <div className="professores-input">

                                            <Lock size={18} />

                                            <input
                                                id="professor-senha"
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
                                                required
                                            />

                                            <button
                                                type="button"
                                                className="professores-mostrar-senha"
                                                onClick={() =>
                                                    setMostrarSenha(!mostrarSenha)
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
                                            A senha será utilizada pelo professor
                                            para acessar o sistema.
                                        </small>

                                    </div>

                                )}

                                <div className="professores-info">

                                    <GraduationCap size={20} />

                                    <div>
                                        <strong>Perfil de professor</strong>

                                        <p>
                                            O usuário terá acesso às suas
                                            disciplinas e aos alunos matriculados.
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
                                        : professorEditando
                                            ? "Salvar alterações"
                                            : "Cadastrar professor"}
                                </button>

                            </footer>

                        </form>

                    </section>

                </div>

            )}

        </main>
    );
}

