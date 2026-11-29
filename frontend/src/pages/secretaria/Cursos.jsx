
import { useEffect, useMemo, useState } from "react";

import {
    Search,
    Plus,
    GraduationCap,
    Pencil,
    Trash2,
    X,
    BookOpen,
    ArrowLeft,
    RefreshCw
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import {
    listarCursos,
    cadastrarCurso,
    atualizarCurso,
    excluirCurso
} from "../../services/cursoService";

import "./Cursos.css";

export default function Cursos() {

    const navigate = useNavigate();

    const [cursos, setCursos] = useState([]);
    const [busca, setBusca] = useState("");

    const [modalAberto, setModalAberto] = useState(false);
    const [cursoEditando, setCursoEditando] = useState(null);

    const [nome, setNome] = useState("");
    const [creditos, setCreditos] = useState("");

    const [carregando, setCarregando] = useState(true);
    const [salvando, setSalvando] = useState(false);
    const [erro, setErro] = useState("");
    const [sucesso, setSucesso] = useState("");

    async function carregarCursos() {

        setCarregando(true);
        setErro("");

        try {
            const dados = await listarCursos();
            setCursos(Array.isArray(dados) ? dados : []);

        } catch (error) {
            setErro(
                error.response?.data?.erro ||
                "Não foi possível carregar os cursos."
            );

        } finally {
            setCarregando(false);
        }
    }

    useEffect(() => {
        carregarCursos();
    }, []);

    const cursosFiltrados = useMemo(() => {

        const termo = busca.toLowerCase().trim();

        if (!termo) return cursos;

        return cursos.filter(curso =>
            curso.nome?.toLowerCase().includes(termo)
        );

    }, [cursos, busca]);

    function abrirCadastro() {

        setCursoEditando(null);
        setNome("");
        setCreditos("");
        setErro("");
        setModalAberto(true);
    }

    function abrirEdicao(curso) {

        setCursoEditando(curso);
        setNome(curso.nome || "");
        setCreditos(String(curso.totalCreditos ?? ""));
        setErro("");
        setModalAberto(true);
    }

    function fecharModal() {

        if (salvando) return;

        setModalAberto(false);
        setCursoEditando(null);
        setErro("");
    }

    async function salvarCurso(event) {

        event.preventDefault();

        setErro("");
        setSucesso("");

        const dados = {
            nome: nome.trim(),
            totalCreditos: Number(creditos)
        };

        if (!dados.nome) {
            setErro("Informe o nome do curso.");
            return;
        }

        if (!Number.isInteger(dados.totalCreditos) ||
            dados.totalCreditos <= 0) {
            setErro("Informe uma quantidade válida de créditos.");
            return;
        }

        setSalvando(true);

        try {

            if (cursoEditando) {

                await atualizarCurso(cursoEditando.id, dados);
                setSucesso("Curso atualizado com sucesso!");

            } else {

                await cadastrarCurso(dados);
                setSucesso("Curso cadastrado com sucesso!");
            }

            setModalAberto(false);
            setCursoEditando(null);

            await carregarCursos();

        } catch (error) {

            setErro(
                error.response?.data?.erro ||
                "Não foi possível salvar o curso."
            );

        } finally {
            setSalvando(false);
        }
    }

    async function removerCurso(curso) {

        const confirmar = window.confirm(
            `Deseja realmente excluir o curso "${curso.nome}"?`
        );

        if (!confirmar) return;

        setErro("");
        setSucesso("");

        try {

            await excluirCurso(curso.id);

            setSucesso("Curso excluído com sucesso!");

            await carregarCursos();

        } catch (error) {

            setErro(
                error.response?.data?.erro ||
                "Não foi possível excluir o curso. Verifique se ele possui currículos associados."
            );
        }
    }

    return (
        <main className="cursos-page">

            <header className="cursos-header">

                <div className="cursos-header-titulo">

                    <button
                        className="cursos-voltar"
                        onClick={() => navigate("/secretaria")}
                        title="Voltar ao painel"
                    >
                        <ArrowLeft size={19} />
                    </button>

                    <div>
                        <span>ADMINISTRAÇÃO ACADÊMICA</span>
                        <h1>Gerenciamento de cursos</h1>
                        <p>
                            Cadastre, consulte e organize os cursos
                            da instituição.
                        </p>
                    </div>

                </div>

                <button
                    className="curso-btn-principal"
                    onClick={abrirCadastro}
                >
                    <Plus size={19} />
                    Novo curso
                </button>

            </header>

            <section className="cursos-resumo">

                <div className="curso-resumo-icone">
                    <GraduationCap size={25} />
                </div>

                <div>
                    <span>Total de cursos cadastrados</span>
                    <strong>{cursos.length}</strong>
                </div>

            </section>

            <section className="cursos-conteudo">

                <div className="cursos-toolbar">

                    <div>
                        <h2>Cursos cadastrados</h2>
                        <p>
                            Consulte e gerencie os cursos disponíveis.
                        </p>
                    </div>

                    <div className="cursos-toolbar-acoes">

                        <div className="cursos-busca">
                            <Search size={18} />

                            <input
                                type="search"
                                placeholder="Buscar curso..."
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

                        <button
                            className="curso-btn-atualizar"
                            onClick={carregarCursos}
                            title="Atualizar lista"
                            disabled={carregando}
                        >
                            <RefreshCw size={17} />
                        </button>

                    </div>

                </div>

                {erro && !modalAberto && (
                    <div className="cursos-alerta erro">
                        {erro}
                    </div>
                )}

                {sucesso && (
                    <div className="cursos-alerta sucesso">
                        {sucesso}
                    </div>
                )}

                {carregando ? (

                    <div className="cursos-estado">
                        <RefreshCw className="cursos-spinner" size={28} />
                        <p>Carregando cursos...</p>
                    </div>

                ) : cursosFiltrados.length === 0 ? (

                    <div className="cursos-estado">

                        <div className="cursos-vazio-icone">
                            <GraduationCap size={32} />
                        </div>

                        <h3>
                            {busca
                                ? "Nenhum curso encontrado"
                                : "Nenhum curso cadastrado"
                            }
                        </h3>

                        <p>
                            {busca
                                ? "Tente pesquisar utilizando outro nome."
                                : "Comece cadastrando o primeiro curso da instituição."
                            }
                        </p>

                        {!busca && (
                            <button
                                className="curso-btn-principal"
                                onClick={abrirCadastro}
                            >
                                <Plus size={18} />
                                Cadastrar primeiro curso
                            </button>
                        )}

                    </div>

                ) : (

                    <div className="cursos-tabela-container">

                        <table className="cursos-tabela">

                            <thead>
                                <tr>
                                    <th>Curso</th>
                                    <th>Créditos</th>
                                    <th>Disciplinas</th>
                                    <th>Ações</th>
                                </tr>
                            </thead>

                            <tbody>

                                {cursosFiltrados.map(curso => (

                                    <tr key={curso.id}>

                                        <td>
                                            <div className="curso-identificacao">

                                                <div className="curso-identificacao-icone">
                                                    <GraduationCap size={20} />
                                                </div>

                                                <div>
                                                    <strong>{curso.nome}</strong>
                                                    <span>ID: {curso.id}</span>
                                                </div>

                                            </div>
                                        </td>

                                        <td>
                                            <span className="curso-creditos">
                                                {curso.totalCreditos}
                                            </span>
                                        </td>

                                        <td>
                                            <span className="curso-disciplinas">
                                                <BookOpen size={15} />
                                                {curso.disciplinas?.length ?? 0}
                                            </span>
                                        </td>

                                        <td>
                                            <div className="curso-acoes">

                                                <button
                                                    className="curso-acao editar"
                                                    title="Editar curso"
                                                    onClick={() => abrirEdicao(curso)}
                                                >
                                                    <Pencil size={17} />
                                                </button>

                                                <button
                                                    className="curso-acao excluir"
                                                    title="Excluir curso"
                                                    onClick={() => removerCurso(curso)}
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

                <div className="cursos-rodape">
                    Exibindo {cursosFiltrados.length} de {cursos.length} cursos
                </div>

            </section>

            {modalAberto && (

                <div
                    className="curso-modal-overlay"
                    onMouseDown={e => {
                        if (e.target === e.currentTarget) fecharModal();
                    }}
                >

                    <section className="curso-modal">

                        <header className="curso-modal-header">

                            <div className="curso-modal-titulo">
                                <div className="curso-modal-icone">
                                    <GraduationCap size={23} />
                                </div>

                                <div>
                                    <h2>
                                        {cursoEditando
                                            ? "Editar curso"
                                            : "Novo curso"
                                        }
                                    </h2>

                                    <p>
                                        Preencha as informações acadêmicas.
                                    </p>
                                </div>
                            </div>

                            <button
                                className="curso-modal-fechar"
                                onClick={fecharModal}
                                aria-label="Fechar"
                            >
                                <X size={21} />
                            </button>

                        </header>

                        <form onSubmit={salvarCurso}>

                            <div className="curso-modal-body">

                                {erro && (
                                    <div className="cursos-alerta erro">
                                        {erro}
                                    </div>
                                )}

                                <div className="curso-form-campo">

                                    <label htmlFor="curso-nome">
                                        Nome do curso *
                                    </label>

                                    <input
                                        id="curso-nome"
                                        type="text"
                                        placeholder="Ex.: Engenharia de Software"
                                        value={nome}
                                        onChange={e => setNome(e.target.value)}
                                        maxLength={120}
                                        required
                                    />

                                </div>

                                <div className="curso-form-campo">

                                    <label htmlFor="curso-creditos">
                                        Total de créditos *
                                    </label>

                                    <input
                                        id="curso-creditos"
                                        type="number"
                                        placeholder="Ex.: 240"
                                        min="1"
                                        step="1"
                                        value={creditos}
                                        onChange={e => setCreditos(e.target.value)}
                                        required
                                    />

                                    <span>
                                        Informe a quantidade total de créditos
                                        prevista para o curso.
                                    </span>

                                </div>

                            </div>

                            <footer className="curso-modal-footer">

                                <button
                                    type="button"
                                    className="curso-btn-cancelar"
                                    onClick={fecharModal}
                                    disabled={salvando}
                                >
                                    Cancelar
                                </button>

                                <button
                                    type="submit"
                                    className="curso-btn-principal"
                                    disabled={salvando}
                                >
                                    {salvando
                                        ? "Salvando..."
                                        : cursoEditando
                                            ? "Salvar alterações"
                                            : "Cadastrar curso"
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
