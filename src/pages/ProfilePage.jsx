import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { useNavigate } from 'react-router-dom';
import { LogOut, Camera, Edit2, Save, X, Trophy, Star, Check, AlertCircle, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function ProfilePage() {
  const navigate = useNavigate();
  
  // State Data
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false); // Modal Logout
  
  // State Profile
  const [profile, setProfile] = useState({
    username: '',
    full_name: '',
    avatar_url: '',
    bio: '',
    points: 0,
    level: 'Pemula'
  });

  const [formData, setFormData] = useState({
    full_name: '',
    bio: ''
  });

  // State Toast Custom
  const [toast, setToast] = useState({ show: false, message: '', type: 'info' });

  useEffect(() => {
    getProfile();
  }, []);

  // Helper Toast
  const showToast = (message, type = 'info') => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast((prev) => ({ ...prev, show: false })), 3000);
  };

  const getProfile = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
        navigate('/auth');
        return;
    }

    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    if (data) {
      setProfile(data);
      setFormData({ full_name: data.full_name, bio: data.bio });
    }
    setLoading(false);
  };

  const updateProfile = async () => {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    
    const updates = {
      id: user.id,
      full_name: formData.full_name,
      bio: formData.bio,
      updated_at: new Date(),
    };

    const { error } = await supabase.from('profiles').upsert(updates);
    
    if (error) {
      showToast(error.message, 'error');
    } else {
      setProfile({ ...profile, ...formData });
      setIsEditing(false);
      showToast('Profil berhasil diperbarui!', 'success');
    }
    setLoading(false);
  };

  const uploadAvatar = async (event) => {
    try {
      setLoading(true);
      const file = event.target.files[0];
      if (!file) return;

      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random()}.${fileExt}`;
      const filePath = `${fileName}`;

      let { error: uploadError } = await supabase.storage.from('avatars').upload(filePath, file);
      if (uploadError) throw uploadError;

      const { data } = supabase.storage.from('avatars').getPublicUrl(filePath);
      
      const { data: { user } } = await supabase.auth.getUser();
      await supabase.from('profiles').update({ avatar_url: data.publicUrl }).eq('id', user.id);
      
      setProfile({ ...profile, avatar_url: data.publicUrl });
      showToast("Foto profil diperbarui!", "success");
    } catch (error) {
      showToast(error.message, "error");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    // Tutup modal dulu
    setShowLogoutModal(false);
    // Proses logout
    await supabase.auth.signOut();
    navigate('/auth');
  };

  if (loading && !profile.username) return <div className="p-10 text-center text-gray-500">Memuat Profil...</div>;

  return (
    // Container Utama (Responsif)
    <div className="min-h-screen md:min-h-0 bg-cream-50 pb-28 pt-4 px-4 md:px-0 md:pt-0 md:pb-12 relative">
      
      {/* --- TOAST NOTIFICATION --- */}
      <AnimatePresence>
        {toast.show && (
          <motion.div 
            initial={{ opacity: 0, y: -50 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
            className={`fixed top-4 left-4 right-4 md:left-1/2 md:right-auto md:-translate-x-1/2 md:top-24 z-[100] px-6 py-4 rounded-2xl shadow-xl flex items-center gap-3 md:min-w-[350px] border-l-4 bg-white ${
              toast.type === 'error' ? 'border-red-500 text-red-600' : 
              toast.type === 'success' ? 'border-green-500 text-green-600' : 
              'border-blue-500 text-blue-600'
            }`}
          >
            {toast.type === 'error' && <AlertCircle size={20} />}
            {toast.type === 'success' && <Check size={20} />}
            {toast.type === 'info' && <Info size={20} />}
            <span className="text-sm font-bold">{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- CARD PROFILE --- */}
      {/* Update: md:max-w-4xl agar lebar di desktop */}
      <div className="max-w-md md:max-w-4xl mx-auto bg-white rounded-3xl shadow-xl overflow-hidden relative">
        
        {/* 1. BACKGROUND IMAGE (Header) */}
        {/* Update: md:h-64 agar banner tinggi */}
        <div className="h-40 md:h-64 w-full relative">
          <img 
            src="https://i.pinimg.com/1200x/74/80/59/748059f1b14abb9e2bee267b172da154.jpg" 
            alt="Background Pattern" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black/10"></div>
        </div>

        {/* 2. AVATAR & INFO SECTION */}
        <div className="px-6 pb-8 md:px-12 relative">
          
          {/* Avatar Area */}
          {/* Update: md:-mt-24 untuk overlap lebih besar */}
          <div className="-mt-16 md:-mt-24 mb-4 flex justify-between items-end">
            <div className="relative group">
              {/* Update: Avatar besar di desktop (w-40 h-40) */}
              <div className="w-28 h-28 md:w-40 md:h-40 rounded-full border-4 md:border-8 border-white shadow-lg overflow-hidden bg-white">
                <img 
                  src={profile.avatar_url || 'https://via.placeholder.com/150'} 
                  alt="Avatar" 
                  className="w-full h-full object-cover"
                />
              </div>
              
              {/* Tombol Kamera (Desktop: Hover effect) */}
              {isEditing && (
                <label className="absolute bottom-1 right-1 md:bottom-2 md:right-2 bg-melon-dark text-white p-2 md:p-3 rounded-full cursor-pointer shadow-lg hover:bg-gray-800 transition hover:scale-110">
                  <Camera size={16} className="md:w-5 md:h-5" />
                  <input type="file" className="hidden" accept="image/*" onChange={uploadAvatar} />
                </label>
              )}
            </div>

            {/* Action Buttons */}
            {isEditing ? (
               <div className="flex gap-2 mb-2 md:mb-4">
                 <button onClick={() => setIsEditing(false)} className="p-2 md:px-4 md:py-2 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 flex items-center gap-2">
                   <X size={20} /> <span className="hidden md:inline text-sm font-bold">Batal</span>
                 </button>
                 <button onClick={updateProfile} className="p-2 md:px-4 md:py-2 rounded-full bg-melon-green text-white hover:bg-green-600 shadow-md shadow-green-200 flex items-center gap-2">
                   <Save size={20} /> <span className="hidden md:inline text-sm font-bold">Simpan</span>
                 </button>
               </div>
            ) : (
               <button 
                 onClick={() => setIsEditing(true)} 
                 className="mb-2 md:mb-4 px-4 py-2 rounded-full bg-cream-50 text-melon-dark text-xs md:text-sm font-bold border border-melon-green/20 flex items-center gap-2 hover:bg-melon-50 transition"
               >
                 <Edit2 size={14} className="md:w-4 md:h-4" /> Edit Profil
               </button>
            )}
          </div>

          {/* User Info */}
          <div className="space-y-6 md:grid md:grid-cols-3 md:gap-10 md:space-y-0">
            
            {/* KOLOM KIRI (Desktop): Nama & Badge */}
            <div className="md:col-span-1">
              {isEditing ? (
                <div className="mb-4">
                    <label className="text-xs text-gray-400 font-bold ml-1 uppercase">Nama Lengkap</label>
                    <input 
                      type="text" 
                      value={formData.full_name || ''} 
                      onChange={(e) => setFormData({...formData, full_name: e.target.value})}
                      className="w-full text-xl md:text-2xl font-bold text-melon-dark border-b-2 border-melon-green/30 focus:border-melon-green outline-none py-1 bg-transparent transition-colors"
                    />
                </div>
              ) : (
                <div className="flex flex-col">
                   <h1 className="text-2xl md:text-3xl font-bold text-melon-dark">{profile.full_name || 'Pengguna Baru'}</h1>
                   <p className="text-gray-400 text-sm md:text-base">@{profile.username || 'username'}</p>
                </div>
              )}

              {/* Badge */}
              <div className="flex flex-wrap gap-3 mt-4">
                 <div className="bg-yellow-50 border border-yellow-200 text-yellow-700 px-3 py-1.5 rounded-full text-xs md:text-sm font-bold flex items-center gap-1.5 shadow-sm">
                    <Star size={14} fill="currentColor" /> {profile.level || 'Pemula'}
                 </div>
                 <div className="bg-melon-50 border border-melon-green/20 text-melon-green px-3 py-1.5 rounded-full text-xs md:text-sm font-bold flex items-center gap-1.5 shadow-sm">
                    <Trophy size={14} /> {profile.points || 0} Poin
                 </div>
              </div>
            </div>

            {/* KOLOM KANAN (Desktop): Bio & Logout */}
            <div className="md:col-span-2 md:border-l md:border-gray-100 md:pl-8">
              <div className="mb-6">
                <h3 className="text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">Tentang Saya</h3>
                {isEditing ? (
                  <textarea 
                    value={formData.bio || ''} 
                    onChange={(e) => setFormData({...formData, bio: e.target.value})}
                    className="w-full p-4 rounded-xl bg-gray-50 border border-gray-200 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-melon-green/50 min-h-[120px]"
                    placeholder="Ceritakan sedikit tentang dirimu..."
                  />
                ) : (
                  <p className="text-sm md:text-base text-gray-600 leading-relaxed">
                    {profile.bio || "Belum ada deskripsi diri. Klik edit untuk menambahkan bio."}
                  </p>
                )}
              </div>

              {/* Tombol Logout (Hanya muncul jika tidak sedang edit) */}
              {!isEditing && (
                <div className="mt-8 pt-6 border-t border-gray-100 md:border-0 md:pt-0 md:hidden">
                  <button 
                    onClick={() => setShowLogoutModal(true)} // Buka modal custom
                    className="w-full md:w-auto flex items-center justify-center gap-2 text-red-500 py-3 px-6 rounded-xl hover:bg-red-50 transition-colors text-sm font-bold border border-transparent hover:border-red-100"
                  >
                    <LogOut size={18} /> Keluar dari Akun
                  </button>
                </div>
              )}
            </div>
            
          </div>
        </div>
      </div>
      
      {/* Background decoration (Mobile Only) */}
      <div className="fixed top-0 left-0 w-full h-64 bg-melon-red/10 -z-10 rounded-b-[3rem] md:hidden"></div>

      {/* --- MODAL LOGOUT CUSTOM --- */}
      <AnimatePresence>
        {showLogoutModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setShowLogoutModal(false)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white w-full max-w-sm rounded-3xl p-6 shadow-2xl relative z-10 text-center"
            >
              <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <LogOut size={32} />
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">Keluar Aplikasi?</h3>
              <p className="text-gray-500 text-sm mb-6">
                Kamu harus login lagi nanti untuk mengakses progres belajarmu.
              </p>
              <div className="flex gap-3">
                <button 
                  onClick={() => setShowLogoutModal(false)}
                  className="flex-1 py-3 rounded-xl font-bold text-gray-500 hover:bg-gray-50 border border-gray-200 transition"
                >
                  Batal
                </button>
                <button 
                  onClick={handleLogout}
                  className="flex-1 py-3 rounded-xl font-bold text-white bg-red-500 hover:bg-red-600 shadow-lg shadow-red-200 transition"
                >
                  Ya, Keluar
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}