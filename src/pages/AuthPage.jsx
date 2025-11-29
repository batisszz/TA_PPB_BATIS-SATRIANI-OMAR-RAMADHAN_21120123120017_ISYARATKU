import { useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { useNavigate } from 'react-router-dom';

export default function AuthPage() {
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState(''); // Supabase pakai email by default
  const [password, setPassword] = useState('');
  const [isLogin, setIsLogin] = useState(true);
  const navigate = useNavigate();

  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true);
    let result;

    if (isLogin) {
      result = await supabase.auth.signInWithPassword({ email, password });
    } else {
      result = await supabase.auth.signUp({ 
        email, 
        password,
        options: { data: { full_name: 'Pengguna Baru' } } // Metadata awal
      });
    }

    if (result.error) {
      alert(result.error.message);
    } else {
      // Jika register, buat row di tabel profiles manual jika trigger SQL belum dibuat
      if(!isLogin && result.data.user) {
          await supabase.from('profiles').insert([{ id: result.data.user.id, username: email.split('@')[0], points: 0 }]);
          alert("Registrasi sukses! Silakan login.");
          setIsLogin(true);
      } else {
          navigate('/');
      }
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-cream-50 flex flex-col items-center justify-center p-6">
      <div className="bg-white p-8 rounded-3xl shadow-xl w-full max-w-sm">
        <h1 className="text-3xl font-bold text-center text-melon-red mb-2">Isyaratku 🍉</h1>
        <p className="text-center text-gray-500 mb-8">{isLogin ? 'Masuk untuk belajar' : 'Daftar akun baru'}</p>

        <form onSubmit={handleAuth} className="space-y-4">
          <input 
            type="email" placeholder="Email" required
            className="w-full p-3 bg-gray-50 rounded-xl border border-gray-200"
            value={email} onChange={(e) => setEmail(e.target.value)}
          />
          <input 
            type="password" placeholder="Password" required
            className="w-full p-3 bg-gray-50 rounded-xl border border-gray-200"
            value={password} onChange={(e) => setPassword(e.target.value)}
          />
          <button disabled={loading} className="w-full bg-melon-red text-white py-3 rounded-xl font-bold shadow-lg hover:bg-rose-600 transition">
            {loading ? 'Loading...' : (isLogin ? 'Masuk' : 'Daftar')}
          </button>
        </form>

        <div className="mt-6 text-center text-sm">
          <p className="text-gray-500">
            {isLogin ? 'Belum punya akun?' : 'Sudah punya akun?'} 
            <span onClick={() => setIsLogin(!isLogin)} className="text-melon-green font-bold cursor-pointer ml-1">
              {isLogin ? 'Daftar' : 'Login'}
            </span>
          </p>
          <p onClick={() => navigate('/')} className="mt-4 text-gray-400 cursor-pointer text-xs underline">
            Masuk sebagai Tamu
          </p>
        </div>
      </div>
    </div>
  );
}