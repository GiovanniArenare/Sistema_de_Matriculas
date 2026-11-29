
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    GraduationCap,
    LayoutDashboard,
    BookOpen,
    Users,
    CalendarDays,
    CheckCircle,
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
    listarMinhasOfertas
} from "../../services/professorPortalService";

import "../secretaria/SecretariaDashboard.css";
import "./ProfessorDashboard.css";

const menu = [
    {
        nome: "Visão geral",
        icone: LayoutDashboard,
        rota: "/professor",
        ativo: true
    },
    {
        nome: "Minhas disciplinas",
        icone: BookOpen,
        rota: "/professor/disciplinas"
    }
];

const nomesStatus = {
    ABERTA: "Aberta",
    ATIVA: "Ativa",
    LOTADA: "Lotada",
    CANCELADA: "Cancelada",
    ENCERRADA: "Encerrada"
};

export default function ProfessorDashboard() {

    const navigate = useNavigate();

    const { usuario, logout } = useAuth();

    const [menuAberto, setMenuAberto] = useState(false);

    const [ofertas, setOfertas] = useState([]);
    const [semestre, setSemestre] = useState("");

    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");

    async function carregarDados() {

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

            setSemestre(anterior =>
                semestresDisponiveis.includes(anterior)
                    ? anterior
                    : semestresDisponiveis[0] || ""
            );

        } catch (erro) {

            const dados = erro.response?.data;

            setErro(
                dados?.mensagem ||
                dados?.message ||
                dados?.erro ||
                "Não foi possível carregar as informações do professor."
            );

        } finally {

            setCarregando(false);
        }
    }

    useEffect(() => {
        carregarDados();
    }, []);

    function sair() {

        setMenuAberto(false);

        logout();

        navigate("/login");
    }

    function navegarPara(rota) {

        setMenuAberto(false);

        navigate(rota);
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
        oferta => oferta.semestre === semestre
    );

    const disciplinas = new Set(
        ofertasSemestre.map(oferta => oferta.disciplinaId)
    ).size;

    const turmasAtivas = ofertasSemestre.filter(
        oferta => oferta.status === "ATIVA"
    ).length;

    const totalMatriculas = ofertasSemestre
        .filter(oferta => oferta.status !== "CANCELADA")
        .reduce(
            (total, oferta) =>
                total + (oferta.quantidadeMatriculados || 0),
            0
        );

    const nomeProfessor = ofertas.find(
        oferta => oferta.nomeProfessor
    )?.nomeProfessor || usuario?.nome;

    const indicadores = [
        {
            titulo: "Minhas disciplinas",
            valor: disciplinas,
            descricao: "Disciplinas atribuídas no semestre",
            icone: BookOpen,
            cor: "azul"
        },
        {
            titulo: "Matrículas",
            valor: totalMatriculas,
            descricao: "Total de inscrições nas turmas",
            icone: Users,
            cor: "roxo"
        },
        {
            titulo: "Turmas ativas",
            valor: turmasAtivas,
            descricao: "Turmas confirmadas",
            icone: CheckCircle,
            cor: "verde"
        },
        {
            titulo: "Ofertas",
            valor: ofertasSemestre.length,
            descricao: "Ofertas do semestre selecionado",
            icone: CalendarDays,
            cor: "laranja"
        }
    ];

    const hoje = new Date().toLocaleDateString("pt-BR", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });

    return (

        <div
            className={`secretaria-layout professor-layout ${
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
                id="professor-sidebar"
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
                        <span>PORTAL DO PROFESSOR</span>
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
                    aria-label="Menu do professor"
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
                                        : "disponivel"
                                }`}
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
                            aria-controls="professor-sidebar"
                            onClick={() =>
                                setMenuAberto(anterior => !anterior)
                            }
                        >
                            <Menu size={22} />
                        </button>

                        <div>
                            <span>ÁREA ACADÊMICA</span>
                            <h2>Portal do professor</h2>
                        </div>

                    </div>

                    <div className="secretaria-topbar-actions">

                        <div className="secretaria-user">

                            <div className="secretaria-avatar">

                                {nomeProfessor
                                    ?.charAt(0)
                                    .toUpperCase() || "P"}

                            </div>

                            <div className="secretaria-user-info">

                                <strong>
                                    {nomeProfessor || "Professor"}
                                </strong>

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

                            <h1>Bem-vindo, professor!</h1>

                            <p>
                                Acompanhe suas disciplinas, turmas
                                e alunos matriculados.
                            </p>

                        </div>

                        <div className="secretaria-date">
                            <Clock size={17} />
                            {hoje}
                        </div>

                    </div>

                    {/* SELEÇÃO DE SEMESTRE */}

                    <div className="pd-semestre-bar">

                        <div className="pd-semestre-info">

                            <div className="pd-semestre-icon">
                                <CalendarDays size={23} />
                            </div>

                            <div>

                                <strong>Semestre acadêmico</strong>

                                <span>
                                    Selecione o semestre que deseja consultar.
                                </span>

                            </div>

                        </div>

                        <div className="pd-semestre-acoes">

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
                                className="pd-refresh"
                                onClick={carregarDados}
                                disabled={carregando}
                                aria-label="Atualizar dados"
                                title="Atualizar dados"
                            >

                                <RefreshCw
                                    size={18}
                                    className={
                                        carregando ? "pd-spin" : ""
                                    }
                                />

                            </button>

                        </div>

                    </div>

                    {erro && (

                        <div className="pd-alerta" role="alert">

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

                    {/* DISCIPLINAS E ACESSO RÁPIDO */}

                    <section className="secretaria-dashboard-grid pd-dashboard-grid">

                        <article className="secretaria-panel">

                            <div className="secretaria-panel-header">

                                <div>

                                    <h3>Minhas disciplinas</h3>

                                    <p>
                                        Ofertas do semestre selecionado
                                    </p>

                                </div>

                                <BookOpen size={20} />

                            </div>

                            {carregando ? (

                                <div className="secretaria-empty">

                                    <RefreshCw
                                        size={28}
                                        className="pd-spin"
                                    />

                                    <p>Carregando disciplinas...</p>

                                </div>

                            ) : erro ? (

                                <div className="secretaria-empty">

                                    <AlertCircle size={28} />

                                    <p>
                                        Não foi possível consultar as disciplinas.
                                    </p>

                                </div>

                            ) : ofertasSemestre.length === 0 ? (

                                <div className="secretaria-empty">

                                    <div className="secretaria-empty-icon">
                                        <BookOpen size={28} />
                                    </div>

                                    <strong>
                                        Nenhuma disciplina atribuída
                                    </strong>

                                    <p>
                                        As disciplinas serão exibidas quando
                                        a Secretaria cadastrar suas ofertas.
                                    </p>

                                </div>

                            ) : (

                                <div className="pd-ofertas">

                                    {ofertasSemestre
                                        .slice(0, 5)
                                        .map(oferta => (

                                            <button
                                                type="button"
                                                className="pd-oferta"
                                                key={oferta.id}
                                                onClick={() =>
                                                    navigate(
                                                        "/professor/disciplinas",
                                                        {
                                                            state: {
                                                                ofertaId: oferta.id,
                                                                semestre: oferta.semestre
                                                            }
                                                        }
                                                    )
                                                }
                                            >

                                                <div className="pd-oferta-icon">
                                                    <BookOpen size={21} />
                                                </div>

                                                <div className="pd-oferta-info">

                                                    <strong>
                                                        {oferta.nomeDisciplina}
                                                    </strong>

                                                    <span>
                                                        {oferta.codigoDisciplina}
                                                        {" • "}
                                                        {oferta.creditos} créditos
                                                    </span>

                                                    <small>

                                                        <Users size={13} />

                                                        {oferta.quantidadeMatriculados || 0}
                                                        {" / "}
                                                        {oferta.capacidadeMaxima}
                                                        {" vagas ocupadas"}

                                                    </small>

                                                </div>

                                                <div className="pd-oferta-final">

                                                    <span
                                                        className={`pd-status ${
                                                            oferta.status?.toLowerCase() || ""
                                                        }`}
                                                    >
                                                        {nomesStatus[oferta.status] ||
                                                            oferta.status}
                                                    </span>

                                                    <ChevronRight size={18} />

                                                </div>

                                            </button>

                                        ))}

                                    <button
                                        type="button"
                                        className="pd-ver-todas"
                                        onClick={() =>
                                            navigate(
                                                "/professor/disciplinas",
                                                {
                                                    state: { semestre }
                                                }
                                            )
                                        }
                                    >

                                        Ver todas as disciplinas

                                        <ChevronRight size={17} />

                                    </button>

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

                                <button
                                    type="button"
                                    className="secretaria-atalho"
                                    onClick={() =>
                                        navigate(
                                            "/professor/disciplinas",
                                            {
                                                state: { semestre }
                                            }
                                        )
                                    }
                                >

                                    <div className="atalho-icone">
                                        <BookOpen size={21} />
                                    </div>

                                    <div className="atalho-info">

                                        <strong>Minhas disciplinas</strong>

                                        <span>
                                            Consulte suas disciplinas e turmas
                                        </span>

                                    </div>

                                    <ChevronRight size={19} />

                                </button>

                                <button
                                    type="button"
                                    className="secretaria-atalho"
                                    onClick={() =>
                                        navigate(
                                            "/professor/disciplinas",
                                            {
                                                state: { semestre }
                                            }
                                        )
                                    }
                                >

                                    <div className="atalho-icone">
                                        <Users size={21} />
                                    </div>

                                    <div className="atalho-info">

                                        <strong>Alunos matriculados</strong>

                                        <span>
                                            Selecione uma turma para consultar
                                            seus alunos
                                        </span>

                                    </div>

                                    <ChevronRight size={19} />

                                </button>

                            </div>

                            <div className="pd-orientacao">

                                <Info size={20} />

                                <div>

                                    <strong>Área exclusiva do professor</strong>

                                    <p>
                                        Você pode consultar somente as
                                        disciplinas e turmas atribuídas
                                        ao seu perfil pela Secretaria.
                                    </p>

                                </div>

                            </div>

                        </article>

                    </section>

                    {/* INFORMAÇÕES ACADÊMICAS */}

                    <section className="pd-regras">

                        <div className="pd-regras-header">

                            <Info size={22} />

                            <div>

                                <h3>Informações acadêmicas</h3>

                                <p>
                                    Conheça as regras de funcionamento das turmas.
                                </p>

                            </div>

                        </div>

                        <div className="pd-regras-grid">

                            <article>

                                <Users size={23} />

                                <div>

                                    <strong>Capacidade máxima</strong>

                                    <p>
                                        Cada oferta permite até 60 alunos
                                        matriculados.
                                    </p>

                                </div>

                            </article>

                            <article>

                                <CheckCircle size={23} />

                                <div>

                                    <strong>Confirmação de turmas</strong>

                                    <p>
                                        São necessários pelo menos três alunos
                                        para ativar uma turma ao final do
                                        período de matrícula.
                                    </p>

                                </div>

                            </article>

                            <article>

                                <CalendarDays size={23} />

                                <div>

                                    <strong>Período de matrícula</strong>

                                    <p>
                                        As turmas são consolidadas após
                                        o encerramento das matrículas.
                                    </p>

                                </div>

                            </article>

                        </div>

                    </section>

                    <footer className="secretaria-footer">

                        Matrícula Fácil © {new Date().getFullYear()}

                        <span>Sistema de Gestão Acadêmica</span>

                    </footer>

                </section>

            </main>

        </div>

    );
}
