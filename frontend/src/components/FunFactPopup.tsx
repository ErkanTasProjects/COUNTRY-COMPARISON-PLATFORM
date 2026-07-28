import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lightbulb, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const funFacts = [
  "Rusya tam 11 farklı saat dilimine sahiptir!",
  "Kanada'daki göllerin sayısı, dünyanın geri kalanındaki tüm göllerin toplamından daha fazladır.",
  "Avustralya kıtası, Ay'dan daha geniştir.",
  "Japonya 6.852 adadan oluşur.",
  "Vatikan, yüzölçümü ve nüfus bakımından dünyanın en küçük bağımsız devletidir.",
  "Suudi Arabistan'da hiç nehir yoktur.",
  "Grönland, bağımsız bir ülke değil, Danimarka'ya bağlı özerk bir bölgedir.",
  "Dünya nüfusunun yarısından fazlası sadece 7 ülkede (Çin, Hindistan, ABD, Endonezya, Brezilya, Pakistan, Nijerya) yaşamaktadır."
];

export default function FunFactPopup() {
  const [isVisible, setIsVisible] = useState(false);
  const [factIndex, setFactIndex] = useState(0);
  const { t } = useTranslation();

  useEffect(() => {
    // Show a random fun fact every 45 seconds, stay for 10 seconds
    const interval = setInterval(() => {
      setFactIndex(Math.floor(Math.random() * funFacts.length));
      setIsVisible(true);
      
      setTimeout(() => {
        setIsVisible(false);
      }, 10000);
    }, 45000);

    return () => clearInterval(interval);
  }, []);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 50, scale: 0.9 }}
          className="fixed bottom-4 left-4 right-4 md:left-auto md:right-6 md:bottom-6 md:w-96 z-50 glass p-4 rounded-2xl border border-yellow-500/30 shadow-[0_10px_40px_rgba(234,179,8,0.2)] flex items-start gap-4"
        >
          <div className="bg-yellow-400 p-2 rounded-full text-black shrink-0">
            <Lightbulb className="h-5 w-5 md:h-6 md:w-6" />
          </div>
          <div className="flex-1">
            <h4 className="text-yellow-400 font-bold mb-1 text-xs md:text-sm">{t('funFact.title') || "Biliyor muydunuz?"}</h4>
            <p className="text-slate-200 text-xs md:text-sm leading-relaxed">{funFacts[factIndex]}</p>
          </div>
          <button 
            onClick={() => setIsVisible(false)}
            className="text-slate-400 hover:text-white shrink-0 p-1 md:p-2 bg-white/5 rounded-full hover:bg-white/10 transition-colors"
          >
            <X className="h-4 w-4 md:h-5 md:w-5" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
