import { useEffect, useRef, useState } from 'preact/hooks';

const STABLE = '3.1.0';
const NEXT = '3.2.0';
const DEVICES = 8;

type Phase = 'idle' | 'rolling' | 'live' | 'sick' | 'rolling-back';

type Props = {
  reducedMotion: boolean;
  onKeyRef: { current: (key: string) => void };
};

export function DeployApp({ reducedMotion, onKeyRef }: Props) {
  const [phase, setPhase] = useState<Phase>('idle');
  const [filled, setFilled] = useState(0);
  const [version, setVersion] = useState(STABLE);
  const timer = useRef<number>(0);

  const clear = () => window.clearTimeout(timer.current);

  const tickFill = (n: number, target: number, done: () => void) => {
    setFilled(n);
    if (n >= target) {
      done();
      return;
    }
    timer.current = window.setTimeout(() => tickFill(n + 1, target, done), reducedMotion ? 0 : 160);
  };

  const ship = () => {
    if (phase !== 'idle') return;
    clear();
    setPhase('rolling');
    setVersion(NEXT);
    if (reducedMotion) {
      setFilled(DEVICES);
      setPhase('live');
      return;
    }
    tickFill(1, DEVICES, () => setPhase('live'));
  };

  const inject = () => {
    if (phase !== 'live') return;
    setPhase('sick');
  };

  const rollback = () => {
    if (phase !== 'live' && phase !== 'sick' && phase !== 'rolling') return;
    clear();
    setPhase('rolling-back');
    if (reducedMotion) {
      setFilled(0);
      setVersion(STABLE);
      setPhase('idle');
      return;
    }
    const rewind = (n: number) => {
      setFilled(n);
      if (n <= 0) {
        setVersion(STABLE);
        setPhase('idle');
        return;
      }
      timer.current = window.setTimeout(() => rewind(n - 1), 120);
    };
    rewind(filled || DEVICES);
  };

  useEffect(() => {
    onKeyRef.current = (key: string) => {
      if (key === '1' || ((key === 'ok' || key === '5') && phase === 'idle')) ship();
      if (key === '2') inject();
      if (key === '3' || ((key === 'ok' || key === '5') && (phase === 'sick' || phase === 'live'))) rollback();
    };
  });

  useEffect(() => {
    if (phase !== 'live') return;
    const id = window.setTimeout(() => setPhase('sick'), reducedMotion ? 500 : 1600);
    return () => window.clearTimeout(id);
  }, [phase, reducedMotion]);

  useEffect(() => () => clear(), []);

  const health =
    phase === 'idle' ? 'healthy'
    : phase === 'rolling' ? 'rolling out'
    : phase === 'live' ? 'watching'
    : phase === 'sick' ? 'errors up'
    : 'restoring';

  const hint =
    phase === 'idle' ? '1 ship v' + NEXT
    : phase === 'rolling' ? 'sending update…'
    : phase === 'live' ? '2 inject bug  3 rollback'
    : phase === 'sick' ? '3 rollback now'
    : 'rolling back…';

  return (
    <div class="lcd-app">
      <div class="lcd-title">SHIP</div>
      <div class="lcd-sub">campus-notes</div>
      <div class="lcd-row">
        <span>live</span>
        <span>v{version}</span>
      </div>
      <div class={'lcd-row' + (phase === 'sick' ? ' fail' : phase === 'idle' ? ' pass' : '')}>
        <span>health</span>
        <span>{health}</span>
      </div>
      <div class="device-grid" aria-hidden="true">
        {Array.from({ length: DEVICES }, (_, i) => (
          <span key={i} class={'device' + (i < filled ? ' on' : '') + (phase === 'sick' && i < filled ? ' sick' : '')} />
        ))}
      </div>
      <div class="lcd-status" aria-live="polite">{hint}</div>
    </div>
  );
}
