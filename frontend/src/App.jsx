import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import NavBar from './components/NavBar';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import BookParcelPage from './pages/BookParcelPage';
import MyParcelsPage from './pages/MyParcelsPage';

// Staff-only pages are downloaded as separate chunks, only when their route is opened
const AgentPanel = lazy(() => import('./pages/AgentPanel'));
const AdminPanel = lazy(() => import('./pages/AdminPanel'));

function PageFallback({ text }) {
  return (
    <div className="container page">
      <div className="loading">
        <span className="spinner" /> {text}
      </div>
    </div>
  );
}

function App() {
  return (
    <>
      <NavBar />
      <main>
        <Routes>
          <Route path="/" element={<LoginPage />} />
          <Route
            path="/book"
            element={
              <ProtectedRoute roles={['customer']}>
                <BookParcelPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-parcels"
            element={
              <ProtectedRoute roles={['customer']}>
                <MyParcelsPage />
              </ProtectedRoute>
            }
          />
          {/* admin is above agent in the role hierarchy, so admin can open the agent panel too */}
          <Route
            path="/agent"
            element={
              <ProtectedRoute roles={['agent', 'admin']}>
                <Suspense fallback={<PageFallback text="Loading agent tools..." />}>
                  <AgentPanel />
                </Suspense>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute roles={['admin']}>
                <Suspense fallback={<PageFallback text="Loading admin tools..." />}>
                  <AdminPanel />
                </Suspense>
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </>
  );
}

export default App;
