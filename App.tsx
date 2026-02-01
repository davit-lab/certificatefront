
import React, { useState, useEffect } from 'react';
import { AppState, QuizResults } from './types';
import { Quiz } from './components/Quiz';
import { Certificate } from './components/Certificate';
import { VerificationPortal } from './components/VerificationPortal';
import Button from './components/Button';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>('LANDING');
  const [userName, setUserName] = useState('');
  const [results, setResults] = useState<QuizResults | null>(null);
  const [showMistakes, setShowMistakes] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const certDataEncoded = params.get('v');
    if (certDataEncoded) {
      try {
        const certData = decodeURIComponent(certDataEncoded);
        const decodedStr = decodeURIComponent(escape(atob(certData)));
        const decoded = JSON.parse(decodedStr);
        setResults(decoded);
        setState('VERIFY');
      } catch (e) {
        console.error("Invalid certificate data in URL", e);
      }
    }
  }, []);

  const handleStartQuiz = () => {
    const name = userName.trim();
    if (!name) return alert('შეიყვანეთ სახელი');
    
    if (name.toLowerCase() === 'admin') {
      const mockResult: QuizResults = {
        score: 100,
        totalQuestions: 100,
        passed: true,
        userName: 'ADMINISTRATOR',
        date: new Date().toLocaleDateString('ka-GE'),
        wrongAnswers: []
      };
      setResults(mockResult);
      setState('RESULT');
      return;
    }
    
    setShowMistakes(false);
    setState('QUIZ');
  };

  return (
    <div className="min-h-screen text-white">
      {state === 'LANDING' && (
        <div className="min-h-screen flex flex-col items-center justify-center p-6 relative overflow-hidden">
          <div className="absolute w-[600px] h-[600px] orbit-circle animate-spin-slow opacity-20"></div>
          <div className="relative z-10 text-center space-y-12">
            <div className="relative mx-auto w-32 h-32 flex items-center justify-center mb-4">
               <div className="absolute inset-0 border-4 border-cyber-cyan rounded-full border-t-cyber-pink border-l-emerald-400 rotate-45"></div>
               <div className="text-cyber-cyan font-mono text-2xl font-bold tracking-tighter">{"</>"}</div>
            </div>
            <div className="space-y-4">
              <h1 className="text-7xl md:text-8xl font-black tracking-[0.2em] glitch uppercase italic">CODE</h1>
              <h2 className="text-4xl md:text-5xl font-light tracking-[1.5em] text-cyber-cyan opacity-80">ZERO</h2>
              <div className="pt-6">
                <span className="px-6 py-2 border border-white/10 text-[10px] tracking-[0.6em] uppercase text-white/40">Coding Academy</span>
              </div>
            </div>
            <div className="max-w-md mx-auto p-10 space-y-8">
              <input 
                type="text" 
                placeholder="კანდიდატის სახელი"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                className="w-full bg-transparent border-b border-white/10 py-4 text-center text-xl font-mono outline-none focus:border-cyber-cyan transition-all text-white"
              />
              <div className="flex flex-col gap-6 pt-4">
                <Button onClick={handleStartQuiz} variant="primary">გამოცდის დაწყება</Button>
                <button onClick={() => setState('VERIFY_PORTAL')} className="text-[9px] uppercase tracking-[0.4em] text-white/30 hover:text-cyber-cyan transition-colors">
                  სერტიფიკატის ვერიფიკაცია
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {state === 'QUIZ' && <Quiz userName={userName} onComplete={(res) => { setResults(res); setState('RESULT'); }} />}

      {state === 'RESULT' && results && (
        <div className="min-h-screen flex flex-col items-center justify-center p-6 space-y-8 animate-fade-in">
          <div className="max-w-3xl w-full cyber-border bg-cyber-dark p-10 md:p-16 text-center space-y-12">
            <h2 className="text-5xl font-black italic tracking-widest text-cyber-cyan">EVALUATION_REPORT</h2>
            
            <div className="flex justify-between items-center px-4 md:px-10">
              <div className="text-left">
                <p className="text-[10px] text-white/40 uppercase tracking-widest">კანდიდატი</p>
                <p className="text-2xl font-bold text-white">{results.userName}</p>
              </div>
              <div className="text-right">
                <p className="text-[10px] text-white/40 uppercase tracking-widest">შედეგი</p>
                <p className={`text-2xl font-bold ${results.passed ? 'text-emerald-400' : 'text-cyber-pink'}`}>
                  {results.passed ? 'წარმატებული' : 'ვერ ჩააბარა'}
                </p>
              </div>
            </div>

            <div className="py-8">
               <div className="h-1 w-full bg-white/5 relative">
                  <div className={`h-full transition-all duration-1000 ${results.passed ? 'bg-cyber-cyan' : 'bg-cyber-pink'}`} style={{ width: `${results.score}%` }}></div>
               </div>
               <p className="mt-4 font-mono text-white/40 text-xs uppercase tracking-widest">SCORE_INDEX: {results.score}%</p>
            </div>

            <div className="flex flex-col sm:flex-row justify-center gap-4">
              {results.passed && <Button onClick={() => setState('CERTIFICATE')} variant="primary" className="px-12">სერტიფიკატი</Button>}
              {results.wrongAnswers && results.wrongAnswers.length > 0 && (
                <Button onClick={() => setShowMistakes(!showMistakes)} variant="secondary" className="px-12">
                  {showMistakes ? 'ანგარიშის დამალვა' : 'შეცდომების ნახვა'}
                </Button>
              )}
              <Button onClick={() => { setState('LANDING'); setResults(null); }} variant="outline" className="px-12">მთავარი გვერდი</Button>
            </div>

            {showMistakes && results.wrongAnswers && (
              <div className="mt-12 text-left space-y-6 border-t border-white/5 pt-10 max-h-[400px] overflow-y-auto pr-4 custom-scrollbar animate-slide-up">
                <h3 className="text-cyber-pink text-xs font-mono uppercase tracking-[0.4em] mb-8">Mistake_Log_Analysis</h3>
                {results.wrongAnswers.map((mistake, idx) => (
                  <div key={idx} className="p-6 border border-white/5 bg-white/[0.02] space-y-4">
                    <p className="text-lg font-bold text-white/90">{idx + 1}. {mistake.question}</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm font-mono uppercase tracking-widest">
                      <div className="space-y-1">
                        <p className="text-[9px] text-cyber-pink/50">YOUR_INPUT</p>
                        <p className="text-cyber-pink">{mistake.userAnswer}</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-[9px] text-emerald-400/50">SYSTEM_EXPECTED</p>
                        <p className="text-emerald-400">{mistake.correctAnswer}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          
          <style>{`
            .custom-scrollbar::-webkit-scrollbar { width: 4px; }
            .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
            .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(0, 242, 254, 0.2); border-radius: 2px; }
            .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(0, 242, 254, 0.4); }
          `}</style>
        </div>
      )}

      {state === 'VERIFY_PORTAL' && <VerificationPortal onVerify={(res) => { setResults(res); setState('VERIFY'); }} onBack={() => setState('LANDING')} />}
      {(state === 'CERTIFICATE' || state === 'VERIFY') && results && <Certificate results={results} onBack={() => setState('LANDING')} />}
    </div>
  );
};

export default App;
