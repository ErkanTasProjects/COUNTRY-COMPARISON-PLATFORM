import { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { ArrowRightLeft, ShieldAlert, Lightbulb } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { getCountryName } from '../utils/countryUtils';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';

interface Country {
  name: { common: string };
  cca3: string;
  capital?: string[];
  region: string;
  population: number;
  area: number;
  flags: { svg: string };
  currencies?: Record<string, { name: string; symbol: string }>;
  languages?: Record<string, string>;
}

interface MilitaryData {
  defenseBudget: number;
  activePersonnel: number;
  reservePersonnel: number;
  tanks: number;
  aircraft: number;
  submarines: number;
  nuclearWarheads: number;
  stealthFighters: number;
}

export default function ComparePage() {
  const { t, i18n } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  
  const initialA = searchParams.get('a') || 'USA';
  const initialB = searchParams.get('b') || 'CHN';

  const [countryAId, setCountryAId] = useState(initialA);
  const [countryBId, setCountryBId] = useState(initialB);
  const [activeTab, setActiveTab] = useState<'general' | 'military'>('general');

  useEffect(() => {
    const a = searchParams.get('a');
    const b = searchParams.get('b');
    if (a) setCountryAId(a);
    if (b) setCountryBId(b);
  }, [searchParams]);

  const updateURL = (a: string, b: string) => {
    setSearchParams({ a, b });
  };

  const handleSetA = (val: string) => {
    setCountryAId(val);
    updateURL(val, countryBId);
  };

  const handleSetB = (val: string) => {
    setCountryBId(val);
    updateURL(countryAId, val);
  };

  const handleSwap = () => {
    const tempA = countryAId;
    setCountryAId(countryBId);
    setCountryBId(tempA);
    updateURL(countryBId, tempA);
  };

  const { data: countries = [], isLoading, isError } = useQuery({
    queryKey: ['countries'],
    queryFn: async () => {
      const response = await axios.get<Country[]>('/countries.json');
      return response.data.sort((a, b) => getCountryName(a, i18n.language).localeCompare(getCountryName(b, i18n.language)));
    },
    staleTime: 1000 * 60 * 60,
  });

  const { data: militaryDataDict = {} } = useQuery({
    queryKey: ['military'],
    queryFn: async () => {
      const response = await axios.get<Record<string, MilitaryData>>('/military_data.json');
      return response.data;
    },
    staleTime: 1000 * 60 * 60,
  });

  const countryA = useMemo(() => countries.find(c => c.cca3 === countryAId), [countries, countryAId]);
  const countryB = useMemo(() => countries.find(c => c.cca3 === countryBId), [countries, countryBId]);

  const milA = militaryDataDict[countryAId];
  const milB = militaryDataDict[countryBId];

  const generalComparisonData = useMemo(() => {
    if (!countryA || !countryB) return [];
    return [
      {
        name: t('compare.population') + ' (M)',
        [getCountryName(countryA, i18n.language)]: Number((countryA.population / 1000000).toFixed(2)),
        [getCountryName(countryB, i18n.language)]: Number((countryB.population / 1000000).toFixed(2)),
      },
      {
        name: t('compare.area') + ' (k km²)',
        [getCountryName(countryA, i18n.language)]: Number((countryA.area / 1000).toFixed(2)),
        [getCountryName(countryB, i18n.language)]: Number((countryB.area / 1000).toFixed(2)),
      }
    ];
  }, [countryA, countryB, t]);

  const militaryComparisonData = useMemo(() => {
    if (!countryA || !countryB || !milA || !milB) return [];
    return [
      {
        name: 'Budget (B$)',
        [getCountryName(countryA, i18n.language)]: Number((milA.defenseBudget / 1000000000).toFixed(1)),
        [getCountryName(countryB, i18n.language)]: Number((milB.defenseBudget / 1000000000).toFixed(1)),
      },
      {
        name: 'Personnel (M)',
        [getCountryName(countryA, i18n.language)]: Number(((milA.activePersonnel + milA.reservePersonnel) / 1000000).toFixed(2)),
        [getCountryName(countryB, i18n.language)]: Number(((milB.activePersonnel + milB.reservePersonnel) / 1000000).toFixed(2)),
      },
      {
        name: 'Tanks',
        [getCountryName(countryA, i18n.language)]: milA.tanks,
        [getCountryName(countryB, i18n.language)]: milB.tanks,
      },
      {
        name: 'Aircraft',
        [getCountryName(countryA, i18n.language)]: milA.aircraft,
        [getCountryName(countryB, i18n.language)]: milB.aircraft,
      }
    ];
  }, [countryA, countryB, milA, milB]);

  const getCurrencies = (c: Country) => c.currencies ? Object.values(c.currencies).map(cur => `${cur.name} (${cur.symbol})`).join(', ') : 'N/A';
  const getLanguages = (c: Country) => c.languages ? Object.values(c.languages).join(', ') : 'N/A';

  const funFact = useMemo(() => {
    if (!countryA || !countryB) return null;
    const popRatio = countryA.population / countryB.population;
    const areaRatio = countryA.area / countryB.area;
    
    if (popRatio > 5) return t('compare.funFactPopMore', { a: getCountryName(countryA, i18n.language), b: getCountryName(countryB, i18n.language), ratio: popRatio.toFixed(1) });
    if (areaRatio > 5) return t('compare.funFactAreaMore', { a: getCountryName(countryA, i18n.language), b: getCountryName(countryB, i18n.language), ratio: areaRatio.toFixed(1) });
    if (popRatio < 0.2) return t('compare.funFactPopLess', { a: getCountryName(countryA, i18n.language), b: getCountryName(countryB, i18n.language), ratio: (1/popRatio).toFixed(1) });
    if (areaRatio < 0.2) return t('compare.funFactAreaLess', { a: getCountryName(countryA, i18n.language), b: getCountryName(countryB, i18n.language), ratio: (1/areaRatio).toFixed(1) });
    
    if (countryA.region === countryB.region) return t('compare.funFactRegion', { region: countryA.region });
    
    return t('compare.funFactDefault');
  }, [countryA, countryB, t]);

  const CountingNumber = ({ value }: { value: number }) => {
    return (
      <motion.span
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {value.toLocaleString()}
      </motion.span>
    );
  };

  return (
    <div className="pt-24 px-4 max-w-7xl mx-auto w-full min-h-screen pb-20">
      <div className="text-center mb-10">
        <h1 className="text-4xl md:text-5xl font-extrabold mb-4">{t('compare.title')}</h1>
        <p className="text-slate-500 max-w-2xl mx-auto">
          {t('compare.subtitle')}
        </p>
      </div>

      {isLoading ? (
        <div className="text-center py-20 animate-pulse font-bold">{t('compare.loading')}</div>
      ) : isError ? (
        <div className="text-center py-20 text-red-500 font-bold">{t('compare.error')}</div>
      ) : (
        <>
          {/* Tabs */}
          <div className="flex justify-center mb-8">
            <div className="glass p-1 rounded-full inline-flex">
              <button
                onClick={() => setActiveTab('general')}
                className={`px-6 py-2 rounded-full font-bold transition-all ${activeTab === 'general' ? 'bg-blue-500 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
              >
                {t('compare.generalInfo')}
              </button>
              <button
                onClick={() => setActiveTab('military')}
                className={`px-6 py-2 rounded-full font-bold transition-all flex items-center gap-2 ${activeTab === 'military' ? 'bg-red-500 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
              >
                <ShieldAlert className="h-4 w-4" />
                {t('compare.militaryPower')}
              </button>
            </div>
          </div>

          {/* Selection Area */}
          <div className="flex flex-col md:flex-row gap-4 items-center justify-center mb-12">
            <div className="relative w-full max-w-xs">
              <select
                value={countryAId}
                onChange={(e) => handleSetA(e.target.value)}
                className={`w-full px-4 py-3 rounded-xl border-0 glass ring-1 ring-inset ${activeTab === 'military' ? 'ring-red-500 focus:ring-red-600' : 'ring-blue-500 focus:ring-blue-600'} transition-all font-semibold appearance-none bg-transparent`}
              >
                <option value="" disabled>{t('compare.selectA')}</option>
                {countries.map(c => (
                  <option key={`a-${c.cca3}`} value={c.cca3} className="text-black dark:text-black">{getCountryName(c, i18n.language)}</option>
                ))}
              </select>
            </div>
            
            <button 
              onClick={handleSwap}
              className="p-3 bg-slate-100 dark:bg-slate-800 rounded-full shadow-inner hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors hidden md:block cursor-pointer active:scale-95"
            >
              <ArrowRightLeft className="h-6 w-6 text-slate-400" />
            </button>

            <div className="relative w-full max-w-xs">
              <select
                value={countryBId}
                onChange={(e) => handleSetB(e.target.value)}
                className={`w-full px-4 py-3 rounded-xl border-0 glass ring-1 ring-inset ${activeTab === 'military' ? 'ring-orange-500 focus:ring-orange-600' : 'ring-teal-500 focus:ring-teal-600'} transition-all font-semibold appearance-none bg-transparent`}
              >
                <option value="" disabled>{t('compare.selectB')}</option>
                {countries.map(c => (
                  <option key={`b-${c.cca3}`} value={c.cca3} className="text-black dark:text-black">{getCountryName(c, i18n.language)}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Stats Cards */}
          <AnimatePresence mode="wait">
            <motion.div 
              key={activeTab}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="grid grid-cols-2 gap-3 md:gap-8 mb-12"
            >
              {activeTab === 'general' ? (
                <>
                  {countryA && (
                    <div className="glass p-3 md:p-8 rounded-2xl md:rounded-3xl relative overflow-hidden flex flex-col">
                      <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-bl-full -z-10" />
                      <div className="flex flex-col md:flex-row items-center md:items-start gap-2 md:gap-4 mb-4 md:mb-6 text-center md:text-left">
                        <img src={countryA.flags.svg} alt={getCountryName(countryA, i18n.language)} className="w-12 md:w-16 h-8 md:h-10 object-cover rounded shadow" />
                        <h2 className="text-xl md:text-3xl font-bold text-blue-500 line-clamp-2">{getCountryName(countryA, i18n.language)}</h2>
                      </div>
                      <div className="space-y-4">
                        <div className="flex justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
                          <span className="text-slate-500">{t('compare.capital')}</span>
                          <span className="font-medium">{countryA.capital ? countryA.capital[0] : 'N/A'}</span>
                        </div>
                        <div className="flex justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
                          <span className="text-slate-500">{t('compare.currency')}</span>
                          <span className="font-medium text-right ml-4">{getCurrencies(countryA)}</span>
                        </div>
                        <div className="flex justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
                          <span className="text-slate-500">{t('compare.languages')}</span>
                          <span className="font-medium text-right ml-4">{getLanguages(countryA)}</span>
                        </div>
                        <div className="flex justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
                          <span className="text-slate-500">{t('compare.region')}</span>
                          <span className="font-medium">{countryA.region}</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {countryB && (
                    <div className="glass p-3 md:p-8 rounded-2xl md:rounded-3xl relative overflow-hidden flex flex-col">
                      <div className="absolute top-0 right-0 w-32 h-32 bg-teal-500/10 rounded-bl-full -z-10" />
                      <div className="flex flex-col md:flex-row items-center md:items-start gap-2 md:gap-4 mb-4 md:mb-6 text-center md:text-left">
                        <img src={countryB.flags.svg} alt={getCountryName(countryB, i18n.language)} className="w-12 md:w-16 h-8 md:h-10 object-cover rounded shadow" />
                        <h2 className="text-xl md:text-3xl font-bold text-teal-400 line-clamp-2">{getCountryName(countryB, i18n.language)}</h2>
                      </div>
                      <div className="space-y-4">
                        <div className="flex justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
                          <span className="text-slate-500">{t('compare.capital')}</span>
                          <span className="font-medium">{countryB.capital ? countryB.capital[0] : 'N/A'}</span>
                        </div>
                        <div className="flex justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
                          <span className="text-slate-500">{t('compare.currency')}</span>
                          <span className="font-medium text-right ml-4">{getCurrencies(countryB)}</span>
                        </div>
                        <div className="flex justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
                          <span className="text-slate-500">{t('compare.languages')}</span>
                          <span className="font-medium text-right ml-4">{getLanguages(countryB)}</span>
                        </div>
                        <div className="flex justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
                          <span className="text-slate-500">{t('compare.region')}</span>
                          <span className="font-medium">{countryB.region}</span>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <>
                  {/* Military A */}
                  {countryA && milA ? (
                    <div className="glass p-3 md:p-8 rounded-2xl md:rounded-3xl relative overflow-hidden flex flex-col border-t-4 border-red-500">
                      <div className="absolute top-0 right-0 w-40 h-40 bg-red-500/5 rounded-bl-full -z-10 blur-xl" />
                      <div className="flex flex-col md:flex-row items-center md:items-start gap-2 md:gap-4 mb-4 md:mb-6 text-center md:text-left">
                        <img src={countryA.flags.svg} alt={getCountryName(countryA, i18n.language)} className="w-12 md:w-16 h-8 md:h-10 object-cover rounded shadow border border-red-900/50" />
                        <h2 className="text-xl md:text-3xl font-bold text-red-500 line-clamp-2">{getCountryName(countryA, i18n.language)}</h2>
                      </div>
                      <div className="space-y-4">
                        <div className="flex justify-between items-center border-b border-red-900/20 pb-2">
                          <span className="text-slate-400 font-semibold">{t('military.budget')}</span>
                          <span className="font-bold text-lg text-green-400">$<CountingNumber value={milA.defenseBudget} /></span>
                        </div>
                        <div className="flex justify-between items-center border-b border-red-900/20 pb-2">
                          <span className="text-slate-400 font-semibold">{t('military.activePersonnel')}</span>
                          <span className="font-bold text-lg"><CountingNumber value={milA.activePersonnel} /></span>
                        </div>
                        <div className="flex justify-between items-center border-b border-red-900/20 pb-2">
                          <span className="text-slate-400 font-semibold">{t('military.tanks')}</span>
                          <span className="font-bold text-lg"><CountingNumber value={milA.tanks} /></span>
                        </div>
                        <div className="flex justify-between items-center border-b border-red-900/20 pb-2">
                          <span className="text-slate-400 font-semibold">{t('military.aircraft')}</span>
                          <span className="font-bold text-lg"><CountingNumber value={milA.aircraft} /></span>
                        </div>
                        <div className="flex justify-between items-center border-b border-red-900/20 pb-2">
                          <span className="text-slate-400 font-semibold">{t('military.submarines')}</span>
                          <span className="font-bold text-lg"><CountingNumber value={milA.submarines} /></span>
                        </div>
                        <div className="flex justify-between items-center border-b border-red-900/20 pb-2">
                          <span className="text-slate-400 font-semibold text-red-400">{t('military.nuclear')}</span>
                          <span className="font-bold text-lg text-red-500"><CountingNumber value={milA.nuclearWarheads} /></span>
                        </div>
                        <div className="flex justify-between items-center border-b border-red-900/20 pb-2">
                          <span className="text-slate-400 font-semibold text-blue-400">{t('military.stealth')}</span>
                          <span className="font-bold text-lg text-blue-500"><CountingNumber value={milA.stealthFighters} /></span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="glass p-8 rounded-3xl border-t-4 border-red-500 flex items-center justify-center">
                      <p className="text-slate-500 font-bold">{t('military.noData')}</p>
                    </div>
                  )}

                  {/* Military B */}
                  {countryB && milB ? (
                    <div className="glass p-3 md:p-8 rounded-2xl md:rounded-3xl relative overflow-hidden flex flex-col border-t-4 border-orange-500">
                      <div className="absolute top-0 right-0 w-40 h-40 bg-orange-500/5 rounded-bl-full -z-10 blur-xl" />
                      <div className="flex flex-col md:flex-row items-center md:items-start gap-2 md:gap-4 mb-4 md:mb-6 text-center md:text-left">
                        <img src={countryB.flags.svg} alt={getCountryName(countryB, i18n.language)} className="w-12 md:w-16 h-8 md:h-10 object-cover rounded shadow border border-orange-900/50" />
                        <h2 className="text-xl md:text-3xl font-bold text-orange-500 line-clamp-2">{getCountryName(countryB, i18n.language)}</h2>
                      </div>
                      <div className="space-y-4">
                        <div className="flex justify-between items-center border-b border-orange-900/20 pb-2">
                          <span className="text-slate-400 font-semibold">{t('military.budget')}</span>
                          <span className="font-bold text-lg text-green-400">$<CountingNumber value={milB.defenseBudget} /></span>
                        </div>
                        <div className="flex justify-between items-center border-b border-orange-900/20 pb-2">
                          <span className="text-slate-400 font-semibold">{t('military.activePersonnel')}</span>
                          <span className="font-bold text-lg"><CountingNumber value={milB.activePersonnel} /></span>
                        </div>
                        <div className="flex justify-between items-center border-b border-orange-900/20 pb-2">
                          <span className="text-slate-400 font-semibold">{t('military.tanks')}</span>
                          <span className="font-bold text-lg"><CountingNumber value={milB.tanks} /></span>
                        </div>
                        <div className="flex justify-between items-center border-b border-orange-900/20 pb-2">
                          <span className="text-slate-400 font-semibold">{t('military.aircraft')}</span>
                          <span className="font-bold text-lg"><CountingNumber value={milB.aircraft} /></span>
                        </div>
                        <div className="flex justify-between items-center border-b border-orange-900/20 pb-2">
                          <span className="text-slate-400 font-semibold">{t('military.submarines')}</span>
                          <span className="font-bold text-lg"><CountingNumber value={milB.submarines} /></span>
                        </div>
                        <div className="flex justify-between items-center border-b border-orange-900/20 pb-2">
                          <span className="text-slate-400 font-semibold text-red-400">{t('military.nuclear')}</span>
                          <span className="font-bold text-lg text-red-500"><CountingNumber value={milB.nuclearWarheads} /></span>
                        </div>
                        <div className="flex justify-between items-center border-b border-orange-900/20 pb-2">
                          <span className="text-slate-400 font-semibold text-blue-400">{t('military.stealth')}</span>
                          <span className="font-bold text-lg text-blue-500"><CountingNumber value={milB.stealthFighters} /></span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="glass p-8 rounded-3xl border-t-4 border-orange-500 flex items-center justify-center">
                      <p className="text-slate-500 font-bold">{t('military.noData')}</p>
                    </div>
                  )}
                </>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Charts Section */}
          {countryA && countryB && (
            <div className="space-y-8">
              
              {/* Fun Fact Section for Students */}
              {funFact && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="p-6 rounded-2xl bg-gradient-to-r from-blue-900/40 to-teal-900/40 border border-blue-500/30 flex items-start gap-4 shadow-[0_0_20px_rgba(59,130,246,0.15)]"
                >
                  <div className="bg-yellow-400 p-3 rounded-full text-black shadow-lg">
                     <Lightbulb className="h-6 w-6" />
                  </div>
                  <div>
                    <h4 className="text-yellow-400 font-bold mb-1 text-lg">{t('compare.funFactTitle')}</h4>
                    <p className="text-slate-200 leading-relaxed font-medium text-lg">{funFact}</p>
                  </div>
                </motion.div>
              )}

              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass p-8 rounded-3xl"
              >
                <h3 className="text-xl font-bold mb-8">
                  {activeTab === 'general' ? t('compare.chartTitle') : t('military.chartTitle')}
                </h3>
                
                {/* SVG Gradients for beautiful charts */}
                <svg style={{ height: 0, width: 0, position: 'absolute' }}>
                  <defs>
                    <linearGradient id="colorA" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.9}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.2}/>
                    </linearGradient>
                    <linearGradient id="colorB" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f97316" stopOpacity={0.9}/>
                      <stop offset="95%" stopColor="#f97316" stopOpacity={0.2}/>
                    </linearGradient>
                  </defs>
                </svg>

                <div className="h-[400px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart 
                      data={activeTab === 'general' ? generalComparisonData : militaryComparisonData} 
                      margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.3} />
                      <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
                      <YAxis stroke="#94a3b8" tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.95)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', boxShadow: '0 10px 30px rgba(0,0,0,0.5)', color: '#f8fafc' }} 
                        cursor={{ fill: 'rgba(255,255,255,0.05)' }} 
                      />
                      <Legend wrapperStyle={{ paddingTop: '20px' }} />
                      <Bar dataKey={getCountryName(countryA, i18n.language)} fill="url(#colorA)" name={getCountryName(countryA, i18n.language)} radius={[8, 8, 0, 0]} barSize={40} animationDuration={1200} />
                      <Bar dataKey={getCountryName(countryB, i18n.language)} fill="url(#colorB)" name={getCountryName(countryB, i18n.language)} radius={[8, 8, 0, 0]} barSize={40} animationDuration={1200} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </motion.div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
