import React from 'react';
import { MissingSignQuestion } from '../../../types';
import { theme } from '../../config/theme';
import { QuestionComponentProps } from './QuestionProps';
import { useAudio } from '../../contexts/AudioContext';

const MissingSignDisplay: React.FC<QuestionComponentProps<MissingSignQuestion>> = ({ question, onAnswer, disabled, lastAnswer }) => {
  const { playSound } = useAudio();

  const handleOptionClick = (option: string) => {
    if (disabled) return;
    playSound('BUTTON_CLICK');
    onAnswer(option);
  };

  const numClasses = `${theme.fontSizes.mathOperand} font-bold ${theme.colors.text.operand}`;
  const missingBoxClasses = `${theme.inputs.answerDisplayBox} text-3xl font-bold flex items-center justify-center border-dashed border-2 px-6 py-4`;

  return (
    <div className="w-full flex flex-col items-center justify-center gap-y-8 md:gap-y-12">
      <p className="text-xl md:text-2xl font-semibold text-gray-600 mb-2">{question.promptText}</p>
      
      <div className="flex items-center justify-center space-x-2 md:space-x-4 lg:space-x-6">
        <span className={numClasses}>{question.operand1}</span>
        <div className={missingBoxClasses}>
          {disabled ? (
            <span className={theme.colors.text.operator}>{lastAnswer || question.rightAnswer}</span>
          ) : (
            <span className="text-gray-300">?</span>
          )}
        </div>
        <span className={numClasses}>{question.operand2}</span>
        <span className={`${theme.fontSizes.mathOperator} font-semibold ${theme.colors.text.operator}`}>=</span>
        <span className={numClasses}>{question.result}</span>
      </div>

      <div className="grid grid-cols-2 gap-4 md:gap-6 w-full max-w-sm mt-4">
        {question.options.map(opt => (
          <button
            key={opt}
            onClick={() => handleOptionClick(opt)}
            disabled={disabled}
            className={`${theme.buttons.base} ${theme.buttons.mathOption} text-4xl font-black py-4
                        ${disabled && opt === question.rightAnswer ? `${theme.buttons.optionCorrect} ring-4 ${theme.colors.border.answerCorrect}` :
                          disabled && String(lastAnswer) === opt ? `${theme.buttons.optionIncorrect} ring-4 ${theme.colors.border.answerIncorrect}` :
                          theme.buttons.optionDefault}`}
          >
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
};

export default MissingSignDisplay;
