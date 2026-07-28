import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Users, Map, Medal } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { getCountryName } from '../utils/countryUtils';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { Link } from 'react-router-dom';

interface Country {
  name: { common: string };
  cca3: string;
  population: number;
  area: number;
  flags: { svg: string };
}

export default function LeaderboardPage() {
  const { t, i18n } = useTranslation();
  const [activeCategory, setActiveCategory] = useState<'population' | 'area'>('population');

  const { data: countries = [], isLoading } = useQuery({
    queryKey: ['countries'],
    queryFn: async () => {
      const response = await axios.get<Country[]>('/countries.json');
      return response.data;
    },
    staleTime: 1000 * 60 * 60,
  });

  const top10 = useMemo(() => {
    if (countries.length === 0) return [];
    const sorted = [...countries].sort((a, b) => {
      if (activeCategory === 'population') {
        return b.population - a.population;
      } else {
        return (b.area || 0) - (a.area || 0);
      }
    });
    return sorted.slice(0, 10);
  }, [countries, activeCategory]);

  const podium = top10.slice(0, 3);
  const others = top10.slice(3);

  // Podium Order: 2nd place (left), 1st place (center), 3rd place (right)
  const podiumOrder = [
    { rank: 2, data: podium[1], color: 'from-slate-300 to-slate-500', height: 'h-48 md:h-64' },
    { rank: 1, data: podium[0], color: 'from-yellow-300 to-yellow-600', height: 'h-56 md:h-80', scale: 'scale-105 z-10' },
    { rank: 3, data: podium[2], color: 'from-amber-600 to-amber-900', height: 'h-40 md:h-52' }
  ];

  const formatValue = (val: number) => {
    if (val >= 1000000) return `${(val / 1000000).toFixed(1)}M`;
    if (val >= 1000) return `${(val / 1000).toFixed(1)}K`;
    return val.toString();
  };

  return (
    <div className="pt-24 px-4 max-w-5xl mx-auto w-full min-h-screen pb-20">
      <div className="text-center mb-10">
        <h1 className="text-4xl md:text-5xl font-extrabold mb-4">{t('leaderboard.title') || "Dünyanın Enleri"}</h1>
        <p className="text-slate-500 max-w-2xl mx-auto">
          {t('leaderboard.subtitle') || "En kalabalık ve en büyük ülkelerin liderlik tablosu."}
        </p>
      </div>

      <div className="flex justify-center mb-16">
        <div className="glass p-1 rounded-full flex overflow-x-auto max-w-full no-scrollbar">
          <button
            onClick={() => setActiveCategory('population')}
            className={`whitespace-nowrap px-6 py-3 rounded-full font-bold transition-all flex items-center gap-2 ${activeCategory === 'population' ? 'bg-teal-500 text-white shadow-[0_0_20px_rgba(20,184,166,0.4)] scale-105' : 'text-slate-500 hover:text-slate-300'}`}
          >
            <Users className="h-5 w-5" />
            {t('leaderboard.mostPopulated') || "En Kalabalık"}
          </button>
          <button
            onClick={() => setActiveCategory('area')}
            className={`whitespace-nowrap px-6 py-3 rounded-full font-bold transition-all flex items-center gap-2 ${activeCategory === 'area' ? 'bg-orange-500 text-white shadow-[0_0_20px_rgba(249,115,22,0.4)] scale-105' : 'text-slate-500 hover:text-slate-300'}`}
          >
            <Map className="h-5 w-5" />
            {t('leaderboard.largest') || "En Büyük Yüzölçümü"}
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="text-center py-20 animate-pulse font-bold">Yükleniyor...</div>
      ) : (
        <>
          {/* VISUAL PODIUM FOR TOP 3 */}
          <div className="flex justify-center items-end gap-2 md:gap-6 mb-16 mt-10">
            <AnimatePresence mode="popLayout">
              {podiumOrder.map((item, index) => {
                if (!item.data) return null;
                const value = activeCategory === 'population' ? item.data.population : (item.data.area || 0);

                return (
                  <motion.div 
                    key={item.data.cca3 + activeCategory}
                    initial={{ opacity: 0, y: 50 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    transition={{ type: "spring", bounce: 0.4, delay: index * 0.1 }}
                    className={`flex flex-col items-center w-28 md:w-48 ${item.scale || ''}`}
                  >
                    <div className="flex flex-col items-center mb-4 text-center">
                      <div className="relative mb-2 group">
                        <img 
                          src={item.data.flags.svg} 
                          alt={getCountryName(item.data, i18n.language)} 
                          className={`w-16 h-12 md:w-24 md:h-16 object-cover rounded-lg shadow-xl border-2 ${item.rank === 1 ? 'border-yellow-400' : 'border-slate-600'}`}
                        />
                        <div className="absolute -top-4 -right-4 bg-slate-900 rounded-full p-1 shadow-lg border border-slate-700">
                          {item.rank === 1 ? <Trophy className="h-5 w-5 text-yellow-400" /> : <Medal className={`h-5 w-5 ${item.rank === 2 ? 'text-slate-300' : 'text-amber-600'}`} />}
                        </div>
                      </div>
                      <h2 className="text-sm md:text-xl font-bold line-clamp-1 group-hover:text-blue-400 transition-colors w-full px-2" title={getCountryName(item.data, i18n.language)}>
                        {getCountryName(item.data, i18n.language)}
                      </h2>
                      <div className="text-xs md:text-sm font-black text-slate-400 mt-1">
                        {formatValue(value)}
                      </div>
                    </div>
                    
                    {/* The Podium Bar */}
                    <div className={`w-full rounded-t-xl bg-gradient-to-t ${item.color} shadow-2xl relative flex items-start justify-center pt-4 ${item.height}`}>
                      <span className="text-2xl md:text-4xl font-black text-black/50">{item.rank}</span>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          {/* LIST FOR 4th to 10th */}
          <div className="space-y-3 md:space-y-4">
            <AnimatePresence mode="popLayout">
              {others.map((country, index) => {
                const rank = index + 4;
                const value = activeCategory === 'population' ? country.population : (country.area || 0);

                return (
                  <motion.div
                    layout
                    initial={{ opacity: 0, x: -30 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 30 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                    key={country.cca3 + activeCategory}
                    className="glass p-3 md:p-5 rounded-2xl flex items-center gap-3 md:gap-6 group hover:border-blue-500/50 border border-transparent transition-all"
                  >
                    <div className="w-8 h-8 md:w-12 md:h-12 rounded-full flex items-center justify-center font-black text-sm md:text-lg shrink-0 bg-slate-800 text-slate-400 border border-slate-700">
                      #{rank}
                    </div>
                    
                    <img 
                      src={country.flags.svg} 
                      alt={getCountryName(country, i18n.language)} 
                      className="w-12 h-8 md:w-16 md:h-10 object-cover rounded shadow border border-slate-700 shrink-0" 
                      loading="lazy"
                    />
                    
                    <div className="flex-1 flex flex-col items-start gap-1">
                      <h3 className="font-bold text-lg md:text-xl text-white group-hover:text-blue-400 transition-colors line-clamp-1">
                        {getCountryName(country, i18n.language)}
                      </h3>
                    </div>
                    
                    <div className="text-right shrink-0">
                      <div className="text-lg md:text-2xl font-black text-white">
                        {formatValue(value)}
                      </div>
                      <div className="text-[9px] md:text-xs text-slate-500 uppercase font-bold tracking-wider hidden sm:block">
                        {activeCategory === 'population' ? "İnsan (Kişi)" : "km² (Yüzölçümü)"}
                      </div>
                    </div>

                    <div className="hidden md:block shrink-0">
                      <Link to={`/compare?a=${country.cca3}&b=TUR`} className="px-4 py-2 bg-slate-900 border border-slate-700 hover:bg-blue-600 rounded-xl font-bold text-sm transition-colors block whitespace-nowrap">
                        {t('dashboard.compareNow') || "Karşılaştır"}
                      </Link>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </>
      )}
    </div>
  );
}
