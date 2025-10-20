"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { isAuthenticated, logout } from "@/app/lib/api";

// Layout: Dashboard (Área Privada)
// - Onde aparece: envolve todas as páginas /dashboard/*
// - O que faz: navbar administrativa, verificação de autenticação, logout

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();

  useEffect(() => {
    // Verifica se usuário está autenticado, senão redireciona para login
    if (!isAuthenticated()) {
      router.replace("/login");
    }
  }, [router]);

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  return (
    <>
      {/* Navbar do dashboard administrativo */}
      <nav className="navbar navbar-expand-lg navbar-dark bg-dark">
        <div className="container-fluid">
          <a className="navbar-brand fw-bold" href="/dashboard">
            🏀 NBA Admin
          </a>
          
          <button 
            className="navbar-toggler" 
            type="button" 
            data-bs-toggle="collapse" 
            data-bs-target="#navbarNav"
          >
            <span className="navbar-toggler-icon"></span>
          </button>
          
          <div className="collapse navbar-collapse" id="navbarNav">
            <ul className="navbar-nav me-auto">
              <li className="nav-item">
                <a className="nav-link" href="/dashboard/users">
                  👥 Usuários
                </a>
              </li>
              <li className="nav-item">
                <a className="nav-link" href="/dashboard/teams">
                  🏀 Times
                </a>
              </li>
              <li className="nav-item">
                <a className="nav-link" href="/dashboard/players">
                  ⚡ Jogadores
                </a>
              </li>
            </ul>
            
            <div className="navbar-nav">
              <a className="nav-link" href="/" target="_blank">
                👁️ Ver Site Público
              </a>
              <button 
                className="btn btn-outline-light btn-sm ms-2"
                onClick={handleLogout}
              >
                Sair
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Área de conteúdo das páginas administrativas */}
      <main className="min-vh-100 bg-light">
        {children}
      </main>
    </>
  );
}
