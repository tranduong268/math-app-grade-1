import React, { useState, useEffect, useCallback } from 'react';
import { NumberPyramidQuestion } from '../../../types';
import CustomNumpad from '../shared/CustomNumpad';
import { theme } from '../../config/theme';

interface Props {
  question: NumberPyramidQuestion;
  onAnswer: (answer: string) => void;
  disabled: boolean;
  lastAnswer?: string | number | boolean | string[] | null;
}

const NumberPyramidDisplay: React.FC<Props> = ({ question, onAnswer, disabled, lastAnswer }) => {
  const { pyramidData } = question;
  
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [activeCell, setActiveCell] = useState<{r: number, c: number} | null>(null);

  // Initialize selected cell
  useEffect(() => {
    setInputs({});
    // Find first missing cell
    for (let r = 0; r < pyramidData.length; r++) {
      for (let c = 0; c < pyramidData[r].length; c++) {
        if (pyramidData[r][c].isMissing) {
          setActiveCell({r, c});
          return;
        }
      }
    }
  }, [pyramidData, question.id]);

  const handleNumpadInput = useCallback((num: string) => {
    if (disabled || !activeCell) return;
    setInputs(prev => {
      const key = `${activeCell.r}_${activeCell.c}`;
      const current = prev[key] || '';
      return { ...prev, [key]: current.length < 2 ? current + num : current };
    });
  }, [disabled, activeCell]);

  const handleNumpadDelete = useCallback(() => {
    if (disabled || !activeCell) return;
    setInputs(prev => {
      const key = `${activeCell.r}_${activeCell.c}`;
      return { ...prev, [key]: (prev[key] || '').slice(0, -1) };
    });
  }, [disabled, activeCell]);

  const handleSubmit = useCallback(() => {
    if (disabled) return;
    onAnswer(JSON.stringify(inputs));
  }, [disabled, inputs, onAnswer]);

  // Support physical keyboard
  useEffect(() => {
    if (disabled) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key >= '0' && event.key <= '9') handleNumpadInput(event.key);
      else if (event.key === 'Backspace') handleNumpadDelete();
      else if (event.key === 'Enter') { event.preventDefault(); handleSubmit(); }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [disabled, handleNumpadInput, handleNumpadDelete, handleSubmit]);

  const isNumpadDisabled = disabled || (lastAnswer !== undefined && lastAnswer !== null);

  return (
    <div className="flex flex-col items-center justify-center w-full h-full gap-6">
      <p className="text-xl md:text-2xl font-semibold text-gray-600 mb-2">{question.promptText}</p>
      <div className="flex flex-col items-center gap-2">
        {(question.variant === 'subtraction' ? [...pyramidData].reverse() : pyramidData).map((row, originalR) => {
          const r = question.variant === 'subtraction' ? pyramidData.length - 1 - originalR : originalR;
          return (
            <div key={r} className="flex flex-row justify-center gap-2">
              {row.map((cell, c) => {
                const cellKey = `${r}_${c}`;
                const val = inputs[cellKey] || '';
                const isActive = activeCell?.r === r && activeCell?.c === c;

                const baseBg = question.variant === 'subtraction' ? 'bg-sky-100/80' : 'bg-orange-100/80';
                const ringColor = question.variant === 'subtraction' ? 'ring-blue-400 border-blue-500' : 'ring-pink-400 border-pink-500';

                return (
                  <button
                    key={c}
                    onClick={() => { if (cell.isMissing && !disabled) setActiveCell({r, c}); }}
                    disabled={!cell.isMissing || disabled}
                    className={`
                      w-12 h-10 sm:w-16 sm:h-12 border-2 flex items-center justify-center
                      font-bold text-xl sm:text-2xl transition-all
                      ${cell.isMissing ? 'bg-white cursor-pointer' : `${baseBg} cursor-default shadow-inner`}
                      ${isActive ? `ring-4 ${ringColor} scale-110 z-10` : 'border-slate-400'}
                    `}
                  >
                    {cell.isMissing ? (
                       <span className={val ? 'text-blue-600' : 'text-gray-300 animate-pulse'}>
                         {val || '?'}
                       </span>
                    ) : (
                      <span className="text-slate-800">{cell.value}</span>
                    )}
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>

      <div className="w-full max-w-sm shrink-0">
        <CustomNumpad 
          onInput={handleNumpadInput} 
          onDelete={handleNumpadDelete} 
          onEnter={handleSubmit} 
          disabled={isNumpadDisabled} 
        />
        <p className="text-center text-sm text-gray-500 mt-2 font-medium">Bấm OK để nộp bài nhé!</p>
      </div>
    </div>
  );
};

export default NumberPyramidDisplay;
