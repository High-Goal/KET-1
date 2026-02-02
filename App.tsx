
import React, { useState, useEffect } from 'react';
import { CURRICULUM, RANKS } from './constants';
import { UserProgress, DailyMission, LessonType } from './types';
import { 
  generateKETReading, 
  generateKETListening, 
  generateKETWritingTask, 
  generateSpeech, 
  playAudio, 
  getAstroFeedback 
} from './services/gemini';

// --- Sub-Components ---

const MissionBlock: React.FC<{ 
  title: string; 
  duration: number; 
  icon: string; 
  status: 'pending' | 'active' | 'completed';
  description: string;
  onClick: () => void;
}> = ({ title, duration, icon, status, description, onClick }) => (
  <button 
    onClick={onClick}
    className={`w-full p-5 rounded-3xl border-2 transition-all active:scale-95 text-left flex items-start space-x-4 ${
      status === 'completed' ? 'bg-green-600/10 border-green-500/50 opacity-60 grayscale-[0.5]' :
      status === 'active' ? 'bg-blue-600 border-blue-400 shadow-xl' :
      'bg-slate-800/80 border-slate-700 hover:border-slate-500'
    }`}
  >
    <span className="text-4xl mt-1">{icon}</span>
    <div className="flex-1">
      <div className="flex justify-between items-center mb-1">
        <h4 className="font-bold text-lg">{title}</h4>
        <span className="text-[10px] font-bold bg-slate-900/50 px-2 py-1 rounded-full uppercase opacity-70">{duration}m</span>
      </div>
      <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">{description}</p>
    </div>
    <div className="text-2xl self-center ml-2">{status === 'completed' ? '✅' : '⚡'}</div>
  </button>
);

const SessionLayout: React.FC<{ title: string; children: React.ReactNode; onBack: () => void }> = ({ title, children, onBack }) => (
  <div className="fixed inset-0 bg-[#0F172A] z-50 flex flex-col p-6 overflow-y-auto custom-scrollbar">
    <div className="flex items-center justify-between mb-6 shrink-0">
      <button onClick={onBack} className="bg-slate-800/80 p-3 rounded-2xl text-blue-400 hover:text-white transition-colors">
        <span className="font-black text-xl">⬅</span>
      </button>
      <h2 className="text-sm font-black uppercase tracking-[0.3em] text-blue-400/80">{title}</h2>
      <div className="w-10"></div>
    </div>
    <div className="flex-1 flex flex-col">
      {children}
    </div>
  </div>
);

// --- Session Components ---

const VocabSession: React.FC<{ onComplete: (stars: number) => void; onBack: () => void }> = ({ onComplete, onBack }) => {
  const [view, setView] = useState<'intro' | 'cards'>('intro');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const words = [
    { term: 'Helmet', def: 'A hard hat that protects your head.', ex: 'Space pilots always wear a helmet.' },
    { term: 'Shuttle', def: 'A vehicle that travels into space.', ex: 'The space shuttle launched at noon.' },
    { term: 'Gravity', def: 'The force that pulls objects toward Earth.', ex: 'There is no gravity in deep space!' },
    { term: 'Orbit', def: 'The path of an object as it revolves around another.', ex: 'The moon is in orbit around Earth.' },
    { term: 'Comet', def: 'A ball of frozen dust and rock.', ex: 'I saw a comet with a long tail.' }
  ];

  if (view === 'intro') return (
    <SessionLayout title="Inventory Check" onBack={onBack}>
      <div className="flex-1 flex flex-col pt-4">
        <h3 className="text-2xl font-black mb-6">Today's Cargo 📦</h3>
        <div className="space-y-3">
          {words.map((w, i) => (
            <div key={i} className="bg-slate-800 p-4 rounded-2xl flex items-center justify-between border border-slate-700">
              <span className="font-bold text-lg">{w.term}</span>
              <span className="text-blue-500 font-black">Level 0</span>
            </div>
          ))}
        </div>
        <button onClick={() => setView('cards')} className="mt-auto bg-blue-500 py-5 rounded-3xl font-black text-xl shadow-xl active:scale-95 transition-all">START TRAINING 🚀</button>
      </div>
    </SessionLayout>
  );

  const handleNext = () => {
    if (currentIdx < words.length - 1) {
      setCurrentIdx(currentIdx + 1);
      setIsFlipped(false);
    } else {
      onComplete(20);
    }
  };

  return (
    <SessionLayout title="Vocab Hub" onBack={onBack}>
      <div className="flex-1 flex flex-col items-center justify-center py-6">
        <div 
          onClick={() => setIsFlipped(!isFlipped)}
          className={`relative w-full aspect-[3/4] max-w-sm preserve-3d transition-all duration-500 cursor-pointer ${isFlipped ? 'rotate-y-180' : ''}`}
          style={{ perspective: '1000px' }}
        >
          <div className="absolute inset-0 bg-slate-800 rounded-3xl p-8 flex flex-col items-center justify-center backface-hidden border-4 border-blue-500 shadow-2xl">
            <span className="text-6xl mb-6">🛰️</span>
            <h3 className="text-4xl font-black text-white">{words[currentIdx].term}</h3>
            <p className="mt-10 text-blue-400 font-bold uppercase tracking-widest text-sm animate-pulse">Tap to Reveal</p>
          </div>
          <div className="absolute inset-0 bg-blue-600 rounded-3xl p-8 flex flex-col items-center justify-center backface-hidden rotate-y-180 shadow-2xl">
             <p className="text-xl font-bold text-center mb-6 leading-relaxed">"{words[currentIdx].def}"</p>
             <div className="bg-blue-700/50 p-6 rounded-2xl italic border border-blue-400/30 text-base">
               {words[currentIdx].ex}
             </div>
          </div>
        </div>
        <div className="mt-8 text-slate-500 text-xs font-bold uppercase tracking-widest">Card {currentIdx + 1} of {words.length}</div>
      </div>
      <div className="mt-auto grid grid-cols-2 gap-4 pb-4">
        <button onClick={handleNext} className="bg-green-500 py-5 rounded-3xl font-black text-lg shadow-lg active:scale-95 transition-all">GOT IT! 🎉</button>
        <button onClick={handleNext} className="bg-slate-700 py-5 rounded-3xl font-black text-lg active:scale-95 transition-all">STILL LEARNING</button>
      </div>
    </SessionLayout>
  );
};

