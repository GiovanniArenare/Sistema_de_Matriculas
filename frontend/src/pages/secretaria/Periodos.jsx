
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    ArrowLeft,
    Plus,
    Search,
    RefreshCw,
    CalendarDays,
    CalendarCheck,
    Clock,
    Lock,
    AlertCircle,
    AlertTriangle,
    CheckCircle2,
    Info,
    Users,
    X
} from "lucide-react";

import {
    listarPeriodos,
    cadastrarPeriodo,
    encerrarPeriodo
} from "../../services/periodoService";

import "./Professores.css";
import "./Periodos.css";

const formularioInicial = {
    semestre: "",
    inicio: "",
    fim: ""
};

const nomesStatus = {
    FUTURO: "Futuro",
    ABERTO: "Aberto",
    EXPIRADO: "Expirado",
    ENCERRADO: "Encerrado"
};

function obterStatus(periodo, agora) {

    if (periodo.encerrado) {
        return "ENCERRADO";
    }

    const inicio = new Date(periodo.inicio);
    const fim = new Date(periodo.fim);

    if (agora < inicio) {
        return "FUTURO";
    }

    if (agora > fim) {
        return "EXPIRADO";
    }

    return "ABERTO";
}

function formatarData(data) {

    if (!data) return "—";

    const valor = new Date(data);

    if (Number.isNaN(valor.getTime())) {
        return "—";
    }

    return valor.toLocaleDateString("pt-BR");
}

function formatarHora(data) {

    if (!data) return "—";

    const valor = new Date(data);

    if (Number.isNaN(valor.getTime())) {
        return "—";
    }

    return valor.toLocaleTimeString("pt-BR", {
        hour: "2-digit",
        minute: "2-digit"
    });
}

function obterMensagemErro(erro) {

    const dados = erro.response?.data;

    return dados?.mensagem ||
        dados?.message ||
        dados?.erro ||
        "Não foi possível realizar a operação.";
}

