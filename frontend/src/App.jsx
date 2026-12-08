import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import LoginPage from './pages/LoginPage';
import BookParcelPage from './pages/BookParcelPage';
import MyParcelsPage from './pages/MyParcelsPage';
import ProtectedRoute from './components/ProtectedRoute';

const AgentPanel = lazy(() => import('./pages/AgentPanel'));

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LoginPage />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/book" element={<BookParcelPage />} />
            <Route path="/my-parcels" element={<MyParcelsPage />} />
          </Route>
          <Route element={<ProtectedRoute role="agent" />}>
            <Route path="/agent" element={<Suspense fallback={<div className="loading-route">Loading agent tools…</div>}><AgentPanel /></Suspense>} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
