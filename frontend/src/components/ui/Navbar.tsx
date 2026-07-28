import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Globe, Moon, Sun, Search, User, Star } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../contexts/AuthContext';

export default function Navbar() {
  const { t, i18n } = useTranslation();
  const { user, isAuthenticated } = useAuth();
  const [isScrolled, setIsScrolled] = useState(false);
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('theme');
    return saved ? saved === 'dark' : true;
  });
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  const toggleLanguage = () => {
    const newLang = i18n.language.startsWith('en') ? 'tr' : 'en';
    i18n.changeLanguage(newLang);
  };

  const navLinks = [
    { name: t('nav.home'), path: '/home' },
    { name: t('nav.search'), path: '/search' },
    { name: t('nav.compare'), path: '/compare?a=TUR&b=DEU' },
    { name: t('nav.globe'), path: '/globe' },
    { name: t('nav.games'), path: '/games' },
    { name: t('nav.battle'), path: '/battle' },
    { name: t('nav.leaderboard') || 'Enler', path: '/leaderboard' },
  ];

  return (
    <header
      className={`fixed top-0 w-full z-50 transition-all duration-300 ${
        isScrolled
          ? 'glass shadow-sm py-3'
          : 'bg-transparent py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <motion.div
              whileHover={{ rotate: 180 }}
              transition={{ duration: 0.5 }}
            >
              <Globe className="h-8 w-8 text-blue-500" />
            </motion.div>
            <span className="font-bold text-xl tracking-tight hidden sm:block">
              Country<span className="text-blue-500">Compare</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`text-sm font-medium transition-colors hover:text-blue-500 relative group ${
                  location.pathname === link.path
                    ? 'text-blue-500'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {link.name}
                {location.pathname === link.path && (
                  <motion.div
                    layoutId="underline"
                    className="absolute -bottom-1 left-0 right-0 h-0.5 bg-blue-500 rounded-full"
                  />
                )}
              </Link>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2 md:gap-3">
            <button
              onClick={toggleLanguage}
              className="px-2 py-1 md:px-3 md:py-1.5 rounded-full text-xs md:text-sm font-bold glass hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            >
              {i18n.language.startsWith('en') ? 'TR' : 'EN'}
            </button>
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-1.5 md:p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              title={t('nav.toggleTheme')}
            >
              {darkMode ? <Sun className="h-4 w-4 md:h-5 md:w-5" /> : <Moon className="h-4 w-4 md:h-5 md:w-5" />}
            </button>
            <div className="hidden md:flex items-center gap-3">
              <Link
                to="/search"
                className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <Search className="h-5 w-5" />
              </Link>
              
              {isAuthenticated && user ? (
                <Link
                  to="/profile"
                  className="flex items-center gap-2 bg-slate-900 dark:bg-white text-white dark:text-black pl-2 pr-4 py-1.5 rounded-full font-medium hover:scale-105 transition-transform"
                >
                  <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold">
                    {user.firstName[0]}{user.lastName[0]}
                  </div>
                  <div className="flex items-center gap-1 text-sm font-black">
                    <Star className="h-3 w-3 text-yellow-500" /> {user.level}
                  </div>
                </Link>
              ) : (
                <Link
                  to="/login"
                  className="flex items-center gap-2 bg-slate-900 dark:bg-white text-white dark:text-black px-4 py-2 rounded-full font-medium hover:scale-105 transition-transform"
                >
                  <User className="h-4 w-4" />
                  <span>{t('nav.signIn')}</span>
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>

  );
}
