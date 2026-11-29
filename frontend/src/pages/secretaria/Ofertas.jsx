
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    ArrowLeft,
    Plus,
    Search,
    RefreshCw,
    BookOpen,
    Users,
    ClipboardList,
    CalendarDays,
    GraduationCap,
    AlertCircle,
    CheckCircle2,
    X,
    Info,
    Layers
} from "lucide-react";

import {
    listarOfertas,
    cadastrarOferta
} from "../../services/ofertaService";

import {
    listarDisciplinas
} from "../../services/disciplinaService";

import {
    listarProfessores
} from "../../services/professorService";

import "./Professores.css";
import "./Ofertas.css";

const formularioInicial = {
    disciplinaId: "",
    professorId: "",
    semestre: ""
};

const statusDisponiveis = [
    "ABERTA",
    "ATIVA",
    "LOTADA",
    "CANCELADA",
    "ENCERRADA"
];

const nomesStatus = {
    ABERTA: "Aberta",
    ATIVA: "Ativa",
    LOTADA: "Lotada",
    CANCELADA: "Cancelada",
    ENCERRADA: "Encerrada"
};

function obterMensagemErro(erro) {
    const dados = erro.response?.data;

    return dados?.mensagem ||
        dados?.message ||
        dados?.erro ||
        "Não foi possível realizar a operação.";
}

