"use client";

import { useEffect, useState } from "react";
import { fetchWithAuth } from "@/app/lib/api";

// Página: Dashboard Home (Área Privada)
// - Onde aparece: rota protegida /dashboard
// - O que faz: painel administrativo com estatísticas gerais

type Stats = {
  totalUsers: number;
  totalTeams: number;
  totalPlayers: number;
  playersWithoutTeam: number;
};

export default function DashboardHome() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      setLoading(true);
      
      // Carrega dados em paralelo para estatísticas
      const [users, teams, players] = await Promise.all([
        fetchWithAuth<any[]>("/users"),
        fetchWithAuth<any[]>("/teams"),
        fetchWithAuth<any[]>("/players")
      ]);

      const playersWithoutTeam = players.filter(p => !p.team).length;

      setStats({
        totalUsers: users.length,
        totalTeams: teams.length,
        totalPlayers: players.length,
        playersWithoutTeam
      });
    } catch (err: any) {
      setError(err?.message || "Erro ao carregar estatísticas");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container py-5">
        <div className="text-center">
          <div className="spinner-border" role="status">
            <span className="visually-hidden">Carregando...</span>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container py-5">
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <div className="row mb-4">
        <div className="col-12">
          <h1 className="display-4 fw-bold text-primary">Dashboard NBA</h1>
          <p className="lead">Painel administrativo do sistema NBA</p>
        </div>
      </div>

      {/* Cards de Estatísticas */}
      <div className="row g-4 mb-5">
        <div className="col-md-3">
          <div className="card bg-primary text-white h-100">
            <div className="card-body">
              <div className="d-flex align-items-center">
                <div className="flex-grow-1">
                  <h3 className="card-title">{stats?.totalUsers || 0}</h3>
                  <p className="card-text mb-0">Usuários</p>
                </div>
                <div className="fs-1">👥</div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-md-3">
          <div className="card bg-success text-white h-100">
            <div className="card-body">
              <div className="d-flex align-items-center">
                <div className="flex-grow-1">
                  <h3 className="card-title">{stats?.totalTeams || 0}</h3>
                  <p className="card-text mb-0">Times</p>
                </div>
                <div className="fs-1">🏀</div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-md-3">
          <div className="card bg-warning text-dark h-100">
            <div className="card-body">
              <div className="d-flex align-items-center">
                <div className="flex-grow-1">
                  <h3 className="card-title">{stats?.totalPlayers || 0}</h3>
                  <p className="card-text mb-0">Jogadores</p>
                </div>
                <div className="fs-1">⚡</div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-md-3">
          <div className="card bg-info text-white h-100">
            <div className="card-body">
              <div className="d-flex align-items-center">
                <div className="flex-grow-1">
                  <h3 className="card-title">{stats?.playersWithoutTeam || 0}</h3>
                  <p className="card-text mb-0">Sem Time</p>
                </div>
                <div className="fs-1">❓</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Ações Rápidas */}
      <div className="row">
        <div className="col-12">
          <h3 className="mb-4">Ações Rápidas</h3>
        </div>
        
        <div className="col-md-4 mb-3">
          <div className="card h-100">
            <div className="card-body text-center">
              <div className="fs-1 mb-3">👥</div>
              <h5 className="card-title">Gerenciar Usuários</h5>
              <p className="card-text">Criar, editar e excluir usuários do sistema</p>
              <a href="/dashboard/users" className="btn btn-primary">
                Acessar
              </a>
            </div>
          </div>
        </div>

        <div className="col-md-4 mb-3">
          <div className="card h-100">
            <div className="card-body text-center">
              <div className="fs-1 mb-3">🏀</div>
              <h5 className="card-title">Gerenciar Times</h5>
              <p className="card-text">Criar, editar e excluir times da NBA</p>
              <a href="/dashboard/teams" className="btn btn-success">
                Acessar
              </a>
            </div>
          </div>
        </div>

        <div className="col-md-4 mb-3">
          <div className="card h-100">
            <div className="card-body text-center">
              <div className="fs-1 mb-3">⚡</div>
              <h5 className="card-title">Gerenciar Jogadores</h5>
              <p className="card-text">Criar, editar, excluir e transferir jogadores</p>
              <a href="/dashboard/players" className="btn btn-warning">
                Acessar
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Link para área pública */}
      <div className="row mt-5">
        <div className="col-12 text-center">
          <div className="card">
            <div className="card-body">
              <h5 className="card-title">Visualizar Site Público</h5>
              <p className="card-text">
                Veja como os visitantes enxergam o site com os times separados por conferência
              </p>
              <a href="/" target="_blank" className="btn btn-outline-primary">
                👁️ Abrir Site Público
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
    );
}