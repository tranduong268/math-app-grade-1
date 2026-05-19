import React from 'react';
import { SequentialMathQuestion } from '../../../types';
import CustomNumpad from '../shared/CustomNumpad';

interface Props {
  question: SequentialMathQuestion;
  onAnswer: (answer: number) => void;
  disabled: boolean;
  lastAnswer?: string | number | boolean | string[] | null;
}

const SequentialMathDisplay: React.FC<Props> = ({ question, onAnswer, disabled, lastAnswer }) => {
  const isInputDisabled = disabled || (lastAnswer !== undefined && lastAnswer !== null);

  const [inputValue, setInputValue] = React.useState('');
  
  React.useEffect(() => { setInputValue(''); }, [question.id]);
  const handleNumpadInput = (num: string) => { if (!isInputDisabled) setInputValue(prev => prev.length < 3 ? prev + num : prev); };
  const handleNumpadDelete = () => { if (!isInputDisabled) setInputValue(prev => prev.slice(0, -1)); };
  const handleSubmit = () => { if (!isInputDisabled && inputValue !== '') onAnswer(parseInt(inputValue, 10)); };

  // Note: Support for keyboard could also be added, but relying on Numpad is fine for now

  return (
    <div className="flex flex-col items-center justify-center w-full h-full gap-6">
      <p className="text-xl md:text-2xl font-semibold text-gray-600 mb-6">{question.promptText}</p>
      
      <div className="flex flex-wrap items-center justify-center gap-2 md:gap-4 text-3xl md:text-5xl font-bold bg-white/70 px-6 py-4 rounded-2xl shadow-sm border-2 border-slate-200">
        {question.parts.map((p, idx) => {
          if (p === '+' || p === '-') {
            return <span key={idx} className="text-slate-400 font-medium">{p}</span>;
          }
          return <span key={idx} className="text-slate-800 bg-sky-50 px-3 py-1 rounded-xl shadow-sm">{p}</span>;
        })}
        <span className="text-slate-400 font-medium">=</span>
        <span className={`px-4 py-2 rounded-xl text-3xl md:text-5xl border-2
              ${lastAnswer !== undefined && lastAnswer !== null ? 'text-blue-600 border-blue-400 bg-blue-50' : (inputValue ? 'text-blue-600 border-blue-300 bg-white' : 'text-gray-300 border-dashed border-gray-300')}
        `}>
          {lastAnswer !== undefined && lastAnswer !== null ? lastAnswer : (inputValue || '?')}
        </span>
      </div>

      <div className="mt-8 w-full max-w-sm">
        {!isInputDisabled && <CustomNumpad onInput={handleNumpadInput} onDelete={handleNumpadDelete} onEnter={handleSubmit} />}
      </div>
    </div>
  );
};

export default SequentialMathDisplay;
