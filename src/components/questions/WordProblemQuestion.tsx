import React from 'react';
import { WordProblemQuestion } from '../../../types';
import CustomNumpad from '../shared/CustomNumpad';

interface Props {
  question: WordProblemQuestion;
  onAnswer: (answer: number) => void;
  disabled: boolean;
  lastAnswer?: string | number | boolean | string[] | null;
}

const WordProblemDisplay: React.FC<Props> = ({ question, onAnswer, disabled, lastAnswer }) => {
  const isInputDisabled = disabled || (lastAnswer !== undefined && lastAnswer !== null);

  const [inputValue, setInputValue] = React.useState('');
  
  React.useEffect(() => { setInputValue(''); }, [question.id]);
  const handleNumpadInput = (num: string) => { if (!isInputDisabled) setInputValue(prev => prev.length < 3 ? prev + num : prev); };
  const handleNumpadDelete = () => { if (!isInputDisabled) setInputValue(prev => prev.slice(0, -1)); };
  const handleSubmit = () => { if (!isInputDisabled && inputValue !== '') onAnswer(parseInt(inputValue, 10)); };

  // We can optionally animate the text here to make it more engaging for kids
  return (
    <div className="flex flex-col items-center justify-center w-full h-full gap-8">
      <p className="text-xl md:text-2xl font-semibold text-sky-600 mb-2">{question.promptText}</p>
      
      <div className="w-full max-w-2xl bg-amber-50 rounded-3xl p-6 md:p-10 shadow-inner border border-amber-200">
        <p className="text-2xl md:text-4xl text-slate-800 leading-relaxed font-medium">
          {question.text}
        </p>
      </div>

      <div className="flex flex-row items-center justify-center gap-4 text-3xl md:text-4xl font-bold">
         <span className="text-slate-600">Đáp án:</span>
         <span className={`px-6 py-3 rounded-2xl border-2 ${lastAnswer !== undefined && lastAnswer !== null ? 'bg-blue-100 text-blue-700 border-blue-400' : (inputValue ? 'bg-white text-blue-600 border-blue-300' : 'bg-white border-dashed border-slate-300 text-slate-400')}`}>
            {lastAnswer !== undefined && lastAnswer !== null ? lastAnswer : (inputValue || '?')}
         </span>
      </div>

      <div className="mt-4 w-full max-w-sm">
        {!isInputDisabled && <CustomNumpad onInput={handleNumpadInput} onDelete={handleNumpadDelete} onEnter={handleSubmit} />}
      </div>
    </div>
  );
};

export default WordProblemDisplay;
