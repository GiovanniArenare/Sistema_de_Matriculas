
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    GraduationCap,
    LayoutDashboard,
    BookOpen,
    Library,
    ClipboardList,
    CalendarDays,
    CalendarCheck,
    Clock,
    LogOut,
    Menu,
    X,
    ChevronRight,
    RefreshCw,
    AlertCircle,
    Info
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

import {
    listarOfertasAluno,
    listarPeriodosAluno,
    listarMinhasMatriculas
} from "../../services/matriculaService";

import "../secretaria/SecretariaDashboard.css";
import "./AlunoDashboard.css";

const menu = [
    {
        nome: "Visão geral",
        icone: LayoutDashboard,
        rota: "/aluno",
        ativo: true
    },
    {
        nome: "Disciplinas ofertadas",
        icone: BookOpen, rota: "/aluno/ofertas"
    },
    {
        nome: "Minhas matrículas",
        icone: ClipboardList, rota: "/aluno/matriculas"
    },
    {
        nome: "Calendário acadêmico",
        icone: CalendarDays, rota: "/aluno/calendario"
    }
];

const atalhos = [
    {
        titulo: "Disciplinas ofertadas",
        descricao: "Consulte as disciplinas e vagas disponíveis",
        icone: BookOpen, rota: "/aluno/ofertas"
    },
    {
        titulo: "Minhas matrículas",
        descricao: "Acompanhe e gerencie suas solicitações",
        icone: ClipboardList, rota: "/aluno/matriculas"
    },
    {
        titulo: "Calendário acadêmico",
        descricao: "Consulte os períodos de matrícula",
        icone: CalendarDays, rota: "/aluno/calendario"
    }
];

function obterStatusPeriodo(periodo, agora) {

    if (!periodo) return "INDISPONIVEL";

    if (periodo.encerrado) return "ENCERRADO";

    if (agora < new Date(periodo.inicio)) {
        return "FUTURO";
    }

    if (agora > new Date(periodo.fim)) {
        return "EXPIRADO";
    }

    return "ABERTO";
}

const nomesStatus = {
    INDISPONIVEL: "Indisponível",
    ENCERRADO: "Encerrado",
    FUTURO: "Futuro",
    EXPIRADO: "Expirado",
    ABERTO: "Aberto"
};

function formatarData(data) {

    if (!data) return "—";

    const valor = new Date(data);

    if (Number.isNaN(valor.getTime())) {
        return "—";
    }

    return valor.toLocaleString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    });
}

