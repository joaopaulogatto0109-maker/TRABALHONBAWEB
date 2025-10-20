"use client";

import { useEffect, useState } from "react";
import { fetchWithAuth } from "@/app/lib/api";

// Página: Dashboard / Times (Área Privada)
// - Onde aparece: rota protegida /dashboard/teams
// - O que faz: CRUD completo de times (criar, editar, excluir, listar)

type Team = {
  id: number;
  name: string;
  city?: string | " ";
  abbreviation: string | " ";
  logoUrl?: string | " ";
  conference: string;
  players: any[];
  titles: string;
};

type FormDataType = {
  name: string;
  city: string;
  abbreviation: string;
  logoUrl: string;
  conference: string;
  titles: string;
};

export default function TeamsPage() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingTeam, setEditingTeam] = useState<Team | null>(null);
  const [formData, setFormData] = useState<FormDataType>({
    name: "",
    city: "",
    abbreviation: "",
    logoUrl: "",
    conference: "",
    titles: ""
  });

  // Carrega lista de times
  useEffect(() => {
    loadTeams();
  }, []);

  const loadTeams = async () => {
    try {
      setLoading(true);
      const data = await fetchWithAuth<Team[]>("/teams");
      setTeams(data);
    } catch (err: any) {
      setError(err?.message || "Erro ao carregar times");
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // Validação cliente para evitar enviar conference vazio
      if (!formData.conference || typeof formData.conference !== 'string' || formData.conference.trim() === '') {
        setError('Por favor selecione a conference do time (East ou West)');
        return;
      }
      // Preparar payload com títulos como números
      const submitData = {
        ...formData,
        titles: formData.titles ? parseInt(formData.titles) : 0
      };
      
      console.log('Submitting team payload:', submitData);
      if (editingTeam) {
        // Editar time existente
        await fetchWithAuth(`/teams/${editingTeam.id}`, "PUT", submitData);
      } else {
        // Criar novo time
        await fetchWithAuth("/teams", "POST", submitData);
      }
      
      setShowForm(false);
      setEditingTeam(null);
  setFormData({ name: "", city: "", abbreviation: "", logoUrl: "", conference: "", titles: "" });
      loadTeams();
    } catch (err: any) {
      const msg = err?.message || "Erro ao salvar time";
      setError(msg);
    }
  };

  const handleEdit = (team: Team) => {
    setEditingTeam(team);
    setFormData({
      name: team.name,
      city: team.city || "",
        abbreviation: team.abbreviation,
        logoUrl: team.logoUrl || "",
        conference: (team as any).conference || "",
        titles: (team as any).titles?.toString() || ""
    });
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Tem certeza que deseja excluir este time?")) return;
    
    try {
      await fetchWithAuth(`/teams/${id}`, "DELETE");
      loadTeams();
    } catch (err: any) {
      setError(err?.message || "Erro ao excluir time");
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingTeam(null);
  setFormData({ name: "", city: "", abbreviation: "", logoUrl: "", conference: "", titles: "" });
  };

  if (loading) {
    return (
      <div className="container py-4">
        <div className="text-center">
          <div className="spinner-border" role="status">
            <span className="visually-hidden">Carregando...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Gerenciar Times</h2>
        <button 
          className="btn btn-primary"
          onClick={() => setShowForm(true)}
        >
          + Novo Time
        </button>
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      {/* Formulário de Criação/Edição */}
      {showForm && (
        <div className="card mb-4">
          <div className="card-header">
            <h5 className="mb-0">
              {editingTeam ? "Editar Time" : "Novo Time"}
            </h5>
          </div>
          <div className="card-body">
            <form onSubmit={handleSubmit}>
              <div className="row">
                <div className="col-md-6 mb-3">
                  <label className="form-label">Nome do Time</label>
                  <input
                    type="text"
                    className="form-control"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="col-md-6 mb-3">
                  <label className="form-label">Cidade</label>
                  <input
                    type="text"
                    className="form-control"
                    name="city"
                    value={formData.city ?? ""}
                    onChange={handleInputChange}
                  />
                </div>
                <div className="col-md-6 mb-3">
                  <label className="form-label">Abreviação</label>
                  <input
                    type="text"
                    className="form-control"
                    name="abbreviation"
                    value={formData.abbreviation ?? ""}
                    onChange={handleInputChange}
                    maxLength={3}
                    required
                  />
                </div>
                <div className="col-md-6 mb-3">
                  <label className="form-label">URL do Logo</label>
                  <input
                    type="url"
                    className="form-control"
                    name="logoUrl"
                    value={formData.logoUrl ?? ""}
                    onChange={handleInputChange}
                  />
                </div>
                <div className="col-md-6 mb-3">
                  <label className="form-label">Conference</label>
                  <select
                    className="form-select"
                    name="conference"
                    value={formData.conference ?? ""}
                    onChange={handleSelectChange}
                    required
                  >
                    <option value="">Selecione...</option>
                    <option value="East">East</option>
                    <option value="West">West</option>
                  </select>
                </div>
                
                {/* Títulos NBA */}
                <div className="col-md-6 mb-3">
                  <label className="form-label">Campeonatos NBA</label>
                  <input
                    type="number"
                    className="form-control"
                    name="titles"
                    value={formData.titles}
                    onChange={handleInputChange}
                    min="0"
                    placeholder="0"
                  />
                </div>
              </div>
              <div className="d-flex gap-2">
                <button type="submit" className="btn btn-success">
                  {editingTeam ? "Atualizar" : "Criar"}
                </button>
                <button type="button" className="btn btn-secondary" onClick={handleCancel}>
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Lista de Times */}
      <div className="row">
        {teams.map((team) => (
          <div key={team.id} className="col-md-6 col-lg-4 mb-4">
            <div className="card h-100 shadow-sm">
              <div className="card-body">
                <div className="d-flex align-items-center mb-3">
                  {team.logoUrl && (
                    <img
                      src={team.logoUrl}
                      alt={team.name}
                      width="50"
                      height="50"
                      className="me-3"
                      style={{ objectFit: "contain" }}
                    />
                  )}
                  <div>
                    <h5 className="card-title mb-1">{team.name}</h5>
                    <p className="text-muted mb-0">
                      {team.city} • {team.abbreviation}
                    </p>
                  </div>
                </div>
                
                <div className="mb-3">
                  <span className="badge bg-info">
                    {team.players?.length || 0} jogadores
                  </span>
                </div>

                <div className="d-flex gap-2">
                  <button
                    className="btn btn-sm btn-outline-primary"
                    onClick={() => handleEdit(team)}
                  >
                    Editar
                  </button>
                  <button
                    className="btn btn-sm btn-outline-danger"
                    onClick={() => handleDelete(team.id)}
                  >
                    Excluir
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {teams.length === 0 && (
        <div className="text-center py-5">
          <p className="text-muted">Nenhum time cadastrado.</p>
        </div>
      )}
    </div>
  );
}

