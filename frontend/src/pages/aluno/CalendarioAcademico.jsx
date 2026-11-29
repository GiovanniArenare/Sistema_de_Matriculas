
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    ArrowLeft,
    CalendarDays,
    CalendarCheck,
    CalendarClock,
    CalendarX,
    Clock,
    RefreshCw,
    AlertCircle,
    BookOpen,
    Info
} from "lucide-react";

import {
    listarPeriodosAluno
} from "../../services/matriculaService";

import "./CalendarioAcademico.css";

function formatarData(data) {

    if (!data) return "—";

    const valor = new Date(data);

    if (Number.isNaN(valor.getTime())) return "—";

    return valor.toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "long",
        year: "numeric"
    });
}

function formatarHora(data) {

    if (!data) return "—";

    const valor = new Date(data);

    if (Number.isNaN(valor.getTime())) return "—";

    return valor.toLocaleTimeString("pt-BR", {
        hour: "2-digit",
        minute: "2-digit"
    });
}

function obterStatus(periodo, agora) {

    if (periodo.encerrado) return "ENCERRADO";

    if (agora > new Date(periodo.fim)) {
        return "FINALIZADO";
    }

    if (agora < new Date(periodo.inicio)) {
        return "PROGRAMADO";
    }

    return "ABERTO";
}

const configuracoesStatus = {

    ABERTO: {
        titulo: "Matrículas abertas",
        classe: "aberto",
        icone: CalendarCheck
    },

    PROGRAMADO: {
        titulo: "Programado",
        classe: "programado",
        icone: CalendarClock
    },

    ENCERRADO: {
        titulo: "Encerrado",
        classe: "encerrado",
        icone: CalendarX
    },

    FINALIZADO: {
        titulo: "Prazo finalizado",
        classe: "encerrado",
        icone: CalendarX
    }
};

