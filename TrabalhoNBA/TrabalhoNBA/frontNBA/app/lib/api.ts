"use client";

// Utilitário central de chamadas HTTP do front-end
// - Onde é usado: importado por todas as páginas que consomem a API
// - O que faz: configura baseURL do backend e monta headers com JWT quando existir

// Use variável de ambiente NEXT_PUBLIC_API_URL para configurar o endpoint do backend
// Ex.: NEXT_PUBLIC_API_URL=http://localhost:3000/api
const API_URL = typeof process !== "undefined" && process.env.NEXT_PUBLIC_API_URL
  ? process.env.NEXT_PUBLIC_API_URL
  : "http://localhost:3000/api"; // fallback

type JsonMethod = "GET" | "POST" | "PUT" | "DELETE";

export function getAuthHeaders(): Record<string, string> {
  // Lê o token salvo no login e inclui no header Authorization
  const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null;
  return token
    ? { "Content-Type": "application/json", Authorization: `Bearer ${token}` }
    : { "Content-Type": "application/json" };
}

export async function fetchJson<T>(path: string, init?: RequestInit): Promise<T> {
  // Faz fetch na API do backend já com baseURL
  const url = `${API_URL}${path}`;
  let resp: Response;
  try {
    resp = await fetch(url, init);
  } catch (networkErr: any) {
    console.error("Network error fetching", url, networkErr);
    throw new Error(`Network error ao chamar ${path}: ${networkErr?.message || networkErr}`);
  }

  // Sempre leia o corpo como texto (para poder mostrar JSON ou texto no erro)
  const bodyText = await resp.text();
  if (!resp.ok) {
    // Tenta formatar JSON, se possível
    let formatted = bodyText;
    try {
      const parsed = JSON.parse(bodyText);
      formatted = JSON.stringify(parsed);
    } catch (e) {
      // manter bodyText
    }
    console.error(`API error ${resp.status} calling ${url}:`, formatted);
    throw new Error(`Erro ${resp.status} ao chamar ${path}: ${formatted}`);
  }

  // Se chegou aqui, bodyText contém o JSON esperado
  try {
    return JSON.parse(bodyText) as T;
  } catch (e) {
    // fallback para quando não for JSON
    // @ts-ignore
    return bodyText as T;
  }
}

export async function fetchWithAuth<T>(path: string, method: JsonMethod = "GET", body?: unknown): Promise<T> {
  // Faz fetch incluindo o header Authorization quando houver token
  const headers = getAuthHeaders();
  const init: RequestInit = {
    method,
    headers,
    cache: "no-store",
  };
  if (body !== undefined) init.body = JSON.stringify(body);
  return fetchJson<T>(path, init);
}

// Função para verificar se usuário está autenticado
export function isAuthenticated(): boolean {
  return typeof window !== "undefined" && !!localStorage.getItem("auth_token");
}

// Função para fazer logout
export function logout() {
  if (typeof window !== "undefined") {
    localStorage.removeItem("auth_token");
  }
}

