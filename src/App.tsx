import { useEffect } from 'react';
import { CinematicIntro } from './components/intro/CinematicIntro';
import { CloudTransitionOverlay } from './components/layout/CloudTransitionOverlay';
import { AuthProvider, useAuth } from './hooks/useAuth';
import { Admin } from './pages/Admin';
import { Auth } from './pages/Auth';
import { Home } from './pages/Home';
import { Register } from './pages/Register';
import { navigate, usePathname } from './utils/navigation';

function ProtectedRegister() {
  const { isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      const target = `${window.location.pathname}${window.location.search}`;
      navigate(`/login?redirect=${encodeURIComponent(target)}`);
    }
  }, [isLoading, isAuthenticated]);

  if (isLoading || !isAuthenticated) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[#050606] font-mono-tech text-xs tracking-[0.22em] text-[#07C894] uppercase">
        VERIFYING TEMPORAL CLEARANCE...
      </div>
    );
  }

  return <Register />;
}

function AppRoutes() {
  const pathname = usePathname();

  if (pathname === '/login' || pathname.startsWith('/login/')) {
    return <Auth initialMode="login" />;
  }
  if (pathname === '/signup' || pathname.startsWith('/signup/')) {
    return <Auth initialMode="signup" />;
  }
  if (pathname === '/forgot-password' || pathname.startsWith('/forgot-password/')) {
    return <Auth initialMode="forgot" />;
  }
  if (pathname === '/reset-password' || pathname.startsWith('/reset-password/')) {
    return <Auth initialMode="reset" />;
  }
  if (pathname === '/register' || pathname.startsWith('/register/')) {
    return <ProtectedRegister />;
  }
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    return <Admin />;
  }

  return <Home />;
}

export function App() {
  useEffect(() => {
    let cancelled = false;
    let rafId: number | null = null;
    let revealed = false;

    const reveal = () => {
      if (cancelled || revealed) return;
      revealed = true;
      window.clearTimeout(fallbackTimer);
      rafId = window.requestAnimationFrame(() => {
        if (cancelled) return;
        const root = document.getElementById('root');
        if (root) {
          root.style.opacity = '1';
        }
      });
    };

    const fallbackTimer = window.setTimeout(reveal, 650);

    if (document.fonts?.ready) {
      document.fonts.ready.then(reveal, reveal);
    } else {
      reveal();
    }

    return () => {
      cancelled = true;
      window.clearTimeout(fallbackTimer);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, []);

  return (
    <AuthProvider>
      <CinematicIntro />
      <CloudTransitionOverlay />
      <AppRoutes />
    </AuthProvider>
  );
}

export default App;
