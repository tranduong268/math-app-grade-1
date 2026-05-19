import React from 'react';
import { PlaceValueQuestion } from '../../../types';
import CustomNumpad from '../shared/CustomNumpad';

interface Props {
  question: PlaceValueQuestion;
  onAnswer: (answer: number | string) => void;
  disabled: boolean;
  lastAnswer?: string | number | boolean | string[] | null;
}

const PlaceValueDisplay: React.FC<Props> = ({ question, onAnswer, disabled, lastAnswer }) => {
  const isInputDisabled = disabled || (lastAnswer !== undefined && lastAnswer !== null);

  const [inputValue, setInputValue] = React.useState('');
  
  React.useEffect(() => { setInputValue(''); }, [question.id]);

  const handleNumpadInput = (num: string) => { 
      if (!isInputDisabled) setInputValue(prev => prev.length < 3 ? prev + num : prev); 
  };
  const handleNumpadDelete = () => { 
      if (!isInputDisabled) setInputValue(prev => prev.slice(0, -1)); 
  };
  const handleSubmit = () => { 
      if (!isInputDisabled && inputValue !== '') onAnswer(parseInt(inputValue, 10)); 
  };

  const renderTrueFalse = () => {
    return (
      <div className="flex flex-col gap-4 w-full max-w-md mx-auto">
        {question.options?.map(opt => {
           let stateClass = "bg-white border-blue-200 hover:bg-blue-50 text-slate-700";
           if (lastAnswer !== undefined && lastAnswer !== null) {
              if (lastAnswer === opt.id) {
                 stateClass = opt.isCorrect ? "bg-emerald-100 border-emerald-400 text-emerald-800" : "bg-rose-100 border-rose-400 text-rose-800";
              } else if (opt.isCorrect) {
                 stateClass = "bg-emerald-100 border-emerald-400 text-emerald-800";
              } else {
                 stateClass = "bg-gray-100 border-gray-200 text-gray-400";
              }
           }

           return (
            <button
                key={opt.id}
                onClick={() => !isInputDisabled && onAnswer(opt.id)}
                disabled={isInputDisabled}
                className={`w-full p-4 rounded-xl border-2 font-medium text-lg text-left transition-all flex items-center ${stateClass}`}
            >
                <div className="w-6 h-6 rounded border-2 border-current mr-4 flex-shrink-0 flex items-center justify-center">
                    {lastAnswer === opt.id && <div className="w-3 h-3 bg-current rounded-sm" />}
                </div>
                {opt.text}
            </button>
           );
        })}
      </div>
    );
  };

  const renderNumberBond = () => {
    const isTensMissing = question.numberBondMissing === 'tens';
    const topValue = question.total;
    const leftValue = isTensMissing ? (inputValue || '?') : (question.tens * 10);
    const rightValue = !isTensMissing ? (inputValue || '?') : question.ones;

    return (
        <div className="flex flex-col items-center justify-center relative my-8">
            {/* Top bubble */}
            <div className={`w-20 h-20 rounded-full border-4 flex items-center justify-center text-3xl font-bold bg-white text-slate-700 border-sky-400 z-10`}>
                {topValue}
            </div>

            {/* Connecting lines */}
            <svg className="absolute w-40 h-20 -z-10" style={{ top: '60px' }}>
                <line x1="80" y1="0" x2="20" y2="60" stroke="#94a3b8" strokeWidth="4" />
                <line x1="80" y1="0" x2="140" y2="60" stroke="#94a3b8" strokeWidth="4" />
            </svg>

            {/* Bottom bubbles */}
            <div className="flex flex-row justify-between w-48 mt-8 z-10 gap-8">
                <div className={`w-20 h-20 rounded-full border-4 flex items-center justify-center text-2xl font-bold bg-white
                                ${isTensMissing ? (lastAnswer !== undefined ? 'text-blue-600 border-blue-400 bg-blue-50' : 'text-blue-600 border-blue-300') : 'text-slate-700 border-rose-400'}
                             `}>
                    {leftValue}
                </div>
                <div className={`w-20 h-20 rounded-full border-4 flex items-center justify-center text-2xl font-bold bg-white
                                ${!isTensMissing ? (lastAnswer !== undefined ? 'text-blue-600 border-blue-400 bg-blue-50' : 'text-blue-600 border-blue-300') : 'text-slate-700 border-amber-400'}
                             `}>
                    {rightValue}
                </div>
            </div>
        </div>
    );
  };

  const renderEquation = () => {
      let parts = [];
      const inputClass = `inline-flex min-w-[3rem] px-2 py-1 mx-2 justify-center rounded-lg border-b-4 bg-white text-blue-600
                         ${lastAnswer !== undefined ? 'border-blue-300' : (inputValue ? 'border-blue-400' : 'border-dashed border-slate-300')}
                       `;
      const displayedInput = lastAnswer !== undefined && lastAnswer !== null ? lastAnswer : (inputValue || '?');
      const InputBox = () => <span className={inputClass}>{displayedInput}</span>;

      switch(question.variant) {
          case 'find_total': 
            parts = [
                <span key="1">{question.tens} chục và {question.ones} đơn vị = </span>, 
                <InputBox key="2" />
            ]; 
            break;
          case 'find_tens':
            parts = [
                <span key="1">{question.total} = </span>,
                <InputBox key="2" />,
                <span key="3"> chục và {question.ones} đơn vị</span>
            ];
            break;
          case 'find_ones':
            parts = [
                <span key="1">{question.total} = {question.tens} chục và </span>,
                <InputBox key="2" />,
                <span key="3"> đơn vị</span>
            ];
            break;
          case 'round_tens':
            parts = [
                <span key="1">{question.total} = </span>,
                <InputBox key="2" />,
                <span key="3"> chục</span>
            ];
            break;
      }

      return (
          <div className="text-2xl md:text-3xl font-semibold text-slate-700 bg-emerald-50 px-6 py-8 rounded-2xl border-2 border-emerald-100 text-center leading-relaxed">
              {parts}
          </div>
      );
  };

  return (
    <div className="flex flex-col items-center justify-center w-full h-full gap-6">
      <p className="text-xl md:text-2xl font-semibold text-gray-600 text-center px-4">{question.promptText}</p>
      
      <div className="flex flex-col items-center gap-4 w-full">
         {question.variant === 'true_false_choice' && renderTrueFalse()}
         {question.variant === 'number_bond' && renderNumberBond()}
         {['find_total', 'find_tens', 'find_ones', 'round_tens'].includes(question.variant) && renderEquation()}
      </div>

      {question.variant !== 'true_false_choice' && (
          <div className="mt-2 w-full max-w-sm">
            {!isInputDisabled && <CustomNumpad onInput={handleNumpadInput} onDelete={handleNumpadDelete} onEnter={handleSubmit} />}
          </div>
      )}
    </div>
  );
};

export default PlaceValueDisplay;
