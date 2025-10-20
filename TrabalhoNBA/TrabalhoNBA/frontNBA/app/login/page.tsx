"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { fetchJson, isAuthenticated } from "@/app/lib/api";

// Página: Login de Usuário
// - Onde aparece: rota pública /login
// - O que faz: autentica usuário e redireciona para dashboard

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [formData, setFormData] = useState({
    email: "",
    password: ""
  });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Verifica se já está logado
  useEffect(() => {
    if (isAuthenticated()) {
      router.push("/dashboard");
    }
  }, [router]);

  // Mostra mensagem de sucesso do cadastro se existir
  useEffect(() => {
    const message = searchParams.get("message");
    if (message) {
      setError(null); // Limpa erros se houver mensagem de sucesso
    }
  }, [searchParams]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      // Chama POST /api/auth/login do backend
      const response = await fetchJson<{ access_token: string }>("/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password
        })
      });

      // Salva token e redireciona
      localStorage.setItem("auth_token", response.access_token);
      router.push("/dashboard");
    } catch (err: any) {
      setError(err?.message || "Erro ao fazer login");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5" style={{ maxWidth: 500 }}>
      <div className="card shadow">
        <div className="card-header bg-dark text-white">
          <h2 className="mb-0">Login</h2>
        </div>
        <div className="card-body p-4">
          {searchParams.get("message") && (
            <div className="alert alert-success" role="alert">
              {searchParams.get("message")}
            </div>
          )}

          {error && (
            <div className="alert alert-danger" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label htmlFor="email" className="form-label">E-mail</label>
              <input
                type="email"
                className="form-control"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="seu@email.com"
                required
              />
            </div>

            <div className="mb-4">
              <label htmlFor="password" className="form-label">Senha</label>
              <input
                type="password"
                className="form-control"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Digite sua senha"
                required
              />
            </div>

            <div className="d-grid gap-2">
              <button 
                type="submit" 
                className="btn btn-dark"
                disabled={loading}
              >
                {loading ? "Entrando..." : "Entrar"}
              </button>
            </div>
          </form>

          <div className="text-center mt-3">
            <p className="mb-0">
              Não tem uma conta?{" "}
              <a href="/register" className="text-decoration-none">Criar conta</a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
