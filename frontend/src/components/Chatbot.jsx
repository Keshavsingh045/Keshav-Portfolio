import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, X, Send, Bot, User, Loader2 } from 'lucide-react';

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { text: "Hi! I'm Keshav's AI Assistant. Ask me anything about his skills, experience, or projects!", sender: 'bot' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMsg = input.trim();
    setMessages(prev => [...prev, { text: userMsg, sender: 'user' }]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMsg })
      });

      const data = await response.json();
      
      if (response.ok) {
        setMessages(prev => [...prev, { text: data.reply, sender: 'bot' }]);
      } else {
        setMessages(prev => [...prev, { text: "Sorry, I am having trouble connecting right now. Please try again later.", sender: 'bot' }]);
      }
    } catch {
      setMessages(prev => [...prev, { text: "Network error. Please try again.", sender: 'bot' }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-[100]">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="absolute bottom-20 right-0 w-[350px] h-[500px] max-w-[calc(100vw-3rem)] glass-panel border border-sky-400/35 shadow-[0_24px_60px_rgba(0,0,0,0.75)] rounded-2xl flex flex-col overflow-hidden bg-[#060b16]/95 backdrop-blur-2xl"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-sky-600 via-blue-600 to-indigo-600 p-4 flex justify-between items-center text-white shadow-md">
              <div className="flex items-center gap-2">
                <Bot size={22} />
                <div>
                  <h3 className="font-bold text-sm leading-tight">HireKeshav AI</h3>
                  <p className="text-[10px] text-sky-100">Ask about my skills & resume</p>
                </div>
              </div>
              <button onClick={() => setIsOpen(false)} className="text-white hover:bg-white/15 p-1 rounded-md transition-colors">
                <X size={20} />
              </button>
            </div>

            {/* Chat Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
              {messages.map((msg, idx) => (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  key={idx}
                  className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`flex gap-2 max-w-[85%] ${msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${msg.sender === 'user' ? 'bg-sky-500' : 'bg-[#0b1326] border border-sky-400/30'}`}>
                      {msg.sender === 'user' ? <User size={16} className="text-white"/> : <Bot size={16} className="text-sky-400"/>}
                    </div>
                    <div className={`p-3 rounded-2xl text-sm shadow-md whitespace-pre-line ${msg.sender === 'user' ? 'bg-sky-500 text-slate-950 font-medium rounded-tr-none' : 'bg-[#0b1326] text-slate-200 border border-sky-400/20 rounded-tl-none'}`}>
                      {msg.text}
                    </div>
                  </div>
                </motion.div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="flex gap-2 max-w-[85%]">
                    <div className="w-8 h-8 rounded-full bg-[#0b1326] border border-sky-400/30 flex items-center justify-center shrink-0">
                      <Bot size={16} className="text-sky-400"/>
                    </div>
                    <div className="p-3 rounded-2xl text-sm bg-[#0b1326] text-slate-400 border border-sky-400/20 rounded-tl-none flex items-center gap-2">
                      <Loader2 size={16} className="animate-spin text-sky-400" /> Thinking...
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <form onSubmit={handleSend} className="p-3 bg-[#050914] border-t border-sky-400/20 flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask something..."
                className="flex-1 bg-[#0b1326] border border-sky-400/25 rounded-xl px-4 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400 transition-colors"
                disabled={isLoading}
              />
              <button
                type="submit"
                disabled={isLoading || !input.trim()}
                className="bg-sky-500 hover:bg-sky-400 disabled:bg-slate-800 disabled:text-slate-600 text-slate-950 p-2 rounded-xl transition-colors flex items-center justify-center"
              >
                <Send size={18} />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FAB Button */}
      <motion.button
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.94 }}
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Open AI Portfolio Assistant"
        className="w-14 h-14 bg-gradient-to-tr from-sky-500 to-indigo-600 rounded-full flex items-center justify-center shadow-[0_12px_32px_rgba(56,189,248,0.38)] text-white relative z-50 border border-white/20"
      >
        {isOpen ? <X size={28} /> : <MessageSquare size={28} />}
        {!isOpen && (
          <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-ping"></span>
        )}
      </motion.button>
    </div>
  );
}
