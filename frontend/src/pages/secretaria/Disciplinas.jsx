
import { useEffect, useMemo, useState } from "react";

import {
    Search,
    Plus,
    BookOpen,
    Pencil,
    Trash2,
    X,
    ArrowLeft,
    RefreshCw,
    Filter
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import {
    listarDisciplinas,
    cadastrarDisciplina,
    atualizarDisciplina,
    excluirDisciplina
} from "../../services/disciplinaService";

import "./Disciplinas.css";

export default function Disciplinas() {

    const navigate = useNavigate();

    const [disciplinas, setDisciplinas] = useState([]);
    const [busca, setBusca] = useState("");
    const [filtroCreditos, setFiltroCreditos] = useState("");

    const [modalAberto, setModalAberto] = useState(false);
    const [disciplinaEditando, setDisciplinaEditando] = useState(null);

    const [codigo, setCodigo] = useState("");
    const [nome, setNome] = useState("");
    const [creditos, setCreditos] = useState("");

    const [carregando, setCarregando] = useState(true);
    const [salvando, setSalvando] = useState(false);

    const [erro, setErro] = useState("");
    const [sucesso, setSucesso] = useState("");

    async function carregarDisciplinas() {

        setCarregando(true);
        setErro("");

        try {
            const dados = await listarDisciplinas();

            setDisciplinas(
                Array.isArray(dados) ? dados : []
            );

        } catch (error) {

            setErro(
                error.response?.data?.erro ||
                "Não foi possível carregar as disciplinas."
            );

        } finally {
            setCarregando(false);
        }
    }

    useEffect(() => {
        carregarDisciplinas();
    }, []);

    const disciplinasFiltradas = useMemo(() => {

        const termo = busca.toLowerCase().trim();

        return disciplinas.filter(disciplina => {

            const correspondeBusca =
                disciplina.nome?.toLowerCase().includes(termo) ||
                disciplina.codigo?.toLowerCase().includes(termo);

            const correspondeCreditos =
                !filtroCreditos ||
                String(disciplina.creditos) === filtroCreditos;

            return correspondeBusca && correspondeCreditos;
        });

    }, [disciplinas, busca, filtroCreditos]);

    function abrirCadastro() {

        setDisciplinaEditando(null);

        setCodigo("");
        setNome("");
        setCreditos("");

        setErro("");
        setModalAberto(true);
    }

    function abrirEdicao(disciplina) {

        setDisciplinaEditando(disciplina);

        setCodigo(disciplina.codigo || "");
        setNome(disciplina.nome || "");
        setCreditos(String(disciplina.creditos ?? ""));

        setErro("");
        setModalAberto(true);
    }

    function fecharModal() {

        if (salvando) return;

        setModalAberto(false);
        setDisciplinaEditando(null);
        setErro("");
    }

    async function salvarDisciplina(event) {

        event.preventDefault();

        setErro("");
        setSucesso("");

        const dados = {
            codigo: codigo.trim().toUpperCase(),
            nome: nome.trim(),
            creditos: Number(creditos)
        };

        if (!dados.codigo || !dados.nome) {
            setErro("Preencha todos os campos obrigatórios.");
            return;
        }

        if (
            !Number.isInteger(dados.creditos) ||
            dados.creditos <= 0
        ) {
            setErro("Informe uma quantidade válida de créditos.");
            return;
        }

        setSalvando(true);

        try {

            if (disciplinaEditando) {

                await atualizarDisciplina(
                    disciplinaEditando.id,
                    dados
                );

                setSucesso("Disciplina atualizada com sucesso!");

            } else {

                await cadastrarDisciplina(dados);

                setSucesso("Disciplina cadastrada com sucesso!");
            }

            setModalAberto(false);
            setDisciplinaEditando(null);

            await carregarDisciplinas();

        } catch (error) {

            setErro(
                error.response?.data?.erro ||
                "Não foi possível salvar a disciplina."
            );

        } finally {
            setSalvando(false);
        }
    }

    async function removerDisciplina(disciplina) {

        const confirmar = window.confirm(
            `Deseja realmente excluir a disciplina "${disciplina.nome}"?`
        );

        if (!confirmar) return;

        setErro("");
        setSucesso("");

        try {

            await excluirDisciplina(disciplina.id);

            setSucesso("Disciplina excluída com sucesso!");

            await carregarDisciplinas();

        } catch (error) {

            const mensagem =
                error.response?.data?.erro ||
                error.response?.data?.message ||
                "Não foi possível excluir. A disciplina pode estar vinculada a um curso, currículo ou oferta.";

            setErro(mensagem);
        }
    }

    return (
        <main className="disciplinas-page">

            {/* CABEÇALHO */}

            <header className="disciplinas-header">

                <div className="disciplinas-header-titulo">

                    <button
                        className="disciplinas-voltar"
                        onClick={() => navigate("/secretaria")}
                        title="Voltar ao painel"
                    >
                        <ArrowLeft size={19} />
                    </button>

                    <div>
                        <span>ADMINISTRAÇÃO ACADÊMICA</span>

                        <h1>Gerenciamento de disciplinas</h1>

                        <p>
                            Cadastre, consulte e organize as disciplinas
                            da instituição.
                        </p>
                    </div>

                </div>

                <button
                    className="disciplina-btn-principal"
                    onClick={abrirCadastro}
                >
                    <Plus size={19} />
                    Nova disciplina
                </button>

            </header>

            {/* RESUMO */}

            <section className="disciplinas-resumo">

                <div className="disciplina-resumo-icone">
                    <BookOpen size={25} />
                </div>

                <div>
                    <span>Total de disciplinas cadastradas</span>
                    <strong>{disciplinas.length}</strong>
                </div>

            </section>

            {/* CONTEÚDO */}

            <section className="disciplinas-conteudo">

                <div className="disciplinas-toolbar">

                    <div>
                        <h2>Disciplinas cadastradas</h2>

                        <p>
                            Consulte e gerencie as disciplinas disponíveis.
                        </p>
                    </div>

                    <div className="disciplinas-toolbar-acoes">

                        <div className="disciplinas-busca">

                            <Search size={18} />

                            <input
                                type="search"
                                placeholder="Buscar por nome ou código..."
                                value={busca}
                                onChange={e => setBusca(e.target.value)}
                            />

                            {busca && (
                                <button
                                    onClick={() => setBusca("")}
                                    aria-label="Limpar pesquisa"
                                >
                                    <X size={16} />
                                </button>
                            )}

                        </div>

                        <div className="disciplinas-filtro">

                            <Filter size={16} />

                            <select
                                value={filtroCreditos}
                                onChange={e => setFiltroCreditos(e.target.value)}
                                aria-label="Filtrar por créditos"
                            >
                                <option value="">Todos os créditos</option>
                                {[1, 2, 3, 4, 5, 6, 8, 10].map(valor => (
                                    <option key={valor} value={String(valor)}>
                                        {valor} créditos
                                    </option>
                                ))}
                            </select>

                        </div>

                        <button
                            className="disciplina-btn-atualizar"
                            onClick={carregarDisciplinas}
                            title="Atualizar lista"
                            disabled={carregando}
                        >
                            <RefreshCw size={17} />
                        </button>

                    </div>

                </div>

                {erro && !modalAberto && (
                    <div className="disciplinas-alerta erro">
                        {erro}
                    </div>
                )}

                {sucesso && (
                    <div className="disciplinas-alerta sucesso">
                        {sucesso}
                    </div>
                )}

                {carregando ? (

                    <div className="disciplinas-estado">

                        <RefreshCw
                            className="disciplinas-spinner"
                            size={28}
                        />

                        <p>Carregando disciplinas...</p>

                    </div>

                ) : disciplinasFiltradas.length === 0 ? (

                    <div className="disciplinas-estado">

                        <div className="disciplinas-vazio-icone">
                            <BookOpen size={32} />
                        </div>

                        <h3>
                            {busca || filtroCreditos
                                ? "Nenhuma disciplina encontrada"
                                : "Nenhuma disciplina cadastrada"
                            }
                        </h3>

                        <p>
                            {busca || filtroCreditos
                                ? "Tente alterar os filtros da pesquisa."
                                : "Comece cadastrando a primeira disciplina."
                            }
                        </p>

                        {!busca && !filtroCreditos && (
                            <button
                                className="disciplina-btn-principal"
                                onClick={abrirCadastro}
                            >
                                <Plus size={18} />
                                Cadastrar primeira disciplina
                            </button>
                        )}

                    </div>

                ) : (

                    <div className="disciplinas-tabela-container">

                        <table className="disciplinas-tabela">

                            <thead>
                                <tr>
                                    <th>Disciplina</th>
                                    <th>Código</th>
                                    <th>Créditos</th>
                                    <th>Ações</th>
                                </tr>
                            </thead>

                            <tbody>

                                {disciplinasFiltradas.map(disciplina => (

                                    <tr key={disciplina.id}>

                                        <td>
                                            <div className="disciplina-identificacao">

                                                <div className="disciplina-identificacao-icone">
                                                    <BookOpen size={20} />
                                                </div>

                                                <div>
                                                    <strong>{disciplina.nome}</strong>
                                                    <span>ID: {disciplina.id}</span>
                                                </div>

                                            </div>
                                        </td>

                                        <td>
                                            <span className="disciplina-codigo">
                                                {disciplina.codigo}
                                            </span>
                                        </td>

                                        <td>
                                            <span className="disciplina-creditos">
                                                {disciplina.creditos}
                                            </span>
                                        </td>

                                        <td>
                                            <div className="disciplina-acoes">

                                                <button
                                                    className="disciplina-acao editar"
                                                    title="Editar disciplina"
                                                    onClick={() => abrirEdicao(disciplina)}
                                                >
                                                    <Pencil size={17} />
                                                </button>

                                                <button
                                                    className="disciplina-acao excluir"
                                                    title="Excluir disciplina"
                                                    onClick={() => removerDisciplina(disciplina)}
                                                >
                                                    <Trash2 size={17} />
                                                </button>

                                            </div>
                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>

                )}

                <div className="disciplinas-rodape">
                    Exibindo {disciplinasFiltradas.length} de {disciplinas.length} disciplinas
                </div>

            </section>

            {/* MODAL */}

            {modalAberto && (

                <div
                    className="disciplina-modal-overlay"
                    onMouseDown={e => {
                        if (e.target === e.currentTarget) fecharModal();
                    }}
                >

                    <section className="disciplina-modal">

                        <header className="disciplina-modal-header">

                            <div className="disciplina-modal-titulo">

                                <div className="disciplina-modal-icone">
                                    <BookOpen size={23} />
                                </div>

                                <div>
                                    <h2>
                                        {disciplinaEditando
                                            ? "Editar disciplina"
                                            : "Nova disciplina"
                                        }
                                    </h2>

                                    <p>
                                        Preencha as informações acadêmicas.
                                    </p>
                                </div>

                            </div>

                            <button
                                className="disciplina-modal-fechar"
                                onClick={fecharModal}
                                aria-label="Fechar"
                            >
                                <X size={21} />
                            </button>

                        </header>

                        <form onSubmit={salvarDisciplina}>

                            <div className="disciplina-modal-body">

                                {erro && (
                                    <div className="disciplinas-alerta erro">
                                        {erro}
                                    </div>
                                )}

                                <div className="disciplina-form-campo">

                                    <label htmlFor="disciplina-codigo">
                                        Código da disciplina *
                                    </label>

                                    <input
                                        id="disciplina-codigo"
                                        type="text"
                                        placeholder="Ex.: ESOF001"
                                        value={codigo}
                                        onChange={e => setCodigo(e.target.value)}
                                        maxLength={30}
                                        required
                                    />

                                </div>

                                <div className="disciplina-form-campo">

                                    <label htmlFor="disciplina-nome">
                                        Nome da disciplina *
                                    </label>

                                    <input
                                        id="disciplina-nome"
                                        type="text"
                                        placeholder="Ex.: Programação Modular"
                                        value={nome}
                                        onChange={e => setNome(e.target.value)}
                                        maxLength={120}
                                        required
                                    />

                                </div>

                                <div className="disciplina-form-campo">

                                    <label htmlFor="disciplina-creditos">
                                        Quantidade de créditos *
                                    </label>

                                    <input
                                        id="disciplina-creditos"
                                        type="number"
                                        placeholder="Ex.: 4"
                                        min="1"
                                        step="1"
                                        value={creditos}
                                        onChange={e => setCreditos(e.target.value)}
                                        required
                                    />

                                    <span>
                                        A quantidade de créditos deve ser maior que zero.
                                    </span>

                                </div>

                            </div>

                            <footer className="disciplina-modal-footer">

                                <button
                                    type="button"
                                    className="disciplina-btn-cancelar"
                                    onClick={fecharModal}
                                    disabled={salvando}
                                >
                                    Cancelar
                                </button>

                                <button
                                    type="submit"
                                    className="disciplina-btn-principal"
                                    disabled={salvando}
                                >
                                    {salvando
                                        ? "Salvando..."
                                        : disciplinaEditando
                                            ? "Salvar alterações"
                                            : "Cadastrar disciplina"
                                    }
                                </button>

                            </footer>

                        </form>

                    </section>

                </div>

            )}

        </main>
    );
}
