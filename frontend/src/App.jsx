
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./pages/Login";

// ALUNO

import AlunoDashboard from "./pages/aluno/AlunoDashboard";
import DisciplinasOfertadas from "./pages/aluno/DisciplinasOfertadas";
import MinhasMatriculas from "./pages/aluno/MinhasMatriculas";
import CalendarioAcademico from "./pages/aluno/CalendarioAcademico";

// PROFESSOR

import ProfessorDashboard from "./pages/professor/ProfessorDashboard";
import MinhasDisciplinas from "./pages/professor/MinhasDisciplinas";

// SECRETARIA

import SecretariaDashboard from "./pages/secretaria/SecretariaDashboard";
import Cursos from "./pages/secretaria/Cursos";
import Disciplinas from "./pages/secretaria/Disciplinas";
import Curriculos from "./pages/secretaria/Curriculos";
import Professores from "./pages/secretaria/Professores";
import Alunos from "./pages/secretaria/Alunos";
import Ofertas from "./pages/secretaria/Ofertas";
import Periodos from "./pages/secretaria/Periodos";

export default function App() {

    return (
        <AuthProvider>
            <BrowserRouter>
                <Routes>

                    {/* LOGIN */}

                    <Route
                        path="/login"
                        element={<Login />}
                    />

                    {/* ALUNO - DASHBOARD */}

                    <Route
                        path="/aluno"
                        element={
                            <ProtectedRoute allowedRoles={["ROLE_ALUNO"]}>
                                <AlunoDashboard />
                            </ProtectedRoute>
                        }
                    />

                    {/* ALUNO - DISCIPLINAS OFERTADAS */}

                    <Route
                        path="/aluno/ofertas"
                        element={
                            <ProtectedRoute allowedRoles={["ROLE_ALUNO"]}>
                                <DisciplinasOfertadas />
                            </ProtectedRoute>
                        }
                    />

                    {/* ALUNO - MINHAS MATRÍCULAS */}

                    <Route
                        path="/aluno/matriculas"
                        element={
                            <ProtectedRoute allowedRoles={["ROLE_ALUNO"]}>
                                <MinhasMatriculas />
                            </ProtectedRoute>
                        }
                    />

                    {/* ALUNO - CALENDÁRIO ACADÊMICO */}

                    <Route
                        path="/aluno/calendario"
                        element={
                            <ProtectedRoute allowedRoles={["ROLE_ALUNO"]}>
                                <CalendarioAcademico />
                            </ProtectedRoute>
                        }
                    />

                    {/* PROFESSOR - DASHBOARD */}

                    <Route
                        path="/professor"
                        element={
                            <ProtectedRoute allowedRoles={["ROLE_PROFESSOR"]}>
                                <ProfessorDashboard />
                            </ProtectedRoute>
                        }
                    />

                    {/* PROFESSOR - MINHAS DISCIPLINAS */}

                    <Route
                        path="/professor/disciplinas"
                        element={
                            <ProtectedRoute allowedRoles={["ROLE_PROFESSOR"]}>
                                <MinhasDisciplinas />
                            </ProtectedRoute>
                        }
                    />

                    {/* SECRETARIA - DASHBOARD */}

                    <Route
                        path="/secretaria"
                        element={
                            <ProtectedRoute allowedRoles={["ROLE_SECRETARIA"]}>
                                <SecretariaDashboard />
                            </ProtectedRoute>
                        }
                    />

                    {/* SECRETARIA - CURSOS */}

                    <Route
                        path="/secretaria/cursos"
                        element={
                            <ProtectedRoute allowedRoles={["ROLE_SECRETARIA"]}>
                                <Cursos />
                            </ProtectedRoute>
                        }
                    />

                    {/* SECRETARIA - DISCIPLINAS */}

                    <Route
                        path="/secretaria/disciplinas"
                        element={
                            <ProtectedRoute allowedRoles={["ROLE_SECRETARIA"]}>
                                <Disciplinas />
                            </ProtectedRoute>
                        }
                    />

                    {/* SECRETARIA - CURRÍCULOS */}

                    <Route
                        path="/secretaria/curriculos"
                        element={
                            <ProtectedRoute allowedRoles={["ROLE_SECRETARIA"]}>
                                <Curriculos />
                            </ProtectedRoute>
                        }
                    />

                    {/* SECRETARIA - PROFESSORES */}

                    <Route
                        path="/secretaria/professores"
                        element={
                            <ProtectedRoute allowedRoles={["ROLE_SECRETARIA"]}>
                                <Professores />
                            </ProtectedRoute>
                        }
                    />

                    {/* SECRETARIA - ALUNOS */}

                    <Route
                        path="/secretaria/alunos"
                        element={
                            <ProtectedRoute allowedRoles={["ROLE_SECRETARIA"]}>
                                <Alunos />
                            </ProtectedRoute>
                        }
                    />

                    {/* SECRETARIA - OFERTAS */}

                    <Route
                        path="/secretaria/ofertas"
                        element={
                            <ProtectedRoute allowedRoles={["ROLE_SECRETARIA"]}>
                                <Ofertas />
                            </ProtectedRoute>
                        }
                    />

                    {/* SECRETARIA - PERÍODOS DE MATRÍCULA */}

                    <Route
                        path="/secretaria/periodos"
                        element={
                            <ProtectedRoute allowedRoles={["ROLE_SECRETARIA"]}>
                                <Periodos />
                            </ProtectedRoute>
                        }
                    />

                    {/* ROTA PADRÃO */}

                    <Route
                        path="*"
                        element={<Navigate to="/login" replace />}
                    />

                </Routes>
            </BrowserRouter>
        </AuthProvider>
    );
}
