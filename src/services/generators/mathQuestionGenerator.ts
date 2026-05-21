import { DifficultyLevel, MathQuestion, MathQuestionUnknownSlot, GameMode, StandardMathQuestion, BalancingEquationQuestion, MultipleChoiceMathQuestion, MultipleChoiceMathOption, TrueFalseMathQuestion, QuestionRequestType, Question } from '../../../types';
import { generateId, shuffleArray } from '../questionUtils';

interface MathGenerationOptions {
    requestType?: QuestionRequestType;
    failedQuestion?: Question;
    allowZero?: boolean;
}

// Helpers for GRADE_1 no-carry/no-borrow requirements
const generateNoCarryAddition = (minTotal: number, maxTotal: number): { o1: number, o2: number, res: number } => {
    let res = Math.floor(Math.random() * (maxTotal - minTotal + 1)) + minTotal;
    // ensure res is up to 99
    if (res > 99) res = 99;
    
    const resTens = Math.floor(res / 10);
    const resUnits = res % 10;
    
    const o1Tens = Math.floor(Math.random() * (resTens + 1));
    const o1Units = Math.floor(Math.random() * (resUnits + 1));
    
    const o1 = o1Tens * 10 + o1Units;
    const o2 = (resTens - o1Tens) * 10 + (resUnits - o1Units);
    
    return { o1, o2, res };
};

const generateNoBorrowSubtraction = (minMinuend: number, maxMinuend: number, minSubtrahend: number = 0): { o1: number, o2: number, res: number } => {
    let o1 = Math.floor(Math.random() * (maxMinuend - minMinuend + 1)) + minMinuend;
    if (o1 > 99) o1 = 99;

    const o1Tens = Math.floor(o1 / 10);
    const o1Units = o1 % 10;
    
    let maxAttempts = 10;
    let o2 = 0;
    while(maxAttempts > 0) {
        const o2Tens = Math.floor(Math.random() * (o1Tens + 1));
        const o2Units = Math.floor(Math.random() * (o1Units + 1));
        o2 = o2Tens * 10 + o2Units;
        if (o2 >= minSubtrahend) break;
        maxAttempts--;
    }
    
    return { o1, o2, res: o1 - o2 };
};

