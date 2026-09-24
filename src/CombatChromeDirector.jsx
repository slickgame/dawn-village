import { useEffect } from 'react';

// Mission combat is now art-first: the battlefield gets the full horizontal
// canvas and secondary information rails begin minimized on top of it.
export default function CombatChromeDirector() {
  useEffect(() => {
    let disposed = false;
    let interval = null;

    const collapseInitialLog = () => {
      if (disposed) return true;
      const root = document.querySelector('.m3-backdrop');
      const toggle = root?.querySelector('.m31-log-toggle');
      if (!toggle) return false;

      // CombatSandbox owns the actual log state. Clicking its existing control
      // once keeps the behavior accessible and avoids duplicating that state.
      if (/collapse/i.test(toggle.textContent || '')) toggle.click();
      return true;
    };

    if (!collapseInitialLog()) {
      interval = window.setInterval(() => {
        if (collapseInitialLog()) {
          window.clearInterval(interval);
          interval = null;
        }
      }, 60);
    }

    return () => {
      disposed = true;
      if (interval) window.clearInterval(interval);
    };
  }, []);

  return null;
}
