import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import confetti from 'canvas-confetti';
import { useAuth } from '../contexts/AuthContext';
import { useTranslation } from 'react-i18next';
import { Users, Map, Swords, RotateCcw, Cpu, Gem, Crosshair } from 'lucide-react';

interface Country {
  name: { common: string };
  cca3: string;
  population: number;
  area: number;
  flags: { svg: string };
  translations?: Record<string, { common: string }>;
  aiPower?: number;
  minerals?: number;
  military?: number;
}

type StatType = 'population' | 'area' | 'aiPower' | 'minerals' | 'military';

const generateExtendedStats = (country: Country): Country => {
  let hash = 0;
  for (let i = 0; i < country.cca3.length; i++) {
    hash = country.cca3.charCodeAt(i) + ((hash << 5) - hash);
  }
  
  const overrides: Record<string, any> = {
    'USA': { aiPower: 98, minerals: 45, military: 99 },
    'CHN': { aiPower: 95, minerals: 30, military: 96 },
    'RUS': { aiPower: 80, minerals: 75, military: 92 },
    'TUR': { aiPower: 70, minerals: 15, military: 85 },
    'JPN': { aiPower: 92, minerals: 2, military: 75 },
    'GBR': { aiPower: 88, minerals: 5, military: 82 },
    'IND': { aiPower: 85, minerals: 20, military: 90 },
    'FRA': { aiPower: 86, minerals: 4, military: 84 },
    'DEU': { aiPower: 89, minerals: 6, military: 80 },
    'ZAF': { aiPower: 50, minerals: 55, military: 60 },
    'AUS': { aiPower: 75, minerals: 65, military: 70 },
  };

  if (overrides[country.cca3]) {
    return { ...country, ...overrides[country.cca3] };
  }

  const pseudoRandom = (seed: number, min: number, max: number) => {
    const x = Math.sin(seed) * 10000;
    const random = x - Math.floor(x);
    return Math.floor(random * (max - min + 1)) + min;
  };

  return {
    ...country,
    aiPower: pseudoRandom(hash, 20, 85),
    minerals: pseudoRandom(hash + 1, 1, 40),
    military: pseudoRandom(hash + 2, 20, 80)
  };
};

