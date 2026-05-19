import React from 'react';
import { BalancingEquationQuestion } from '../../../types';
import CustomNumpad from '../shared/CustomNumpad';

interface Props {
  question: BalancingEquationQuestion;
  onAnswer: (answer: string | number) => void;
  disabled: boolean;
  lastAnswer?: string | number | boolean | string[] | null;
}

const BalancingEquationDisplay: React.FC<Props> = ({ question, onAnswer, disabled, lastAnswer }) => {
  const isInputDisabled = disabled || (lastAnswer !== undefined && lastAnswer !== null);

  const [inputValue, setInputValue] = React.useState('');
  
  React.useEffect(() => { setInputValue(''); }, [question.id]);
  const handleNumpadInput = (num: string) => { if (!isInputDisabled) setInputValue(prev => prev.length < 3 ? prev + num : prev); };
  const handleNumpadDelete = () => { if (!isInputDisabled) setInputValue(prev => prev.slice(0, -1)); };
  const handleSubmit = () => { if (!isInputDisabled && inputValue !== '') onAnswer(parseInt(inputValue, 10)); };

  const getShapeEmoji = (shapeStr: string) => {
      const getSingle = (s: string) => {
          switch(s.trim()) {
              case 'Tròn': return '🔴';
              case 'Vuông': return '🟦';
              case 'Tam giác': return '🔺';
              case 'Ngôi sao': return '⭐';
              case 'Trái tim': return '❤️';
              case 'Lục giác': return '⬢';
              case 'Kim cương': return '💎';
              case 'Mặt cười': return '😀';
              case 'Trăng khuyết': return '🌙';
              case 'Bông hoa': return '🌻';
              case 'Quả táo': return '🍎';
              case 'Cỏ 4 lá': return '🍀';
              default: return s;
          }
      };
      
      if (shapeStr.includes(',')) {
          return shapeStr.split(',').map(getSingle).join(' ');
      }
      return getSingle(shapeStr);
  };

  const renderSide = (parts: (number | '+' | '-' | string)[], isMissingSide: boolean) => {
    return (
      <div className="flex items-center gap-1 md:gap-2 flex-wrap justify-center w-full">
        {parts.map((p, idx) => {
          if (isMissingSide && idx === question.missingIndex) {
             return (
               <span key={idx} className={`px-2 py-1 md:px-4 md:py-2 font-bold rounded-xl text-xl md:text-3xl lg:text-4xl border-2 flex items-center justify-center min-w-[50px] min-h-[50px] md:min-w-[70px] md:min-h-[70px]
                  ${lastAnswer !== undefined && lastAnswer !== null ? 'text-blue-600 border-blue-400 bg-blue-50' : (inputValue ? 'text-blue-600 border-blue-300 bg-white' : 'text-gray-300 border-dashed border-gray-300')}
               `}>
                 {question.subType === 'shapes' ? (lastAnswer !== undefined && lastAnswer !== null ? getShapeEmoji(String(lastAnswer)) : '?') : (lastAnswer !== undefined && lastAnswer !== null ? lastAnswer : (inputValue || '?'))}
               </span>
             );
          }
          if (p === '+' || p === '-') {
            return <span key={idx} className="text-slate-400 font-medium text-xl md:text-2xl lg:text-3xl">{p}</span>;
          }
          if (question.subType === 'shapes') {
            return <span key={idx} className="text-3xl md:text-4xl drop-shadow-sm">{getShapeEmoji(String(p))}</span>;
          }
          return <span key={idx} className="text-slate-800 bg-rose-50 px-2 py-1 md:px-3 md:py-1 rounded-xl shadow-sm text-xl md:text-3xl lg:text-4xl font-bold">{p}</span>;
        })}
      </div>
    );
  };

  const renderMiniScale = (premise: {left: string[], right: string[]}, index: number) => {
    return (
      <div key={index} className="flex flex-col items-center w-full max-w-sm mx-auto mb-4 scale-75 md:scale-90 origin-bottom">
        <div className="w-full flex items-end justify-between relative px-2 pb-2">
            <div className="flex flex-col items-center z-10 w-1/2">
                <div className="flex items-center justify-center gap-1 mb-1 min-h-[40px]">
                    {premise.left.map((p, idx) => (
                         <span key={idx} className="text-3xl drop-shadow-sm">{p === '+' ? '+' : getShapeEmoji(p)}</span>
                    ))}
                </div>
                <div className="w-24 h-3 bg-slate-300 rounded-full border-t border-slate-200"></div>
                <div className="w-1 h-8 bg-slate-400"></div>
            </div>
            <div className="flex flex-col items-center z-10 w-1/2">
                <div className="flex items-center justify-center gap-1 mb-1 min-h-[40px]">
                    {premise.right.map((p, idx) => (
                         <span key={idx} className="text-3xl drop-shadow-sm">{p === '+' ? '+' : getShapeEmoji(p)}</span>
                    ))}
                </div>
                <div className="w-24 h-3 bg-slate-300 rounded-full border-t border-slate-200"></div>
                <div className="w-1 h-8 bg-slate-400"></div>
            </div>
            <div className="absolute bottom-10 left-6 right-6 h-2 bg-amber-600 rounded-full z-0"></div>
        </div>
        <div className="flex flex-col items-center -mt-10 z-0 relative">
            <div className="w-3 h-3 bg-amber-800 rounded-full z-10"></div>
            <div className="w-0 h-0 border-l-[20px] border-l-transparent border-r-[20px] border-r-transparent border-b-[40px] border-b-amber-500"></div>
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col items-center justify-center w-full h-full gap-2">
      <p className="text-lg md:text-xl font-semibold text-gray-600 mb-2">{question.promptText}</p>
      
      {/* Render Premises (Mini Scales) */}
      {question.premises && question.premises.length > 0 && (
          <div className="flex flex-wrap justify-center gap-4 w-full">
              {question.premises.map((p, idx) => renderMiniScale(p, idx))}
          </div>
      )}

      {/* Visual Seesaw / Balancing Scale */}
      <div className="flex flex-col items-center w-full max-w-3xl mt-4">
        {/* Scale beam */}
        <div className="w-full flex items-end justify-between relative px-8 pb-4">
            
            {/* Left Pan */}
            <div className="flex flex-col items-center z-10 w-1/2">
                <div className="flex items-center justify-center gap-3 mb-2 min-h-[80px]">
                    {renderSide(question.leftParts || [], question.missingSide === 'left')}
                </div>
                <div className="w-48 h-6 bg-slate-300 rounded-full border-t-2 border-slate-200 shadow-md"></div>
                <div className="w-2 h-16 bg-slate-400"></div>
            </div>

            {/* Right Pan */}
            <div className="flex flex-col items-center z-10 w-1/2">
                <div className="flex items-center justify-center gap-3 mb-2 min-h-[80px]">
                    {renderSide(question.rightParts || [], question.missingSide === 'right')}
                </div>
                <div className="w-48 h-6 bg-slate-300 rounded-full border-t-2 border-slate-200 shadow-md"></div>
                <div className="w-2 h-16 bg-slate-400"></div>
            </div>

            {/* Connecting Beam */}
            <div className="absolute bottom-20 left-12 right-12 h-4 bg-amber-600 rounded-full shadow-md z-0"></div>
        </div>

        {/* Fulcrum base */}
        <div className="flex flex-col items-center -mt-20 z-0 relative">
            {/* Pivot pin */}
            <div className="w-6 h-6 bg-amber-800 rounded-full z-10 border-2 border-amber-900 shadow-inner"></div>
            {/* Base triangle */}
            <div className="w-0 h-0 border-l-[40px] border-l-transparent border-r-[40px] border-r-transparent border-b-[80px] border-b-amber-500 shadow-lg filter drop-shadow-md"></div>
        </div>
      </div>

      <div className="mt-8 w-full max-w-lg">
        {question.subType === 'shapes' ? (
             <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
                {!isInputDisabled && question.options?.map((opt, i) => (
                    <button
                        key={opt.id}
                        onClick={() => { if(!isInputDisabled) onAnswer(opt.content); }}
                        disabled={isInputDisabled}
                        className={`p-4 rounded-xl shadow-md font-bold text-4xl transition-transform hover:scale-105 active:scale-95 flex items-center justify-center flex-col gap-2 min-h-[80px] bg-white border-2 border-slate-200`}
                    >
                        <span className="flex gap-2 flex-wrap items-center justify-center">{getShapeEmoji(opt.content)}</span>
                    </button>
                ))}
            </div>
        ) : (
            <div className="max-w-sm mx-auto">
                {!isInputDisabled && <CustomNumpad onInput={handleNumpadInput} onDelete={handleNumpadDelete} onEnter={handleSubmit} />}
            </div>
        )}
      </div>
    </div>
  );
};

export default BalancingEquationDisplay;
