import React, { useState, useEffect, useCallback } from 'react';
import { NumberBondQuestion as NumberBondQuestionType } from '../../../types';
import CustomNumpad from '../shared/CustomNumpad';

interface Props {
  question: NumberBondQuestionType;
  onAnswer: (answer: number) => void;
  disabled: boolean;
  lastAnswer?: number | string | boolean | string[] | null;
}

const NumberBondQuestion: React.FC<Props> = ({ question, onAnswer, disabled, lastAnswer }) => {
  const { total, part1, part2, missing } = question;
  const [inputValue, setInputValue] = useState('');

  // Reset internal state when a new question arrives
  useEffect(() => {
    setInputValue('');
  }, [question.id]);

  const handleNumpadInput = useCallback((num: string) => {
    if (disabled) return;
    setInputValue((prev) => (prev.length < 2 ? prev + num : prev));
  }, [disabled]);

  const handleNumpadDelete = useCallback(() => {
    if (disabled) return;
    setInputValue((prev) => prev.slice(0, -1));
  }, [disabled]);

  const handleSubmit = useCallback(() => {
    if (disabled || inputValue.trim() === '') return;
    onAnswer(parseInt(inputValue, 10));
  }, [disabled, inputValue, onAnswer]);
  
  // Also support physical keyboard matching MathQuestion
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

  // SVG dimensions
  const SVG_WIDTH = 200;
  const SVG_HEIGHT = 200;
  const TOP_CX = 100;
  const TOP_CY = 40;
  const TOP_R = 30;
  
  const BL_X = 20;
  const BL_Y = 120;
  const BR_X = 120;
  const BR_Y = 120;
  const RECT_SIZE = 60;
  
  return (
    <div className="flex flex-col items-center justify-center w-full h-full">
      <div className="relative mb-8 w-64 h-64 sm:w-80 sm:h-80 flex justify-center items-center">
        <svg 
          viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`} 
          className="w-full h-full overflow-visible"
        >
          {/* NÉT NỐI */}
          <line 
            x1={TOP_CX} 
            y1={TOP_CY + TOP_R} 
            x2={BL_X + RECT_SIZE / 2} 
            y2={BL_Y} 
            stroke="black" 
            strokeWidth="3" 
          />
          <line 
            x1={TOP_CX} 
            y1={TOP_CY + TOP_R} 
            x2={BR_X + RECT_SIZE / 2} 
            y2={BR_Y} 
            stroke="black" 
            strokeWidth="3" 
          />

          {/* HÌNH TRÒN TRÊN (TOTAL) */}
          <circle 
            cx={TOP_CX} 
            cy={TOP_CY} 
            r={TOP_R} 
            fill="white" 
            stroke="black" 
            strokeWidth="3" 
          />
          {missing !== 'total' ? (
            <text 
              x={TOP_CX} 
              y={TOP_CY} 
              textAnchor="middle" 
              dominantBaseline="central" 
              fontSize="28" 
              fontWeight="bold" 
              fill="black"
            >
              {total}
            </text>
          ) : (
            <text 
              x={TOP_CX} 
              y={TOP_CY} 
              textAnchor="middle" 
              dominantBaseline="central" 
              fontSize="28" 
              fontWeight="bold" 
              fill={inputValue ? "blue" : "red"}
            >
              {inputValue || '?'}
            </text>
          )}

          {/* HÌNH VUÔNG TRÁI (PART 1) */}
          <rect 
            x={BL_X} 
            y={BL_Y} 
            width={RECT_SIZE} 
            height={RECT_SIZE} 
            fill="white" 
            stroke="black" 
            strokeWidth="3" 
          />
          {missing !== 'part1' ? (
             <text 
              x={BL_X + RECT_SIZE / 2} 
              y={BL_Y + RECT_SIZE / 2} 
              textAnchor="middle" 
              dominantBaseline="central" 
              fontSize="28" 
              fontWeight="bold" 
              fill="black"
            >
              {part1}
            </text>
          ) : (
            <text 
              x={BL_X + RECT_SIZE / 2} 
              y={BL_Y + RECT_SIZE / 2} 
              textAnchor="middle" 
              dominantBaseline="central" 
              fontSize="28" 
              fontWeight="bold" 
              fill={inputValue ? "blue" : "red"}
            >
              {inputValue || '?'}
            </text>
          )}

          {/* HÌNH VUÔNG PHẢI (PART 2) */}
          <rect 
            x={BR_X} 
            y={BR_Y} 
            width={RECT_SIZE} 
            height={RECT_SIZE} 
            fill="white" 
            stroke="black" 
            strokeWidth="3" 
          />
          {missing !== 'part2' ? (
             <text 
              x={BR_X + RECT_SIZE / 2} 
              y={BR_Y + RECT_SIZE / 2} 
              textAnchor="middle" 
              dominantBaseline="central" 
              fontSize="28" 
              fontWeight="bold" 
              fill="black"
            >
              {part2}
            </text>
          ) : (
            <text 
              x={BR_X + RECT_SIZE / 2} 
              y={BR_Y + RECT_SIZE / 2} 
              textAnchor="middle" 
              dominantBaseline="central" 
              fontSize="28" 
              fontWeight="bold" 
              fill={inputValue ? "blue" : "red"}
            >
              {inputValue || '?'}
            </text>
          )}

        </svg>
      </div>

      <div className="w-full max-w-sm shrink-0">
        <CustomNumpad onInput={handleNumpadInput} onDelete={handleNumpadDelete} onEnter={handleSubmit} disabled={isNumpadDisabled} />
      </div>
    </div>
  );
};

export default NumberBondQuestion;
