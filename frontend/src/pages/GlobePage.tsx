import { useState, useEffect, useRef } from 'react';
import Globe from 'react-globe.gl';
import axios from 'axios';
import { Users, Map, Cpu, Gem, Crosshair, X, Globe2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { getCountryName } from '../utils/countryUtils';

// Mock stats generator (same as battle page to keep consistency)
const generateExtendedStats = (countryData: any) => {
  if (!countryData || !countryData.cca3) return null;
  let hash = 0;
  for (let i = 0; i < countryData.cca3.length; i++) {
    hash = countryData.cca3.charCodeAt(i) + ((hash << 5) - hash);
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

  if (overrides[countryData.cca3]) {
    return { ...countryData, ...overrides[countryData.cca3] };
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

export default function GlobePage() {
  const [countriesGeoJson, setCountriesGeoJson] = useState<any>({ features: [] });
  const [dbCountries, setDbCountries] = useState<any[]>([]);
  const [selectedCountry, setSelectedCountry] = useState<any | null>(null);
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);
  const globeRef = useRef<any>(null);
  const { i18n } = useTranslation();

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    // Load GeoJSON for borders/polygons
    fetch('/ne_110m_admin_0_countries.geojson')
      .then(res => res.json())
      .then(setCountriesGeoJson);
      
    // Load our internal database
    axios.get('/countries.json').then(res => {
      setDbCountries(res.data);
    });
  }, []);

  useEffect(() => {
    // Auto-rotate
    if (globeRef.current) {
      // @ts-ignore
      const controls = globeRef.current.controls() as any;
      if (controls) {
        controls.autoRotate = true;
        controls.autoRotateSpeed = 0.5;
      }
    }
  }, [globeRef.current]);

  const handleCountryClick = (polygonData: any) => {
    if (!polygonData || !polygonData.properties) return;
    
    // Find matching country in our DB using ISO_A3 (which usually matches cca3)
    let cca3 = polygonData.properties.ISO_A3;
    // Fix some mismatches between ne_110m and restcountries
    if (cca3 === 'SDS') cca3 = 'SSD'; 
    if (polygonData.properties.ISO_A2 === 'FR') cca3 = 'FRA';

    const dbData = dbCountries.find(c => c.cca3 === cca3);
    
    if (dbData) {
      const extendedData = generateExtendedStats(dbData);
      setSelectedCountry(extendedData);
      
      // Stop rotation when a country is selected
      if (globeRef.current) {
        // @ts-ignore
        const controls = globeRef.current.controls() as any;
        if (controls) controls.autoRotate = false;
      }
    } else {
      // Fallback if not found in our DB
      setSelectedCountry({
        name: { common: polygonData.properties.ADMIN },
        flags: { svg: '' },
        population: polygonData.properties.POP_EST,
        area: 0,
        aiPower: 50, military: 50, minerals: 5
      });
    }
  };

  const closePanel = () => {
    setSelectedCountry(null);
    if (globeRef.current) {
      // @ts-ignore
      const controls = globeRef.current.controls() as any;
      if (controls) controls.autoRotate = true;
    }
  };

  const formatValue = (val: number | undefined, type: string) => {
    if (val === undefined || val === null) return 'N/A';
    const formatted = new Intl.NumberFormat('en-US').format(val);
    if (type === 'area') return `${formatted} km²`;
    if (type === 'minerals') return `$${formatted} Trilyon`;
    if (type === 'aiPower' || type === 'military') return `${formatted}/100`;
    return formatted;
  };

  return (
    <div className="relative w-full h-screen overflow-hidden bg-[#000010]">
      {/* HEADER */}
      <div className="absolute top-20 left-0 w-full z-10 pointer-events-none px-4">
        <h1 className="text-3xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500 text-center flex items-center justify-center gap-3 drop-shadow-2xl">
          <Globe2 className="h-8 w-8 text-blue-400" />
          Uydu Erişimi
        </h1>
        <p className="text-slate-300 text-center text-sm md:text-base font-medium mt-2 max-w-lg mx-auto bg-slate-900/50 backdrop-blur-sm p-2 rounded-xl border border-white/10">
          Dünyayı döndür, ülkelere tıkla ve gizli siber verilerine erişim sağla.
        </p>
      </div>

      {/* GLOBE */}
      <div className="absolute inset-0 cursor-grab active:cursor-grabbing">
        <Globe
          ref={globeRef}
          showGlobe={true}
          globeImageUrl="/earth.jpg"
          polygonsData={countriesGeoJson.features}
          polygonAltitude={0.01}
          polygonCapColor={() => 'rgba(59, 130, 246, 0.2)'}
          onPolygonClick={handleCountryClick}
          width={windowWidth}
        />
      </div>

      {/* INFO PANEL */}
      {selectedCountry && (
        <div className="absolute top-0 right-0 h-full w-full md:w-[320px] z-50 p-2 md:p-4 flex flex-col pointer-events-none animate-in fade-in zoom-in duration-200">
          <div className="mt-24 md:mt-20 bg-slate-900/90 backdrop-blur-md border border-purple-500/30 rounded-2xl p-4 shadow-2xl pointer-events-auto h-auto max-h-[70vh] overflow-y-auto custom-scrollbar">
            
            <button 
              onClick={closePanel}
              className="absolute top-3 right-3 p-1.5 bg-white/5 hover:bg-white/10 rounded-full transition-colors"
            >
              <X className="h-4 w-4 text-slate-300" />
            </button>

            <div className="text-center mb-4 mt-2">
              {selectedCountry.flags?.svg && (
                <div className="relative inline-block mx-auto mb-2">
                  <img src={selectedCountry.flags.svg} alt={getCountryName(selectedCountry, i18n.language)} className="w-16 h-10 object-cover rounded-md shadow-md border border-slate-700" />
                </div>
              )}
              <h2 className="text-xl font-black text-white leading-tight">{getCountryName(selectedCountry, i18n.language)}</h2>
            </div>

            <div className="space-y-2">
              {[
                { id: 'aiPower', icon: <Cpu className="h-4 w-4 text-purple-400" />, label: 'Yapay Zeka', color: 'text-purple-400' },
                { id: 'military', icon: <Crosshair className="h-4 w-4 text-red-400" />, label: 'Askeri Güç', color: 'text-red-400' },
                { id: 'minerals', icon: <Gem className="h-4 w-4 text-emerald-400" />, label: 'Maden', color: 'text-emerald-400' },
                { id: 'population', icon: <Users className="h-4 w-4 text-blue-400" />, label: 'Nüfus', color: 'text-blue-400' },
                { id: 'area', icon: <Map className="h-4 w-4 text-orange-400" />, label: 'Alan', color: 'text-orange-400' },
              ].map((stat) => (
                <div key={stat.id} className="flex items-center justify-between p-2.5 bg-slate-800/50 rounded-lg border border-white/5 hover:bg-slate-800 transition-colors">
                  <div className="flex items-center gap-2 text-sm font-bold text-slate-300">
                    {stat.icon} {stat.label}
                  </div>
                  <div className={`text-sm font-black ${stat.color}`}>
                    {formatValue(selectedCountry[stat.id], stat.id)}
                  </div>
                </div>
              ))}
            </div>

          </div>
        </div>
      )}
      
      {/* Add custom scrollbar styles globally or just rely on default */}
      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.05);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(168, 85, 247, 0.5);
          border-radius: 10px;
        }
      `}</style>
    </div>
  );
}
