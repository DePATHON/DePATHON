import { Component, lazy, Suspense, useEffect, type ErrorInfo, type ReactNode } from 'react';
import { CinematicIntro } from './components/intro/CinematicIntro';
import { CloudTransitionOverlay } from './components/layout/CloudTransitionOverlay';
import { AuthProvider, useAuth } from './hooks/useAuth';
import { Home } from './pages/Home';
import { navigate, usePathname } from './utils/navigation';

const Auth = lazy(() => import('./pages/Auth').then((m) => ({ default: m.Auth })));
const Register = lazy(() => import('./pages/Register').then((m) => ({ default: m.Register })));
const Admin = lazy(() => import('./pages/Admin').then((m) => ({ default: m.Admin })));
const ProblemStatementPage = lazy(() =>
  import('./pages/ProblemStatementPage').then((m) => ({ default: m.ProblemStatementPage })),
);

function RouteFallback() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-[#050606] font-mono-tech text-xs tracking-[0.22em] text-[#07C894] uppercase">
      INITIALIZING PORTAL...
    </div>
  );
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class AppErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('DEPATHON runtime error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-[#050606] px-6 text-center text-[#DBD8CC]">
          <p className="font-mono-tech text-xs tracking-[0.22em] text-[#07C894] uppercase">
            TEMPORAL CONNECTION INTERRUPTED
          </p>
          <p className="max-w-md text-sm text-[#DBD8CC]/75">
            A resource failed to load. Please reload the page to restore the portal.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="cursor-pointer rounded-sm border border-[#07C894] bg-[#152416] px-5 py-2.5 font-mono-tech text-xs font-semibold tracking-[0.18em] text-[#04FC9D] uppercase hover:bg-[#1D761C]/70"
          >
            RELOAD PORTAL
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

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
  if (pathname === '/problem-statements' || pathname.startsWith('/problem-statements/')) {
    return <ProblemStatementPage />;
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
    <AppErrorBoundary>
      <AuthProvider>
        <CinematicIntro />
        <CloudTransitionOverlay />
        <Suspense fallback={<RouteFallback />}>
          <AppRoutes />
        </Suspense>
      </AuthProvider>
    </AppErrorBoundary>
  );
}

export default App;
