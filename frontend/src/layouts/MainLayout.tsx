import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Bot } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from '../components/ui/Navbar';
import BottomNav from '../components/ui/BottomNav';
import FunFactPopup from '../components/FunFactPopup';
import GlobalAssistant from '../components/ui/GlobalAssistant';

export default function MainLayout() {
  const [showAssistant, setShowAssistant] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#09090b] text-slate-900 dark:text-slate-50 transition-colors duration-300 relative">
      <Navbar />
      <main className="flex-1 flex flex-col pb-16 md:pb-0">
        <Outlet />
      </main>
      <BottomNav />
      
      {/* Global AI Assistant Floating Action Button */}
      <div className="fixed bottom-24 right-4 md:bottom-8 md:right-8 z-50">
        <button
          onClick={() => setShowAssistant(true)}
          className="bg-emerald-600 hover:bg-emerald-500 text-white p-4 rounded-full shadow-[0_0_20px_rgba(16,185,129,0.5)] transition-transform hover:scale-110 active:scale-95 flex items-center justify-center border-2 border-emerald-400"
        >
          <Bot className="h-6 w-6" />
        </button>
      </div>

      {/* Global AI Assistant Modal */}
      <AnimatePresence>
        {showAssistant && (
          <motion.div
            initial={{ opacity: 0, y: 100, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 100, scale: 0.9 }}
            className="fixed bottom-0 right-0 md:bottom-24 md:right-8 w-full md:w-[400px] h-[500px] max-h-[85vh] z-[60] flex drop-shadow-2xl"
          >
            <GlobalAssistant onClose={() => setShowAssistant(false)} />
          </motion.div>
        )}
      </AnimatePresence>

      <footer className="py-8 text-center text-sm text-slate-500 border-t border-slate-200 dark:border-slate-800">
        &copy; {new Date().getFullYear()} CountryCompare. All rights reserved.
      </footer>
      <FunFactPopup />
    </div>
  );
}
