import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { useNavigate } from 'react-router-dom';
import { Book, Trophy, Crown, Star } from 'lucide-react';

export default function HomePage() {
  const [profile, setProfile] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    getProfile();
    getLeaderboard();
  }, []);

  const getProfile = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single();
      setProfile(data);
    }
  };

  const getLeaderboard = async () => {
    const { data } = await supabase
      .from('profiles')
      .select('id, full_name, avatar_url, points, level')
      .order('points', { ascending: false })
      .limit(5);

    if (data) {
      setLeaderboard(data);
    }
  };

  return (
    // Tambahkan md:px-0 dan md:pt-0 karena di desktop padding diatur oleh Layout Wrapper
    <div className="min-h-screen md:min-h-0 bg-cream-50 pb-28 px-6 pt-8 md:px-0 md:pt-0">
      
      {/* --- HEADER MOBILE (Disembunyikan di Desktop / md:hidden) --- */}
      {/* Di desktop, profil dan sapaan biasanya sudah ada di Navbar atas */}
      <div className="flex justify-between items-center mb-8 md:hidden">
        <div>
          <h1 className="text-2xl font-bold text-melon-dark">Halo, {profile?.full_name || 'Tamu'}! 👋</h1>
          <p className="text-sm text-gray-500">Siap belajar hari ini?</p>
        </div>
        <div onClick={() => navigate('/profil')} className="cursor-pointer border-2 border-melon-green p-1 rounded-full">
          <img 
            src={profile?.avatar_url || "https://via.placeholder.com/150"} 
            alt="Profile" 
            className="w-12 h-12 rounded-full object-cover"
          />
        </div>
      </div>

      {/* --- HEADER DESKTOP (Hanya muncul di Desktop / md:block) --- */}
      <div className="hidden md:block mb-8">
        <h2 className="text-3xl font-bold text-melon-dark">Selamat Datang, {profile?.full_name || 'Teman'}! 👋</h2>
        <p className="text-gray-500 mt-1">Lanjutkan progres belajarmu dan raih peringkat teratas.</p>
      </div>

      {/* --- GRID SYSTEM: 1 Kolom di Mobile, 3 Kolom di Desktop --- */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* === KOLOM KIRI (Konten Utama: Stats & Menu) - Mengambil 2 kolom di desktop === */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* --- STATS CARD --- */}
          <div className="bg-gradient-to-r from-melon-red to-rose-400 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden transform transition hover:scale-[1.01] duration-200">
            <div className="absolute -right-4 -top-4 text-white/10 text-9xl">🍉</div>
            
            <div className="flex justify-between items-center relative z-10">
              <div>
                <p className="text-sm opacity-90 font-medium">Total Poin Kamu</p>
                <h2 className="text-4xl font-bold mt-1">{profile?.points || 0}</h2>
              </div>
              <div className="bg-white/20 p-3 rounded-xl backdrop-blur-sm border border-white/20">
                 <span className="text-2xl">🏆</span>
              </div>
            </div>
            <div className="mt-4 text-xs font-bold bg-white/20 inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-white/10 relative z-10">
              <Star size={12} fill="white" /> Level: {profile?.level || 'Pemula'}
            </div>
          </div>

          {/* --- MENU PINTAS --- */}
          <div>
            <h3 className="font-bold text-lg mb-4 text-melon-dark">Mulai Aktivitas</h3>
            <div className="grid grid-cols-2 gap-4">
              <div onClick={() => navigate('/belajar')} className="bg-white p-5 rounded-2xl shadow-sm border border-melon-green/10 flex flex-col items-center gap-3 cursor-pointer hover:shadow-md transition active:scale-95 hover:bg-green-50/50">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center text-melon-green">
                  <Book size={24} />
                </div>
                <span className="font-semibold text-melon-dark">Belajar</span>
              </div>
              <div onClick={() => navigate('/kuis')} className="bg-white p-5 rounded-2xl shadow-sm border border-melon-green/10 flex flex-col items-center gap-3 cursor-pointer hover:shadow-md transition active:scale-95 hover:bg-red-50/50">
                <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center text-melon-red">
                  <Trophy size={24} />
                </div>
                <span className="font-semibold text-melon-dark">Kuis Seru</span>
              </div>
            </div>
          </div>
        </div>

        {/* === KOLOM KANAN (Leaderboard) - Mengambil 1 kolom di desktop === */}
        <div className="lg:col-span-1">
          {/* Sticky: Agar leaderboard tetap terlihat saat scroll di desktop */}
          <div className="sticky top-28"> 
            <div className="flex items-center gap-2 mb-4">
              <Crown className="text-yellow-500 fill-yellow-500" size={24} />
              <h3 className="font-bold text-lg text-melon-dark">Papan Peringkat</h3>
            </div>
            
            <div className="bg-white rounded-2xl shadow-sm border border-melon-green/10 overflow-hidden">
              {leaderboard.length === 0 ? (
                <p className="p-6 text-center text-gray-400 text-sm">Belum ada data peringkat.</p>
              ) : (
                leaderboard.map((user, index) => (
                  <div 
                    key={user.id} 
                    className={`flex items-center p-4 border-b border-gray-50 last:border-0 hover:bg-gray-50 transition-colors ${user.id === profile?.id ? 'bg-melon-50' : ''}`}
                  >
                    {/* Nomor Peringkat */}
                    <div className="w-8 text-center font-bold text-lg mr-2">
                      {index === 0 && <span className="text-yellow-500 drop-shadow-sm">1</span>}
                      {index === 1 && <span className="text-gray-400">2</span>}
                      {index === 2 && <span className="text-orange-400">3</span>}
                      {index > 2 && <span className="text-gray-400 text-sm">{index + 1}</span>}
                    </div>

                    {/* Foto Profil */}
                    <div className="relative">
                      <img 
                        src={user.avatar_url || "https://via.placeholder.com/150"} 
                        alt={user.full_name} 
                        className={`w-10 h-10 rounded-full object-cover border-2 ${index === 0 ? 'border-yellow-400' : 'border-gray-100'}`}
                      />
                      {index === 0 && (
                         <div className="absolute -top-2 -right-1 text-yellow-500 bg-white rounded-full p-[1px]">
                           <Crown size={12} fill="currentColor" />
                         </div>
                      )}
                    </div>

                    {/* Nama & Level */}
                    <div className="ml-3 flex-1 overflow-hidden">
                      <h4 className={`text-sm font-bold truncate ${user.id === profile?.id ? 'text-melon-red' : 'text-melon-dark'}`}>
                        {user.full_name || 'Tanpa Nama'} {user.id === profile?.id && '(Anda)'}
                      </h4>
                      <p className="text-[10px] text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full inline-block mt-1">
                        {user.level || 'Pemula'}
                      </p>
                    </div>

                    {/* Poin */}
                    <div className="text-right">
                      <span className="block font-bold text-melon-green text-sm">{user.points}</span>
                      <span className="text-[10px] text-gray-400">pts</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}