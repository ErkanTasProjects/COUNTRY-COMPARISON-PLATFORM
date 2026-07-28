import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Bot, User, X, TerminalSquare } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import { getCountryName } from '../../utils/countryUtils';

interface Message {
  id: number;
  text: string;
  sender: 'user' | 'ai';
  isTyping?: boolean;
}

interface GlobalAssistantProps {
  onClose: () => void;
}

export default function GlobalAssistant({ onClose }: GlobalAssistantProps) {
  const { i18n } = useTranslation();
  const [messages, setMessages] = useState<Message[]>([
    { 
      id: 1, 
      text: i18n.language.startsWith('tr') 
        ? `Merhaba Komutan. Ben Sistem Yapay Zekası (NEXUS). Dünya verilerine ve savaş simülasyonlarına tam erişimim var. Nasıl yardımcı olabilirim?` 
        : `Hello Commander. I am the System AI (NEXUS). I have full access to world data and battle simulations. How can I assist you?`, 
      sender: 'ai' 
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [countries, setCountries] = useState<any[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Load countries data for offline AI processing
    axios.get('/countries.json').then(res => setCountries(res.data)).catch(() => {});
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // NLP and string normalization helper
  const normalizeString = (str: string) => {
    return str.toLowerCase()
      .replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ş/g, 's')
      .replace(/ı/g, 'i').replace(/ö/g, 'o').replace(/ç/g, 'c')
      .replace(/[^a-z0-9\s]/g, '') // remove punctuation
      .trim();
  };

  const generateOfflineResponse = (query: string): string => {
    const q = normalizeString(query);
    const isTr = i18n.language.startsWith('tr');
    
    // 1. Check for basic greetings/commands
    if (q.includes('merhaba') || q.includes('selam') || q.includes('hello') || q.includes('hi')) {
      return isTr ? 'Sistem hazır komutan. Beklemedeyim.' : 'System ready, Commander. Awaiting orders.';
    }
    
    // 2. Data Lookup Logic
    if (countries.length > 0) {
      // Find mentioned country
      let foundCountry = null;
      
      // Handle common aliases (e.g. TC -> Turkey, ABD -> USA)
      let searchKeyword = q;
      if (q.includes(' tc ') || q === 'tc' || q.startsWith('tc ') || q.endsWith(' tc') || q.includes('turkiye')) searchKeyword += ' turkey';
      if (q.includes(' abd ') || q === 'abd' || q.startsWith('abd ') || q.endsWith(' abd') || q.includes('amerika')) searchKeyword += ' united states';
      if (q.includes(' cin ') || q === 'cin') searchKeyword += ' china';
      if (q.includes(' ingiltere ') || q.includes(' uk ')) searchKeyword += ' united kingdom';

      for (const country of countries) {
        const enName = normalizeString(country.name.common);
        const trName = normalizeString(getCountryName(country, 'tr'));
        const cca3 = normalizeString(country.cca3);
        
        if (searchKeyword.includes(enName) || searchKeyword.includes(trName) || searchKeyword.includes(cca3)) {
          foundCountry = country;
          break;
        }
      }

      // If a country is found, return all its data
      if (foundCountry) {
        const name = getCountryName(foundCountry, i18n.language);
        const pop = (foundCountry.population / 1000000).toFixed(2) + ' Milyon';
        const area = foundCountry.area?.toLocaleString() + ' km²';
        const capital = foundCountry.capital?.[0] || 'Bilinmiyor';
        const region = foundCountry.region;
        const subregion = foundCountry.subregion || '-';
        const langObj = foundCountry.languages || {};
        const languages = Object.values(langObj).join(', ') || 'Bilinmiyor';

        if (isTr) {
          return `📡 ${name} Tam Veri Analizi:\n\n🏛️ Başkent: ${capital}\n👥 Nüfus: ${pop}\n📏 Yüzölçümü: ${area}\n🌍 Bölge: ${region} (${subregion})\n🗣️ Diller: ${languages}\n\nBaşka bir ülkenin istihbaratını istiyor musunuz?`;
        } else {
          return `📡 ${name} Full Data Analysis:\n\n🏛️ Capital: ${capital}\n👥 Population: ${pop}\n📏 Area: ${area}\n🌍 Region: ${region} (${subregion})\n🗣️ Languages: ${languages}\n\nDo you need intel on another country?`;
        }
      }
    }
    
    // 3. Fallback game commands
    if (q.includes('savas') || q.includes('war') || q.includes('battle') || q.includes('arena')) {
      return isTr 
        ? 'Savaş Arenası modunda diğer ülkelerle stratejik olarak çarpışabilir, askeri ve yapay zeka gücünüzü sınayabilirsiniz.' 
        : 'In the Battle Arena mode, you can strategically clash with other countries and test your military and AI power.';
    }

    if (q.includes('guclu') || q.includes('en iyi') || q.includes('strongest')) {
      return isTr
        ? 'Veritabanıma göre, Askeri güç konusunda ABD ve Çin başı çekmektedir. Ancak simülasyonlarda sürpriz sonuçlar çıkabilir.'
        : 'According to my database, USA and CHN lead in Military power.';
    }

    // Default responses
    const trDefaults = [
      'Veritabanı taranıyor... Bu konu hakkında kesin bir taktiksel veri bulunamadı. Lütfen "TC nüfusu", "ABD başkenti" gibi sorular sorun.',
      'Sorgu işlendi fakat anlaşılamadı. Lütfen ülke isimlerini ve öğrenmek istediğiniz veriyi net yazın.',
      'Anlaşıldı. Stratejik haritada bu konuyu analiz edeceğim, ancak şu an veri tabanımda doğrudan bir eşleşme yok.'
    ];
    const enDefaults = [
      'Scanning database... No definitive tactical data found. Try asking "Population of USA" or "Capital of France".',
      'Query processed but unclear. Please specify the country and the data you need.',
      'Understood. I will analyze this on the strategic map, but currently, there is no direct match in my database.'
    ];
    
    const defaults = isTr ? trDefaults : enDefaults;
    return defaults[Math.floor(Math.random() * defaults.length)];
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMsg = input.trim();
    setInput('');
    
    // Add user message
    const newUserMsg: Message = { id: Date.now(), text: userMsg, sender: 'user' };
    setMessages(prev => [...prev, newUserMsg]);
    setIsLoading(true);

    // Add typing indicator
    const typingId = Date.now() + 1;
    setMessages(prev => [...prev, { id: typingId, text: '...', sender: 'ai', isTyping: true }]);

    // Simulate network delay for effect
    setTimeout(() => {
      setMessages(prev => prev.filter(m => m.id !== typingId));
      const aiResponseText = generateOfflineResponse(userMsg);
      setMessages(prev => [...prev, { id: Date.now() + 2, text: aiResponseText, sender: 'ai' }]);
      setIsLoading(false);
    }, 800 + Math.random() * 500);
  };

  return (
    <div className="flex flex-col h-full w-full bg-slate-900 border border-slate-700 md:rounded-2xl overflow-hidden shadow-2xl font-mono relative">
      {/* Header */}
      <div className="bg-slate-800 border-b border-slate-700 p-3 flex justify-between items-center z-10">
        <div className="flex items-center gap-2 text-emerald-400">
          <TerminalSquare className="h-5 w-5" />
          <span className="font-bold text-sm tracking-wider">NEXUS // GLOBAL AI</span>
        </div>
        <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors bg-white/5 p-1 rounded-full">
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar bg-[#0a0a1a] relative">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(16,185,129,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(16,185,129,0.03)_1px,transparent_1px)] bg-[size:20px_20px] pointer-events-none" />
        
        <AnimatePresence initial={false}>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.3 }}
              className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'} relative z-10`}
            >
              <div className={`max-w-[85%] flex gap-3 ${msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                
                <div className={`shrink-0 w-8 h-8 rounded-lg flex items-center justify-center ${
                  msg.sender === 'user' ? 'bg-blue-600' : 'bg-emerald-600 border border-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.3)]'
                }`}>
                  {msg.sender === 'user' ? <User className="h-4 w-4 text-white" /> : <Bot className="h-4 w-4 text-white" />}
                </div>

                <div className={`p-3 rounded-xl text-sm leading-relaxed shadow-lg whitespace-pre-wrap ${
                  msg.sender === 'user' 
                    ? 'bg-blue-600 text-white rounded-tr-none' 
                    : 'bg-slate-800 text-emerald-300 border border-emerald-500/30 rounded-tl-none'
                }`}>
                  {msg.isTyping ? (
                    <span className="flex gap-1 animate-pulse">
                      <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full"></span>
                      <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animation-delay-200"></span>
                      <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animation-delay-400"></span>
                    </span>
                  ) : (
                    msg.text
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <form onSubmit={handleSend} className="p-3 bg-slate-800 border-t border-slate-700 z-10">
        <div className="relative flex items-center">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isLoading}
            placeholder={i18n.language.startsWith('tr') ? "İstihbarat sorgusu girin..." : "Enter intel query..."}
            className="w-full bg-slate-900 border border-slate-600 rounded-lg pl-4 pr-12 py-3 text-sm text-emerald-400 placeholder:text-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 font-mono disabled:opacity-50 shadow-inner"
          />
          <button 
            type="submit" 
            disabled={!input.trim() || isLoading}
            className="absolute right-2 p-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-md disabled:opacity-50 disabled:hover:bg-emerald-600 transition-colors shadow-md"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
      </form>
    </div>
  );
}
