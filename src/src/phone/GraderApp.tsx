import { useEffect, useRef, useState } from 'preact/hooks';

const BUGGY = `def add(a, b):
    return a - b`;

const FIXED = `def add(a, b):
    return a + b`;

const TESTS = [
  { call: 'add(2, 3)', expect: '5' },
  { call: 'add(0, 1)', expect: '1' },
  { call: 'add(-1, 1)', expect: '0' },
];

type Phase = 'idle' | 'running' | 'failed' | 'ready' | 'passed';

type Props = {
  reducedMotion: boolean;
  onKeyRef: { current: (key: string) => void };
};

export function GraderApp({ reducedMotion, onKeyRef }: Props) {
  const [code, setCode] = useState(BUGGY);
  const [phase, setPhase] = useState<Phase>('idle');
  const [shown, setShown] = useState(0);
  const timer = useRef<number>(0);

  const fixed = code === FIXED;

  const runTests = () => {
    if (phase === 'running') return;
    window.clearTimeout(timer.current);
    setShown(0);
    setPhase('running');
    const step = reducedMotion ? 0 : 280;
    const reveal = (n: number) => {
      setShown(n);
      if (n < TESTS.length) {
        timer.current = window.setTimeout(() => reveal(n + 1), step);
      } else {
        setPhase(fixed ? 'passed' : 'failed');
      }
    };
    timer.current = window.setTimeout(() => reveal(1), step || 0);
    if (reducedMotion) {
      window.clearTimeout(timer.current);
      setShown(TESTS.length);
      setPhase(fixed ? 'passed' : 'failed');
    }
  };

  const applyFix = () => {
    if (fixed) return;
    setCode(FIXED);
    setShown(0);
    setPhase('ready');
  };

  useEffect(() => {
    onKeyRef.current = (key: string) => {
      if (key === '1' || key === 'ok' || key === '5') runTests();
      if (key === '2') applyFix();
    };
  });

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const hint =
    phase === 'idle' ? '1 submit  2 fix'
    : phase === 'running' ? 'running tests…'
    : phase === 'failed' ? '2 apply fix'
    : phase === 'ready' ? '1 submit again'
    : 'all green';

  return (
    <div class="lcd-app">
      <div class="lcd-title">AUTO-GRADER</div>
      <div class="lcd-sub">lab3 · add(a, b)</div>
      <pre class="lcd-code">{code}</pre>
      <ul class="lcd-tests" aria-live="polite">
        {TESTS.map((test, i) => {
          const visible = shown > i;
          const judged = visible && (phase === 'running' || phase === 'failed' || phase === 'passed');
          const pass = judged && (phase === 'passed' || fixed);
          const fail = judged && !pass;
          return (
            <li key={test.call} class={pass ? 'pass' : fail ? 'fail' : ''}>
              {visible ? (pass ? 'ok' : fail ? 'xx' : '··') : '··'} {test.call}={test.expect}
            </li>
          );
        })}
      </ul>
      <div class="lcd-status">
        {phase === 'failed' && <span class="fail">FAIL 0/3</span>}
        {phase === 'passed' && <span class="pass">PASS 3/3</span>}
        {phase !== 'failed' && phase !== 'passed' && <span>{hint}</span>}
      </div>
      {(phase === 'failed' || phase === 'ready') && (
        <div class="lcd-hint">{hint}</div>
      )}
    </div>
  );
}