export default function AlunoDashboard() {

    const navigate = useNavigate();

    const { usuario, logout } = useAuth();

    const [menuAberto, setMenuAberto] = useState(false);

    const [ofertas, setOfertas] = useState([]);
    const [periodos, setPeriodos] = useState([]);
    const [matriculas, setMatriculas] = useState([]);

    const [semestre, setSemestre] = useState("");
    const [agora, setAgora] = useState(new Date());

    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");

    async function carregarDados() {

        try {

            setCarregando(true);
            setErro("");

            const [
                dadosOfertas,
                dadosPeriodos,
                dadosMatriculas
            ] = await Promise.all([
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

            const momento = new Date();

            setAgora(momento);

            const periodosOrdenados = [...dadosPeriodos].sort(
                (a, b) =>
                    new Date(a.inicio) - new Date(b.inicio)
            );

            const periodoAberto = periodosOrdenados.find(
                periodo =>
                    obterStatusPeriodo(periodo, momento) === "ABERTO"
            );

            const proximoPeriodo = periodosOrdenados.find(
                periodo =>
                    obterStatusPeriodo(periodo, momento) === "FUTURO"
            );

            const ultimoPeriodo =
                periodosOrdenados[periodosOrdenados.length - 1];

            const semestrePadrao =
                periodoAberto?.semestre ||
                proximoPeriodo?.semestre ||
                ultimoPeriodo?.semestre ||
                dadosOfertas[0]?.semestre ||
                "";

            const semestresDisponiveis = new Set([
                ...dadosPeriodos.map(periodo => periodo.semestre),
                ...dadosOfertas.map(oferta => oferta.semestre)
            ]);

            setSemestre(anterior =>
                semestresDisponiveis.has(anterior)
                    ? anterior
                    : semestrePadrao
            );

        } catch (erro) {

            const dados = erro.response?.data;

            setErro(
                dados?.mensagem ||
                dados?.message ||
                dados?.erro ||
                "Não foi possível carregar os dados acadêmicos."
            );

        } finally {

            setCarregando(false);
        }
    }

    useEffect(() => {

        carregarDados();

        const timer = setInterval(() => {
            setAgora(new Date());
        }, 1000);

        return () => clearInterval(timer);

    }, []);

    function sair() {

        setMenuAberto(false);
        logout();
        navigate("/login");
    }

    function navegarPara(rota) {

        if (!rota) return;

        setMenuAberto(false);
        navigate(rota);
    }

    const semestres = [
        ...new Set([
            ...periodos.map(periodo => periodo.semestre),
            ...ofertas.map(oferta => oferta.semestre)
        ])
    ]
        .filter(Boolean)
        .sort((a, b) =>
            b.localeCompare(a, "pt-BR", {
                numeric: true
            })
        );

    const periodoSelecionado = periodos.find(
        periodo => periodo.semestre === semestre
    );

    const statusPeriodo = obterStatusPeriodo(
        periodoSelecionado,
        agora
    );

    const ofertasSemestre = ofertas.filter(
        oferta => oferta.semestre === semestre
    );

    const idsOfertas = new Set(
        ofertasSemestre.map(oferta => oferta.id)
    );

    const matriculasSemestre = matriculas.filter(
        matricula => idsOfertas.has(matricula.ofertaId)
    );

    const matriculasInscritas = matriculasSemestre.filter(
        matricula => matricula.status === "INSCRITA"
    );

    const totalPrimeiraOpcao = matriculasInscritas.filter(
        matricula => matricula.tipo === "PRIMEIRA_OPCAO"
    ).length;

    const totalAlternativas = matriculasInscritas.filter(
        matricula => matricula.tipo === "ALTERNATIVA"
    ).length;

    const indicadores = [
        {
            titulo: "Primeira opção",
            valor: `${totalPrimeiraOpcao}/4`,
            descricao: "Disciplinas de primeira opção",
            icone: BookOpen,
            cor: "azul"
        },
        {
            titulo: "Alternativas",
            valor: `${totalAlternativas}/2`,
            descricao: "Disciplinas alternativas",
            icone: Library,
            cor: "roxo"
        },
        {
            titulo: "Minhas matrículas",
            valor: matriculasInscritas.length,
            descricao: "Matrículas inscritas no semestre",
            icone: ClipboardList,
            cor: "verde"
        },
        {
            titulo: "Período de matrícula",
            valor: nomesStatus[statusPeriodo],
            descricao: semestre || "Nenhum semestre disponível",
            icone: CalendarCheck,
            cor: "laranja"
        }
    ];

    const hoje = agora.toLocaleDateString("pt-BR", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });

    return (

        <div
            className={`secretaria-layout aluno-layout ${
                menuAberto ? "menu-aberto" : ""
            }`}
            onKeyDown={evento => {
                if (evento.key === "Escape") {
                    setMenuAberto(false);
                }
            }}
        >

            {/* FUNDO DO MENU MOBILE */}

            {menuAberto && (

                <button
                    type="button"
                    className="secretaria-menu-overlay"
                    onClick={() => setMenuAberto(false)}
                    aria-label="Fechar menu lateral"
                />

            )}

            {/* MENU LATERAL */}

            <aside
                id="aluno-sidebar"
                className={`secretaria-sidebar ${
                    menuAberto ? "aberto" : ""
                }`}
            >

                <div className="secretaria-brand">

                    <div className="secretaria-brand-icon">
                        <GraduationCap size={27} />
                    </div>

                    <div>
                        <h2>Matrícula Fácil</h2>
                        <span>PORTAL DO ALUNO</span>
                    </div>

                    <button
                        type="button"
                        className="secretaria-sidebar-fechar"
                        onClick={() => setMenuAberto(false)}
                        aria-label="Fechar menu"
                    >
                        <X size={21} />
                    </button>

                </div>

                <div className="secretaria-menu-label">
                    MENU PRINCIPAL
                </div>

                <nav
                    className="secretaria-menu"
                    aria-label="Menu do aluno"
                >

                    {menu.map(item => {

                        const Icone = item.icone;

                        return (

                            <button
                                key={item.nome}
                                type="button"
                                className={`secretaria-menu-item ${
                                    item.ativo
                                        ? "ativo"
                                        : item.rota
                                            ? "disponivel"
                                            : "em-breve"
                                }`}
                                disabled={!item.rota}
                                aria-current={
                                    item.ativo ? "page" : undefined
                                }
                                onClick={() =>
                                    navegarPara(item.rota)
                                }
                            >

                                <Icone size={19} />

                                <span>{item.nome}</span>

                            </button>

                        );
                    })}

                </nav>

                <div className="secretaria-sidebar-bottom">

                    <button
                        type="button"
                        className="secretaria-menu-item sair"
                        onClick={sair}
                    >
                        <LogOut size={19} />
                        <span>Sair do sistema</span>
                    </button>

                </div>

            </aside>

            {/* CONTEÚDO PRINCIPAL */}

            <main className="secretaria-main">

                <header className="secretaria-topbar">

                    <div className="secretaria-topbar-title">

                        <button
                            type="button"
                            className="secretaria-mobile-menu"
                            aria-label="Abrir menu"
                            aria-expanded={menuAberto}
                            aria-controls="aluno-sidebar"
                            onClick={() =>
                                setMenuAberto(anterior => !anterior)
                            }
                        >
                            <Menu size={22} />
                        </button>

                        <div>
                            <span>ÁREA ACADÊMICA</span>
                            <h2>Portal do aluno</h2>
                        </div>

                    </div>

                    <div className="secretaria-topbar-actions">

                        <div className="secretaria-user">

                            <div className="secretaria-avatar">
                                A
                            </div>

                            <div className="secretaria-user-info">
                                <strong>Aluno</strong>
                                <span>{usuario?.email}</span>
                            </div>

                        </div>

                    </div>

                </header>

                <section className="secretaria-content">

                    {/* BOAS-VINDAS */}

                    <div className="secretaria-welcome">

                        <div>

                            <span className="secretaria-eyebrow">
                                VISÃO GERAL
                            </span>

                            <h1>Bem-vindo, estudante!</h1>

                            <p>
                                Organize suas matrículas e acompanhe
                                sua jornada acadêmica.
                            </p>

                        </div>

                        <div className="secretaria-date">
                            <Clock size={17} />
                            {hoje}
                        </div>

                    </div>

                    {/* SEMESTRE */}

                    <div className="aluno-semestre-bar">

                        <div className="aluno-semestre-info">

                            <div className="aluno-semestre-icon">
                                <CalendarDays size={23} />
                            </div>

                            <div>
                                <strong>Semestre acadêmico</strong>
                                <span>
                                    Selecione o semestre que deseja consultar.
                                </span>
                            </div>

                        </div>

                        <div className="aluno-semestre-acoes">

                            <select
                                value={semestre}
                                onChange={evento =>
                                    setSemestre(evento.target.value)
                                }
                                disabled={
                                    carregando ||
                                    Boolean(erro) ||
                                    semestres.length === 0
                                }
                                aria-label="Selecionar semestre"
                            >

                                {semestres.length === 0 && (
                                    <option value="">
                                        Nenhum semestre
                                    </option>
                                )}

                                {semestres.map(item => (

                                    <option
                                        key={item}
                                        value={item}
                                    >
                                        {item}
                                    </option>

                                ))}

                            </select>

                            <button
                                type="button"
                                className="aluno-refresh"
                                onClick={carregarDados}
                                disabled={carregando}
                                aria-label="Atualizar dados"
                                title="Atualizar dados"
                            >

                                <RefreshCw
                                    size={18}
                                    className={
                                        carregando ? "aluno-spin" : ""
                                    }
                                />

                            </button>

                        </div>

                    </div>

                    {erro && (

                        <div className="aluno-alerta" role="alert">

                            <AlertCircle size={20} />

                            <span>{erro}</span>

                        </div>

                    )}

                    {/* INDICADORES */}

                    <section className="secretaria-indicadores">

                        {indicadores.map(item => {

                            const Icone = item.icone;

                            return (

                                <article
                                    className="secretaria-indicador"
                                    key={item.titulo}
                                >

                                    <div className="indicador-topo">

                                        <div className={`indicador-icone ${item.cor}`}>
                                            <Icone size={22} />
                                        </div>

                                    </div>

                                    <span className="indicador-titulo">
                                        {item.titulo}
                                    </span>

                                    <strong className="indicador-valor">

                                        {carregando || erro
                                            ? "—"
                                            : item.valor}

                                    </strong>

                                    <span className="indicador-descricao">
                                        {item.descricao}
                                    </span>

                                </article>

                            );
                        })}

                    </section>

                    {/* PERÍODO E ACESSO RÁPIDO */}

                    <section className="secretaria-dashboard-grid aluno-dashboard-grid">

                        <article className="secretaria-panel">

                            <div className="secretaria-panel-header">

                                <div>
                                    <h3>Período de matrícula</h3>
                                    <p>Calendário do semestre selecionado</p>
                                </div>

                                <CalendarDays size={20} />

                            </div>

                            {carregando ? (

                                <div className="secretaria-empty">

                                    <RefreshCw
                                        size={28}
                                        className="aluno-spin"
                                    />

                                    <p>Carregando calendário...</p>

                                </div>

                            ) : erro ? (

                                <div className="secretaria-empty">

                                    <AlertCircle size={28} />

                                    <p>
                                        Não foi possível consultar o calendário.
                                    </p>

                                </div>

                            ) : periodoSelecionado ? (

                                <div className="aluno-periodo">

                                    <div className="aluno-periodo-topo">

                                        <div>

                                            <span>SEMESTRE ACADÊMICO</span>

                                            <h2>
                                                {periodoSelecionado.semestre}
                                            </h2>

                                        </div>

                                        <span className={`aluno-status ${statusPeriodo.toLowerCase()}`}>

                                            <span />

                                            {nomesStatus[statusPeriodo]}

                                        </span>

                                    </div>

                                    <div className="aluno-periodo-datas">

                                        <div>

                                            <CalendarCheck size={20} />

                                            <div>

                                                <span>Início das matrículas</span>

                                                <strong>
                                                    {formatarData(
                                                        periodoSelecionado.inicio
                                                    )}
                                                </strong>

                                            </div>

                                        </div>

                                        <div>

                                            <Clock size={20} />

                                            <div>

                                                <span>Término das matrículas</span>

                                                <strong>
                                                    {formatarData(
                                                        periodoSelecionado.fim
                                                    )}
                                                </strong>

                                            </div>

                                        </div>

                                    </div>

                                    <div className="aluno-periodo-aviso">

                                        <Info size={19} />

                                        <p>

                                            {statusPeriodo === "ABERTO"
                                                ? "O período está aberto. Você pode solicitar ou cancelar matrículas."
                                                : statusPeriodo === "FUTURO"
                                                    ? "Aguarde a data de início para realizar suas matrículas."
                                                    : statusPeriodo === "EXPIRADO"
                                                        ? "O prazo terminou. Aguarde o processamento do encerramento."
                                                        : "Este período foi encerrado. Novas solicitações não são permitidas."}

                                        </p>

                                    </div>

                                </div>

                            ) : (

                                <div className="secretaria-empty">

                                    <div className="secretaria-empty-icon">
                                        <CalendarDays size={28} />
                                    </div>

                                    <strong>
                                        Nenhum período disponível
                                    </strong>

                                    <p>
                                        Não há calendário cadastrado
                                        para este semestre.
                                    </p>

                                </div>

                            )}

                        </article>

                        {/* ACESSO RÁPIDO */}

                        <article className="secretaria-panel">

                            <div className="secretaria-panel-header">

                                <div>
                                    <h3>Acesso rápido</h3>
                                    <p>Principais serviços acadêmicos</p>
                                </div>

                                <LayoutDashboard size={20} />

                            </div>

                            <div className="secretaria-atalhos">

                                {atalhos.map(item => {

                                    const Icone = item.icone;

                                    return (

                                        <button
                                            type="button"
                                            className="secretaria-atalho"
                                            key={item.titulo}
                                            disabled={!item.rota}
                                            onClick={() =>
                                                navegarPara(item.rota)
                                            }
                                        >

                                            <div className="atalho-icone">
                                                <Icone size={21} />
                                            </div>

                                            <div className="atalho-info">
                                                <strong>{item.titulo}</strong>
                                                <span>{item.descricao}</span>
                                            </div>

                                            <ChevronRight size={19} />

                                        </button>

                                    );
                                })}

                            </div>

                        </article>

                    </section>

                    {/* REGRAS DE MATRÍCULA */}

                    <section className="aluno-regras">

                        <div className="aluno-regras-header">

                            <Info size={22} />

                            <div>

                                <h3>Regras de matrícula</h3>

                                <p>
                                    Conheça os limites e critérios acadêmicos.
                                </p>

                            </div>

                        </div>

                        <div className="aluno-regras-grid">

                            <article>

                                <BookOpen size={23} />

                                <div>

                                    <strong>4 disciplinas de primeira opção</strong>

                                    <p>
                                        Selecione até quatro disciplinas
                                        de primeira opção por semestre.
                                    </p>

                                </div>

                            </article>

                            <article>

                                <Library size={23} />

                                <div>

                                    <strong>2 disciplinas alternativas</strong>

                                    <p>
                                        Selecione até duas disciplinas
                                        alternativas por semestre.
                                    </p>

                                </div>

                            </article>

                            <article>

                                <CalendarCheck size={23} />

                                <div>

                                    <strong>Prazo de matrícula</strong>

                                    <p>
                                        Solicitações e cancelamentos
                                        somente durante o período aberto.
                                    </p>

                                </div>

                            </article>

                        </div>

                    </section>

                    <footer className="secretaria-footer">

                        Matrícula Fácil © {agora.getFullYear()}

                        <span>Sistema de Gestão Acadêmica</span>

                    </footer>

                </section>

            </main>

        </div>
    );
}