const SkillsSession: React.FC<{ theme: string; onComplete: (stars: number) => void; onBack: () => void }> = ({ theme, onComplete, onBack }) => {
  const [step, setStep] = useState<'loading' | 'reading' | 'listening' | 'writing' | 'feedback'>('loading');
  const [data, setData] = useState<{ reading: any, listening: any, writing: any } | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<any>(null);
  const [writingInput, setWritingInput] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [r, l, w] = await Promise.all([
          generateKETReading(theme), 
          generateKETListening(theme),
          generateKETWritingTask(theme)
        ]);
        setData({ reading: r, listening: l, writing: w });
        setStep('reading');
      } catch (err) {
        console.error(err);
        onBack();
      }
    };
    fetchData();
  }, [theme]);

  const handleWritingSubmit = async () => {
    if (!writingInput.trim() || isSubmitting) return;
    setIsSubmitting(true);
    try {
      const fb = await getAstroFeedback(data?.writing.prompt, writingInput);
      setFeedback(fb);
      setStep('feedback');
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (step === 'loading') return (
    <SessionLayout title="Skills Lab" onBack={onBack}>
      <div className="flex-1 flex flex-col items-center justify-center space-y-4">
        <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-lg font-bold text-blue-400 animate-pulse">ASTRO IS PREPARING SECTOR CONTENT...</p>
      </div>
    </SessionLayout>
  );

  return (
    <SessionLayout title="Skills Lab" onBack={onBack}>
      <div className="flex-1 pb-20">
        {step === 'reading' && data && (
          <div className="space-y-6">
            <div className="bg-slate-800 p-6 rounded-3xl border border-blue-500/30">
              <span className="text-xs font-bold text-blue-400 uppercase tracking-widest block mb-2">Reading Challenge</span>
              <div className="bg-white text-slate-900 p-6 rounded-2xl font-bold shadow-inner text-base min-h-[80px] flex items-center justify-center text-center">
                {data.reading.notices[currentIndex].text}
              </div>
            </div>
            <div className="space-y-3">
              {data.reading.notices[currentIndex].options.map((opt: string, i: number) => (
                <button
                  key={i}
                  disabled={feedback !== null}
                  onClick={() => {
                    setSelected(i);
                    const correct = i === data.reading.notices[currentIndex].correct;
                    setFeedback(correct ? "GREAT! " + data.reading.notices[currentIndex].explanation : "TRY AGAIN! " + data.reading.notices[currentIndex].explanation);
                  }}
                  className={`w-full p-4 rounded-2xl text-left font-bold border-2 transition-all ${
                    selected === i ? (i === data.reading.notices[currentIndex].correct ? 'border-green-500 bg-green-500/10' : 'border-red-500 bg-red-500/10') : 'border-slate-700'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
            {feedback && (
              <div className="bg-blue-600/20 p-5 rounded-2xl border border-blue-400/50 mt-4">
                <p className="text-white text-sm font-medium">{feedback}</p>
                <button 
                  onClick={() => {
                    if (currentIndex < data.reading.notices.length - 1) {
                      setCurrentIndex(currentIndex + 1);
                      setSelected(null);
                      setFeedback(null);
                    } else {
                      setStep('listening');
                      setCurrentIndex(0);
                      setSelected(null);
                      setFeedback(null);
                    }
                  }} 
                  className="mt-4 w-full bg-blue-500 py-3 rounded-xl font-bold"
                >
                  CONTINUE 🚀
                </button>
              </div>
            )}
          </div>
        )}

        {step === 'listening' && data && (
          <div className="space-y-6">
            <div className="bg-slate-800 p-8 rounded-3xl border border-cyan-500/30 text-center">
              <button 
                onClick={async () => playAudio(await generateSpeech(data.listening.script))}
                className="w-20 h-20 bg-cyan-600 rounded-full flex items-center justify-center mx-auto shadow-lg active:scale-95"
              >
                <span className="text-4xl">🔊</span>
              </button>
              <p className="mt-4 text-cyan-400 font-black text-xs uppercase tracking-widest">Listen Carefully</p>
            </div>
            <div className="bg-slate-800/50 p-6 rounded-2xl border border-slate-700">
              <h3 className="text-lg font-bold mb-6">{data.listening.question}</h3>
              <div className="space-y-3">
                {data.listening.options.map((opt: string, i: number) => (
                  <button
                    key={i}
                    disabled={feedback !== null}
                    onClick={() => {
                      setSelected(i);
                      const correct = i === data.listening.correct;
                      setFeedback(correct ? "🌌 PERFECT! " + data.listening.explanation : "🚀 ALMOST! " + data.listening.explanation);
                    }}
                    className={`w-full p-4 rounded-2xl text-left font-bold border-2 transition-all ${
                      selected === i ? (i === data.listening.correct ? 'border-green-500 bg-green-500/10' : 'border-red-500 bg-red-500/10') : 'border-slate-700'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
            {feedback && (
              <div className="bg-cyan-600/20 p-5 rounded-2xl border border-cyan-400/50 mt-4">
                <p className="text-white text-sm font-medium">{feedback}</p>
                <button onClick={() => { setStep('writing'); setFeedback(null); }} className="mt-4 w-full bg-cyan-500 py-3 rounded-xl font-bold">NEXT: WRITING ✍️</button>
              </div>
            )}
          </div>
        )}

        {step === 'writing' && data && (
          <div className="space-y-6">
            <div className="bg-slate-800 p-6 rounded-3xl border border-purple-500/30">
               <span className="text-xs font-bold text-purple-400 uppercase tracking-widest block mb-3">Writing Mission</span>
               <p className="text-white font-bold text-base leading-relaxed mb-4">{data.writing.prompt}</p>
               <ul className="space-y-2">
                 {data.writing.requirements.map((req: string, i: number) => (
                   <li key={i} className="text-slate-400 text-xs flex items-center space-x-2">
                     <span className="text-purple-500">✔</span> <span>{req}</span>
                   </li>
                 ))}
               </ul>
            </div>
            <textarea
              value={writingInput}
              onChange={(e) => setWritingInput(e.target.value)}
              placeholder="Start your message here..."
              className="w-full h-40 bg-slate-900 border-2 border-slate-700 rounded-2xl p-4 text-white placeholder-slate-600 focus:outline-none focus:border-purple-500 transition-colors resize-none"
            />
            <button 
              disabled={!writingInput.trim() || isSubmitting}
              onClick={handleWritingSubmit}
              className={`w-full py-5 rounded-2xl font-black text-lg shadow-xl transition-all ${isSubmitting ? 'bg-slate-700' : 'bg-purple-600 active:scale-95'}`}
            >
              {isSubmitting ? 'ANALYZING BY ASTRO...' : 'SUBMIT WRITING 🚀'}
            </button>
          </div>
        )}

        {step === 'feedback' && feedback && (
          <div className="space-y-6 text-center animate-bounce-in">
             <div className="text-6xl mb-4">🎖️</div>
             <h2 className="text-3xl font-black">Score: {feedback.score}/5</h2>
             <div className="bg-slate-800 p-6 rounded-3xl border border-green-500/30 text-left">
                <p className="text-green-400 font-bold mb-4 italic">"{feedback.feedback}"</p>
                <h4 className="font-bold text-xs uppercase text-slate-500 tracking-widest mb-2">Astro's Tips</h4>
                <ul className="space-y-2">
                  {feedback.tips.map((tip: string, i: number) => (
                    <li key={i} className="bg-slate-900/50 p-3 rounded-xl text-sm border border-slate-700">{tip}</li>
                  ))}
                </ul>
             </div>
             <button onClick={() => onComplete(50)} className="w-full bg-green-500 py-5 rounded-3xl font-black text-xl shadow-lg">FINISH LAB 🧪</button>
          </div>
        )}
      </div>
    </SessionLayout>
  );
};

// --- Main App ---

export default function App() {
  const [progress, setProgress] = useState<UserProgress>(() => {
    const saved = localStorage.getItem('star_explorer_v2');
    return saved ? JSON.parse(saved) : {
      currentDay: 1, stars: 0, rank: "Recruit", inventory: [], vocabMastery: {}, completedSessions: []
    };
  });

  const [activeSession, setActiveSession] = useState<'vocab' | 'skills' | 'review' | null>(null);
  const [view, setView] = useState<'map' | 'day'>('map');

  useEffect(() => {
    localStorage.setItem('star_explorer_v2', JSON.stringify(progress));
  }, [progress]);

  const currentMission = CURRICULUM[progress.currentDay - 1];

  const handleSessionComplete = (stars: number, sessionKey: string) => {
    setProgress(prev => {
        const newSessions = [...prev.completedSessions, `${progress.currentDay}-${sessionKey}`];
        const newStars = prev.stars + stars;
        const currentRank = RANKS.reverse().find(r => newStars >= r.stars) || RANKS[0];
        return {
          ...prev,
          stars: newStars,
          completedSessions: newSessions,
          rank: currentRank.title
        };
    });
    setActiveSession(null);
  };

  const isDayFinished = ['vocab', 'skills', 'review'].every(s => 
    progress.completedSessions.includes(`${progress.currentDay}-${s}`)
  );

  return (
    <div className="min-h-screen bg-[#0F172A] text-white selection:bg-blue-500/30 font-['Fredoka']">
      {/* Top HUD */}
      <div className="sticky top-0 z-40 bg-[#0F172A]/90 backdrop-blur-xl border-b border-blue-500/20 p-4 flex justify-between items-center shadow-2xl">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-400 rounded-full flex items-center justify-center text-xl border-2 border-white/20 shadow-lg">🧑‍🚀</div>
          <div>
            <h3 className="font-black text-xs leading-none text-blue-100">{progress.rank}</h3>
            <p className="text-[9px] text-blue-400 uppercase font-black mt-1 tracking-widest">Sector {progress.currentDay}</p>
          </div>
        </div>
        <div className="flex items-center space-x-2 bg-slate-800/80 px-4 py-1.5 rounded-full border border-slate-700">
          <span className="text-yellow-400 font-black text-base animate-pulse">⭐ {progress.stars}</span>
        </div>
      </div>

      <div className="p-6 max-w-md mx-auto">
        {view === 'map' ? (
          <div className="space-y-8 pb-24">
            <header className="text-center pt-4">
              <h1 className="text-3xl font-black italic uppercase tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-blue-300 to-blue-600">Star Chart</h1>
              <p className="text-slate-500 text-[10px] font-black tracking-widest mt-2 uppercase">30-Day Mission to KET Mastery</p>
            </header>
            
            <div className="grid grid-cols-4 gap-4">
              {CURRICULUM.map((m) => (
                <button
                  key={m.day}
                  disabled={m.day > progress.currentDay}
                  onClick={() => setView('day')}
                  className={`aspect-square rounded-2xl border-2 flex flex-col items-center justify-center transition-all active:scale-90 ${
                    m.day === progress.currentDay ? 'bg-blue-600 border-blue-400 shadow-[0_0_20px_rgba(59,130,246,0.6)] scale-110 z-10' :
                    m.day < progress.currentDay ? 'bg-green-600/20 border-green-500/50 opacity-60' :
                    'bg-slate-800/50 border-slate-700 opacity-20 grayscale'
                  }`}
                >
                  <span className="text-[9px] font-black uppercase mb-1 opacity-70">Day {m.day}</span>
                  <span className="text-xl">{m.day % 7 === 0 ? '👾' : '🚀'}</span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-6 pb-24 animate-fade-in">
             <button onClick={() => setView('map')} className="text-blue-400 font-black uppercase text-[10px] flex items-center space-x-2 mb-4 hover:opacity-80 transition-opacity">
                <span>⬅ STAR MAP</span>
             </button>

             <div className="bg-gradient-to-br from-slate-800/90 to-slate-900/95 p-8 rounded-[2.5rem] border border-blue-500/30 relative overflow-hidden shadow-2xl">
                <div className="absolute top-0 right-0 p-4 opacity-5 text-9xl -rotate-12 translate-x-4 -translate-y-4">🛰️</div>
                <h2 className="text-[10px] font-black text-blue-400 uppercase tracking-[0.3em] mb-2">Today's Sector</h2>
                <h1 className="text-2xl font-black mb-3 leading-tight text-white">{currentMission.theme}</h1>
                <p className="text-slate-400 text-xs italic font-medium leading-relaxed">"{currentMission.storyLine}"</p>
             </div>

             <div className="space-y-3">
                <MissionBlock 
                  title="Vocab Hub" duration={60} icon="📦" 
                  description="Master 5 new Power Words for your inventory."
                  status={progress.completedSessions.includes(`${progress.currentDay}-vocab`) ? 'completed' : activeSession === 'vocab' ? 'active' : 'pending'}
                  onClick={() => setActiveSession('vocab')}
                />
                <MissionBlock 
                  title="Skills Lab" duration={90} icon="🧪" 
                  description="KET Training: Reading, Listening & Writing tasks."
                  status={progress.completedSessions.includes(`${progress.currentDay}-skills`) ? 'completed' : activeSession === 'skills' ? 'active' : 'pending'}
                  onClick={() => setActiveSession('skills')}
                />
                <MissionBlock 
                  title="Star Review" duration={30} icon="🔭" 
                  description="Check your memory cores for today's data."
                  status={progress.completedSessions.includes(`${progress.currentDay}-review`) ? 'completed' : activeSession === 'review' ? 'active' : 'pending'}
                  onClick={() => handleSessionComplete(10, 'review')}
                />
             </div>

             {isDayFinished && (
               <button 
                 onClick={() => {
                   setProgress(p => ({ ...p, currentDay: Math.min(30, p.currentDay + 1) }));
                   setView('map');
                 }}
                 className="w-full bg-gradient-to-r from-yellow-400 to-orange-500 text-slate-900 font-black py-5 rounded-3xl text-lg shadow-[0_0_40px_rgba(234,179,8,0.4)] active:scale-95 transition-all animate-pulse"
               >
                 WARP TO NEXT SECTOR 🚀
               </button>
             )}
          </div>
        )}
      </div>

      {/* Navigation Footer */}
      <nav className="fixed bottom-0 left-0 right-0 bg-[#0F172A]/95 backdrop-blur-md border-t border-slate-800/50 p-4 flex justify-around items-center z-40">
        <button onClick={() => setView('map')} className={`flex flex-col items-center space-y-1 ${view === 'map' ? 'text-blue-400' : 'text-slate-500'}`}>
          <span className="text-2xl">🗺️</span>
          <span className="text-[9px] font-black uppercase">Map</span>
        </button>
        <button className="flex flex-col items-center space-y-1 text-slate-500 opacity-40">
          <span className="text-2xl">📚</span>
          <span className="text-[9px] font-black uppercase">Library</span>
        </button>
        <button className="flex flex-col items-center space-y-1 text-slate-500 opacity-40">
          <span className="text-2xl">👤</span>
          <span className="text-[9px] font-black uppercase">Parents</span>
        </button>
      </nav>

      {/* Overlays */}
      {activeSession === 'vocab' && <VocabSession onComplete={(s) => handleSessionComplete(s, 'vocab')} onBack={() => setActiveSession(null)} />}
      {activeSession === 'skills' && <SkillsSession theme={currentMission.theme} onComplete={(s) => handleSessionComplete(s, 'skills')} onBack={() => setActiveSession(null)} />}

      <style>{`
        .backface-hidden { backface-visibility: hidden; }
        .preserve-3d { transform-style: preserve-3d; }
        .rotate-y-180 { transform: rotateY(180deg); }
        .animate-bounce-in { animation: bounce-in 0.6s cubic-bezier(0.175, 0.885, 0.32, 1.275); }
        .animate-fade-in { animation: fade-in 0.4s ease-out; }
        @keyframes bounce-in {
          0% { transform: scale(0.3); opacity: 0; }
          50% { transform: scale(1.05); }
          100% { transform: scale(1); opacity: 1; }
        }
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}
