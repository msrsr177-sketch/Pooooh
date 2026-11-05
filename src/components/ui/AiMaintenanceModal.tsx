import React, { useState, useRef, useEffect } from 'react';
import { 
  Bot, 
  Wrench, 
  Send, 
  X, 
  Sparkles, 
  RotateCcw, 
  Phone, 
  MessageSquare, 
  AlertTriangle, 
  Smartphone, 
  BatteryCharging, 
  Droplets, 
  Cpu, 
  Layers,
  CheckCircle2,
  HelpCircle,
  ChevronDown
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useStore } from '../../context/StoreContext';

interface Message {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  time: string;
}

const QUICK_QUESTIONS = [
  { label: 'جهازي طاح بالمي شسوي؟ 💧', query: 'جهازي طاح بالماء، شنو أسوي هسة خطوة بخطوة حتى ما يحترگ؟' },
  { label: 'الشاشة سودة بس يدگ 📱', query: 'شاشة الموبايل سودة كلشي ما يبين بس الجهاز يرن ويهتز واللمس مرات يدگ' },
  { label: 'الشحن بطيء أو رطوبة ⚡', query: 'تلفوني ما يشحن أو يشحن كلش بطيء، وتطلعلي علامة رطوبة وسوائل بالمنفذ' },
  { label: 'يعلگ على التفاحة أو الشعار 🔄', query: 'الجهاز يعلگ على الشعار ويرجع يرست (بوت لوب) وما يفتح' },
  { label: 'البطارية تخلص بسرعة وبيه حرارة 🔥', query: 'البطارية تفرغ بسرعة والظهر يصير حار كلش، هل تحتاج تبديل؟' },
  { label: 'اللمس واقف بعد الكسر 👆', query: 'الشاشة انكسرت واللمس ما يشتغل، يحتاج شاشة كاملة لو بس باغة زجاج؟' },
];

