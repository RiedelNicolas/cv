import { useCallback, useEffect, useRef, useState } from 'preact/hooks';
import { DeployApp } from './DeployApp';
import { GraderApp } from './GraderApp';
import { SnakeApp } from './SnakeApp';
import { beep, keyTone } from './sound';
import { useMedia } from './useMedia';
import './phone.css';

type View = 'home' | 'grader' | 'deploy' | 'snake';

const APPS: { id: Exclude<View, 'home'>; label: string; key: string }[] = [
  { id: 'grader', label: 'Auto-grader', key: '1' },
  { id: 'deploy', label: 'Ship', key: '2' },
  { id: 'snake', label: 'Snake', key: '3' },
];

const KEYS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['*', '0', '#'],
] as const;

const KEY_HINT: Record<string, string> = {
  '2': 'abc', '3': 'def', '4': 'ghi', '5': 'jkl',
  '6': 'mno', '7': 'pqrs', '8': 'tuv', '9': 'wxyz',
  '*': '+', '0': '␣', '#': '♪',
};

function mapKeyboard(event: KeyboardEvent): string | null {
  if (event.key >= '0' && event.key <= '9') return event.key;
  if (event.key === '*' || event.key === '#') return event.key;
  if (event.key === 'ArrowUp') return 'up';
  if (event.key === 'ArrowDown') return 'down';
  if (event.key === 'ArrowLeft') return 'left';
  if (event.key === 'ArrowRight') return 'right';
  if (event.key === 'Enter' || event.key === ' ') return 'ok';
  if (event.key === 'Escape' || event.key === 'Backspace') return 'back';
  return null;
}

