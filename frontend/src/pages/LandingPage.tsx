import { motion } from 'framer-motion';
import { ArrowRight, BarChart2, Globe, Shield, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export default function LandingPage() {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col min-h-screen pt-20 overflow-hidden">
      {/* Hero Section */}
      <section className="relative flex-1 flex flex-col items-center justify-center text-center px-4 py-20">
        {/* Background Gradients */}
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute -top-[40%] -left-[10%] w-[70%] h-[70%] rounded-full bg-blue-500/20 blur-[120px]" />
          <div className="absolute top-[20%] -right-[10%] w-[50%] h-[50%] rounded-full bg-teal-400/20 blur-[120px]" />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-4xl mx-auto"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass mb-8 text-sm font-medium border border-blue-500/30 text-blue-600 dark:text-blue-400">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
            </span>
            {t('landing.badge')}
          </div>
          
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6">
            {t('landing.title1')}<br />
            <span className="text-gradient">{t('landing.title2')}</span>
          </h1>
          
          <p className="text-lg md:text-xl text-slate-600 dark:text-slate-300 mb-10 max-w-2xl mx-auto">
            {t('landing.subtitle')}
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/compare"
              className="w-full sm:w-auto px-8 py-4 bg-slate-900 dark:bg-white text-white dark:text-black rounded-full font-bold text-lg hover:scale-105 transition-transform flex items-center justify-center gap-2"
            >
              {t('landing.startCompare')}
              <ArrowRight className="h-5 w-5" />
            </Link>
            <Link
              to="/search"
              className="w-full sm:w-auto px-8 py-4 glass rounded-full font-bold text-lg hover:bg-white/20 transition-colors flex items-center justify-center"
            >
              {t('landing.exploreCountries')}
            </Link>
          </div>
        </motion.div>

        {/* Abstract Globe Visual */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.2 }}
          className="relative mt-20 w-64 h-64 md:w-96 md:h-96"
        >
          <div className="absolute inset-0 rounded-full border border-slate-200 dark:border-slate-800 animate-[spin_20s_linear_infinite]" />
          <div className="absolute inset-4 rounded-full border border-blue-500/30 animate-[spin_15s_linear_infinite_reverse]" />
          <div className="absolute inset-8 rounded-full border border-teal-400/20 animate-[spin_10s_linear_infinite]" />
          <div className="absolute inset-0 flex items-center justify-center">
            <Globe className="w-24 h-24 text-blue-500" />
          </div>
          
          {/* Floating Stats */}
          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
            className="absolute top-10 -left-10 glass p-3 rounded-2xl shadow-lg"
          >
            <div className="text-sm font-bold">195+</div>
            <div className="text-xs text-slate-500">{t('landing.statsCountries')}</div>
          </motion.div>

          <motion.div
            animate={{ y: [0, 10, 0] }}
            transition={{ repeat: Infinity, duration: 4, ease: "easeInOut", delay: 1 }}
            className="absolute bottom-10 -right-10 glass p-3 rounded-2xl shadow-lg"
          >
            <div className="text-sm font-bold">50+</div>
            <div className="text-xs text-slate-500">{t('landing.statsData')}</div>
          </motion.div>
        </motion.div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-slate-50 dark:bg-black/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">{t('landing.whyTitle')}</h2>
            <p className="text-slate-600 dark:text-slate-400">{t('landing.whySubtitle')}</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { icon: Zap, title: t('landing.feat1Title'), desc: t('landing.feat1Desc') },
              { icon: BarChart2, title: t('landing.feat2Title'), desc: t('landing.feat2Desc') },
              { icon: Shield, title: t('landing.feat3Title'), desc: t('landing.feat3Desc') }
            ].map((feature, idx) => (
              <motion.div
                key={idx}
                whileHover={{ y: -5 }}
                className="glass p-8 rounded-3xl"
              >
                <div className="h-12 w-12 bg-blue-500/10 rounded-2xl flex items-center justify-center mb-6">
                  <feature.icon className="h-6 w-6 text-blue-500" />
                </div>
                <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                <p className="text-slate-600 dark:text-slate-400">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
