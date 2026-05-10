import { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Bot, User, Sparkles, MapPin, DollarSign, Calendar, Plane, RotateCcw, AlertCircle } from 'lucide-react';
import { askGemini } from '../../lib/gemini';

const QUICK_ACTIONS = [
  { icon: <MapPin className="w-3 h-3" />, label: 'Suggest destinations', prompt: 'Suggest some unique travel destinations for me.' },
  { icon: <DollarSign className="w-3 h-3" />, label: 'Budget tips', prompt: 'Give me tips to plan a trip on a tight budget.' },
  { icon: <Calendar className="w-3 h-3" />, label: 'Plan an itinerary', prompt: 'Help me plan a 7-day itinerary for a European trip.' },
  { icon: <Plane className="w-3 h-3" />, label: 'Packing checklist', prompt: 'What should I pack for a 2-week beach vacation?' },
];

const INITIAL_MESSAGE = {
  role: 'bot',
  text: '👋 Hi! I\'m **Traveloop AI**, powered by Gemini.\n\nAsk me anything about trip planning, destinations, budgets, or packing — I\'m here to help!',
};

// PREDEFINED FALLBACK ANSWERS
const FALLBACK_ANSWERS = [
  {
    keywords: ['destination', 'suggest', 'where', 'place', 'travel'],
    response: "Looking for unique destinations? Here are some top picks for 2024:\n\n1. **Kyoto, Japan** - Perfect for culture and serene temples.\n2. **Reykjavik, Iceland** - Incredible for nature lovers and northern lights.\n3. **Amalfi Coast, Italy** - Stunning views and world-class dining.\n4. **Bali, Indonesia** - Great for a mix of adventure and relaxation.\n\nWhich of these styles interests you most?"
  },
  {
    keywords: ['budget', 'cheap', 'money', 'cost', 'expensive'],
    response: "Planning on a budget? Here are my top 3 tips:\n\n1. **Travel Off-Peak**: Visit popular spots during the 'shoulder season' to save up to 40% on hotels.\n2. **Eat Local**: Skip the tourist traps and find where the locals eat for better food at half the price.\n3. **Use Public Transport**: Most European and Asian cities have amazing metro systems that are much cheaper than taxis.\n\nWould you like a budget breakdown for a specific country?"
  },
  {
    keywords: ['pack', 'checklist', 'clothes', 'luggage', 'carry on'],
    response: "For a 2-week trip, I recommend the **Rule of 5-4-3-2-1**:\n- 5 sets of socks and underwear\n- 4 tops (mix of tees and shirts)\n- 3 bottoms (jeans, shorts, skirt)\n- 2 pairs of shoes (one comfortable for walking)\n- 1 hat or accessory\n\nDon't forget your universal power adapter!"
  },
  {
    keywords: ['itinerary', 'plan', 'day', '7 day', 'schedule'],
    response: "For a great 7-day trip, I suggest the 'Triangle Route':\n- **Days 1-2**: Arrival and exploring the capital city.\n- **Days 3-5**: Heading to the mountains or countryside for nature.\n- **Days 6-7**: Relaxing by the coast or a cultural hub before flying home.\n\nWhich region should we plan this for?"
  },
  {
    keywords: ['bali', 'indonesia', 'ubud', 'seminyak'],
    response: "Bali is incredible! 🌴 If you're going, don't miss **Ubud** for the rice terraces and **Uluwatu** for the beach clubs and sunsets. Make sure to try 'Nasi Campur' at a local Warung!"
  }
];

function getPredefinedAnswer(query) {
  const q = query.toLowerCase();
  const match = FALLBACK_ANSWERS.find(f => f.keywords.some(k => q.includes(k)));
  
  if (match) return match.response;
  
  return "I'm having a little trouble connecting to my brain right now, but I'm still here to help! \n\nI can give you advice on **destinations, packing, budget tips, or itineraries**. What would you like to talk about?";
}

function TypingIndicator() {
  return (
    <div className="flex items-end gap-2 mb-4">
      <div className="w-7 h-7 rounded-full bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center flex-shrink-0">
        <Bot className="w-3.5 h-3.5 text-white" />
      </div>
      <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl rounded-bl-sm px-4 py-3 shadow-sm">
        <div className="flex gap-1 items-center h-4">
          <span className="w-2 h-2 bg-slate-400 dark:bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
          <span className="w-2 h-2 bg-slate-400 dark:bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
          <span className="w-2 h-2 bg-slate-400 dark:bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
        </div>
      </div>
    </div>
  );
}

