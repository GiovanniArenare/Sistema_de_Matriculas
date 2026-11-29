
import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";

import {
    ArrowLeft,
    BookOpen,
    Users,
    CalendarDays,
    GraduationCap,
    Search,
    RefreshCw,
    AlertCircle,
    CheckCircle,
    X,
    ChevronRight,
    Info
} from "lucide-react";

import {
    listarMinhasOfertas,
    listarAlunosMatriculados
} from "../../services/professorPortalService";

import "./MinhasDisciplinas.css";

const nomesStatus = {
    ABERTA: "Aberta",
    ATIVA: "Ativa",
    LOTADA: "Lotada",
    CANCELADA: "Cancelada",
    ENCERRADA: "Encerrada"
};

function normalizar(texto) {
    return String(texto || "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase();
}

function obterMensagemErro(erro, mensagemPadrao) {

    const dados = erro.response?.data;

    return dados?.mensagem ||
        dados?.message ||
        dados?.erro ||
        mensagemPadrao;
}

export default function MinhasDisciplinas() {

    const navigate = useNavigate();
    const location = useLocation();

    const [ofertas, setOfertas] = useState([]);

    const [semestre, setSemestre] = useState(
        location.state?.semestre || ""
    );

    const [busca, setBusca] = useState("");
    const [filtroStatus, setFiltroStatus] = useState("TODOS");

    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");

    const [ofertaSelecionada, setOfertaSelecionada] = useState(null);

    const [alunos, setAlunos] = useState([]);
    const [buscaAluno, setBuscaAluno] = useState("");

    const [carregandoAlunos, setCarregandoAlunos] = useState(false);
    const [erroAlunos, setErroAlunos] = useState("");

    async function carregarOfertas() {

        try {

            setCarregando(true);
            setErro("");

            const dados = await listarMinhasOfertas();

            if (!Array.isArray(dados)) {
                throw new Error("Resposta inválida da API.");
            }

            setOfertas(dados);

            const semestresDisponiveis = [
                ...new Set(
                    dados.map(oferta => oferta.semestre)
                )
            ]
                .filter(Boolean)
                .sort((a, b) =>
                    b.localeCompare(a, "pt-BR", {
                        numeric: true
                    })
                );

            setSemestre(anterior => {

                if (anterior === "TODOS") return anterior;

                return semestresDisponiveis.includes(anterior)
                    ? anterior
                    : semestresDisponiveis[0] || "TODOS";
            });

        } catch (erro) {

            setErro(
                obterMensagemErro(
                    erro,
                    "Não foi possível carregar suas disciplinas."
                )
            );

        } finally {

            setCarregando(false);
        }
    }

    useEffect(() => {

        carregarOfertas();

    }, []);

    // Abrir automaticamente a turma selecionada no dashboard.

    useEffect(() => {

        if (!location.state?.ofertaId || carregando || erro) {
            return;
        }

        const oferta = ofertas.find(
            item => item.id === location.state.ofertaId
        );

        if (oferta) {

            setOfertaSelecionada(oferta);
            setBuscaAluno("");

            navigate(location.pathname, {
                replace: true,
                state: {
                    semestre: oferta.semestre
                }
            });
        }

    }, [
        ofertas,
        carregando,
        erro,
        location.state,
        location.pathname,
        navigate
    ]);

    // Consultar os alunos sempre que uma turma for selecionada.

    useEffect(() => {

        if (!ofertaSelecionada) return;

        let cancelado = false;

        async function carregarAlunos() {

            try {

                setCarregandoAlunos(true);
                setErroAlunos("");
                setAlunos([]);

                const dados = await listarAlunosMatriculados(
                    ofertaSelecionada.id
                );

                if (!Array.isArray(dados)) {
                    throw new Error("Resposta inválida da API.");
                }

                if (!cancelado) {
                    setAlunos(dados);
                }

            } catch (erro) {

                if (!cancelado) {

                    setErroAlunos(
                        obterMensagemErro(
                            erro,
                            "Não foi possível consultar os alunos."
                        )
                    );
                }

            } finally {

                if (!cancelado) {
                    setCarregandoAlunos(false);
                }
            }
        }

        carregarAlunos();

        return () => {
            cancelado = true;
        };

    }, [ofertaSelecionada]);

    // Fechar a janela com Escape e bloquear a rolagem do fundo.

    useEffect(() => {

        if (!ofertaSelecionada) return;

        const overflowAnterior = document.body.style.overflow;

        document.body.style.overflow = "hidden";

        function fecharComEscape(evento) {

            if (evento.key === "Escape") {
                setOfertaSelecionada(null);
            }
        }

        window.addEventListener("keydown", fecharComEscape);

        return () => {

            document.body.style.overflow = overflowAnterior;

            window.removeEventListener(
                "keydown",
                fecharComEscape
            );
        };

    }, [ofertaSelecionada]);

    function abrirAlunos(oferta) {

        setBuscaAluno("");
        setAlunos([]);
        setErroAlunos("");
        setCarregandoAlunos(true);
        setOfertaSelecionada(oferta);
    }

    function fecharAlunos() {

        setOfertaSelecionada(null);
        setBuscaAluno("");
        setAlunos([]);
        setErroAlunos("");
    }

    const semestres = [
        ...new Set(
            ofertas.map(oferta => oferta.semestre)
        )
    ]
        .filter(Boolean)
        .sort((a, b) =>
            b.localeCompare(a, "pt-BR", {
                numeric: true
            })
        );

    const ofertasSemestre = ofertas.filter(
        oferta =>
            semestre === "TODOS" ||
            oferta.semestre === semestre
    );

    const ofertasFiltradas = ofertasSemestre
        .filter(oferta => {

            const termo = normalizar(busca);

            const correspondeBusca =
                normalizar(oferta.nomeDisciplina).includes(termo) ||
                normalizar(oferta.codigoDisciplina).includes(termo);

            const correspondeStatus =
                filtroStatus === "TODOS" ||
                oferta.status === filtroStatus;

            return correspondeBusca && correspondeStatus;

        })
        .sort((a, b) =>
            String(a.nomeDisciplina || "").localeCompare(
                String(b.nomeDisciplina || ""),
                "pt-BR"
            )
        );

    const totalMatriculas = ofertasSemestre
        .filter(oferta => oferta.status !== "CANCELADA")
        .reduce(
            (total, oferta) =>
                total + (oferta.quantidadeMatriculados || 0),
            0
        );

    const totalAtivas = ofertasSemestre.filter(
        oferta => oferta.status === "ATIVA"
    ).length;

    const alunosFiltrados = alunos
        .filter(aluno => {

            const termo = normalizar(buscaAluno);

            return (
                normalizar(aluno.nome).includes(termo) ||
                normalizar(aluno.email).includes(termo) ||
                normalizar(aluno.numeroMatricula).includes(termo)
            );

        })
        .sort((a, b) =>
            String(a.nome || "").localeCompare(
                String(b.nome || ""),
                "pt-BR"
            )
        );

    const indicadores = [
        {
            titulo: "Ofertas atribuídas",
            valor: ofertasSemestre.length,
            icone: BookOpen,
            cor: "azul"
        },
        {
            titulo: "Matrículas",
            valor: totalMatriculas,
            icone: Users,
            cor: "roxo"
        },
        {
            titulo: "Turmas ativas",
            valor: totalAtivas,
            icone: CheckCircle,
            cor: "verde"
        }
    ];

    return (

        <main className="minhas-disciplinas-page">

            {/* CABEÇALHO */}

            <header className="md-header">

                <div className="md-header-info">

                    <button
                        type="button"
                        className="md-voltar"
                        onClick={() => navigate("/professor")}
                        aria-label="Voltar ao painel"
                    >
                        <ArrowLeft size={22} />
                    </button>

                    <div>

                        <span>PORTAL DO PROFESSOR</span>

                        <h1>Minhas disciplinas</h1>

                        <p>
                            Consulte suas turmas e acompanhe
                            os alunos matriculados.
                        </p>

                    </div>

                </div>

            </header>

            {erro && (

                <div className="md-alerta" role="alert">

                    <AlertCircle size={20} />

                    <span>{erro}</span>

                </div>

            )}

            {/* INDICADORES */}

            <section className="md-indicadores">

                {indicadores.map(item => {

                    const Icone = item.icone;

                    return (

                        <article key={item.titulo}>

                            <div className={`md-indicador-icon ${item.cor}`}>
                                <Icone size={23} />
                            </div>

                            <span>{item.titulo}</span>

                            <strong>
                                {carregando || erro ? "—" : item.valor}
                            </strong>

                        </article>

                    );
                })}

            </section>

            {/* ORIENTAÇÕES */}

            <section className="md-aviso">

                <Info size={21} />

                <div>

                    <strong>Consulta de turmas</strong>

                    <p>
                        Selecione uma oferta para visualizar
                        os alunos com matrícula inscrita.
                        Durante o período de matrícula,
                        essa lista poderá sofrer alterações.
                    </p>

                </div>

            </section>

            {/* LISTAGEM */}

            <section className="md-panel">

                <div className="md-panel-header">

                    <div>

                        <h2>Disciplinas atribuídas</h2>

                        <p>
                            Gerencie a consulta das suas turmas acadêmicas.
                        </p>

                    </div>

                    <button
                        type="button"
                        className="md-refresh"
                        onClick={carregarOfertas}
                        disabled={carregando}
                        aria-label="Atualizar disciplinas"
                        title="Atualizar disciplinas"
                    >

                        <RefreshCw
                            size={19}
                            className={carregando ? "md-spin" : ""}
                        />

                    </button>

                </div>

                {/* FILTROS */}

                <div className="md-filtros">

                    <div className="md-campo md-campo-busca">

                        <label htmlFor="md-busca">
                            Pesquisar disciplina
                        </label>

                        <div className="md-search">

                            <Search size={18} />

                            <input
                                id="md-busca"
                                type="text"
                                placeholder="Nome ou código da disciplina..."
                                value={busca}
                                onChange={evento =>
                                    setBusca(evento.target.value)
                                }
                            />

                            {busca && (

                                <button
                                    type="button"
                                    onClick={() => setBusca("")}
                                    aria-label="Limpar pesquisa"
                                >
                                    <X size={16} />
                                </button>

                            )}

                        </div>

                    </div>

                    <div className="md-campo">

                        <label htmlFor="md-semestre">
                            Semestre
                        </label>

                        <select
                            id="md-semestre"
                            value={semestre || "TODOS"}
                            onChange={evento =>
                                setSemestre(evento.target.value)
                            }
                        >

                            <option value="TODOS">
                                Todos os semestres
                            </option>

                            {semestres.map(item => (

                                <option key={item} value={item}>
                                    {item}
                                </option>

                            ))}

                        </select>

                    </div>

                    <div className="md-campo">

                        <label htmlFor="md-status">
                            Situação da turma
                        </label>

                        <select
                            id="md-status"
                            value={filtroStatus}
                            onChange={evento =>
                                setFiltroStatus(evento.target.value)
                            }
                        >

                            <option value="TODOS">
                                Todas as situações
                            </option>

                            {Object.entries(nomesStatus).map(
                                ([valor, titulo]) => (

                                    <option key={valor} value={valor}>
                                        {titulo}
                                    </option>

                                )
                            )}

                        </select>

                    </div>

                </div>

                {/* RESULTADOS */}

                {carregando ? (

                    <div className="md-empty">

                        <RefreshCw size={32} className="md-spin" />

                        <p>Carregando disciplinas...</p>

                    </div>

                ) : erro ? (

                    <div className="md-empty">

                        <AlertCircle size={32} />

                        <p>Não foi possível consultar as disciplinas.</p>

                    </div>

                ) : ofertasFiltradas.length === 0 ? (

                    <div className="md-empty">

                        <BookOpen size={36} />

                        <strong>Nenhuma disciplina encontrada</strong>

                        <p>
                            Não existem ofertas disponíveis
                            para os filtros selecionados.
                        </p>

                    </div>

                ) : (

                    <>

                        <div className="md-resultados">

                            {ofertasFiltradas.length}
                            {" "}
                            {ofertasFiltradas.length === 1
                                ? "oferta encontrada"
                                : "ofertas encontradas"}

                        </div>

                        <div className="md-grid">

                            {ofertasFiltradas.map(oferta => {

                                const quantidade =
                                    oferta.quantidadeMatriculados || 0;

                                const capacidade =
                                    oferta.capacidadeMaxima || 0;

                                const ocupacao = capacidade > 0
                                    ? Math.min(
                                        100,
                                        (quantidade / capacidade) * 100
                                    )
                                    : 0;

                                const cancelada =
                                    oferta.status === "CANCELADA";

                                return (

                                    <article
                                        className="md-card"
                                        key={oferta.id}
                                    >

                                        <div className="md-card-topo">

                                            <div className="md-card-icon">
                                                <BookOpen size={25} />
                                            </div>

                                            <span
                                                className={`md-status ${
                                                    oferta.status?.toLowerCase() || ""
                                                }`}
                                            >
                                                <span />

                                                {nomesStatus[oferta.status] ||
                                                    oferta.status}
                                            </span>

                                        </div>

                                        <span className="md-codigo">
                                            {oferta.codigoDisciplina}
                                        </span>

                                        <h3>
                                            {oferta.nomeDisciplina}
                                        </h3>

                                        <div className="md-card-info">

                                            <span>

                                                <CalendarDays size={16} />

                                                Semestre {oferta.semestre}

                                            </span>

                                            <span>

                                                <GraduationCap size={17} />

                                                {oferta.creditos} créditos

                                            </span>

                                        </div>

                                        <div className="md-ocupacao">

                                            <div className="md-ocupacao-topo">

                                                <span>
                                                    <Users size={17} />

                                                    {cancelada
                                                        ? "Inscrições registradas"
                                                        : "Ocupação da turma"}
                                                </span>

                                                <strong>
                                                    {quantidade}/{capacidade}
                                                </strong>

                                            </div>

                                            <div
                                                className="md-progress"
                                                role="progressbar"
                                                aria-label="Ocupação da turma"
                                                aria-valuemin={0}
                                                aria-valuemax={100}
                                                aria-valuenow={Math.round(ocupacao)}
                                            >

                                                <div
                                                    className={
                                                        cancelada
                                                            ? "cancelada"
                                                            : ocupacao >= 100
                                                                ? "lotada"
                                                                : ""
                                                    }
                                                    style={{
                                                        width: `${ocupacao}%`
                                                    }}
                                                />

                                            </div>

                                            <small>

                                                {cancelada
                                                    ? "Turma cancelada"
                                                    : oferta.status === "ATIVA" ||
                                                        oferta.status === "ENCERRADA"
                                                        ? "Matrículas consolidadas"
                                                        : `${oferta.vagasDisponiveis ?? Math.max(0, capacidade - quantidade)} vagas restantes`}

                                            </small>

                                        </div>

                                        <button
                                            type="button"
                                            className="md-consultar"
                                            onClick={() => abrirAlunos(oferta)}
                                        >

                                            <Users size={18} />

                                            Consultar alunos

                                            <ChevronRight size={17} />

                                        </button>

                                    </article>

                                );
                            })}

                        </div>

                    </>

                )}

            </section>

            {/* MODAL DE ALUNOS MATRICULADOS */}

            {ofertaSelecionada && (

                <div
                    className="md-modal-overlay"
                    onClick={fecharAlunos}
                >

                    <section
                        className="md-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="md-modal-titulo"
                        onClick={evento => evento.stopPropagation()}
                    >

                        <header className="md-modal-header">

                            <div className="md-modal-identificacao">

                                <div className="md-modal-icon">
                                    <Users size={26} />
                                </div>

                                <div>

                                    <span>ALUNOS MATRICULADOS</span>

                                    <h2 id="md-modal-titulo">
                                        {ofertaSelecionada.nomeDisciplina}
                                    </h2>

                                    <p>
                                        {ofertaSelecionada.codigoDisciplina}
                                        {" • Semestre "}
                                        {ofertaSelecionada.semestre}
                                    </p>

                                </div>

                            </div>

                            <button
                                type="button"
                                className="md-modal-fechar"
                                onClick={fecharAlunos}
                                aria-label="Fechar lista de alunos"
                                autoFocus
                            >
                                <X size={23} />
                            </button>

                        </header>

                        <div className="md-modal-body">

                            <div className="md-modal-resumo">

                                <div>

                                    <Users size={22} />

                                    <div>

                                        <span>Alunos inscritos</span>

                                        <strong>
                                            {carregandoAlunos || erroAlunos
                                                ? "—"
                                                : alunos.length}
                                        </strong>

                                    </div>

                                </div>

                                <div>

                                    <BookOpen size={22} />

                                    <div>

                                        <span>Capacidade da turma</span>

                                        <strong>
                                            {ofertaSelecionada.capacidadeMaxima}
                                        </strong>

                                    </div>

                                </div>

                            </div>

                            <div className="md-search md-search-aluno">

                                <Search size={18} />

                                <input
                                    type="text"
                                    placeholder="Pesquisar por nome, e-mail ou matrícula..."
                                    aria-label="Pesquisar alunos"
                                    value={buscaAluno}
                                    onChange={evento =>
                                        setBuscaAluno(evento.target.value)
                                    }
                                />

                                {buscaAluno && (

                                    <button
                                        type="button"
                                        onClick={() => setBuscaAluno("")}
                                        aria-label="Limpar pesquisa de alunos"
                                    >
                                        <X size={16} />
                                    </button>

                                )}

                            </div>

                            {carregandoAlunos ? (

                                <div className="md-empty">

                                    <RefreshCw
                                        size={32}
                                        className="md-spin"
                                    />

                                    <p>Carregando alunos...</p>

                                </div>

                            ) : erroAlunos ? (

                                <div className="md-alerta" role="alert">

                                    <AlertCircle size={20} />

                                    <span>{erroAlunos}</span>

                                </div>

                            ) : alunosFiltrados.length === 0 ? (

                                <div className="md-empty">

                                    <Users size={36} />

                                    <strong>

                                        {alunos.length === 0
                                            ? "Nenhum aluno matriculado"
                                            : "Nenhum aluno encontrado"}

                                    </strong>

                                    <p>

                                        {alunos.length === 0
                                            ? "Esta turma não possui matrículas inscritas."
                                            : "Nenhum aluno corresponde à pesquisa."}

                                    </p>

                                </div>

                            ) : (

                                <div className="md-table-wrapper">

                                    <table className="md-table">

                                        <thead>

                                            <tr>

                                                <th>Aluno</th>
                                                <th>Número de matrícula</th>
                                                <th>E-mail</th>

                                            </tr>

                                        </thead>

                                        <tbody>

                                            {alunosFiltrados.map(aluno => (

                                                <tr key={aluno.id}>

                                                    <td>

                                                        <div className="md-aluno">

                                                            <div className="md-avatar">

                                                                {aluno.nome
                                                                    ?.charAt(0)
                                                                    .toUpperCase() || "A"}

                                                            </div>

                                                            <strong>
                                                                {aluno.nome}
                                                            </strong>

                                                        </div>

                                                    </td>

                                                    <td>
                                                        {aluno.numeroMatricula || "—"}
                                                    </td>

                                                    <td>
                                                        {aluno.email || "—"}
                                                    </td>

                                                </tr>

                                            ))}

                                        </tbody>

                                    </table>

                                </div>

                            )}

                        </div>

                        <footer className="md-modal-footer">

                            <span>

                                {!carregandoAlunos && !erroAlunos
                                    ? `Exibindo ${alunosFiltrados.length} de ${alunos.length} alunos`
                                    : ""}

                            </span>

                            <button
                                type="button"
                                onClick={fecharAlunos}
                            >
                                Fechar
                            </button>

                        </footer>

                    </section>

                </div>

            )}

        </main>
    );
}
