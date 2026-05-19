import { DifficultyLevel, BalancingEquationQuestion, GameMode } from '../../../types';
import { getRandomInt, generateQuestionSignature, generateId, shuffleArray } from '../questionUtils';

export const generateBalancingEquationQuestion = (
  difficulty: DifficultyLevel,
  existingSignatures: Set<string>
): BalancingEquationQuestion | null => {
  let attempts = 0;
  
  const shapesAvailable = ['Tròn', 'Vuông', 'Tam giác', 'Ngôi sao', 'Trái tim', 'Lục giác', 'Kim cương', 'Mặt cười', 'Trăng khuyết', 'Bông hoa', 'Quả táo', 'Cỏ 4 lá'];

  while (attempts < 50) {
    attempts++;
    
    // Progressive difficulty within the same level based on question index (existingSignatures.size)
    const questionIndex = existingSignatures.size;
    let localDifficulty = difficulty;
    
    // Auto scale difficulty for a 30-question round
    if (difficulty === DifficultyLevel.PRE_SCHOOL_MAM || difficulty === DifficultyLevel.PRE_SCHOOL_CHOI) {
        if (questionIndex >= 20) localDifficulty = DifficultyLevel.GRADE_1;
        else if (questionIndex >= 10) localDifficulty = DifficultyLevel.PRE_SCHOOL_CHOI;
        else localDifficulty = DifficultyLevel.PRE_SCHOOL_MAM;
    } else if (difficulty === DifficultyLevel.GRADE_1) {
        // Already at highest standard level, but we can make the generator parameters harder manually later
    }

    // Determine whether to do 'equation' or 'shapes' based on difficulty and random
    // For Mầm/Chồi, higher chance of shapes. For Grade 1, higher chance of equations.
    let useShapes = false;
    if (localDifficulty === DifficultyLevel.PRE_SCHOOL_MAM || localDifficulty === DifficultyLevel.PRE_SCHOOL_CHOI) {
        useShapes = Math.random() < 0.6; // 60% chance for shapes
    } else {
        useShapes = Math.random() < 0.2; // 20% chance for shapes in Grade 1
    }

    if (useShapes) {
        const selectedShapes = shuffleArray([...shapesAvailable]);
        
        let subLogicLevel = 1;
        if (localDifficulty === DifficultyLevel.GRADE_1) {
             subLogicLevel = Math.random() < 0.5 ? 2 : 3;
        } else if (localDifficulty === DifficultyLevel.PRE_SCHOOL_CHOI) {
             subLogicLevel = Math.random() < 0.5 ? 1 : 2;
        } else {
             subLogicLevel = 1; // MAM
        }

        let premises: { left: string[], right: string[] }[] = [];
        let leftParts: (string | '+' | '-')[] = [];
        let rightParts: (string | '+' | '-')[] = [];
        let missingSide: 'left' | 'right' = 'right';
        let missingIndex: number = 0;
        let answerStr: string = '';
        let options: {id: string, content: string}[] = [];
        let promptText = 'Dựa vào các gợi ý, chọn hình phù hợp:';
        let sigCore = '';

        if (subLogicLevel === 1) {
             // Level 1: 1 A = N B -> 1 A + 1 B = ? (N+1 B) OR 2 A = ? (N*2 B)
             const A = selectedShapes[0];
             const B = selectedShapes[1];
             const numB = getRandomInt(2, 3);
             
             const preRight = new Array(numB).fill(B).flatMap((b, i) => i === 0 ? [b] : ['+', b]);
             premises.push({ left: [A], right: preRight });
             
             const isMam = localDifficulty === DifficultyLevel.PRE_SCHOOL_MAM;
             const isAplusB = isMam || Math.random() < 0.5;
             
             if (isAplusB) {
                 leftParts = [A, '+', B];
                 answerStr = new Array(numB + 1).fill(B).join(',');
                 sigCore = `lvl1_${A}+${B}=${numB + 1}${B}`;
             } else {
                 leftParts = [A, '+', A];
                 answerStr = new Array(numB * 2).fill(B).join(',');
                 sigCore = `lvl1_${A}+${A}=${numB * 2}${B}`;
             }
             rightParts = ['?'];
             
             options = [
                 { id: generateId(), content: answerStr },
                 { id: generateId(), content: new Array(numB).fill(B).join(',') },
                 { id: generateId(), content: new Array(isAplusB ? numB + 2 : numB * 2 + 1).fill(B).join(',') },
                 { id: generateId(), content: new Array(isAplusB ? Math.max(1, numB) : Math.max(1, numB * 2 - 1)).fill(B).join(',') }
             ];
             // Ensure unique options
             const uniqueOpts = Array.from(new Map(options.map(o => [o.content, o])).values());
             while(uniqueOpts.length < 4) {
                 uniqueOpts.push({ id: generateId(), content: new Array(getRandomInt(1, 6)).fill(selectedShapes[2]).join(',') });
             }
             options = shuffleArray(uniqueOpts).slice(0, 4);

        } else if (subLogicLevel === 2) {
             // Level 2: 1 A + 1 C = 1 B + 1 C => A = B
             const A = selectedShapes[0];
             const B = selectedShapes[1];
             const C = selectedShapes[2];
             
             premises.push({ left: [A, '+', C], right: [C, '+', B] });
             
             leftParts = [A];
             rightParts = ['?'];
             answerStr = B;
             sigCore = `lvl2_${A}+${C}=${C}+${B}`;
             
             options = shuffleArray([
                 { id: generateId(), content: B },
                 { id: generateId(), content: C },
                 { id: generateId(), content: A },
                 { id: generateId(), content: selectedShapes[3] }
             ]);
             
        } else {
             // Level 3: 1 A = 2 B, 1 B = 2 C => 1 A = ? (4 C)
             const A = selectedShapes[0];
             const B = selectedShapes[1];
             const C = selectedShapes[2];
             
             const n = 2; 
             const m = getRandomInt(2, 3);
             
             const pre1Right = new Array(n).fill(B).flatMap((b, i) => i === 0 ? [b] : ['+', b]);
             premises.push({ left: [A], right: pre1Right });
             
             const pre2Right = new Array(m).fill(C).flatMap((c, i) => i === 0 ? [c] : ['+', c]);
             premises.push({ left: [B], right: pre2Right });
             
             leftParts = [A];
             rightParts = ['?'];
             answerStr = new Array(n * m).fill(C).join(',');
             sigCore = `lvl3_${A}=${n}${B}_${B}=${m}${C}`;
             
             const opts = [
                 { id: generateId(), content: answerStr },
                 { id: generateId(), content: new Array(n * m - 1).fill(C).join(',') },
                 { id: generateId(), content: new Array(n * m + 1).fill(C).join(',') },
                 { id: generateId(), content: new Array(n + m).fill(C).join(',') }
             ];
             const uniqueOpts = Array.from(new Map(opts.map(o => [o.content, o])).values());
             options = shuffleArray(uniqueOpts).slice(0, 4);
        }

        const signatureStr = `shapes_${sigCore}`;
        const signature = generateQuestionSignature(GameMode.BALANCING_EQUATION, signatureStr);
        
        if (existingSignatures.has(signature)) continue;

        return {
          id: generateId(),
          type: 'balancing_equation',
          subType: 'shapes',
          mode: GameMode.BALANCING_EQUATION,
          difficulty,
          premises,
          leftParts,
          rightParts,
          missingSide,
          missingIndex,
          answer: answerStr,
          options,
          signature,
          promptText
        };
    } else {
        // Equation balance (existing logic)
        let minOperand = 1;
        let minSum = 10;
        let maxSum = 20;

        if (localDifficulty === DifficultyLevel.GRADE_1) {
          minOperand = questionIndex >= 25 ? 30 : 20;
          minSum = questionIndex >= 25 ? 60 : 40; 
          maxSum = questionIndex >= 25 ? 120 : 100;
        } else if (localDifficulty === DifficultyLevel.PRE_SCHOOL_CHOI) {
          minOperand = 1;
          minSum = 10;
          maxSum = 20;
        } else {
          // MAM
          minOperand = 1;
          minSum = 5;
          maxSum = 10;
        }

        const sum = getRandomInt(minSum, maxSum);
        
        const allowSub = localDifficulty !== DifficultyLevel.PRE_SCHOOL_MAM; // No subtraction for Mầm
        const op1 = allowSub && Math.random() < 0.5 ? '-' : '+';
        const op2 = allowSub && Math.random() < 0.5 ? '-' : '+';
        
        let A: number, B: number, C: number, D: number;

        if (localDifficulty === DifficultyLevel.GRADE_1 && Math.random() < 0.6) {
            // Generate longer expressions, e.g., 3 variables on one side, 2 on the other or 3 vs 3.
            // We just need two expressions that evaluate to the same sum.
            const generateSide = (targetSum: number, numTerms: number): (number | '+' | '-')[] => {
                let terms: (number | '+' | '-')[] = [];
                let currentVal = targetSum;
                let expressions: string = '';
                // Simple constructive approach: start with targetSum, then decompose it backwards.
                // Or start forwards: A +/- B +/- C = targetSum
                let a = getRandomInt(1, Math.max(2, targetSum));
                terms.push(a);
                let currentSum = a;

                for (let i = 1; i < numTerms; i++) {
                    // For the last term, we must reach targetSum exactly.
                    if (i === numTerms - 1) {
                         let diff = targetSum - currentSum;
                         if (diff > 0) {
                             terms.push('+');
                             terms.push(diff);
                         } else if (diff < 0) {
                             terms.push('-');
                             terms.push(Math.abs(diff));
                         } else {
                             // Diff is 0, just add + 0 (which is fine, or we could add + 1 - 1, but we already decided numTerms)
                             terms.push('+');
                             terms.push(0); 
                         }
                    } else {
                         // Intermediate terms
                         let op = Math.random() < 0.5 ? '+' : '-';
                         let val = getRandomInt(1, 15);
                         // Prevent going below 0
                         if (op === '-' && currentSum - val < 0) op = '+';
                         if (op === '+') {
                             terms.push('+');
                             terms.push(val);
                             currentSum += val;
                         } else {
                             terms.push('-');
                             terms.push(val);
                             currentSum -= val;
                         }
                    }
                }
                return terms;
            };

            const numTermsLeft = getRandomInt(2, 4); // 2 to 3 terms actually (1 op vs 2 ops). wait, 2 terms = 3 length array. 3 terms = 5 length array. 4 terms = 7 length array.
            const numTermsRight = getRandomInt(2, Math.max(2, 5 - numTermsLeft)); // Try to keep total reasonable 

            const leftParts = generateSide(sum, numTermsLeft);
            const rightParts = generateSide(sum, numTermsRight);

            const missingSide = Math.random() > 0.5 ? 'left' : 'right';
            const missingTarget = missingSide === 'left' ? leftParts : rightParts;
            // The missing index must be a NUMBER, not an operator. Numbers are at even indices: 0, 2, 4...
            const missingIndex = getRandomInt(0, Math.floor((missingTarget.length - 1) / 2)) * 2;
            
            const answer = missingTarget[missingIndex] as number;

            // Compute signature carefully to ensure string uniqueness
            const signatureStr = `ext_${leftParts.join('')}=${rightParts.join('')}_missing_${missingSide}_${missingIndex}`;
            const signature = generateQuestionSignature(GameMode.BALANCING_EQUATION, signatureStr);
            
            if (existingSignatures.has(signature)) continue;

            return {
              id: generateId(),
              type: 'balancing_equation',
              subType: 'equation',
              mode: GameMode.BALANCING_EQUATION,
              difficulty,
              leftParts,
              rightParts,
              missingSide,
              missingIndex,
              answer,
              signature,
              promptText: 'Thử sức với câu hỏi dài hơn nhé!'
            };
        }

        if (op1 === '+') {
            const maxA = sum - minOperand;
            if (maxA < minOperand) continue;
            A = getRandomInt(minOperand, maxA);
            B = sum - A;
        } else {
            // A - B = sum
            B = getRandomInt(minOperand, Math.min(20, sum));
            A = sum + B;
        }
        
        if (op2 === '+') {
            const maxC = sum - minOperand;
            if (maxC < minOperand) continue;
            
            // Prefer commutative for variety if A and B are unique, otherwise just force different C
            if (op1 === '+' && A !== B && Math.random() < 0.5) {
               C = B;
               D = A;
            } else {
               C = getRandomInt(minOperand, maxC);
               D = sum - C;
               // If it ends up being identical to A+B, flip it to B+A (if different) or subtract/add
               if (C === A && D === B) {
                   if (A !== B) {
                       C = B;
                       D = A;
                   } else {
                       // if A = B = C = D, e.g., 2+2=2+2, we could just let it be or reroll
                       if (maxC > C) { C += 1; D -= 1; }
                       else if (C > minOperand) { C -= 1; D += 1; }
                   }
               }
            }
        } else {
            D = getRandomInt(minOperand, Math.min(20, sum));
            C = sum + D;
            // Ensure C - D is not identical to A - B visually if both are minus
            if (op1 === '-' && C === A && D === B) {
                D += 1;
                C += 1;
            }
        }
        
        const leftParts: (number | '+' | '-')[] = [A, op1, B];
        const rightParts: (number | '+' | '-')[] = [C, op2, D];
        
        const missingSide = Math.random() > 0.5 ? 'left' : 'right';
        const missingIndex = Math.random() > 0.5 ? 0 : 2;
        
        const answer = missingSide === 'left' ? leftParts[missingIndex] as number : rightParts[missingIndex] as number;
        
        const signatureStr = `${A}${op1}${B}=${C}${op2}${D}_missing_${missingSide}_${missingIndex}`;
        const signature = generateQuestionSignature(GameMode.BALANCING_EQUATION, signatureStr);
        
        if (existingSignatures.has(signature)) continue;

        return {
          id: generateId(),
          type: 'balancing_equation',
          subType: 'equation',
          mode: GameMode.BALANCING_EQUATION,
          difficulty,
          leftParts,
          rightParts,
          missingSide,
          missingIndex,
          answer,
          signature,
          promptText: 'Điền số thích hợp để 2 bên cân bằng nhau:'
        };
    }
  }
  return null;
};