const generateStandardMathQuestion = (
    difficulty: DifficultyLevel,
    operator: '+' | '-',
    existingSignatures: Set<string>,
    options: MathGenerationOptions = {}
): StandardMathQuestion | null => {
    const { requestType = 'STANDARD', allowZero = true, isVertical = false } = options as any;
    let attempts = 0;
    const MAX_ATTEMPTS = 50;

    while (attempts < MAX_ATTEMPTS) {
        attempts++;

        let chosenSlot: MathQuestionUnknownSlot;
        // Logic for determining the unknown slot based on difficulty and request type
        if (requestType === 'BOOSTER') {
            chosenSlot = 'result';
        } else {
            const slotProb = Math.random();
            if (difficulty === DifficultyLevel.PRE_SCHOOL_MAM) {
                if (slotProb < 0.6) chosenSlot = 'result'; else if (slotProb < 0.8) chosenSlot = 'operand2'; else chosenSlot = 'operand1';
            } else { // Choi or Challenge
                 if (requestType === 'CHALLENGE') {
                    if (slotProb < 0.6) chosenSlot = 'operand2'; else chosenSlot = 'operand1';
                 } else {
                    if (slotProb < 0.4) chosenSlot = 'result'; else if (slotProb < 0.7) chosenSlot = 'operand2'; else chosenSlot = 'operand1';
                 }
            }
        }

        let o1t = 0, o2t = 0, resT = 0, ans = 0;

        // Generate numbers based on operator and difficulty
        if (operator === '+') {
            if (difficulty === DifficultyLevel.GRADE_1) {
                const { o1, o2, res } = generateNoCarryAddition(11, 99);
                o1t = o1; o2t = o2; resT = res;
            } else {
                const minResult = difficulty === DifficultyLevel.PRE_SCHOOL_CHOI ? 11 : (allowZero ? 0 : 2);
                const maxResult = difficulty === DifficultyLevel.PRE_SCHOOL_CHOI ? 20 : 10;
                resT = Math.floor(Math.random() * (maxResult - minResult + 1)) + minResult;

                const minOperand = allowZero ? 0 : 1;
                const maxOperand = resT - minOperand;
                if (maxOperand < minOperand) continue;

                o1t = Math.floor(Math.random() * (maxOperand - minOperand + 1)) + minOperand;
                o2t = resT - o1t;
            }
        } else { // operator '-'
            if (difficulty === DifficultyLevel.GRADE_1) {
                const { o1, o2, res } = generateNoBorrowSubtraction(11, 99, 1);
                o1t = o1; o2t = o2; resT = res;
            } else {
                const minMinuend = difficulty === DifficultyLevel.PRE_SCHOOL_CHOI ? 11 : (allowZero ? 0 : 1);
                const maxMinuend = difficulty === DifficultyLevel.PRE_SCHOOL_CHOI ? 20 : 10;
                o1t = Math.floor(Math.random() * (maxMinuend - minMinuend + 1)) + minMinuend;
                
                const minSubtrahend = allowZero ? 0 : 1;
                const maxSubtrahend = o1t - minSubtrahend;
                if (maxSubtrahend < minSubtrahend) continue;
                
                o2t = Math.floor(Math.random() * (maxSubtrahend - minSubtrahend + 1)) + minSubtrahend;
                resT = o1t - o2t;
            }
        }

        if (chosenSlot === 'result') ans = resT;
        else if (chosenSlot === 'operand2') ans = o2t;
        else ans = o1t;

        // Final validation - this is a safeguard as the logic above should be correct
        if (!allowZero && (o1t === 0 || o2t === 0 || resT === 0)) {
            continue;
        }
        
        const qData = { operand1True: o1t, operand2True: o2t, resultTrue: resT, unknownSlot: chosenSlot, answer: ans };

        // Create and check signature for uniqueness
        let sigParts: (string | number)[];
        if (qData.unknownSlot === 'result') {
            const operands = operator === '+' ? [qData.operand1True, qData.operand2True].sort((a,b)=>a-b) : [qData.operand1True, qData.operand2True];
            sigParts = [...operands, 'q'];
        } else if (qData.unknownSlot === 'operand1') {
            sigParts = ['q', qData.operand2True, qData.resultTrue];
        } else { // operand2
            sigParts = [qData.operand1True, 'q', qData.resultTrue];
        }
        const signature = `std${isVertical ? '-vert' : ''}-${operator}-${sigParts.join('-')}`;

        if (!existingSignatures.has(signature)) {
            existingSignatures.add(signature);
            return {
                id: generateId(), type: 'math', mode: isVertical ? (operator === '+' ? GameMode.VERTICAL_ADDITION : GameMode.VERTICAL_SUBTRACTION) : (operator === '+' ? GameMode.ADDITION : GameMode.SUBTRACTION),
                difficulty, operator, promptText: 'Bé hãy điền số còn thiếu vào phép tính:',
                variant: isVertical ? 'vertical' : 'standard', ...qData
            };
        }
    }
    return null; // Failed to generate after many attempts
};

export const generateVerticalMathQuestion = (
  difficulty: DifficultyLevel,
  existingSignatures: Set<string>,
  operator?: '+' | '-'
): StandardMathQuestion | null => {
  const chosenOperator = operator || (Math.random() > 0.5 ? '+' : '-');
  return generateStandardMathQuestion(difficulty, chosenOperator, existingSignatures, { isVertical: true } as any);
};


