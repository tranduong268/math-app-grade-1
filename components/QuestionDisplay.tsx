import React from 'react';
import { Question, MathQuestion, ComparisonQuestion, NumberSequenceQuestion, VisualPatternQuestion, OddOneOutQuestion } from '../types';

// Import all the new specialized question components
import MathQuestionDisplay from '../src/components/questions/MathQuestion';
import ComparisonQuestionDisplay from '../src/components/questions/ComparisonQuestion';
import MathMatchingQuestionDisplay from '../src/components/questions/MathMatchingQuestion';
import NumberSequenceDisplay from '../src/components/questions/NumberSequenceQuestion';
import VisualPatternDisplay from '../src/components/questions/VisualPatternQuestion';
import OddOneOutDisplay from '../src/components/questions/OddOneOutQuestion';
import NumberBondDisplay from '../src/components/questions/NumberBondQuestion';
import NumberPyramidDisplay from '../src/components/questions/NumberPyramidQuestion';
import MissingSignDisplay from '../src/components/questions/MissingSignQuestion';
import SequentialMathDisplay from '../src/components/questions/SequentialMathQuestion';
import BalancingEquationDisplay from '../src/components/questions/BalancingEquationQuestion';
import PlaceValueDisplay from '../src/components/questions/PlaceValueQuestion';
import TimeLearningDisplay from '../src/components/questions/TimeLearningQuestion';
import MeasurementQuestionDisplay from '../src/components/questions/MeasurementQuestion';
import WordMathQuestionDisplay from '../src/components/questions/WordMathQuestion';

import { theme } from '../src/config/theme';

interface QuestionDisplayProps {
  question: Question; 
  onAnswer: (answer: string | number | string[] | boolean) => void; 
  disabled: boolean;
  lastAnswer?: string | number | string[] | boolean; 
}

const QuestionDisplay: React.FC<QuestionDisplayProps> = ({ question, onAnswer, disabled, lastAnswer }) => {
  
  const renderQuestion = () => {
    switch(question.type) {
      case 'math':
        return <MathQuestionDisplay question={question as MathQuestion} onAnswer={onAnswer} disabled={disabled} lastAnswer={lastAnswer} />;
      case 'comparison':
        return <ComparisonQuestionDisplay question={question as ComparisonQuestion} onAnswer={onAnswer} disabled={disabled} lastAnswer={lastAnswer} />;
      case 'math_matching':
        return <MathMatchingQuestionDisplay question={question as import('../types').MathMatchingQuestion} onAnswer={onAnswer} disabled={disabled} />;
      case 'number_sequence':
        return <NumberSequenceDisplay question={question as NumberSequenceQuestion} onAnswer={onAnswer} disabled={disabled} lastAnswer={lastAnswer} />;
      case 'visual_pattern':
        return <VisualPatternDisplay question={question as VisualPatternQuestion} onAnswer={onAnswer} disabled={disabled} lastAnswer={lastAnswer} />;
      case 'odd_one_out':
        return <OddOneOutDisplay question={question as OddOneOutQuestion} onAnswer={onAnswer} disabled={disabled} lastAnswer={lastAnswer} />;
      case 'number_bond':
        return <NumberBondDisplay question={question as any} onAnswer={onAnswer} disabled={disabled} lastAnswer={lastAnswer} />;
      case 'number_pyramid':
        return <NumberPyramidDisplay question={question as any} onAnswer={onAnswer} disabled={disabled} lastAnswer={lastAnswer} />;
      case 'missing_sign':
        return <MissingSignDisplay question={question as any} onAnswer={onAnswer} disabled={disabled} lastAnswer={lastAnswer} />;
      case 'sequential_math':
        return <SequentialMathDisplay question={question as any} onAnswer={onAnswer} disabled={disabled} lastAnswer={lastAnswer} />;
      case 'balancing_equation':
        return <BalancingEquationDisplay question={question as any} onAnswer={onAnswer} disabled={disabled} lastAnswer={lastAnswer} />;
      case 'place_value':
        return <PlaceValueDisplay question={question as any} onAnswer={onAnswer} disabled={disabled} lastAnswer={lastAnswer} />;
      case 'time_learning':
        return <TimeLearningDisplay question={question as any} onAnswer={onAnswer} disabled={disabled} lastAnswer={lastAnswer} />;
      case 'word_math':
        return <WordMathQuestionDisplay question={question as any} onAnswer={onAnswer} disabled={disabled} lastAnswer={lastAnswer} />;
      case 'measurement':
        return <MeasurementQuestionDisplay question={question as any} onAnswer={onAnswer} disabled={disabled} lastAnswer={lastAnswer} />;
      default:
        return <div>Loại câu hỏi không xác định.</div>
    }
  }

  return (
    <div className={`${theme.colors.bg.questionCard} ${theme.sizing.questionContainer} ${theme.sizing.questionContainerMinHeight} ${question.id ? 'animate-pop-scale' : ''}`}>
      {renderQuestion()}
    </div>
  );
};

export default QuestionDisplay;