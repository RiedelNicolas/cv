import { useEffect, useRef, useState } from 'preact/hooks';

const COLS = 12;
const ROWS = 10;
const WIN = 5;

type Point = { x: number; y: number };
type Dir = 'up' | 'down' | 'left' | 'right';

const DELTA: Record<Dir, Point> = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

const OPPOSITE: Record<Dir, Dir> = { up: 'down', down: 'up', left: 'right', right: 'left' };

function spawnFood(snake: Point[]): Point {
  const taken = new Set(snake.map((p) => `${p.x},${p.y}`));
  const free: Point[] = [];
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      if (!taken.has(`${x},${y}`)) free.push({ x, y });
    }
  }
  return free[Math.floor(Math.random() * free.length)] ?? { x: 0, y: 0 };
}

function startSnake(): Point[] {
  return [
    { x: 4, y: 5 },
    { x: 3, y: 5 },
    { x: 2, y: 5 },
  ];
}

type Phase = 'ready' | 'play' | 'dead' | 'won';

type Props = {
  reducedMotion: boolean;
  soundOn: boolean;
  onBeep: (freq: number) => void;
  onKeyRef: { current: (key: string) => void };
};

export function SnakeApp({ reducedMotion, soundOn, onBeep, onKeyRef }: Props) {
  const [phase, setPhase] = useState<Phase>('ready');
  const [snake, setSnake] = useState<Point[]>(startSnake);
  const [food, setFood] = useState<Point>({ x: 8, y: 5 });
  const [score, setScore] = useState(0);
  const dir = useRef<Dir>('right');
  const queued = useRef<Dir>('right');
  const snakeRef = useRef(snake);
  const foodRef = useRef(food);
  const scoreRef = useRef(0);
  const phaseRef = useRef<Phase>('ready');

  snakeRef.current = snake;
  foodRef.current = food;
  scoreRef.current = score;
  phaseRef.current = phase;

  const reset = (play: boolean) => {
    const body = startSnake();
    dir.current = 'right';
    queued.current = 'right';
    setSnake(body);
    setFood(spawnFood(body));
    setScore(0);
    setPhase(play ? 'play' : 'ready');
  };

  const turn = (next: Dir) => {
    if (phaseRef.current === 'ready') {
      reset(true);
    }
    if (phaseRef.current !== 'play' && phaseRef.current !== 'ready') return;
    if (OPPOSITE[dir.current] === next) return;
    queued.current = next;
  };

  useEffect(() => {
    onKeyRef.current = (key: string) => {
      if (key === '2' || key === 'up') turn('up');
      if (key === '8' || key === 'down') turn('down');
      if (key === '4' || key === 'left') turn('left');
      if (key === '6' || key === 'right') turn('right');
      if (key === '5' || key === 'ok') {
        if (phaseRef.current === 'ready') reset(true);
        else if (phaseRef.current === 'dead' || phaseRef.current === 'won') reset(true);
      }
    };
  });

  useEffect(() => {
    if (phase !== 'play') return;
    const ms = reducedMotion ? 240 : 150;
    const id = window.setInterval(() => {
      dir.current = queued.current;
      const body = snakeRef.current;
      const head = body[0];
      const step = DELTA[dir.current];
      const next = { x: head.x + step.x, y: head.y + step.y };
      const hitWall = next.x < 0 || next.y < 0 || next.x >= COLS || next.y >= ROWS;
      const hitSelf = body.some((p) => p.x === next.x && p.y === next.y);
      if (hitWall || hitSelf) {
        setPhase('dead');
        if (soundOn) onBeep(180);
        return;
      }
      const ate = next.x === foodRef.current.x && next.y === foodRef.current.y;
      const grown = ate ? [next, ...body] : [next, ...body.slice(0, -1)];
      setSnake(grown);
      if (ate) {
        const nextScore = scoreRef.current + 1;
        setScore(nextScore);
        if (soundOn) onBeep(760);
        if (nextScore >= WIN) {
          setPhase('won');
          return;
        }
        setFood(spawnFood(grown));
      }
    }, ms);
    return () => window.clearInterval(id);
  }, [phase, reducedMotion, soundOn, onBeep]);

  const cells = [];
  const body = new Set(snake.map((p) => `${p.x},${p.y}`));
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      const key = `${x},${y}`;
      const isHead = snake[0].x === x && snake[0].y === y;
      const isFood = food.x === x && food.y === y;
      cells.push(
        <span
          key={key}
          class={
            'snake-cell'
            + (isHead ? ' head' : body.has(key) ? ' body' : '')
            + (isFood ? ' food' : '')
          }
        />,
      );
    }
  }

  const banner =
    phase === 'ready' ? '5 or move to start'
    : phase === 'dead' ? 'crash  5 retry'
    : phase === 'won' ? 'round clear  5 again'
    : '2 4 6 8 steer';

  return (
    <div class="lcd-app">
      <div class="lcd-title">SNAKE</div>
      <div class="lcd-sub">first to {WIN} · {score}/{WIN}</div>
      <div class="snake-board" style={{ gridTemplateColumns: `repeat(${COLS}, 1fr)` }} aria-hidden="true">
        {cells}
      </div>
      <div class="lcd-status" aria-live="polite">{banner}</div>
    </div>
  );
}
