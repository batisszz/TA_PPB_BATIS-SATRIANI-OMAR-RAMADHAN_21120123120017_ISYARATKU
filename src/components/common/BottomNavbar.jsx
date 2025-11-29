import { Home, BookOpen, Trophy, User, Gift } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

export default function BottomNavbar() {
  const location = useLocation();
  const menus = [
    { icon: Home, label: 'Beranda', path: '/' },
    { icon: BookOpen, label: 'Belajar', path: '/belajar' },
    { icon: Trophy, label: 'Kuis', path: '/kuis' },
    { icon: Gift, label: 'Reward', path: '/reward' },
    { icon: User, label: 'Profil', path: '/profil' },
  ];

  return (
    <div className="fixed bottom-0 w-full bg-white border-t border-melon-green/20 pb-2 pt-2 z-40 rounded-t-2xl shadow-[0_-5px_10px_rgba(0,0,0,0.05)]">
      <div className="flex justify-around items-center">
        {menus.map((item, index) => {
          const isActive = location.pathname === item.path;
          return (
            <Link key={index} to={item.path} className="flex flex-col items-center gap-1 p-2">
              <item.icon 
                size={24} 
                className={`transition-all ${isActive ? 'text-melon-red fill-melon-red/20 scale-110' : 'text-gray-400'}`} 
              />
              <span className={`text-[10px] font-medium ${isActive ? 'text-melon-red' : 'text-gray-400'}`}>
                {item.label}
              </span>
            </Link>
          )
        })}
      </div>
    </div>
  );
}