export default function Ofertas() {

    const navigate = useNavigate();

    const [ofertas, setOfertas] = useState([]);
    const [disciplinas, setDisciplinas] = useState([]);
    const [professores, setProfessores] = useState([]);

    const [busca, setBusca] = useState("");
    const [filtroSemestre, setFiltroSemestre] = useState("");
    const [filtroStatus, setFiltroStatus] = useState("");

    const [carregando, setCarregando] = useState(true);
    const [salvando, setSalvando] = useState(false);

    const [erro, setErro] = useState("");
    const [sucesso, setSucesso] = useState("");
    const [erroFormulario, setErroFormulario] = useState("");

    const [modalAberto, setModalAberto] = useState(false);

    const [formulario, setFormulario] = useState(
        formularioInicial
    );

    async function carregarDados() {

        try {
            setCarregando(true);
            setErro("");

            const [
                dadosOfertas,
                dadosDisciplinas,
                dadosProfessores
            ] = await Promise.all([
                listarOfertas(),
                listarDisciplinas(),
                listarProfessores()
            ]);

            if (
                !Array.isArray(dadosOfertas) ||
                !Array.isArray(dadosDisciplinas) ||
                !Array.isArray(dadosProfessores)
            ) {
                throw new Error("Resposta inválida da API.");
            }

            setOfertas(dadosOfertas);
            setDisciplinas(dadosDisciplinas);
            setProfessores(dadosProfessores);

        } catch (erro) {

            setErro(obterMensagemErro(erro));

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
        }, 4000);

        return () => clearTimeout(timer);

    }, [sucesso]);

    function obterDisciplina(id) {

        return disciplinas.find(
            disciplina => disciplina.id === id
        );
    }

    function obterProfessor(id) {

        return professores.find(
            professor => professor.id === id
        );
    }

    function abrirCadastro() {

        setFormulario({ ...formularioInicial });
        setErroFormulario("");
        setModalAberto(true);
    }

    function fecharModal() {

        if (salvando) return;

        setModalAberto(false);
        setFormulario({ ...formularioInicial });
        setErroFormulario("");
    }

    function alterarCampo(evento) {

        const { name, value } = evento.target;

        setFormulario(anterior => ({
            ...anterior,
            [name]: value
        }));
    }

    async function salvarOferta(evento) {

        evento.preventDefault();

        setErroFormulario("");

        const dados = {
            disciplinaId: formulario.disciplinaId,
            professorId: formulario.professorId,
            semestre: formulario.semestre.trim()
        };

        if (
            !dados.disciplinaId ||
            !dados.professorId ||
            !dados.semestre
        ) {

            setErroFormulario(
                "Preencha todos os campos obrigatórios."
            );

            return;
        }

        try {

            setSalvando(true);

            await cadastrarOferta(dados);

            setSucesso(
                "Oferta cadastrada com sucesso!"
            );

            setModalAberto(false);

            setFormulario({
                ...formularioInicial
            });

            await carregarDados();

        } catch (erro) {

            setErroFormulario(
                obterMensagemErro(erro)
            );

        } finally {

            setSalvando(false);
        }
    }

    const semestres = [
        ...new Set(
            ofertas
                .map(oferta => oferta.semestre)
                .filter(Boolean)
        )
    ].sort().reverse();

    const ofertasAbertas = ofertas.filter(
        oferta => oferta.status === "ABERTA"
    ).length;

    const ofertasAtivas = ofertas.filter(
        oferta => oferta.status === "ATIVA"
    ).length;

    const totalMatriculas = ofertas.reduce(
        (total, oferta) =>
            total + (oferta.quantidadeMatriculados || 0),
        0
    );

    const ofertasFiltradas = ofertas.filter(oferta => {

        const disciplina = obterDisciplina(
            oferta.disciplinaId
        );

        const professor = obterProfessor(
            oferta.professorId
        );

        const termo = busca.trim().toLowerCase();

        const correspondeBusca = [
            disciplina?.nome,
            disciplina?.codigo,
            professor?.nome,
            oferta.semestre
        ].some(valor =>
            String(valor || "")
                .toLowerCase()
                .includes(termo)
        );

        const correspondeSemestre =
            !filtroSemestre ||
            oferta.semestre === filtroSemestre;

        const correspondeStatus =
            !filtroStatus ||
            oferta.status === filtroStatus;

        return correspondeBusca &&
            correspondeSemestre &&
            correspondeStatus;
    });

    function limparFiltros() {

        setBusca("");
        setFiltroSemestre("");
        setFiltroStatus("");
    }

    return (

        <main className="professores-page ofertas-page">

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

                        <h1>Gerenciamento de ofertas</h1>

                        <p>
                            Organize as disciplinas oferecidas
                            em cada semestre acadêmico.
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
                    Nova oferta
                </button>

            </header>

            {/* INDICADORES */}

            <section className="professores-indicadores ofertas-indicadores">

                <article className="professores-indicador">

                    <div className="professores-indicador-icon azul">
                        <ClipboardList size={24} />
                    </div>

                    <div>

                        <span>Total de ofertas</span>

                        <strong>
                            {carregando || erro
                                ? "—"
                                : ofertas.length}
                        </strong>

                    </div>

                </article>

                <article className="professores-indicador">

                    <div className="professores-indicador-icon verde">
                        <BookOpen size={24} />
                    </div>

                    <div>

                        <span>Ofertas abertas</span>

                        <strong>
                            {carregando || erro
                                ? "—"
                                : ofertasAbertas}
                        </strong>

                    </div>

                </article>

                <article className="professores-indicador">

                    <div className="professores-indicador-icon roxo">
                        <Layers size={24} />
                    </div>

                    <div>

                        <span>Ofertas ativas</span>

                        <strong>
                            {carregando || erro
                                ? "—"
                                : ofertasAtivas}
                        </strong>

                    </div>

                </article>

                <article className="professores-indicador">

                    <div className="professores-indicador-icon laranja">
                        <Users size={24} />
                    </div>

                    <div>

                        <span>Matrículas nas ofertas</span>

                        <strong>
                            {carregando || erro
                                ? "—"
                                : totalMatriculas}
                        </strong>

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

            {/* PAINEL */}

            <section className="professores-panel">

                <div className="professores-panel-header">

                    <div>

                        <h2>Ofertas cadastradas</h2>

                        <p>
                            Consulte as disciplinas, professores
                            e vagas de cada oferta.
                        </p>

                    </div>

                    <button
                        type="button"
                        className="professores-refresh"
                        onClick={carregarDados}
                        disabled={carregando}
                        title="Atualizar ofertas"
                        aria-label="Atualizar ofertas"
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

                <div className="ofertas-filtros">

                    <div className="professores-busca">

                        <Search size={18} />

                        <input
                            type="search"
                            placeholder="Buscar disciplina ou professor..."
                            aria-label="Buscar ofertas"
                            value={busca}
                            onChange={evento =>
                                setBusca(evento.target.value)
                            }
                        />

                    </div>

                    <select
                        className="ofertas-select"
                        aria-label="Filtrar por semestre"
                        value={filtroSemestre}
                        onChange={evento =>
                            setFiltroSemestre(evento.target.value)
                        }
                    >

                        <option value="">
                            Todos os semestres
                        </option>

                        {semestres.map(semestre => (

                            <option
                                key={semestre}
                                value={semestre}
                            >
                                {semestre}
                            </option>

                        ))}

                    </select>

                    <select
                        className="ofertas-select"
                        aria-label="Filtrar por status"
                        value={filtroStatus}
                        onChange={evento =>
                            setFiltroStatus(evento.target.value)
                        }
                    >

                        <option value="">
                            Todos os status
                        </option>

                        {statusDisponiveis.map(status => (

                            <option
                                key={status}
                                value={status}
                            >
                                {nomesStatus[status]}
                            </option>

                        ))}

                    </select>

                    {(busca || filtroSemestre || filtroStatus) && (

                        <button
                            type="button"
                            className="professores-secondary"
                            onClick={limparFiltros}
                        >
                            Limpar filtros
                        </button>

                    )}

                </div>

                {/* LISTAGEM */}

                {carregando ? (

                    <div className="professores-empty">

                        <RefreshCw
                            size={30}
                            className="professores-spin"
                        />

                        <strong>Carregando ofertas...</strong>

                    </div>

                ) : erro ? (

                    <div className="professores-empty">

                        <AlertCircle size={30} />

                        <strong>
                            Não foi possível carregar as ofertas
                        </strong>

                        <p>
                            Utilize o botão de atualizar
                            para tentar novamente.
                        </p>

                    </div>

                ) : ofertasFiltradas.length === 0 ? (

                    <div className="professores-empty">

                        <div className="professores-empty-icon">
                            <ClipboardList size={32} />
                        </div>

                        <strong>Nenhuma oferta encontrada</strong>

                        <p>

                            {busca || filtroSemestre || filtroStatus
                                ? "Tente alterar os filtros."
                                : "Cadastre a primeira oferta de disciplina."}

                        </p>

                    </div>

                ) : (

                    <div className="professores-table-wrapper">

                        <table className="professores-table ofertas-table">

                            <thead>

                                <tr>
                                    <th>Disciplina</th>
                                    <th>Professor</th>
                                    <th>Semestre</th>
                                    <th>Ocupação</th>
                                    <th>Vagas restantes</th>
                                    <th>Status</th>
                                </tr>

                            </thead>

                            <tbody>

                                {ofertasFiltradas.map(oferta => {

                                    const disciplina =
                                        obterDisciplina(
                                            oferta.disciplinaId
                                        );

                                    const professor =
                                        obterProfessor(
                                            oferta.professorId
                                        );

                                    const capacidade =
                                        oferta.capacidadeMaxima || 0;

                                    const matriculados =
                                        oferta.quantidadeMatriculados || 0;

                                    const vagasRestantes = Math.max(
                                        0,
                                        capacidade - matriculados
                                    );

                                    const ocupacao = capacidade > 0
                                        ? Math.min(
                                            100,
                                            (matriculados / capacidade) * 100
                                        )
                                        : 0;

                                    return (

                                        <tr key={oferta.id}>

                                            <td>

                                                <div className="professores-identidade">

                                                    <div className="professores-avatar">
                                                        <BookOpen size={21} />
                                                    </div>

                                                    <div>

                                                        <strong>

                                                            {disciplina?.nome ||
                                                                "Disciplina não encontrada"}

                                                        </strong>

                                                        <span>

                                                            {disciplina?.codigo || "—"}

                                                            {disciplina?.creditos != null &&
                                                                ` • ${disciplina.creditos} créditos`}

                                                        </span>

                                                    </div>

                                                </div>

                                            </td>

                                            <td>

                                                <div className="ofertas-professor">

                                                    <GraduationCap size={17} />

                                                    <span>

                                                        {professor?.nome ||
                                                            "Professor não encontrado"}

                                                    </span>

                                                </div>

                                            </td>

                                            <td>

                                                <span className="professores-registro">

                                                    {oferta.semestre}

                                                </span>

                                            </td>

                                            <td>

                                                <div className="ofertas-ocupacao">

                                                    <div className="ofertas-ocupacao-texto">

                                                        <strong>
                                                            {matriculados}/{capacidade}
                                                        </strong>

                                                        <span>
                                                            {Math.round(ocupacao)}%
                                                        </span>

                                                    </div>

                                                    <div
                                                        className="ofertas-progress"
                                                        role="progressbar"
                                                        aria-label="Ocupação da oferta"
                                                        aria-valuemin={0}
                                                        aria-valuemax={100}
                                                        aria-valuenow={Math.round(ocupacao)}
                                                    >

                                                        <div
                                                            className={
                                                                ocupacao >= 100
                                                                    ? "lotada"
                                                                    : ""
                                                            }
                                                            style={{
                                                                width: `${ocupacao}%`
                                                            }}
                                                        />

                                                    </div>

                                                </div>

                                            </td>

                                            <td>

                                                <span className={
                                                    `ofertas-vagas ${
                                                        vagasRestantes === 0
                                                            ? "sem-vagas"
                                                            : ""
                                                    }`
                                                }>

                                                    {vagasRestantes}

                                                </span>

                                            </td>

                                            <td>

                                                <span className={
                                                    `ofertas-status ${
                                                        String(
                                                            oferta.status || ""
                                                        ).toLowerCase()
                                                    }`
                                                }>

                                                    <span className="ofertas-status-ponto" />

                                                    {nomesStatus[oferta.status] ||
                                                        oferta.status ||
                                                        "Desconhecido"}

                                                </span>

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

                        Exibindo {ofertasFiltradas.length} de{" "}
                        {ofertas.length} ofertas

                    </footer>

                )}

            </section>

            {/* REGRAS ACADÊMICAS */}

            <section className="ofertas-regras">

                <div className="ofertas-regras-header">

                    <Info size={21} />

                    <div>

                        <h3>Regras das ofertas</h3>

                        <p>
                            Critérios aplicados pelo sistema
                            de matrículas.
                        </p>

                    </div>

                </div>

                <div className="ofertas-regras-grid">

                    <article>

                        <Users size={22} />

                        <div>

                            <strong>Máximo de 60 alunos</strong>

                            <p>
                                Cada oferta possui capacidade
                                máxima de 60 matrículas.
                            </p>

                        </div>

                    </article>

                    <article>

                        <CheckCircle2 size={22} />

                        <div>

                            <strong>Mínimo de 3 alunos</strong>

                            <p>
                                A oferta precisa de pelo menos
                                três matrículas para ser ativada
                                ao final do período.
                            </p>

                        </div>

                    </article>

                    <article>

                        <CalendarDays size={22} />

                        <div>

                            <strong>Período de matrícula</strong>

                            <p>
                                As solicitações dependem de um
                                período de matrícula aberto
                                para o semestre.
                            </p>

                        </div>

                    </article>

                </div>

            </section>

            {/* MODAL DE CADASTRO */}

            {modalAberto && (

                <div
                    className="professores-overlay"
                    onClick={fecharModal}
                >

                    <section
                        className="professores-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="ofertas-modal-titulo"
                        onClick={evento => evento.stopPropagation()}
                    >

                        <header className="professores-modal-header">

                            <div className="professores-modal-heading">

                                <div className="professores-modal-icon">
                                    <ClipboardList size={23} />
                                </div>

                                <div>

                                    <h2 id="ofertas-modal-titulo">
                                        Nova oferta
                                    </h2>

                                    <p>
                                        Vincule uma disciplina a um
                                        professor e semestre.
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

                        <form onSubmit={salvarOferta}>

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

                                {(disciplinas.length === 0 ||
                                    professores.length === 0) && (

                                    <div
                                        className="professores-alerta erro"
                                        role="alert"
                                    >

                                        <AlertCircle size={19} />

                                        <span>
                                            É necessário cadastrar pelo menos
                                            uma disciplina e um professor
                                            antes de criar uma oferta.
                                        </span>

                                    </div>

                                )}

                                {/* DISCIPLINA */}

                                <div className="professores-campo">

                                    <label htmlFor="oferta-disciplina">
                                        Disciplina *
                                    </label>

                                    <div className="ofertas-select-wrapper">

                                        <BookOpen size={18} />

                                        <select
                                            id="oferta-disciplina"
                                            name="disciplinaId"
                                            value={formulario.disciplinaId}
                                            onChange={alterarCampo}
                                            disabled={salvando}
                                            required
                                            autoFocus
                                        >

                                            <option value="">
                                                Selecione uma disciplina
                                            </option>

                                            {disciplinas.map(disciplina => (

                                                <option
                                                    key={disciplina.id}
                                                    value={disciplina.id}
                                                >

                                                    {disciplina.codigo} - {disciplina.nome}

                                                </option>

                                            ))}

                                        </select>

                                    </div>

                                </div>

                                {/* PROFESSOR */}

                                <div className="professores-campo">

                                    <label htmlFor="oferta-professor">
                                        Professor responsável *
                                    </label>

                                    <div className="ofertas-select-wrapper">

                                        <GraduationCap size={18} />

                                        <select
                                            id="oferta-professor"
                                            name="professorId"
                                            value={formulario.professorId}
                                            onChange={alterarCampo}
                                            disabled={salvando}
                                            required
                                        >

                                            <option value="">
                                                Selecione um professor
                                            </option>

                                            {professores.map(professor => (

                                                <option
                                                    key={professor.id}
                                                    value={professor.id}
                                                >

                                                    {professor.nome}
                                                    {professor.registro
                                                        ? ` - ${professor.registro}`
                                                        : ""}

                                                </option>

                                            ))}

                                        </select>

                                    </div>

                                </div>

                                {/* SEMESTRE */}

                                <div className="professores-campo">

                                    <label htmlFor="oferta-semestre">
                                        Semestre acadêmico *
                                    </label>

                                    <div className="professores-input">

                                        <CalendarDays size={18} />

                                        <input
                                            id="oferta-semestre"
                                            name="semestre"
                                            placeholder="Ex.: 2027/1"
                                            value={formulario.semestre}
                                            onChange={alterarCampo}
                                            disabled={salvando}
                                            required
                                        />

                                    </div>

                                    <small>
                                        Utilize o mesmo semestre
                                        definido no período de matrícula.
                                    </small>

                                </div>

                                {/* CAPACIDADE */}

                                <div className="professores-campo">

                                    <label>Capacidade máxima</label>

                                    <div className="professores-input ofertas-readonly">

                                        <Users size={18} />

                                        <input
                                            value="60 alunos"
                                            aria-label="Capacidade máxima"
                                            readOnly
                                        />

                                    </div>

                                    <small>
                                        Capacidade definida automaticamente
                                        pelo sistema.
                                    </small>

                                </div>

                                <div className="professores-info">

                                    <Info size={20} />

                                    <div>

                                        <strong>Status inicial: Aberta</strong>

                                        <p>
                                            A oferta será cadastrada com
                                            zero matrículas. Os alunos
                                            poderão solicitar vagas durante
                                            o período de matrícula do semestre.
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
                                    disabled={
                                        salvando ||
                                        disciplinas.length === 0 ||
                                        professores.length === 0
                                    }
                                >

                                    {salvando
                                        ? "Salvando..."
                                        : "Cadastrar oferta"}

                                </button>

                            </footer>

                        </form>

                    </section>

                </div>

            )}

        </main>
    );
}
