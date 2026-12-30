import { useEffect, useState } from 'preact/hooks';

type Repo = {
  name: string;
  description: string;
  url: string;
};

type Props = {
  onKeyRef: { current: (key: string) => void };
};

const REPOS_URL = 'https://api.github.com/users/RiedelNicolas/repos?per_page=100&type=owner&sort=updated';

function nextPage(link: string | null): string | null {
  if (!link) return null;
  const match = link.split(',').map((part) => part.trim()).find((part) => part.endsWith('rel="next"'));
  const url = match?.match(/<([^>]+)>/);
  return url?.[1] ?? null;
}

async function loadRepos(): Promise<Repo[]> {
  const repos: Repo[] = [];
  let url: string | null = REPOS_URL;
  while (url) {
    const response = await fetch(url, { headers: { Accept: 'application/vnd.github+json' } });
    if (!response.ok) throw new Error('GitHub request failed');
    const page = (await response.json()) as Array<{
      name: string;
      description: string | null;
      html_url: string;
      fork: boolean;
      private: boolean;
    }>;
    for (const repo of page) {
      if (repo.fork || repo.private) continue;
      repos.push({
        name: repo.name,
        description: repo.description?.trim() ?? '',
        url: repo.html_url,
      });
    }
    url = nextPage(response.headers.get('Link'));
  }
  return repos;
}

export function ProjectsApp({ onKeyRef }: Props) {
  const [repos, setRepos] = useState<Repo[] | null>(null);
  const [error, setError] = useState(false);
  const [selected, setSelected] = useState(0);

  useEffect(() => {
    let cancelled = false;
    loadRepos()
      .then((list) => {
        if (!cancelled) setRepos(list);
      })
      .catch(() => {
        if (!cancelled) setError(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const openSelected = () => {
    const repo = repos?.[selected];
    if (!repo) return;
    window.open(repo.url, '_blank', 'noopener,noreferrer');
  };

  useEffect(() => {
    onKeyRef.current = (key: string) => {
      if (!repos || repos.length === 0) return;
      if (key === 'up') setSelected((index) => (index + repos.length - 1) % repos.length);
      if (key === 'down') setSelected((index) => (index + 1) % repos.length);
      if (key === 'ok' || key === '5') openSelected();
    };
  });

  if (error) {
    return (
      <div class="lcd-app">
        <div class="lcd-title">GITHUB</div>
        <div class="lcd-sub">Could not load repos</div>
      </div>
    );
  }

  if (!repos) {
    return (
      <div class="lcd-app">
        <div class="lcd-title">GITHUB</div>
        <div class="lcd-sub">Loading repos…</div>
      </div>
    );
  }

  if (repos.length === 0) {
    return (
      <div class="lcd-app">
        <div class="lcd-title">GITHUB</div>
        <div class="lcd-sub">No public repos</div>
      </div>
    );
  }

  const repo = repos[selected];

  return (
    <div class="lcd-app">
      <div class="lcd-title">GITHUB {selected + 1}/{repos.length}</div>
      <button
        type="button"
        class="lcd-repo"
        onClick={() => window.open(repo.url, '_blank', 'noopener,noreferrer')}
      >
        {repo.name}
      </button>
      <div class="lcd-desc">{repo.description || 'No description on GitHub'}</div>
      <div class="lcd-hint">up down · select opens</div>
    </div>
  );
}
