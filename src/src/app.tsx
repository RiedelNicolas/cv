import { useEffect, useState } from 'preact/hooks';
import { experience, profile } from './experience';
import { PhoneMount } from './phone/PhoneMount';
import './index.css';

type Theme = 'light' | 'dark';

function getSystemTheme(): Theme {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function getStoredTheme(): Theme | null {
  try {
    const stored = localStorage.getItem('theme');
    return stored === 'light' || stored === 'dark' ? stored : null;
  } catch {
    return null;
  }
}

function applyExplicitTheme(theme: Theme) {
  document.documentElement.setAttribute('data-theme', theme);
  document
    .querySelectorAll('meta[name="theme-color"]')
    .forEach((meta) => meta.setAttribute('content', theme === 'dark' ? '#111111' : '#ffffff'));
}

export function App() {
  const [theme, setTheme] = useState<Theme>(() => getStoredTheme() ?? getSystemTheme());

  // Follow system changes until the user makes an explicit choice.
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => {
      if (!document.documentElement.hasAttribute('data-theme')) setTheme(getSystemTheme());
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const toggleTheme = () => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark';
    applyExplicitTheme(next);
    try {
      localStorage.setItem('theme', next);
    } catch {
      /* storage unavailable: choice lasts for this page view only */
    }
    setTheme(next);
  };

  const isDark = theme === 'dark';

  return (
    <div className="shell">
      <main className="page">
        <header className="intro">
          <h1>{profile.name}</h1>
          <p className="muted">{profile.title} · Buenos Aires, Argentina</p>
          <div className="links-row">
            <nav className="links" aria-label="Contact">
              <a href="https://www.linkedin.com/in/nariedel/" target="_blank" rel="noopener noreferrer">LinkedIn</a>
              <a href="https://github.com/RiedelNicolas" target="_blank" rel="noopener noreferrer">GitHub</a>
              <a href="mailto:nariedel99@gmail.com">Email</a>
              <a href="/Nicolas-Riedel-CV.pdf" download="Nicolas-Riedel-CV.pdf">CV (PDF)</a>
            </nav>
            <button
              type="button"
              className="theme-toggle"
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              onClick={toggleTheme}
            >
              {isDark ? 'Light' : 'Dark'}
            </button>
          </div>
        </header>

        <section className="bio">
          <p>Hi! I'm Nicolás, a software engineer based in Buenos Aires, Argentina.</p>
          <p>I'm currently a Mobile Engineer at Mendel, a B2B Fintech, working with React Native and Java Spring Boot.</p>
          <p>I have experience working across the entire stack, using multiple technologies and programming languages, and I'm always open to use what is necessary to get the job done.</p>
          <p>I also teach at Universidad de Buenos Aires (UBA), where I graduated in Software Engineering.</p>
        </section>

        <section>
          <h2>Experience</h2>
          <ul className="roles">
            {experience.map(({ role, company, dates }) => (
              <li key={`${role}-${company}`} className="role">
                <span className="role-title">{role}</span>
                <span className="muted dates">{dates}</span>
                <span className="muted company">{company}</span>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2>Languages</h2>
          <p>Spanish (native), English (C1)</p>
        </section>

        <section>
          <h2>Education</h2>
          <p>Software Engineering, University of Buenos Aires, graduated Dec 2025</p>
        </section>

        <footer>
          <a href="/Nicolas-Riedel-CV.pdf" download="Nicolas-Riedel-CV.pdf" className="pdf-link">
            Download CV (PDF)
          </a>
        </footer>
      </main>
      <PhoneMount />
    </div>
  );
}
