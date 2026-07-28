import { Link, useLocation } from 'react-router-dom';
import { Home, Search, Gamepad2, Globe2, Trophy } from 'lucide-react';
import { useTranslation } from 'react-i18next';


export default function BottomNav() {
  const { t } = useTranslation();
  const location = useLocation();

  const navItems = [
    { name: t('nav.home') || 'Ana Sayfa', path: '/home', icon: <Home className="h-6 w-6" /> },
    { name: t('nav.countries') || 'Arama', path: '/search', icon: <Search className="h-6 w-6" /> },
    { name: 'Küre', path: '/globe', icon: <Globe2 className="h-6 w-6" /> },
    { name: t('nav.games') || 'Oyunlar', path: '/games', icon: <Gamepad2 className="h-6 w-6" /> },
    { name: 'Liderler', path: '/leaderboard', icon: <Trophy className="h-6 w-6" /> },
  ];

  return (
    <div className="md:hidden fixed bottom-4 left-4 right-4 z-50">
      <div className="bg-slate-900/80 backdrop-blur-xl border border-white/10 rounded-3xl shadow-2xl overflow-hidden pb-[env(safe-area-inset-bottom)]">
        <div className="flex justify-around items-center h-16 px-2">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path || (item.path === '/home' && location.pathname === '/');
            
            // Define colors for each item
            let colorClass = 'text-blue-400';
            let bgClass = 'bg-blue-500/20';
            if (item.path === '/home') { colorClass = 'text-pink-500'; bgClass = 'bg-pink-500/20'; }
            if (item.path === '/search') { colorClass = 'text-sky-400'; bgClass = 'bg-sky-400/20'; }
            if (item.path === '/globe') { colorClass = 'text-purple-500'; bgClass = 'bg-purple-500/20'; }
            if (item.path === '/games') { colorClass = 'text-orange-500'; bgClass = 'bg-orange-500/20'; }
            if (item.path === '/leaderboard') { colorClass = 'text-yellow-400'; bgClass = 'bg-yellow-400/20'; }

            return (
              <Link
                key={item.path}
                to={item.path}
                className="relative flex flex-col items-center justify-center w-full h-full space-y-1 group"
              >
                {isActive && (
                  <div
                    className={`absolute inset-0 ${bgClass} rounded-2xl m-1 border border-white/5 shadow-lg transition-all duration-300`}
                  />
                )}
                <div className={`relative z-10 transition-all duration-300 ${colorClass} ${isActive ? 'scale-110 drop-shadow-md' : 'opacity-50 group-hover:opacity-100'}`}>
                  {item.icon}
                </div>
                <span className={`relative z-10 text-[10px] font-bold transition-all duration-300 ${colorClass} ${isActive ? '' : 'opacity-50'}`}>
                  {item.name}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