export default function Periodos() {

    const navigate = useNavigate();

    const [periodos, setPeriodos] = useState([]);

    const [agora, setAgora] = useState(new Date());

    const [busca, setBusca] = useState("");
    const [filtroStatus, setFiltroStatus] = useState("");

    const [carregando, setCarregando] = useState(true);
    const [salvando, setSalvando] = useState(false);
    const [encerrando, setEncerrando] = useState(false);

    const [erro, setErro] = useState("");
    const [sucesso, setSucesso] = useState("");
    const [erroFormulario, setErroFormulario] = useState("");
    const [erroEncerramento, setErroEncerramento] = useState("");

    const [modalAberto, setModalAberto] = useState(false);

    const [periodoSelecionado, setPeriodoSelecionado] =
        useState(null);

    const [formulario, setFormulario] = useState(
        formularioInicial
    );

    async function carregarPeriodos() {

        try {

            setCarregando(true);
            setErro("");

            const dados = await listarPeriodos();

            if (!Array.isArray(dados)) {
                throw new Error("Resposta inválida da API.");
            }

            setPeriodos(dados);
            setAgora(new Date());

        } catch (erro) {

            setErro(obterMensagemErro(erro));

        } finally {

            setCarregando(false);
        }
    }

    useEffect(() => {

        carregarPeriodos();

        const timer = setInterval(() => {
            setAgora(new Date());
        }, 1000);

        return () => clearInterval(timer);

    }, []);

    useEffect(() => {

        if (!sucesso) return;

        const timer = setTimeout(() => {
            setSucesso("");
        }, 4000);

        return () => clearTimeout(timer);

    }, [sucesso]);

    function abrirCadastro() {

        setFormulario({ ...formularioInicial });
        setErroFormulario("");
        setModalAberto(true);
    }

    function fecharCadastro() {

        if (salvando) return;

        setModalAberto(false);
        setErroFormulario("");
        setFormulario({ ...formularioInicial });
    }

    function alterarCampo(evento) {

        const { name, value } = evento.target;

        setFormulario(anterior => ({
            ...anterior,
            [name]: value
        }));
    }

    async function salvarPeriodo(evento) {

        evento.preventDefault();

        setErroFormulario("");

        const dados = {
            semestre: formulario.semestre.trim(),
            inicio: formulario.inicio,
            fim: formulario.fim
        };

        if (!dados.semestre || !dados.inicio || !dados.fim) {

            setErroFormulario(
                "Preencha todos os campos obrigatórios."
            );

            return;
        }

        if (new Date(dados.fim) <= new Date(dados.inicio)) {

            setErroFormulario(
                "A data de término deve ser posterior à data de início."
            );

            return;
        }

        try {

            setSalvando(true);

            await cadastrarPeriodo(dados);

            setSucesso(
                "Período de matrícula cadastrado com sucesso!"
            );

            setModalAberto(false);
            setFormulario({ ...formularioInicial });

            await carregarPeriodos();

        } catch (erro) {

            setErroFormulario(
                obterMensagemErro(erro)
            );

        } finally {

            setSalvando(false);
        }
    }

    function abrirEncerramento(periodo) {

        setErroEncerramento("");
        setPeriodoSelecionado(periodo);
    }

    function fecharEncerramento() {

        if (encerrando) return;

        setPeriodoSelecionado(null);
        setErroEncerramento("");
    }

    async function confirmarEncerramento() {

        if (!periodoSelecionado || encerrando) return;

        try {

            setEncerrando(true);
            setErroEncerramento("");

            await encerrarPeriodo(periodoSelecionado.id);

            setPeriodoSelecionado(null);

            setSucesso(
                "Período encerrado e matrículas processadas com sucesso!"
            );

            await carregarPeriodos();

        } catch (erro) {

            setErroEncerramento(
                obterMensagemErro(erro)
            );

        } finally {

            setEncerrando(false);
        }
    }

    const totalAbertos = periodos.filter(
        periodo => obterStatus(periodo, agora) === "ABERTO"
    ).length;

    const totalFuturos = periodos.filter(
        periodo => obterStatus(periodo, agora) === "FUTURO"
    ).length;

    const totalEncerrados = periodos.filter(
        periodo => periodo.encerrado
    ).length;

    const totalExpirados = periodos.filter(
        periodo => obterStatus(periodo, agora) === "EXPIRADO"
    ).length;

    const indicadores = [
        {
            titulo: "Total de períodos",
            valor: periodos.length,
            icone: CalendarDays,
            cor: "azul"
        },
        {
            titulo: "Períodos abertos",
            valor: totalAbertos,
            icone: CalendarCheck,
            cor: "verde"
        },
        {
            titulo: "Períodos futuros",
            valor: totalFuturos,
            icone: Clock,
            cor: "roxo"
        },
        {
            titulo: "Períodos encerrados",
            valor: totalEncerrados,
            icone: Lock,
            cor: "cinza"
        }
    ];

    const periodosFiltrados = periodos
        .filter(periodo => {

            const correspondeBusca = String(
                periodo.semestre || ""
            )
                .toLowerCase()
                .includes(busca.trim().toLowerCase());

            const correspondeStatus =
                !filtroStatus ||
                obterStatus(periodo, agora) === filtroStatus;

            return correspondeBusca && correspondeStatus;
        })
        .sort(
            (a, b) =>
                new Date(b.inicio) - new Date(a.inicio)
        );

    function limparFiltros() {

        setBusca("");
        setFiltroStatus("");
    }

    return (

        <main className="professores-page periodos-page">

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

                        <h1>Períodos de matrícula</h1>

                        <p>
                            Gerencie o calendário de matrículas
                            da instituição.
                        </p>

                    </div>

                </div>

                <button
                    type="button"
                    className="professores-primary"
                    onClick={abrirCadastro}
                    disabled={carregando || Boolean(erro)}
                >
                    <Plus size={19} />
                    Novo período
                </button>

            </header>

            {/* INDICADORES */}

            <section className="professores-indicadores periodos-indicadores">

                {indicadores.map(item => {

                    const Icone = item.icone;

                    return (

                        <article
                            className="professores-indicador"
                            key={item.titulo}
                        >

                            <div className={`professores-indicador-icon ${item.cor}`}>
                                <Icone size={24} />
                            </div>

                            <div>

                                <span>{item.titulo}</span>

                                <strong>
                                    {carregando || erro
                                        ? "—"
                                        : item.valor}
                                </strong>

                            </div>

                        </article>

                    );
                })}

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

            {!carregando && !erro && totalExpirados > 0 && (

                <div
                    className="periodos-aviso"
                    role="status"
                >

                    <AlertTriangle size={21} />

                    <div>

                        <strong>
                            Existem períodos aguardando encerramento
                        </strong>

                        <p>
                            {totalExpirados} período(s) com prazo
                            expirado. Atualize a listagem para
                            consultar o processamento automático
                            ou realize o encerramento manual.
                        </p>

                    </div>

                </div>

            )}

            {/* LISTAGEM */}

            <section className="professores-panel">

                <div className="professores-panel-header">

                    <div>

                        <h2>Períodos cadastrados</h2>

                        <p>
                            Consulte e organize os períodos acadêmicos.
                        </p>

                    </div>

                    <button
                        type="button"
                        className="professores-refresh"
                        onClick={carregarPeriodos}
                        disabled={carregando}
                        aria-label="Atualizar períodos"
                        title="Atualizar períodos"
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

                {/* FILTROS */}

                <div className="periodos-filtros">

                    <div className="professores-busca">

                        <Search size={18} />

                        <input
                            type="search"
                            placeholder="Buscar semestre..."
                            aria-label="Buscar semestre"
                            value={busca}
                            onChange={evento =>
                                setBusca(evento.target.value)
                            }
                        />

                    </div>

                    <select
                        className="periodos-select"
                        value={filtroStatus}
                        aria-label="Filtrar por status"
                        onChange={evento =>
                            setFiltroStatus(evento.target.value)
                        }
                    >

                        <option value="">
                            Todos os status
                        </option>

                        {Object.entries(nomesStatus).map(
                            ([valor, nome]) => (

                                <option
                                    key={valor}
                                    value={valor}
                                >
                                    {nome}
                                </option>

                            )
                        )}

                    </select>

                    {(busca || filtroStatus) && (

                        <button
                            type="button"
                            className="professores-secondary"
                            onClick={limparFiltros}
                        >
                            Limpar filtros
                        </button>

                    )}

                </div>

                {/* TABELA */}

                {carregando ? (

                    <div className="professores-empty">

                        <RefreshCw
                            size={30}
                            className="professores-spin"
                        />

                        <strong>Carregando períodos...</strong>

                    </div>

                ) : erro ? (

                    <div className="professores-empty">

                        <AlertCircle size={30} />

                        <strong>
                            Não foi possível carregar os períodos
                        </strong>

                        <p>
                            Utilize o botão de atualizar
                            para tentar novamente.
                        </p>

                    </div>

                ) : periodosFiltrados.length === 0 ? (

                    <div className="professores-empty">

                        <div className="professores-empty-icon">
                            <CalendarDays size={32} />
                        </div>

                        <strong>
                            Nenhum período encontrado
                        </strong>

                        <p>

                            {busca || filtroStatus
                                ? "Tente alterar os filtros."
                                : "Cadastre o primeiro período de matrícula."}

                        </p>

                    </div>

                ) : (

                    <div className="professores-table-wrapper">

                        <table className="professores-table periodos-table">

                            <thead>

                                <tr>
                                    <th>Semestre</th>
                                    <th>Data de início</th>
                                    <th>Data de término</th>
                                    <th>Status</th>
                                    <th>Ações</th>
                                </tr>

                            </thead>

                            <tbody>

                                {periodosFiltrados.map(periodo => {

                                    const status = obterStatus(
                                        periodo,
                                        agora
                                    );

                                    return (

                                        <tr key={periodo.id}>

                                            <td>

                                                <div className="professores-identidade">

                                                    <div className="professores-avatar">
                                                        <CalendarDays size={21} />
                                                    </div>

                                                    <div>

                                                        <strong>
                                                            {periodo.semestre}
                                                        </strong>

                                                        <span>
                                                            Semestre acadêmico
                                                        </span>

                                                    </div>

                                                </div>

                                            </td>

                                            <td>

                                                <div className="periodos-data">

                                                    <strong>
                                                        {formatarData(periodo.inicio)}
                                                    </strong>

                                                    <span>

                                                        <Clock size={13} />

                                                        {formatarHora(periodo.inicio)}

                                                    </span>

                                                </div>

                                            </td>

                                            <td>

                                                <div className="periodos-data">

                                                    <strong>
                                                        {formatarData(periodo.fim)}
                                                    </strong>

                                                    <span>

                                                        <Clock size={13} />

                                                        {formatarHora(periodo.fim)}

                                                    </span>

                                                </div>

                                            </td>

                                            <td>

                                                <span className={`periodos-status ${status.toLowerCase()}`}>

                                                    <span className="periodos-status-ponto" />

                                                    {nomesStatus[status]}

                                                </span>

                                            </td>

                                            <td>

                                                {status === "ABERTO" ||
                                                status === "EXPIRADO" ? (

                                                    <button
                                                        type="button"
                                                        className="periodos-encerrar"
                                                        onClick={() =>
                                                            abrirEncerramento(periodo)
                                                        }
                                                    >

                                                        <Lock size={15} />

                                                        Encerrar

                                                    </button>

                                                ) : status === "FUTURO" ? (

                                                    <span className="periodos-sem-acao">
                                                        Aguardando início
                                                    </span>

                                                ) : (

                                                    <span className="periodos-sem-acao">
                                                        Finalizado
                                                    </span>

                                                )}

                                            </td>

                                        </tr>

                                    );
                                })}

                            </tbody>

                        </table>

                    </div>

                )}

                {!carregando && !erro && (

                    <footer className="professores-panel-footer">

                        Exibindo {periodosFiltrados.length} de{" "}
                        {periodos.length} períodos

                    </footer>

                )}

            </section>

            {/* REGRAS */}

            <section className="periodos-regras">

                <div className="periodos-regras-header">

                    <Info size={22} />

                    <div>

                        <h3>Regras dos períodos de matrícula</h3>

                        <p>
                            Entenda como funciona o calendário acadêmico.
                        </p>

                    </div>

                </div>

                <div className="periodos-regras-grid">

                    <article>

                        <CalendarCheck size={23} />

                        <div>

                            <strong>Período único por semestre</strong>

                            <p>
                                Cada semestre pode possuir apenas
                                um período de matrícula cadastrado.
                            </p>

                        </div>

                    </article>

                    <article>

                        <Users size={23} />

                        <div>

                            <strong>Validação das turmas</strong>

                            <p>
                                Ofertas com menos de três alunos
                                serão canceladas no encerramento.
                                As demais serão ativadas.
                            </p>

                        </div>

                    </article>

                    <article>

                        <Lock size={23} />

                        <div>

                            <strong>Encerramento definitivo</strong>

                            <p>
                                Após o encerramento, novas matrículas
                                e cancelamentos não serão permitidos.
                            </p>

                        </div>

                    </article>

                </div>

            </section>

            {/* MODAL DE CADASTRO */}

            {modalAberto && (

                <div
                    className="professores-overlay"
                    onClick={fecharCadastro}
                >

                    <section
                        className="professores-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="periodo-modal-titulo"
                        onClick={evento => evento.stopPropagation()}
                    >

                        <header className="professores-modal-header">

                            <div className="professores-modal-heading">

                                <div className="professores-modal-icon">
                                    <CalendarDays size={23} />
                                </div>

                                <div>

                                    <h2 id="periodo-modal-titulo">
                                        Novo período
                                    </h2>

                                    <p>
                                        Defina o calendário de matrículas.
                                    </p>

                                </div>

                            </div>

                            <button
                                type="button"
                                className="professores-modal-fechar"
                                onClick={fecharCadastro}
                                disabled={salvando}
                                aria-label="Fechar formulário"
                            >
                                <X size={22} />
                            </button>

                        </header>

                        <form onSubmit={salvarPeriodo}>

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

                                {/* SEMESTRE */}

                                <div className="professores-campo">

                                    <label htmlFor="periodo-semestre">
                                        Semestre acadêmico *
                                    </label>

                                    <div className="professores-input">

                                        <CalendarDays size={18} />

                                        <input
                                            id="periodo-semestre"
                                            name="semestre"
                                            placeholder="Ex.: 2027/1"
                                            value={formulario.semestre}
                                            onChange={alterarCampo}
                                            disabled={salvando}
                                            required
                                            autoFocus
                                        />

                                    </div>

                                    <small>
                                        Utilize o mesmo semestre das ofertas.
                                    </small>

                                </div>

                                {/* INÍCIO */}

                                <div className="professores-campo">

                                    <label htmlFor="periodo-inicio">
                                        Data e hora de início *
                                    </label>

                                    <div className="professores-input periodos-input-data">

                                        <CalendarCheck size={18} />

                                        <input
                                            type="datetime-local"
                                            id="periodo-inicio"
                                            name="inicio"
                                            value={formulario.inicio}
                                            onChange={alterarCampo}
                                            disabled={salvando}
                                            required
                                        />

                                    </div>

                                    <small>
                                        Momento em que as matrículas
                                        serão disponibilizadas.
                                    </small>

                                </div>

                                {/* TÉRMINO */}

                                <div className="professores-campo">

                                    <label htmlFor="periodo-fim">
                                        Data e hora de término *
                                    </label>

                                    <div className="professores-input periodos-input-data">

                                        <Clock size={18} />

                                        <input
                                            type="datetime-local"
                                            id="periodo-fim"
                                            name="fim"
                                            value={formulario.fim}
                                            min={formulario.inicio || undefined}
                                            onChange={alterarCampo}
                                            disabled={salvando}
                                            required
                                        />

                                    </div>

                                    <small>
                                        Momento em que novas solicitações
                                        deixarão de ser permitidas.
                                    </small>

                                </div>

                                <div className="professores-info">

                                    <Info size={20} />

                                    <div>

                                        <strong>
                                            Encerramento automático
                                        </strong>

                                        <p>
                                            O sistema processará o encerramento
                                            após o término do período.
                                            A Secretaria também poderá
                                            encerrá-lo antecipadamente.
                                        </p>

                                    </div>

                                </div>

                            </div>

                            <footer className="professores-modal-footer">

                                <button
                                    type="button"
                                    className="professores-secondary"
                                    onClick={fecharCadastro}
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
                                        : "Cadastrar período"}

                                </button>

                            </footer>

                        </form>

                    </section>

                </div>

            )}

            {/* MODAL DE ENCERRAMENTO */}

            {periodoSelecionado && (

                <div
                    className="professores-overlay"
                    onClick={fecharEncerramento}
                >

                    <section
                        className="professores-modal periodos-modal-confirmacao"
                        role="alertdialog"
                        aria-modal="true"
                        aria-labelledby="encerramento-titulo"
                        aria-describedby="encerramento-descricao"
                        onClick={evento => evento.stopPropagation()}
                    >

                        <header className="professores-modal-header">

                            <div className="professores-modal-heading">

                                <div className="periodos-modal-alerta-icon">
                                    <AlertTriangle size={25} />
                                </div>

                                <div>

                                    <h2 id="encerramento-titulo">
                                        Encerrar período
                                    </h2>

                                    <p>
                                        Confirme esta operação acadêmica.
                                    </p>

                                </div>

                            </div>

                            <button
                                type="button"
                                className="professores-modal-fechar"
                                onClick={fecharEncerramento}
                                disabled={encerrando}
                                aria-label="Fechar confirmação"
                            >
                                <X size={22} />
                            </button>

                        </header>

                        <div className="professores-modal-body">

                            {erroEncerramento && (

                                <div
                                    className="professores-alerta erro"
                                    role="alert"
                                >

                                    <AlertCircle size={19} />

                                    <span>{erroEncerramento}</span>

                                </div>

                            )}

                            <p
                                className="periodos-confirmacao-texto"
                                id="encerramento-descricao"
                            >

                                Deseja realmente encerrar o período
                                de matrícula do semestre{" "}

                                <strong>
                                    {periodoSelecionado.semestre}
                                </strong>?

                            </p>

                            <div className="periodos-confirmacao-detalhes">

                                <strong>
                                    Consequências do encerramento
                                </strong>

                                <ul>

                                    <li>
                                        Novas matrículas serão bloqueadas.
                                    </li>

                                    <li>
                                        Cancelamentos não serão permitidos.
                                    </li>

                                    <li>
                                        Ofertas com menos de três alunos
                                        serão canceladas.
                                    </li>

                                    <li>
                                        Matrículas das ofertas canceladas
                                        serão indeferidas.
                                    </li>

                                    <li>
                                        As demais ofertas serão ativadas.
                                    </li>

                                    <li>
                                        O sistema processará as notificações
                                        de cobrança dos alunos com
                                        matrículas válidas.
                                    </li>

                                </ul>

                            </div>

                            <div className="periodos-aviso">

                                <AlertTriangle size={20} />

                                <div>

                                    <strong>
                                        Esta ação não pode ser desfeita.
                                    </strong>

                                    <p>
                                        Não existe uma operação de
                                        reabertura no sistema atual.
                                    </p>

                                </div>

                            </div>

                        </div>

                        <footer className="professores-modal-footer">

                            <button
                                type="button"
                                className="professores-secondary"
                                onClick={fecharEncerramento}
                                disabled={encerrando}
                                autoFocus
                            >
                                Voltar
                            </button>

                            <button
                                type="button"
                                className="periodos-danger"
                                onClick={confirmarEncerramento}
                                disabled={encerrando}
                            >

                                <Lock size={17} />

                                {encerrando
                                    ? "Encerrando..."
                                    : "Confirmar encerramento"}

                            </button>

                        </footer>

                    </section>

                </div>

            )}

        </main>
    );
}
