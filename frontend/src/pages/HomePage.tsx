import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { Globe, Users, Map, ArrowRight, ShieldAlert, Award, TrendingUp, Dices, Lightbulb } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function HomePage() {
  const { t } = useTranslation();

  return (
    <div className="pt-24 px-4 max-w-7xl mx-auto w-full min-h-screen pb-20">
      
      {/* 🚀 PREMIUM HERO SECTION 🚀 */}
      <div className="relative w-full h-[550px] flex flex-col items-center justify-center mb-16 overflow-hidden rounded-[2.5rem] glass border border-slate-700/50 shadow-2xl">
        {/* Animated Background Grid / Matrix */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_50%,#000_70%,transparent_100%)] opacity-30" />
        
        {/* Main Central Title */}
        <div className="z-10 text-center mb-8 relative">
          <motion.div
            initial={{ scale: 0, opacity: 0, rotate: -180 }}
            animate={{ scale: 1, opacity: 1, rotate: 0 }}
            transition={{ duration: 1.5, type: "spring", bounce: 0.5 }}
            className="absolute -top-32 left-1/2 -translate-x-1/2 w-64 h-64 bg-blue-500/20 rounded-full blur-3xl -z-10"
          />
          <motion.h1 
            initial={{ opacity: 0, y: -30 }} 
            animate={{ opacity: 1, y: 0 }} 
            transition={{ duration: 0.8, type: 'spring', bounce: 0.5 }}
            className="text-6xl md:text-8xl font-black mb-4 tracking-tighter"
          >
            {t('dashboard.welcome')} <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-teal-400 drop-shadow-[0_0_30px_rgba(59,130,246,0.5)]">
              Global
            </span> {t('dashboard.explorer')}
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            transition={{ delay: 0.3, duration: 1 }}
            className="text-xl md:text-2xl text-slate-400 max-w-2xl mx-auto font-light"
          >
            {t('dashboard.subtitle')}
          </motion.p>
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="mt-8 flex justify-center gap-4"
          >
            <Link to="/search" className="bg-blue-600 hover:bg-blue-500 text-white px-8 py-4 rounded-full font-bold shadow-lg transition-all hover:scale-105 active:scale-95 flex items-center gap-2">
              <Globe className="h-5 w-5" /> {t('dashboard.explorer') || "Explore Now"}
            </Link>
            <Link to="/compare?a=JPN&b=ITA" className="bg-slate-800 hover:bg-slate-700 text-white px-8 py-4 rounded-full font-bold shadow-lg transition-all hover:scale-105 active:scale-95 flex items-center gap-2 border border-slate-700 group">
              <Dices className="h-5 w-5 text-teal-400 group-hover:rotate-180 transition-transform duration-500" /> {t('dashboard.randomExplore')}
            </Link>
          </motion.div>
        </div>

        {/* FLOATING STAT CARDS (ORBITING EFFECT) - Simplified for Performance */}
        <div className="absolute top-[15%] left-[5%] md:left-[10%] hidden md:flex items-center gap-4 glass px-6 py-4 rounded-2xl border border-blue-500/30">
          <ShieldAlert className="h-10 w-10 text-red-500" />
          <div>
            <div className="text-xs text-slate-400 uppercase font-bold tracking-wider">{t('dashboard.milPower1')}</div>
            <div className="text-xl font-black text-white flex items-center gap-2">
              <img src="https://flagcdn.com/w40/us.png" className="w-6 h-4 rounded-sm" loading="lazy" /> USA
            </div>
          </div>
        </div>

        <div className="absolute bottom-[20%] right-[5%] md:right-[10%] hidden md:flex items-center gap-4 glass px-6 py-4 rounded-2xl border border-teal-500/30">
          <Users className="h-10 w-10 text-teal-400" />
          <div>
            <div className="text-xs text-slate-400 uppercase font-bold tracking-wider">{t('dashboard.pop1')}</div>
            <div className="text-xl font-black text-white flex items-center gap-2">
              <img src="https://flagcdn.com/w40/in.png" className="w-6 h-4 rounded-sm" loading="lazy" /> India
            </div>
          </div>
        </div>

        <div className="absolute top-[25%] right-[2%] md:right-[5%] hidden lg:flex items-center gap-4 glass px-6 py-4 rounded-2xl border border-orange-500/30">
          <Map className="h-10 w-10 text-orange-400" />
          <div>
            <div className="text-xs text-slate-400 uppercase font-bold tracking-wider">{t('dashboard.area1')}</div>
            <div className="text-xl font-black text-white flex items-center gap-2">
              <img src="https://flagcdn.com/w40/ru.png" className="w-6 h-4 rounded-sm" loading="lazy" /> Russia
            </div>
          </div>
        </div>
        
        <div className="absolute bottom-[25%] left-[2%] md:left-[5%] hidden lg:flex items-center gap-4 glass px-6 py-4 rounded-2xl border border-purple-500/30">
          <Award className="h-10 w-10 text-purple-400" />
          <div>
            <div className="text-xs text-slate-400 uppercase font-bold tracking-wider">{t('dashboard.mostDeveloped')}</div>
            <div className="text-xl font-black text-white flex items-center gap-2">
              <img src="https://flagcdn.com/w40/ch.png" className="w-6 h-4 rounded-sm" loading="lazy" /> Switzerland
            </div>
          </div>
        </div>
      </div>

      {/* QUICK STATS STRIP */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-16">
        {[
          { icon: <Globe className="text-blue-500" />, value: "250+", label: t('dashboard.stats.countriesIndexed') },
          { icon: <Users className="text-teal-400" />, value: "8.0B+", label: t('dashboard.stats.globalPop') },
          { icon: <Map className="text-orange-400" />, value: "149M", label: "km² " + t('dashboard.stats.landArea') },
          { icon: <TrendingUp className="text-purple-400" />, value: "10,000+", label: t('dashboard.dailyComp') },
        ].map((stat, i) => (
          <div 
            key={i}
            className="glass p-6 rounded-2xl flex flex-col items-center justify-center text-center group transition-colors"
          >
            <div className="mb-3 p-3 bg-slate-800 rounded-full group-hover:scale-110 transition-transform">{stat.icon}</div>
            <h4 className="text-3xl font-black mb-1">{stat.value}</h4>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div className="space-y-6">
          <h3 className="text-2xl font-bold flex items-center gap-2 text-yellow-400"><Lightbulb className="text-yellow-400"/> {t('dashboard.countryOfDay')}</h3>
          
          <div className="glass p-6 rounded-3xl relative overflow-hidden group border border-yellow-500/30 hover:border-yellow-500 transition-colors">
            <div className="flex items-start gap-4">
              <img src="https://flagcdn.com/w160/jp.png" className="w-24 h-16 object-cover rounded-lg shadow-lg border border-slate-700" alt="Japan" loading="lazy" />
              <div>
                <h4 className="text-3xl font-black text-white">Japonya (JPN)</h4>
                <p className="text-sm text-yellow-400 font-bold uppercase tracking-wider mb-2">Dünyanın en uzun ömürlü ülkesi</p>
                <p className="text-slate-400 text-sm leading-relaxed mb-4">
                  Biliyor muydunuz? Japonya, dünyanın en yüksek yaşam süresine sahip ülkelerinden biridir. Ayrıca 6.800'den fazla adadan oluşur!
                </p>
                <Link to="/search?q=Japan" className="inline-flex items-center gap-2 text-sm font-bold text-black bg-yellow-400 hover:bg-yellow-300 px-4 py-2 rounded-full transition-colors">
                  {t('dashboard.viewDetails')} <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>

          <h3 className="text-2xl font-bold flex items-center gap-2 mt-8"><TrendingUp className="text-blue-500"/> {t('dashboard.trending')}</h3>
          <div className="grid gap-4">
            {['USA', 'CHN', 'JPN', 'DEU'].map((country) => (
              <div 
                key={country}
                className="glass p-4 rounded-2xl flex items-center justify-between group cursor-pointer border-transparent hover:border-blue-500/30 border transition-all"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-blue-500/20 flex items-center justify-center font-bold text-blue-500">
                    {country}
                  </div>
                  <div>
                    <h4 className="font-bold text-lg">{country} Profile</h4>
                    <p className="text-sm text-slate-500">Updated recently</p>
                  </div>
                </div>
                <Link to={`/search?q=${country}`} className="text-blue-500 hover:bg-blue-500/10 px-4 py-2 rounded-lg font-medium transition-colors opacity-0 group-hover:opacity-100 flex items-center gap-2">
                  {t('dashboard.viewDetails')} <motion.div whileHover={{ x: 5 }}><ArrowRight className="h-4 w-4" /></motion.div>
                </Link>
              </div>
            ))}
          </div>
        </div>

        {/* Popular Comparisons */}
        <div className="space-y-6">
          <h3 className="text-2xl font-bold flex items-center gap-2"><ShieldAlert className="text-red-500"/> {t('dashboard.popular')}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { a: 'USA', b: 'China', codeA: 'us', codeB: 'cn', cca3A: 'USA', cca3B: 'CHN' },
              { a: 'Turkey', b: 'Germany', codeA: 'tr', codeB: 'de', cca3A: 'TUR', cca3B: 'DEU' },
              { a: 'India', b: 'UK', codeA: 'in', codeB: 'gb', cca3A: 'IND', cca3B: 'GBR' },
              { a: 'Brazil', b: 'Argentina', codeA: 'br', codeB: 'ar', cca3A: 'BRA', cca3B: 'ARG' }
            ].map((comp, idx) => (
              <div key={idx} className="glass p-5 rounded-3xl flex flex-col items-center justify-center text-center group cursor-pointer hover:ring-2 hover:ring-blue-500 transition-all relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-tr from-blue-500/10 to-red-500/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="flex items-center gap-3 mb-4 z-10">
                  <img src={`https://flagcdn.com/w160/${comp.codeA}.png`} className="w-12 h-12 rounded-full object-cover shadow-lg border-2 border-slate-700 group-hover:border-blue-500 transition-colors" alt={comp.a} />
                  <span className="font-black text-slate-500 text-sm italic group-hover:text-red-400 transition-colors">VS</span>
                  <img src={`https://flagcdn.com/w160/${comp.codeB}.png`} className="w-12 h-12 rounded-full object-cover shadow-lg border-2 border-slate-700 group-hover:border-red-500 transition-colors" alt={comp.b} />
                </div>
                <h4 className="font-bold z-10">{comp.a} - {comp.b}</h4>
                <Link to={`/compare?a=${comp.cca3A}&b=${comp.cca3B}`} className="mt-4 bg-slate-900 border border-slate-700 text-sm font-semibold px-4 py-2 rounded-full w-full group-hover:bg-blue-600 group-hover:text-white transition-all z-10">
                  {t('dashboard.compareNow')}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
