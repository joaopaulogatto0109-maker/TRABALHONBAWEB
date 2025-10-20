"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { fetchJson } from "@/app/lib/api";

// Página: Detalhe do Time (Pública)
// - Onde aparece: rota pública /team/[id]
// - O que faz: exibe detalhes do time, jogadores e suas estatísticas

type Player = {
  id: number;
  name: string;
  number?: number | null;
  position?: string | null;
  heightCm?: number | null;
  weightKg?: number | null;
  photoUrl?: string | null;
  season: string;
  games: number;
  points: number;
  rebounds: number;
  assists: number;
};

type Team = {
  id: number;
  name: string;
  city?: string | null;
  abbreviation: string;
  logoUrl?: string | null;
  titles: number;
  players: Player[];
};

export default function TeamDetailPage() {
  const params = useParams();
  const teamId = params?.id as string;

  const [team, setTeam] = useState<Team | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!teamId) return;

    async function loadTeam() {
      try {
        setLoading(true);
        const data = await fetchJson<Team>(`/teams/${teamId}`);
        setTeam(data);
      } catch (err: any) {
        setError(err?.message || "Erro ao carregar time");
      } finally {
        setLoading(false);
      }
    }

    loadTeam();
  }, [teamId]);

  if (loading) {
    return (
      <div className="container py-5">
        <div className="text-center">
          <div className="spinner-border" role="status">
            <span className="visually-hidden">Carregando...</span>
          </div>
          <p className="mt-2">Carregando detalhes do time...</p>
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
        <div className="text-center mt-3">
          <a href="/" className="btn btn-primary">Voltar para Times</a>
        </div>
      </div>
    );
  }

  if (!team) {
    return (
      <div className="container py-5">
        <div className="alert alert-warning" role="alert">
          Time não encontrado.
        </div>
        <div className="text-center mt-3">
          <a href="/" className="btn btn-primary">Voltar para Times</a>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-5">
      {/* Header do Time */}
      <div className="row mb-4">
        <div className="col-12">
          <div className="card shadow">
            <div className="card-body">
              <div className="row align-items-center">
                <div className="col-auto">
                  {team.logoUrl && (
                    <img
                      src={team.logoUrl}
                      alt={team.name}
                      width="80"
                      height="80"
                      style={{ objectFit: "contain" }}
                    />
                  )}
                </div>
                <div className="col">
                  <h1 className="display-5 fw-bold mb-1">{team.name}</h1>
                  <p className="text-muted mb-0">
                    {team.city} • {team.abbreviation}
                  </p>
                  {team.titles > 0 && (
                    <div className="mt-2">
                      <span className="badge bg-warning fs-6">
                        🏆 {team.titles} {team.titles === 1 ? 'Campeonato' : 'Campeonatos'} NBA
                      </span>
                    </div>
                  )}
                </div>
                <div className="col-auto">
                  <span className="badge bg-primary fs-6">
                    {team.players.length} jogadores
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Lista de Jogadores */}
      <div className="row">
        <div className="col-12">
          <h2 className="mb-4">Jogadores</h2>
          
          {team.players.length === 0 ? (
            <div className="alert alert-info" role="alert">
              Este time ainda não possui jogadores cadastrados.
            </div>
          ) : (
            <div className="row g-4">
              {team.players.map((player) => (
                <div key={player.id} className="col-12 col-md-6 col-lg-4">
                  <div className="card h-100 shadow-sm">
                    <div className="card-body">
                      <div className="d-flex align-items-start mb-3">
                        {player.photoUrl && (
                          <img
                            src={player.photoUrl}
                            alt={player.name}
                            width="60"
                            height="60"
                            className="me-3 rounded"
                            style={{ objectFit: "cover" }}
                          />
                        )}
                        <div className="flex-grow-1">
                          <h5 className="card-title mb-1">{player.name}</h5>
                          <p className="text-muted mb-1">
                            #{player.number || "N/A"} • {player.position || "N/A"}
                          </p>
                          {(player.heightCm || player.weightKg) && (
                            <small className="text-muted">
                              {player.heightCm && `${player.heightCm}cm`}
                              {player.heightCm && player.weightKg && " • "}
                              {player.weightKg && `${player.weightKg}kg`}
                            </small>
                          )}
                        </div>
                      </div>

                      {/* Estatísticas da temporada */}
                      {(player.games > 0 || player.points > 0 || player.rebounds > 0 || player.assists > 0) && (
                        <div className="mt-3">
                          <h6 className="text-primary mb-2">Temporada {player.season}</h6>
                          <div className="row text-center">
                            <div className="col-3">
                              <div className="fw-bold text-primary">{player.games}</div>
                              <small className="text-muted">Jogos</small>
                            </div>
                            <div className="col-3">
                              <div className="fw-bold text-success">{player.points.toFixed(1)}</div>
                              <small className="text-muted">Pontos</small>
                            </div>
                            <div className="col-3">
                              <div className="fw-bold text-warning">{player.rebounds.toFixed(1)}</div>
                              <small className="text-muted">Rebotes</small>
                            </div>
                            <div className="col-3">
                              <div className="fw-bold text-info">{player.assists.toFixed(1)}</div>
                              <small className="text-muted">Assistências</small>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Botão Voltar */}
      <div className="text-center mt-5">
        <a href="/" className="btn btn-primary btn-lg">
          ← Voltar para Times
        </a>
      </div>
    </div>
  );
}

