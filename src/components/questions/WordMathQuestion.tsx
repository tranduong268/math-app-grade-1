import React, { useState, useEffect } from 'react';
import { WordMathQuestion } from '../../../types';
import { QuestionComponentProps } from './QuestionProps';
import { theme } from '../../config/theme';

import CustomNumpad from '../shared/CustomNumpad';

const WordMathQuestionDisplay: React.FC<QuestionComponentProps<WordMathQuestion>> = ({
    question,
    onAnswer,
    disabled,
    lastAnswer
}) => {
    const [inputValue, setInputValue] = useState("");

    // Reset input value when question changes
    useEffect(() => {
        setInputValue("");
    }, [question.id]);

    // Use lastAnswer to populate if applicable
    useEffect(() => {
        if (lastAnswer !== undefined && typeof lastAnswer === 'number') {
            setInputValue(lastAnswer.toString());
        }
    }, [lastAnswer]);

    // Basic multiple choice rendering based on the answer
    // For advanced interaction, we could expand this later.

    const generateOptions = () => {
        let options = [question.answer];
        
        switch (question.subType) {
            case 'addition':
                options.push(Math.abs(question.numbers[0] - question.numbers[1]));
                options.push(question.numbers[0] + question.numbers[1] + 1);
                break;
            case 'subtraction':
                options.push(question.numbers[0] + question.numbers[1]);
                options.push(Math.max(0, question.numbers[0] - question.numbers[1] - 1));
                break;
            case 'comparison':
                options.push(question.numbers[0]);
                options.push(question.numbers[0] + question.numbers[1] * 2);
                break;
            case 'advanced':
                options.push(question.answer + 1);
                options.push(Math.max(0, question.answer - 1));
                break;
        }
        
        // Remove duplicates and keep it to 3
        options = Array.from(new Set(options));
        while(options.length < 3) {
            const fake = question.answer + Math.floor(Math.random() * 5) + 1;
            if (!options.includes(fake)) options.push(fake);
        }
        
        return options.sort((a,b) => a - b);
    };

    const options = React.useMemo(generateOptions, [question.answer]);

    return (
        <div className="flex flex-col items-center w-full max-w-3xl mx-auto space-y-6">
            <div className="bg-white/80 p-6 rounded-2xl shadow-sm border border-slate-100 max-w-2xl relative">
                <span className="absolute -top-4 text-4xl transform -rotate-12">📝</span>
                <h2 className={`font-medium text-slate-800 text-xl md:text-2xl text-center leading-relaxed whitespace-pre-wrap`}>
                    {question.story}
                </h2>
            </div>
            
            {question.interactivePhase === 'summary' && question.summaryData && (
                <div className="bg-amber-50 p-5 border border-amber-200/50 rounded-2xl w-full max-w-md shadow-sm transform hover:-translate-y-1 transition-transform">
                    <p className="text-lg text-amber-800 font-semibold mb-3 border-b border-amber-200 pb-2">Tóm tắt:</p>
                    <ul className="space-y-3 font-medium text-slate-700">
                        <li className="flex justify-between items-center">
                            <span>{question.summaryData.label1}</span>
                            <span className="font-bold text-sky-600 text-xl bg-white px-3 py-1 rounded-lg shadow-sm">{question.summaryData.val1}</span>
                        </li>
                        <li className="flex justify-between items-center">
                            <span>{question.summaryData.label2}</span>
                            <span className="font-bold text-emerald-600 text-xl bg-white px-3 py-1 rounded-lg shadow-sm">{question.summaryData.val2}</span>
                        </li>
                        <li className="flex justify-between items-center pt-2 border-t border-amber-200 font-bold">
                            <span className="text-rose-600">{question.summaryData.labelResult}</span>
                            <span className="text-rose-500 text-xl">?</span>
                        </li>
                    </ul>
                </div>
            )}
            
            {question.interactivePhase === 'equation' && question.buildEquationObj && question.subType !== 'advanced' && (
                 <div className="bg-gradient-to-r from-sky-50 to-indigo-50 p-6 rounded-2xl w-full text-center max-w-md shadow-sm border border-sky-100">
                    <p className="font-semibold text-sky-800 mb-3">Thử đặt phép tính này nhé:</p>
                    <div className="text-3xl font-bold tracking-wider text-slate-700 bg-white p-3 rounded-xl shadow-sm inline-block">
                        {question.buildEquationObj.expected.map((part, idx) => typeof part === 'number' ? <span key={`eq-${idx}`} className="text-indigo-600">{part}</span> : <span key={`eq-${idx}`} className="text-slate-400 mx-2">{part}</span>)}
                    </div>
                 </div>
            )}

            <div className="pt-4 w-full">
                <p className="text-center font-medium text-slate-500 mb-4 animate-pulse">
                    {question.blanks && question.blanks.length > 0 ? "Bé hãy bấm số để trả lời nhé:" : "Chọn đáp án đúng:"}
                </p>
                {question.blanks && question.blanks.length > 0 ? (
                    <div className="flex flex-col items-center w-full max-w-sm mx-auto">
                        <div className={`w-full text-center text-5xl font-bold py-6 px-4 mb-6 border-4 rounded-2xl shadow-inner min-h-[100px] flex items-center justify-center tracking-widest
                            ${lastAnswer !== undefined ? (lastAnswer === question.answer ? 'border-green-500 bg-green-50 text-green-700' : 'border-red-500 bg-red-50 text-red-700') : 'border-sky-300 bg-slate-50 text-slate-800'}
                            ${disabled ? 'opacity-90' : ''}
                        `}>
                            {inputValue !== "" ? inputValue : <span className="text-slate-300">?</span>}
                        </div>
                        
                        {!disabled && (
                            <div className="w-full mt-4">
                                <CustomNumpad
                                    onInput={(num) => setInputValue(prev => prev.length < 3 ? prev + num : prev)}
                                    onDelete={() => setInputValue(prev => prev.slice(0, -1))}
                                    onEnter={inputValue !== "" ? () => onAnswer(parseInt(inputValue, 10)) : undefined}
                                />
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="flex flex-row flex-wrap gap-4 w-full justify-center">
                    {options.map((opt) => (
                        <button
                            key={opt}
                            onClick={() => onAnswer(opt)}
                            disabled={disabled}
                            className={`py-4 px-8 text-2xl md:text-3xl font-bold rounded-2xl shadow-md transition-all
                                ${lastAnswer !== undefined && lastAnswer === opt ? (opt === question.answer ? 'bg-green-500 text-white border-green-600' : 'bg-red-500 text-white border-red-600') : 'bg-white hover:bg-sky-50 text-sky-700 border-2 border-sky-200'}
                                 ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:scale-105 active:scale-95'}
                            `}
                        >
                            {opt}
                        </button>
                    ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default WordMathQuestionDisplay;