export default function CalendarioAcademico() {

    const navigate = useNavigate();

    const [periodos, setPeriodos] = useState([]);
    const [filtro, setFiltro] = useState("TODOS");

    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");

    const [agora, setAgora] = useState(new Date());

    async function carregarPeriodos() {

        try {

            setCarregando(true);
            setErro("");

            const dados = await listarPeriodosAluno();

            if (!Array.isArray(dados)) {
                throw new Error("Resposta inválida da API.");
            }

            setPeriodos(dados);
            setAgora(new Date());

        } catch (erro) {

            setErro(
                erro.response?.data?.mensagem ||
                erro.response?.data?.erro ||
                "Não foi possível carregar o calendário acadêmico."
            );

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

    const periodosComStatus = periodos.map(periodo => ({
        ...periodo,
        situacao: obterStatus(periodo, agora)
    }));

    const abertos = periodosComStatus.filter(
        periodo => periodo.situacao === "ABERTO"
    );

    const programados = periodosComStatus
        .filter(periodo => periodo.situacao === "PROGRAMADO")
        .sort((a, b) =>
            new Date(a.inicio) - new Date(b.inicio)
        );

    const encerrados = periodosComStatus.filter(
        periodo =>
            periodo.situacao === "ENCERRADO" ||
            periodo.situacao === "FINALIZADO"
    );

    const proximoPeriodo = programados[0];

    const ordemStatus = {
        ABERTO: 0,
        PROGRAMADO: 1,
        FINALIZADO: 2,
        ENCERRADO: 3
    };

    const periodosFiltrados = periodosComStatus
        .filter(periodo => {

            if (filtro === "TODOS") return true;

            if (filtro === "ENCERRADO") {
                return (
                    periodo.situacao === "ENCERRADO" ||
                    periodo.situacao === "FINALIZADO"
                );
            }

            return periodo.situacao === filtro;
        })
        .sort((a, b) => {

            const diferenca =
                ordemStatus[a.situacao] -
                ordemStatus[b.situacao];

            if (diferenca !== 0) return diferenca;

            if (a.situacao === "PROGRAMADO") {
                return new Date(a.inicio) - new Date(b.inicio);
            }

            return new Date(b.inicio) - new Date(a.inicio);
        });

    function calcularTempo(data) {

        const diferenca = Math.max(
            0,
            new Date(data).getTime() - agora.getTime()
        );

        const segundos = Math.floor(diferenca / 1000);

        return {
            dias: Math.floor(segundos / 86400),
            horas: Math.floor((segundos % 86400) / 3600),
            minutos: Math.floor((segundos % 3600) / 60),
            segundos: segundos % 60
        };
    }

    function calcularProgresso(periodo) {

        if (periodo.encerrado) return 100;

        const inicio = new Date(periodo.inicio).getTime();
        const fim = new Date(periodo.fim).getTime();

        if (fim <= inicio) return 0;

        return Math.max(
            0,
            Math.min(
                100,
                ((agora.getTime() - inicio) / (fim - inicio)) * 100
            )
        );
    }

    const destaque = abertos[0] || proximoPeriodo;

    const contagem = destaque
        ? calcularTempo(
            destaque.situacao === "ABERTO"
                ? destaque.fim
                : destaque.inicio
        )
        : null;

    const indicadores = [
        {
            titulo: "Períodos abertos",
            valor: abertos.length,
            icone: CalendarCheck,
            cor: "verde"
        },
        {
            titulo: "Próximos períodos",
            valor: programados.length,
            icone: CalendarClock,
            cor: "azul"
        },
        {
            titulo: "Períodos encerrados",
            valor: encerrados.length,
            icone: CalendarX,
            cor: "cinza"
        }
    ];

    return (

        <main className="calendario-academico-page">

            <header className="ca-header">

                <div className="ca-header-info">

                    <button
                        type="button"
                        className="ca-voltar"
                        onClick={() => navigate("/aluno")}
                        aria-label="Voltar ao painel"
                    >
                        <ArrowLeft size={22} />
                    </button>

                    <div>
                        <span>PORTAL DO ALUNO</span>

                        <h1>Calendário acadêmico</h1>

                        <p>
                            Acompanhe os períodos e prazos de matrícula.
                        </p>
                    </div>

                </div>

            </header>

            {erro && (

                <div className="ca-alerta" role="alert">
                    <AlertCircle size={20} />
                    {erro}
                </div>

            )}

            {/* INDICADORES */}

            <section className="ca-indicadores">

                {indicadores.map(item => {

                    const Icone = item.icone;

                    return (

                        <article key={item.titulo}>

                            <div className={`ca-indicador-icon ${item.cor}`}>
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

            {/* DESTAQUE E CONTAGEM REGRESSIVA */}

            {!carregando && !erro && destaque && contagem && (

                <section className="ca-destaque">

                    <div className="ca-destaque-info">

                        <span className="ca-destaque-label">

                            <CalendarDays size={17} />

                            {destaque.situacao === "ABERTO"
                                ? "PERÍODO ATUAL"
                                : "PRÓXIMO PERÍODO"}

                        </span>

                        <h2>Semestre {destaque.semestre}</h2>

                        <p>

                            {destaque.situacao === "ABERTO"
                                ? "O período de matrícula está aberto. Aproveite para selecionar suas disciplinas."
                                : "Prepare-se para o próximo período de matrícula."}

                        </p>

                        <div className="ca-destaque-data">

                            <Clock size={17} />

                            {destaque.situacao === "ABERTO"
                                ? "Encerramento: "
                                : "Início: "}

                            {formatarData(
                                destaque.situacao === "ABERTO"
                                    ? destaque.fim
                                    : destaque.inicio
                            )}

                            {" às "}

                            {formatarHora(
                                destaque.situacao === "ABERTO"
                                    ? destaque.fim
                                    : destaque.inicio
                            )}

                        </div>

                        {destaque.situacao === "ABERTO" && (

                            <button
                                type="button"
                                className="ca-destaque-button"
                                onClick={() => navigate("/aluno/ofertas")}
                            >
                                <BookOpen size={18} />
                                Consultar disciplinas
                            </button>

                        )}

                    </div>

                    <div className="ca-contagem">

                        <span>
                            {destaque.situacao === "ABERTO"
                                ? "Tempo restante"
                                : "Tempo até a abertura"}
                        </span>

                        <div className="ca-contagem-grid">

                            {[
                                ["Dias", contagem.dias],
                                ["Horas", contagem.horas],
                                ["Minutos", contagem.minutos],
                                ["Segundos", contagem.segundos]
                            ].map(([titulo, valor]) => (

                                <div key={titulo}>

                                    <strong>
                                        {String(valor).padStart(2, "0")}
                                    </strong>

                                    <small>{titulo}</small>

                                </div>

                            ))}

                        </div>

                    </div>

                </section>

            )}

            {/* ORIENTAÇÕES */}

            <section className="ca-aviso">

                <Info size={22} />

                <div>

                    <strong>Informações importantes</strong>

                    <p>
                        Durante o período de matrícula, você poderá
                        selecionar até quatro disciplinas de primeira
                        opção e duas alternativas. Solicitações e
                        cancelamentos somente serão permitidos dentro
                        do prazo definido pela Secretaria.
                    </p>

                </div>

            </section>

            {/* LISTAGEM DE PERÍODOS */}

            <section className="ca-panel">

                <div className="ca-panel-header">

                    <div>
                        <h2>Períodos de matrícula</h2>
                        <p>
                            Consulte as datas de cada semestre acadêmico.
                        </p>
                    </div>

                    <button
                        type="button"
                        className="ca-refresh"
                        onClick={carregarPeriodos}
                        disabled={carregando}
                        aria-label="Atualizar calendário"
                        title="Atualizar calendário"
                    >
                        <RefreshCw
                            size={19}
                            className={carregando ? "ca-spin" : ""}
                        />
                    </button>

                </div>

                <div className="ca-filtros">

                    {[
                        ["TODOS", "Todos"],
                        ["ABERTO", "Abertos"],
                        ["PROGRAMADO", "Programados"],
                        ["ENCERRADO", "Encerrados"]
                    ].map(([valor, titulo]) => (

                        <button
                            key={valor}
                            type="button"
                            className={filtro === valor ? "ativo" : ""}
                            aria-pressed={filtro === valor}
                            onClick={() => setFiltro(valor)}
                        >
                            {titulo}
                        </button>

                    ))}

                </div>

                {carregando ? (

                    <div className="ca-empty">
                        <RefreshCw size={32} className="ca-spin" />
                        <p>Carregando calendário...</p>
                    </div>

                ) : erro ? (

                    <div className="ca-empty">
                        <AlertCircle size={32} />
                        <p>Não foi possível consultar os períodos.</p>
                    </div>

                ) : periodosFiltrados.length === 0 ? (

                    <div className="ca-empty">

                        <CalendarDays size={36} />

                        <strong>Nenhum período encontrado</strong>

                        <p>
                            Não existem períodos disponíveis
                            para o filtro selecionado.
                        </p>

                    </div>

                ) : (

                    <div className="ca-lista">

                        {periodosFiltrados.map(periodo => {

                            const config =
                                configuracoesStatus[periodo.situacao];

                            const Icone = config.icone;

                            const progresso =
                                calcularProgresso(periodo);

                            return (

                                <article
                                    key={periodo.id}
                                    className="ca-periodo-card"
                                >

                                    <div className="ca-periodo-topo">

                                        <div className="ca-periodo-identificacao">

                                            <div className={`ca-periodo-icon ${config.classe}`}>
                                                <Icone size={24} />
                                            </div>

                                            <div>

                                                <span>SEMESTRE ACADÊMICO</span>

                                                <h3>{periodo.semestre}</h3>

                                            </div>

                                        </div>

                                        <span className={`ca-status ${config.classe}`}>
                                            <span />
                                            {config.titulo}
                                        </span>

                                    </div>

                                    <div className="ca-datas">

                                        <div>

                                            <CalendarDays size={20} />

                                            <div>

                                                <span>Início das matrículas</span>

                                                <strong>
                                                    {formatarData(periodo.inicio)}
                                                </strong>

                                                <small>
                                                    Às {formatarHora(periodo.inicio)}
                                                </small>

                                            </div>

                                        </div>

                                        <div>

                                            <CalendarX size={20} />

                                            <div>

                                                <span>Encerramento das matrículas</span>

                                                <strong>
                                                    {formatarData(periodo.fim)}
                                                </strong>

                                                <small>
                                                    Às {formatarHora(periodo.fim)}
                                                </small>

                                            </div>

                                        </div>

                                    </div>

                                    <div className="ca-progresso">

                                        <div className="ca-progresso-info">

                                            <span>Andamento do período</span>

                                            <strong>
                                                {Math.round(progresso)}%
                                            </strong>

                                        </div>

                                        <div className="ca-progresso-bar">

                                            <div
                                                className={config.classe}
                                                style={{
                                                    width: `${progresso}%`
                                                }}
                                            />

                                        </div>

                                    </div>

                                    {periodo.situacao === "ABERTO" && (

                                        <button
                                            type="button"
                                            className="ca-matricular"
                                            onClick={() => navigate("/aluno/ofertas")}
                                        >
                                            <BookOpen size={17} />
                                            Realizar matrícula
                                        </button>

                                    )}

                                </article>

                            );
                        })}

                    </div>

                )}

            </section>

        </main>
    );
}
