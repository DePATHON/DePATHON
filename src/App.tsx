import { CinematicIntro } from './components/intro/CinematicIntro';
import { Admin } from './pages/Admin';
import { Home } from './pages/Home';
import { Register } from './pages/Register';
import { usePathname } from './utils/navigation';

export function App() {
  const pathname = usePathname();

  const page =
    pathname === '/register' || pathname.startsWith('/register/') ? (
      <Register />
    ) : pathname === '/admin' || pathname.startsWith('/admin/') ? (
      <Admin />
    ) : (
      <Home />
    );

  return (
    <>
      <CinematicIntro />
      {page}
    </>
  );
}

export default App;
