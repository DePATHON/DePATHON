import { Admin } from './pages/Admin';
import { Home } from './pages/Home';
import { Register } from './pages/Register';
import { usePathname } from './utils/navigation';

export function App() {
  const pathname = usePathname();

  if (pathname === '/register' || pathname.startsWith('/register/')) {
    return <Register />;
  }

  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    return <Admin />;
  }

  return <Home />;
}

export default App;
