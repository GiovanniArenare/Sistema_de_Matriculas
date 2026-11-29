
import { useEffect, useMemo, useState } from "react";

import {
    Search,
    Plus,
    Library,
    GraduationCap,
    BookOpen,
    Trash2,
    ArrowLeft,
    RefreshCw,
    X,
    ChevronDown,
    Layers,
    CheckCircle2
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import {
    listarCurriculos,
    cadastrarCurriculo,
    adicionarDisciplina,
    removerDisciplina
} from "../../services/curriculoService";

import { listarCursos } from "../../services/cursoService";
import { listarDisciplinas } from "../../services/disciplinaService";

import "./Curriculos.css";

export default function Curriculos() {

    const navigate = useNavigate();

    const [curriculos, setCurriculos] = useState([]);
    const [cursos, setCursos] = useState([]);
    const [disciplinas, setDisciplinas] = useState([]);

    const [curriculoSelecionado, setCurriculoSelecionado] = useState(null);

    const [cursoId, setCursoId] = useState("");
    const [semestre, setSemestre] = useState("1");

    const [disciplinaId, setDisciplinaId] = useState("");
    const [busca, setBusca] = useState("");

    const [modalAberto, setModalAberto] = useState(false);

    const [carregando, setCarregando] = useState(true);
    const [salvando, setSalvando] = useState(false);

    const [erro, setErro] = useState("");
    const [sucesso, setSucesso] = useState("");

    async function carregarDados() {

        setCarregando(true);
        setErro("");

        try {

            const [
                dadosCurriculos,
                dadosCursos,
                dadosDisciplinas
            ] = await Promise.all([
                listarCurriculos(),
                listarCursos(),
                listarDisciplinas()
            ]);

            setCurriculos(
                Array.isArray(dadosCurriculos) ? dadosCurriculos : []
            );

            setCursos(
                Array.isArray(dadosCursos) ? dadosCursos : []
            );

            setDisciplinas(
                Array.isArray(dadosDisciplinas) ? dadosDisciplinas : []
            );

        } catch (error) {

            setErro(
                error.response?.data?.erro ||
                "Não foi possível carregar os dados acadêmicos."
            );

        } finally {
            setCarregando(false);
        }
    }

    useEffect(() => {
        carregarDados();
    }, []);

    const curriculosFiltrados = useMemo(() => {

        return curriculos.filter(curriculo => {

            const curso = cursos.find(
                item => item.id === curriculo.cursoId
            );

            const nomeCurso = curso?.nome || "";

            const termo = busca.toLowerCase().trim();

            return (
                nomeCurso.toLowerCase().includes(termo) ||
                String(curriculo.semestre).toLowerCase().includes(termo)
            );
        });

    }, [curriculos, cursos, busca]);

    const curriculoAtual = curriculos.find(
        item => item.id === curriculoSelecionado?.id
    ) || curriculoSelecionado;

    const cursoAtual = cursos.find(
        curso => curso.id === curriculoAtual?.cursoId
    );

    const disciplinasDoCurriculo = disciplinas.filter(
        disciplina =>
            curriculoAtual?.disciplinaIds?.includes(disciplina.id)
    );

    const disciplinasDisponiveis = disciplinas.filter(
        disciplina =>
            !curriculoAtual?.disciplinaIds?.includes(disciplina.id)
    );

    function obterNomeCurso(id) {
        return cursos.find(curso => curso.id === id)?.nome ||
            "Curso não encontrado";
    }

    function abrirCadastro() {

        setCursoId("");
        setSemestre("1");
        setErro("");
        setModalAberto(true);
    }

    function fecharModal() {

        if (salvando) return;

        setModalAberto(false);
        setErro("");
    }

    async function salvarCurriculo(event) {

        event.preventDefault();

        setErro("");
        setSucesso("");

        if (!cursoId || !semestre.trim()) {
            setErro("Selecione um curso e informe o semestre.");
            return;
        }

        setSalvando(true);

        try {

            const novoCurriculo = await cadastrarCurriculo({
                cursoId,
                semestre: semestre.trim()
            });

            await carregarDados();

            setCurriculoSelecionado(novoCurriculo);
            setModalAberto(false);

            setSucesso("Currículo cadastrado com sucesso!");

        } catch (error) {

            setErro(
                error.response?.data?.erro ||
                "Não foi possível cadastrar o currículo."
            );

        } finally {
            setSalvando(false);
        }
    }

    async function incluirDisciplina() {

        if (!disciplinaId || !curriculoAtual) {
            setErro("Selecione uma disciplina.");
            return;
        }

        setErro("");
        setSucesso("");
        setSalvando(true);

        try {

            await adicionarDisciplina(
                curriculoAtual.id,
                disciplinaId
            );

            setDisciplinaId("");

            await carregarDados();

            setSucesso("Disciplina adicionada ao currículo!");

        } catch (error) {

            setErro(
                error.response?.data?.erro ||
                "Não foi possível adicionar a disciplina."
            );

        } finally {
            setSalvando(false);
        }
    }

    async function excluirDisciplina(disciplina) {

        const confirmar = window.confirm(
            `Deseja remover "${disciplina.nome}" deste currículo?`
        );

        if (!confirmar) return;

        setErro("");
        setSucesso("");
        setSalvando(true);

        try {

            await removerDisciplina(
                curriculoAtual.id,
                disciplina.id
            );

            await carregarDados();

            setSucesso("Disciplina removida do currículo!");

        } catch (error) {

            setErro(
                error.response?.data?.erro ||
                "Não foi possível remover a disciplina."
            );

        } finally {
            setSalvando(false);
        }
    }

    return (
        <main className="curriculos-page">

            {/* CABEÇALHO */}

            <header className="curriculos-header">

                <div className="curriculos-header-titulo">

                    <button
                        className="curriculos-voltar"
                        onClick={() => navigate("/secretaria")}
                        title="Voltar ao painel"
                    >
                        <ArrowLeft size={19} />
                    </button>

                    <div>
                        <span>ADMINISTRAÇÃO ACADÊMICA</span>

                        <h1>Gerenciamento de currículos</h1>

                        <p>
                            Organize as disciplinas de cada curso por semestre.
                        </p>
                    </div>

                </div>

                <button
                    className="curriculo-btn-principal"
                    onClick={abrirCadastro}
                >
                    <Plus size={19} />
                    Novo currículo
                </button>

            </header>

            {/* INDICADORES */}

            <section className="curriculos-resumos">

                <article className="curriculos-resumo">

                    <div className="curriculo-resumo-icone">
                        <Library size={24} />
                    </div>

                    <div>
                        <span>Currículos cadastrados</span>
                        <strong>{curriculos.length}</strong>
                    </div>

                </article>

                <article className="curriculos-resumo">

                    <div className="curriculo-resumo-icone verde">
                        <GraduationCap size={24} />
                    </div>

                    <div>
                        <span>Cursos disponíveis</span>
                        <strong>{cursos.length}</strong>
                    </div>

                </article>

                <article className="curriculos-resumo">

                    <div className="curriculo-resumo-icone roxo">
                        <BookOpen size={24} />
                    </div>

                    <div>
                        <span>Disciplinas cadastradas</span>
                        <strong>{disciplinas.length}</strong>
                    </div>

                </article>

            </section>

            {/* CONTEÚDO */}

            <section className="curriculos-conteudo">

                <div className="curriculos-toolbar">

                    <div>
                        <h2>Estrutura curricular</h2>
                        <p>
                            Selecione um currículo para administrar suas disciplinas.
                        </p>
                    </div>

                    <div className="curriculos-toolbar-acoes">

                        <div className="curriculos-busca">
                            <Search size={18} />

                            <input
                                type="search"
                                placeholder="Buscar curso ou semestre..."
                                value={busca}
                                onChange={e => setBusca(e.target.value)}
                            />

                            {busca && (
                                <button onClick={() => setBusca("")}>
                                    <X size={16} />
                                </button>
                            )}
                        </div>

                        <button
                            className="curriculos-atualizar"
                            onClick={carregarDados}
                            disabled={carregando}
                            title="Atualizar"
                        >
                            <RefreshCw size={17} />
                        </button>

                    </div>

                </div>

                {erro && !modalAberto && (
                    <div className="curriculos-alerta erro">
                        {erro}
                    </div>
                )}

                {sucesso && (
                    <div className="curriculos-alerta sucesso">
                        {sucesso}
                    </div>
                )}

                {carregando ? (

                    <div className="curriculos-estado">
                        <RefreshCw
                            className="curriculos-spinner"
                            size={28}
                        />
                        <p>Carregando estrutura curricular...</p>
                    </div>

                ) : (

                    <div className="curriculos-layout">

                        {/* LISTA DE CURRÍCULOS */}

                        <aside className="curriculos-lista">

                            <div className="curriculos-lista-header">
                                <h3>Currículos</h3>
                                <span>{curriculosFiltrados.length}</span>
                            </div>

                            {curriculosFiltrados.length === 0 ? (

                                <div className="curriculos-lista-vazia">
                                    <Library size={30} />

                                    <p>Nenhum currículo encontrado.</p>
                                </div>

                            ) : (

                                curriculosFiltrados.map(curriculo => {

                                    const selecionado =
                                        curriculoAtual?.id === curriculo.id;

                                    return (
                                        <button
                                            key={curriculo.id}
                                            className={`curriculo-item ${
                                                selecionado ? "selecionado" : ""
                                            }`}
                                            onClick={() => {
                                                setCurriculoSelecionado(curriculo);
                                                setErro("");
                                                setSucesso("");
                                                setDisciplinaId("");
                                            }}
                                        >

                                            <div className="curriculo-item-icone">
                                                <Library size={20} />
                                            </div>

                                            <div className="curriculo-item-info">

                                                <strong>
                                                    {obterNomeCurso(curriculo.cursoId)}
                                                </strong>

                                                <span>
                                                    {curriculo.semestre}º semestre
                                                </span>

                                            </div>

                                            <ChevronDown
                                                size={17}
                                                className="curriculo-item-seta"
                                            />

                                        </button>
                                    );
                                })
                            )}

                        </aside>

                        {/* DETALHES */}

                        <section className="curriculo-detalhes">

                            {!curriculoAtual ? (

                                <div className="curriculos-estado">
                                    <div className="curriculos-vazio-icone">
                                        <Layers size={34} />
                                    </div>

                                    <h3>Selecione um currículo</h3>

                                    <p>
                                        Escolha um currículo na lista para
                                        visualizar e organizar suas disciplinas.
                                    </p>
                                </div>

                            ) : (

                                <>

                                    <header className="curriculo-detalhes-header">

                                        <div className="curriculo-detalhes-titulo">

                                            <div className="curriculo-detalhes-icone">
                                                <GraduationCap size={25} />
                                            </div>

                                            <div>
                                                <span>CURRÍCULO ACADÊMICO</span>

                                                <h2>{cursoAtual?.nome || "Curso"}</h2>

                                                <p>
                                                    {curriculoAtual.semestre}º semestre
                                                </p>
                                            </div>

                                        </div>

                                        <div className="curriculo-total">
                                            <strong>
                                                {disciplinasDoCurriculo.length}
                                            </strong>
                                            <span>Disciplinas</span>
                                        </div>

                                    </header>

                                    <div className="curriculo-adicionar">

                                        <div>
                                            <h3>Adicionar disciplina</h3>
                                            <p>
                                                Inclua uma disciplina neste currículo.
                                            </p>
                                        </div>

                                        <div className="curriculo-adicionar-acoes">

                                            <select
                                                value={disciplinaId}
                                                onChange={e => setDisciplinaId(e.target.value)}
                                                disabled={salvando || disciplinasDisponiveis.length === 0}
                                            >

                                                <option value="">
                                                    {disciplinasDisponiveis.length === 0
                                                        ? "Todas as disciplinas já foram adicionadas"
                                                        : "Selecione uma disciplina"
                                                    }
                                                </option>

                                                {disciplinasDisponiveis.map(disciplina => (
                                                    <option
                                                        key={disciplina.id}
                                                        value={disciplina.id}
                                                    >
                                                        {disciplina.codigo} — {disciplina.nome}
                                                    </option>
                                                ))}

                                            </select>

                                            <button
                                                className="curriculo-btn-principal"
                                                onClick={incluirDisciplina}
                                                disabled={!disciplinaId || salvando}
                                            >
                                                <Plus size={17} />
                                                Adicionar
                                            </button>

                                        </div>

                                    </div>

                                    <div className="curriculo-disciplinas">

                                        <div className="curriculo-disciplinas-header">
                                            <div>
                                                <h3>Disciplinas do currículo</h3>
                                                <p>
                                                    Disciplinas associadas ao semestre selecionado.
                                                </p>
                                            </div>
                                        </div>

                                        {disciplinasDoCurriculo.length === 0 ? (

                                            <div className="curriculo-sem-disciplinas">
                                                <BookOpen size={32} />

                                                <strong>Nenhuma disciplina adicionada</strong>

                                                <p>
                                                    Utilize o campo acima para
                                                    adicionar disciplinas.
                                                </p>
                                            </div>

                                        ) : (

                                            <div className="curriculo-tabela-container">

                                                <table className="curriculo-tabela">

                                                    <thead>
                                                        <tr>
                                                            <th>Disciplina</th>
                                                            <th>Código</th>
                                                            <th>Créditos</th>
                                                            <th>Ação</th>
                                                        </tr>
                                                    </thead>

                                                    <tbody>

                                                        {disciplinasDoCurriculo.map(disciplina => (

                                                            <tr key={disciplina.id}>

                                                                <td>
                                                                    <div className="curriculo-disciplina-identificacao">

                                                                        <div>
                                                                            <BookOpen size={19} />
                                                                        </div>

                                                                        <strong>
                                                                            {disciplina.nome}
                                                                        </strong>

                                                                    </div>
                                                                </td>

                                                                <td>
                                                                    <span className="curriculo-codigo">
                                                                        {disciplina.codigo}
                                                                    </span>
                                                                </td>

                                                                <td>
                                                                    <span className="curriculo-creditos">
                                                                        {disciplina.creditos}
                                                                    </span>
                                                                </td>

                                                                <td>
                                                                    <button
                                                                        className="curriculo-acao-excluir"
                                                                        title="Remover disciplina"
                                                                        disabled={salvando}
                                                                        onClick={() => excluirDisciplina(disciplina)}
                                                                    >
                                                                        <Trash2 size={17} />
                                                                    </button>
                                                                </td>

                                                            </tr>

                                                        ))}

                                                    </tbody>

                                                </table>

                                            </div>

                                        )}

                                    </div>

                                </>

                            )}

                        </section>

                    </div>

                )}

                <footer className="curriculos-rodape">
                    Sistema de Gestão Acadêmica
                </footer>

            </section>

            {/* MODAL DE CADASTRO */}

            {modalAberto && (

                <div
                    className="curriculo-modal-overlay"
                    onMouseDown={e => {
                        if (e.target === e.currentTarget) fecharModal();
                    }}
                >

                    <section className="curriculo-modal">

                        <header className="curriculo-modal-header">

                            <div className="curriculo-modal-titulo">

                                <div className="curriculo-modal-icone">
                                    <Library size={23} />
                                </div>

                                <div>
                                    <h2>Novo currículo</h2>
                                    <p>Defina o curso e o semestre letivo.</p>
                                </div>

                            </div>

                            <button
                                className="curriculo-modal-fechar"
                                onClick={fecharModal}
                                aria-label="Fechar"
                            >
                                <X size={21} />
                            </button>

                        </header>

                        <form onSubmit={salvarCurriculo}>

                            <div className="curriculo-modal-body">

                                {erro && (
                                    <div className="curriculos-alerta erro">
                                        {erro}
                                    </div>
                                )}

                                <div className="curriculo-form-campo">

                                    <label htmlFor="curriculo-curso">
                                        Curso *
                                    </label>

                                    <select
                                        id="curriculo-curso"
                                        value={cursoId}
                                        onChange={e => setCursoId(e.target.value)}
                                        required
                                    >

                                        <option value="">
                                            Selecione um curso
                                        </option>

                                        {cursos.map(curso => (
                                            <option
                                                key={curso.id}
                                                value={curso.id}
                                            >
                                                {curso.nome}
                                            </option>
                                        ))}

                                    </select>

                                </div>

                                <div className="curriculo-form-campo">

                                    <label htmlFor="curriculo-semestre">
                                        Semestre *
                                    </label>

                                    <select
                                        id="curriculo-semestre"
                                        value={semestre}
                                        onChange={e => setSemestre(e.target.value)}
                                        required
                                    >
                                        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
                                            .map(valor => (
                                                <option key={valor} value={String(valor)}>
                                                    {valor}º semestre
                                                </option>
                                            ))
                                        }
                                    </select>

                                    <span>
                                        Cada curso pode possuir um currículo
                                        para cada semestre.
                                    </span>

                                </div>

                            </div>

                            <footer className="curriculo-modal-footer">

                                <button
                                    type="button"
                                    className="curriculo-btn-cancelar"
                                    onClick={fecharModal}
                                    disabled={salvando}
                                >
                                    Cancelar
                                </button>

                                <button
                                    type="submit"
                                    className="curriculo-btn-principal"
                                    disabled={salvando || cursos.length === 0}
                                >
                                    {salvando
                                        ? "Salvando..."
                                        : "Criar currículo"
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