function Message({ msg }) {
  const isBot = msg.role === 'bot';
  const isError = msg.role === 'error';
  return (
    <div className={`flex items-end gap-2 mb-4 ${isBot || isError ? '' : 'flex-row-reverse'}`}>
      {(isBot || isError) ? (
        <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 shadow-md ${isError ? 'bg-red-500' : 'bg-gradient-to-br from-primary-500 to-purple-600'}`}>
          {isError ? <AlertCircle className="w-3.5 h-3.5 text-white" /> : <Bot className="w-3.5 h-3.5 text-white" />}
        </div>
      ) : (
        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-slate-400 to-slate-600 flex items-center justify-center flex-shrink-0 shadow-md">
          <User className="w-3.5 h-3.5 text-white" />
        </div>
      )}
      <div
        className={`max-w-[78%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed shadow-sm whitespace-pre-wrap ${
          isBot
            ? 'bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-bl-sm'
            : isError
            ? 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 rounded-bl-sm'
            : 'bg-gradient-to-br from-primary-500 to-primary-600 text-white rounded-br-sm'
        }`}
      >
        {msg.text}
      </div>
    </div>
  );
}

export default function TraveloopChatbot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [unread, setUnread] = useState(1);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (open) {
      setUnread(0);
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [open]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing]);

  const sendMessage = async (text) => {
    const msg = (text || input).trim();
    if (!msg || typing) return;
    setInput('');

    const userMsg = { role: 'user', text: msg };
    setMessages((prev) => [...prev, userMsg]);
    setTyping(true);

    try {
      const history = messages.filter((m) => m.role !== 'error');
      const response = await askGemini(msg, history);
      setMessages((prev) => [...prev, { role: 'bot', text: response }]);
    } catch (err) {
      console.error('Gemini error:', err);
      // FAILED TO CONNECT -> PROVIDE PREDEFINED ANSWER
      const fallback = getPredefinedAnswer(msg);
      setMessages((prev) => [...prev, { role: 'bot', text: fallback }]);
    } finally {
      setTyping(false);
      if (!open) setUnread((u) => u + 1);
    }
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const resetChat = () => {
    setMessages([INITIAL_MESSAGE]);
    setInput('');
  };

  return (
    <>
      <div
        className={`fixed bottom-24 right-6 z-[9999] w-[360px] max-h-[580px] flex flex-col rounded-2xl shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-700 transition-all duration-300 origin-bottom-right ${
          open ? 'scale-100 opacity-100 pointer-events-auto' : 'scale-90 opacity-0 pointer-events-none'
        }`}
      >
        <div className="flex items-center gap-3 px-4 py-3 bg-gradient-to-r from-primary-600 to-purple-600 text-white flex-shrink-0">
          <div className="relative">
            <div className="w-9 h-9 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-400 rounded-full border-2 border-white" />
          </div>
          <div className="flex-1">
            <p className="font-bold text-sm leading-none">Traveloop AI</p>
            <p className="text-[11px] text-white/70 mt-0.5">Powered by Gemini • Always online</p>
          </div>
          <button onClick={resetChat} className="p-1.5 rounded-lg hover:bg-white/10 transition-colors" title="Reset chat">
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button onClick={() => setOpen(false)} className="p-1.5 rounded-lg hover:bg-white/10 transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div
          className="flex-1 overflow-y-auto p-4 bg-slate-50 dark:bg-slate-900"
          style={{ minHeight: 0, maxHeight: '360px' }}
        >
          {messages.map((msg, i) => (
            <Message key={i} msg={msg} />
          ))}
          {typing && <TypingIndicator />}
          <div ref={bottomRef} />
        </div>

        {messages.length <= 2 && !typing && (
          <div className="px-4 pb-2 bg-slate-50 dark:bg-slate-900 flex-shrink-0">
            <p className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2">Quick actions</p>
            <div className="grid grid-cols-2 gap-1.5">
              {QUICK_ACTIONS.map((action) => (
                <button
                  key={action.label}
                  onClick={() => sendMessage(action.prompt)}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-[11px] font-medium text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-primary-400 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-all text-left"
                >
                  <span className="text-primary-500">{action.icon}</span>
                  {action.label}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex items-end gap-2 px-3 py-3 bg-white dark:bg-slate-800 border-t border-slate-100 dark:border-slate-700 flex-shrink-0">
          <textarea
            ref={inputRef}
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKey}
            placeholder="Ask anything about travel..."
            disabled={typing}
            className="flex-1 resize-none text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2.5 text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-400 transition-all leading-snug disabled:opacity-60"
            style={{ maxHeight: '100px', overflowY: 'auto' }}
          />
          <button
            onClick={() => sendMessage()}
            disabled={!input.trim() || typing}
            className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center text-white hover:brightness-110 active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed flex-shrink-0 shadow-md"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>

      <button
        onClick={() => setOpen((o) => !o)}
        className={`fixed bottom-6 right-6 z-[9999] w-14 h-14 rounded-full shadow-2xl flex items-center justify-center transition-all duration-300 active:scale-95 ${
          open ? 'bg-slate-700 dark:bg-slate-600' : 'bg-gradient-to-br from-primary-500 to-purple-600 hover:scale-110'
        }`}
        aria-label="Open travel assistant"
      >
        {open ? (
          <X className="w-6 h-6 text-white" />
        ) : (
          <>
            <MessageCircle className="w-6 h-6 text-white" />
            {unread > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-white animate-pulse">
                {unread}
              </span>
            )}
          </>
        )}
      </button>
    </>
  );
}
