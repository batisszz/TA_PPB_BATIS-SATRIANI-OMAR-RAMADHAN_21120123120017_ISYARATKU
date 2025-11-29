import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import { ArrowLeft, PlayCircle, CheckCircle, AlertCircle, Check, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function DetailBelajarPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [lesson, setLesson] = useState(null);
  const [loading, setLoading] = useState(true);

  // State untuk Notifikasi Custom (Toast)
  const [toast, setToast] = useState({ show: false, message: '', type: 'info' });

  useEffect(() => {
    fetchDetail();
  }, [id]);

  // Helper Toast
  const showToast = (message, type = 'info') => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast((prev) => ({ ...prev, show: false })), 3000);
  };

  const fetchDetail = async () => {
    const { data, error } = await supabase
      .from('lessons')
      .select('*')
      .eq('id', id)
      .single();
      
    if (error) {
      console.error(error);
      showToast("Materi tidak ditemukan", "error");
      setTimeout(() => navigate('/belajar'), 2000); // Redirect setelah toast muncul
    } else {
      setLesson(data);
    }
    setLoading(false);
  };

  const handleComplete = () => {
    // Di sini nanti bisa ditambah logic update database 'user_progress'
    showToast("Selamat! Materi diselesaikan.", "success");
    
    // Beri jeda sedikit agar user membaca toast sebelum pindah
    setTimeout(() => {
        navigate('/belajar');
    }, 1500);
  };

  if (loading) return <div className="p-10 text-center text-gray-500">Memuat materi... 🍉</div>;
  if (!lesson) return null;

  return (
    <div className="min-h-screen bg-cream-50 pb-24 md:pb-12 md:px-0 relative">
      
      {/* --- TOAST NOTIFICATION --- */}
      <AnimatePresence>
        {toast.show && (
          <motion.div 
            initial={{ opacity: 0, y: -50 }} 
            animate={{ opacity: 1, y: 0 }} 
            exit={{ opacity: 0, y: -20 }}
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

      {/* Wrapper Desktop: Membuat layout kotak putih di tengah layar */}
      <div className="md:max-w-5xl md:mx-auto md:bg-white md:rounded-3xl md:shadow-sm md:overflow-hidden md:flex md:min-h-[500px] md:mt-8">
        
        {/* --- BAGIAN KIRI: MEDIA (Gambar/Video) --- */}
        {/* Mobile: h-64 full width. Desktop: w-1/2 full height */}
        <div className="relative h-64 md:h-auto md:w-1/2 bg-melon-red shrink-0">
          
          {/* Tombol Back Mobile (Hanya muncul di HP) */}
          <button 
            onClick={() => navigate(-1)} 
            className="md:hidden absolute top-6 left-6 z-10 bg-white/30 backdrop-blur-md p-2 rounded-full text-white hover:bg-white/50 transition"
          >
            <ArrowLeft size={24} />
          </button>

          {/* Gambar/Thumbnail */}
          <div className="w-full h-full flex items-center justify-center bg-gray-200 overflow-hidden relative group">
             {lesson.image_url ? (
               <img src={lesson.image_url} alt={lesson.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
             ) : (
               <span className="text-6xl">🎥</span>
             )}
             
             {/* Play Icon Overlay */}
             <div className="absolute inset-0 flex items-center justify-center bg-black/10 group-hover:bg-black/20 transition-colors cursor-pointer">
             </div>
          </div>
        </div>

        {/* --- BAGIAN KANAN: KONTEN TEXT --- */}
        {/* Mobile: Card effect (-mt-6). Desktop: Normal padding, no negative margin */}
        <div className="px-6 py-6 -mt-6 bg-cream-50 rounded-t-3xl relative z-10 md:mt-0 md:bg-white md:w-1/2 md:p-10 md:flex md:flex-col">
          
          {/* Tombol Back Desktop (Hanya muncul di Desktop) */}
          <button 
            onClick={() => navigate(-1)} 
            className="hidden md:flex items-center gap-2 text-gray-500 hover:text-melon-dark mb-6 transition-colors font-medium w-fit"
          >
            <ArrowLeft size={20} /> Kembali
          </button>

          <div className="flex flex-col items-start mb-4 md:mb-6">
            <span className="bg-melon-100 text-melon-green text-xs font-bold px-3 py-1 rounded-full mb-2 uppercase tracking-wide">
              {lesson.category || 'Umum'}
            </span>
            <h1 className="text-2xl md:text-3xl font-bold text-melon-dark leading-tight">{lesson.title}</h1>
          </div>

          <div className="prose prose-sm md:prose-base text-gray-600 mb-8 flex-1">
            <h3 className="font-bold text-gray-800 mb-2 text-base md:text-lg">Deskripsi</h3>
            <p className="mb-6 leading-relaxed">{lesson.description}</p>
            
            <h3 className="font-bold text-gray-800 mb-2 text-base md:text-lg">Cara Memperagakan:</h3>
            <div className="bg-white md:bg-gray-50 p-4 rounded-xl border border-gray-100 md:border-0">
               <p className="whitespace-pre-line leading-relaxed text-gray-700">
                 {lesson.content || "Konten teks instruksi materi akan ditampilkan di sini. Ikuti gerakan tangan sesuai dengan video di samping."}
               </p>
            </div>
          </div>

          {/* Tombol Selesai */}
          <button 
            onClick={handleComplete}
            className="w-full bg-melon-red text-white py-4 rounded-xl font-bold shadow-lg shadow-red-200 flex items-center justify-center gap-2 hover:bg-rose-600 transition transform active:scale-[0.98] mt-auto"
          >
            <CheckCircle size={20} /> Tandai Selesai
          </button>
        </div>
      </div>

    </div>
  );
}