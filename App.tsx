
import React, { useState, useRef, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import StudyPlanner from './components/StudyPlanner';
import FlashcardSet from './components/FlashcardSet';
import ActionHub from './components/ActionHub';
import Documentation from './components/Documentation';
import { AppView, ChatMessage, MessageRole, FlowStep, UserInfo, AppVariables } from './types';
import { chatWithGemini, getAcademicRecommendation } from './services/geminiService';

const LogoSVG = ({ className = "w-10 h-10" }: { className?: string }) => (
  <svg viewBox="0 0 100 100" className={className} fill="currentColor">
    <text x="50" y="75" textAnchor="middle" fontSize="90" fontFamily="serif" fontWeight="bold">X</text>
    <text x="50" y="52" textAnchor="middle" fontSize="22" fontFamily="serif" fontStyle="italic" fontWeight="bold" fill="white" stroke="white" strokeWidth="1">TEN</text>
    <text x="50" y="52" textAnchor="middle" fontSize="22" fontFamily="serif" fontStyle="italic" fontWeight="bold" fill="black">TEN</text>
  </svg>
);

const generateGUID = () => 'xten_' + Math.random().toString(36).substr(2, 9);

const App: React.FC = () => {
  const [view, setView] = useState<AppView>('chat');
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const saved = localStorage.getItem('xten_messages');
    return saved ? JSON.parse(saved) : [];
  });
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [useSearch, setUseSearch] = useState(false);
  
  const [variables, setVariables] = useState<AppVariables>(() => ({
    system: {
      timestamp: new Date().toISOString(),
      threadGUID: localStorage.getItem('xten_thread_id') || generateGUID(),
      sheetUrl: localStorage.getItem('xten_sheet_url') || '',
    },
    global: {
      user_name: localStorage.getItem('xten_name') || '',
      user_email: localStorage.getItem('xten_email') || '',
      user_phone: localStorage.getItem('xten_phone') || '',
    },
    local: {
      problem_type: localStorage.getItem('xten_problem_diag') || 'General Support',
      current_study_hours: localStorage.getItem('xten_hours') || '0',
      integration_status: localStorage.getItem('xten_sheet_url') ? 'connected' : 'idle'
    },
    input: {
      last_user_query: '',
    }
  }));

  const [userInfo, setUserInfo] = useState<UserInfo>(() => {
    const count = parseInt(localStorage.getItem('xten_visit_count') || '0', 10);
    return { 
      name: variables.global.user_name, 
      email: variables.global.user_email,
      phone: variables.global.user_phone,
      visitCount: count, 
      threadGUID: variables.system.threadGUID 
    };
  });

  const [flowStep, setFlowStep] = useState<FlowStep>(() => {
    if (!localStorage.getItem('xten_name')) return 'collect_name';
    if (!localStorage.getItem('xten_email')) return 'collect_email';
    if (!localStorage.getItem('xten_phone')) return 'collect_phone';
    if (!localStorage.getItem('xten_hours')) return 'collect_study_hours';
    if (!localStorage.getItem('xten_problem_diag')) return 'ask_problem';
    return 'completed';
  });

  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const count = userInfo.visitCount + 1;
    localStorage.setItem('xten_visit_count', count.toString());
    localStorage.setItem('xten_thread_id', variables.system.threadGUID);
    setUserInfo(prev => ({ ...prev, visitCount: count }));

    if (messages.length === 0) {
      if (count === 1) {
        addBotMessage("Welcome to X-TEN Academic AI. It's your first time here! Let's build your student profile. What is your name?");
      } else {
        const name = localStorage.getItem('xten_name');
        addBotMessage(`Welcome back to X-TEN, ${name || 'Student'}. Ready to continue your academic mastery?`);
        if (!name) setFlowStep('collect_name');
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('xten_messages', JSON.stringify(messages));
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const addSystemLog = (text: string, isError: boolean = false) => {
    const log: ChatMessage = {
      id: 'log-' + Date.now() + Math.random(),
      role: MessageRole.SYSTEM,
      text: isError ? `⚠️ ${text}` : text,
      timestamp: Date.now(),
      isActionLog: true
    };
    setMessages(prev => [...prev, log]);
  };

  const triggerExternalSync = async (problemOverride?: string) => {
    const WEBHOOK_URL = "https://hook.us2.make.com/box4vv79t7eist4p7k1f77p8dgpi1asm";
    const currentSheet = localStorage.getItem('xten_sheet_url') || variables.system.sheetUrl;
    
    const payload = {
      student: {
        name: localStorage.getItem('xten_name') || variables.global.user_name,
        email: localStorage.getItem('xten_email') || variables.global.user_email,
        phone: localStorage.getItem('xten_phone') || variables.global.user_phone, 
        hours: localStorage.getItem('xten_hours') || variables.local.current_study_hours,
        challenge: problemOverride || localStorage.getItem('xten_problem_diag') || variables.local.problem_type
      },
      system: {
        timestamp: variables.system.timestamp,
        thread_id: variables.system.threadGUID,
        sheet_url: currentSheet
      }
    };

    if (currentSheet) {
        setVariables(v => ({ ...v, local: { ...v.local, integration_status: 'syncing' } }));
        try {
          const response = await fetch(WEBHOOK_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          });
          if (response.ok) {
            addSystemLog("ACTION: Cloud Archive updated.");
            setVariables(v => ({ ...v, local: { ...v.local, integration_status: 'connected' } }));
          }
        } catch (e) {
          setVariables(v => ({ ...v, local: { ...v.local, integration_status: 'error' } }));
        }
    }
  };

  const inviteAgent = () => {
    addSystemLog("ACTION: Notifying Academic Support Agent...");
    addBotMessage("I have pinged an academic mentor. They will join if you need further advanced help.");
  };

  const handleSendMessage = async () => {
    if (!inputText.trim()) return;
    const currentInput = inputText.trim();

    setVariables(v => ({ ...v, input: { ...v.input, last_user_query: currentInput } }));

    setMessages(prev => [...prev, { 
      id: Date.now().toString() + Math.random(), 
      role: MessageRole.USER, 
      text: currentInput, 
      timestamp: Date.now() 
    }]);
    setInputText('');

    const keywords = ['human', 'agent', 'help', 'mentor', 'support'];
    if (keywords.some(k => currentInput.toLowerCase().includes(k)) && flowStep === 'completed') {
      inviteAgent();
      return;
    }

    setIsTyping(true);

    try {
      switch (flowStep) {
        case 'collect_name':
          setVariables(v => ({ ...v, global: { ...v.global, user_name: currentInput } }));
          setUserInfo(prev => ({ ...prev, name: currentInput }));
          localStorage.setItem('xten_name', currentInput);
          setFlowStep('collect_email');
          addBotMessage(`Got it, ${currentInput}. What is your primary email address?`);
          break;
        case 'collect_email':
          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (!emailRegex.test(currentInput)) {
            addBotMessage("Please provide a valid email address (e.g., yourname@email.com).");
            setIsTyping(false);
            return;
          }
          setVariables(v => ({ ...v, global: { ...v.global, user_email: currentInput } }));
          localStorage.setItem('xten_email', currentInput);
          setFlowStep('collect_phone');
          addBotMessage("We respect your privacy. To link your profile securely, what is your mobile number? (Malaysian format starting with 0, e.g., 011-1111111).");
          break;
        case 'collect_phone':
          const digitsOnly = currentInput.replace(/\D/g, '');
          if (digitsOnly.length < 10 || digitsOnly.length > 11 || !digitsOnly.startsWith('0')) {
            addBotMessage("Invalid format. Please use 10-11 digits starting with 0.");
            setIsTyping(false);
            return;
          }
          setVariables(v => ({ ...v, global: { ...v.global, user_phone: currentInput } }));
          localStorage.setItem('xten_phone', currentInput);
          setFlowStep('collect_study_hours');
          addBotMessage("Profile linked. How many hours a week do you plan to study with X-TEN?");
          break;
        case 'collect_study_hours':
          const h = parseInt(currentInput, 10);
          if (isNaN(h) || h < 0) {
            addBotMessage("Please enter a valid number of hours.");
            setIsTyping(false);
            return;
          }
          setVariables(v => ({ ...v, local: { ...v.local, current_study_hours: h.toString() } }));
          localStorage.setItem('xten_hours', h.toString());
          setFlowStep('ask_problem');
          addBotMessage("Understood. What is the biggest academic challenge you are facing right now?");
          break;
        case 'ask_problem':
          localStorage.setItem('xten_problem_diag', currentInput);
          await triggerExternalSync(currentInput);
          const recommendation = await getAcademicRecommendation(userInfo.name, currentInput);
          setFlowStep('completed');
          addBotMessage(recommendation);
          break;
        case 'completed':
        case 'agent_handoff':
          const chatHistory = messages
            .filter(m => !m.isActionLog)
            .map(m => ({ role: m.role, text: m.text }));
          chatHistory.push({ role: MessageRole.USER, text: currentInput });
          const response = await chatWithGemini(chatHistory, userInfo.name, useSearch);
          addBotMessage(response.text);
          break;
      }
    } catch (error) {
      addBotMessage("X-TEN had a glitch. Please try again.");
    } finally {
      setIsTyping(false);
    }
  };

  const addBotMessage = (text: string) => {
    setMessages(prev => [...prev, {
      id: Date.now().toString() + Math.random(),
      role: MessageRole.MODEL,
      text,
      timestamp: Date.now(),
    }]);
  };

  const clearChat = () => { 
    if (window.confirm("Wipe academic session and start a new thread?")) { 
      localStorage.clear(); 
      window.location.reload(); 
    } 
  };

  const renderContent = () => {
    return (
      <div className="flex-1 overflow-y-auto custom-scrollbar">
        <div className="p-6">
          {(() => {
            switch (view) {
              case 'planner': return <StudyPlanner />;
              case 'flashcards': return <FlashcardSet />;
              case 'archive': return <ActionHub />;
              case 'docs': return <Documentation />;
              default: return (
                <div className="max-w-3xl mx-auto space-y-6 pb-20">
                  {messages.map((msg) => (
                    <div key={msg.id} className={`group flex ${msg.isActionLog ? 'justify-center' : msg.role === MessageRole.USER ? 'justify-end' : 'justify-start'}`}>
                      {msg.isActionLog ? (
                        <div className="text-[10px] font-bold px-4 py-1.5 bg-slate-50 border border-slate-100 rounded-xl text-slate-400 uppercase tracking-widest shadow-sm">
                          {msg.text}
                        </div>
                      ) : (
                        <div className={`relative flex items-end gap-2 max-w-[85%]`}>
                          {msg.role === MessageRole.MODEL && (
                             <div className="w-8 h-8 rounded-lg flex items-center justify-center text-black shrink-0 mb-1">
                               <LogoSVG className="w-full h-full" />
                             </div>
                          )}
                          <div className={`rounded-2xl p-4 shadow-sm border ${
                            msg.role === MessageRole.USER 
                              ? 'bg-black text-white border-slate-800 rounded-br-none' 
                              : 'bg-white border-slate-200 text-black rounded-bl-none'
                          }`}>
                            <div className="text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</div>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                  {isTyping && (
                    <div className="flex justify-start items-center gap-2">
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center text-black">
                         <LogoSVG className="w-full h-full" />
                      </div>
                      <div className="bg-white border border-slate-200 rounded-2xl px-4 py-3 shadow-sm flex gap-1.5 items-center">
                        <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"></div>
                        <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                        <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                      </div>
                    </div>
                  )}
                  <div ref={chatEndRef} />
                </div>
              );
            }
          })()}
        </div>
      </div>
    );
  };

  const viewLabels: Record<AppView, string> = {
    chat: 'X-TEN Academic AI',
    planner: 'Master Planner',
    flashcards: 'Card Lab',
    archive: 'Cloud Archive',
    docs: 'About our App'
  };

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      <Sidebar currentView={view} setView={setView} />
      
      <main className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 z-10 shadow-sm">
          <div className="flex items-center gap-4">
            <h2 className="text-sm font-bold text-black uppercase tracking-widest">
              {viewLabels[view]}
            </h2>
            <div className={`flex items-center gap-2 px-3 py-1 rounded-full border transition-all ${variables.local.integration_status === 'connected' ? 'bg-green-50 text-green-600 border-green-100' : 'bg-slate-50 text-slate-400 border-slate-100'}`}>
              <div className={`w-1.5 h-1.5 rounded-full ${variables.local.integration_status === 'connected' ? 'bg-green-500 animate-pulse' : 'bg-slate-300'}`}></div>
              <span className="text-[10px] font-black uppercase tracking-wider">
                {variables.local.integration_status === 'connected' ? 'Archive Online' : 'Local Archive'}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button onClick={clearChat} className="p-2 text-slate-400 hover:text-red-500 rounded-lg transition-all" title="Reset Session">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
            </button>
            <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 overflow-hidden shadow-inner flex items-center justify-center">
               <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${userInfo.name || 'guest'}`} alt="Avatar" className="w-full h-full object-cover" />
            </div>
          </div>
        </header>

        <div className="flex-1 flex flex-col min-h-0 relative">
          {renderContent()}
        </div>

        {view === 'chat' && (
          <div className="p-4 bg-white border-t border-slate-200">
            <div className="max-w-3xl mx-auto relative group">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                placeholder="Message X-TEN..."
                className="w-full pl-5 pr-14 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-1 focus:ring-black focus:bg-white outline-none text-black text-sm transition-all shadow-inner"
              />
              <button 
                onClick={handleSendMessage} 
                disabled={!inputText.trim() || isTyping}
                className="absolute right-2.5 top-2.5 p-3 bg-black text-white rounded-xl shadow-lg hover:bg-slate-800 disabled:opacity-50 active:scale-95 transition-all"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
