import { lazy, Suspense } from 'preact/compat';
import { useState } from 'preact/hooks';
import { PhoneErrorBoundary } from './ErrorBoundary';
import { useMedia } from './useMedia';

const Phone = lazy(() => import('./Phone'));

export function PhoneMount() {
  const narrow = useMedia('(max-width: 900px)');
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState(false);

  if (failed) return null;

  const showPhone = !narrow || open;

  return (
    <aside class={'phone-dock' + (narrow ? ' is-narrow' : '')} aria-label="Interactive phone">
      {narrow && (
        <button
          type="button"
          class="phone-open"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? 'Hide the phone' : 'Play with the phone'}
        </button>
      )}
      {showPhone && (
        <PhoneErrorBoundary onFail={() => setFailed(true)}>
          <Suspense fallback={<div class="phone-fallback">Loading phone…</div>}>
            <Phone />
          </Suspense>
        </PhoneErrorBoundary>
      )}
    </aside>
  );
}
