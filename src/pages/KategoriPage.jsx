import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import { 
  ArrowLeft, 
  PlayCircle, 
  Search, 
  ArrowDownAZ, 
  ArrowUpZA, 
  ChevronLeft, 
  ChevronRight 
} from 'lucide-react';

export default function KategoriPage() {
  const { kategoriName } = useParams();
  const navigate = useNavigate();
  
  // State Data
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);

  // State Fitur (Search, Sort, Pagination)
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState('asc'); // 'asc' (A-Z) atau 'desc' (Z-A)
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 6;

  useEffect(() => {
    fetchLessonsByCategory();
  }, [kategoriName]);

  // Reset halaman ke 1 setiap kali melakukan pencarian
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  const fetchLessonsByCategory = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('lessons')
      .select('*')
      .eq('category', kategoriName); // Ambil semua data kategori ini dulu

    if (error) console.error(error);
    else setLessons(data || []);
    
    setLoading(false);
  };

  // --- LOGIKA FILTER, SORT, & PAGINATION ---

  // 1. Filter berdasarkan Search Query
  const filteredLessons = lessons.filter((item) =>
    item.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // 2. Sort A-Z atau Z-A
  const sortedLessons = filteredLessons.sort((a, b) => {
    if (sortOrder === 'asc') {
      return a.title.localeCompare(b.title);
    } else {
      return b.title.localeCompare(a.title);
    }
  });

  // 3. Pagination Slice (Potong data untuk halaman saat ini)
  const totalPages = Math.ceil(sortedLessons.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const currentLessons = sortedLessons.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  // Handler Ganti Halaman
  const goToPage = (pageNumber) => {
    if (pageNumber >= 1 && pageNumber <= totalPages) {
      setCurrentPage(pageNumber);
    }
  };

  return (
    // Update: Tambahkan md:px-0 md:pt-0 agar padding diatur layout wrapper
    <div className="min-h-screen md:min-h-0 bg-cream-50 pb-24 px-6 pt-6 md:px-0 md:pt-0 md:pb-10">
      
      {/* Header dengan Tombol Back */}
      <div className="flex items-center gap-3 mb-6">
        <button 
          onClick={() => navigate('/belajar')} 
          className="bg-white p-2 rounded-full shadow-sm hover:bg-gray-50 text-melon-dark transition-colors"
        >
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-xl font-bold text-melon-dark capitalize">
          Kategori: {kategoriName}
        </h1>
      </div>

      {/* --- TOOLBAR: SEARCH & FILTER --- */}
      {/* Update: md:max-w-md agar search bar tidak terlalu lebar di desktop */}
      <div className="flex gap-2 mb-6 md:max-w-md">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input 
            type="text" 
            placeholder="Cari materi..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 rounded-xl border border-melon-green/20 focus:outline-none focus:ring-2 focus:ring-melon-green/50 text-sm bg-white"
          />
        </div>

        {/* Sort Button Toggle */}
        <button 
          onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
          className="bg-white px-3 rounded-xl border border-melon-green/20 text-melon-green hover:bg-melon-50 transition-colors flex items-center justify-center"
        >
          {sortOrder === 'asc' ? <ArrowDownAZ size={20} /> : <ArrowUpZA size={20} />}
        </button>
      </div>

      {/* --- CONTENT GRID --- */}
      {loading ? (
        <div className="text-center text-gray-400 py-10">Memuat daftar...</div>
      ) : (
        <>
          {/* Update: Grid responsif -> Mobile 2 kolom, Desktop 3 kolom */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6 min-h-[300px] content-start">
            {currentLessons.map((item) => (
              <div 
                key={item.id} 
                onClick={() => navigate(`/belajar/detail/${item.id}`)}
                // Update: Hover effects lebih halus untuk desktop
                className="bg-white p-4 rounded-2xl shadow-sm border border-melon-green/10 cursor-pointer hover:shadow-md hover:-translate-y-1 hover:border-melon-green/30 transition-all flex flex-col items-center text-center h-full"
              >
                {/* Thumbnail */}
                <div className="w-full aspect-square bg-melon-50 rounded-xl mb-3 overflow-hidden relative group">
                  {item.image_url ? (
                    <img src={item.image_url} alt={item.title} className="w-full h-full object-cover transition-transform group-hover:scale-105" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-melon-green text-3xl font-bold">
                      {item.title.charAt(0)}
                    </div>
                  )}
                  <div className="absolute inset-0 bg-black/10 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <PlayCircle className="text-white drop-shadow-md" />
                  </div>
                </div>

                <h3 className="font-bold text-melon-dark text-sm line-clamp-2">{item.title}</h3>
              </div>
            ))}

            {currentLessons.length === 0 && (
              // Update: col-span menyesuaikan jumlah kolom
              <div className="col-span-2 md:col-span-3 text-center text-gray-400 py-8">
                <p>Tidak ada materi yang ditemukan.</p>
              </div>
            )}
          </div>

          {/* --- PAGINATION CONTROLS --- */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-4 mt-8">
              <button 
                onClick={() => goToPage(currentPage - 1)}
                disabled={currentPage === 1}
                className={`p-2 rounded-full transition-colors ${currentPage === 1 ? 'text-gray-300 cursor-not-allowed' : 'bg-white text-melon-dark shadow-sm hover:bg-gray-50'}`}
              >
                <ChevronLeft size={20} />
              </button>

              <span className="text-sm font-bold text-melon-dark">
                Halaman {currentPage} dari {totalPages}
              </span>

              <button 
                onClick={() => goToPage(currentPage + 1)}
                disabled={currentPage === totalPages}
                className={`p-2 rounded-full transition-colors ${currentPage === totalPages ? 'text-gray-300 cursor-not-allowed' : 'bg-white text-melon-dark shadow-sm hover:bg-gray-50'}`}
              >
                <ChevronRight size={20} />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}