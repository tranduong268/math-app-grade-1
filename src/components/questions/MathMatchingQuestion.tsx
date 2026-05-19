import React, { useEffect, useRef, useState } from 'react';
import { MathMatchingQuestion, MathMatchingNode } from '../../../types';
import { motion } from 'motion/react';

interface MathMatchingQuestionProps {
  question: MathMatchingQuestion;
  onAnswer: (nodeId: string) => void;
  disabled: boolean;
}

const MathMatchingQuestionDisplay: React.FC<MathMatchingQuestionProps> = ({ question, onAnswer, disabled }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [lines, setLines] = useState<{ x1: number, y1: number, x2: number, y2: number, stroke: string, key: string }[]>([]);

  const allNodes = [
    ...question.topRow,
    ...question.middleRow,
    ...(question.bottomRow || [])
  ];

  useEffect(() => {
    const updateLines = () => {
      if (!containerRef.current) return;
      const cRect = containerRef.current.getBoundingClientRect();
      const newLines: { x1: number, y1: number, x2: number, y2: number, stroke: string, key: string }[] = [];

      const expressions = [...question.topRow, ...(question.bottomRow || [])];
      const results = question.middleRow;

      // 1. Matched Lines (Permanent Green)
      for (const exp of expressions) {
        if (exp.isMatched) {
          const res = results.find(r => r.matchId === exp.matchId && r.isMatched);
          if (res) {
            const el1 = nodeRefs.current[exp.id];
            const el2 = nodeRefs.current[res.id];
            if (el1 && el2) {
              const r1 = el1.getBoundingClientRect();
              const r2 = el2.getBoundingClientRect();
              newLines.push({
                x1: r1.left + r1.width / 2 - cRect.left,
                y1: r1.top + r1.height / 2 - cRect.top,
                x2: r2.left + r2.width / 2 - cRect.left,
                y2: r2.top + r2.height / 2 - cRect.top,
                stroke: '#10B981', // Emerald 500
                key: `matched-${exp.id}-${res.id}`
              });
            }
          }
        }
      }

      // 2. Active Selection Attempt Line (Green or Red)
      const selectedNodes = allNodes.filter(n => n.isSelected);
      if (selectedNodes.length === 2) {
        const el1 = nodeRefs.current[selectedNodes[0].id];
        const el2 = nodeRefs.current[selectedNodes[1].id];
        if (el1 && el2) {
          const isCorrect = selectedNodes[0].matchId === selectedNodes[1].matchId && selectedNodes[0].nodeType !== selectedNodes[1].nodeType;
          const r1 = el1.getBoundingClientRect();
          const r2 = el2.getBoundingClientRect();
          newLines.push({
            x1: r1.left + r1.width / 2 - cRect.left,
            y1: r1.top + r1.height / 2 - cRect.top,
            x2: r2.left + r2.width / 2 - cRect.left,
            y2: r2.top + r2.height / 2 - cRect.top,
            stroke: isCorrect ? '#10B981' : '#EF4444', 
            key: `temp-${selectedNodes[0].id}-${selectedNodes[1].id}`
          });
        }
      }

      setLines(newLines);
    };

    updateLines();
    const ro = new ResizeObserver(updateLines);
    if (containerRef.current) ro.observe(containerRef.current);
    window.addEventListener('resize', updateLines);

    return () => {
      ro.disconnect();
      window.removeEventListener('resize', updateLines);
    };
  }, [allNodes, question]);

  const renderNode = (node: MathMatchingNode) => {
    const selectedNodes = allNodes.filter(n => n.isSelected);
    const isError = selectedNodes.length === 2 && node.isSelected &&
      !(selectedNodes[0].matchId === selectedNodes[1].matchId && selectedNodes[0].nodeType !== selectedNodes[1].nodeType);

    let baseClass = "transition-all duration-300 font-bold flex items-center justify-center shadow-md relative overflow-hidden ";
    let sizeClass = "";
    let shapeClass = "";
    
    if (node.nodeType === 'expression') {
      sizeClass = "flex-1 min-w-[65px] max-w-[130px] px-1 h-14 sm:h-16 text-[1.1rem] sm:text-2xl whitespace-nowrap";
      shapeClass = "rounded-xl border-4";
      baseClass += " bg-white ";
      
      if (node.isMatched) baseClass += " border-emerald-300 text-emerald-600 opacity-60 ";
      else if (node.isSelected) baseClass += " border-amber-400 bg-amber-50 text-amber-700 ring-4 ring-amber-200 shadow-xl ";
      else if (isError) baseClass += " border-red-400 bg-red-50 text-red-600 animate-shake ";
      else baseClass += " border-sky-200 text-slate-700 hover:border-sky-400 hover:bg-sky-50 hover:-translate-y-1 ";

    } else { // result
      sizeClass = "flex-1 min-w-[60px] max-w-[100px] h-14 sm:h-20 text-2xl sm:text-3xl whitespace-nowrap";
      shapeClass = "rounded-[2rem] sm:rounded-full border-4";
      baseClass += " bg-gradient-to-br from-indigo-100 to-purple-100 ";

      if (node.isSelected) baseClass += " border-amber-400 text-amber-700 ring-4 ring-amber-200 shadow-xl ";
      else if (node.isMatched) baseClass += " border-emerald-400 text-emerald-700 opacity-80 ";
      else if (isError) baseClass += " border-red-400 text-red-600 animate-shake ";
      else baseClass += " border-indigo-300 text-indigo-800 hover:border-indigo-500 hover:shadow-lg hover:scale-105 ";
    }

    return (
      <button
        key={node.id}
        ref={el => nodeRefs.current[node.id] = el}
        onClick={() => !disabled && (node.nodeType === 'result' || !node.isMatched) && onAnswer(node.id)}
        disabled={disabled || (node.nodeType === 'expression' && node.isMatched)}
        className={`${baseClass} ${shapeClass} ${sizeClass}`}
      >
        <span className="z-10 relative">{node.display}</span>
        {node.isSelected && !isError && (
          <div className="absolute inset-0 bg-amber-300/30 animate-pulse rounded-[inherit]"></div>
        )}
      </button>
    );
  };

  return (
    <div className="w-full flex flex-col items-center select-none overflow-hidden pb-4 pt-2 relative">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center mb-8 bg-sky-100 px-6 py-2 rounded-full border-2 border-sky-200 pointer-events-none"
      >
        <p className="text-xl sm:text-2xl font-bold tracking-wide text-sky-800">
          Nối phép tính với kết quả
        </p>
      </motion.div>

      <div ref={containerRef} className="relative w-full max-w-4xl flex flex-col items-center gap-12 sm:gap-20 py-8 px-4">
        
        {/* SVG Canvas for Lines */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none z-10" style={{ overflow: 'visible' }}>
          {lines.map((line) => (
            <motion.line
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              key={line.key} 
              x1={line.x1} 
              y1={line.y1} 
              x2={line.x2} 
              y2={line.y2} 
              stroke={line.stroke} 
              strokeWidth="6" 
              strokeLinecap="round" 
              strokeDasharray="12 12" // Dashed line for kids!
              className="drop-shadow-md z-10" 
            />
          ))}
          {/* Solid line overlay for matched connection animation */}
          {lines.filter(l => l.stroke === '#10B981').map(line => (
             <motion.line
               key={line.key + '-glow'}
               initial={{ pathLength: 0, opacity: 0.8 }}
               animate={{ pathLength: 1, opacity: 1 }}
               transition={{ duration: 0.3 }}
               x1={line.x1} y1={line.y1} x2={line.x2} y2={line.y2} 
               stroke={line.stroke}
               strokeWidth="4"
               strokeLinecap="round"
               className="drop-shadow-lg"
             />
          ))}
        </svg>

        {/* Top Row (Expressions) */}
        <div className="flex flex-row flex-nowrap justify-center gap-2 sm:gap-6 lg:gap-10 z-20 w-full px-2">
          {question.topRow.map(node => renderNode(node))}
        </div>

        {/* Middle Row (Results) */}
        <div className="flex flex-row flex-nowrap justify-center gap-4 sm:gap-8 lg:gap-14 z-20 w-full px-2">
           {question.middleRow.map(node => renderNode(node))}
        </div>

        {/* Bottom Row (Expressions, if any) */}
        {question.bottomRow && question.bottomRow.length > 0 && (
           <div className="flex flex-row flex-nowrap justify-center gap-2 sm:gap-6 lg:gap-10 z-20 w-full px-2">
               {question.bottomRow.map(node => renderNode(node))}
           </div>
        )}

      </div>
    </div>
  );
};

export default MathMatchingQuestionDisplay;
