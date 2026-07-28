import { useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { getCountryName } from '../utils/countryUtils';
interface Country {
  name: {
    common: string;
    official: string;
  };
  cca3: string;
  capital?: string[];
  region: string;
  subregion?: string;
  population: number;
  area?: number;
  flags: {
    svg: string;
    alt?: string;
  };
}

export default function SearchPage() {
  const { t, i18n } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialSearch = searchParams.get('q') || '';
  
  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const { data: countries = [], isLoading, isError } = useQuery({
    queryKey: ['countries'],
    queryFn: async () => {
      const response = await axios.get<Country[]>('/countries.json');
      return response.data;
    },
    staleTime: 1000 * 60 * 60, // Cache for 1 hour
  });

  const filteredCountries = countries.filter((country) => {
    const cName = getCountryName(country, i18n.language);
    return cName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    country.cca3.toLowerCase().includes(searchTerm.toLowerCase());
  });

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearchTerm(val);
    setSearchParams(val ? { q: val } : {});
  };

  return (
    <div className="pt-24 px-4 max-w-7xl mx-auto w-full min-h-screen pb-20">
      <div className="max-w-3xl mx-auto text-center mb-12">
        <motion.h1 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', bounce: 0.6 }}
          className="text-4xl md:text-5xl font-extrabold mb-6"
        >
          {t('search.title')}
        </motion.h1>
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="relative group"
        >
          <input
            type="text"
            value={searchTerm}
            onChange={handleSearchChange}
            className="block w-full pl-12 pr-4 py-4 rounded-full border-0 glass ring-2 ring-inset ring-slate-200 dark:ring-slate-800 focus:ring-4 focus:ring-blue-500 bg-transparent text-lg transition-all shadow-lg hover:shadow-xl"
            placeholder={t('search.placeholder')}
          />
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 h-5 w-5 group-focus-within:text-blue-500 transition-colors" />
        </motion.div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div key={i} className="glass rounded-2xl overflow-hidden">
              <div className="h-32 bg-slate-200 dark:bg-slate-800 animate-pulse"></div>
              <div className="p-4">
                <div className="h-6 w-1/2 bg-slate-200 dark:bg-slate-700 rounded mb-2 animate-pulse"></div>
                <div className="h-4 w-3/4 bg-slate-100 dark:bg-slate-800 rounded animate-pulse"></div>
              </div>
            </div>
          ))}
        </div>
      ) : isError ? (
        <div className="text-center text-red-500 font-bold py-10">
          {t('compare.error')}
        </div>
      ) : (
        <motion.div 
          layout
          variants={{
            hidden: { opacity: 0 },
            show: { opacity: 1, transition: { staggerChildren: 0.05 } }
          }}
          initial="hidden"
          animate="show"
          className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-4"
        >
          {filteredCountries.map((country) => {
            // Mock power index based on population and area for visual flair (0-100)
            const powerScore = Math.min(100, Math.max(10, (country.population / 10000000) + ((country.area || 0) / 100000)));

            return (
              <div
                key={country.cca3}
                className="transform transition-all duration-200 hover:-translate-y-1 will-change-transform"
              >
                  <div 
                    className="glass rounded-2xl overflow-hidden shadow-lg border border-white/5 bg-slate-900/40 relative flex flex-col h-full"
                  >
                    {/* Top stat bar */}
                    <div className="absolute top-2 left-2 right-2 z-10 flex justify-between">
                      <span className="bg-black/60 backdrop-blur-md px-2 py-0.5 rounded-full text-[9px] font-bold text-white shadow-sm">{country.cca3}</span>
                      <span className="bg-blue-500/80 backdrop-blur-md px-2 py-0.5 rounded-full text-[9px] font-bold text-white shadow-sm">{(country.population / 1000000).toFixed(1)}M</span>
                    </div>

                    {/* Flag Image */}
                    <div className="h-24 w-full relative">
                      <img 
                        src={country.flags.svg} 
                        alt={country.flags.alt || `Flag of ${getCountryName(country, i18n.language)}`}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-900 to-transparent opacity-80" />
                    </div>
                    
                    {/* Details Panel */}
                    <div className="p-3 flex-1 flex flex-col -mt-6 relative z-20">
                      <h2 className="text-sm font-black text-white line-clamp-1 leading-tight mb-2 drop-shadow-md">
                        {getCountryName(country, i18n.language)}
                      </h2>
                      
                      {/* Power Index Bar */}
                      <div className="mb-3">
                        <div className="text-[9px] text-slate-400 uppercase font-bold tracking-wider mb-1 flex justify-between">
                          <span>{t('search.powerIndex')}</span>
                          <span className="text-blue-400">{(powerScore * 10).toFixed(1)}/10</span>
                        </div>
                        <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden shadow-inner">
                          <div 
                            className="h-full bg-gradient-to-r from-blue-500 to-teal-400" 
                            style={{ width: `${powerScore}%` }} 
                          />
                        </div>
                      </div>

                      {/* Mobile friendly buttons (Always visible) */}
                      <div className="mt-auto grid grid-cols-2 gap-2">
                        <Link to={`/compare?a=${country.cca3}&b=CHN`} className="bg-blue-600/80 hover:bg-blue-500 backdrop-blur-sm border border-blue-400/30 rounded-xl py-2 text-[10px] font-bold text-white transition-colors text-center flex items-center justify-center col-span-2">
                          İncele
                        </Link>
                      </div>
                    </div>
                  </div>
              </div>
          )})}
        </motion.div>
      )}

      {/* Chat logic moved to global layout */}
    </div>
  );
}
