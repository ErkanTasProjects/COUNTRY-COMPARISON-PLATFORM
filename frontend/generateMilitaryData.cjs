const fs = require('fs');
const path = require('path');

const countriesPath = path.join(__dirname, 'public', 'countries.json');
const outPath = path.join(__dirname, 'public', 'military_data.json');

const countriesData = JSON.parse(fs.readFileSync(countriesPath, 'utf8'));

const realNuclearCountries = ['USA', 'RUS', 'CHN', 'FRA', 'GBR', 'PAK', 'IND', 'ISR', 'PRK'];

const militaryData = {};

countriesData.forEach(country => {
  const cca3 = country.cca3;
  const pop = country.population || 1000000;
  
  // Create rough mock data based on population size to make it somewhat believable
  const popRatio = pop / 1000000; // millions
  
  const defenseBudget = Math.floor(popRatio * (Math.random() * 500000000 + 100000000)); 
  const activePersonnel = Math.floor(popRatio * (Math.random() * 2000 + 500));
  const reservePersonnel = Math.floor(activePersonnel * Math.random());
  const tanks = Math.floor(popRatio * (Math.random() * 10 + 1));
  const aircraft = Math.floor(popRatio * (Math.random() * 5 + 1));
  const submarines = Math.floor(popRatio * (Math.random() * 0.1));
  
  const isNuclear = realNuclearCountries.includes(cca3);
  const nuclearWarheads = isNuclear ? Math.floor(Math.random() * 5000 + 50) : 0;
  const stealthFighters = Math.floor(aircraft * 0.05);

  militaryData[cca3] = {
    defenseBudget,
    activePersonnel,
    reservePersonnel,
    tanks,
    aircraft,
    submarines,
    nuclearWarheads,
    stealthFighters
  };
});

// Hardcode a few specific ones just to ensure they look huge and realistic
const overrides = {
  "USA": { defenseBudget: 816000000000, activePersonnel: 1390000, reservePersonnel: 442000, tanks: 5500, aircraft: 13300, submarines: 68, nuclearWarheads: 5428, stealthFighters: 450 },
  "CHN": { defenseBudget: 225000000000, activePersonnel: 2000000, reservePersonnel: 510000, tanks: 4950, aircraft: 3284, submarines: 78, nuclearWarheads: 410, stealthFighters: 150 },
  "RUS": { defenseBudget: 86400000000, activePersonnel: 1320000, reservePersonnel: 2000000, tanks: 12566, aircraft: 4182, submarines: 70, nuclearWarheads: 5977, stealthFighters: 20 },
  "TUR": { defenseBudget: 15800000000, activePersonnel: 425000, reservePersonnel: 200000, tanks: 2229, aircraft: 1057, submarines: 12, nuclearWarheads: 0, stealthFighters: 0 },
};

Object.keys(overrides).forEach(k => {
  if (militaryData[k]) {
    militaryData[k] = overrides[k];
  }
});

fs.writeFileSync(outPath, JSON.stringify(militaryData, null, 2));
console.log('Successfully generated military_data.json for all countries!');