const generateBalancingEquation = (
    difficulty: DifficultyLevel,
    operator: '+' | '-',
    existingSignatures: Set<string>,
    allowZero: boolean
): BalancingEquationQuestion | null => {
    let attempts = 0;

    while (attempts < 50) {
        attempts++;
        let o1, o2, o3, ans;

        if (operator === '+') {
            let minTotal = 11;
            let maxTotal = 20;
            if (difficulty === DifficultyLevel.GRADE_1) {
                minTotal = 30; // to ensure o1, o2 > 20
                maxTotal = 100;
            }
            
            const total = Math.floor(Math.random() * (maxTotal - minTotal + 1)) + minTotal;
            
            let minOperand = 1;
            if (difficulty === DifficultyLevel.GRADE_1) {
                minOperand = 21;
            }

            const maxOperand = total - minOperand;
            if (maxOperand < minOperand) continue;

            o1 = Math.floor(Math.random() * (maxOperand - minOperand + 1)) + minOperand; 
            o2 = total - o1;
            o3 = Math.floor(Math.random() * (maxOperand - minOperand + 1)) + minOperand;
            ans = total - o3;
        } else { // SUBTRACTION
            let minResult = 5;
            let maxResult = 15;
            let maxMinuend = 20;
            if (difficulty === DifficultyLevel.GRADE_1) {
                minResult = 21;
                maxResult = 50;
                maxMinuend = 100;
            }
            const result = Math.floor(Math.random() * (maxResult - minResult + 1)) + minResult;
            
            let minSubtrahend = 1;
            if (difficulty === DifficultyLevel.GRADE_1) {
                minSubtrahend = 21;
            }
            const minAllowedO1 = result + minSubtrahend;
            if (maxMinuend < minAllowedO1) continue;

            o1 = Math.floor(Math.random() * (maxMinuend - minAllowedO1 + 1)) + minAllowedO1;
            o2 = o1 - result;
            o3 = Math.floor(Math.random() * (maxMinuend - minAllowedO1 + 1)) + minAllowedO1;
            ans = o3 - result;
        }
        
        // Validation
        if (!allowZero && (o1 === 0 || o2 === 0 || o3 === 0 || ans === 0)) continue;
        if (ans <= 0 || o2 <= 0 || o1 === o3) continue; // Avoid trivial or invalid questions

        // Signature and return
        const leftResult = operator === '+' ? o1 + o2 : o1 - o2;
        const signature = `bal-${operator}-${leftResult}-vs-${o3}`;

        if (!existingSignatures.has(signature)) {
            existingSignatures.add(signature);
            return {
                id: generateId(), type: 'balancing_equation', mode: operator === '+' ? GameMode.ADDITION : GameMode.SUBTRACTION,
                difficulty,
                subType: 'equation',
                leftParts: [o1, operator, o2],
                rightParts: [o3, operator, ans],
                missingSide: 'right',
                missingIndex: 2,
                promptText: 'Làm cho hai bên cân bằng nào!',
                answer: ans
            };
        }
    }
    return null;
};

const generateMultipleChoiceMath = (
    difficulty: DifficultyLevel,
    operator: '+' | '-',
    existingSignatures: Set<string>,
    allowZero: boolean
): MultipleChoiceMathQuestion | null => {
    let attempts = 0;

    while (attempts < 50) {
        attempts++;
        let o1, o2, ans;
        
        if (operator === '+') {
            if (difficulty === DifficultyLevel.GRADE_1) {
                const { o1: genO1, o2: genO2, res: genRes } = generateNoCarryAddition(11, 99);
                o1 = genO1; o2 = genO2; ans = genRes;
            } else {
                let minResult = difficulty === DifficultyLevel.PRE_SCHOOL_CHOI ? 11 : (allowZero ? 0 : 1);
                let maxResult = difficulty === DifficultyLevel.PRE_SCHOOL_CHOI ? 20 : 10;
                ans = Math.floor(Math.random() * (maxResult - minResult + 1)) + minResult;
                const minOperand = allowZero ? 0 : 1;
                const maxOperand = ans - minOperand;
                if (maxOperand < minOperand) continue;

                o1 = Math.floor(Math.random() * (maxOperand - minOperand + 1)) + minOperand;
                o2 = ans - o1;
            }
        } else { // '-'
            if (difficulty === DifficultyLevel.GRADE_1) {
                const { o1: genO1, o2: genO2, res: genRes } = generateNoBorrowSubtraction(11, 99, 1);
                o1 = genO1; o2 = genO2; ans = genRes;
            } else {
                let minResult = difficulty === DifficultyLevel.PRE_SCHOOL_CHOI ? 11 : (allowZero ? 0 : 1);
                let maxResult = difficulty === DifficultyLevel.PRE_SCHOOL_CHOI ? 20 : 10;
                o1 = Math.floor(Math.random() * (maxResult - minResult + 1)) + minResult;
                const minSubtrahend = allowZero ? 0 : 1;
                const maxSubtrahend = o1 - minSubtrahend;
                if (maxSubtrahend < minSubtrahend) continue;

                o2 = Math.floor(Math.random() * (maxSubtrahend - minSubtrahend + 1)) + minSubtrahend;
                ans = o1 - o2;
            }
        }

        if (!allowZero && (o1 === 0 || o2 === 0 || ans === 0)) continue;

        const distractors = new Set<number>();
        while(distractors.size < 2) {
            const offset = shuffleArray([-2, -1, 1, 2])[0];
            const distractor = ans + offset;
            if (distractor >= (allowZero ? 0 : 1) && distractor !== ans) {
                distractors.add(distractor);
            }
        }
        
        const options = shuffleArray([
            { id: generateId(), value: ans, isCorrect: true },
            ...Array.from(distractors).map(d => ({ id: generateId(), value: d, isCorrect: false }))
        ]);
        
        const operands = operator === '+' ? [o1, o2].sort((a,b)=>a-b) : [o1, o2];
        const signature = `mc-${operator}-${operands.join('-')}`;

        if (!existingSignatures.has(signature)) {
            existingSignatures.add(signature);
            return {
                id: generateId(), type: 'math', mode: operator === '+' ? GameMode.ADDITION : GameMode.SUBTRACTION,
                difficulty, operator, variant: 'multiple_choice',
                promptText: 'Chọn đáp án đúng nhé:',
                operand1: o1, operand2: o2, answer: ans, options
            };
        }
    }
    return null;
};

