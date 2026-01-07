
import React from 'react';

const Documentation: React.FC = () => {
  return (
    <div className="max-w-5xl mx-auto animate-fade-in pb-32 pt-10 px-6">
      {/* Report Header */}
      <div className="mb-16 border-b-4 border-black pb-8">
        <h1 className="text-5xl font-black text-black mb-4 uppercase tracking-tighter">About our App: X-TEN Report</h1>
        <p className="text-slate-500 font-bold text-xl uppercase tracking-widest">A High-Performance Student Success System</p>
        <div className="mt-4 flex gap-4 text-xs font-bold text-slate-400">
          <span>MISSION OVERVIEW</span>
          <span>•</span>
          <span>ACADEMIC YEAR 2024/2025</span>
        </div>
      </div>

      <div className="space-y-20">
        
        {/* 1. Introduction & Justification */}
        <section id="justification">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-12 h-12 bg-black text-white rounded-2xl flex items-center justify-center text-xl font-black">01</div>
            <h2 className="text-3xl font-black uppercase tracking-tight">App Justification</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            <div className="space-y-6 text-slate-700 leading-relaxed text-lg">
              <p>
                X-TEN was conceived to address the unique academic pressures faced by university students. 
                Modern higher education demands <strong>advanced information synthesis</strong> and <strong>meticulous time management</strong>. 
              </p>
              <p>
                The primary problem solved: <strong>“Students struggle with managing assignments, understanding topics, and preparing for exams.”</strong> 
                By providing a digital academic companion, X-TEN bridges the gap between static lecture notes and active mastery.
              </p>
            </div>
            <div className="bg-slate-100 p-8 rounded-[2rem] border border-slate-200">
              <h4 className="font-black text-black uppercase text-xs mb-4 tracking-widest">Academic Bottlenecks</h4>
              <ul className="space-y-4">
                <li className="flex gap-3">
                  <span className="text-black font-black">70%</span>
                  <span className="text-sm text-slate-600">Students reporting stress from deadlines.</span>
                </li>
                <li className="flex gap-3">
                  <span className="text-black font-black">SYNC</span>
                  <span className="text-sm text-slate-600">Permanent cloud archiving for study sessions.</span>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* 2. Chat Flow Logic */}
        <section id="chat-flow">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-12 h-12 bg-black text-white rounded-2xl flex items-center justify-center text-xl font-black">02</div>
            <h2 className="text-3xl font-black uppercase tracking-tight">System Flow Logic</h2>
          </div>
          <div className="bg-white border border-slate-200 rounded-[2.5rem] p-10 shadow-sm overflow-hidden relative">
            <div className="space-y-10 relative z-10">
              <div className="flex flex-col md:flex-row gap-6 items-start">
                <div className="w-full md:w-1/4">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Stage 1</span>
                  <h3 className="font-black text-black uppercase mt-1">Onboarding</h3>
                </div>
                <div className="flex-1 text-slate-600 text-sm">
                  Detects first/second visits. Collects core variables (Name, Email, Phone, Hours) with strict validation and privacy respect.
                </div>
              </div>
              <div className="flex flex-col md:flex-row gap-6 items-start border-t border-slate-100 pt-8">
                <div className="w-full md:w-1/4">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Stage 2</span>
                  <h3 className="font-black text-black uppercase mt-1">Diagnosis</h3>
                </div>
                <div className="flex-1 text-slate-600 text-sm">
                  Identifies core roadblocks. Seeds Gemini with context to generate triage plans.
                </div>
              </div>
              <div className="flex flex-col md:flex-row gap-6 items-start border-t border-slate-100 pt-8">
                <div className="w-full md:w-1/4">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Stage 3</span>
                  <h3 className="font-black text-black uppercase mt-1">Note Processing</h3>
                </div>
                <div className="flex-1 text-slate-600 text-sm">
                  The <strong>Card Lab</strong> now supports <strong>Multilingual Note Processing</strong> and <strong>Multi-modal PDF Uploads</strong>, generating summaries in the source language (e.g., Malay) to help students understand complex data before active recall training.
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Variable Explanation */}
        <section id="variables">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-12 h-12 bg-black text-white rounded-2xl flex items-center justify-center text-xl font-black">03</div>
            <h2 className="text-3xl font-black uppercase tracking-tight">Variable Framework</h2>
          </div>
          <div className="overflow-hidden border border-slate-200 rounded-[2rem] bg-white">
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Key</th>
                  <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Type</th>
                  <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Utility</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                <tr>
                  <td className="px-8 py-5 font-mono text-indigo-600 text-xs">{`{user_name}`}</td>
                  <td className="px-8 py-5 text-xs text-slate-500">Global</td>
                  <td className="px-8 py-5 text-sm">Personalizes the academic coaching experience.</td>
                </tr>
                <tr>
                  <td className="px-8 py-5 font-mono text-indigo-600 text-xs">{`{problem_type}`}</td>
                  <td className="px-8 py-5 text-xs text-slate-500">Local</td>
                  <td className="px-8 py-5 text-sm">Seeds the AI diagnostic prompt.</td>
                </tr>
                <tr>
                  <td className="px-8 py-5 font-mono text-indigo-600 text-xs">{`{threadGUID}`}</td>
                  <td className="px-8 py-5 text-xs text-slate-500">System</td>
                  <td className="px-8 py-5 text-sm">Unique identifier for database reconciliation.</td>
                </tr>
                <tr>
                  <td className="px-8 py-5 font-mono text-indigo-600 text-xs">{`{timestamp}`}</td>
                  <td className="px-8 py-5 text-xs text-slate-500">System</td>
                  <td className="px-8 py-5 text-sm">Temporal tracking for study logs.</td>
                </tr>
                <tr>
                  <td className="px-8 py-5 font-mono text-indigo-600 text-xs">{`{last_user_query}`}</td>
                  <td className="px-8 py-5 text-xs text-slate-500">Input</td>
                  <td className="px-8 py-5 text-sm">Used for real-time keyword matching actions.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* 4. Visual Flow Summary */}
        <section id="flow-map">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-12 h-12 bg-black text-white rounded-2xl flex items-center justify-center text-xl font-black">04</div>
            <h2 className="text-3xl font-black uppercase tracking-tight">Operational Map</h2>
          </div>
          <div className="bg-slate-900 p-12 rounded-[3rem] text-white">
            <div className="flex flex-col md:flex-row justify-between items-center gap-10">
              <div className="text-center space-y-4">
                <div className="w-16 h-16 bg-white/10 rounded-full border border-white/20 mx-auto flex items-center justify-center">1</div>
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">TRIGGER</p>
                <p className="text-xs">First/Second Visit</p>
              </div>
              <div className="w-1 h-8 md:w-8 md:h-1 bg-white/10"></div>
              <div className="text-center space-y-4">
                <div className="w-16 h-16 bg-indigo-500 rounded-full mx-auto flex items-center justify-center">2</div>
                <p className="text-[10px] font-black uppercase tracking-widest text-indigo-300">CAPTURE</p>
                <p className="text-xs">Validated Onboarding</p>
              </div>
              <div className="w-1 h-8 md:w-8 md:h-1 bg-white/10"></div>
              <div className="text-center space-y-4">
                <div className="w-16 h-16 bg-green-500 rounded-full mx-auto flex items-center justify-center">3</div>
                <p className="text-[10px] font-black uppercase tracking-widest text-green-200">ACTION</p>
                <p className="text-xs">Gemini Diagnosis</p>
              </div>
              <div className="w-1 h-8 md:w-8 md:h-1 bg-white/10"></div>
              <div className="text-center space-y-4">
                <div className="w-16 h-16 bg-white/10 rounded-full border border-white/20 mx-auto flex items-center justify-center">4</div>
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">ARCHIVE</p>
                <p className="text-xs">Cloud Backup</p>
              </div>
            </div>
            <p className="mt-8 text-center text-xs text-slate-500 italic">Figure 1: High-level architectural data flow.</p>
          </div>
        </section>

        {/* 5. Reflection */}
        <section id="reflection">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-12 h-12 bg-black text-white rounded-2xl flex items-center justify-center text-xl font-black">05</div>
            <h2 className="text-3xl font-black uppercase tracking-tight">Design Reflection</h2>
          </div>
          <div className="space-y-8 text-slate-700 leading-relaxed text-lg">
            <div className="bg-white p-10 rounded-[2.5rem] border border-slate-200 shadow-sm">
              <h3 className="text-xl font-black text-black uppercase mb-4 tracking-tight">Cognitive Load & AI</h3>
              <p>
                A core decision in the updated Card Lab was to include an <strong>Executive Summary</strong>. By using Gemini to first condense complex notes or PDFs into their essence, we significantly reduce the student's cognitive load before they engage with flashcard testing. This mirrors the "Top-Down" learning approach favored in advanced pedagogy.
              </p>
            </div>
          </div>
        </section>

        {/* 6. Prompt Engineering */}
        <section id="prompts">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-12 h-12 bg-black text-white rounded-2xl flex items-center justify-center text-xl font-black">06</div>
            <h2 className="text-3xl font-black uppercase tracking-tight">App Integration Prompt</h2>
          </div>
          <div className="bg-slate-50 p-10 rounded-[2rem] border border-slate-200 font-mono text-xs leading-relaxed overflow-x-auto">
            <div className="text-indigo-600 mb-4 font-bold uppercase tracking-widest">// MULTILINGUAL ENGINE</div>
            <p className="text-slate-800">
              {`"You are X-TEN Academic AI. Respond in the same language as the input content. Provide a high-level academic summary of the following Document. Focus on Core Thesis, Technical Concepts, and Student Takeaways."`}
            </p>
          </div>
        </section>

      </div>

      <div className="mt-32 text-center">
        <div className="inline-block p-4 border border-slate-200 rounded-2xl bg-white shadow-sm">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">End of App Report</p>
          <p className="text-xs font-bold text-black mt-1 uppercase">© Team X-TEN Academic AI</p>
        </div>
      </div>
    </div>
  );
};

export default Documentation;
