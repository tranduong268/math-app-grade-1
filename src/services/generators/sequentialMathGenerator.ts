import { DifficultyLevel, SequentialMathQuestion, GameMode } from '../../../types';
import { getRandomInt, generateQuestionSignature, generateId } from '../questionUtils';

export const generateSequentialMathQuestion = (
  difficulty: DifficultyLevel,
  existingSignatures: Set<string>
): SequentialMathQuestion | null => {
  let attempts = 0;
  while (attempts < 200) {
    attempts++;
    
    // Determine bounds and sequence length based on difficulty
    let minVal = 1, maxVal = 20, minOperand = 1, minOps = 2, maxOps = 4;

    if (difficulty === DifficultyLevel.GRADE_1) {
      minVal = 11;
      maxVal = 99;
      minOperand = 1;
      minOps = 2;  // 3 numbers min
      maxOps = 3;  // 4 numbers max
    }

    const numOperations = getRandomInt(minOps, maxOps);
    const parts: (number | '+' | '-')[] = [];
    
    let currentValue = getRandomInt(minVal, maxVal);
    parts.push(currentValue);
    
    let isValid = true;
    for (let i = 0; i < numOperations; i++) {
        const maxAdd = maxVal - currentValue;
        const maxSub = currentValue - minVal;

        const canAdd = maxAdd >= minOperand;
        const canSub = maxSub >= minOperand;

        if (!canAdd && !canSub) {
            isValid = false;
            break;
        }

        let isAdd = Math.random() > 0.5;
        if (!canAdd) isAdd = false;
        if (!canSub) isAdd = true;

        if (difficulty === DifficultyLevel.GRADE_1) {
             const cvTens = Math.floor(currentValue / 10);
             const cvUnits = currentValue % 10;
             if (isAdd) {
                  const maxATens = 9 - cvTens;
                  const maxAUnits = 9 - cvUnits;
                  const minATens = minOperand >= 10 ? Math.floor(minOperand/10) : 0;
                  
                  if (maxATens < minATens) {
                      isAdd = false; // Cannot add
                  } else {
                      const nextTens = Math.floor(Math.random() * (maxATens - minATens + 1)) + minATens;
                      const nextUnits = Math.floor(Math.random() * (maxAUnits + 1));
                      const nextVal = nextTens * 10 + nextUnits;
                      if (nextVal > 0) {
                          parts.push('+');
                          parts.push(nextVal);
                          currentValue += nextVal;
                      } else {
                          isAdd = false;
                      }
                  }
             }
             
             if (!isAdd) {
                  const maxSTens = cvTens;
                  const maxSUnits = cvUnits;
                  const minSTens = minOperand >= 10 ? Math.floor(minOperand/10) : 0;
                  if (maxSTens < minSTens) {
                      isValid = false; // cannot subtract
                      break;
                  } else {
                      const nextTens = Math.floor(Math.random() * (maxSTens - minSTens + 1)) + minSTens;
                      const nextUnits = Math.floor(Math.random() * (maxSUnits + 1));
                      const nextVal = nextTens * 10 + nextUnits;
                      if (nextVal > 0) {
                           parts.push('-');
                           parts.push(nextVal);
                           currentValue -= nextVal;
                      } else {
                           isValid = false;
                           break;
                      }
                  }
             }
        } else {
             if (isAdd) {
                 const nextVal = getRandomInt(minOperand, maxAdd);
                 parts.push('+');
                 parts.push(nextVal);
                 currentValue += nextVal;
             } else {
                 const nextVal = getRandomInt(minOperand, maxSub);
                 parts.push('-');
                 parts.push(nextVal);
                 currentValue -= nextVal;
             }
        }
    }
    
    if (!isValid || currentValue < minVal || currentValue > maxVal) continue;

    const signatureStr = parts.join('');
    const signature = generateQuestionSignature(GameMode.SEQUENTIAL_MATH, signatureStr);
    
    if (existingSignatures.has(signature)) continue;

    return {
      id: generateId(),
      type: 'sequential_math',
      mode: GameMode.SEQUENTIAL_MATH,
      difficulty,
      parts,
      answer: currentValue,
      signature,
      promptText: 'Tính nhẩm dãy phép tính sau đây:'
    };
  }
  return null;
};
