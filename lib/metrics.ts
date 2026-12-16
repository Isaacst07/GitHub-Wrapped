export type GithubUser = {
  login: string;
  name: string | null;
  avatar_url: string;
  followers: number;
  public_repos: number;
};

export type GithubRepo = {
  name: string;
  full_name: string;
  html_url: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
};

export type GithubEvent = {
  type: string;
  created_at: string;
};

export type WrappedMetrics = {
  usuario: string;
  nome: string | null;
  avatarUrl: string;
  ano: number;
  numeros: {
    repositorios: number;
    seguidores: number;
    estrelas: number;
  };
  linguagens: { nome: string; quantidade: number }[];
  destaque: {
    nome: string;
    descricao: string | null;
    url: string;
    estrelas: number;
  } | null;
  ritmo: {
    diaSemana: string;
    faixaHorario: string;
    baseadoEm: number;
  } | null;
};

const DIAS_SEMANA = [
  "domingo",
  "segunda-feira",
  "terça-feira",
  "quarta-feira",
  "quinta-feira",
  "sexta-feira",
  "sábado",
];

const FAIXAS_HORARIO = [
  { nome: "Madrugada (0h–6h)", inicio: 0, fim: 6 },
  { nome: "Manhã (6h–12h)", inicio: 6, fim: 12 },
  { nome: "Tarde (12h–18h)", inicio: 12, fim: 18 },
  { nome: "Noite (18h–24h)", inicio: 18, fim: 24 },
] as const;

function faixaHorariaDaHora(hora: number): string {
  const faixa = FAIXAS_HORARIO.find((f) => hora >= f.inicio && hora < f.fim);
  return faixa?.nome ?? FAIXAS_HORARIO[0].nome;
}

function maisFrequente<T>(valores: T[]): T {
  const contagem = new Map<T, number>();
  for (const valor of valores) {
    contagem.set(valor, (contagem.get(valor) ?? 0) + 1);
  }
  let melhor = valores[0];
  let melhorContagem = 0;
  for (const [valor, qtd] of contagem) {
    if (qtd > melhorContagem) {
      melhor = valor;
      melhorContagem = qtd;
    }
  }
  return melhor;
}

export function calcularMetricas(
  user: GithubUser,
  repos: GithubRepo[],
  events: GithubEvent[],
): WrappedMetrics {
  const estrelas = repos.reduce((total, repo) => total + repo.stargazers_count, 0);

  const contagemLinguagens = new Map<string, number>();
  for (const repo of repos) {
    if (!repo.language) continue;
    contagemLinguagens.set(repo.language, (contagemLinguagens.get(repo.language) ?? 0) + 1);
  }
  const linguagens = [...contagemLinguagens.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([nome, quantidade]) => ({ nome, quantidade }));

  const repoDestaque = repos.reduce<GithubRepo | null>((atual, repo) => {
    if (!atual || repo.stargazers_count > atual.stargazers_count) return repo;
    return atual;
  }, null);

  const destaque = repoDestaque
    ? {
        nome: repoDestaque.name,
        descricao: repoDestaque.description,
        url: repoDestaque.html_url,
        estrelas: repoDestaque.stargazers_count,
      }
    : null;

  let ritmo: WrappedMetrics["ritmo"] = null;
  if (events.length > 0) {
    const dias = events.map((e) => new Date(e.created_at).getUTCDay());
    const horas = events.map((e) => new Date(e.created_at).getUTCHours());
    const diaSemana = DIAS_SEMANA[maisFrequente(dias)];
    const faixaHorario = faixaHorariaDaHora(maisFrequente(horas));
    ritmo = { diaSemana, faixaHorario, baseadoEm: events.length };
  }

  return {
    usuario: user.login,
    nome: user.name,
    avatarUrl: user.avatar_url,
    ano: new Date().getFullYear(),
    numeros: {
      repositorios: user.public_repos,
      seguidores: user.followers,
      estrelas,
    },
    linguagens,
    destaque,
    ritmo,
  };
}
