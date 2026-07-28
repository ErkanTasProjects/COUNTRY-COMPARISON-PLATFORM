import { useState, useMemo } from 'react';
import { ComposableMap, Geographies, Geography, ZoomableGroup } from '@vnedyalk0v/react19-simple-maps';
import { Tooltip } from 'react-tooltip';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const geoUrl = "https://unpkg.com/world-atlas@2.0.2/countries-110m.json";

interface CountryData {
  name: { common: string };
  cca3: string;
  capital?: string[];
  flags: { svg: string };
}

export default function WorldMap() {
  const navigate = useNavigate();
  const [hoveredCountry, setHoveredCountry] = useState<CountryData | { name: { common: string }, isUnknown: true } | null>(null);

  // Fetch our application's country data to get capitals and flags
  const { data: countries = [] } = useQuery({
    queryKey: ['countries'],
    queryFn: async () => {
      const response = await axios.get<CountryData[]>('/countries.json');
      return response.data;
    },
    staleTime: 1000 * 60 * 60,
  });

  // Create a lookup dictionary by country name for fast access
  const countryDict = useMemo(() => {
    const dict: Record<string, CountryData> = {};
    countries.forEach(c => {
      dict[c.name.common.toLowerCase()] = c;
    });
    return dict;
  }, [countries]);

  const handleMouseEnter = (geo: any) => {
    const geoName = geo.properties.name;
    const country = countryDict[geoName.toLowerCase()];
    
    if (country) {
      setHoveredCountry(country);
    } else {
      setHoveredCountry({ name: { common: geoName }, isUnknown: true });
    }
  };

  const handleMouseLeave = () => {
    setHoveredCountry(null);
  };

  const handleClick = (geo: any) => {
    const geoName = geo.properties.name;
    const country = countryDict[geoName.toLowerCase()];
    if (country) {
      navigate(`/search?q=${country.name.common}`);
    }
  };

  return (
    <div className="w-full glass rounded-3xl overflow-hidden relative" style={{ height: '500px' }}>
      <Tooltip id="my-tooltip" className="z-50 bg-slate-900/95! border border-slate-800! rounded-xl!">
        {hoveredCountry && (
          'isUnknown' in hoveredCountry ? (
            <div>
              <div className="font-bold">{hoveredCountry.name.common}</div>
              <div className="text-xs text-slate-300">No extra data available</div>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <img src={hoveredCountry.flags.svg} alt="flag" className="w-8 h-5 object-cover rounded-sm border border-slate-700" />
              <div>
                <div className="font-bold">{hoveredCountry.name.common}</div>
                <div className="text-xs text-slate-300">Capital: {hoveredCountry.capital ? hoveredCountry.capital[0] : 'N/A'}</div>
              </div>
            </div>
          )
        )}
      </Tooltip>
      <ComposableMap
        projectionConfig={{ scale: 140 }}
        width={800}
        height={400}
        style={{ width: "100%", height: "100%" }}
      >
        <ZoomableGroup zoom={1} minZoom={1} maxZoom={5}>
          <Geographies geography={geoUrl}>
            {({ geographies }) =>
              geographies.map((geo) => (
                <Geography
                  key={(geo as any).rsmKey || Math.random()}
                  geography={geo}
                  onMouseEnter={() => handleMouseEnter(geo)}
                  onMouseLeave={handleMouseLeave}
                  onClick={() => handleClick(geo)}
                  data-tooltip-id="my-tooltip"
                  style={{
                    default: {
                      fill: "#334155",
                      outline: "none",
                      stroke: "#1e293b",
                      strokeWidth: 0.5,
                      transition: "all 250ms"
                    },
                    hover: {
                      fill: "#3b82f6",
                      outline: "none",
                      cursor: "pointer",
                      stroke: "#1e293b",
                      strokeWidth: 0.5,
                    },
                    pressed: {
                      fill: "#2563eb",
                      outline: "none",
                    },
                  }}
                />
              ))
            }
          </Geographies>
        </ZoomableGroup>
      </ComposableMap>
    </div>
  );
}
