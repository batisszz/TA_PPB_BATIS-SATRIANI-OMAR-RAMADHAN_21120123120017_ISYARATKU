import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Home, BookOpen, Trophy, User, Gift, LogOut } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';
import { motion, AnimatePresence } from 'framer-motion'; // Import animasi

export default function DesktopNavbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const [avatarUrl, setAvatarUrl] = useState(null);
  
  // State untuk Modal Logout
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  useEffect(() => {
    getProfileAvatar();
  }, []);

  const getProfileAvatar = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data } = await supabase
        .from('profiles')
        .select('avatar_url')
        .eq('id', user.id)
        .single();
      
      if (data) {
        setAvatarUrl(data.avatar_url);
      }
    }
  };

  const menus = [
    { label: 'Beranda', path: '/', icon: Home },
    { label: 'Belajar', path: '/belajar', icon: BookOpen },
    { label: 'Kuis', path: '/kuis', icon: Trophy },
    { label: 'Reward', path: '/reward', icon: Gift },
  ];

  // Fungsi Konfirmasi Logout (Eksekusi)
  const handleConfirmLogout = async () => {
    setShowLogoutModal(false);
    await supabase.auth.signOut();
    navigate('/auth');
  };

  return (
    <>
      <nav className="hidden md:flex fixed top-0 w-full bg-white/80 backdrop-blur-md border-b border-melon-green/10 z-50 px-8 py-4 justify-between items-center shadow-sm">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 group">
          <span className="text-3xl group-hover:rotate-12 transition-transform">🍉</span>
          <h1 className="text-xl font-bold text-melon-dark">Isyaratku</h1>
        </Link>

        {/* Menu Tengah */}
        <div className="flex gap-8">
          {menus.map((item, idx) => {
            const isActive = location.pathname === item.path;
            return (
              <Link 
                key={idx} 
                to={item.path} 
                className={`flex items-center gap-2 font-medium transition-colors ${
                  isActive ? 'text-melon-red' : 'text-gray-500 hover:text-melon-green'
                }`}
              >
                <item.icon size={18} />
                {item.label}
              </Link>
            )
          })}
        </div>

        {/* Menu Kanan (Profil & Logout) */}
        <div className="flex items-center gap-4">
          <Link to="/profil" className="flex items-center gap-2 hover:bg-gray-50 p-1 pr-3 rounded-full transition border border-transparent hover:border-gray-100">
             <div className="w-8 h-8 bg-gray-200 rounded-full overflow-hidden border border-gray-100 shadow-sm">
               {avatarUrl ? (
                 <img src={avatarUrl} alt="Profile" className="w-full h-full object-cover" />
               ) : (
                 <User className="w-full h-full p-1 text-gray-500" />
               )}
             </div>
             <span className="text-sm font-medium text-gray-600">Profil</span>
          </Link>
          
          {/* Tombol Trigger Modal Logout */}
          <button 
            onClick={() => setShowLogoutModal(true)}
            className="bg-melon-red text-white px-5 py-2 rounded-full text-sm font-bold hover:bg-rose-600 transition shadow-md shadow-red-200 active:scale-95"
          >
            Keluar
          </button>
        </div>
      </nav>

      {/* --- MODAL LOGOUT (Global untuk Desktop) --- */}
      <AnimatePresence>
        {showLogoutModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            
            {/* Backdrop Gelap */}
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              onClick={() => setShowLogoutModal(false)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            
            {/* Konten Modal */}
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }} 
              animate={{ scale: 1, opacity: 1 }} 
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white w-full max-w-sm rounded-3xl p-6 shadow-2xl relative z-10 text-center"
            >
              <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4 border border-red-100">
                <LogOut size={32} />
              </div>
              
              <h3 className="text-xl font-bold text-gray-800 mb-2">Keluar Aplikasi?</h3>
              <p className="text-gray-500 text-sm mb-6 leading-relaxed">
                Kamu harus login lagi nanti untuk melanjutkan progres belajarmu.
              </p>
              
              <div className="flex gap-3">
                <button 
                  onClick={() => setShowLogoutModal(false)}
                  className="flex-1 py-3 rounded-xl font-bold text-gray-500 hover:bg-gray-50 border border-gray-200 transition"
                >
                  Batal
                </button>
                <button 
                  onClick={handleConfirmLogout}
                  className="flex-1 py-3 rounded-xl font-bold text-white bg-red-500 hover:bg-red-600 shadow-lg shadow-red-200 transition"
                >
                  Ya, Keluar
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}