import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Check, ShieldAlert, Zap, Lock } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function PricingPage() {
  const { t } = useTranslation();

  return (
    <div className="pt-24 px-4 max-w-7xl mx-auto w-full min-h-screen pb-20">
      <div className="text-center mb-16">
        <h1 className="text-4xl md:text-5xl font-extrabold mb-4">{t('pricing.title')}</h1>
        <p className="text-slate-500 max-w-2xl mx-auto text-lg">
          {t('pricing.subtitle')}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
        {/* Basic Plan */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass p-8 rounded-3xl relative overflow-hidden"
        >
          <div className="mb-8">
            <h3 className="text-2xl font-bold mb-2 text-slate-400">{t('pricing.basicPlan')}</h3>
            <div className="flex items-baseline gap-2">
              <span className="text-5xl font-black">$0</span>
              <span className="text-slate-500">/ {t('pricing.month')}</span>
            </div>
            <p className="text-slate-400 mt-4">{t('pricing.basicDesc')}</p>
          </div>
          
          <ul className="space-y-4 mb-8">
            {[
              t('pricing.featureBasic1'),
              t('pricing.featureBasic2'),
              t('pricing.featureBasic3'),
            ].map((feature, i) => (
              <li key={i} className="flex items-center gap-3 text-slate-300">
                <Check className="h-5 w-5 text-teal-500" />
                {feature}
              </li>
            ))}
          </ul>

          <Link to="/search" className="block text-center w-full py-4 rounded-full border-2 border-slate-700 hover:bg-slate-800 transition-colors font-bold text-lg">
            {t('pricing.startFree')}
          </Link>
        </motion.div>

        {/* Pro Plan */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass p-8 rounded-3xl relative overflow-hidden border-2 border-orange-500 shadow-[0_0_50px_-12px_rgba(249,115,22,0.3)]"
        >
          <div className="absolute top-6 right-6 bg-gradient-to-r from-orange-500 to-red-500 text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
            {t('pricing.recommended')}
          </div>
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-orange-500/10 rounded-full blur-3xl -z-10" />

          <div className="mb-8">
            <h3 className="text-2xl font-bold mb-2 flex items-center gap-2 text-orange-500">
              <ShieldAlert className="h-6 w-6" /> {t('pricing.proPlan')}
            </h3>
            <div className="flex items-baseline gap-2">
              <span className="text-5xl font-black">$9.99</span>
              <span className="text-slate-500">/ {t('pricing.month')}</span>
            </div>
            <p className="text-slate-400 mt-4">{t('pricing.proDesc')}</p>
          </div>
          
          <ul className="space-y-4 mb-8">
            {[
              t('pricing.featurePro1'),
              t('pricing.featurePro2'),
              t('pricing.featurePro3'),
              t('pricing.featurePro4'),
            ].map((feature, i) => (
              <li key={i} className="flex items-center gap-3 text-white font-medium">
                <Zap className="h-5 w-5 text-orange-500" />
                {feature}
              </li>
            ))}
          </ul>

          <button className="w-full py-4 rounded-full bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-400 hover:to-red-500 transition-colors font-bold text-lg shadow-lg text-white flex justify-center items-center gap-2 cursor-not-allowed opacity-90">
            <Lock className="h-5 w-5" /> {t('pricing.subscribe')} (Simulated)
          </button>
        </motion.div>
      </div>
    </div>
  );
}