export function Phone() {
  const reducedMotion = useMedia('(prefers-reduced-motion: reduce)');
  const [view, setView] = useState<View>('home');
  const [selected, setSelected] = useState(0);
  const [soundOn, setSoundOn] = useState(false);
  const appKey = useRef<(key: string) => void>(() => {});
  const rootRef = useRef<HTMLDivElement>(null);

  const playKey = useCallback((key: string) => {
    if (soundOn) keyTone(key);
  }, [soundOn]);

  const goHome = useCallback(() => setView('home'), []);

  const openApp = useCallback((id: Exclude<View, 'home'>) => {
    setView(id);
  }, []);

  const handleKey = useCallback((key: string) => {
    playKey(key);

    if (key === '#' ) {
      setSoundOn((on) => {
        const next = !on;
        if (next) beep(880, 80, 0.04);
        return next;
      });
      return;
    }

    if (key === '*' || key === 'back') {
      if (view !== 'home') goHome();
      return;
    }

    if (view === 'home') {
      if (key === 'up') {
        setSelected((i) => (i + APPS.length - 1) % APPS.length);
        return;
      }
      if (key === 'down') {
        setSelected((i) => (i + 1) % APPS.length);
        return;
      }
      if (key === 'ok' || key === '5') {
        openApp(APPS[selected].id);
        return;
      }
      const match = APPS.find((app) => app.key === key);
      if (match) {
        openApp(match.id);
        const index = APPS.indexOf(match);
        setSelected(index);
      }
      return;
    }

    appKey.current(key);
  }, [goHome, openApp, playKey, selected, view]);

  useEffect(() => {
    const node = rootRef.current;
    if (!node) return;
    const onKeyDown = (event: KeyboardEvent) => {
      const mapped = mapKeyboard(event);
      if (!mapped) return;
      const target = event.target as HTMLElement;
      if (target.closest('button') && (event.key === 'Enter' || event.key === ' ')) return;
      event.preventDefault();
      handleKey(mapped);
    };
    node.addEventListener('keydown', onKeyDown);
    return () => node.removeEventListener('keydown', onKeyDown);
  }, [handleKey]);

  const onBeep = useCallback((freq: number) => {
    if (soundOn) beep(freq, 60, 0.035);
  }, [soundOn]);

  const softLeft = view === 'home' ? 'Open' : 'OK';
  const softRight = view === 'home' ? (soundOn ? 'Mute' : 'Sound') : 'Back';

  return (
    <div
      class={'handset' + (reducedMotion ? ' reduce-motion' : '')}
      ref={rootRef}
      tabIndex={0}
      role="application"
      aria-label="Pixel phone. Use the keypad, or the keyboard after focusing the phone."
      onPointerDown={() => rootRef.current?.focus({ preventScroll: true })}
    >
      <div class="handset-rail left" aria-hidden="true" />
      <div class="handset-rail right" aria-hidden="true" />

      <div class="handset-face">
      <div class="handset-ear" aria-hidden="true">
        <span class="ear-slot" />
        <span class="ear-slot" />
      </div>

      <div class="screen-bezel">
      <div class="handset-screen">
        <div class="lcd-chrome" aria-hidden="true">
          <span class="lcd-signal">▮▮▯</span>
          <span class="lcd-clock">NR</span>
          <span class="lcd-batt">{soundOn ? '♪' : '▮▮▮'}</span>
        </div>
        <div class="lcd-body">
          {view === 'home' && (
            <div class="lcd-app">
              <div class="lcd-title">PIXEL</div>
              <div class="lcd-sub">pick an app</div>
              <ul class="lcd-menu">
                {APPS.map((app, i) => (
                  <li key={app.id}>
                    <button
                      type="button"
                      class={i === selected ? 'sel' : ''}
                      onClick={() => {
                        setSelected(i);
                        playKey(app.key);
                        openApp(app.id);
                      }}
                    >
                      {i === selected ? '▸' : ' '} {app.key} {app.label}
                    </button>
                  </li>
                ))}
              </ul>
              <div class="lcd-hint"># sound {soundOn ? 'on' : 'off'}</div>
            </div>
          )}
          {view === 'grader' && <GraderApp reducedMotion={reducedMotion} onKeyRef={appKey} />}
          {view === 'deploy' && <DeployApp reducedMotion={reducedMotion} onKeyRef={appKey} />}
          {view === 'snake' && (
            <SnakeApp
              reducedMotion={reducedMotion}
              soundOn={soundOn}
              onBeep={onBeep}
              onKeyRef={appKey}
            />
          )}
        </div>
        <div class="lcd-soft" aria-hidden="true">
          <span>{softLeft}</span>
          <span>{softRight}</span>
        </div>
      </div>
      </div>

      <div class="handset-controls">
        <button type="button" class="ctrl-key" aria-label={softLeft} onClick={() => handleKey('ok')}>
          <svg class="call-icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6.6 3.2c.7-.3 1.5 0 1.8.7l1.2 2.7c.3.6.1 1.4-.4 1.8L8 9.6c.8 2.2 2.5 3.9 4.7 4.7l1.2-1.2c.4-.5 1.2-.7 1.8-.4l2.7 1.2c.7.3 1 1.1.7 1.8l-.8 1.8c-.3.7-1 1.1-1.8 1C9.8 18.2 5.8 14.2 4.5 7.5c-.1-.8.3-1.5 1-1.8l1.1-.5z" />
          </svg>
        </button>
        <button type="button" class="ctrl-key navi-key" aria-label="Select" onClick={() => handleKey('ok')}>
          <span class="navi-dash" aria-hidden="true" />
        </button>
        <button type="button" class="ctrl-key" aria-label="Up" onClick={() => handleKey('up')}>
          <span class="chev up" aria-hidden="true" />
        </button>
        <button type="button" class="ctrl-key" aria-label="Back" onClick={() => handleKey('back')}>
          C
        </button>
        <button type="button" class="ctrl-key" aria-label="Down" onClick={() => handleKey('down')}>
          <span class="chev down" aria-hidden="true" />
        </button>
      </div>

      <div class="handset-pad" role="group" aria-label="Keypad">
        {KEYS.map((row) => (
          <div class="pad-row" key={row.join('')}>
            {row.map((key) => (
              <button
                key={key}
                type="button"
                class={'pad-key' + (key === '3' || key === '6' || key === '9' || key === '#' ? ' flip' : '')}
                aria-label={key === '*' ? 'Back' : key === '#' ? 'Sound' : `Key ${key}`}
                onClick={() => handleKey(key)}
              >
                <span class="pad-digit">{key}</span>
                {KEY_HINT[key] && <span class="pad-letters">{KEY_HINT[key]}</span>}
              </button>
            ))}
          </div>
        ))}
      </div>
      </div>
    </div>
  );
}

export default Phone;
