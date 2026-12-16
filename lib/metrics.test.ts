import { describe, expect, it } from "vitest";
import { calcularMetricas, type GithubEvent, type GithubRepo, type GithubUser } from "@/lib/metrics";

const user: GithubUser = {
  login: "octocat",
  name: "The Octocat",
  avatar_url: "https://example.com/avatar.png",
  followers: 42,
  public_repos: 2,
};

function repo(overrides: Partial<GithubRepo>): GithubRepo {
  return {
    name: "repo",
    full_name: "octocat/repo",
    html_url: "https://github.com/octocat/repo",
    description: null,
    language: null,
    stargazers_count: 0,
    ...overrides,
  };
}

function event(created_at: string): GithubEvent {
  return { type: "PushEvent", created_at };
}

describe("calcularMetricas", () => {
  it("soma repositórios, seguidores e total de estrelas", () => {
    const repos = [repo({ stargazers_count: 10 }), repo({ stargazers_count: 5 })];
    const m = calcularMetricas(user, repos, []);
    expect(m.numeros).toEqual({ repositorios: 2, seguidores: 42, estrelas: 15 });
  });

  it("calcula as 5 linguagens mais usadas, ignorando repositórios sem linguagem", () => {
    const repos = [
      repo({ language: "TypeScript" }),
      repo({ language: "TypeScript" }),
      repo({ language: "Python" }),
      repo({ language: null }),
      repo({ language: "Go" }),
      repo({ language: "Rust" }),
      repo({ language: "Java" }),
      repo({ language: "C" }),
    ];
    const m = calcularMetricas(user, repos, []);
    expect(m.linguagens).toHaveLength(5);
    expect(m.linguagens[0]).toEqual({ nome: "TypeScript", quantidade: 2 });
  });

  it("escolhe o repositório com mais estrelas como destaque", () => {
    const repos = [
      repo({ name: "a", stargazers_count: 3 }),
      repo({ name: "b", stargazers_count: 30, description: "o melhor", html_url: "https://github.com/octocat/b" }),
    ];
    const m = calcularMetricas(user, repos, []);
    expect(m.destaque).toEqual({
      nome: "b",
      descricao: "o melhor",
      url: "https://github.com/octocat/b",
      estrelas: 30,
    });
  });

  it("retorna destaque nulo quando não há repositórios", () => {
    const m = calcularMetricas(user, [], []);
    expect(m.destaque).toBeNull();
    expect(m.linguagens).toEqual([]);
  });

  it("calcula o dia da semana e a faixa de horário com mais eventos", () => {
    // Todos na mesma quarta-feira (2026-01-07), à tarde (14h e 15h UTC).
    const events = [event("2026-01-07T14:00:00Z"), event("2026-01-07T15:30:00Z"), event("2026-01-08T02:00:00Z")];
    const m = calcularMetricas(user, [], events);
    expect(m.ritmo).toEqual({ diaSemana: "quarta-feira", faixaHorario: "Tarde (12h–18h)", baseadoEm: 3 });
  });

  it("retorna ritmo nulo quando não há eventos", () => {
    const m = calcularMetricas(user, [], []);
    expect(m.ritmo).toBeNull();
  });
});
