import { useEffect, useState } from 'preact/hooks';
import { experience, profile } from '../experience';

type Props = {
  onKeyRef: { current: (key: string) => void };
};

const PAGES = [
  { kind: 'intro' as const },
  ...experience.map((item) => ({ kind: 'role' as const, ...item })),
];

export function CvApp({ onKeyRef }: Props) {
  const [page, setPage] = useState(0);

  useEffect(() => {
    onKeyRef.current = (key: string) => {
      if (key === 'up') setPage((value) => Math.max(0, value - 1));
      if (key === 'down') setPage((value) => Math.min(PAGES.length - 1, value + 1));
    };
  }, [onKeyRef]);

  const current = PAGES[page];

  return (
    <div class="lcd-app">
      <div class="lcd-title">CV {page + 1}/{PAGES.length}</div>
      {current.kind === 'intro' ? (
        <div class="lcd-cv">
          <div class="lcd-cv-name">{profile.name}</div>
          <div>{profile.title}</div>
          <div class="lcd-hint">down for roles</div>
        </div>
      ) : (
        <div class="lcd-cv">
          <div class="lcd-cv-name">{current.role}</div>
          <div>{current.company}</div>
          <div class="lcd-cv-dates">{current.dates}</div>
        </div>
      )}
    </div>
  );
}
