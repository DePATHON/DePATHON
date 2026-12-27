import { useEffect, useState } from 'react';

/**
 * Navigates to a new client-side route using the History API,
 * notifies `usePathname` listeners via `popstate`, and scrolls to top.
 */
export function navigate(to: string): void {
  const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  if (current !== to) {
    window.history.pushState({}, '', to);
  }
  window.dispatchEvent(new PopStateEvent('popstate'));
  window.scrollTo(0, 0);
}

/**
 * React hook that subscribes to `popstate` events and returns the current pathname.
 */
export function usePathname(): string {
  const [pathname, setPathname] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/'
  );

  useEffect(() => {
    const handlePopState = () => {
      setPathname(window.location.pathname);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  return pathname;
}
