import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { useState } from 'react';

// --- COMPONENTS ---
import DesktopNavbar from './components/common/DesktopNavbar'; // Navbar Atas untuk Laptop
import BottomNavbar from './components/common/BottomNavbar';   // Navbar Bawah untuk HP
import SplashScreen from './components/splash/SplashScreen';
import PWABadge from './components/common/PWABadge';           // Notifikasi PWA (Update/Offline)

// --- PAGES ---
import HomePage from './pages/HomePage';
import AuthPage from './pages/AuthPage';
import ProfilePage from './pages/ProfilePage';
import RewardPage from './pages/RewardPage';
import KuisPage from './pages/KuisPage';

// Pages Belajar (Flow Baru)
import BelajarPage from './pages/BelajarPage';          // Halaman Pilih Kategori
import KategoriPage from './pages/KategoriPage';        // Halaman List Materi per Kategori
import DetailBelajarPage from './pages/DetailBelajarPage'; // Halaman Detail Video/Materi

// --- LAYOUT WRAPPER (Logic Responsif) ---
function Layout({ children }) {
  const location = useLocation();
  
  // Daftar route yang tidak menampilkan navbar sama sekali (misal: Login/Register)
  const hideNavRoutes = ['/auth'];
  const showNav = !hideNavRoutes.includes(location.pathname);

  return (
    <div className="min-h-screen bg-cream-50 font-poppins text-melon-dark">
      
      {/* 1. DESKTOP NAVBAR (Hanya muncul di layar md/laptop ke atas) */}
      {showNav && <DesktopNavbar />}

      {/* 2. MAIN CONTENT AREA */}
      {/* - Mobile: pb-24 (Padding bawah supaya tidak ketutup BottomNavbar)
          - Desktop: pt-24 (Padding atas supaya tidak ketutup DesktopNavbar) 
          - Desktop: max-w-6xl mx-auto (Supaya konten di tengah & tidak terlalu lebar)
      */}
      <main 
        className={`w-full max-w-6xl mx-auto transition-all duration-300 ${
          showNav ? 'pb-24 md:pb-10 md:pt-24' : ''
        }`}
      >
        {children}
      </main>

      {/* 3. MOBILE BOTTOM NAVBAR (Hanya muncul di layar kecil/hp) */}
      {showNav && (
        <div className="md:hidden">
          <BottomNavbar />
        </div>
      )}
    </div>
  );
}

// --- APP COMPONENT UTAMA ---
function App() {
  const [showSplash, setShowSplash] = useState(true);

  // Tampilkan Splash Screen dulu saat awal buka
  if (showSplash) {
    return <SplashScreen onComplete={() => setShowSplash(false)} />;
  }

  return (
    <Router>
      <Layout>
        <Routes>
          {/* Autentikasi */}
          <Route path="/auth" element={<AuthPage />} />

          {/* Halaman Utama */}
          <Route path="/" element={<HomePage />} />

          {/* Fitur Belajar (Hierarchy) */}
          <Route path="/belajar" element={<BelajarPage />} />
          <Route path="/belajar/kategori/:kategoriName" element={<KategoriPage />} />
          <Route path="/belajar/detail/:id" element={<DetailBelajarPage />} />

          {/* Fitur Lainnya */}
          <Route path="/kuis" element={<KuisPage />} />
          <Route path="/reward" element={<RewardPage />} />
          <Route path="/profil" element={<ProfilePage />} />
        </Routes>
      </Layout>

      {/* Komponen PWA Badge diletakkan di sini agar muncul di atas semua halaman */}
      <PWABadge />
      
    </Router>
  );
}

export default App;