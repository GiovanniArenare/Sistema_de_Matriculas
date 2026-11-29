
import { useState } from "react";

import {
    GraduationCap,
    LayoutDashboard,
    BookOpen,
    Library,
    Users,
    UserRound,
    CalendarDays,
    ClipboardList,
    Bell,
    LogOut,
    Menu,
    Search,
    ChevronRight,
    Clock,
    X
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";

import "./SecretariaDashboard.css";

const indicadores = [
    {
        titulo: "Cursos cadastrados",
        valor: "—",
        descricao: "Total de cursos",
        icone: GraduationCap,
        cor: "azul"
    },
    {
        titulo: "Disciplinas",
        valor: "—",
        descricao: "Disciplinas registradas",
        icone: BookOpen,
        cor: "verde"
    },
    {
        titulo: "Matrículas",
        valor: "—",
        descricao: "Solicitações realizadas",
        icone: ClipboardList,
        cor: "roxo"
    },
    {
        titulo: "Professores",
        valor: "—",
        descricao: "Docentes cadastrados",
        icone: Users,
        cor: "laranja"
    }
];

const menu = [
    {
        nome: "Visão geral",
        icone: LayoutDashboard,
        ativo: true,
        rota: "/secretaria"
    },
    {
        nome: "Cursos",
        icone: GraduationCap,
        rota: "/secretaria/cursos"
    },
    {
        nome: "Disciplinas",
        icone: BookOpen,
        rota: "/secretaria/disciplinas"
    },
    {
        nome: "Currículos",
        icone: Library,
        rota: "/secretaria/curriculos"
    },
    {
        nome: "Professores",
        icone: Users,
        rota: "/secretaria/professores"
    },
    {
        nome: "Alunos",
        icone: UserRound,
        rota: "/secretaria/alunos"
    },
    {
        nome: "Ofertas",
        icone: ClipboardList,
        rota: "/secretaria/ofertas"
    },
    {
        nome: "Períodos de matrícula",
        icone: CalendarDays,
        rota: "/secretaria/periodos"
    }
];

const atalhos = [
    {
        titulo: "Gerenciar cursos",
        descricao: "Cadastro e organização dos cursos",
        icone: GraduationCap,
        rota: "/secretaria/cursos"
    },
    {
        titulo: "Gerenciar disciplinas",
        descricao: "Cadastro de disciplinas acadêmicas",
        icone: BookOpen,
        rota: "/secretaria/disciplinas"
    },
    {
        titulo: "Organizar currículos",
        descricao: "Disciplinas por curso e semestre",
        icone: Library,
        rota: "/secretaria/curriculos"
    },
    {
        titulo: "Gerenciar professores",
        descricao: "Cadastro e gerenciamento dos docentes",
        icone: Users,
        rota: "/secretaria/professores"
    },
    {
        titulo: "Gerenciar alunos",
        descricao: "Cadastro e gerenciamento dos estudantes",
        icone: UserRound,
        rota: "/secretaria/alunos"
    },
    {
        titulo: "Ofertas de disciplinas",
        descricao: "Professores e vagas disponíveis",
        icone: ClipboardList,
        rota: "/secretaria/ofertas"
    },
    {
        titulo: "Períodos de matrícula",
        descricao: "Calendário e encerramento das matrículas",
        icone: CalendarDays,
        rota: "/secretaria/periodos"
    }
];

export default function SecretariaDashboard() {

    const { usuario, logout } = useAuth();
    const navigate = useNavigate();

    const [menuAberto, setMenuAberto] = useState(false);

    function sair() {
        setMenuAberto(false);
        logout();
        navigate("/login");
    }

    function navegarPara(rota) {
        if (rota) {
            setMenuAberto(false);
            navigate(rota);
        }
    }

    const hoje = new Date().toLocaleDateString("pt-BR", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });

    return (
        <div
            className={`secretaria-layout ${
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
                id="secretaria-sidebar"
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
                        <span>GESTÃO ACADÊMICA</span>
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
                    aria-label="Menu principal"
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

                {/* MENU INFERIOR */}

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

                {/* BARRA SUPERIOR */}

                <header className="secretaria-topbar">

                    <div className="secretaria-topbar-title">

                        <button
                            type="button"
                            className="secretaria-mobile-menu"
                            aria-label="Abrir menu"
                            aria-expanded={menuAberto}
                            aria-controls="secretaria-sidebar"
                            onClick={() =>
                                setMenuAberto(anterior => !anterior)
                            }
                        >
                            <Menu size={22} />
                        </button>

                        <div>
                            <span>ADMINISTRAÇÃO</span>
                            <h2>Painel da Secretaria</h2>
                        </div>

                    </div>

                    <div className="secretaria-topbar-actions">

                        <button
                            type="button"
                            className="secretaria-notification"
                            title="Notificações"
                            disabled
                        >
                            <Bell size={20} />
                        </button>

                        <div className="secretaria-user">

                            <div className="secretaria-avatar">
                                S
                            </div>

                            <div className="secretaria-user-info">
                                <strong>Secretaria</strong>
                                <span>{usuario?.email}</span>
                            </div>

                        </div>

                    </div>

                </header>

                {/* DASHBOARD */}

                <section className="secretaria-content">

                    {/* BOAS-VINDAS */}

                    <div className="secretaria-welcome">

                        <div>

                            <span className="secretaria-eyebrow">
                                VISÃO GERAL
                            </span>

                            <h1>Bem-vindo ao painel!</h1>

                            <p>
                                Gerencie a estrutura acadêmica e acompanhe
                                as atividades da instituição.
                            </p>

                        </div>

                        <div className="secretaria-date">
                            <Clock size={17} />
                            {hoje}
                        </div>

                    </div>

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
                                        {item.valor}
                                    </strong>

                                    <span className="indicador-descricao">
                                        {item.descricao}
                                    </span>

                                </article>
                            );

                        })}

                    </section>

                    {/* ACESSO RÁPIDO E ATIVIDADES */}

                    <section className="secretaria-dashboard-grid">

                        <article className="secretaria-panel">

                            <div className="secretaria-panel-header">

                                <div>
                                    <h3>Acesso rápido</h3>
                                    <p>Principais áreas administrativas</p>
                                </div>

                                <Search size={20} />

                            </div>

                            <div className="secretaria-atalhos">

                                {atalhos.map(item => {

                                    const Icone = item.icone;

                                    return (
                                        <button
                                            type="button"
                                            className="secretaria-atalho"
                                            key={item.titulo}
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

                        {/* ATIVIDADES RECENTES */}

                        <article className="secretaria-panel secretaria-atividades">

                            <div className="secretaria-panel-header">

                                <div>
                                    <h3>Atividades recentes</h3>
                                    <p>Acompanhe as movimentações</p>
                                </div>

                                <Clock size={20} />

                            </div>

                            <div className="secretaria-empty">

                                <div className="secretaria-empty-icon">
                                    <ClipboardList size={28} />
                                </div>

                                <strong>Nenhuma atividade disponível</strong>

                                <p>
                                    As movimentações administrativas
                                    aparecerão aqui.
                                </p>

                            </div>

                        </article>

                    </section>

                    {/* RODAPÉ */}

                    <footer className="secretaria-footer">

                        Matrícula Fácil © {new Date().getFullYear()}

                        <span>Sistema de Gestão Acadêmica</span>

                    </footer>

                </section>

            </main>

        </div>
    );
}
