import { lazy, Suspense } from 'react';
import { MotionConfig } from 'framer-motion';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext.tsx';
import { ToastProvider } from './context/ToastContext.tsx';
import { PublicLayout } from './components/PublicLayout.tsx';
import { HomePage } from './pages/HomePage.tsx';

const ProtectedAdminRoute = lazy(() =>
  import('./components/ProtectedAdminRoute.tsx').then((m) => ({
    default: m.ProtectedAdminRoute,
  })),
);

const ServicesPage = lazy(() =>
  import('./pages/ServicesPage.tsx').then((m) => ({ default: m.ServicesPage })),
);
const CoursesPage = lazy(() =>
  import('./pages/CoursesPage.tsx').then((m) => ({ default: m.CoursesPage })),
);
const ContactPage = lazy(() =>
  import('./pages/ContactPage.tsx').then((m) => ({ default: m.ContactPage })),
);
const ChatPage = lazy(() =>
  import('./pages/ChatPage.tsx').then((m) => ({ default: m.ChatPage })),
);
const AdminAuthLayout = lazy(() =>
  import('./components/AdminAuthLayout.tsx').then((m) => ({
    default: m.AdminAuthLayout,
  })),
);
const AdminLoginPage = lazy(() =>
  import('./pages/AdminLoginPage.tsx').then((m) => ({
    default: m.AdminLoginPage,
  })),
);
const AdminDashboardPage = lazy(() =>
  import('./pages/AdminDashboardPage.tsx').then((m) => ({
    default: m.AdminDashboardPage,
  })),
);

function PageLoadingFallback() {
  return (
    <div className="flex min-h-[55vh] flex-col items-center justify-center gap-3 px-4 text-xs font-mono uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
      <div
        aria-hidden="true"
        className="h-6 w-6 animate-spin rounded-full border-2 border-slate-200 border-t-[#0B5FFF] dark:border-slate-800 dark:border-t-[#22D3EE]"
      />
      <span>Loading view</span>
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <ToastProvider>
          <BrowserRouter>
            <Suspense fallback={<PageLoadingFallback />}>
              <Routes>
                <Route element={<PublicLayout />}>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/services" element={<ServicesPage />} />
                  <Route path="/courses" element={<CoursesPage />} />
                  <Route path="/chat" element={<ChatPage />} />
                  <Route path="/contact" element={<ContactPage />} />
                </Route>

                <Route element={<AdminAuthLayout />}>
                  <Route path="/admin/login" element={<AdminLoginPage />} />
                  <Route
                    path="/admin"
                    element={
                      <ProtectedAdminRoute>
                        <AdminDashboardPage />
                      </ProtectedAdminRoute>
                    }
                  />
                </Route>

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </BrowserRouter>
        </ToastProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}
