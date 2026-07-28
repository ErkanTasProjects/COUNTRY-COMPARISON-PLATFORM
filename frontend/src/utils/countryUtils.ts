export const getCountryName = (country: any, language: string): string => {
  if (language && language.startsWith('tr') && country.translations && country.translations.tur) {
    return country.translations.tur.common;
  }
  return country.name.common;
};
