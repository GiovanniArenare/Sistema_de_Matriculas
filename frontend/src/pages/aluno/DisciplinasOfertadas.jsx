
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    ArrowLeft,
    BookOpen,
    CalendarDays,
    Search,
    Users,
    GraduationCap,
    ClipboardList,
    RefreshCw,
    AlertCircle,
    CheckCircle,
    X,
    Plus
} from "lucide-react";

import {
    listarOfertasAluno,
    listarPeriodosAluno,
    listarMinhasMatriculas,
    solicitarMatricula,
    verificarPeriodoAluno
} from "../../services/matriculaService";

import "./DisciplinasOfertadas.css";

const statusOferta = {
    ABERTA: "Aberta",
    ATIVA: "Ativa",
    LOTADA: "Lotada",
    CANCELADA: "Cancelada",
    ENCERRADA: "Encerrada"
};

export default function DisciplinasOfertadas() {

    const navigate = useNavigate();

    const [ofertas, setOfertas] = useState([]);
    const [periodos, setPeriodos] = useState([]);
    const [matriculas, setMatriculas] = useState([]);

    const [semestre, setSemestre] = useState("");
    const [busca, setBusca] = useState("");
    const [filtroStatus, setFiltroStatus] = useState("TODAS");

    const [ofertaSelecionada, setOfertaSelecionada] = useState(null);
    const [tipo, setTipo] = useState("PRIMEIRA_OPCAO");

    const [carregando, setCarregando] = useState(true);
    const [enviando, setEnviando] = useState(false);

    const [erro, setErro] = useState("");
    const [sucesso, setSucesso] = useState("");
    const [erroModal, setErroModal] = useState("");

    async function carregarDados() {

        try {

            setCarregando(true);
            setErro("");

            const [dadosOfertas, dadosPeriodos, dadosMatriculas] =
                await Promise.all([
                    listarOfertasAluno(),
                    listarPeriodosAluno(),
                    listarMinhasMatriculas()
                ]);

            if (
                !Array.isArray(dadosOfertas) ||
                !Array.isArray(dadosPeriodos) ||
                !Array.isArray(dadosMatriculas)
            ) {
                throw new Error("Resposta inválida da API.");
            }

            setOfertas(dadosOfertas);
            setPeriodos(dadosPeriodos);
            setMatriculas(dadosMatriculas);

            const agora = new Date();

            const periodoAberto = dadosPeriodos.find(
                periodo =>
                    !periodo.encerrado &&
                    agora >= new Date(periodo.inicio) &&
                    agora <= new Date(periodo.fim)
            );

            const proximosPeriodos = dadosPeriodos
                .filter(periodo =>
                    !periodo.encerrado &&
                    new Date(periodo.inicio) > agora
                )
                .sort((a, b) =>
                    new Date(a.inicio) - new Date(b.inicio)
                );

            const disponiveis = [
                ...new Set([
                    ...dadosOfertas.map(item => item.semestre),
                    ...dadosPeriodos.map(item => item.semestre)
                ])
            ].filter(Boolean).sort((a, b) =>
                b.localeCompare(a, "pt-BR", { numeric: true })
            );

            setSemestre(anterior =>
                disponiveis.includes(anterior)
                    ? anterior
                    : periodoAberto?.semestre ||
                      proximosPeriodos[0]?.semestre ||
                      disponiveis[0] ||
                      ""
            );

        } catch (erro) {

            setErro(
                erro.response?.data?.mensagem ||
                erro.response?.data?.erro ||
                "Não foi possível carregar as disciplinas ofertadas."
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

    const semestres = [
        ...new Set([
            ...ofertas.map(item => item.semestre),
            ...periodos.map(item => item.semestre)
        ])
    ].filter(Boolean).sort((a, b) =>
        b.localeCompare(a, "pt-BR", { numeric: true })
    );

    const ofertasSemestre = ofertas.filter(
        oferta => oferta.semestre === semestre
    );

    const idsOfertas = new Set(
        ofertasSemestre.map(oferta => oferta.id)
    );

    const matriculasAtivas = matriculas.filter(
        matricula =>
            matricula.status === "INSCRITA" &&
            idsOfertas.has(matricula.ofertaId)
    );

    const primeiraOpcao = matriculasAtivas.filter(
        matricula => matricula.tipo === "PRIMEIRA_OPCAO"
    ).length;

    const alternativas = matriculasAtivas.filter(
        matricula => matricula.tipo === "ALTERNATIVA"
    ).length;

    const periodo = periodos.find(
        item => item.semestre === semestre
    );

    const agora = new Date();

    const periodoAberto = Boolean(
        periodo &&
        !periodo.encerrado &&
        agora >= new Date(periodo.inicio) &&
        agora <= new Date(periodo.fim)
    );

    const ofertasFiltradas = ofertasSemestre.filter(oferta => {

        const termo = busca.trim().toLowerCase();

        const correspondeBusca = [
            oferta.nomeDisciplina,
            oferta.codigoDisciplina,
            oferta.nomeProfessor
        ].some(valor =>
            String(valor || "").toLowerCase().includes(termo)
        );

        const correspondeStatus =
            filtroStatus === "TODAS" ||
            oferta.status === filtroStatus;

        return correspondeBusca && correspondeStatus;
    });

    function jaMatriculado(ofertaId) {

        return matriculasAtivas.some(
            matricula => matricula.ofertaId === ofertaId
        );
    }

    function abrirModal(oferta) {

        setErroModal("");

        setTipo(
            primeiraOpcao < 4
                ? "PRIMEIRA_OPCAO"
                : "ALTERNATIVA"
        );

        setOfertaSelecionada(oferta);
    }

    function fecharModal() {

        if (enviando) return;

        setOfertaSelecionada(null);
        setErroModal("");
    }

    async function confirmarMatricula(evento) {

        evento.preventDefault();

        if (!ofertaSelecionada || enviando) return;

        setErroModal("");

        if (tipo === "PRIMEIRA_OPCAO" && primeiraOpcao >= 4) {

            setErroModal(
                "Você atingiu o limite de quatro disciplinas de primeira opção."
            );

            return;
        }

        if (tipo === "ALTERNATIVA" && alternativas >= 2) {

            setErroModal(
                "Você atingiu o limite de duas disciplinas alternativas."
            );

            return;
        }

        try {

            setEnviando(true);

            const disponibilidade = await verificarPeriodoAluno(
                ofertaSelecionada.semestre
            );

            if (!disponibilidade.aberto) {

                setErroModal(
                    "O período de matrícula não está aberto."
                );

                return;
            }

            await solicitarMatricula(
                ofertaSelecionada.id,
                tipo
            );

            setOfertaSelecionada(null);

            setSucesso("Matrícula solicitada com sucesso!");

            await carregarDados();

        } catch (erro) {

            setErroModal(
                erro.response?.data?.mensagem ||
                erro.response?.data?.erro ||
                "Não foi possível solicitar a matrícula."
            );

        } finally {

            setEnviando(false);
        }
    }

    return (

        <main className="disciplinas-ofertadas-page">

            <header className="do-header">

                <div className="do-header-info">

                    <button
                        type="button"
                        className="do-voltar"
                        onClick={() => navigate("/aluno")}
                        aria-label="Voltar ao painel"
                    >
                        <ArrowLeft size={22} />
                    </button>

                    <div>
                        <span>PORTAL DO ALUNO</span>
                        <h1>Disciplinas ofertadas</h1>
                        <p>
                            Consulte as disciplinas e realize suas matrículas.
                        </p>
                    </div>

                </div>

            </header>

            {erro && (
                <div className="do-alerta erro" role="alert">
                    <AlertCircle size={20} />
                    {erro}
                </div>
            )}

            {sucesso && (
                <div className="do-alerta sucesso" role="status">
                    <CheckCircle size={20} />
                    {sucesso}
                </div>
            )}

            {/* INDICADORES */}

            <section className="do-indicadores">

                <article>
                    <div className="do-indicador-icon azul">
                        <BookOpen size={23} />
                    </div>

                    <span>Disciplinas ofertadas</span>

                    <strong>
                        {carregando || erro ? "—" : ofertasSemestre.length}
                    </strong>
                </article>

                <article>
                    <div className="do-indicador-icon verde">
                        <GraduationCap size={23} />
                    </div>

                    <span>Primeira opção</span>

                    <strong>
                        {carregando || erro ? "—" : `${primeiraOpcao}/4`}
                    </strong>

                    <div className="do-progresso">
                        <div style={{
                            width: `${Math.min(primeiraOpcao / 4, 1) * 100}%`
                        }} />
                    </div>
                </article>

                <article>
                    <div className="do-indicador-icon roxo">
                        <ClipboardList size={23} />
                    </div>

                    <span>Alternativas</span>

                    <strong>
                        {carregando || erro ? "—" : `${alternativas}/2`}
                    </strong>

                    <div className="do-progresso roxo">
                        <div style={{
                            width: `${Math.min(alternativas / 2, 1) * 100}%`
                        }} />
                    </div>
                </article>

            </section>

            {/* PERÍODO */}

            {!carregando && !erro && (

                <section className={`do-periodo ${
                    periodoAberto ? "aberto" : "fechado"
                }`}>

                    <CalendarDays size={24} />

                    <div>

                        <strong>
                            {periodoAberto
                                ? "Período de matrícula aberto"
                                : "Período de matrícula indisponível"}
                        </strong>

                        <p>
                            {periodoAberto
                                ? "Você pode solicitar matrículas neste semestre."
                                : "Você pode consultar as disciplinas, mas não realizar novas matrículas."}
                        </p>

                    </div>

                </section>

            )}

            {/* FILTROS */}

            <section className="do-panel">

                <div className="do-panel-header">

                    <div>
                        <h2>Ofertas disponíveis</h2>
                        <p>Encontre as disciplinas do semestre desejado.</p>
                    </div>

                    <button
                        type="button"
                        className="do-refresh"
                        onClick={carregarDados}
                        disabled={carregando || enviando}
                        aria-label="Atualizar ofertas"
                        title="Atualizar ofertas"
                    >
                        <RefreshCw
                            size={19}
                            className={carregando ? "do-spin" : ""}
                        />
                    </button>

                </div>

                <div className="do-filtros">

                    <div className="do-busca">

                        <Search size={19} />

                        <input
                            type="search"
                            placeholder="Buscar disciplina ou professor..."
                            value={busca}
                            onChange={evento =>
                                setBusca(evento.target.value)
                            }
                            aria-label="Buscar disciplina ou professor"
                        />

                    </div>

                    <select
                        value={semestre}
                        onChange={evento =>
                            setSemestre(evento.target.value)
                        }
                        aria-label="Selecionar semestre"
                    >

                        {semestres.length === 0 && (
                            <option value="">Nenhum semestre</option>
                        )}

                        {semestres.map(item => (
                            <option key={item} value={item}>
                                {item}
                            </option>
                        ))}

                    </select>

                    <select
                        value={filtroStatus}
                        onChange={evento =>
                            setFiltroStatus(evento.target.value)
                        }
                        aria-label="Filtrar situação"
                    >

                        <option value="TODAS">Todas as situações</option>
                        <option value="ABERTA">Abertas</option>
                        <option value="ATIVA">Ativas</option>
                        <option value="LOTADA">Lotadas</option>
                        <option value="CANCELADA">Canceladas</option>
                        <option value="ENCERRADA">Encerradas</option>

                    </select>

                </div>

                {/* LISTA DE DISCIPLINAS */}

                {carregando ? (

                    <div className="do-empty">
                        <RefreshCw size={32} className="do-spin" />
                        <p>Carregando disciplinas...</p>
                    </div>

                ) : erro ? (

                    <div className="do-empty">
                        <AlertCircle size={32} />
                        <p>Não foi possível consultar as ofertas.</p>
                    </div>

                ) : ofertasFiltradas.length === 0 ? (

                    <div className="do-empty">
                        <BookOpen size={36} />
                        <strong>Nenhuma disciplina encontrada</strong>
                        <p>Altere os filtros ou selecione outro semestre.</p>
                    </div>

                ) : (

                    <div className="do-grid">

                        {ofertasFiltradas.map(oferta => {

                            const inscrito = jaMatriculado(oferta.id);

                            const vagas = Math.max(
                                0,
                                oferta.vagasDisponiveis ??
                                oferta.capacidadeMaxima -
                                oferta.quantidadeMatriculados
                            );

                            const ocupacao = oferta.capacidadeMaxima > 0
                                ? Math.min(
                                    100,
                                    oferta.quantidadeMatriculados /
                                    oferta.capacidadeMaxima * 100
                                )
                                : 0;

                            const podeMatricular =
                                periodoAberto &&
                                oferta.status === "ABERTA" &&
                                vagas > 0 &&
                                !inscrito &&
                                (primeiraOpcao < 4 || alternativas < 2);

                            return (

                                <article
                                    className="do-card"
                                    key={oferta.id}
                                >

                                    <div className="do-card-topo">

                                        <div className="do-card-icon">
                                            <BookOpen size={24} />
                                        </div>

                                        <span className={`do-status ${
                                            oferta.status.toLowerCase()
                                        }`}>
                                            {statusOferta[oferta.status] ||
                                                oferta.status}
                                        </span>

                                    </div>

                                    <span className="do-codigo">
                                        {oferta.codigoDisciplina}
                                    </span>

                                    <h3>{oferta.nomeDisciplina}</h3>

                                    <div className="do-card-info">

                                        <div>
                                            <Users size={17} />
                                            <span>
                                                {oferta.nomeProfessor ||
                                                    "Professor não informado"}
                                            </span>
                                        </div>

                                        <div>
                                            <GraduationCap size={17} />
                                            <span>
                                                {oferta.creditos} créditos
                                            </span>
                                        </div>

                                    </div>

                                    <div className="do-vagas">

                                        <div className="do-vagas-info">
                                            <span>Vagas restantes</span>
                                            <strong>
                                                {vagas}/{oferta.capacidadeMaxima}
                                            </strong>
                                        </div>

                                        <div className="do-vagas-bar">
                                            <div
                                                className={ocupacao >= 100
                                                    ? "lotada"
                                                    : ""}
                                                style={{
                                                    width: `${ocupacao}%`
                                                }}
                                            />
                                        </div>

                                        <small>
                                            {oferta.quantidadeMatriculados} matriculados
                                        </small>

                                    </div>

                                    <button
                                        type="button"
                                        className={`do-matricular ${
                                            inscrito ? "inscrito" : ""
                                        }`}
                                        disabled={!podeMatricular}
                                        onClick={() => abrirModal(oferta)}
                                    >

                                        {inscrito ? (
                                            <>
                                                <CheckCircle size={18} />
                                                Matriculado
                                            </>
                                        ) : (
                                            <>
                                                <Plus size={18} />
                                                {podeMatricular
                                                    ? "Solicitar matrícula"
                                                    : "Matrícula indisponível"}
                                            </>
                                        )}

                                    </button>

                                </article>

                            );
                        })}

                    </div>

                )}

            </section>

            {/* MODAL DE MATRÍCULA */}

            {ofertaSelecionada && (

                <div
                    className="do-modal-overlay"
                    onClick={fecharModal}
                    onKeyDown={evento => {
                        if (evento.key === "Escape") fecharModal();
                    }}
                >

                    <section
                        className="do-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="do-modal-titulo"
                        onClick={evento => evento.stopPropagation()}
                    >

                        <div className="do-modal-header">

                            <div>
                                <h2 id="do-modal-titulo">
                                    Solicitar matrícula
                                </h2>

                                <p>Selecione o tipo de matrícula.</p>
                            </div>

                            <button
                                type="button"
                                className="do-modal-fechar"
                                onClick={fecharModal}
                                disabled={enviando}
                                aria-label="Fechar"
                            >
                                <X size={22} />
                            </button>

                        </div>

                        <div className="do-modal-disciplina">

                            <BookOpen size={26} />

                            <div>

                                <strong>
                                    {ofertaSelecionada.nomeDisciplina}
                                </strong>

                                <span>
                                    {ofertaSelecionada.codigoDisciplina}
                                    {" • "}
                                    {ofertaSelecionada.semestre}
                                </span>

                            </div>

                        </div>

                        <form onSubmit={confirmarMatricula}>

                            <label className={`do-opcao ${
                                tipo === "PRIMEIRA_OPCAO" ? "selecionada" : ""
                            }`}>

                                <input
                                    type="radio"
                                    name="tipoMatricula"
                                    value="PRIMEIRA_OPCAO"
                                    checked={tipo === "PRIMEIRA_OPCAO"}
                                    disabled={primeiraOpcao >= 4 || enviando}
                                    onChange={evento =>
                                        setTipo(evento.target.value)
                                    }
                                />

                                <div>
                                    <strong>Primeira opção</strong>
                                    <span>
                                        {primeiraOpcao}/4 disciplinas selecionadas
                                    </span>
                                </div>

                            </label>

                            <label className={`do-opcao ${
                                tipo === "ALTERNATIVA" ? "selecionada" : ""
                            }`}>

                                <input
                                    type="radio"
                                    name="tipoMatricula"
                                    value="ALTERNATIVA"
                                    checked={tipo === "ALTERNATIVA"}
                                    disabled={alternativas >= 2 || enviando}
                                    onChange={evento =>
                                        setTipo(evento.target.value)
                                    }
                                />

                                <div>
                                    <strong>Alternativa</strong>
                                    <span>
                                        {alternativas}/2 disciplinas selecionadas
                                    </span>
                                </div>

                            </label>

                            {erroModal && (

                                <div className="do-alerta erro" role="alert">
                                    <AlertCircle size={19} />
                                    {erroModal}
                                </div>

                            )}

                            <div className="do-modal-acoes">

                                <button
                                    type="button"
                                    className="do-cancelar"
                                    onClick={fecharModal}
                                    disabled={enviando}
                                >
                                    Cancelar
                                </button>

                                <button
                                    type="submit"
                                    className="do-confirmar"
                                    disabled={enviando}
                                >
                                    {enviando
                                        ? "Solicitando..."
                                        : "Confirmar matrícula"}
                                </button>

                            </div>

                        </form>

                    </section>

                </div>

            )}

        </main>
    );
}
