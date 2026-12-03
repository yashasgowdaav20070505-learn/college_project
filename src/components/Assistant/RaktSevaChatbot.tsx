import React, { useState, useRef, useEffect } from 'react';
import { api } from '../../services/api';
import { 
  Send, 
  X, 
  Bot, 
  User, 
  Loader2, 
  ExternalLink,
  Compass,
  Building2,
  Heart,
  MapPin,
  Sparkles,
  RotateCcw
} from 'lucide-react';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  sources?: { title: string; uri: string }[];
}

interface RaktSevaChatbotProps {
  category?: 'citizen' | 'organization';
  citizenMode?: 'donor' | 'requester';
  userLocation?: string;
  userName?: string;
  hasMobileBottomNav?: boolean;
}

export const RaktSevaChatbot: React.FC<RaktSevaChatbotProps> = ({
  category = 'citizen',
  citizenMode = 'donor',
  userLocation = 'Mumbai, Maharashtra',
  userName,
  hasMobileBottomNav = true
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const getInitialGreeting = (cat: 'citizen' | 'organization', mode: 'donor' | 'requester', loc: string, name?: string) => {
    if (cat === 'organization') {
      return `Namaste${name ? ` ${name}` : ''}! I am your **RaktSeva Camp Operations & Compliance Advisor (Category 2)** for **${loc}**.\n\nI can help your organization with:\n• **Camp Food & Refreshment Orders** (NBTC donor nutrition kits & quantities)\n• **Camp Setup & Staffing Ratios** (Doctors, couches & power backup)\n• **Cold-Chain & Partner Blood Banks** near **${loc}**`;
    }
    return `Namaste${name ? ` ${name}` : ''}! I am **RaktSeva Mitra (Category 1 Citizen Assistant)** for **${loc}**.\n\nI can help you as a **${mode === 'donor' ? 'Voluntary Blood Donor' : 'Blood Requester'}** with:\n• **Pre & Post-Donation Food & Diet** (Iron-rich meals & hemoglobin boosters)\n• **Eligibility & Cooling-Off Rules** (90/120-day intervals & tattoo deferrals)\n• **Nearby Hospitals & Blood Banks** in **${loc}**`;
  };

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      content: getInitialGreeting(category, citizenMode, userLocation, userName)
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Reset greeting when category or location changes
  useEffect(() => {
    setMessages([
      {
        role: 'assistant',
        content: getInitialGreeting(category, citizenMode, userLocation, userName)
      }
    ]);
  }, [category, citizenMode, userLocation, userName]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend ?? inputText).trim();
    if (!text || isLoading) return;

    const newMessages: ChatMessage[] = [
      ...messages,
      { role: 'user', content: text }
    ];

    setMessages(newMessages);
    setInputText('');
    setIsLoading(true);

    try {
      const res = await api.chatWithGemini(
        newMessages.map(m => ({ role: m.role, content: m.content })),
        {
          category,
          citizenMode,
          userLocation,
          userName
        }
      );

      setMessages([
        ...newMessages,
        {
          role: 'assistant',
          content: res.reply,
          sources: res.sources
        }
      ]);
    } catch (err) {
      console.error(err);
      setMessages([
        ...newMessages,
        {
          role: 'assistant',
          content: category === 'organization'
            ? `For camp hosts in ${userLocation}: Ensure 115% refreshment buffer (200ml fruit juice, glucose biscuits, dates, and 500ml water per donor) and tie up with a licensed partner blood bank at least 7 days prior.`
            : `For donors in ${userLocation}: Eat a wholesome low-fat iron-rich meal (spinach, beetroot, dates, poha/idli) and drink 500ml water 2 hours before donating. Cooling-off period is 90 days for males and 120 days for females.`
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const citizenPrompts = [
    'What food & diet should I eat before and after donating?',
    'Which iron-rich foods boost hemoglobin quickly?',
    `Find nearby hospitals & blood banks in ${userLocation}`,
    'What is the cooling-off period & tattoo waiting rule?'
  ];

  const orgPrompts = [
    'What food order & refreshments are needed for camp donors?',
    'NBTC checklist & staffing ratio for a 200-donor camp',
    'Cold-chain storage temperature rules for blood bags',
    `Find partner blood banks & hospitals near ${userLocation}`
  ];

  const activePrompts = category === 'organization' ? orgPrompts : citizenPrompts;

  return (
    <>
      {/* Floating Trigger Button */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className={`fixed ${
            hasMobileBottomNav ? 'bottom-20 md:bottom-6' : 'bottom-5 md:bottom-6'
          } right-4 sm:right-6 z-40 ${
            category === 'organization'
              ? 'bg-slate-900 hover:bg-slate-800'
              : 'bg-rose-600 hover:bg-rose-700'
          } text-white rounded-full p-3.5 sm:p-4 shadow-xl flex items-center gap-2.5 transition-transform hover:scale-105 border border-white/20`}
          aria-label="Open RaktSeva AI Assistant"
        >
          <div className="relative">
            <Bot className="w-6 h-6" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-400 rounded-full ring-2 ring-white" />
          </div>
          <div className="text-left hidden sm:block pr-1">
            <span className="text-xs font-extrabold block leading-none">
              {category === 'organization' ? 'Camp Host AI Advisor' : 'Ask RaktSeva Mitra'}
            </span>
            <span className="text-[10px] opacity-80 block mt-0.5">
              {category === 'organization' ? 'Category 2 · Operations & Food' : 'Category 1 · Diet & Clinical'}
            </span>
          </div>
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-3 right-3 left-3 sm:left-auto sm:bottom-6 sm:right-6 z-50 sm:w-[430px] h-[calc(100dvh-2rem)] sm:h-[600px] max-h-[88dvh] bg-white rounded-3xl shadow-2xl border border-rose-100 flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-4">
          {/* Header */}
          <div className={`${
            category === 'organization'
              ? 'bg-gradient-to-r from-slate-950 via-slate-900 to-rose-950'
              : 'bg-gradient-to-r from-rose-700 to-rose-600'
          } text-white p-4 flex items-center justify-between shrink-0`}>
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-white/15 backdrop-blur-md border border-white/20 flex items-center justify-center text-white">
                {category === 'organization' ? <Building2 className="w-5 h-5 text-rose-300" /> : <Heart className="w-5 h-5 fill-white" />}
              </div>
              <div>
                <h3 className="text-xs sm:text-sm font-black flex items-center gap-1.5">
                  <span>{category === 'organization' ? 'Camp Operations Advisor' : 'RaktSeva Mitra'}</span>
                  <span className="text-[9px] font-extrabold uppercase bg-white/20 text-white px-2 py-0.5 rounded-full">
                    {category === 'organization' ? 'Category 2: Host' : 'Category 1: Citizen'}
                  </span>
                </h3>
                <div className="text-[10px] text-rose-100 flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3 h-3 shrink-0" />
                  <span className="truncate max-w-[210px]">{userLocation}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setMessages([{ role: 'assistant', content: getInitialGreeting(category, citizenMode, userLocation, userName) }])}
                title="Reset Conversation"
                className="text-white/75 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="text-white/75 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Messages Thread */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 text-xs bg-slate-50">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex gap-2.5 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.role === 'assistant' && (
                  <div className={`w-6 h-6 rounded-full ${
                    category === 'organization' ? 'bg-slate-900' : 'bg-rose-600'
                  } text-white flex items-center justify-center shrink-0 mt-1`}>
                    <Bot className="w-3.5 h-3.5" />
                  </div>
                )}

                <div
                  className={`p-3.5 rounded-2xl max-w-[85%] leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-rose-600 text-white rounded-br-none shadow-xs font-medium'
                      : 'bg-white border border-slate-200 text-slate-800 rounded-bl-none shadow-xs whitespace-pre-line'
                  }`}
                >
                  {msg.content}

                  {/* Grounded Web Sources */}
                  {msg.sources && msg.sources.length > 0 && (
                    <div className="mt-2.5 pt-2 border-t border-slate-100 space-y-1">
                      <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                        <Compass className="w-3 h-3 text-rose-600" />
                        <span>Verified Google Sources:</span>
                      </div>
                      {msg.sources.map((src, sIdx) => (
                        <a
                          key={sIdx}
                          href={src.uri}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[11px] text-rose-700 hover:underline flex items-center gap-1 font-medium"
                        >
                          <ExternalLink className="w-3 h-3 shrink-0" />
                          <span className="truncate">{src.title}</span>
                        </a>
                      ))}
                    </div>
                  )}
                </div>

                {msg.role === 'user' && (
                  <div className="w-6 h-6 rounded-full bg-slate-800 text-white flex items-center justify-center shrink-0 mt-1">
                    <User className="w-3.5 h-3.5" />
                  </div>
                )}
              </div>
            ))}

            {isLoading && (
              <div className="flex gap-2.5 justify-start items-center text-slate-500 text-xs">
                <div className={`w-6 h-6 rounded-full ${
                  category === 'organization' ? 'bg-slate-900' : 'bg-rose-600'
                } text-white flex items-center justify-center shrink-0`}>
                  <Bot className="w-3.5 h-3.5" />
                </div>
                <div className="bg-white border border-slate-200 p-3 rounded-2xl rounded-bl-none shadow-xs flex items-center gap-2">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-rose-600" />
                  <span>
                    {category === 'organization'
                      ? 'Analyzing camp operations & NBTC guidelines...'
                      : 'Checking clinical & nutrition guidelines...'}
                  </span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Suggested Quick Prompts Always Accessible */}
          <div className="p-2.5 bg-white border-t border-slate-100 flex flex-wrap gap-1.5 shrink-0">
            <span className="w-full text-[10px] font-extrabold text-slate-400 uppercase tracking-wider px-1 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-rose-600" />
              <span>{category === 'organization' ? 'Camp Host Quick Questions:' : 'Citizen Quick Questions:'}</span>
            </span>
            {activePrompts.map((p, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSendMessage(p)}
                disabled={isLoading}
                className="text-[11px] bg-slate-100 hover:bg-rose-50 hover:text-rose-700 text-slate-700 px-2.5 py-1 rounded-xl border border-slate-200 transition-colors font-medium text-left"
              >
                {p}
              </button>
            ))}
          </div>

          {/* Input Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="p-3 bg-white border-t border-slate-200 flex items-center gap-2 shrink-0"
          >
            <input
              type="text"
              placeholder={
                category === 'organization'
                  ? 'Ask about camp food orders, checklists, staffing, or blood banks...'
                  : 'Ask about donor food/diet, eligibility, cooldown, or hospitals...'
              }
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              className="flex-1 bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500 font-medium"
            />
            <button
              type="submit"
              disabled={isLoading || !inputText.trim()}
              className="bg-rose-600 hover:bg-rose-700 disabled:opacity-40 text-white p-2.5 rounded-xl transition-colors shadow-xs"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
};