const generateTrueFalseMathQuestion = (
    difficulty: DifficultyLevel,
    operator: '+' | '-',
    existingSignatures: Set<string>,
    allowZero: boolean
): TrueFalseMathQuestion | null => {
    let attempts = 0;

    while (attempts < 50) {
        attempts++;
        let o1, o2, trueResult, displayedResult, answer;

        if (operator === '+') {
            if (difficulty === DifficultyLevel.GRADE_1) {
                const { o1: genO1, o2: genO2, res: genRes } = generateNoCarryAddition(11, 99);
                o1 = genO1; o2 = genO2; trueResult = genRes;
            } else {
                const minNum = allowZero ? 0 : 1;
                let maxNum = difficulty === DifficultyLevel.PRE_SCHOOL_CHOI ? 20 : 10;
                const minResult = minNum;
                const halfMax = Math.floor(maxNum / 2);
                const maxAllowedO1 = maxNum - minNum;
                if (maxAllowedO1 < minNum) continue;
                
                o1 = Math.floor(Math.random() * (Math.min(halfMax, maxAllowedO1) - minNum + 1)) + minNum;
                const maxAllowedO2 = maxNum - o1;
                if (maxAllowedO2 < minNum) continue;
                o2 = Math.floor(Math.random() * (maxAllowedO2 - minNum + 1)) + minNum;
                trueResult = o1 + o2;
                if (trueResult > maxNum || trueResult < minResult) continue;
            }
        } else { // '-'
            if (difficulty === DifficultyLevel.GRADE_1) {
                const { o1: genO1, o2: genO2, res: genRes } = generateNoBorrowSubtraction(11, 99, 1);
                o1 = genO1; o2 = genO2; trueResult = genRes;
            } else {
                const minNum = allowZero ? 0 : 1;
                let maxNum = difficulty === DifficultyLevel.PRE_SCHOOL_CHOI ? 20 : 10;
                const minResult = minNum;
                const minO1 = minResult + minNum;
                if (maxNum < minO1) continue;

                o1 = Math.floor(Math.random() * (maxNum - minO1 + 1)) + minO1;
                const maxAllowedO2 = o1 - minResult;
                if (maxAllowedO2 < minNum) continue;

                o2 = Math.floor(Math.random() * (maxAllowedO2 - minNum + 1)) + minNum;
                trueResult = o1 - o2;
                if (trueResult < minResult) continue;
            }
        }
        
        if (!allowZero && (o1 === 0 || o2 === 0 || trueResult === 0)) continue;

        if (Math.random() < 0.5) {
            displayedResult = trueResult;
            answer = true;
        } else {
            do {
                const offset = shuffleArray([-2, -1, 1, 2])[0];
                displayedResult = trueResult + offset;
            } while (displayedResult < 0 || displayedResult === trueResult);
            answer = false;
        }
        
        const operands = operator === '+' ? [o1, o2].sort((a,b)=>a-b) : [o1, o2];
        const signature = `tf-${operator}-${operands.join('-')}-vs-${displayedResult}`;

        if (!existingSignatures.has(signature)) {
            existingSignatures.add(signature);
            return {
                id: generateId(), type: 'math', mode: operator === '+' ? GameMode.ADDITION : GameMode.SUBTRACTION,
                difficulty, operator, variant: 'true_false',
                promptText: 'Phép tính này Đúng hay Sai?',
                operand1: o1, operand2: o2, displayedResult, answer
            };
        }
    }
    return null;
};


