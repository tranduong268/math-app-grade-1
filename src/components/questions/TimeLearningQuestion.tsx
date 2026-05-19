import React from 'react';
import { TimeLearningQuestion } from '../../../types';

interface Props {
  question: TimeLearningQuestion;
  onAnswer: (answer: string) => void;
  disabled: boolean;
  lastAnswer?: string | number | boolean | string[] | null;
}

const ClockSVG: React.FC<{ hours: number, minutes: number }> = ({ hours, minutes }) => {
  const center = 50;
  const radius = 45;
  const minuteAngle = (minutes / 60) * 360;
  const hourAngle = ((hours % 12) / 12) * 360 + (minutes / 60) * 30; // hours hand moves relative to minutes

  const calculateRotation = (angle: number) => `rotate(${angle} ${center} ${center})`;
  
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-md">
       <circle cx={center} cy={center} r={radius} className="fill-white" />
       {/* Tick marks */}
       {Array.from({ length: 12 }).map((_, i) => (
         <g key={i} transform={`rotate(${i * 30} ${center} ${center})`}>
           <line x1={center} y1={10} x2={center} y2={15} stroke="#cbd5e1" strokeWidth="2" strokeLinecap="round" />
           <text x={center} y={8} fontSize="6" fontWeight="bold" fill="#64748b" textAnchor="middle" transform={`rotate(${-i * 30} ${center} 8)`}>
              {i === 0 ? 12 : i}
           </text>
         </g>
       ))}
       {/* Minute hand */}
       <line x1={center} y1={center} x2={center} y2={18} stroke="#ef4444" strokeWidth="2" strokeLinecap="round" transform={calculateRotation(minuteAngle)} />
       {/* Hour hand */}
       <line x1={center} y1={center} x2={center} y2={30} stroke="#3b82f6" strokeWidth="4" strokeLinecap="round" transform={calculateRotation(hourAngle)} />
       {/* Center pin */}
       <circle cx={center} cy={center} r={3} fill="#1e293b" />
    </svg>
  );
};


const TimeLearningDisplay: React.FC<Props> = ({ question, onAnswer, disabled, lastAnswer }) => {
  const isInputDisabled = disabled || (lastAnswer !== undefined && lastAnswer !== null);

  return (
    <div className="flex flex-col items-center justify-center w-full h-full gap-8">
      <p className="text-xl md:text-2xl font-semibold text-gray-600 mb-2">{question.promptText}</p>
      
      {question.variant === 'read_clock' && (
          <div className="w-48 h-48 md:w-64 md:h-64 relative bg-white rounded-full shadow-lg border-4 border-slate-300">
            <ClockSVG hours={question.hours} minutes={question.minutes} />
          </div>
      )}

      <div className={`grid gap-4 w-full ${question.variant === 'match_clock' ? 'grid-cols-2 max-w-lg' : 'grid-cols-2 max-w-md'}`}>
        {question.options.map(option => (
            <button
              key={option.id}
              onClick={() => onAnswer(option.id)}
              disabled={isInputDisabled}
              className={`rounded-2xl shadow-sm border-2 transition-all flex items-center justify-center
                ${question.variant === 'match_clock' ? 'p-2' : 'py-3 px-4'}
                ${lastAnswer === option.id 
                    ? (option.isCorrect ? 'bg-green-100 border-green-500 text-green-700' : 'bg-red-100 border-red-500 text-red-700')
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-sky-50 hover:border-sky-300'
                }
                ${isInputDisabled ? 'cursor-default opacity-80' : 'hover:-translate-y-1 hover:shadow-md'}
              `}
            >
              {question.variant === 'match_clock' && option.clockFace ? (
                 <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-full border-2 border-slate-200">
                    <ClockSVG hours={option.clockFace.hours} minutes={option.clockFace.minutes} />
                 </div>
              ) : (
                 <span className="text-xl md:text-2xl font-bold">{option.text}</span>
              )}
            </button>
        ))}
      </div>
    </div>
  );
};

export default TimeLearningDisplay;
