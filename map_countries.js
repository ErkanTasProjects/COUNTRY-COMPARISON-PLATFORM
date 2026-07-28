const fs = require('fs');

const data = JSON.parse(fs.readFileSync('./frontend/public/countries.json', 'utf8'));

const mapped = data.map(c => {
  const currencies = {};
  if (c.currencies) {
    c.currencies.forEach(cur => {
      if (cur.code) {
        currencies[cur.code] = { name: cur.name, symbol: cur.symbol };
      }
    });
  }

  const languages = {};
  if (c.languages) {
    c.languages.forEach(lang => {
      if (lang.iso639_2) {
        languages[lang.iso639_2] = lang.name;
      }
    });
  }

  return {
    name: { common: c.name },
    cca3: c.alpha3Code,
    capital: c.capital ? [c.capital] : [],
    region: c.region,
    population: c.population,
    area: c.area,
    flags: { svg: `https://flagcdn.com/${(c.alpha2Code || '').toLowerCase()}.svg` },
    currencies: currencies,
    languages: languages
  };
});

fs.writeFileSync('./frontend/public/countries.json', JSON.stringify(mapped, null, 2));
console.log("Successfully mapped countries to v3 schema.");
