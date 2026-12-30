import { useEffect, useState } from 'preact/hooks';

type Entry = {
  name: string;
  url?: string;
};

type Props = {
  onKeyRef: { current: (key: string) => void };
};

const LINKEDIN = 'https://www.linkedin.com/in/nariedel/';

const ENTRIES: Entry[] = [
  { name: 'AI first' },
  { name: 'agentic programming' },
  { name: 'product ownership' },
  { name: 'software engineer' },
  { name: 'full stack' },
  { name: 'LinkedIn', url: LINKEDIN },
];

function openLinkedIn() {
  window.open(LINKEDIN, '_blank', 'noopener,noreferrer');
}

export function SkillsApp({ onKeyRef }: Props) {
  const [selected, setSelected] = useState(0);
  const entry = ENTRIES[selected];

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
        {ENTRIES.map((item, index) => (
          <li key={item.name}>
            <button
              type="button"
              class={index === selected ? 'sel' : ''}
              onClick={() => {
                if (index === selected && item.url) {
                  openLinkedIn();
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
    </div>
  );
}
