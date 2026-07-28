import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, Crosshair, Cpu, RotateCcw, Swords, Users, Loader, Rocket, Flame, ShieldAlert, Target } from 'lucide-react';
import axios from 'axios';
import confetti from 'canvas-confetti';
import { useAuth } from '../contexts/AuthContext';

// Reusing our pseudo random stat logic
const generateExtendedStats = (countryData: any) => {
  if (!countryData || !countryData.cca3) return null;
  let hash = 0;
  for (let i = 0; i < countryData.cca3.length; i++) {
    hash = countryData.cca3.charCodeAt(i) + ((hash << 5) - hash);
  }
  const pseudoRandom = (seed: number, min: number, max: number) => {
    const x = Math.sin(seed) * 10000;
    const random = x - Math.floor(x);
    return Math.floor(random * (max - min + 1)) + min;
  };
  return {
    ...countryData,
    aiPower: pseudoRandom(hash, 20, 85),
    minerals: pseudoRandom(hash + 1, 1, 40),
    military: pseudoRandom(hash + 2, 20, 80)
  };
};

export default function ArenaPage() {
  const { addXp, user } = useAuth();
  const [countries, setCountries] = useState<any[]>([]);
  
  const [mode, setMode] = useState<'menu' | 'ai' | 'multiplayer'>('menu');
  const [roomCodeInput, setRoomCodeInput] = useState('');
  const [roomCode, setRoomCode] = useState<string | null>(null);
  const [playerId] = useState(() => (user as any)?.id || Math.random().toString(36).substring(7));
  const [isWaiting, setIsWaiting] = useState(false);
  
  const [player, setPlayer] = useState<any | null>(null);
  const [enemy, setEnemy] = useState<any | null>(null);
  
  const [playerHp, setPlayerHp] = useState(1000);
  const [enemyHp, setEnemyHp] = useState(1000);
  
  const [battleLogs, setBattleLogs] = useState<{msg: string, type: string}[]>([]);
  const [turn, setTurn] = useState<'player' | 'enemy'>('player');
  const [gameOver, setGameOver] = useState(false);
  const [winner, setWinner] = useState<'player' | 'enemy' | null>(null);
  const [isAttacking, setIsAttacking] = useState<'player' | 'enemy' | null>(null);
  const [damagePopup, setDamagePopup] = useState<{target: string, value: number, type: string} | null>(null);

  useEffect(() => {
    axios.get('/countries.json').then(res => {
      setCountries(res.data);
    });
  }, []);

  const addLog = (msg: string, type: 'player' | 'enemy' | 'system' = 'system') => {
    setBattleLogs(prev => [{msg, type}, ...prev].slice(0, 5));
  };

  const showDamage = (target: string, value: number, type: string = 'damage') => {
    setDamagePopup({target, value, type});
    setTimeout(() => setDamagePopup(null), 800);
  };

  const startAiGame = () => {
    if (countries.length === 0) return;
    const p = generateExtendedStats(countries[Math.floor(Math.random() * countries.length)]);
    const e = generateExtendedStats(countries[Math.floor(Math.random() * countries.length)]);
    setPlayer(p);
    setEnemy(e);
    setPlayerHp(1000);
    setEnemyHp(1000);
    setGameOver(false);
    setWinner(null);
    setTurn('player');
    setMode('ai');
    setBattleLogs([{msg: 'Savaş Başladı! Sıra sende komutan.', type: 'system'}]);
  };

  // MULTIPLAYER LOGIC
  const createRoom = async () => {
    if (countries.length === 0) return;
    const p = generateExtendedStats(countries[Math.floor(Math.random() * countries.length)]);
    setPlayer(p);
    
    try {
      const res = await axios.post('http://192.168.1.128:8080/api/arena/create', {
        playerId,
        countryCca3: p.cca3,
        flagSvg: p.flags.svg,
        nameCommon: p.name.common
      });
      setRoomCode(res.data.roomId);
      setMode('multiplayer');
      setIsWaiting(true);
      setPlayerHp(1000);
      setEnemyHp(1000);
      setGameOver(false);
      setWinner(null);
      setBattleLogs([{msg: `Oda Oluşturuldu. Kod: ${res.data.roomId}. Rakip bekleniyor...`, type: 'system'}]);
    } catch (err) {
      console.error(err);
      alert('Sunucu hatası.');
    }
  };

  const joinRoom = async () => {
    if (countries.length === 0 || !roomCodeInput) return;
    const p = generateExtendedStats(countries[Math.floor(Math.random() * countries.length)]);
    setPlayer(p);

    try {
      const res = await axios.post('http://192.168.1.128:8080/api/arena/join', {
        roomCode: roomCodeInput,
        playerId,
        countryCca3: p.cca3,
        flagSvg: p.flags.svg,
        nameCommon: p.name.common
      });
      setRoomCode(res.data.roomId);
      setMode('multiplayer');
      setIsWaiting(false);
      
      const eData = res.data.player1.playerId === playerId ? res.data.player2 : res.data.player1;
      setEnemy({
        cca3: eData.countryCca3,
        name: { common: eData.nameCommon },
        flags: { svg: eData.flagSvg }
      });
      
      setPlayerHp(1000);
      setEnemyHp(1000);
      setGameOver(false);
      setWinner(null);
      setTurn(res.data.currentTurn === 'player1' ? (res.data.player1.playerId === playerId ? 'player' : 'enemy') : (res.data.player2.playerId === playerId ? 'player' : 'enemy'));
      setBattleLogs([{msg: 'Odaya Katıldın! Savaş Başlıyor.', type: 'system'}]);
    } catch (err) {
      console.error(err);
      alert('Oda bulunamadı veya dolu.');
    }
  };

  // Polling for Multiplayer
  useEffect(() => {
    let interval: any;
    if (mode === 'multiplayer' && roomCode && !gameOver) {
      interval = setInterval(async () => {
        try {
          const res = await axios.get(`http://192.168.1.128:8080/api/arena/state/${roomCode}`);
          const state = res.data;
          
          if (state.status === 'PLAYING' && isWaiting) {
            setIsWaiting(false);
            const eData = state.player1.playerId === playerId ? state.player2 : state.player1;
            setEnemy({
              cca3: eData.countryCca3,
              name: { common: eData.nameCommon },
              flags: { svg: eData.flagSvg }
            });
            addLog('Rakip Katıldı! Savaş Başlıyor.', 'system');
          }
          
          if (state.status !== 'WAITING') {
            const myData = state.player1.playerId === playerId ? state.player1 : state.player2;
            const eData = state.player1.playerId === playerId ? state.player2 : state.player1;
            
            // Handle damage/heal updates if hp changed (without triggering anim here for simplicity, or we can trigger it)
            if (playerHp !== myData.hp) setPlayerHp(myData.hp);
            if (enemyHp !== eData.hp) setEnemyHp(eData.hp);
            
            // Update turn
            const currentTurnPlayer = state.currentTurn === 'player1' ? state.player1.playerId : state.player2.playerId;
            setTurn(currentTurnPlayer === playerId ? 'player' : 'enemy');
            
            // Check last action from enemy to trigger animation locally
            if (state.lastAction && state.lastAction.attackerId !== playerId) {
               // We could check if we already processed this action, but for now we just sync HP
            }
            
            if (state.status === 'FINISHED') {
              handleWin(state.winner === playerId);
            }
          }
        } catch (err) {
          console.error("Polling error", err);
        }
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [mode, roomCode, isWaiting, gameOver, playerId, playerHp, enemyHp]);

  const handleWin = (won: boolean) => {
    setGameOver(true);
    setWinner(won ? 'player' : 'enemy');
    if (won) {
      addXp(150);
      addLog('Kazandın! +150 XP', 'system');
      confetti({ particleCount: 150, spread: 100 });
    } else {
      addLog('Kaybettin...', 'system');
    }
  };

  const executeAttack = async (attacker: any, _defender: any, actionType: 'air' | 'ground' | 'defend', isPlayer: boolean) => {
    if (mode === 'multiplayer' && isPlayer) {
      // Multiplayer mode API call
      let damage = 0;
      let heal = 0;
      if (actionType === 'air') {
        damage = Math.floor(attacker.aiPower * 2.5 + Math.random() * 50);
      } else if (actionType === 'ground') {
        damage = Math.floor(attacker.military * 1.5 + Math.random() * 20);
      } else if (actionType === 'defend') {
        heal = Math.floor(attacker.minerals * 3 + Math.random() * 50);
      }
      
      setIsAttacking('player');
      setTimeout(async () => {
        try {
          await axios.post('http://192.168.1.128:8080/api/arena/action', {
            roomCode,
            playerId,
            actionType,
            damage,
            heal
          });
          
          if (damage > 0) showDamage('enemy', damage, 'damage');
          if (heal > 0) showDamage('player', heal, 'heal');
          
        } catch(err) {}
        setIsAttacking(null);
      }, 1500); // Sync animation delay
      
      return;
    }

    // AI Mode Logic
    setIsAttacking(isPlayer ? 'player' : 'enemy');
    
    setTimeout(() => {
      let damage = 0;
      let heal = 0;
      let logMsg = '';

      if (actionType === 'air') {
        const hitChance = attacker.aiPower > 50 ? 0.8 : 0.5;
        if (Math.random() < hitChance) {
          damage = Math.floor(attacker.aiPower * 2.5 + Math.random() * 50);
          logMsg = `${attacker.name.common} Hava Saldırısı Yaptı! Kritik Vuruş.`;
        } else {
          logMsg = `${attacker.name.common} Hava Saldırısı Iskaladı!`;
        }
      } else if (actionType === 'ground') {
        damage = Math.floor(attacker.military * 1.5 + Math.random() * 20);
        logMsg = `${attacker.name.common} Kara Harekatı Düzenledi.`;
      } else if (actionType === 'defend') {
        heal = Math.floor(attacker.minerals * 3 + Math.random() * 50);
        logMsg = `${attacker.name.common} Savunma Pozisyonu Aldı ve Can Yeniledi.`;
      }

      addLog(logMsg, isPlayer ? 'player' : 'enemy');
      
      if (damage > 0) {
        showDamage(isPlayer ? 'enemy' : 'player', damage, 'damage');
        if (isPlayer) {
          setEnemyHp(prev => {
            const val = Math.max(0, prev - damage);
            if (val === 0) handleWin(true);
            return val;
          });
        } else {
          setPlayerHp(prev => {
            const val = Math.max(0, prev - damage);
            if (val === 0) handleWin(false);
            return val;
          });
        }
      }
      
      if (heal > 0) {
        showDamage(isPlayer ? 'player' : 'enemy', heal, 'heal');
        if (isPlayer) setPlayerHp(prev => Math.min(1000, prev + heal));
        else setEnemyHp(prev => Math.min(1000, prev + heal));
      }

      setIsAttacking(null);
      if (!gameOver) {
        setTurn(isPlayer ? 'enemy' : 'player');
      }
    }, 1500); // SLOWED DOWN to 1.5s
  };

  const playerAction = (actionType: 'air' | 'ground' | 'defend') => {
    if (turn !== 'player' || gameOver) return;
    executeAttack(player, enemy, actionType, true);
  };

  useEffect(() => {
    if (mode === 'ai' && turn === 'enemy' && !gameOver && enemy) {
      setTimeout(() => {
        const rand = Math.random();
        let action: 'air' | 'ground' | 'defend' = 'ground';
        if (enemyHp < 300 && rand < 0.5) action = 'defend';
        else if (enemy.aiPower > 70 && rand < 0.6) action = 'air';
        else if (rand < 0.2) action = 'defend';
        
        executeAttack(enemy, player, action, false);
      }, 2000);
    }
  }, [turn, gameOver, enemy, mode]);

  if (mode === 'menu') {
    return (
      <div className="pt-24 px-4 min-h-screen flex flex-col items-center justify-center">
        <h1 className="text-5xl font-black mb-6 text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-orange-500 flex items-center gap-4">
          <Swords className="h-12 w-12 text-red-500" /> ARENA
        </h1>
        <p className="text-slate-400 max-w-md text-center mb-8 text-lg">
          Sıra tabanlı strateji savaşına hoş geldin. Bilgisayara karşı savaş ya da arkadaşınla kozlarını paylaş!
        </p>
        
        <div className="flex flex-col gap-4 w-full max-w-sm">
          <button onClick={startAiGame} className="btn-primary py-4 rounded-xl flex items-center justify-center gap-2 text-lg">
            <Cpu className="h-6 w-6" /> Bilgisayara Karşı Oyna
          </button>
          
          <div className="border-t border-slate-700 my-4 relative">
            <span className="absolute left-1/2 -top-3 -translate-x-1/2 bg-[#0a0a1a] px-4 text-slate-500 font-bold text-sm">VEYA</span>
          </div>

          <button onClick={createRoom} className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all">
            <Users className="h-6 w-6" /> Özel Oda Kur
          </button>
          
          <div className="flex gap-2">
            <input 
              type="text" 
              placeholder="Oda Kodu (örn: 123456)" 
              className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-4 text-center font-bold tracking-widest outline-none focus:border-blue-500"
              value={roomCodeInput}
              onChange={(e) => setRoomCodeInput(e.target.value)}
              maxLength={6}
            />
            <button onClick={joinRoom} className="bg-blue-600 hover:bg-blue-500 px-6 rounded-xl font-bold transition-all">
              Katıl
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-24 px-4 min-h-screen pb-20">
      <div className="max-w-5xl mx-auto">
        
        {/* ROOM WAITING */}
        {isWaiting && (
          <div className="mb-6 bg-slate-800 p-6 rounded-2xl border border-slate-700 text-center shadow-xl">
            <Loader className="h-10 w-10 text-emerald-500 animate-spin mx-auto mb-4" />
            <h2 className="text-2xl font-black text-white mb-2">Arkadaşın Bekleniyor...</h2>
            <p className="text-slate-400 mb-4">Arkadaşının katılabilmesi için aşağıdaki kodu paylaş:</p>
            <div className="text-5xl font-black tracking-[0.2em] text-emerald-400 font-mono bg-slate-900 py-4 rounded-xl border border-emerald-500/30">
              {roomCode}
            </div>
          </div>
        )}

        {/* ARENA STAGE */}
        <div className="relative w-full h-[400px] md:h-[500px] rounded-3xl overflow-hidden border-2 border-slate-700 mb-8 bg-gradient-to-b from-[#0a0a1a] to-[#1a1a3a] shadow-2xl flex justify-between items-end p-4 md:p-10">
          
          {/* Tactical Grid Background */}
          <div className="absolute inset-0 bg-[linear-gradient(rgba(16,185,129,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(16,185,129,0.03)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none" />
          
          {/* Radar Sweep Effect */}
          <motion.div 
            animate={{ rotate: 360 }}
            transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full border border-emerald-500/5 opacity-20 pointer-events-none border-t-emerald-500/40"
          />

          {/* PROJECTILE & EXPLOSION ANIMATIONS */}
          <AnimatePresence>
            {isAttacking === 'player' && (
              <motion.div 
                initial={{ left: '20%', top: '30%', scale: 0.5, opacity: 1 }}
                animate={{ left: '80%', top: '60%', scale: 2, opacity: 0 }}
                transition={{ duration: 1.5, ease: "easeIn" }}
                className="absolute z-50 drop-shadow-[0_0_20px_rgba(255,100,0,1)] text-orange-500"
              >
                {battleLogs[0]?.msg.includes('Hava') || battleLogs[0]?.msg.includes('Air') 
                  ? <Rocket className="w-16 h-16 rotate-45" /> 
                  : <Target className="w-12 h-12 text-red-500" />}
              </motion.div>
            )}
            {isAttacking === 'enemy' && (
              <motion.div 
                initial={{ left: '80%', top: '30%', scale: 0.5, opacity: 1, rotateY: 180 }}
                animate={{ left: '20%', top: '60%', scale: 2, opacity: 0, rotateY: 180 }}
                transition={{ duration: 1.5, ease: "easeIn" }}
                className="absolute z-50 drop-shadow-[0_0_20px_rgba(255,100,0,1)] text-orange-500"
              >
                {battleLogs[0]?.msg.includes('Hava') || battleLogs[0]?.msg.includes('Air') 
                  ? <Rocket className="w-16 h-16 rotate-45" /> 
                  : <Target className="w-12 h-12 text-red-500" />}
              </motion.div>
            )}
            
            {damagePopup && damagePopup.type === 'damage' && (
              <motion.div
                initial={{ left: damagePopup.target === 'enemy' ? '70%' : '15%', top: '50%', scale: 0, opacity: 1 }}
                animate={{ scale: [0, 2, 2.5], opacity: [1, 1, 0] }}
                transition={{ duration: 0.8 }}
                className="absolute z-40 drop-shadow-[0_0_40px_rgba(255,50,0,1)] flex items-center justify-center text-red-500"
              >
                <Flame className="w-32 h-32 absolute animate-pulse text-orange-500/50" />
                <Target className="w-20 h-20" />
              </motion.div>
            )}
            
            {damagePopup && damagePopup.type === 'heal' && (
              <motion.div
                initial={{ left: damagePopup.target === 'enemy' ? '80%' : '20%', top: '60%', scale: 0.5, opacity: 1 }}
                animate={{ top: '20%', scale: 1.5, opacity: 0 }}
                transition={{ duration: 1 }}
                className="absolute z-40 drop-shadow-[0_0_30px_rgba(0,255,0,0.8)] text-green-400"
              >
                <ShieldAlert className="w-24 h-24" />
              </motion.div>
            )}
          </AnimatePresence>

          {/* PLAYER SPRITE */}
          <motion.div 
            animate={isAttacking === 'player' ? { x: [0, 50, 0], scale: [1, 1.1, 1] } : { y: [0, -10, 0] }}
            transition={isAttacking === 'player' ? { duration: 0.3 } : { duration: 2, repeat: Infinity }}
            className="relative flex flex-col items-center w-1/3"
          >
            {damagePopup?.target === 'player' && (
              <motion.div initial={{y:0, opacity:1}} animate={{y:-50, opacity:0}} className={`absolute -top-12 font-black text-3xl z-50 drop-shadow-lg ${damagePopup.type === 'heal' ? 'text-green-400' : 'text-red-500'}`}>
                {damagePopup.type === 'heal' ? '+' : '-'}{damagePopup.value}
              </motion.div>
            )}
            
            <div className="w-full max-w-[200px] mb-4">
              <div className="flex justify-between text-xs font-bold text-white mb-1">
                <span>{player?.name?.common}</span>
                <span>{playerHp}/1000 HP</span>
              </div>
              <div className="h-4 bg-slate-900 rounded-full border border-slate-700 overflow-hidden">
                <motion.div 
                  className={`h-full ${playerHp > 300 ? 'bg-green-500' : 'bg-red-500'}`}
                  animate={{ width: `${(playerHp/1000)*100}%` }}
                />
              </div>
            </div>
            {player?.flags?.svg && <img src={player.flags.svg} alt="Player" className="w-24 h-24 md:w-40 md:h-40 object-cover rounded-2xl shadow-[0_0_30px_rgba(59,130,246,0.5)] border-4 border-blue-500" />}
            <div className="mt-4 absolute -bottom-8 bg-blue-500/20 text-blue-300 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">Sen</div>
          </motion.div>

          {/* VS */}
          <div className="text-4xl md:text-6xl font-black text-white/20 absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 italic z-0">
            VS
          </div>

          {/* ENEMY SPRITE */}
          {enemy && !isWaiting && (
            <motion.div 
              animate={isAttacking === 'enemy' ? { x: [0, -50, 0], scale: [1, 1.1, 1] } : { y: [0, -10, 0] }}
              transition={isAttacking === 'enemy' ? { duration: 0.3 } : { duration: 2, repeat: Infinity, delay: 1 }}
              className="relative flex flex-col items-center w-1/3"
            >
              {damagePopup?.target === 'enemy' && (
                <motion.div initial={{y:0, opacity:1}} animate={{y:-50, opacity:0}} className={`absolute -top-12 font-black text-3xl z-50 drop-shadow-lg ${damagePopup.type === 'heal' ? 'text-green-400' : 'text-red-500'}`}>
                  {damagePopup.type === 'heal' ? '+' : '-'}{damagePopup.value}
                </motion.div>
              )}

              <div className="w-full max-w-[200px] mb-4">
                <div className="flex justify-between text-xs font-bold text-white mb-1">
                  <span>{enemy?.name?.common}</span>
                  <span>{enemyHp}/1000 HP</span>
                </div>
                <div className="h-4 bg-slate-900 rounded-full border border-slate-700 overflow-hidden">
                  <motion.div 
                    className={`h-full ${enemyHp > 300 ? 'bg-red-500' : 'bg-red-800'}`}
                    animate={{ width: `${(enemyHp/1000)*100}%` }}
                  />
                </div>
              </div>
              {enemy?.flags?.svg && <img src={enemy.flags.svg} alt="Enemy" className="w-24 h-24 md:w-40 md:h-40 object-cover rounded-2xl shadow-[0_0_30px_rgba(239,68,68,0.5)] border-4 border-red-500" />}
              <div className="mt-4 absolute -bottom-8 bg-red-500/20 text-red-300 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">Rakip</div>
            </motion.div>
          )}
        </div>

        {/* CONTROLS & LOGS */}
        {!isWaiting && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Action Menu */}
            <div className="glass p-6 rounded-3xl border border-slate-700 h-[250px]">
              <h3 className="text-xl font-black text-white mb-4 flex items-center gap-2">
                <Crosshair className="text-blue-400" /> Komuta Merkezi 
                {mode === 'multiplayer' && turn !== 'player' && <span className="text-xs text-yellow-500 ml-2 animate-pulse">(Rakip Bekleniyor)</span>}
              </h3>
              
              {gameOver ? (
                <div className="flex flex-col items-center justify-center h-[120px]">
                  <h2 className={`text-2xl font-black mb-4 ${winner === 'player' ? 'text-green-400' : 'text-red-400'}`}>
                    {winner === 'player' ? 'ZAFER! (+150 XP)' : 'MAĞLUBİYET'}
                  </h2>
                  <button onClick={() => setMode('menu')} className="btn-primary flex items-center gap-2">
                    <RotateCcw className="h-5 w-5" /> Ana Menü
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  <button 
                    onClick={() => playerAction('air')} 
                    disabled={turn !== 'player'}
                    className="w-full p-3 rounded-xl bg-purple-600/20 hover:bg-purple-600/40 border border-purple-500 text-purple-300 font-bold transition-all disabled:opacity-50 flex items-center justify-between"
                  >
                    <span className="flex items-center gap-2"><Cpu className="h-5 w-5"/> Hava Saldırısı (AI)</span>
                    <span className="text-xs opacity-70">Yüksek Hasar / Riskli</span>
                  </button>
                  <button 
                    onClick={() => playerAction('ground')} 
                    disabled={turn !== 'player'}
                    className="w-full p-3 rounded-xl bg-orange-600/20 hover:bg-orange-600/40 border border-orange-500 text-orange-300 font-bold transition-all disabled:opacity-50 flex items-center justify-between"
                  >
                    <span className="flex items-center gap-2"><Crosshair className="h-5 w-5"/> Kara Harekatı</span>
                    <span className="text-xs opacity-70">Orta Hasar / Kesin</span>
                  </button>
                  <button 
                    onClick={() => playerAction('defend')} 
                    disabled={turn !== 'player'}
                    className="w-full p-3 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/40 border border-emerald-500 text-emerald-300 font-bold transition-all disabled:opacity-50 flex items-center justify-between"
                  >
                    <span className="flex items-center gap-2"><Shield className="h-5 w-5"/> Savunma & İyileşme</span>
                    <span className="text-xs opacity-70">+HP Yenileme</span>
                  </button>
                </div>
              )}
            </div>

            {/* Combat Logs */}
            <div className="glass p-6 rounded-3xl border border-slate-700 h-[250px] overflow-hidden flex flex-col">
              <h3 className="text-xl font-black text-white mb-4">Savaş Kayıtları</h3>
              <div className="flex-1 overflow-y-auto space-y-2 text-sm font-medium custom-scrollbar pr-2">
                <AnimatePresence>
                  {battleLogs.map((log, i) => (
                    <motion.div 
                      key={i}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className={`p-2 rounded-lg border-l-4 bg-slate-900/50 ${
                        log.type === 'player' ? 'border-blue-500 text-blue-200' :
                        log.type === 'enemy' ? 'border-red-500 text-red-200' :
                        'border-yellow-500 text-yellow-200'
                      }`}
                    >
                      {log.msg}
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
