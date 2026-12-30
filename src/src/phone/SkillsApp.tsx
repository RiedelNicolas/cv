import { useEffect, useState } from 'preact/hooks';

type Entry = {
  name: string;
  line: string;
  url?: string;
};

type Props = {
  onKeyRef: { current: (key: string) => void };
};

const LINKEDIN = 'https://www.linkedin.com/in/nariedel/';

const ENTRIES: Entry[] = [
  { name: 'React Native', line: 'Mendel, CV page' },
  { name: 'Java Spring Boot', line: 'Mendel, CV page' },
  { name: 'TypeScript', line: 'Creative Coefficient' },
  { name: 'React', line: 'Creative Coefficient' },
  { name: 'Node.js', line: 'Creative Coefficient' },
  { name: 'Oracle SQL', line: 'CV PDF' },
  { name: 'Oracle Forms', line: 'CV PDF' },
  { name: 'CI/CD', line: 'Mendel, CV PDF' },
  { name: 'OTA updates', line: 'Mendel, CV PDF' },
  { name: 'Automated testing', line: 'Mendel, CV PDF' },
  { name: 'Google Analytics', line: 'Mendel, CV PDF' },
  { name: 'Agile', line: 'Creative Coefficient' },
  { name: 'Full-stack', line: 'CV page and CV PDF' },
  { name: 'Spanish (native)', line: 'Languages, CV page' },
  { name: 'English (C1)', line: 'Languages, CV page' },
  { name: 'LinkedIn', line: 'linkedin.com/in/nariedel', url: LINKEDIN },
];

const VISIBLE = 4;

function openLinkedIn() {
  window.open(LINKEDIN, '_blank', 'noopener,noreferrer');
}

export function SkillsApp({ onKeyRef }: Props) {
  const [selected, setSelected] = useState(0);
  const entry = ENTRIES[selected];
  const windowStart = Math.min(
    Math.max(0, selected - 1),
    Math.max(0, ENTRIES.length - VISIBLE),
  );
  const visible = ENTRIES.slice(windowStart, windowStart + VISIBLE);

  useEffect(() => {
    onKeyRef.current = (key: string) => {
      if (key === 'up') setSelected((index) => (index + ENTRIES.length - 1) % ENTRIES.length);
      if (key === 'down') setSelected((index) => (index + 1) % ENTRIES.length);
      if ((key === 'ok' || key === '5') && entry.url) openLinkedIn();
    };
  }, [entry.url, onKeyRef]);

  return (
    <div class="lcd-app">
      <div class="lcd-title">SKILLS {selected + 1}/{ENTRIES.length}</div>
      <ul class="lcd-menu">
        {visible.map((item, index) => {
          const absolute = windowStart + index;
          return (
            <li key={item.name}>
              <button
                type="button"
                class={absolute === selected ? 'sel' : ''}
                onClick={() => {
                  if (absolute === selected && item.url) {
                    openLinkedIn();
                    return;
                  }
                  setSelected(absolute);
                }}
              >
                {absolute === selected ? '▸' : ' '} {item.name}
              </button>
            </li>
          );
        })}
      </ul>
      <div class="lcd-desc">{entry.line}</div>
    </div>
  );
}
