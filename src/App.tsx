import { AuthProvider, useAuth } from './hooks/useAuth';
import LoginForm from './components/LoginForm';
import AdminPanel from './components/AdminPanel';
import GalleryPage from './components/GalleryPage';
import QRCodeSection from './components/QRCodeSection';
import { useState, useEffect } from 'react';
import { Camera, Shield, Home, Menu, X } from 'lucide-react';
import type { Page } from './lib/types';

function Navbar({ page, setPage }: { page: Page; setPage: (p: Page) => void }) {
  const { user } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-gray-100/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <button
          onClick={() => { setPage('gallery'); setMenuOpen(false); }}
          className="flex items-center gap-2.5 group"
        >
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center shadow-sm">
            <Camera className="w-4 h-4 text-white" />
          </div>
          <div className="hidden sm:block">
            <span className="font-serif text-base text-gray-900 tracking-tight">Ratan Saha</span>
            <span className="font-serif text-base text-gold-600 ml-1.5">Wedding Shoot</span>
          </div>
          <div className="sm:block">
            <span className="font-serif text-sm text-gray-900 tracking-tight sm:hidden">RSWS</span>
          </div>
        </button>

        <div className="hidden sm:flex items-center gap-2">
          {page === 'admin' && (
            <button
              onClick={() => setPage('gallery')}
              className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 rounded-lg hover:bg-gray-50 transition-all"
            >
              <Home className="w-4 h-4" />
              Gallery
            </button>
          )}
          {page === 'gallery' && (
            <button
              onClick={() => setPage('admin')}
              className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 rounded-lg hover:bg-gray-50 transition-all"
            >
              <Shield className="w-4 h-4" />
              Admin
            </button>
          )}
          {user && (
            <div className="w-px h-5 bg-gray-200 mx-1" />
          )}
          {user && (
            <span className="text-xs text-gray-400 truncate max-w-[140px]">{user.email}</span>
          )}
        </div>

        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="sm:hidden w-9 h-9 flex items-center justify-center rounded-lg hover:bg-gray-50 transition-colors"
        >
          {menuOpen ? <X className="w-5 h-5 text-gray-600" /> : <Menu className="w-5 h-5 text-gray-600" />}
        </button>
      </div>

      {menuOpen && (
        <div className="sm:hidden border-t border-gray-100 bg-white animate-slide-down">
          <div className="px-4 py-3 space-y-1">
            {page === 'admin' && (
              <button
                onClick={() => { setPage('gallery'); setMenuOpen(false); }}
                className="w-full flex items-center gap-2 px-3 py-2.5 text-sm text-gray-700 rounded-lg hover:bg-gray-50"
              >
                <Home className="w-4 h-4" /> Gallery
              </button>
            )}
            {page === 'gallery' && (
              <button
                onClick={() => { setPage('admin'); setMenuOpen(false); }}
                className="w-full flex items-center gap-2 px-3 py-2.5 text-sm text-gray-700 rounded-lg hover:bg-gray-50"
              >
                <Shield className="w-4 h-4" /> Admin
              </button>
            )}
            {user && (
              <p className="px-3 py-2 text-xs text-gray-400 truncate">{user.email}</p>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}

function AppContent() {
  const { user, loading } = useAuth();
  const [page, setPage] = useState<Page>('gallery');

  useEffect(() => {
    const hash = window.location.hash.slice(1);
    if (hash === 'admin') setPage('admin');
    else setPage('gallery');

    const handleHash = () => {
      const h = window.location.hash.slice(1);
      if (h === 'admin') setPage('admin');
      else setPage('gallery');
    };
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, []);

  useEffect(() => {
    if (page === 'gallery') {
      window.location.hash = 'gallery';
    } else {
      window.location.hash = 'admin';
    }
  }, [page]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-2 border-gold-400 border-t-transparent rounded-full animate-spin-slow" />
          <p className="text-sm text-gray-400 font-light">Loading...</p>
        </div>
      </div>
    );
  }

  if (page === 'gallery') {
    return (
      <>
        <Navbar page={page} setPage={setPage} />
        <GalleryPage />
      </>
    );
  }

  if (!user) {
    return (
      <>
        <Navbar page={page} setPage={setPage} />
        <LoginForm />
      </>
    );
  }

  const galleryUrl = `${window.location.origin}${window.location.pathname}#gallery`;

  return (
    <>
      <Navbar page={page} setPage={setPage} />
      <div className="pt-16 min-h-screen bg-cream-50">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8">
          <QRCodeSection galleryUrl={galleryUrl} />
          <AdminPanel />
        </div>
      </div>
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
