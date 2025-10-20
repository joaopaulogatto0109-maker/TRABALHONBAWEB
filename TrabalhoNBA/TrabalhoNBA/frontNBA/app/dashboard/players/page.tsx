"use client";

import { useEffect, useState } from "react";
import { fetchWithAuth } from "@/app/lib/api";

// Página: Dashboard / Jogadores (Área Privada)
// - Onde aparece: rota protegida /dashboard/players
// - O que faz: CRUD completo de jogadores (criar, editar, excluir, listar, transferir)

type Team = {
  id: number;
  name: string;
  abbreviation: string;
};

type Player = {
  id: number;
  name: string;
  number?: number | null;
  position?: string | null;
  heightCm?: number | null;
  weightKg?: number | null;
  photoUrl?: string | null;
  team?: Team | null;
  season: string | null;
  games: number | null;
  points: number | null;
  rebounds: number | null;
  assists: number | null;
};

export default function PlayersPage() {
  const [players, setPlayers] = useState<Player[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingPlayer, setEditingPlayer] = useState<Player | null>(null);
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    number: "",
    position: "",
    heightCm: "",
    weightKg: "",
    photoUrl: "",
    teamId: "",
    season: "",
    games: "",
    points: "",
    rebounds: "",
    assists: ""
  });
  const [transferData, setTransferData] = useState({
    toTeamId: ""
  });

  // Carrega dados iniciais
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [playersData, teamsData] = await Promise.all([
        fetchWithAuth<Player[]>("/players"),
        fetchWithAuth<Team[]>("/teams")
      ]);
      setPlayers(playersData);
      setTeams(teamsData);
    } catch (err: any) {
      setError(err?.message || "Erro ao carregar dados");
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const submitData = {
        ...formData,
        // enviar como string quando for 0/00, inteiro para outros valores
        number: formData.number !== "" ? (formData.number === "0" || formData.number === "00" ? formData.number : parseInt(formData.number, 10)) : null,
        heightCm: formData.heightCm ? parseInt(formData.heightCm) : null,
        weightKg: formData.weightKg ? parseInt(formData.weightKg) : null,
        // enviar como string para alinhar com o comportamento de /transfer
        teamId: formData.teamId ? String(formData.teamId) : null,
        season: formData.season  || null,
        games: formData.games ? parseInt(formData.games) : null, 
        points: formData.points !== "" ? parseFloat(formData.points) : null,
        rebounds: formData.rebounds !== "" ? parseFloat(formData.rebounds) : null,
        assists: formData.assists !== "" ? parseFloat(formData.assists) : null
      };

      // debug: inspecionar payload enviado
      if (typeof window !== "undefined") {
        // eslint-disable-next-line no-console
        console.log("Submitting player payload:", submitData);
      }

      if (editingPlayer) {
        // Editar jogador existente
        await fetchWithAuth(`/players/${editingPlayer.id}`, "PUT", submitData);
      } else {
        // Criar novo jogador
        await fetchWithAuth("/players", "POST", submitData);
      }

      setShowForm(false);
      setEditingPlayer(null);
      setFormData({ name: "", number: "", position: "", heightCm: "", weightKg: "", photoUrl: "", teamId: "", games: "", season: "", points: "", rebounds: "", assists: "" });
      loadData();
    } catch (err: any) {
      setError(err?.message || "Erro ao salvar jogador");
    }
  };

  const handleEdit = (player: Player) => {
    setEditingPlayer(player);
    setFormData({
      name: player.name,
      number: (player.number !== null && player.number !== undefined) ? player.number.toString() : "",
      position: player.position || "",
      heightCm: player.heightCm?.toString() || "",
      weightKg: player.weightKg?.toString() || "",
      photoUrl: player.photoUrl || "",
      teamId: player.team?.id?.toString() || "",
      season: (player as any).season?.toString?.() || "",
      games: (player as any).games?.toString?.() || "",
      points: (player as any).points?.toString?.() || "",
      rebounds: (player as any).rebounds?.toString?.() || "",
      assists: (player as any).assists?.toString?.() || ""
    });
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Tem certeza que deseja excluir este jogador?")) return;

    try {
      await fetchWithAuth(`/players/${id}`, "DELETE");
      loadData();
    } catch (err: any) {
      setError(err?.message || "Erro ao excluir jogador");
    }
  };

  const handleTransfer = (player: Player) => {
    setSelectedPlayer(player);
    setTransferData({ toTeamId: "" });
    setShowTransferModal(true);
  };

  const handleTransferSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPlayer) return;

    try {
      // Validação simples no cliente para evitar enviar valor vazio
      if (!transferData.toTeamId || transferData.toTeamId.trim() === "") {
        setError("Selecione o time de destino para a transferência");
        return;
      }

      await fetchWithAuth(`/players/${selectedPlayer.id}/transfer`, "POST", {
        // Backend espera string não vazia
        toTeamId: transferData.toTeamId.trim()
      });

      setShowTransferModal(false);
      setSelectedPlayer(null);
      loadData();
    } catch (err: any) {
      setError(err?.message || "Erro ao transferir jogador");
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingPlayer(null);
    setFormData({ name: "", number: "", position: "", heightCm: "", weightKg: "", photoUrl: "", teamId: "", games: "", season: "", points: "", rebounds: "", assists: "" });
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
        <h2>Gerenciar Jogadores</h2>
        <button
          className="btn btn-primary"
          onClick={() => setShowForm(true)}
        >
          + Novo Jogador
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
              {editingPlayer ? "Editar Jogador" : "Novo Jogador"}
            </h5>
          </div>
          <div className="card-body">
            <form onSubmit={handleSubmit}>
              <div className="row">
                <div className="col-md-6 mb-3">
                  <label className="form-label">Nome do Jogador</label>
                  <input
                    type="text"
                    className="form-control"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="col-md-3 mb-3">
                  <label className="form-label">Número</label>
                  <select
                    className="form-select"
                    name="number"
                    value={formData.number}
                    onChange={handleInputChange}
                  >
                    <option value="">Selecione</option>
                    <option value="00">00</option>
                    <option value="0">0</option>
                    <option value="1">1</option>
                    <option value="2">2</option>
                    <option value="3">3</option>
                    <option value="4">4</option>
                    <option value="5">5</option>
                    <option value="6">6</option>
                    <option value="7">7</option>
                    <option value="8">8</option>
                    <option value="9">9</option>
                    <option value="10">10</option>
                    <option value="11">11</option>
                    <option value="12">12</option>
                    <option value="13">13</option>
                    <option value="14">14</option>
                    <option value="15">15</option>
                    <option value="16">16</option>
                    <option value="17">17</option>
                    <option value="18">18</option>
                    <option value="19">19</option>
                    <option value="20">20</option>
                    <option value="21">21</option>
                    <option value="22">22</option>
                    <option value="23">23</option>
                    <option value="24">24</option>
                    <option value="25">25</option>
                    <option value="26">26</option>
                    <option value="27">27</option>
                    <option value="28">28</option>
                    <option value="29">29</option>
                    <option value="30">30</option>
                    <option value="31">31</option>
                    <option value="32">32</option>
                    <option value="33">33</option>
                    <option value="34">34</option>
                    <option value="35">35</option>
                    <option value="36">36</option>
                    <option value="37">37</option>
                    <option value="38">38</option>
                    <option value="39">39</option>
                    <option value="40">40</option>
                    <option value="41">41</option>
                    <option value="42">42</option>
                    <option value="43">43</option>
                    <option value="44">44</option>
                    <option value="45">45</option>
                    <option value="46">46</option>
                    <option value="47">47</option>
                    <option value="48">48</option>
                    <option value="49">49</option>
                    <option value="50">50</option>
                    <option value="51">51</option>
                    <option value="52">52</option>
                    <option value="53">53</option>
                    <option value="54">54</option>
                    <option value="55">55</option>
                    <option value="56">56</option>
                    <option value="57">57</option>
                    <option value="58">58</option>
                    <option value="59">59</option>
                    <option value="60">60</option>
                    <option value="61">61</option>
                    <option value="62">62</option>
                    <option value="63">63</option>
                    <option value="64">64</option>
                    <option value="65">65</option>
                    <option value="66">66</option>
                    <option value="67">67</option>
                    <option value="68">68</option>
                    <option value="69">69</option>
                    <option value="70">70</option>
                    <option value="71">71</option>
                    <option value="72">72</option>
                    <option value="73">73</option>
                    <option value="74">74</option>
                    <option value="75">75</option>
                    <option value="76">76</option>
                    <option value="77">77</option>
                    <option value="78">78</option>
                    <option value="79">79</option>
                    <option value="80">80</option>
                    <option value="81">81</option>
                    <option value="82">82</option>
                    <option value="83">83</option>
                    <option value="84">84</option>
                    <option value="85">85</option>
                    <option value="86">86</option>
                    <option value="87">87</option>
                    <option value="88">88</option>
                    <option value="89">89</option>
                    <option value="90">90</option>
                    <option value="91">91</option>
                    <option value="92">92</option>
                    <option value="93">93</option>
                    <option value="94">94</option>
                    <option value="95">95</option>
                    <option value="96">96</option>
                    <option value="97">97</option>
                    <option value="98">98</option>
                    <option value="99">99</option>
                  </select>
                </div>
                <div className="col-md-3 mb-3">
                  <label className="form-label">Posição</label>
                  <select
                    className="form-select"
                    name="position"
                    value={formData.position}
                    onChange={handleInputChange}
                  >
                    <option value="">Selecione</option>
                    <option value="PG">PG - Armador</option>
                    <option value="SG">SG - Ala-armador</option>
                    <option value="SF">SF - Ala</option>
                    <option value="PF">PF - Ala-pivô</option>
                    <option value="C">C - Pivô</option>
                  </select>
                </div>
                <div className="col-md-3 mb-3">
                  <label className="form-label">Altura (cm)</label>
                  <input
                    type="number"
                    className="form-control"
                    name="heightCm"
                    value={formData.heightCm}
                    onChange={handleInputChange}
                    min="150"
                    max="250"
                  />
                </div>
                <div className="col-md-3 mb-3">
                  <label className="form-label">Peso (kg)</label>
                  <input
                    type="number"
                    className="form-control"
                    name="weightKg"
                    value={formData.weightKg}
                    onChange={handleInputChange}
                    min="50"
                    max="200"
                  />
                </div>
                <div className="col-md-6 mb-3">
                  <label className="form-label">Time</label>
                  <select
                    className="form-select"
                    name="teamId"
                    value={formData.teamId}
                    onChange={handleInputChange}
                  >
                    <option value="">Sem time</option>
                    {teams.map(team => (
                      <option key={team.id} value={team.id}>
                        {team.name} ({team.abbreviation})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-12 mb-3">
                  <label className="form-label">URL da Foto</label>
                  <input
                    type="url"
                    className="form-control"
                    name="photoUrl"
                    value={formData.photoUrl}
                    onChange={handleInputChange}
                  />
                </div>
                {/* Estatísticas da última temporada (opcionais) */}
                <div className="col-md-3 mb-3">
                  <label className="form-label">Temporada (ex.: 2023-24)</label>
                  <input
                    type="text"
                    className="form-control"
                    name="season"
                    value={formData.season}
                    onChange={handleInputChange}
                    placeholder="2023-24"
                  />
                </div>
                <div className="col-md-3 mb-3">
                  <label className="form-label">Jogos</label>
                  <input
                    type="number"
                    className="form-control"
                    name="games"
                    value={formData.games}
                    onChange={handleInputChange}
                    min="0"
                    max="82"
                  />
                </div>
                <div className="col-md-3 mb-3">
                  <label className="form-label">PPG (Pontos por jogo)</label>
                  <input
                    type="number"
                    step="0.1"
                    className="form-control"
                    name="points"
                    value={formData.points}
                    onChange={handleInputChange}
                    min="0"
                  />
                </div>
                <div className="col-md-3 mb-3">
                  <label className="form-label">RPG (Rebotes por jogo)</label>
                  <input
                    type="number"
                    step="0.1"
                    className="form-control"
                    name="rebounds"
                    value={formData.rebounds}
                    onChange={handleInputChange}
                    min="0"
                  />
                </div>
                <div className="col-md-3 mb-3">
                  <label className="form-label">APG (Assistências por jogo)</label>
                  <input
                    type="number"
                    step="0.1"
                    className="form-control"
                    name="assists"
                    value={formData.assists}
                    onChange={handleInputChange}
                    min="0"
                  />
                </div>
              </div>
              <div className="d-flex gap-2">
                <button type="submit" className="btn btn-success">
                  {editingPlayer ? "Atualizar" : "Criar"}
                </button>
                <button type="button" className="btn btn-secondary" onClick={handleCancel}>
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Lista de Jogadores */}
      <div className="table-responsive">
        <table className="table table-striped">
          <thead>
            <tr>
              <th>Foto</th>
              <th>Nome</th>
              <th>Número</th>
              <th>Posição</th>
              <th>Time</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {players.map((player) => (
              <tr key={player.id}>
                <td>
                  {player.photoUrl ? (
                    <img
                      src={player.photoUrl}
                      alt={player.name}
                      width="40"
                      height="40"
                      className="rounded"
                      style={{ objectFit: "cover" }}
                    />
                  ) : (
                    <div className="bg-light rounded d-flex align-items-center justify-content-center" style={{ width: 40, height: 40 }}>
                      <small className="text-muted">-</small>
                    </div>
                  )}
                </td>
                <td>
                  <div>
                    <div className="fw-bold">{player.name}</div>
                    {(player.heightCm || player.weightKg) && (
                      <small className="text-muted">
                        {player.heightCm && `${player.heightCm}cm`}
                        {player.heightCm && player.weightKg && " • "}
                        {player.weightKg && `${player.weightKg}kg`}
                      </small>
                    )}
                  </div>
                </td>
                <td>{player.number || "-"}</td>
                <td>{player.position || "-"}</td>
                <td>
                  {player.team ? (
                    <span className="badge bg-primary">
                      {player.team.name} ({player.team.abbreviation})
                    </span>
                  ) : (
                    <span className="text-muted">Sem time</span>
                  )}
                </td>
                <td>
                  <div className="btn-group btn-group-sm">
                    <button
                      className="btn btn-outline-primary"
                      onClick={() => handleEdit(player)}
                    >
                      Editar
                    </button>
                    <button
                      className="btn btn-outline-warning"
                      onClick={() => handleTransfer(player)}
                    >
                      Transferir
                    </button>
                    <button
                      className="btn btn-outline-danger"
                      onClick={() => handleDelete(player.id)}
                    >
                      Excluir
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {players.length === 0 && (
        <div className="text-center py-5">
          <p className="text-muted">Nenhum jogador cadastrado.</p>
        </div>
      )}

      {/* Modal de Transferência */}
      {showTransferModal && selectedPlayer && (
        <div className="modal show d-block" style={{ backgroundColor: "rgba(0,0,0,0.5)" }}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Transferir Jogador</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowTransferModal(false)}
                ></button>
              </div>
              <form onSubmit={handleTransferSubmit}>
                <div className="modal-body">
                  <p>
                    Transferir <strong>{selectedPlayer.name}</strong> para:
                  </p>
                  <div className="mb-3">
                    <label className="form-label">Novo Time</label>
                    <select
                      className="form-select"
                      name="toTeamId"
                      value={transferData.toTeamId}
                      onChange={(e) => setTransferData({ toTeamId: e.target.value })}
                      required
                    >
                      <option value="">Selecione o time</option>
                      {teams
                        .filter(team => team.id !== selectedPlayer.team?.id)
                        .map(team => (
                          <option key={team.id} value={team.id}>
                            {team.name} ({team.abbreviation})
                          </option>
                        ))}
                    </select>
                  </div>
                </div>
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setShowTransferModal(false)}
                  >
                    Cancelar
                  </button>
                  <button type="submit" className="btn btn-warning">
                    Transferir
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

