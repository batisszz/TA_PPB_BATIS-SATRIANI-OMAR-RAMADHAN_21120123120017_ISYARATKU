import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { Gift, Coins, AlertCircle, X, Check, Info } from 'lucide-react'; 
import { motion, AnimatePresence } from 'framer-motion'; 

export default function RewardPage() {
  const [profile, setProfile] = useState(null);
  const [rewards, setRewards] = useState([]); 
  const [loading, setLoading] = useState(true);

  // --- STATE MODAL & TOAST ---
  const [showModal, setShowModal] = useState(false);
  const [selectedReward, setSelectedReward] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  
  // State untuk Notifikasi Custom (Toast)
  const [toast, setToast] = useState({ show: false, message: '', type: 'info' });

  useEffect(() => {
    fetchData();
  }, []);

  // Fungsi helper untuk memunculkan notifikasi custom
  const showToast = (message, type = 'info') => {
    setToast({ show: true, message, type });
    // Otomatis hilang setelah 3 detik
    setTimeout(() => {
      setToast((prev) => ({ ...prev, show: false }));
    }, 3000);
  };

  const fetchData = async () => {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single();
      setProfile(data);
    }

    const { data: rewardData, error } = await supabase.from('rewards').select('*').order('cost', { ascending: true });
    if (error) {
      showToast("Gagal mengambil data reward", "error");
    } else {
      setRewards(rewardData || []);
    }
    setLoading(false);
  };

  const getRewardIcon = (type, imageUrl) => {
    if (imageUrl) return <img src={imageUrl} alt="reward" className="w-16 h-16 object-contain" />;
    switch (type) {
      case 'voucher': return <span className="text-6xl">🎫</span>;
      case 'game': return <span className="text-6xl">👾</span>;
      case 'music': return <span className="text-6xl">🎧</span>;
      case 'merch': return <span className="text-6xl">👕</span>;
      default: return <span className="text-6xl">🎁</span>;
    }
  };

  // 1. Cek Validasi sebelum buka modal
  const handleRedeemClick = (item) => {
    if (!profile) {
      showToast("Silakan login dulu untuk menukar poin!", "error");
      return;
    }

    if (profile.points < item.cost) {
      showToast("Yah, poin kamu belum cukup! Yuk belajar lagi.", "error");
      return;
    }

    // Jika aman, buka modal konfirmasi
    setSelectedReward(item);
    setShowModal(true);
  };

  // 2. Eksekusi penukaran poin
  const confirmRedemption = async () => {
    if (!selectedReward || !profile) return;
    setIsProcessing(true); 

    const newPoints = profile.points - selectedReward.cost;
    
    const { error } = await supabase
      .from('profiles')
      .update({ points: newPoints })
      .eq('id', profile.id);

    if (error) {
      showToast("Gagal menukar hadiah. Coba lagi nanti.", "error");
      console.error(error);
    } else {
      setProfile({ ...profile, points: newPoints });
      showToast(`Berhasil! ${selectedReward.name} berhasil ditukarkan.`, "success");
      setShowModal(false); 
    }
    
    setIsProcessing(false);
  };

  return (
    <div className="min-h-screen md:min-h-0 bg-cream-50 pb-24 px-6 pt-6 md:px-0 md:pt-0 md:pb-10 relative">
      
      {/* --- KOMPONEN TOAST (NOTIFIKASI CUSTOM) --- */}
      {/* UPDATE: Posisi Fixed di ATAS (Top) supaya tidak terpotong keyboard/navbar */}
      <AnimatePresence>
        {toast.show && (
          <motion.div 
            initial={{ opacity: 0, y: -50 }} // Muncul dari atas
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`fixed top-4 left-4 right-4 md:left-1/2 md:right-auto md:-translate-x-1/2 md:top-24 z-[100] px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3 md:min-w-[350px] border-l-4 ${
              toast.type === 'error' ? 'bg-white border-red-500 text-red-600' : 
              toast.type === 'success' ? 'bg-white border-green-500 text-green-600' : 
              'bg-white border-blue-500 text-blue-600'
            }`}
          >
            {/* Icon Indikator */}
            <div className={`p-2 rounded-full ${
               toast.type === 'error' ? 'bg-red-50' : 
               toast.type === 'success' ? 'bg-green-50' : 'bg-blue-50'
            }`}>
              {toast.type === 'error' && <AlertCircle size={20} />}
              {toast.type === 'success' && <Check size={20} />}
              {toast.type === 'info' && <Info size={20} />}
            </div>
            
            <div className="flex-1">
               <h4 className="font-bold text-sm text-gray-800">
                  {toast.type === 'error' ? 'Ups, ada masalah' : toast.type === 'success' ? 'Berhasil!' : 'Info'}
               </h4>
               <p className="text-xs text-gray-500 mt-0.5">{toast.message}</p>
            </div>

            {/* Tombol Close manual */}
            <button onClick={() => setToast({ ...toast, show: false })} className="text-gray-400 hover:text-gray-600">
              <X size={16} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <h1 className="text-2xl font-bold text-melon-dark mb-2">Tukar Poin 🎁</h1>
      <p className="text-gray-500 mb-6">Tukarkan hasil belajarmu dengan hadiah menarik.</p>

      {/* Kartu Poin */}
      <div className="bg-gradient-to-r from-melon-green to-emerald-500 rounded-2xl p-6 md:p-8 text-white shadow-lg mb-8 flex justify-between items-center relative overflow-hidden transform transition hover:scale-[1.01]">
        <div className="relative z-10">
          <p className="text-sm font-medium opacity-90">Poin Kamu</p>
          <h2 className="text-4xl md:text-5xl font-bold flex items-center gap-2 mt-1">
            {profile?.points || 0} <Coins size={28} className="text-yellow-300 animate-pulse md:w-8 md:h-8" />
          </h2>
        </div>
        <div className="bg-white/20 p-3 md:p-4 rounded-full relative z-10">
          <Gift size={32} className="md:w-10 md:h-10" />
        </div>
        <div className="absolute right-0 top-0 opacity-10 transform translate-x-4 -translate-y-4">
            <Gift size={120} />
        </div>
      </div>

      {/* Grid Rewards */}
      {loading ? (
        <div className="text-center text-gray-400 py-10">Mengambil daftar hadiah...</div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {rewards.length > 0 ? (
            rewards.map((item, index) => (
              <motion.div 
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-white p-4 rounded-xl shadow-sm border border-melon-green/10 flex flex-col items-center text-center relative overflow-hidden hover:shadow-md hover:-translate-y-1 transition-all"
              >
                {/* Overlay jika poin kurang */}
                {profile && profile.points < item.cost && (
                  <div className="absolute inset-0 bg-gray-100/60 backdrop-blur-[1px] z-10 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity duration-200">
                    <span className="bg-gray-800 text-white text-[10px] font-bold py-1 px-3 rounded-full flex items-center gap-1 shadow-lg">
                      <AlertCircle size={12} /> Poin Kurang
                    </span>
                  </div>
                )}

                <div className="mb-3 h-16 flex items-center justify-center">
                  <div className="scale-75 origin-center">
                     {getRewardIcon(item.type, item.image_url)}
                  </div>
                </div>
                
                <h3 className="font-bold text-melon-dark text-sm mb-1 leading-tight min-h-[40px] flex items-center justify-center">
                    {item.name}
                </h3>
                
                <p className="text-melon-red font-bold text-xs mb-3 bg-red-50 px-2 py-1 rounded-md inline-block">
                    {item.cost} Poin
                </p>
                
                <button 
                  onClick={() => handleRedeemClick(item)}
                  disabled={!profile || profile.points < item.cost}
                  className={`w-full py-2 rounded-lg text-xs font-bold transition-all transform active:scale-95 ${
                    profile && profile.points >= item.cost 
                    ? 'bg-melon-green text-white hover:bg-green-600 shadow-green-200 shadow-md cursor-pointer' 
                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  Tukar
                </button>
              </motion.div>
            ))
          ) : (
            <p className="col-span-full text-center text-gray-500 italic py-10">
              Belum ada reward tersedia.
            </p>
          )}
        </div>
      )}

      {/* --- MODAL KONFIRMASI CUSTOM --- */}
      <AnimatePresence>
        {showModal && selectedReward && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setShowModal(false)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white w-full max-w-sm rounded-3xl p-6 shadow-2xl relative z-10 overflow-hidden max-h-[90vh] overflow-y-auto"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-bold text-melon-dark">Konfirmasi</h3>
                <button onClick={() => setShowModal(false)} className="p-1 rounded-full hover:bg-gray-100 text-gray-400">
                  <X size={20} />
                </button>
              </div>

              <div className="flex flex-col items-center text-center mb-8">
                <div className="w-24 h-24 bg-cream-50 rounded-full flex items-center justify-center mb-4 border border-melon-green/20">
                   {getRewardIcon(selectedReward.type, selectedReward.image_url)}
                </div>
                <h4 className="text-xl font-bold text-melon-dark mb-1">{selectedReward.name}</h4>
                <div className="text-melon-red font-bold bg-red-50 px-3 py-1 rounded-lg inline-flex items-center gap-1">
                   {selectedReward.cost} Poin
                </div>
                <p className="text-sm text-gray-500 mt-4 leading-relaxed">
                  Apakah kamu yakin ingin menukar poinmu dengan hadiah ini?
                </p>
              </div>

              <div className="flex gap-3">
                <button onClick={() => setShowModal(false)} disabled={isProcessing} className="flex-1 py-3 rounded-xl font-bold text-gray-500 hover:bg-gray-50 border border-gray-200">
                  Batal
                </button>
                <button onClick={confirmRedemption} disabled={isProcessing} className="flex-1 py-3 rounded-xl font-bold text-white bg-melon-green hover:bg-green-600 shadow-lg shadow-green-200 flex items-center justify-center gap-2">
                  {isProcessing ? 'Memproses...' : (<><Check size={18} /> Ya, Tukar</>)}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}