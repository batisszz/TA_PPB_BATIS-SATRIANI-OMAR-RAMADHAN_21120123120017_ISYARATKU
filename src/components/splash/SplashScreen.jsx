import { motion } from 'framer-motion';
import { useEffect } from 'react';

export default function SplashScreen({ onComplete }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onComplete();
    }, 3000); // Durasi splash screen 3 detik
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-cream-50">
      
      {/* Animasi Logo Custom */}
      <motion.img
        src="/isyaratkuu.png" // Pastikan file ada di folder 'public'
        alt="Logo Isyaratku"
        initial={{ scale: 0, rotate: -180, opacity: 0 }}
        animate={{ scale: 1, rotate: 0, opacity: 1 }}
        transition={{ 
          type: "spring", 
          stiffness: 260, 
          damping: 20,
          duration: 0.8 
        }}
        className="w-40 h-40 object-contain mb-6 drop-shadow-xl" 
      />
{/*Slogan */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
        className="text-melon-green font-semibold mt-2"
      >
        Belajar Isyarat Jadi Manis
      </motion.p>
    </div>
  );
}