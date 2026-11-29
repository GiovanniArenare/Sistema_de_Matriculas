
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    ArrowLeft,
    BookOpen,
    ClipboardList,
    CheckCircle,
    XCircle,
    AlertCircle,
    RefreshCw,
    Search,
    Trash2,
    X
} from "lucide-react";

import {
    listarMinhasMatriculas,
    listarOfertasAluno,
    listarPeriodosAluno,
    cancelarMatricula,
    verificarPeriodoAluno
} from "../../services/matriculaService";

import "./MinhasMatriculas.css";

const nomesStatus = {
    INSCRITA: "Inscrita",
    CANCELADA: "Cancelada",
    INDEFERIDA: "Indeferida"
};

const nomesTipo = {
    PRIMEIRA_OPCAO: "Primeira opção",
    ALTERNATIVA: "Alternativa"
};

function formatarData(data) {
    if (!data) return "—";

    const valor = new Date(data);

    if (Number.isNaN(valor.getTime())) return "—";

    return valor.toLocaleString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    });
}

export default function MinhasMatriculas() {

    const navigate = useNavigate();

    const [matriculas, setMatriculas] = useState([]);
    const [ofertas, setOfertas] = useState([]);
    const [periodos, setPeriodos] = useState([]);

    const [semestre, setSemestre] = useState("TODOS");
    const [busca, setBusca] = useState("");
    const [filtroStatus, setFiltroStatus] = useState("TODAS");
    const [filtroTipo, setFiltroTipo] = useState("TODOS");

    const [carregando, setCarregando] = useState(true);
    const [enviando, setEnviando] = useState(false);

    const [erro, setErro] = useState("");
    const [sucesso, setSucesso] = useState("");
    const [erroModal, setErroModal] = useState("");

    const [selecionada, setSelecionada] = useState(null);

    async function carregarDados() {

        try {

            setCarregando(true);
            setErro("");

            const [
                dadosMatriculas,
                dadosOfertas,
                dadosPeriodos
            ] = await Promise.all([
                listarMinhasMatriculas(),
                listarOfertasAluno(),
                listarPeriodosAluno()
            ]);

            if (
                !Array.isArray(dadosMatriculas) ||
                !Array.isArray(dadosOfertas) ||
                !Array.isArray(dadosPeriodos)
            ) {
                throw new Error("Resposta inválida da API.");
            }

            setMatriculas(dadosMatriculas);
            setOfertas(dadosOfertas);
            setPeriodos(dadosPeriodos);

        } catch (erro) {

            setErro(
                erro.response?.data?.mensagem ||
                erro.response?.data?.erro ||
                "Não foi possível carregar suas matrículas."
            );

        } finally {

            setCarregando(false);
        }
    }

    useEffect(() => {
        carregarDados();
    }, []);

    useEffect(() => {

        if (!sucesso) return;

        const timer = setTimeout(() => {
            setSucesso("");
        }, 5000);

        return () => clearTimeout(timer);

    }, [sucesso]);

    const ofertasPorId = new Map(
        ofertas.map(oferta => [oferta.id, oferta])
    );

    const matriculasCompletas = matriculas.map(matricula => {

        const oferta = ofertasPorId.get(matricula.ofertaId);

        return {
            ...matricula,
            oferta,
            nomeDisciplina:
                oferta?.nomeDisciplina || "Disciplina não identificada",
            codigoDisciplina:
                oferta?.codigoDisciplina || "—",
            nomeProfessor:
                oferta?.nomeProfessor || "—",
            semestre:
                oferta?.semestre || ""
        };
    });

    const semestres = [
        ...new Set(
            matriculasCompletas
                .map(item => item.semestre)
                .filter(Boolean)
        )
    ].sort((a, b) =>
        b.localeCompare(a, "pt-BR", { numeric: true })
    );

    const matriculasSemestre = matriculasCompletas.filter(
        item =>
            semestre === "TODOS" ||
            item.semestre === semestre
    );

    const inscritas = matriculasSemestre.filter(
        item => item.status === "INSCRITA"
    ).length;

    const canceladas = matriculasSemestre.filter(
        item => item.status === "CANCELADA"
    ).length;

    const indeferidas = matriculasSemestre.filter(
        item => item.status === "INDEFERIDA"
    ).length;

    const matriculasFiltradas = matriculasSemestre
        .filter(item => {

            const termo = busca.trim().toLowerCase();

            const correspondeBusca = [
                item.nomeDisciplina,
                item.codigoDisciplina,
                item.nomeProfessor
            ].some(valor =>
                String(valor || "").toLowerCase().includes(termo)
            );

            const correspondeStatus =
                filtroStatus === "TODAS" ||
                item.status === filtroStatus;

            const correspondeTipo =
                filtroTipo === "TODOS" ||
                item.tipo === filtroTipo;

            return (
                correspondeBusca &&
                correspondeStatus &&
                correspondeTipo
            );
        })
        .sort((a, b) =>
            new Date(b.dataSolicitacao) -
            new Date(a.dataSolicitacao)
        );

    function periodoEstaAberto(semestreMatricula) {

        const periodo = periodos.find(
            item => item.semestre === semestreMatricula
        );

        const agora = new Date();

        return Boolean(
            periodo &&
            !periodo.encerrado &&
            agora >= new Date(periodo.inicio) &&
            agora <= new Date(periodo.fim)
        );
    }

    function podeCancelar(matricula) {

        return (
            matricula.status === "INSCRITA" &&
            periodoEstaAberto(matricula.semestre)
        );
    }

    function abrirModal(matricula) {

        setErroModal("");
        setSelecionada(matricula);
    }

    function fecharModal() {

        if (enviando) return;

        setSelecionada(null);
        setErroModal("");
    }

    async function confirmarCancelamento() {

        if (!selecionada || enviando) return;

        try {

            setEnviando(true);
            setErroModal("");

            const periodo = await verificarPeriodoAluno(
                selecionada.semestre
            );

            if (!periodo.aberto) {

                setErroModal(
                    "O período de matrícula não está aberto."
                );

                return;
            }

            await cancelarMatricula(selecionada.id);

            setSelecionada(null);

            setSucesso(
                "Matrícula cancelada com sucesso!"
            );

            await carregarDados();

        } catch (erro) {

            setErroModal(
                erro.response?.data?.mensagem ||
                erro.response?.data?.erro ||
                "Não foi possível cancelar a matrícula."
            );

        } finally {

            setEnviando(false);
        }
    }

    const indicadores = [
        {
            titulo: "Total de solicitações",
            valor: matriculasSemestre.length,
            icone: ClipboardList,
            cor: "azul"
        },
        {
            titulo: "Inscritas",
            valor: inscritas,
            icone: CheckCircle,
            cor: "verde"
        },
        {
            titulo: "Canceladas",
            valor: canceladas,
            icone: XCircle,
            cor: "cinza"
        },
        {
            titulo: "Indeferidas",
            valor: indeferidas,
            icone: AlertCircle,
            cor: "vermelho"
        }
    ];

    return (

        <main className="minhas-matriculas-page">

            <header className="mm-header">

                <div className="mm-header-info">

                    <button
                        type="button"
                        className="mm-voltar"
                        onClick={() => navigate("/aluno")}
                        aria-label="Voltar ao painel"
                    >
                        <ArrowLeft size={22} />
                    </button>

                    <div>
                        <span>PORTAL DO ALUNO</span>
                        <h1>Minhas matrículas</h1>
                        <p>
                            Acompanhe e gerencie suas solicitações de matrícula.
                        </p>
                    </div>

                </div>

                <button
                    type="button"
                    className="mm-primary"
                    onClick={() => navigate("/aluno/ofertas")}
                >
                    <BookOpen size={18} />
                    Consultar disciplinas
                </button>

            </header>

            {erro && (
                <div className="mm-alerta erro" role="alert">
                    <AlertCircle size={20} />
                    {erro}
                </div>
            )}

            {sucesso && (
                <div className="mm-alerta sucesso" role="status">
                    <CheckCircle size={20} />
                    {sucesso}
                </div>
            )}

            {/* INDICADORES */}

            <section className="mm-indicadores">

                {indicadores.map(item => {

                    const Icone = item.icone;

                    return (

                        <article key={item.titulo}>

                            <div className={`mm-indicador-icon ${item.cor}`}>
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

            {/* AVISO */}

            <div className="mm-aviso">

                <AlertCircle size={22} />

                <div>

                    <strong>Cancelamento de matrículas</strong>

                    <p>
                        O cancelamento somente pode ser realizado
                        durante o período de matrícula do respectivo
                        semestre.
                    </p>

                </div>

            </div>

            {/* LISTAGEM */}

            <section className="mm-panel">

                <div className="mm-panel-header">

                    <div>
                        <h2>Histórico de matrículas</h2>
                        <p>Consulte suas solicitações e respectivas situações.</p>
                    </div>

                    <button
                        type="button"
                        className="mm-refresh"
                        onClick={carregarDados}
                        disabled={carregando || enviando}
                        aria-label="Atualizar matrículas"
                        title="Atualizar matrículas"
                    >
                        <RefreshCw
                            size={19}
                            className={carregando ? "mm-spin" : ""}
                        />
                    </button>

                </div>

                {/* FILTROS */}

                <div className="mm-filtros">

                    <div className="mm-busca">

                        <Search size={18} />

                        <input
                            type="search"
                            placeholder="Buscar disciplina..."
                            value={busca}
                            onChange={evento =>
                                setBusca(evento.target.value)
                            }
                            aria-label="Buscar matrícula"
                        />

                    </div>

                    <select
                        value={semestre}
                        onChange={evento =>
                            setSemestre(evento.target.value)
                        }
                        aria-label="Filtrar semestre"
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

                    <select
                        value={filtroTipo}
                        onChange={evento =>
                            setFiltroTipo(evento.target.value)
                        }
                        aria-label="Filtrar tipo"
                    >
                        <option value="TODOS">Todos os tipos</option>
                        <option value="PRIMEIRA_OPCAO">Primeira opção</option>
                        <option value="ALTERNATIVA">Alternativa</option>
                    </select>

                    <select
                        value={filtroStatus}
                        onChange={evento =>
                            setFiltroStatus(evento.target.value)
                        }
                        aria-label="Filtrar situação"
                    >
                        <option value="TODAS">Todas as situações</option>
                        <option value="INSCRITA">Inscritas</option>
                        <option value="CANCELADA">Canceladas</option>
                        <option value="INDEFERIDA">Indeferidas</option>
                    </select>

                </div>

                {/* TABELA */}

                {carregando ? (

                    <div className="mm-empty">
                        <RefreshCw size={32} className="mm-spin" />
                        <p>Carregando matrículas...</p>
                    </div>

                ) : erro ? (

                    <div className="mm-empty">
                        <AlertCircle size={32} />
                        <p>Não foi possível consultar as matrículas.</p>
                    </div>

                ) : matriculasFiltradas.length === 0 ? (

                    <div className="mm-empty">

                        <ClipboardList size={36} />

                        <strong>Nenhuma matrícula encontrada</strong>

                        <p>
                            Consulte as disciplinas ofertadas
                            ou altere os filtros.
                        </p>

                    </div>

                ) : (

                    <div className="mm-table-wrapper">

                        <table className="mm-table">

                            <thead>
                                <tr>
                                    <th>Disciplina</th>
                                    <th>Professor</th>
                                    <th>Semestre</th>
                                    <th>Tipo</th>
                                    <th>Solicitação</th>
                                    <th>Situação</th>
                                    <th>Ações</th>
                                </tr>
                            </thead>

                            <tbody>

                                {matriculasFiltradas.map(item => (

                                    <tr key={item.id}>

                                        <td>

                                            <div className="mm-disciplina">

                                                <div className="mm-disciplina-icon">
                                                    <BookOpen size={20} />
                                                </div>

                                                <div>
                                                    <strong>
                                                        {item.nomeDisciplina}
                                                    </strong>

                                                    <span>
                                                        {item.codigoDisciplina}
                                                    </span>
                                                </div>

                                            </div>

                                        </td>

                                        <td>{item.nomeProfessor}</td>

                                        <td>{item.semestre || "—"}</td>

                                        <td>

                                            <span className={`mm-tipo ${
                                                item.tipo === "ALTERNATIVA"
                                                    ? "alternativa"
                                                    : "primeira"
                                            }`}>
                                                {nomesTipo[item.tipo] || item.tipo}
                                            </span>

                                        </td>

                                        <td>
                                            {formatarData(item.dataSolicitacao)}
                                        </td>

                                        <td>

                                            <span className={`mm-status ${
                                                String(item.status).toLowerCase()
                                            }`}>
                                                <span />
                                                {nomesStatus[item.status] ||
                                                    item.status}
                                            </span>

                                        </td>

                                        <td>

                                            {item.status === "INSCRITA" ? (

                                                <button
                                                    type="button"
                                                    className="mm-cancelar"
                                                    disabled={
                                                        !podeCancelar(item) ||
                                                        enviando
                                                    }
                                                    title={
                                                        podeCancelar(item)
                                                            ? "Cancelar matrícula"
                                                            : "Período de matrícula fechado"
                                                    }
                                                    onClick={() =>
                                                        abrirModal(item)
                                                    }
                                                >
                                                    <Trash2 size={16} />
                                                    Cancelar
                                                </button>

                                            ) : (

                                                <span className="mm-sem-acao">
                                                    —
                                                </span>

                                            )}

                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>

                )}

                {!carregando && !erro && (

                    <div className="mm-table-footer">

                        {matriculasFiltradas.length} de{" "}
                        {matriculasSemestre.length} solicitações

                    </div>

                )}

            </section>

            {/* MODAL DE CANCELAMENTO */}

            {selecionada && (

                <div
                    className="mm-modal-overlay"
                    onClick={fecharModal}
                    onKeyDown={evento => {
                        if (evento.key === "Escape") fecharModal();
                    }}
                >

                    <section
                        className="mm-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="mm-modal-titulo"
                        onClick={evento => evento.stopPropagation()}
                    >

                        <div className="mm-modal-header">

                            <div className="mm-modal-icon">
                                <AlertCircle size={28} />
                            </div>

                            <button
                                type="button"
                                className="mm-modal-fechar"
                                onClick={fecharModal}
                                disabled={enviando}
                                aria-label="Fechar"
                            >
                                <X size={22} />
                            </button>

                        </div>

                        <h2 id="mm-modal-titulo">
                            Cancelar matrícula?
                        </h2>

                        <p>
                            Você está prestes a cancelar sua matrícula
                            na seguinte disciplina:
                        </p>

                        <div className="mm-modal-disciplina">

                            <BookOpen size={24} />

                            <div>

                                <strong>
                                    {selecionada.nomeDisciplina}
                                </strong>

                                <span>
                                    {selecionada.semestre}
                                    {" • "}
                                    {nomesTipo[selecionada.tipo]}
                                </span>

                            </div>

                        </div>

                        <p>
                            Sua vaga será liberada e a solicitação
                            permanecerá no histórico como cancelada.
                            Uma nova solicitação dependerá da disponibilidade
                            de vagas e do período de matrícula.
                        </p>

                        {erroModal && (

                            <div className="mm-alerta erro" role="alert">
                                <AlertCircle size={19} />
                                {erroModal}
                            </div>

                        )}

                        <div className="mm-modal-acoes">

                            <button
                                type="button"
                                className="mm-secundario"
                                onClick={fecharModal}
                                disabled={enviando}
                            >
                                Manter matrícula
                            </button>

                            <button
                                type="button"
                                className="mm-danger"
                                onClick={confirmarCancelamento}
                                disabled={enviando}
                            >
                                {enviando
                                    ? "Cancelando..."
                                    : "Confirmar cancelamento"}
                            </button>

                        </div>

                    </section>

                </div>

            )}

        </main>
    );
}
