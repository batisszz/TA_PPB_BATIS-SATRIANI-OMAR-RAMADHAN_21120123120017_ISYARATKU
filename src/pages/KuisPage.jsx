import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import { motion } from 'framer-motion';
import { ArrowLeft, Star, Trophy, Zap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function KuisPage() {
  const navigate = useNavigate();

  // State Data
  const [questions, setQuestions] = useState([]);
  const [currentLevel, setCurrentLevel] = useState(null); // 'Pemula', 'Menengah', 'Sulit'
  
  // State Gameplay
  const [currentSoal, setCurrentSoal] = useState(0);
  const [score, setScore] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [loading, setLoading] = useState(false);

  // --- 1. Fetch Soal Berdasarkan Level ---
  const startQuiz = async (level) => {
    setLoading(true);
    setCurrentLevel(level);
    
    // Ambil soal dari DB sesuai level
    const { data, error } = await supabase
      .from('quizzes')
      .select('*')
      .eq('level', level);

    if (error) {
      console.error(error);
      alert("Gagal memuat soal.");
    } else {
      // (Opsional) Acak urutan soal biar tidak bosan
      const shuffled = data.sort(() => 0.5 - Math.random()).slice(0, 10); 
      setQuestions(shuffled);
    }
    setLoading(false);
  };

  // --- 2. Handle Jawaban ---
  const handleAnswer = async (selectedOption) => {
    const currentQuestion = questions[currentSoal];
    const isCorrect = selectedOption === currentQuestion.answer;
    
    // Hitung poin tambahan (ambil dari column 'points' di DB)
    const pointsEarned = isCorrect ? currentQuestion.points : 0;
    
    // Update Score State Lokal
    const newScore = score + pointsEarned;
    setScore(newScore);

    // Cek apakah ini soal terakhir
    if (currentSoal + 1 < questions.length) {
      // Lanjut soal berikutnya
      setCurrentSoal(currentSoal + 1);
    } else {
      // Selesai
      setIsFinished(true);
      await saveScoreToProfile(newScore);
    }
  };

  // --- 3. Simpan Skor ke Database User ---
  const saveScoreToProfile = async (finalScore) => {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      // Jika Guest, tidak simpan ke DB
      setLoading(false);
      return;
    }

    // Ambil poin lama user
    const { data: profile } = await supabase
      .from('profiles')
      .select('points')
      .eq('id', user.id)
      .single();

    // Tambahkan poin baru ke poin lama
    const totalPoints = (profile?.points || 0) + finalScore;

    // Update DB
    await supabase
      .from('profiles')
      .update({ points: totalPoints })
      .eq('id', user.id);
      
    setLoading(false);
  };

  // --- TAMPILAN 1: PILIH LEVEL ---
  if (!currentLevel && !isFinished) {
    return (
      // Update: md:pt-0 dan md:px-0 untuk desktop wrapper
      <div className="min-h-screen md:min-h-0 bg-cream-50 pb-24 px-6 pt-6 md:pt-0 md:px-0">
        
        {/* Update: Header dengan tombol back */}
        <div className="flex items-center gap-3 mb-6 md:mb-8">
          <h1 className="text-2xl font-bold text-melon-dark">Zona Kuis 🍉</h1>
        </div>
        
        <p className="text-gray-500 mb-6 md:text-lg">Pilih tingkat kesulitanmu untuk mulai mengumpulkan poin!</p>

        {/* Update: Grid Layout untuk Desktop (3 kolom) */}
        <div className="space-y-4 md:space-y-0 md:grid md:grid-cols-3 md:gap-6">
          <LevelCard 
            title="Pemula" 
            desc="Soal dasar, poin standar (10 poin)" 
            icon={<Star className="text-yellow-400 fill-yellow-400" />} 
            color="border-l-4 border-green-400"
            onClick={() => startQuiz('Pemula')} 
            loading={loading}
          />
          <LevelCard 
            title="Menengah" 
            desc="Tantangan lebih, poin lebih besar (20 poin)" 
            icon={<Zap className="text-blue-400 fill-blue-400" />} 
            color="border-l-4 border-blue-400"
            onClick={() => startQuiz('Menengah')} 
            loading={loading}
          />
          <LevelCard 
            title="Sulit" 
            desc="Khusus ahli, poin maksimal (30 poin)" 
            icon={<Trophy className="text-red-400 fill-red-400" />} 
            color="border-l-4 border-red-400"
            onClick={() => startQuiz('Sulit')} 
            loading={loading}
          />
        </div>
      </div>
    );
  }

  // --- TAMPILAN 2: HASIL AKHIR ---
  if (isFinished) return (
    <div className="min-h-screen md:min-h-0 bg-cream-50 flex flex-col items-center justify-center p-6 pb-24 md:pb-10 md:pt-10">
      <motion.div 
        initial={{ scale: 0 }} animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 20 }}
        className="text-8xl mb-4"
      >
        🎉
      </motion.div>
      <h2 className="text-3xl font-bold text-melon-dark">Kuis Selesai!</h2>
      <p className="text-gray-500 mt-2">Kamu hebat! Total skor yang didapat:</p>
      
      {/* Update: Kartu skor lebih lebar di desktop */}
      <div className="mt-6 bg-white px-10 py-6 md:px-20 md:py-10 rounded-2xl shadow-xl border border-melon-green/20 text-center">
        <span className="text-5xl md:text-7xl font-bold text-melon-red">{score}</span>
        <span className="text-sm md:text-base text-gray-400 block mt-1">Poin</span>
      </div>

      <div className="flex gap-4 mt-10 w-full max-w-xs md:max-w-md">
        <button 
          onClick={() => window.location.reload()} 
          className="flex-1 bg-white border border-melon-green text-melon-green py-3 rounded-xl font-bold hover:bg-green-50 transition-colors"
        >
          Menu Kuis
        </button>
        <button 
          onClick={() => navigate('/reward')} 
          className="flex-1 bg-melon-green text-white py-3 rounded-xl font-bold shadow-lg shadow-green-200 hover:bg-green-600 transition-colors"
        >
          Tukar Poin
        </button>
      </div>
    </div>
  );

  // --- TAMPILAN 3: LOADING ---
  if (loading || questions.length === 0) return (
    <div className="min-h-screen md:min-h-[50vh] bg-cream-50 flex flex-col items-center justify-center text-melon-dark font-medium">
       <p>{loading ? "Menyiapkan soal..." : "Belum ada soal di level ini 😅"}</p>
       {!loading && <button onClick={() => window.location.reload()} className="block mt-4 text-sm underline text-melon-red">Kembali</button>}
    </div>
  );

  // --- TAMPILAN 4: PERTANYAAN (Main Quiz) ---
  const question = questions[currentSoal];

  return (
    // Update: Container responsif
    <div className="min-h-screen md:min-h-0 bg-cream-50 pb-24 px-6 pt-10 md:pt-4 md:px-0">
      
      {/* Update: Wrapper kartu soal di tengah (centered) & max-width */}
      <div className="bg-white p-6 md:p-10 rounded-3xl shadow-xl border-b-8 border-melon-green/20 relative overflow-hidden md:max-w-4xl md:mx-auto">
        
        {/* Progress Bar */}
        <div className="absolute top-0 left-0 h-2 bg-melon-green transition-all duration-300" style={{ width: `${((currentSoal + 1) / questions.length) * 100}%` }}></div>

        <div className="flex justify-between mb-6 text-gray-500 text-sm font-medium">
          <span className="bg-gray-100 px-3 py-1 rounded-full">Soal {currentSoal + 1} / {questions.length}</span>
          <span className="flex items-center gap-1 text-melon-red"><Star size={14} fill="currentColor"/> {score}</span>
        </div>

        {/* Soal - Ukuran teks responsif */}
        <h2 className="text-xl md:text-2xl font-bold mb-8 text-melon-dark leading-relaxed">
          {question.question}
        </h2>

        {/* Update: Grid opsi jawaban 2 kolom di desktop */}
        <div className="grid gap-3 md:grid-cols-2 md:gap-5">
          {question.options.map((opt, idx) => (
            <motion.button 
              whileTap={{ scale: 0.98 }}
              key={idx}
              onClick={() => handleAnswer(opt)}
              className="p-4 rounded-xl border-2 border-gray-100 hover:bg-melon-50 hover:border-melon-green text-left transition-all font-medium text-gray-700 active:bg-melon-200 h-full flex items-center"
            >
              {opt}
            </motion.button>
          ))}
        </div>
      </div>
    </div>
  );
}

// Komponen Kecil untuk Kartu Level
function LevelCard({ title, desc, icon, color, onClick, loading }) {
  return (
    <button 
      onClick={onClick}
      disabled={loading}
      // Update: Hover scale untuk desktop
      className={`w-full bg-white p-5 rounded-2xl shadow-sm hover:shadow-md hover:scale-[1.02] transition-all flex items-center gap-4 text-left ${color}`}
    >
      <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center shrink-0">
        {icon}
      </div>
      <div>
        <h3 className="font-bold text-lg text-melon-dark">{title}</h3>
        <p className="text-xs text-gray-500">{desc}</p>
      </div>
    </button>
  );
}