const generateQuestion = (
  difficulty: DifficultyLevel, 
  operator: '+' | '-',
  existingSignatures: Set<string>,
  options: MathGenerationOptions = {}
): MathQuestion | null => {
    const { requestType = 'STANDARD', allowZero = true } = options;

    if (requestType === 'CHALLENGE' && difficulty === DifficultyLevel.PRE_SCHOOL_CHOI) {
        return generateStandardMathQuestion(difficulty, operator, existingSignatures, options);
    }
    
    if (requestType === 'BOOSTER') {
        return generateStandardMathQuestion(difficulty, operator, existingSignatures, options);
    }

    const variantProb = Math.random();
    if (difficulty === DifficultyLevel.PRE_SCHOOL_MAM) {
        if (variantProb < 0.65) return generateStandardMathQuestion(difficulty, operator, existingSignatures, options);
        if (variantProb < 0.85) return generateMultipleChoiceMath(difficulty, operator, existingSignatures, allowZero);
        return generateTrueFalseMathQuestion(difficulty, operator, existingSignatures, allowZero);
    } else { // Chồi
        if (variantProb < 0.55) return generateStandardMathQuestion(difficulty, operator, existingSignatures, options);
        if (variantProb < 0.80) return generateMultipleChoiceMath(difficulty, operator, existingSignatures, allowZero);
        return generateTrueFalseMathQuestion(difficulty, operator, existingSignatures, allowZero);
    }
};

export const generateAdditionQuestion = (difficulty: DifficultyLevel, existingSignatures: Set<string>, options?: MathGenerationOptions): MathQuestion | null => {
    return generateQuestion(difficulty, '+', existingSignatures, options);
};

export const generateSubtractionQuestion = (difficulty: DifficultyLevel, existingSignatures: Set<string>, options?: MathGenerationOptions): MathQuestion | null => {
    return generateQuestion(difficulty, '-', existingSignatures, options);
};

export const generateMissingSignQuestion = (
    difficulty: DifficultyLevel,
    existingSignatures: Set<string>
): import('../../../types').MissingSignQuestion | null => {
    let attempts = 0;
    while (attempts < 50) {
        attempts++;
        
        const operator = Math.random() > 0.5 ? '+' : '-';
        let o1, o2, res;

        if (operator === '+') {
            if (difficulty === DifficultyLevel.GRADE_1) {
                const addObj = generateNoCarryAddition(11, 99);
                o1 = addObj.o1; o2 = addObj.o2; res = addObj.res;
            } else {
                let minO1 = 1, maxO1 = 10;
                let minO2 = 1, maxO2 = 10;
                if (difficulty === DifficultyLevel.PRE_SCHOOL_CHOI) { minO1 = 11; maxO1 = 20; minO2 = 11; maxO2 = 20; }
                o1 = Math.floor(Math.random() * (maxO1 - minO1 + 1)) + minO1;
                const maxAdd = maxO1 - o1;
                if (maxAdd < minO2) continue;
                o2 = Math.floor(Math.random() * (Math.min(maxO2, maxAdd) - minO2 + 1)) + minO2;
                res = o1 + o2;
            }
        } else {
            if (difficulty === DifficultyLevel.GRADE_1) {
                const subObj = generateNoBorrowSubtraction(11, 99, 1);
                o1 = subObj.o1; o2 = subObj.o2; res = subObj.res;
            } else {
                let minO1 = 1, maxO1 = 10;
                let minO2 = 1, maxO2 = 10;
                if (difficulty === DifficultyLevel.PRE_SCHOOL_CHOI) { minO1 = 11; maxO1 = 20; minO2 = 11; maxO2 = 20; }
                o1 = Math.floor(Math.random() * (maxO1 - minO1 + 1)) + minO1;
                const maxSub = o1 - minO1;
                if (maxSub < minO2) continue;
                o2 = Math.floor(Math.random() * (Math.min(maxO2, maxSub) - minO2 + 1)) + minO2;
                res = o1 - o2;
            }
        }

        const sig = `miss-sign-op-${o1}-${o2}-${res}`;
        if (!existingSignatures.has(sig)) {
            existingSignatures.add(sig);
            return {
                id: generateId(), type: 'missing_sign', mode: GameMode.MISSING_SIGN, difficulty,
                promptText: 'Chọn phép tính để kết quả là hoàn hảo (+ hoặc -):',
                operand1: o1, operand2: o2, result: res,
                rightAnswer: operator, options: ['+', '-']
            };
        }
    }
    return null;
};