export const AiMaintenanceModal: React.FC = () => {
  const { isAiChatOpen, setIsAiChatOpen, navigateTo } = useStore();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome-1',
      sender: 'ai',
      text: 'هلا وغلا بيك عيوني يا ورد! 👋\nأني "فني الصيانة الذكي" من نيو فون، حاضر وممنون أساعدك بكل ما يخص مشاكل وتصليح موبايلك (آيفون، سامسونج، شاومي وباقي الأجهزة).\n\nگلي شنو نوع جهازك وشنو المشكلة اللي تواجهها؟ (شاشة مكسورة، طايح بالمي، بطارية، شحن، تعليق وسوفتوير..) وتدلل من عيوني!\n\n⚠️ ملاحظة ودية: أساعدك بالحلول والنصائح الفنية بدون ذكر أسعار نهائياً حفاظاً على دقة الفحص بالمحل.',
      time: 'الآن'
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isAiChatOpen) {
      scrollToBottom();
      setTimeout(() => {
        inputRef.current?.focus();
      }, 200);
    }
  }, [isAiChatOpen, messages, isTyping]);

  const handleSendMessage = async (textToSend?: string) => {
    const messageText = (textToSend || inputValue).trim();
    if (!messageText || isTyping) return;

    const userMsg: Message = {
      id: 'user-' + Date.now(),
      sender: 'user',
      text: messageText,
      time: new Date().toLocaleTimeString('ar-IQ', { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsTyping(true);

    try {
      // Build conversation history for server
      const history = messages.slice(-6).map(m => ({
        role: m.sender === 'user' ? 'user' : 'model',
        text: m.text
      }));

      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: messageText, history })
      });

      if (!res.ok) {
        throw new Error('Network response not ok');
      }

      const data = await res.json();
      const replyText = data.reply || 'هلا بيك عيوني، تدلل! شنو نوع جهازك بطل حتى نساعدك بالضبط؟';

      const aiMsg: Message = {
        id: 'ai-' + Date.now(),
        sender: 'ai',
        text: replyText,
        time: new Date().toLocaleTimeString('ar-IQ', { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, aiMsg]);
    } catch (err) {
      console.error('Chat error:', err);
      // Fallback message in authentic Iraqi dialect
      let fallbackText = 'هلا بيك عيوني! لا تشيل هم، مشكلة جهازك نقدر نفحصها ونصلحها يمنا بنيو فون بأحدث أجهزة الفحص واللحام الدقيق. شرفنا بالمحل وتدلل يا ورد!';
      const low = messageText.toLowerCase();
      if (low.includes('سعر') || low.includes('بيش') || low.includes('تكلفة') || low.includes('شكد') || low.includes('دينار') || low.includes('دولار')) {
        fallbackText = 'عيوني وغلاي! بخصوص الأسعار، ما أگدر أنطيك أي رقم أو سعر محدد هنا، لأن التكلفة تعتمد على نوع وموديل جهازك بالضبط ونوع القطعة أصلية وكالة لو درجة أولى وفحص الفني للخلل. شرفنا بمحل نيو فون ونفحصه وننطيك السعر المضبوط والصافي وتدلل يا ورد!';
      } else if (low.includes('مي') || low.includes('ماء') || low.includes('طاح') || low.includes('غرق')) {
        fallbackText = 'سلامة جهازك عيوني! طفيه فوراً ولا تخليه على الشاحن أبداً حتى لا يحترگ الآيسي بالبورد. جيبه بأسرع وقت لنيو فون حتى نفتحه ونغسله بالأيزوبروبيل والسونيك قبل لا يتأكسد!';
      }

      const aiMsg: Message = {
        id: 'ai-' + Date.now(),
        sender: 'ai',
        text: fallbackText,
        time: new Date().toLocaleTimeString('ar-IQ', { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, aiMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleResetChat = () => {
    setMessages([
      {
        id: 'welcome-reset',
        sender: 'ai',
        text: 'تم بدء محادثة جديدة! هلا بيك عيوني، تفضل اسألني عن أي عطل بجهازك وأني حاضر أساعدك خطوة بخطوة. (تذكر: بدون ذكر أي أسعار).',
        time: 'الآن'
      }
    ]);
  };

  if (!isAiChatOpen) return null;

  return (
    <AnimatePresence>
      <div 
        className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/80 backdrop-blur-md animate-fade-in text-right"
        dir="rtl"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 20 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className="relative w-full max-w-2xl bg-gradient-to-b from-[#22040c] via-[#160207] to-[#0e0104] border border-rose-500/35 rounded-2xl sm:rounded-3xl shadow-2xl flex flex-col h-[92vh] sm:h-[84vh] max-h-[780px] overflow-hidden"
        >
          {/* Subtle glowing ambient lights */}
          <div className="absolute top-0 right-10 w-48 h-48 bg-rose-600/15 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-10 left-10 w-48 h-48 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

          {/* TOP BAR / HEADER */}
          <div className="relative z-10 p-3.5 sm:p-4 border-b border-rose-900/40 bg-[#290510]/85 backdrop-blur-md flex items-center justify-between gap-3">
            
            <div className="flex items-center gap-3">
              <div className="relative">
                <motion.div
                  animate={{ 
                    rotate: [-3, 3, -3],
                    scale: [1, 1.05, 1] 
                  }}
                  transition={{ 
                    duration: 3, 
                    repeat: Infinity, 
                    ease: "easeInOut" 
                  }}
                  className="w-11 h-11 rounded-2xl bg-gradient-to-br from-rose-600 via-rose-700 to-amber-600 p-0.5 shadow-lg shadow-rose-950/60 flex items-center justify-center"
                >
                  <div className="w-full h-full bg-[#1c0309] rounded-[14px] flex items-center justify-center">
                    <Bot className="w-6 h-6 text-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.6)]" />
                  </div>
                </motion.div>
                {/* Live pulse dot */}
                <span className="absolute -top-0.5 -right-0.5 flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500 border border-slate-900"></span>
                </span>
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-white text-sm sm:text-base font-black flex items-center gap-1.5">
                    <span>فني الصيانة الذكي 🤖🛠️</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30 font-bold">
                      عراقي 🇮🇶
                    </span>
                  </h3>
                </div>
                <p className="text-[11px] text-rose-200/80 font-bold flex items-center gap-1">
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  <span>متصل الآن • خبير أعطال نيو فون (بدون أسعار)</span>
                </p>
              </div>
            </div>

            {/* Header Actions */}
            <div className="flex items-center gap-1 sm:gap-2">
              <button
                onClick={handleResetChat}
                className="p-2 text-rose-300 hover:text-white hover:bg-rose-500/20 rounded-xl transition-all cursor-pointer text-xs flex items-center gap-1"
                title="بدء محادثة جديدة"
              >
                <RotateCcw size={16} />
                <span className="hidden sm:inline text-[11px] font-bold">محادثة جديدة</span>
              </button>

              <button
                onClick={() => setIsAiChatOpen(false)}
                className="p-2 text-rose-300 hover:text-white hover:bg-rose-500/25 rounded-xl transition-all cursor-pointer"
                aria-label="إغلاق"
              >
                <X size={20} />
              </button>
            </div>

          </div>

          {/* POLICY NOTICE: STRICTLY NO PRICES */}
          <div className="relative z-10 bg-gradient-to-r from-amber-500/10 via-rose-500/10 to-amber-500/10 border-b border-rose-500/20 px-3 py-1.5 text-[11px] text-amber-300 font-bold flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 truncate">
              <AlertTriangle size={13} className="text-amber-400 shrink-0" />
              <span className="truncate">
                تنبيه: يُجيب الفني على جميع الأعطال الفنية مجاناً <strong>بدون ذكر أسعار</strong> (تُحدد الأسعار بدقة بعد فحص الجهاز بالمحل).
              </span>
            </div>
            <button
              onClick={() => {
                setIsAiChatOpen(false);
                navigateTo('contact');
              }}
              className="text-[10px] text-white bg-amber-500/25 hover:bg-amber-500/40 px-2 py-0.5 rounded-md border border-amber-500/30 whitespace-nowrap cursor-pointer transition-colors"
            >
              فرعنا وأرقامنا 📞
            </button>
          </div>

          {/* MESSAGES SCROLL CONTAINER */}
          <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-3.5 scrollbar-thin relative z-10">
            {messages.map((m) => (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className={`flex gap-2.5 ${m.sender === 'user' ? 'justify-start flex-row-reverse' : 'justify-start'}`}
              >
                {/* Avatar */}
                <div className="shrink-0 mt-1">
                  {m.sender === 'ai' ? (
                    <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-rose-600 to-amber-600 p-0.5 shadow-md flex items-center justify-center">
                      <div className="w-full h-full bg-[#20030a] rounded-[10px] flex items-center justify-center">
                        <Wrench size={14} className="text-amber-400" />
                      </div>
                    </div>
                  ) : (
                    <div className="w-8 h-8 rounded-xl bg-rose-500/30 border border-rose-500/40 text-rose-200 flex items-center justify-center text-xs font-black">
                      أنت
                    </div>
                  )}
                </div>

                {/* Message Bubble */}
                <div
                  className={`max-w-[85%] sm:max-w-[78%] rounded-2xl p-3.5 sm:p-4 text-xs sm:text-sm leading-relaxed whitespace-pre-line shadow-md ${
                    m.sender === 'user'
                      ? 'bg-gradient-to-l from-rose-600 to-rose-700 text-white rounded-tr-none shadow-rose-950/40 border border-rose-400/30'
                      : 'bg-[#22040e]/95 text-rose-50 rounded-tl-none border border-rose-500/25 shadow-black/40'
                  }`}
                >
                  <p className="font-sans font-medium">{m.text}</p>
                  <div className="mt-1.5 flex items-center justify-end gap-1 text-[10px] text-white/50 font-sans">
                    <span>{m.time}</span>
                    {m.sender === 'ai' && <CheckCircle2 size={11} className="text-amber-400" />}
                  </div>
                </div>
              </motion.div>
            ))}

            {/* Typing animation indicator */}
            {isTyping && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-2.5 justify-start"
              >
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-rose-600 to-amber-600 p-0.5 shadow-md flex items-center justify-center">
                  <div className="w-full h-full bg-[#20030a] rounded-[10px] flex items-center justify-center">
                    <Wrench size={14} className="text-amber-400 animate-spin-slow" />
                  </div>
                </div>
                <div className="bg-[#240510] border border-rose-500/25 rounded-2xl rounded-tl-none px-4 py-3 shadow-md flex items-center gap-1.5">
                  <span className="text-xs text-rose-300 font-bold">الفني ديجاوبك</span>
                  <div className="flex items-center gap-1 mr-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </motion.div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* QUICK PROMPT CHIPS */}
          <div className="relative z-10 px-3 py-2 bg-[#1b030a]/90 border-t border-rose-900/30 overflow-x-auto scrollbar-thin">
            <div className="flex items-center gap-1.5 whitespace-nowrap">
              <span className="text-[10px] text-rose-300 font-bold ml-1 shrink-0 flex items-center gap-1">
                <Sparkles size={11} className="text-amber-400" />
                <span>أسئلة شائعة:</span>
              </span>
              {QUICK_QUESTIONS.map((q, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSendMessage(q.query)}
                  disabled={isTyping}
                  className="px-2.5 py-1 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 active:scale-95 border border-rose-500/20 text-rose-200 text-[11px] font-bold transition-all cursor-pointer disabled:opacity-50 shrink-0"
                >
                  {q.label}
                </button>
              ))}
            </div>
          </div>

          {/* INPUT BAR */}
          <div className="relative z-10 p-3 sm:p-4 bg-[#23040e] border-t border-rose-500/25">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="flex items-center gap-2"
            >
              <input
                ref={inputRef}
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="اكتب استفسارك عن صيانة جهازك هنا (مثلاً: جهازي طاح بالمي أو الشاشة مكسورة)..."
                disabled={isTyping}
                className="flex-1 bg-[#150208] text-white placeholder-rose-300/40 text-xs sm:text-sm px-4 py-3 rounded-xl border border-rose-500/30 focus:border-rose-400 focus:outline-none focus:ring-1 focus:ring-rose-400 transition-all font-sans"
              />

              <button
                type="submit"
                disabled={!inputValue.trim() || isTyping}
                className="px-4 sm:px-5 py-3 bg-gradient-to-l from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs sm:text-sm font-black rounded-xl shadow-lg shadow-rose-950/50 flex items-center gap-1.5 transition-all cursor-pointer active:scale-95 shrink-0"
              >
                <span>إرسال</span>
                <Send size={15} className="rotate-180" />
              </button>
            </form>
          </div>

        </motion.div>
      </div>
    </AnimatePresence>
  );
};
