import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

const resources = {
  en: {
    translation: {
      "nav": {
        "home": "Home",
        "compare": "Compare",
        "countries": "Countries",
        "search": "Search",
        "map": "Map",
        "globe": "3D Globe",
        "pricing": "Pro / Premium",
        "signIn": "Sign In",
        "toggleTheme": "Toggle Theme",
        "switchLang": "Switch Language",
        "games": "Games",
        "battle": "Battle Arena",
        "leaderboard": "Leaderboards"
      },
      "dashboard": {
        "title": "Dashboard",
        "subtitle": "Overview of global statistics and popular comparisons",
        "welcome": "Welcome to",
        "explorer": "Explorer",
        "trending": "Trending Countries",
        "popular": "Popular Comparisons",
        "quickStats": "Global Quick Stats",
        "stats": {
          "totalCountries": "Total Countries",
          "countriesIndexed": "countries indexed",
          "population": "Global Population",
          "globalPop": "people on earth",
          "landArea": "Total Land Area"
        },
        "totalCountries": "Total Countries",
        "totalPopulation": "Global Population",
        "totalArea": "Total Land Area",
        "viewDetails": "View Details",
        "compareNow": "Compare Now",
        "mapTitle": "Interactive World Map",
        "randomExplore": "Random Explore",
        "countryOfDay": "Country of the Day",
        "mostDeveloped": "Most Developed",
        "milPower1": "#1 Military Power",
        "pop1": "#1 Population",
        "area1": "#1 Land Area",
        "dailyComp": "Daily Comparisons"
      },
      "search": {
        "title": "Explore Countries",
        "subtitle": "Search for any country to view its full profile and statistics.",
        "placeholder": "Search for a country...",
        "population": "Population",
        "capital": "Capital",
        "region": "Region",
        "notFound": "No countries found for",
        "exploreBtn": "Explore",
        "powerIndex": "Power Index"
      },
      "landing": {
        "badge": "Real-time public data now available",
        "title1": "Compare the World,",
        "title2": "Data-Driven Insights.",
        "subtitle": "A premium platform to compare countries side-by-side. Analyze population, area, and more through interactive, beautiful visualizations.",
        "startCompare": "Start Comparing",
        "exploreCountries": "Explore Countries",
        "statsCountries": "Countries",
        "statsData": "Data Points",
        "whyTitle": "Why choose CountryCompare?",
        "whySubtitle": "Everything you need to analyze global data in one place.",
        "feat1Title": "Lightning Fast",
        "feat1Desc": "Instantly compare data without waiting for page loads.",
        "feat2Title": "Beautiful Visuals",
        "feat2Desc": "Understand complex data through interactive charts and graphs.",
        "feat3Title": "Reliable Data",
        "feat3Desc": "Sourced from public world data banks and verified APIs."
      },
      "login": {
        "welcome": "Welcome Back",
        "subtitle": "Enter your details to sign in to your account",
        "email": "Email Address",
        "emailPlaceholder": "name@example.com",
        "password": "Password",
        "passwordPlaceholder": "Enter your password",
        "signInBtn": "Sign In",
        "noAccount": "Don't have an account?",
        "signUp": "Sign up"
      },
      "compare": {
        "title": "Country Comparison",
        "subtitle": "Select two countries to compare their key statistics side by side.",
        "selectA": "Select first country",
        "selectB": "Select second country",
        "generalInfo": "General Info",
        "militaryPower": "Military Power",
        "population": "Population",
        "area": "Area",
        "capital": "Capital",
        "currency": "Currency",
        "languages": "Languages",
        "region": "Region",
        "chartTitle": "Size & Population Comparison",
        "loading": "Loading data...",
        "error": "Error loading countries.",
        "funFactTitle": "Fun Fact",
        "funFactPopMore": "{{a}}'s population is {{ratio}} times larger than {{b}}'s!",
        "funFactAreaMore": "{{a}} is exactly {{ratio}} times larger than {{b}} in land area!",
        "funFactPopLess": "{{b}}'s population is {{ratio}} times larger than {{a}}'s!",
        "funFactAreaLess": "{{b}}'s territory is {{ratio}} times larger than {{a}}'s!",
        "funFactRegion": "Both are located in the {{region}} continent and are strong regional actors.",
        "funFactDefault": "Both countries have very different geographic and demographic structures. A great research topic for students!"
      },
      "military": {
        "chartTitle": "Military Power Comparison",
        "budget": "Defense Budget",
        "activePersonnel": "Active Personnel",
        "tanks": "Combat Tanks",
        "aircraft": "Military Aircraft",
        "submarines": "Submarines",
        "nuclear": "Nuclear Warheads",
        "stealth": "Stealth Fighters",
        "noData": "No military data available for the selected countries.",
        "premiumTitle": "Unlock Classified Data",
        "premiumDesc": "Upgrade to Pro to view nuclear arsenals, stealth fighter counts, and run advanced war simulations.",
        "upgradeBtn": "Upgrade to Pro"
      },
      "pricing": {
        "title": "Choose Your Plan",
        "subtitle": "Unlock the full potential of global geopolitics and military intelligence.",
        "basicPlan": "Basic",
        "month": "mo",
        "basicDesc": "Everything you need for general country comparison.",
        "featureBasic1": "Compare up to 250 countries",
        "featureBasic2": "Basic demographic data",
        "featureBasic3": "Interactive World Map",
        "startFree": "Start for Free",
        "recommended": "Recommended",
        "proPlan": "Pro Intel",
        "proDesc": "Advanced military data, nuclear arsenals, and war simulations.",
        "featurePro1": "Classified Military Intelligence",
        "featurePro2": "Nuclear Warhead Counts",
        "featurePro3": "Advanced War Simulation (Soon)",
        "featurePro4": "Ad-free Experience",
        "subscribe": "Upgrade Now"
      },
      "register": {
        "title": "Create an Account",
        "subtitle": "Sign up to join our platform",
        "firstName": "First Name",
        "lastName": "Last Name",
        "submitBtn": "Sign Up",
        "hasAccount": "Already have an account?"
      },
      "games": {
        "title": "Flag Guessing Game",
        "subtitle": "See the flag, guess the country! Let's see how many you can get in a row!",
        "streak": "Streak",
        "highScore": "High Score",
        "guess": "Which country does this flag belong to?",
        "wrong": "Wrong! Streak reset..."
      },
      "leaderboard": {
        "title": "World Leaderboards",
        "subtitle": "Leaderboards for the most populated and largest countries.",
        "mostPopulated": "Most Populated",
        "largest": "Largest Area"
      },
      "funFact": {
        "title": "Did you know?"
      }
    }
  },
  tr: {
    translation: {
      "nav": {
        "home": "Ana Sayfa",
        "compare": "Karşılaştır",
        "countries": "Ülkeler",
        "search": "Ülke Ara",
        "map": "Harita",
        "globe": "3D Küre",
        "pricing": "Premium",
        "signIn": "Giriş Yap",
        "toggleTheme": "Temayı Değiştir",
        "switchLang": "Dili Değiştir",
        "games": "Oyunlar",
        "battle": "Arena Savaş",
        "leaderboard": "Enler Tablosu"
      },
      "dashboard": {
        "title": "Kontrol Paneli",
        "subtitle": "Küresel istatistiklere ve popüler karşılaştırmalara genel bakış",
        "welcome": "Hoş Geldiniz:",
        "explorer": "Kâşifi",
        "trending": "Trend Ülkeler",
        "popular": "Popüler Karşılaştırmalar",
        "quickStats": "Küresel Hızlı İstatistikler",
        "stats": {
          "totalCountries": "Toplam Ülke",
          "countriesIndexed": "ülke listelendi",
          "population": "Dünya Nüfusu",
          "globalPop": "dünya üzerinde insan",
          "landArea": "Yüzölçümü"
        },
        "totalCountries": "Toplam Ülke",
        "totalPopulation": "Dünya Nüfusu",
        "totalArea": "Toplam Yüzölçümü",
        "viewDetails": "Detayları Gör",
        "compareNow": "Şimdi Karşılaştır",
        "mapTitle": "Etkileşimli Dünya Haritası",
        "randomExplore": "Rastgele Keşfet",
        "countryOfDay": "Günün Ülkesi (Country of the Day)",
        "mostDeveloped": "En Gelişmiş",
        "milPower1": "#1 Askeri Güç",
        "pop1": "#1 Nüfus",
        "area1": "#1 Yüzölçümü",
        "dailyComp": "Günlük Karşılaştırma"
      },
      "search": {
        "title": "Ülkeleri Keşfet",
        "subtitle": "Tam profilini ve istatistiklerini görmek için herhangi bir ülkeyi arayın.",
        "placeholder": "Bir ülke arayın...",
        "population": "Nüfus",
        "capital": "Başkent",
        "region": "Bölge",
        "notFound": "Şunun için ülke bulunamadı:",
        "exploreBtn": "Keşfet",
        "powerIndex": "Güç Skoru"
      },
      "landing": {
        "badge": "Gerçek zamanlı açık veriler yayında",
        "title1": "Dünyayı Karşılaştır,",
        "title2": "Veri Odaklı Analizler.",
        "subtitle": "Ülkeleri yan yana karşılaştırmak için premium bir platform. Nüfus, yüzölçümü ve daha fazlasını etkileşimli, güzel grafiklerle analiz edin.",
        "startCompare": "Karşılaştırmaya Başla",
        "exploreCountries": "Ülkeleri Keşfet",
        "statsCountries": "Ülke",
        "statsData": "Veri Noktası",
        "whyTitle": "Neden CountryCompare?",
        "whySubtitle": "Küresel verileri tek bir yerde analiz etmek için ihtiyacınız olan her şey.",
        "feat1Title": "Işık Hızında",
        "feat1Desc": "Sayfaların yüklenmesini beklemeden verileri anında karşılaştırın.",
        "feat2Title": "Güzel Görseller",
        "feat2Desc": "Karmaşık verileri etkileşimli tablo ve grafiklerle anlayın.",
        "feat3Title": "Güvenilir Veri",
        "feat3Desc": "Halka açık dünya veri bankalarından ve doğrulanmış API'lerden sağlanır."
      },
      "login": {
        "welcome": "Tekrar Hoş Geldiniz",
        "subtitle": "Hesabınıza giriş yapmak için bilgilerinizi girin",
        "email": "E-posta Adresi",
        "emailPlaceholder": "isim@ornek.com",
        "password": "Şifre",
        "passwordPlaceholder": "Şifrenizi girin",
        "signInBtn": "Giriş Yap",
        "noAccount": "Hesabınız yok mu?",
        "signUp": "Kayıt ol"
      },
      "compare": {
        "title": "Ülke Karşılaştırma",
        "subtitle": "Yan yana detaylı istatistiklerini görmek için iki ülke seçin.",
        "selectA": "İlk ülkeyi seç",
        "selectB": "İkinci ülkeyi seç",
        "generalInfo": "Genel Bilgiler",
        "militaryPower": "Askeri Güç",
        "population": "Nüfus",
        "area": "Yüzölçümü",
        "capital": "Başkent",
        "currency": "Para Birimi",
        "languages": "Diller",
        "region": "Bölge",
        "chartTitle": "Büyüklük ve Nüfus Karşılaştırması",
        "loading": "Veriler yükleniyor...",
        "error": "Ülkeler yüklenirken hata oluştu.",
        "funFactTitle": "Günün Bilgisi (Fun Fact)",
        "funFactPopMore": "{{a}} nüfusu, {{b}} nüfusundan {{ratio}} kat daha fazladır!",
        "funFactAreaMore": "{{a}} yüzölçümü olarak {{b}}'den tam {{ratio}} kat daha büyüktür!",
        "funFactPopLess": "{{b}} nüfusu, {{a}} nüfusundan {{ratio}} kat daha fazladır!",
        "funFactAreaLess": "{{b}} toprakları, {{a}}'den {{ratio}} kat daha büyüktür!",
        "funFactRegion": "İkisi de {{region}} kıtasında yer alır ve güçlü bölgesel aktörlerdir.",
        "funFactDefault": "Her iki ülkenin de çok farklı coğrafi ve demografik yapıları bulunmaktadır. Öğrenciler için harika bir araştırma konusu!"
      },
      "military": {
        "chartTitle": "Askeri Güç Karşılaştırması",
        "budget": "Savunma Bütçesi",
        "activePersonnel": "Aktif Asker",
        "tanks": "Muharebe Tankı",
        "aircraft": "Savaş Uçağı",
        "submarines": "Denizaltı Filosu",
        "nuclear": "Nükleer Savaş Başlığı",
        "stealth": "Hayalet Uçak (Stealth)",
        "noData": "Seçilen ülkeler için askeri veri bulunamadı.",
        "premiumTitle": "Gizli Verilerin Kilidini Aç",
        "premiumDesc": "Nükleer başlık sayılarını, hayalet uçak filolarını görmek ve savaş simülasyonu yapmak için Pro'ya geçin.",
        "upgradeBtn": "Pro'ya Yükselt"
      },
      "pricing": {
        "title": "Planınızı Seçin",
        "subtitle": "Küresel jeopolitika ve askeri istihbaratın tüm potansiyelini keşfedin.",
        "basicPlan": "Temel",
        "month": "ay",
        "basicDesc": "Genel ülke karşılaştırması için ihtiyacınız olan her şey.",
        "featureBasic1": "250'den fazla ülkeyi karşılaştırın",
        "featureBasic2": "Temel demografik veriler",
        "featureBasic3": "Etkileşimli Dünya Haritası",
        "startFree": "Ücretsiz Başla",
        "recommended": "Önerilen",
        "proPlan": "Pro İstihbarat",
        "proDesc": "Gelişmiş askeri veriler, nükleer envanterler ve simülasyonlar.",
        "featurePro1": "Gizli Askeri İstihbarat",
        "featurePro2": "Nükleer Savaş Başlığı Sayıları",
        "featurePro3": "Gelişmiş Savaş Simülasyonu (Yakında)",
        "featurePro4": "Reklamsız Deneyim",
        "subscribe": "Şimdi Yükselt"
      },
      "register": {
        "title": "Hesap Oluştur",
        "subtitle": "Platformumuza katılmak için kayıt olun",
        "firstName": "Ad",
        "lastName": "Soyad",
        "submitBtn": "Kayıt Ol",
        "hasAccount": "Zaten hesabınız var mı?"
      },
      games: {
        title: 'Bayrak Tahmin Oyunu',
        subtitle: 'Bayrağı gör, ülkeyi bil! Bakalım arka arkaya kaç tanesini bileceksin?',
        streak: 'Seri',
        highScore: 'Rekor',
        guess: 'Bu bayrak hangi ülkeye ait?',
        wrong: 'Yanlış! Seri başa dönüyor...'
      },
      leaderboard: {
        title: 'Dünyanın Enleri',
        subtitle: 'En kalabalık ve en büyük ülkelerin liderlik tablosu.',
        mostPopulated: 'En Kalabalık',
        largest: 'En Büyük'
      },
      funFact: {
        title: 'Biliyor muydunuz?'
      }
    }
  }
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false, 
    }
  });

export default i18n;
