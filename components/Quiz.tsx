
import React, { useState, useEffect, useCallback } from 'react';
import { QUESTIONS } from '../constants';
import { QuizResults, WrongAnswer } from '../types';
import Button from './Button';

interface QuizProps {
  onComplete: (results: QuizResults) => void;
  userName: string;
}

export function Quiz({ onComplete, userName }: QuizProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [questionTimeLeft, setQuestionTimeLeft] = useState(60);
  const [wrongAnswers, setWrongAnswers] = useState<WrongAnswer[]>([]);

  const currentQuestion = QUESTIONS[currentIndex];

  const handleNext = useCallback(() => {
    if (currentIndex < QUESTIONS.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setSelectedOption(null);
      setIsAnswered(false);
      setQuestionTimeLeft(60);
    } else {
      onComplete({
        score: Math.round((score / QUESTIONS.length) * 100),
        totalQuestions: QUESTIONS.length,
        passed: (score / QUESTIONS.length) * 100 >= 80,
        userName,
        date: new Date().toLocaleDateString('ka-GE'),
        wrongAnswers
      });
    }
  }, [currentIndex, score, userName, onComplete, wrongAnswers]);

  const handleCheck = () => {
    const isCorrect = selectedOption === currentQuestion.correctAnswer;
    
    if (isCorrect) {
      setScore(s => s + 1);
    } else {
      setWrongAnswers(prev => [...prev, {
        question: currentQuestion.question,
        userAnswer: selectedOption !== null ? currentQuestion.options[selectedOption] : "პასუხის გარეშე",
        correctAnswer: currentQuestion.options[currentQuestion.correctAnswer]
      }]);
    }
    
    setIsAnswered(true);
  };

  useEffect(() => {
    if (isAnswered) return;
    const t = setInterval(() => setQuestionTimeLeft(l => l > 0 ? l - 1 : 0), 1000);
    if (questionTimeLeft === 0) handleCheck();
    return () => clearInterval(t);
  }, [questionTimeLeft, isAnswered]);

  return (
    <div className="min-h-screen p-8 lg:p-20 flex flex-col items-center">
      <div className="w-full max-w-5xl space-y-12">
        <div className="flex justify-between items-end border-b border-white/5 pb-8">
          <div className="space-y-2">
            <p className="text-[10px] tracking-[0.5em] text-cyber-cyan uppercase">Protocol Sequence</p>
            <h3 className="text-4xl font-mono">{String(currentIndex + 1).padStart(3, '0')} <span className="text-white/20 text-xl">/ {QUESTIONS.length}</span></h3>
          </div>
          <div className="text-right space-y-2">
            <p className="text-[10px] tracking-[0.5em] text-cyber-pink uppercase">Time Remaining</p>
            <h3 className="text-4xl font-mono text-cyber-pink">{questionTimeLeft}s</h3>
          </div>
        </div>

        <div className="space-y-12">
          <div className="space-y-4">
             <span className="text-xs text-white/40 uppercase tracking-widest">Category: {currentQuestion.category}</span>
             <h2 className="text-4xl lg:text-5xl font-bold leading-tight tracking-tight">{currentQuestion.question}</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {currentQuestion.options.map((opt, idx) => {
              const isCorrect = idx === currentQuestion.correctAnswer;
              const isSelected = idx === selectedOption;
              let style = "border-white/10 hover:border-cyber-cyan/50";
              if (isAnswered) {
                if (isCorrect) style = "border-emerald-500 bg-emerald-500/10 text-emerald-400";
                else if (isSelected) style = "border-cyber-pink bg-cyber-pink/10 text-cyber-pink";
                else style = "border-white/5 opacity-30";
              } else if (isSelected) {
                style = "border-cyber-cyan bg-cyber-cyan/5 shadow-[0_0_15px_rgba(0,242,254,0.1)]";
              }

              return (
                <button 
                  key={idx} 
                  disabled={isAnswered}
                  onClick={() => setSelectedOption(idx)}
                  className={`p-6 text-left border transition-all duration-300 font-medium ${style}`}
                  style={{clipPath: 'polygon(0 0, 95% 0, 100% 20%, 100% 100%, 5% 100%, 0 80%)'}}
                >
                  <span className="font-mono text-xs mr-4 opacity-40">0{idx + 1}</span> {opt}
                </button>
              );
            })}
          </div>

          <div className="pt-10 flex justify-center">
            {!isAnswered ? (
              <Button onClick={handleCheck} disabled={selectedOption === null} variant="primary">Confirm Input</Button>
            ) : (
              <Button onClick={handleNext} variant="secondary">Next Sequence</Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
