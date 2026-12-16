import { cacheLife } from "next/cache";
import type { GithubEvent, GithubRepo, GithubUser } from "@/lib/metrics";

const GITHUB_API = "https://api.github.com";

export class GithubRateLimitError extends Error {
  constructor() {
    super("Limite de requisições da API do GitHub foi excedido. Tente novamente em instantes.");
    this.name = "GithubRateLimitError";
  }
}

function headers(): HeadersInit {
  const token = process.env.GITHUB_TOKEN;
  return {
    Accept: "application/vnd.github+json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function githubFetch(path: string): Promise<Response> {
  const res = await fetch(`${GITHUB_API}${path}`, { headers: headers() });
  if (res.status === 403 || res.status === 429) {
    throw new GithubRateLimitError();
  }
  return res;
}

export async function getGithubUser(username: string): Promise<GithubUser | null> {
  "use cache";
  cacheLife("hours");

  const res = await githubFetch(`/users/${encodeURIComponent(username)}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Falha ao buscar usuário do GitHub (status ${res.status})`);
  return res.json();
}

export async function getGithubRepos(username: string): Promise<GithubRepo[]> {
  "use cache";
  cacheLife("hours");

  const res = await githubFetch(`/users/${encodeURIComponent(username)}/repos?per_page=100`);
  if (res.status === 404) return [];
  if (!res.ok) throw new Error(`Falha ao buscar repositórios do GitHub (status ${res.status})`);
  return res.json();
}

export async function getGithubEvents(username: string): Promise<GithubEvent[]> {
  "use cache";
  cacheLife("hours");

  const res = await githubFetch(`/users/${encodeURIComponent(username)}/events/public?per_page=100`);
  if (res.status === 404) return [];
  if (!res.ok) throw new Error(`Falha ao buscar eventos do GitHub (status ${res.status})`);
  return res.json();
}
