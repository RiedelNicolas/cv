import { useEffect, useState } from 'preact/hooks';

type Project = {
  name: string;
  line: string;
  url: string;
};

type Props = {
  onKeyRef: { current: (key: string) => void };
};

const PROJECTS: Project[] = [
  {
    name: 'Button Box Phone',
    line: 'Sound-box landline',
    url: 'https://funnyphone.nriedel.com.ar/',
  },
  {
    name: 'Game Tracker',
    line: 'Video game log',
    url: 'https://gamelist.nriedel.com.ar/',
  },
  {
    name: 'Emoji Match-3',
    line: 'Emoji match-3',
    url: 'https://riedelnicolas.github.io/match3-emoji/',
  },
  {
    name: 'Planes',
    line: 'Three.js flying game',
    url: 'https://riedelnicolas.github.io/planes/',
  },
  {
    name: 'Visual Tools',
    line: 'In-browser image tools',
    url: 'https://riedelnicolas.github.io/VisualTools/',
  },
];

function openProject(url: string) {
  window.open(url, '_blank', 'noopener,noreferrer');
}

export function ProjectsApp({ onKeyRef }: Props) {
  const [selected, setSelected] = useState(0);
  const project = PROJECTS[selected];

  useEffect(() => {
    onKeyRef.current = (key: string) => {
      if (key === 'up') setSelected((index) => (index + PROJECTS.length - 1) % PROJECTS.length);
      if (key === 'down') setSelected((index) => (index + 1) % PROJECTS.length);
      if (key === 'ok' || key === '5') openProject(project.url);
    };
  }, [onKeyRef, project.url]);

  return (
    <div class="lcd-app">
      <div class="lcd-title">PROJECTS {selected + 1}/{PROJECTS.length}</div>
      <ul class="lcd-menu">
        {PROJECTS.map((item, index) => (
          <li key={item.url}>
            <button
              type="button"
              class={index === selected ? 'sel' : ''}
              onClick={() => {
                if (index === selected) {
                  openProject(item.url);
                  return;
                }
                setSelected(index);
              }}
            >
              {index === selected ? '▸' : ' '} {item.name}
            </button>
          </li>
        ))}
      </ul>
      <div class="lcd-desc">{project.line}</div>
    </div>
  );
}