export default function BattlePage() {
  const { addXp, isAuthenticated } = useAuth();
  const { t, i18n } = useTranslation();
  
  const [userCard, setUserCard] = useState<Country | null>(null);
  const [botCard, setBotCard] = useState<Country | null>(null);
  
  const [battleStat, setBattleStat] = useState<StatType | null>(null);
  const [battleResult, setBattleResult] = useState<'win' | 'loss' | 'draw' | null>(null);
  const [isBotRevealed, setIsBotRevealed] = useState(false);

  const { data: countries = [], isLoading } = useQuery({
    queryKey: ['countries'],
    queryFn: async () => {
      const response = await axios.get<Country[]>('/countries.json');
      return response.data;
    },
    staleTime: 1000 * 60 * 60,
  });

  const startNewGame = () => {
    if (countries.length < 2) return;
    
    const shuffled = [...countries].sort(() => 0.5 - Math.random());
    setUserCard(generateExtendedStats(shuffled[0]));
    setBotCard(generateExtendedStats(shuffled[1]));
    
    setBattleStat(null);
    setBattleResult(null);
    setIsBotRevealed(false);
  };

  useEffect(() => {
    if (countries.length > 0 && !userCard) {
      startNewGame();
    }
  }, [countries]);

  const handleBattle = (stat: StatType) => {
    if (battleResult || !userCard || !botCard) return;

    setBattleStat(stat);
    setIsBotRevealed(true);

    const userVal = (userCard as any)[stat] || 0;
    const botVal = (botCard as any)[stat] || 0;

    setTimeout(() => {
      if (userVal > botVal) {
        setBattleResult('win');
        if (isAuthenticated) addXp(50);
        confetti({
          particleCount: 150,
          spread: 80,
          origin: { y: 0.6 },
          colors: ['#22c55e', '#eab308', '#3b82f6']
        });
      } else if (botVal > userVal) {
        setBattleResult('loss');
      } else {
        setBattleResult('draw');
      }
    }, 1200);
  };

  const formatValue = (val: number, type: StatType) => {
    const formatted = new Intl.NumberFormat('en-US').format(val);
    if (type === 'area') return `${formatted} km²`;
    if (type === 'minerals') return `$${formatted} Trilyon`;
    if (type === 'aiPower' || type === 'military') return `${formatted}/100`;
    return formatted; // Population
  };

  const getCountryName = (country: Country) => {
    if (i18n.language === 'tr' && country.translations?.tur?.common) {
      return country.translations.tur.common;
    }
    return country.name.common;
  };

  return (
    <div className="pt-16 md:pt-24 px-4 max-w-6xl mx-auto w-full min-h-screen pb-24">
      <div className="text-center mb-6 md:mb-10">
        <h1 className="text-3xl md:text-5xl font-extrabold mb-2 text-transparent bg-clip-text bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center gap-3">
          <Swords className="h-8 w-8 md:h-12 md:w-12 text-purple-500" />
          {t('battle.title', 'Yapay Zeka Savaşları')}
        </h1>
        <p className="text-slate-500 text-sm md:text-base font-medium">
          {t('battle.subtitle', 'Yeni dünya düzeni! Kartındaki en güçlü modern stratejiyi seç ve bilgisayarı yen.')}
        </p>
      </div>

      {isLoading || !userCard || !botCard ? (
        <div className="text-center py-20 animate-pulse font-bold text-xl text-purple-500">Holografik Kartlar Yükleniyor...</div>
      ) : (
        <div className="relative">
          
          {/* QUESTION PROMPT */}
          {!battleResult && (
            <div className="text-center mb-8 bg-slate-900/80 border border-purple-500/30 p-4 rounded-xl max-w-2xl mx-auto shadow-[0_0_20px_rgba(168,85,247,0.2)]">
              <h2 className="text-xl md:text-2xl font-bold text-white">
                Sence <span className="text-blue-400">{getCountryName(userCard)}</span> hangi alanda <span className="text-pink-400">{getCountryName(botCard)}</span>'ni yenebilir?
              </h2>
              <p className="text-purple-300 text-sm mt-1 animate-pulse">Hemen stratejini seç ve hamleni yap!</p>
            </div>
          )}

          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 hidden md:flex items-center justify-center w-20 h-20 rounded-full bg-slate-900 border-4 border-purple-500 shadow-[0_0_30px_rgba(168,85,247,0.5)]">
            <span className="text-3xl font-black italic text-transparent bg-clip-text bg-gradient-to-r from-purple-500 to-pink-500">VS</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-12 relative z-10">
            
            {/* USER CARD */}
            <motion.div 
              initial={{ x: -100, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              className={`glass rounded-3xl overflow-hidden border-2 transition-all duration-500 relative ${
                battleResult === 'win' ? 'border-green-500 shadow-[0_0_50px_rgba(34,197,94,0.4)] scale-[1.02]' : 
                battleResult === 'loss' ? 'border-red-500 opacity-60 scale-[0.98]' : 
                'border-blue-500/50 shadow-[0_0_30px_rgba(59,130,246,0.15)] hover:shadow-[0_0_40px_rgba(59,130,246,0.3)] hover:-translate-y-1'
              }`}
            >
              {/* Holographic Overlay */}
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 via-transparent to-purple-500/10 pointer-events-none mix-blend-overlay"></div>
              
              <div className="bg-slate-900/80 p-3 text-center border-b border-blue-500/30">
                <h2 className="text-xs font-black text-blue-400 tracking-[0.2em] uppercase">Siber Komutan: Sen</h2>
              </div>
              <div className="p-4 md:p-6 bg-slate-800/20">
                <img src={userCard.flags.svg} alt={getCountryName(userCard)} className="w-full h-32 md:h-48 object-cover rounded-xl shadow-2xl mb-4 border-2 border-slate-700/50" />
                <h3 className="text-2xl md:text-3xl font-black text-center mb-6 drop-shadow-md">{getCountryName(userCard)}</h3>
                
                <div className="space-y-3">
                  {[
                    { id: 'aiPower', icon: <Cpu className="h-5 w-5 text-purple-400" />, label: 'Yapay Zeka', activeClass: 'bg-purple-600 border-purple-400 text-white shadow-[0_0_20px_rgba(168,85,247,0.5)]' },
                    { id: 'military', icon: <Crosshair className="h-5 w-5 text-red-400" />, label: 'Askeri Güç', activeClass: 'bg-red-600 border-red-400 text-white shadow-[0_0_20px_rgba(239,68,68,0.5)]' },
                    { id: 'minerals', icon: <Gem className="h-5 w-5 text-emerald-400" />, label: 'Değerli Maden', activeClass: 'bg-emerald-600 border-emerald-400 text-white shadow-[0_0_20px_rgba(16,185,129,0.5)]' },
                    { id: 'population', icon: <Users className="h-5 w-5 text-blue-400" />, label: 'Nüfus', activeClass: 'bg-blue-600 border-blue-400 text-white shadow-[0_0_20px_rgba(59,130,246,0.5)]' },
                    { id: 'area', icon: <Map className="h-5 w-5 text-orange-400" />, label: 'Yüzölçümü', activeClass: 'bg-orange-600 border-orange-400 text-white shadow-[0_0_20px_rgba(249,115,22,0.5)]' },
                  ].map((stat) => (
                    <button 
                      key={stat.id}
                      onClick={() => handleBattle(stat.id as StatType)}
                      disabled={!!battleResult || isBotRevealed}
                      className={`w-full flex items-center justify-between p-3 md:p-4 rounded-xl border-2 transition-all active:scale-95 ${
                        battleStat === stat.id 
                          ? stat.activeClass
                          : 'glass border-white/5 hover:bg-white/10 hover:border-white/20'
                      }`}
                    >
                      <div className="flex items-center gap-3 font-bold text-sm md:text-base">
                        {stat.icon} {stat.label}
                      </div>
                      <div className="font-black text-base md:text-lg text-right">{formatValue((userCard as any)[stat.id], stat.id as StatType)}</div>
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>

            {/* BOT CARD */}
            <motion.div 
              initial={{ x: 100, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              className={`glass rounded-3xl overflow-hidden border-2 transition-all duration-500 relative ${
                battleResult === 'loss' ? 'border-green-500 shadow-[0_0_50px_rgba(34,197,94,0.4)] scale-[1.02]' : 
                battleResult === 'win' ? 'border-red-500 opacity-60 scale-[0.98]' : 
                'border-pink-500/50 shadow-[0_0_30px_rgba(236,72,153,0.15)]'
              }`}
            >
              {/* Holographic Overlay */}
              <div className="absolute inset-0 bg-gradient-to-bl from-pink-500/10 via-transparent to-red-500/10 pointer-events-none mix-blend-overlay"></div>

              <div className="bg-slate-900/80 p-3 text-center border-b border-pink-500/30">
                <h2 className="text-xs font-black text-pink-400 tracking-[0.2em] uppercase">Düşman Kartı</h2>
              </div>
              
              <div className="p-4 md:p-6 bg-slate-800/20 relative">
                
                {/* Now showing the enemy flag and name clearly! */}
                <img src={botCard.flags.svg} alt={getCountryName(botCard)} className="w-full h-32 md:h-48 object-cover rounded-xl shadow-2xl mb-4 border-2 border-slate-700/50" />
                <h3 className="text-2xl md:text-3xl font-black text-center mb-6 drop-shadow-md">{getCountryName(botCard)}</h3>
                
                <div className="space-y-3">
                  {[
                    { id: 'aiPower', icon: <Cpu className="h-5 w-5 text-purple-400" />, label: 'Yapay Zeka', activeClass: 'bg-slate-800 border-purple-400 text-white shadow-inner', textClass: 'text-purple-400' },
                    { id: 'military', icon: <Crosshair className="h-5 w-5 text-red-400" />, label: 'Askeri Güç', activeClass: 'bg-slate-800 border-red-400 text-white shadow-inner', textClass: 'text-red-400' },
                    { id: 'minerals', icon: <Gem className="h-5 w-5 text-emerald-400" />, label: 'Değerli Maden', activeClass: 'bg-slate-800 border-emerald-400 text-white shadow-inner', textClass: 'text-emerald-400' },
                    { id: 'population', icon: <Users className="h-5 w-5 text-blue-400" />, label: 'Nüfus', activeClass: 'bg-slate-800 border-blue-400 text-white shadow-inner', textClass: 'text-blue-400' },
                    { id: 'area', icon: <Map className="h-5 w-5 text-orange-400" />, label: 'Yüzölçümü', activeClass: 'bg-slate-800 border-orange-400 text-white shadow-inner', textClass: 'text-orange-400' },
                  ].map((stat) => (
                    <div 
                      key={stat.id}
                      className={`w-full flex items-center justify-between p-3 md:p-4 rounded-xl border-2 transition-all ${
                        battleStat === stat.id 
                          ? stat.activeClass
                          : 'glass border-white/5 opacity-80'
                      }`}
                    >
                      <div className="flex items-center gap-3 font-bold text-sm md:text-base text-slate-300">
                        {stat.icon} {stat.label}
                      </div>
                      <div className={`font-black text-base md:text-lg text-right ${battleStat === stat.id ? stat.textClass : 'text-slate-500'}`}>
                        {/* HIDE STATS WITH ??? IF NOT REVEALED */}
                        {isBotRevealed ? formatValue((botCard as any)[stat.id], stat.id as StatType) : '???'}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>

          </div>

          {/* Result Area */}
          <AnimatePresence>
            {battleResult && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.8, y: 50 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                className="mt-12 text-center"
              >
                <div className={`inline-block px-6 py-3 rounded-xl text-lg md:text-xl font-bold mb-6 shadow-xl border-2 ${
                  battleResult === 'win' ? 'bg-gradient-to-r from-green-600 to-emerald-500 border-green-300 text-white' : 
                  battleResult === 'loss' ? 'bg-gradient-to-r from-red-900 to-red-800 border-red-500/50 text-white opacity-90' : 'bg-gradient-to-r from-slate-600 to-slate-500 border-slate-300 text-white'
                }`}>
                  {battleResult === 'win' ? '🎯 SAVAŞI KAZANDIN! (+50 XP)' : battleResult === 'loss' ? '💥 KAYBETTİN!' : '🤝 GÜÇLER EŞİT! BERABERE!'}
                </div>
                
                <div>
                  <button 
                    onClick={startNewGame}
                    className="flex items-center justify-center gap-3 mx-auto px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-black text-xl rounded-xl transition-all hover:scale-105 shadow-[0_0_30px_rgba(168,85,247,0.4)] border border-purple-400/50"
                  >
                    <RotateCcw className="h-6 w-6" /> Devam Et (Sıradaki)
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
