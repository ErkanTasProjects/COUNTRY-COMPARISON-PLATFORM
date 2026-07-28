import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Flame, RotateCcw, Swords, MapPin, Users, User, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import confetti from 'canvas-confetti';
import { useAuth } from '../contexts/AuthContext';

interface Country {
  name: { common: string };
  cca3: string;
  flags: { svg: string };
  capital?: string[];
  translations?: {
    tur?: { common: string };
  };
}

export default function GamesPage() {
  const { t, i18n } = useTranslation();
  const { addXp } = useAuth();
  
  const getCountryName = (country: Country) => {
    if (i18n.language.startsWith('tr') && country.translations?.tur?.common) {
      return country.translations.tur.common;
    }
    return country.name.common;
  };

  const getCapitalName = (country: Country) => {
    return country.capital?.[0] || 'Bilinmiyor';
  };

  const [score, setScore] = useState(0);
  const [enemyScore, setEnemyScore] = useState(0);
  const [highScore, setHighScore] = useState(() => {
    return parseInt(localStorage.getItem('flag_highscore') || '0');
  });
  
  const [currentCountry, setCurrentCountry] = useState<Country | null>(null);
  const [options, setOptions] = useState<Country[]>([]);
  const [selected, setSelected] = useState<Country | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [shake, setShake] = useState(false);

  // active state machine
  const [activeScreen, setActiveScreen] = useState<'selectMode' | 'menu' | 'multiplayerMenu' | 'createRoom' | 'joinRoom' | 'playing'>('selectMode');
  const [selectedGame, setSelectedGame] = useState<'flag' | 'capital'>('flag');
  const [playMode, setPlayMode] = useState<'single' | 'multi'>('single');
  const [roomCode, setRoomCode] = useState('');
  const [inputRoomCode, setInputRoomCode] = useState('');

  const { data: countries = [], isLoading } = useQuery({
    queryKey: ['countries'],
    queryFn: async () => {
      const response = await axios.get<Country[]>('/countries.json');
      return response.data;
    },
    staleTime: 1000 * 60 * 60,
  });

  useEffect(() => {
    localStorage.setItem('flag_highscore', highScore.toString());
  }, [highScore]);

  const selectPlayMode = (mode: 'single' | 'multi') => {
    setPlayMode(mode);
    setScore(0);
    setEnemyScore(0);
    setActiveScreen('menu');
  };

  const startGame = (game: 'flag' | 'capital') => {
    setSelectedGame(game);
    if (playMode === 'multi') {
      setActiveScreen('multiplayerMenu');
    } else {
      setActiveScreen('playing');
      nextQuestion();
    }
  };

  const handleCreateRoom = () => {
    // Generate a random 6-digit code
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setRoomCode(code);
    setActiveScreen('createRoom');
    
    // Simulate someone joining after 4 seconds
    setTimeout(() => {
      if (activeScreen !== 'playing') {
        setActiveScreen('playing');
        nextQuestion();
      }
    }, 4000);
  };

  const handleJoinRoom = () => {
    if (inputRoomCode.length < 5) return;
    setActiveScreen('playing');
    nextQuestion();
  };

  const nextQuestion = () => {
    if (countries.length < 4) return;
    
    setSelected(null);
    setIsCorrect(null);

    const validCountries = selectedGame === 'capital' 
      ? countries.filter(c => c.capital && c.capital.length > 0)
      : countries;

    const shuffled = [...validCountries].sort(() => 0.5 - Math.random());
    const selectedOptions = shuffled.slice(0, 4);
    
    const answerIndex = Math.floor(Math.random() * 4);
    
    setOptions(selectedOptions);
    setCurrentCountry(selectedOptions[answerIndex]);
  };

  // Bot simulation in multiplayer
  useEffect(() => {
    let timeout: any;
    if (activeScreen === 'playing' && playMode === 'multi' && !selected) {
      // Enemy answers randomly between 2 and 6 seconds
      const delay = Math.random() * 4000 + 2000;
      timeout = setTimeout(() => {
        const isBotCorrect = Math.random() > 0.4; // 60% chance bot is right
        if (isBotCorrect) {
          setEnemyScore(s => s + 1);
        }
      }, delay);
    }
    return () => clearTimeout(timeout);
  }, [currentCountry, activeScreen, playMode, selected]);

  const handleSelect = (option: Country) => {
    if (selected) return; // Already guessed
    
    setSelected(option);
    
    if (option.cca3 === currentCountry?.cca3) {
      setIsCorrect(true);
      setScore(s => s + 1);
      addXp(20);
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
      setTimeout(() => nextQuestion(), 1500);
    } else {
      setIsCorrect(false);
      setShake(true);
      if (score > highScore && playMode === 'single') setHighScore(score);
      setTimeout(() => setShake(false), 500); // Stop shaking
      setTimeout(() => {
        if (playMode === 'single') setScore(0);
        nextQuestion();
      }, 2000);
    }
  };

  return (
    <div className="pt-24 px-4 max-w-4xl mx-auto w-full min-h-screen pb-20 relative">
      
      {/* SELECTION SCREEN */}
      {activeScreen === 'selectMode' && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="max-w-2xl mx-auto mt-10"
        >
          <div className="text-center mb-10">
            <h1 className="text-4xl md:text-5xl font-extrabold mb-4 text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400">
              Oyun Modunu Seç
            </h1>
            <p className="text-slate-400 text-lg">Meydan okumaya hazır mısın? Nasıl oynamak istersin?</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <button 
              onClick={() => selectPlayMode('single')}
              className="glass p-8 rounded-3xl flex flex-col items-center justify-center gap-4 hover:bg-blue-600/20 hover:border-blue-500/50 transition-all group shadow-xl"
            >
              <div className="bg-blue-500/20 p-6 rounded-2xl group-hover:bg-blue-500 transition-colors shadow-[0_0_30px_rgba(59,130,246,0.3)]">
                <User className="w-16 h-16 text-blue-400 group-hover:text-white" />
              </div>
              <div className="text-center">
                <h3 className="font-black text-2xl text-white mb-2">Tek Oyunculu</h3>
                <p className="text-slate-400 text-sm">Kendi rekorunu kırıp liderlik tablosuna yüksel.</p>
              </div>
            </button>

            <button 
              onClick={() => selectPlayMode('multi')}
              className="glass p-8 rounded-3xl flex flex-col items-center justify-center gap-4 hover:bg-emerald-600/20 hover:border-emerald-500/50 transition-all group shadow-xl relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-emerald-600/0 via-emerald-500/10 to-emerald-600/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
              <div className="bg-emerald-500/20 p-6 rounded-2xl group-hover:bg-emerald-500 transition-colors shadow-[0_0_30px_rgba(16,185,129,0.3)]">
                <Users className="w-16 h-16 text-emerald-400 group-hover:text-white" />
              </div>
              <div className="text-center">
                <h3 className="font-black text-2xl text-white mb-2">Çok Oyunculu</h3>
                <p className="text-slate-400 text-sm">Arkadaşlarınla veya rastgele rakiplerle savaş.</p>
              </div>
            </button>
          </div>
        </motion.div>
      )}

      {/* MULTIPLAYER MENU MODAL */}
      <AnimatePresence>
        {activeScreen === 'multiplayerMenu' && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
              className="bg-slate-900 border-2 border-slate-700 rounded-3xl p-6 md:p-8 max-w-md w-full shadow-2xl relative"
            >
              <button onClick={() => setActiveScreen('selectMode')} className="absolute top-4 right-4 text-slate-400 hover:text-white bg-white/10 p-2 rounded-full">
                <X className="w-5 h-5" />
              </button>
              <h2 className="text-2xl font-black text-center mb-6 text-emerald-400">
                Çok Oyunculu Bağlantı
              </h2>
              
              <div className="space-y-6">
                <button 
                  onClick={handleCreateRoom}
                  className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg"
                >
                  <Users className="w-6 h-6" /> Yeni Oda Kur
                </button>
                
                <div className="border-t border-slate-700 relative">
                  <span className="absolute left-1/2 -top-3 -translate-x-1/2 bg-slate-900 px-4 text-slate-500 font-bold text-sm">VEYA ODAYA KATIL</span>
                </div>
                
                <div className="flex flex-col gap-3">
                  <input 
                    type="text" 
                    placeholder="Oda Kodu (örn: 123456)" 
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-4 text-center font-bold tracking-widest text-lg outline-none focus:border-blue-500 transition-colors"
                    value={inputRoomCode}
                    onChange={(e) => setInputRoomCode(e.target.value)}
                    maxLength={6}
                  />
                  <button 
                    onClick={handleJoinRoom}
                    disabled={inputRoomCode.length < 5}
                    className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 disabled:text-slate-400 text-white font-bold py-4 rounded-xl transition-all shadow-lg"
                  >
                    Bağlan
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* CREATE ROOM WAITING SCREEN */}
      {activeScreen === 'createRoom' && (
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
          <div className="mb-6 bg-slate-800 p-8 rounded-3xl border border-slate-700 shadow-2xl relative overflow-hidden">
            <div className="absolute inset-0 bg-[linear-gradient(rgba(16,185,129,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(16,185,129,0.03)_1px,transparent_1px)] bg-[size:20px_20px]" />
            <div className="relative z-10">
              <h2 className="text-2xl font-black text-white mb-2">Odan Hazır!</h2>
              <p className="text-slate-400 mb-6">Arkadaşının katılabilmesi için bu kodu paylaş:</p>
              <div className="text-6xl font-black tracking-[0.2em] text-emerald-400 font-mono bg-slate-900 py-6 px-8 rounded-2xl border-2 border-emerald-500/30 shadow-[0_0_30px_rgba(16,185,129,0.2)] mb-6">
                {roomCode}
              </div>
              
              <div className="flex items-center justify-center gap-3 text-emerald-500">
                <div className="w-6 h-6 border-2 border-emerald-500/50 border-t-emerald-500 rounded-full animate-spin"></div>
                <span className="font-bold animate-pulse">Rakip bekleniyor...</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MAIN MENU */}
      {activeScreen === 'menu' && (
        <div className="space-y-6">
          <div className="text-center mb-10">
            <h1 className="text-4xl md:text-5xl font-extrabold mb-4">{t('nav.games') || "Oyunlar"}</h1>
            <p className="text-slate-500 max-w-2xl mx-auto">
              Zekanı ve stratejini test et. Ne oynamak istersin?
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Arena Game Card */}
            <div 
              onClick={() => window.location.href='/arena'}
              className="glass rounded-3xl overflow-hidden cursor-pointer group hover:scale-[1.02] transition-transform"
            >
              <div className="h-40 bg-gradient-to-br from-red-600 to-orange-500 relative flex items-center justify-center overflow-hidden">
                <Swords className="absolute text-white/20 w-48 h-48 -right-10 -bottom-10 group-hover:scale-110 transition-transform" />
                <h2 className="text-3xl font-black text-white relative z-10 drop-shadow-lg">ARENA SAVAŞI</h2>
              </div>
              <div className="p-5">
                <h3 className="font-bold text-lg mb-2 text-white">Çok Oyunculu Ülke Savaşı</h3>
                <p className="text-slate-400 text-sm">Gerçek oyunculara karşı ülkelerin gücüyle stratejik sıra tabanlı savaş. Odanı kur ve arkadaşınla kapış!</p>
              </div>
            </div>

            {/* Flag Quiz Card */}
            <div 
              onClick={() => startGame('flag')}
              className="glass rounded-3xl overflow-hidden cursor-pointer group hover:scale-[1.02] transition-transform border border-blue-500/30"
            >
              <div className="h-40 bg-gradient-to-br from-blue-600 to-indigo-500 relative flex items-center justify-center overflow-hidden">
                <div className="absolute text-white/20 text-9xl -right-5 -bottom-10 group-hover:scale-110 transition-transform">🎌</div>
                <h2 className="text-3xl font-black text-white relative z-10 drop-shadow-lg">BAYRAK TAHMİNİ</h2>
              </div>
              <div className="p-5">
                <h3 className="font-bold text-lg mb-2 text-white">Bu Bayrak Kimin?</h3>
                <p className="text-slate-400 text-sm">Dünya ülkelerinin bayraklarını ne kadar iyi biliyorsun? Kendini test et ve XP kazan.</p>
              </div>
            </div>

            {/* Capital Quiz Card */}
            <div 
              onClick={() => startGame('capital')}
              className="glass rounded-3xl overflow-hidden cursor-pointer group hover:scale-[1.02] transition-transform border border-emerald-500/30"
            >
              <div className="h-40 bg-gradient-to-br from-emerald-600 to-teal-500 relative flex items-center justify-center overflow-hidden">
                <MapPin className="absolute text-white/20 w-48 h-48 -right-10 -bottom-10 group-hover:scale-110 transition-transform" />
                <h2 className="text-3xl font-black text-white relative z-10 drop-shadow-lg">BAŞKENTLER</h2>
              </div>
              <div className="p-5">
                <h3 className="font-bold text-lg mb-2 text-white">Şehir Bilmecesi</h3>
                <p className="text-slate-400 text-sm">Ülkelerin başkentlerini doğru tahmin edebilecek misin?</p>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* PLAYING SCREEN */}
      {activeScreen === 'playing' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <div className="mb-6 flex justify-between items-center">
            <button onClick={() => setActiveScreen('menu')} className="text-blue-400 font-bold hover:text-blue-300">
              &larr; Oyundan Çık
            </button>
            <div className="text-sm font-bold bg-slate-800 px-3 py-1 rounded-full text-slate-300 border border-slate-700">
              {playMode === 'single' ? 'Tek Oyunculu' : 'Çok Oyunculu Mod (Canlı)'}
            </div>
          </div>
          
          <div className="flex justify-between items-center mb-8 bg-slate-900/50 p-4 rounded-2xl border border-slate-700">
            <div className="flex items-center gap-3">
              <Flame className="text-blue-500 h-8 w-8" />
              <div>
                <div className="text-xs text-slate-400 uppercase font-bold tracking-wider">Sen (Skor)</div>
                <div className="text-2xl font-black text-white">{score}</div>
              </div>
            </div>
            
            {playMode === 'single' ? (
              <div className="flex items-center gap-3">
                <Trophy className="text-yellow-400 h-8 w-8" />
                <div>
                  <div className="text-xs text-slate-400 uppercase font-bold tracking-wider">{t('games.highScore') || "Rekor"}</div>
                  <div className="text-2xl font-black text-white">{Math.max(score, highScore)}</div>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-3 text-right">
                <div>
                  <div className="text-xs text-slate-400 uppercase font-bold tracking-wider text-red-400">Rakip</div>
                  <div className="text-2xl font-black text-white">{enemyScore}</div>
                </div>
                <Users className="text-red-500 h-8 w-8" />
              </div>
            )}
          </div>

          {isLoading ? (
            <div className="text-center py-20 animate-pulse font-bold">Yükleniyor...</div>
          ) : currentCountry && (
            <motion.div 
              animate={shake ? { x: [-10, 10, -10, 10, 0] } : {}}
              transition={{ duration: 0.4 }}
              className="glass p-6 md:p-8 rounded-3xl relative overflow-hidden text-center max-w-2xl mx-auto border border-blue-500/20 shadow-2xl"
            >
              <h2 className="text-lg md:text-xl text-slate-400 font-bold mb-4 md:mb-6 uppercase tracking-widest">
                {selectedGame === 'flag' 
                  ? (t('games.guess') || "Bu bayrak hangi ülkeye ait?")
                  : `${getCountryName(currentCountry)} ülkesinin başkenti neresidir?`
                }
              </h2>
              
              <div className="mb-6 md:mb-10 flex justify-center">
                <AnimatePresence mode="wait">
                  {selectedGame === 'flag' ? (
                    <motion.img 
                      key={currentCountry.cca3}
                      initial={{ opacity: 0, scale: 0.8, rotateX: 90 }}
                      animate={{ opacity: 1, scale: 1, rotateX: 0 }}
                      exit={{ opacity: 0, scale: 0.8, rotateX: -90 }}
                      transition={{ duration: 0.5, type: 'spring' }}
                      src={currentCountry.flags.svg} 
                      alt="Guess the flag" 
                      className="h-48 md:h-64 rounded-xl shadow-2xl border-4 border-slate-700/50 object-cover"
                    />
                  ) : (
                    <motion.div
                      key={currentCountry.cca3}
                      initial={{ opacity: 0, scale: 0.8, y: 20 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.8, y: -20 }}
                      className="w-48 h-48 md:w-64 md:h-64 rounded-full shadow-[0_0_50px_rgba(16,185,129,0.2)] border-8 border-slate-800 flex flex-col items-center justify-center bg-slate-900"
                    >
                      <MapPin className="w-16 h-16 text-emerald-500 mb-4" />
                      <span className="font-black text-2xl px-4 line-clamp-2">{getCountryName(currentCountry)}</span>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
                {options.map((opt) => {
                  const isSelected = selected?.cca3 === opt.cca3;
                  const isActuallyCorrect = currentCountry.cca3 === opt.cca3;
                  
                  let btnClass = "bg-slate-800 hover:bg-blue-600 border border-slate-700 text-white";
                  
                  if (selected) {
                    if (isActuallyCorrect) {
                      btnClass = "bg-green-600 border-green-400 text-white shadow-[0_0_20px_rgba(34,197,94,0.4)] scale-[1.02] md:scale-105 z-10"; // Reveal correct
                    } else if (isSelected) {
                      btnClass = "bg-red-600 border-red-400 text-white shadow-[0_0_20px_rgba(239,68,68,0.4)] opacity-50"; // Mark wrong
                    } else {
                      btnClass = "bg-slate-900 border-slate-800 text-slate-500 opacity-30"; // Fade others
                    }
                  }

                  return (
                    <button
                      key={opt.cca3}
                      onClick={() => handleSelect(opt)}
                      disabled={!!selected}
                      className={`px-4 py-3 md:px-6 md:py-4 rounded-xl md:rounded-2xl font-bold text-base md:text-lg transition-all duration-300 ${btnClass} flex items-center justify-center min-h-[60px] md:min-h-[70px] leading-tight`}
                    >
                      {selectedGame === 'flag' ? getCountryName(opt) : getCapitalName(opt)}
                    </button>
                  );
                })}
              </div>
              
              {selected && isCorrect === false && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-8 text-red-400 font-bold flex items-center justify-center gap-2"
                >
                  <RotateCcw className="animate-spin-slow h-5 w-5" /> 
                  {playMode === 'single' ? (t('games.wrong') || "Yanlış! Seri başa dönüyor...") : "Yanlış! Rakip avantaj kazandı."}
                </motion.div>
              )}
            </motion.div>
          )}
        </motion.div>
      )}
    </div>
  );
}
