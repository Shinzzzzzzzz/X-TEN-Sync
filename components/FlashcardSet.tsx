
import React, { useState, useEffect, useRef } from 'react';
import { generateFlashcards, summarizeAcademicNotes } from '../services/geminiService';
import { Flashcard } from '../types';

const FlashcardSet: React.FC = () => {
  const [inputMode, setInputMode] = useState<'topic' | 'notes'>('topic');
  const [topic, setTopic] = useState(() => localStorage.getItem('xten_flashcard_topic') || '');
  const [notes, setNotes] = useState(() => localStorage.getItem('xten_flashcard_notes') || '');
  const [summary, setSummary] = useState(() => localStorage.getItem('xten_flashcard_summary') || '');
  const [pendingFile, setPendingFile] = useState<{ name: string, data: string, mimeType: string } | null>(null);
  const [cards, setCards] = useState<Flashcard[]>(() => {
    const saved = localStorage.getItem('xten_flashcard_cards');
    return saved ? JSON.parse(saved) : [];
  });
  const [loading, setLoading] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(() => {
    const saved = localStorage.getItem('xten_flashcard_index');
    return saved ? parseInt(saved, 10) : 0;
  });
  const [showAnswer, setShowAnswer] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    localStorage.setItem('xten_flashcard_topic', topic);
    localStorage.setItem('xten_flashcard_notes', notes);
    localStorage.setItem('xten_flashcard_summary', summary);
    localStorage.setItem('xten_flashcard_cards', JSON.stringify(cards));
    localStorage.setItem('xten_flashcard_index', currentIndex.toString());
  }, [topic, notes, summary, cards, currentIndex]);

  const handleGenerate = async () => {
    const input = inputMode === 'topic' ? topic : (pendingFile || notes);
    if (!input) return;

    setLoading(true);
    try {
      if (inputMode === 'notes') {
        const textSummary = await summarizeAcademicNotes(input);
        setSummary(textSummary);
      } else {
        setSummary('');
      }

      const generated = await generateFlashcards(input);
      setCards(generated);
      setCurrentIndex(0);
      setShowAnswer(false);
      setPendingFile(null); // Clear file after processing
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    if (file.type === 'application/pdf') {
      reader.onload = (event) => {
        const base64 = (event.target?.result as string).split(',')[1];
        setPendingFile({ name: file.name, data: base64, mimeType: file.type });
        setInputMode('notes');
        setNotes(''); 
      };
      reader.readAsDataURL(file);
    } else {
      reader.onload = (event) => {
        const text = event.target?.result as string;
        setNotes(text);
        setPendingFile(null);
        setInputMode('notes');
      };
      reader.readAsText(file);
    }
  };

  const handleExportPrint = () => {
    if (!cards.length) return;
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert("Please allow popups to export your cards.");
      return;
    }

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>X-TEN University Flashcards</title>
        <style>
          body { font-family: sans-serif; padding: 40px; color: #1a1a1a; line-height: 1.5; }
          .header { border-bottom: 2px solid #000; margin-bottom: 30px; text-align: center; padding-bottom: 20px; }
          .summary-box { background: #f8fafc; border: 1px solid #e2e8f0; padding: 25px; border-radius: 12px; margin-bottom: 30px; font-size: 14px; white-space: pre-wrap; }
          .card-row { border: 1px solid #eee; margin-bottom: 15px; padding: 20px; page-break-inside: avoid; border-radius: 8px; }
          .q { font-weight: bold; color: #4f46e5; margin-bottom: 10px; display: block; }
          .a { color: #333; }
          .label { font-size: 10px; color: #999; text-transform: uppercase; margin-right: 10px; }
          strong { color: #000; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>Academic Card Lab Export</h1>
          <p>${inputMode === 'topic' ? `Topic: ${topic}` : 'Based on Academic Content'}</p>
        </div>
        ${summary ? `<div class="summary-box"><strong>Human Understanding Summary:</strong><br/><br/>${summary}</div>` : ''}
        ${cards.map((c, i) => `
          <div class="card-row">
            <span class="q"><span class="label">Q${i+1}:</span> ${c.question}</span>
            <span class="a"><span class="label">A:</span> ${c.answer}</span>
          </div>
        `).join('')}
        <script>window.onload = () => { window.print(); };</script>
      </body>
      </html>
    `;
    printWindow.document.write(html);
    printWindow.document.close();
  };

  const deleteCurrentCard = () => {
    if (cards.length === 0) return;
    const newCards = cards.filter((_, i) => i !== currentIndex);
    setCards(newCards);
    setShowAnswer(false);
    if (currentIndex >= newCards.length && newCards.length > 0) {
      setCurrentIndex(newCards.length - 1);
    } else if (newCards.length === 0) {
      setCurrentIndex(0);
    }
  };

  const clearCards = () => {
    if (window.confirm("Wipe this university card set and summary?")) {
      setCards([]);
      setSummary('');
      setCurrentIndex(0);
      setPendingFile(null);
      localStorage.removeItem('xten_flashcard_cards');
      localStorage.removeItem('xten_flashcard_summary');
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 pb-32">
      <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-xl font-black text-black uppercase tracking-tight">University Card Lab</h2>
            <p className="text-sm text-slate-500">Synthesize material into human-understandable insights.</p>
          </div>
          <div className="flex gap-4">
            {cards.length > 0 && (
              <button onClick={handleExportPrint} className="text-[10px] font-black text-indigo-600 hover:text-indigo-800 transition-all uppercase tracking-widest border-b border-indigo-200 pb-0.5">
                Export PDF
              </button>
            )}
            {cards.length > 0 && (
              <button onClick={clearCards} className="text-[10px] font-black text-red-500 hover:text-red-700 transition-colors uppercase tracking-widest border-b border-red-200 pb-0.5">
                Wipe Set
              </button>
            )}
          </div>
        </div>

        <div className="flex gap-1 bg-slate-100 p-1 rounded-xl mb-6">
          <button 
            onClick={() => setInputMode('topic')}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${inputMode === 'topic' ? 'bg-white text-black shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
          >
            By Topic
          </button>
          <button 
            onClick={() => setInputMode('notes')}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${inputMode === 'notes' ? 'bg-white text-black shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
          >
            Process PDF/Notes
          </button>
        </div>

        {inputMode === 'topic' ? (
          <div className="flex gap-2">
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleGenerate()}
              placeholder="e.g., Linear Classifiers or Game Theory"
              className="flex-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-black text-sm"
            />
          </div>
        ) : (
          <div className="space-y-4">
            {pendingFile ? (
              <div className="w-full p-10 bg-indigo-50 border-2 border-dashed border-indigo-200 rounded-xl flex flex-col items-center justify-center text-center animate-fade-in">
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm mb-4">
                  <svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                </div>
                <p className="text-xs font-black text-indigo-900 uppercase tracking-widest">{pendingFile.name}</p>
                <p className="text-[10px] text-indigo-400 mt-1 uppercase">Document Staged</p>
                <button 
                  onClick={() => setPendingFile(null)}
                  className="mt-4 text-[10px] font-bold text-red-500 hover:text-red-700 transition-colors underline"
                >
                  REMOVE FILE
                </button>
              </div>
            ) : (
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Paste lecture notes or upload a PDF for simplification..."
                className="w-full h-40 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-black text-sm resize-none"
              />
            )}
            <div className="flex justify-between items-center">
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="text-[10px] font-bold text-slate-500 flex items-center gap-2 hover:text-black transition-colors"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
                UPLOAD PDF/TXT
              </button>
              <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept=".txt,.pdf" 
                onChange={handleFileUpload}
              />
            </div>
          </div>
        )}

        <button
          onClick={handleGenerate}
          disabled={loading || (inputMode === 'topic' ? !topic : (!notes && !pendingFile))}
          className="w-full mt-6 py-4 bg-black text-white rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-slate-800 disabled:opacity-50 transition-all shadow-lg"
        >
          {loading ? 'Synthesizing...' : 'Summarize & Create Assets'}
        </button>
      </div>

      {summary && !loading && (
        <div className="bg-indigo-50 border border-indigo-100 p-8 rounded-[2.5rem] animate-fade-in shadow-sm">
          <div className="flex items-center gap-2 mb-6">
             <div className="w-3 h-3 rounded-full bg-indigo-500 animate-pulse"></div>
             <span className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.3em]">Human-Readable Insight</span>
          </div>
          <div className="text-indigo-900 text-sm leading-relaxed whitespace-pre-wrap font-medium prose prose-sm prose-indigo max-w-none">
            {summary}
          </div>
        </div>
      )}

      {cards.length > 0 && !loading && (
        <div className="space-y-8">
          <div className="flex justify-end mb-[-3.5rem] relative z-20 pr-4">
             <button 
                onClick={deleteCurrentCard}
                className="bg-white/90 backdrop-blur-sm p-3 rounded-full text-slate-300 hover:text-red-500 border border-slate-100 shadow-sm transition-colors"
                title="Delete Asset"
             >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
             </button>
          </div>
          
          <div 
            onClick={() => setShowAnswer(!showAnswer)}
            className="group h-80 perspective-1000 cursor-pointer relative z-10"
          >
            <div className={`relative w-full h-full transition-all duration-500 transform-style-3d ${showAnswer ? 'rotate-y-180' : ''}`}>
              <div className={`absolute inset-0 backface-hidden bg-white border border-slate-200 rounded-[2.5rem] p-10 flex flex-col items-center justify-center text-center shadow-sm group-hover:border-slate-300 transition-colors ${showAnswer ? 'hidden' : 'flex'}`}>
                <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest mb-6">Mastery Query</span>
                <p className="text-xl font-bold text-black leading-snug">{cards[currentIndex]?.question}</p>
                <p className="absolute bottom-10 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Tap to flip</p>
              </div>
              <div className={`absolute inset-0 backface-hidden bg-black text-white rounded-[2.5rem] p-10 flex flex-col items-center justify-center text-center shadow-xl transition-all ${!showAnswer ? 'hidden' : 'flex'}`}>
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-6">Expert Insight</span>
                <p className="text-lg font-medium leading-relaxed">{cards[currentIndex]?.answer}</p>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between px-6">
            <button 
              disabled={currentIndex === 0}
              onClick={(e) => { e.stopPropagation(); setCurrentIndex(i => i - 1); setShowAnswer(false); }}
              className="p-3 bg-white border border-slate-200 rounded-full text-slate-400 hover:text-black disabled:opacity-30 transition-all shadow-sm"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" /></svg>
            </button>
            <div className="text-center">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Asset {currentIndex + 1} of {cards.length}</span>
            </div>
            <button 
              disabled={currentIndex === cards.length - 1}
              onClick={(e) => { e.stopPropagation(); setCurrentIndex(i => i + 1); setShowAnswer(false); }}
              className="p-3 bg-white border border-slate-200 rounded-full text-slate-400 hover:text-black disabled:opacity-30 transition-all shadow-sm"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" /></svg>
            </button>
          </div>
        </div>
      )}

      {loading && (
        <div className="text-center py-20 animate-pulse">
          <div className="inline-block w-12 h-12 border-2 border-slate-200 border-t-black rounded-full animate-spin"></div>
          <p className="mt-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Optimizing Human Understanding...</p>
        </div>
      )}
    </div>
  );
};

export default FlashcardSet;
