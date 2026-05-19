import React, { useState, useEffect } from 'react';
import { MeasurementQuestion } from '../../../types';
import { QuestionComponentProps } from './QuestionProps';
import { theme } from '../../config/theme';

import CustomNumpad from '../shared/CustomNumpad';

const MeasurementQuestionDisplay: React.FC<QuestionComponentProps<MeasurementQuestion>> = ({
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

    // Use lastAnswer to populate if applicable (though typically read-only at that point)
    useEffect(() => {
        if (lastAnswer !== undefined && typeof lastAnswer === 'number') {
            setInputValue(lastAnswer.toString());
        }
    }, [lastAnswer]);

    // Simplistic drawing representation
    const renderVisual = () => {
        if (question.subType === 'length') {
            const numSegments = question.measureData.rulerEnd || 10;
            return (
                <div className="relative w-full max-w-lg mb-8 mt-4 pt-8">
                    {/* Ruler and Object wrapper */}
                    <div className="relative w-full">
                        {/* Object above ruler */}
                        <div 
                            className="absolute bottom-14 h-4 bg-red-400 rounded-sm transition-all"
                            style={{
                                left: `calc(${(question.measureData.rulerStart || 0) / numSegments * 100}%)`,
                                width: `calc(${(question.measureData.objectLength || 0) / numSegments * 100}%)`
                            }}
                        ></div>
                        {/* Ruler */}
                        <div className="w-full flex flex-row border-t-4 border-yellow-500 bg-yellow-200 relative h-12 rounded-sm shadow-inner overflow-visible border-x-2 border-x-yellow-700">
                            {Array.from({length: numSegments}).map((_, i) => (
                                <div 
                                    key={i} 
                                    className="flex-1 relative flex flex-col justify-end"
                                >
                                    <div className="absolute right-0 bottom-0 bg-yellow-700" style={{ width: '2px', height: (i + 1) % 10 === 0 ? '100%' : (i + 1) % 5 === 0 ? '70%' : '40%', right: '-1px' }}></div>
                                    <span className={`absolute -bottom-6 translate-x-1/2 -right-[1px] text-xs font-bold ${((i + 1) % 5 === 0 || (i + 1) === numSegments) ? 'text-yellow-900 z-10' : 'text-transparent md:text-yellow-800'}`}>
                                        {i + 1}
                                    </span>
                                </div>
                            ))}
                            {/* 0 Label */}
                            <span className="absolute -bottom-6 left-0 -translate-x-1/2 text-xs font-bold text-yellow-900 z-10">0</span>
                        </div>
                    </div>
                </div>
            )
        } else if (question.subType === 'weight') {
             return (
                 <div className="relative w-full max-w-md h-48 mb-6 mt-4 flex items-center justify-center">
                    {/* Scale base */}
                    <div className="absolute bottom-0 w-32 h-6 bg-gray-500 rounded-t-lg"></div>
                    <div className="absolute bottom-6 w-4 h-32 bg-gray-600"></div>
                    {/* Scale arm */}
                    <div className="absolute top-10 w-64 h-2 bg-gray-700 rounded-full"></div>
                    
                    {/* Left pan */}
                    <div className="absolute top-12 left-6 flex flex-col items-center">
                       <div className="text-4xl sm:text-5xl mb-1 filter drop-shadow-md flex flex-wrap max-w-[80px] justify-center leading-none">{question.measureData.leftItemEmoji || '🍉'}</div>
                       <div className="w-20 h-2 bg-gray-400"></div>
                       {/* strings connecting pan to arm */}
                       <div className="absolute bottom-2 left-0 w-0.5 h-16 bg-gray-300 transform -rotate-12 translate-y-1"></div>
                       <div className="absolute bottom-2 right-0 w-0.5 h-16 bg-gray-300 transform rotate-12 translate-y-1"></div>
                    </div>
                    {/* Right pan */}
                    <div className="absolute top-12 right-6 flex flex-col items-center">
                       <div className="flex gap-1 justify-center flex-wrap w-24 mb-1 h-12 items-end">
                          <div className="bg-sky-200 border-2 border-sky-400 font-bold p-1 rounded min-w-[40px] text-center shadow text-lg leading-none flex items-center justify-center">
                              <span>{question.measureData.rightWeight}<span className="text-xs ml-0.5 font-normal">kg</span></span>
                          </div>
                       </div>
                       <div className="w-20 h-2 bg-gray-400"></div>
                       {/* strings connecting pan to arm */}
                       <div className="absolute bottom-2 left-2 w-0.5 h-16 bg-gray-300 transform -rotate-12 translate-y-1"></div>
                       <div className="absolute bottom-2 right-2 w-0.5 h-16 bg-gray-300 transform rotate-12 translate-y-1"></div>
                    </div>
                 </div>
             )
        } else if (question.subType === 'height') {
            const numSegments = question.measureData.rulerEnd || 10;
            return (
                <div className="relative flex items-end h-[240px] mb-6 mt-4 max-w-xs mx-auto px-4 pb-2 border-b-2 border-slate-300">
                    {/* Building/Object */}
                    <div 
                        className="w-20 mr-8 bg-sky-200 border-[3px] border-b-0 border-sky-600 rounded-t-md relative overflow-hidden flex-none z-10 shadow-sm"
                        style={{ height: `${(question.measureData.objectLength || 0) / numSegments * 100}%` }}
                    >
                        {/* Windows */}
                        <div className="absolute inset-2 grid grid-cols-2 gap-2 auto-rows-max h-full">
                             {Array.from({length: 10}).map((_, i) => (
                                 <div key={i} className="bg-yellow-100 rounded-sm h-4 shadow-inner"></div>
                             ))}
                        </div>
                    </div>
                    {/* Vertical Ruler */}
                    <div className="w-12 h-full flex-none flex flex-col-reverse bg-yellow-200 relative shadow-inner border-x-2 border-x-yellow-700">
                        {Array.from({length: numSegments}).map((_, i) => (
                            <div 
                                key={i} 
                                className="flex-1 relative border-b-0" 
                            >
                                <div className="absolute top-0 left-0 bg-yellow-700" style={{ height: '2px', width: (i + 1) % 5 === 0 ? '100%' : '50%' }}></div>
                                <span className={`absolute -left-6 -translate-y-[1px] top-0 text-xs font-bold leading-none ${((i + 1) % 5 === 0 || (i + 1) === numSegments) ? 'text-yellow-900 z-10' : 'text-transparent md:text-yellow-800'}`}>
                                    {i + 1}
                                </span>
                            </div>
                        ))}
                        {/* 0 Label */}
                        <span className="absolute -left-6 bottom-0 translate-y-1/2 text-xs font-bold leading-none text-yellow-900 z-10">0</span>
                    </div>
                </div>
            )
        } else if (question.subType === 'capacity') {
            const maxCap = question.measureData.maxCapacity || 10;
            const level = question.measureData.waterLevel || 5;
            return (
                <div className="relative flex justify-center h-56 mb-6 mt-4">
                    {/* Jug */}
                    <div className="w-32 h-48 border-4 border-t-0 border-slate-300 rounded-b-xl relative bg-slate-50 flex items-end justify-center">
                        {/* Water level */}
                        <div 
                            className="w-full bg-blue-400 opacity-80 transition-all rounded-b-lg"
                            style={{ height: `${(level / maxCap) * 100}%` }}
                        ></div>
                        {/* Markers - placed exactly via percentages */}
                        {Array.from({length: maxCap + 1}).map((_, i) => (
                            <div 
                                key={i} 
                                className="absolute left-0 right-0 flex items-center"
                                style={{ bottom: `${(i / maxCap) * 100}%` }}
                            >
                                <div className={`h-px bg-slate-400 ${i % 5 === 0 ? 'w-1/3' : 'w-1/6'}`}></div>
                                {i > 0 && i % 2 === 0 && <span className="text-xs absolute left-1/3 text-slate-500 ml-2 font-medium">{i}</span>}
                            </div>
                        ))}
                    </div>
                </div>
            )
        } else if (question.subType === 'temperature') {
            const maxTemp = 50;
            const minTemp = 0;
            const tempVal = question.measureData.temperatureValue || 0;
            const percentage = ((tempVal - minTemp) / (maxTemp - minTemp)) * 100;
            return (
                <div className="relative flex justify-center h-64 mb-6 mt-4">
                    <div className="relative w-16 h-full flex flex-col items-center">
                        {/* Thermometer Tube */}
                        <div className="w-6 h-full bg-slate-50 border-4 border-slate-300 rounded-t-full pb-8 z-10 relative shadow-inner flex flex-col justify-end">
                            {/* Inner Scale Container for fluid and lines */}
                            <div className="relative w-full overflow-hidden rounded-t-sm" style={{ height: 'calc(100% - 0.5rem)', marginBottom: '0.5rem' }}>
                                 {/* Fluid */}
                                <div 
                                    className="absolute bottom-0 left-0 right-0 bg-red-500 transition-all"
                                    style={{ height: `${percentage}%` }}
                                ></div>
                                {/* Lines */}
                                {Array.from({length: 11}).map((_, i) => (
                                    <div key={i} className="absolute left-0 right-0 flex items-center" style={{ bottom: `${(i / 10) * 100}%` }}>
                                        <div className="w-1/2 rounded-r-full bg-slate-600" style={{ height: i % 2 === 0 ? '2px' : '1px' }}></div>
                                    </div>
                                ))}
                            </div>
                        </div>
                        {/* Bulb */}
                        <div className="absolute bottom-0 w-12 h-12 bg-red-500 border-4 border-slate-300 rounded-full z-0 shadow-md"></div>
                        
                        {/* Scale Numbers Container */}
                        <div className="absolute right-0 translate-x-12 top-0 bottom-8 flex flex-col-reverse justify-between py-2 z-20" style={{ height: 'calc(100% - 3.5rem)', marginBottom: '2.5rem' }}>
                             {Array.from({length: 11}).map((_, i) => (
                                 <div key={i} className="flex items-center w-full" style={{ position: 'absolute', bottom: `${(i / 10) * 100}%`, transform: 'translateY(50%)' }}>
                                    {i % 2 === 0 && <span className="text-sm font-bold text-slate-500">{i * 5}</span>}
                                 </div>
                             ))}
                        </div>
                    </div>
                </div>
            )
        } else if (question.subType === 'conversion') {
            return (
                <div className="flex items-center justify-center space-x-4 md:space-x-8 h-40 my-6 bg-slate-50 rounded-[2rem] w-full max-w-md mx-auto shadow-inner border-[3px] border-slate-100 p-6">
                    <div className="flex flex-col items-center justify-center bg-white px-6 py-4 rounded-2xl shadow-sm border border-slate-100 transform -rotate-2 min-w-[100px]">
                        <span className="text-4xl font-black text-indigo-600 leading-none">{question.measureData.conversionFrom}</span>
                        <span className="text-sm font-bold text-slate-400 mt-2 uppercase tracking-wide">{question.measureData.conversionFromUnit}</span>
                    </div>
                    
                    <div className="text-slate-300 transform scale-150 relative">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                        </svg>
                    </div>

                    <div className="flex flex-col items-center justify-center bg-white px-6 py-4 rounded-2xl shadow-sm border border-slate-100 transform rotate-2 min-w-[100px]">
                        <span className="text-4xl font-black text-rose-500 leading-none">?</span>
                        <span className="text-sm font-bold text-slate-400 mt-2 uppercase tracking-wide">{question.measureData.conversionToUnit}</span>
                    </div>
                </div>
            );
        }

        return null;
    }

    return (
        <div className="flex flex-col items-center w-full mx-auto space-y-6">
            <h2 className={`font-bold ${theme.colors.text.accent} text-xl md:text-2xl text-center leading-relaxed whitespace-pre-wrap`}>
                {question.promptText}
            </h2>
            
            {renderVisual()}

            <div className="pt-4 w-full">
                <p className="text-center font-medium text-slate-500 mb-4 animate-pulse">
                    {question.blanks && question.blanks.length > 0 ? `Bé hãy bấm số để trả lời nhé (đơn vị: ${question.unit}):` : "Chọn đáp án đúng:"}
                </p>
                {question.blanks && question.blanks.length > 0 ? (
                    <div className="flex flex-col items-center w-full max-w-sm mx-auto">
                        <div className={`w-full text-center text-5xl font-bold py-6 px-4 mb-6 border-4 rounded-2xl shadow-inner min-h-[100px] flex items-center justify-center tracking-widest
                            ${lastAnswer !== undefined ? (lastAnswer === question.answer ? 'border-green-500 bg-green-50 text-green-700' : 'border-red-500 bg-red-50 text-red-700') : 'border-sky-300 bg-slate-50 text-slate-800'}
                            ${disabled ? 'opacity-90' : ''}
                        `}>
                            {inputValue !== "" ? <span>{inputValue} <span className="text-2xl text-slate-400 ml-1 font-normal">{question.unit}</span></span> : <span className="text-slate-300">?</span>}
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
                    <div className="flex flex-col sm:flex-row gap-4 w-full justify-center">
                        {question.options?.map((opt) => (
                            <button
                                key={opt.id}
                                onClick={() => onAnswer(parseInt(opt.text))} 
                                disabled={disabled}
                                className={`py-4 px-8 text-2xl md:text-3xl font-bold rounded-2xl shadow-md transition-all
                                    ${lastAnswer !== undefined && lastAnswer === parseInt(opt.text) ? (opt.isCorrect ? 'bg-green-500 text-white border-green-600' : 'bg-red-500 text-white border-red-600') : 'bg-white hover:bg-sky-50 text-sky-700 border-2 border-sky-200'}
                                     ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:scale-105 active:scale-95'}
                                `}
                            >
                                {opt.text}
                            </button>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default MeasurementQuestionDisplay;
