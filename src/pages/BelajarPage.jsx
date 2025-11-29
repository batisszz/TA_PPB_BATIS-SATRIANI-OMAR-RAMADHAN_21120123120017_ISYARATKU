import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { useNavigate } from 'react-router-dom';
import { Layers, ChevronRight } from 'lucide-react';

export default function BelajarPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    // Kita ambil semua data, lalu filter kategori unik di client-side
    // (Atau bisa pakai RPC function di Supabase untuk select distinct, tapi cara ini lebih simpel untuk pemula)
    const { data, error } = await supabase
      .from('lessons')
      .select('category');

    if (data) {
      // Ambil nilai unik dari kolom category
      const uniqueCategories = [...new Set(data.map(item => item.category))];
      setCategories(uniqueCategories);
    }
    setLoading(false);
  };

  // Helper untuk memberikan ikon/warna beda tiap kategori
  const getCategoryStyle = (cat) => {
    const lower = cat.toLowerCase();
    if (lower.includes('abjad') || lower.includes('huruf')) return { icon: '🔤', color: 'bg-red-100 text-red-600' };
    if (lower.includes('angka') || lower.includes('nomor')) return { icon: '🔢', color: 'bg-blue-100 text-blue-600' };
    if (lower.includes('sapaan')) return { icon: '👋', color: 'bg-yellow-100 text-yellow-600' };
    if (lower.includes('keluarga')) return { icon: '👨‍👩‍👧', color: 'bg-purple-100 text-purple-600' };
    return { icon: '📚', color: 'bg-melon-100 text-melon-green' }; // Default
  };

  return (
    // Update 1: Tambahkan md:px-0 md:pt-0 karena padding desktop diatur layout wrapper
    // Update 2: md:pb-10 agar jarak bawah tidak terlalu jauh di desktop
    <div className="min-h-screen md:min-h-0 bg-cream-50 pb-24 px-6 pt-6 md:px-0 md:pt-0 md:pb-10">
      
      <h1 className="text-2xl font-bold text-melon-dark mb-2">Mulai Belajar 🍉</h1>
      <p className="text-gray-500 mb-6">Pilih kategori yang ingin kamu pelajari.</p>
      
      {loading ? (
        <div className="text-center text-gray-400 mt-10">Memuat kategori...</div>
      ) : (
        // Update 3: Grid System
        // - Mobile: grid-cols-1 (Default)
        // - Tablet (md): grid-cols-2
        // - Laptop (lg): grid-cols-3
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat, index) => {
            const style = getCategoryStyle(cat);
            return (
              <div 
                key={index} 
                onClick={() => navigate(`/belajar/kategori/${cat}`)}
                // Update 4: Hover effect yang lebih kerasa di desktop (border color change)
                className="bg-white p-5 rounded-2xl shadow-sm border border-melon-green/10 flex items-center justify-between cursor-pointer hover:shadow-md hover:scale-[1.02] hover:border-melon-green/40 transition-all"
              >
                <div className="flex items-center gap-4">
                  <div className={`w-14 h-14 rounded-full flex items-center justify-center text-2xl ${style.color}`}>
                    {style.icon}
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-melon-dark capitalize">{cat}</h3>
                    <p className="text-xs text-gray-400">Ketuk untuk membuka</p>
                  </div>
                </div>
                <div className="bg-gray-50 p-2 rounded-full text-gray-400">
                  <ChevronRight size={20} />
                </div>
              </div>
            );
          })}
          
          {categories.length === 0 && (
            <div className="col-span-full text-center p-8 bg-white rounded-xl border border-dashed border-gray-300">
              <Layers className="mx-auto text-gray-300 mb-2" />
              <p className="text-gray-500">Belum ada kategori materi.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}