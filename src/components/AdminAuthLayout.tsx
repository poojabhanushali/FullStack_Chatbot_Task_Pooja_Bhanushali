import { Outlet } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext.tsx';

export function AdminAuthLayout() {
  return (
    <AuthProvider>
      <Outlet />
    </AuthProvider>
  );
}
