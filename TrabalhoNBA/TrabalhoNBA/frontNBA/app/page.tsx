"use client";

import { useEffect, useState } from "react";
import { fetchJson } from "@/app/lib/api";

// Página: Home Pública
// - Onde aparece: rota raiz /
// - O que faz: exibe times da NBA separados por conferência (área pública)

type Player = {
  id: number;
  name: string;
  number?: number | null;
  position?: string | null;
};

type Team = {
  id: number;
  name: string;   
  city?: string | null;
  abbreviation: string;
  logoUrl?: string | null;
  titles: number;
  players: Player[];
  conference: "East" | "West" | null; // prefer value from backend
};

// Mapa de conferência por sigla de time (NBA atual)
const abbreviationToConference: Record<string, "East" | "West"> = {
  ATL: "East", BOS: "East", BKN: "East", CHA: "East", CHI: "East",
  CLE: "East", DET: "East", IND: "East", MIA: "East", MIL: "East",
  NYK: "East", ORL: "East", PHI: "East", TOR: "East", WAS: "East",
  DAL: "West", DEN: "West", GSW: "West", HOU: "West", LAC: "West",
  LAL: "West", MEM: "West", MIN: "West", NOP: "West", OKC: "West",
  PHX: "West", POR: "West", SAC: "West", SAS: "West", UTA: "West",
};

function computeConferenceFromAbbreviation(abbreviation: string): "East" | "West" | "Unknown" {
  const key = (abbreviation || "").toUpperCase();
  return abbreviationToConference[key] ?? "Unknown";
}

function getConference(team: Team): "East" | "West" | "Unknown" {
  if (team.conference === "East" || team.conference === "West") {
    const fallback = computeConferenceFromAbbreviation(team.abbreviation);
    if (fallback !== "Unknown" && fallback !== team.conference) {
      console.warn(
        `Conferência divergente para ${team.name} (${team.abbreviation}): backend=${team.conference}, mapa=${fallback}`
      );
    }
    return team.conference;
  }
  return computeConferenceFromAbbreviation(team.abbreviation);
}

export default function HomePage() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<"name" | "titles">("name");

  // Carrega times do backend (rota pública)
  useEffect(() => {
    async function loadTeams() {
      try {
        setLoading(true);
        const data = await fetchJson<Team[]>("/teams");
        setTeams(data);
      } catch (err: any) {
        setError(err?.message || "Erro ao carregar times");
      } finally {
        setLoading(false);
      }
    }
    loadTeams();
  }, []);

  // Separa times por conferência
const { east, west } = teams.reduce(
    (acc, team) => {
    const conf = getConference(team);
      if (conf === "East") acc.east.push(team);
      else if (conf === "West") acc.west.push(team);
      return acc;
    },
    { east: [] as Team[], west: [] as Team[] }
  );

  // Ordena conforme seleção
  const sortTeams = (a: Team, b: Team) => {
    if (sortBy === "titles") {
      return b.titles - a.titles; // Maior para menor
    }
    return a.name.localeCompare(b.name); // Alfabético
  };
  
  east.sort(sortTeams);
  west.sort(sortTeams);

  if (loading) {
    return (
      <div className="container py-5">
        <div className="text-center">
          <div className="spinner-border" role="status">
            <span className="visually-hidden">Carregando...</span>
          </div>
          <p className="mt-2">Carregando times da NBA...</p>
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
      <div className="text-center mb-5">
        <h1 className="display-4 fw-bold text-primary">NBA Teams</h1>
        <p className="lead">Confira todos os times da NBA ordenados por nome ou títulos!</p>
        
        {/* Controles de Ordenação */}
        <div className="mt-4">
          <div className="btn-group" role="group">
            <button
              type="button"
              className={`btn ${sortBy === "name" ? "btn-primary" : "btn-outline-primary"}`}
              onClick={() => setSortBy("name")}
            >
              Ordenar por Nome
            </button>
            <button
              type="button"
              className={`btn ${sortBy === "titles" ? "btn-primary" : "btn-outline-primary"}`}
              onClick={() => setSortBy("titles")}
            >
              Ordenar por Títulos
            </button>
          </div>
        </div>
      </div>

      <div className="row g-4">
        {/* Conferência Leste */}
        <div className="col-12 col-lg-6">
          <div className="card shadow h-100">
            <div className="card-header bg-primary text-white d-flex justify-content-between align-items-center">
              <h3 className="mb-0">Conferência Leste</h3>
              <span className="badge bg-light text-dark fs-6">{east.length} times</span>
            </div>
            <div className="card-body p-0">
              <div className="list-group list-group-flush">
                {east.map((team) => (
                  <a
                    key={team.id}
                    href={`/team/${team.id}`}
                    className="list-group-item list-group-item-action d-flex align-items-center justify-content-between"
                  >
                    <div className="d-flex align-items-center">
                      {team.logoUrl && (
                        <img
                          src={team.logoUrl}
                          alt={team.name}
                          width="40"
                          height="40"
                          className="me-3"
                          style={{ objectFit: "contain" }}
                        />
                      )}
                      <div>
                        <h6 className="mb-1 fw-bold">{team.name}</h6>
                        <small className="text-muted">
                          {team.city} • {team.abbreviation}
                        </small>
                      </div>
                    </div>
                    <div className="d-flex flex-column align-items-end">
                      <span className="badge bg-secondary mb-1">
                        {team.players?.length || 0} jogadores
                      </span>
                      {team.titles > 0 && (
                        <span className="badge bg-warning">
                          🏆 {team.titles} {team.titles === 1 ? 'título' : 'títulos'}
                        </span>
                      )}
                    </div>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Conferência Oeste */}
        <div className="col-12 col-lg-6">
          <div className="card shadow h-100">
            <div className="card-header bg-warning text-dark d-flex justify-content-between align-items-center">
              <h3 className="mb-0">Conferência Oeste</h3>
              <span className="badge bg-light text-dark fs-6">{west.length} times</span>
            </div>
            <div className="card-body p-0">
              <div className="list-group list-group-flush">
                {west.map((team) => (
                  <a
                    key={team.id}
                    href={`/team/${team.id}`}
                    className="list-group-item list-group-item-action d-flex align-items-center justify-content-between"
                  >
                    <div className="d-flex align-items-center">
                      {team.logoUrl && (
                        <img
                          src={team.logoUrl}
                          alt={team.name}
                          width="40"
                          height="40"
                          className="me-3"
                          style={{ objectFit: "contain" }}
                        />
                      )}
                      <div>
                        <h6 className="mb-1 fw-bold">{team.name}</h6>
                        <small className="text-muted">
                          {team.city} • {team.abbreviation}
                        </small>
                      </div>
                    </div>
                    <div className="d-flex flex-column align-items-end">
                      <span className="badge bg-secondary mb-1">
                        {team.players?.length || 0} jogadores
                      </span>
                      {team.titles > 0 && (
                        <span className="badge bg-warning">
                          🏆 {team.titles} {team.titles === 1 ? 'título' : 'títulos'}
                        </span>
                      )}
                    </div>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Links para área administrativa */}
      <div className="text-center mt-5">
        <p className="text-muted mb-3">
          Já tem um cadastro?{" "}
          <a href="/login" className="btn btn-outline-primary me-2">
            Fazer Login
          </a>
        </p>
        <p className="text-muted mb-3">
          Ainda não tem um cadastro?{" "}
          <a href="/register" className="btn btn-outline-success">
            Criar Conta
          </a>
        </p>
      </div>
    </div>
  );
}