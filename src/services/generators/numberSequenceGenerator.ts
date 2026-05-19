import { DifficultyLevel, NumberSequenceQuestion, GameMode, SequenceTheme, FillInTheBlanksQuestion, RuleDetectiveQuestion, SortSequenceQuestion } from '../../../types';
import { generateId, shuffleArray } from '../questionUtils';

const generateRandomNumberSet = (difficulty: DifficultyLevel): number[] => {
    const isGrade1 = difficulty === DifficultyLevel.GRADE_1;
    const count = difficulty === DifficultyLevel.PRE_SCHOOL_MAM ? 4 : (isGrade1 ? 6 : 5);
    const maxNum = difficulty === DifficultyLevel.PRE_SCHOOL_MAM ? 10 : (isGrade1 ? 100 : 20);
    const minNum = isGrade1 ? 21 : 1;
    const set = new Set<number>();
    while (set.size < count) {
        set.add(Math.floor(Math.random() * (maxNum - minNum + 1)) + minNum);
    }
    return Array.from(set);
};

const generateArithmeticSequence = (difficulty: DifficultyLevel, step: number): number[] => {
    const isGrade1 = difficulty === DifficultyLevel.GRADE_1;
    const lengthOptions = difficulty === DifficultyLevel.PRE_SCHOOL_MAM ? [5, 6] : (isGrade1 ? [7, 8] : [6, 7]);
    const length = shuffleArray(lengthOptions)[0];
    let startNum: number;

    if (isGrade1) {
        // Grade 1 level: numbers between 21 and 100
        const rangeMin = 21;
        const rangeMax = 100;
        
        if (step > 0) { // Ascending
            const limit = rangeMax - (length - 1) * step;
            if (limit < rangeMin) {
                startNum = rangeMin;
            } else {
                startNum = Math.floor(Math.random() * (limit - rangeMin + 1)) + rangeMin;
            }
        } else { // Descending
            const minStart = rangeMin + (length - 1) * Math.abs(step);
            if (minStart > rangeMax) {
                startNum = rangeMax;
            } else {
                startNum = Math.floor(Math.random() * (rangeMax - minStart + 1)) + minStart;
            }
        }
    } else if (difficulty === DifficultyLevel.PRE_SCHOOL_CHOI) {
        // Chồi level: numbers are between 10 and 30
        const rangeMin = 10;
        const rangeMax = 30;

        if (step > 0) { // Ascending
            const limit = rangeMax - (length - 1) * step;
            if (limit < rangeMin) {
                startNum = rangeMin; // Fallback for unlikely invalid parameters
            } else {
                startNum = Math.floor(Math.random() * (limit - rangeMin + 1)) + rangeMin;
            }
        } else { // Descending
            const minStart = rangeMin + (length - 1) * Math.abs(step);
            if (minStart > rangeMax) {
                startNum = rangeMax; // Fallback
            } else {
                startNum = Math.floor(Math.random() * (rangeMax - minStart + 1)) + minStart;
            }
        }
    } else {
        // Mầm level: original logic with a wider range for more variety
        const rangeMax = 20;
        if (step > 0) { // Ascending
            const limit = rangeMax - (length - 1) * step;
            startNum = Math.floor(Math.random() * (limit > 1 ? limit : 2)) + 1; // ensure start is at least 1
        } else { // Descending
            const minStart = 1 + (length - 1) * Math.abs(step);
            if (rangeMax <= minStart) {
               startNum = minStart + Math.floor(Math.random() * 3);
            } else {
               startNum = Math.floor(Math.random() * (rangeMax - minStart + 1)) + minStart;
            }
        }
    }
    
    return Array.from({ length }, (_, i) => startNum + i * step);
}


const generateGrade1FillBlanksPattern = (): { fullSequence: number[], sequence: (number | null)[], answers: number[], ruleDisplay: string, step: number } => {
    const r = Math.random();
    if (r < 0.5) {
        // Arithmetic: possible steps 1,2,3,4,5,6,7, 10
        const possibleSteps = [1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6, 7, -7, 10, -10];
        const step = shuffleArray(possibleSteps)[0];
        const length = shuffleArray([8, 9, 10])[0];
        
        let startNum = 0;
        if (step > 0) {
            const maxStart = 100 - (length - 1) * step;
            startNum = Math.floor(Math.random() * (maxStart > 10 ? maxStart - 5 : 5)) + 1;
        } else {
            const minStart = 1 + (length - 1) * Math.abs(step);
            startNum = Math.floor(Math.random() * (100 - minStart + 1)) + minStart;
        }

        const fullSeq = Array.from({length}, (_, i) => startNum + i * step);
        const seq = [...fullSeq] as (number | null)[];
        const answers: number[] = [];
        
        // Blank out many items, only show first 3-4
        const showCount = shuffleArray([3, 4])[0];
        for (let i = showCount; i < length; i++) {
            answers.push(seq[i] as number);
            seq[i] = null;
        }
        
        return { fullSequence: fullSeq, sequence: seq, answers, ruleDisplay: `${step > 0 ? 'Cộng' : 'Trừ'} ${Math.abs(step)}`, step };
        
    } else if (r < 0.75) {
        // Fibonacci Sum (a_n = a_{n-1} + a_{n-2})
        const length = shuffleArray([8, 9, 10])[0];
        let a = Math.floor(Math.random() * 5) + 1;
        let b = Math.floor(Math.random() * 5) + 1;
        
        let fullSeq = [a, b];
        for(let i=2; i<length; i++) {
            if (fullSeq[i-1] + fullSeq[i-2] > 100) break;
            fullSeq.push(fullSeq[i-1] + fullSeq[i-2]);
        }
        
        const seq = [...fullSeq] as (number | null)[];
        const answers: number[] = [];
        const showCount = 3; 
        
        for (let i = showCount; i < fullSeq.length; i++) {
            answers.push(seq[i] as number);
            seq[i] = null;
        }
        
        return { fullSequence: fullSeq, sequence: seq, answers, ruleDisplay: `Tổng hai số liền trước`, step: 0 };
    } else {
        // Fibonacci Diff (a_n = a_{n-2} - a_{n-1})
        // For this to have length >= 6, a_0 must be approx 1.6 * a_1.
        let fullSeq: number[] = [];
        let valid = false;
        
        let attempts = 0;
        while (!valid && attempts < 100) {
             attempts++;
             let b = Math.floor(Math.random() * 20) + 20; // 20-39
             // Target a to be around 1.6 * b
             let aMin = Math.ceil(1.5 * b);
             let aMax = Math.floor(1.65 * b);
             if (aMax < aMin) aMax = aMin;
             let a = Math.floor(Math.random() * (aMax - aMin + 1)) + aMin;
             
             fullSeq = [a, b];
             for(let i=2; i<10; i++) {
                 let next = fullSeq[i-2] - fullSeq[i-1];
                 if (next < 0) break;
                 fullSeq.push(next);
             }
             if (fullSeq.length >= 6) valid = true;
        }
        
        // Fallback just in case
        if (!valid) fullSeq = [32, 20, 12, 8, 4, 4, 0];

        const seq = [...fullSeq] as (number | null)[];
        const answers: number[] = [];
        const showCount = 3;
        
        for (let i = showCount; i < fullSeq.length; i++) {
            answers.push(seq[i] as number);
            seq[i] = null;
        }
        return { fullSequence: fullSeq, sequence: seq, answers, ruleDisplay: `Hiệu hai số liền trước`, step: 0 };
    }
}

const generateAdvancedSequence = (difficulty: DifficultyLevel): { sequence: number[], ruleDisplay: string, step: number | null } => {
    const isGrade1 = difficulty === DifficultyLevel.GRADE_1;
    
    // Choose sequence type
    // If Grade 1: 30% chance for fibonacci-like, 70% arithmetic
    const isFibonacci = isGrade1 && Math.random() < 0.3;

    if (isFibonacci) {
        const length = shuffleArray([5, 6])[0];
        const num1 = Math.floor(Math.random() * 5) + 1; // 1 to 5
        const num2 = Math.floor(Math.random() * 5) + 1; // 1 to 5
        let seq = [num1, num2];
        for(let i=2; i<length; i++){
            seq.push(seq[i-1] + seq[i-2]);
        }
        return { sequence: seq, ruleDisplay: 'Tổng 2 số trước', step: null };
    } else {
        const possibleSteps = isGrade1 ? [1, -1, 2, -2, 5, -5, 10, -10] : (difficulty === DifficultyLevel.PRE_SCHOOL_MAM ? [1, -1] : [1, -1, 2, -2]);
        const step = shuffleArray(possibleSteps)[0];
        const seq = generateArithmeticSequence(difficulty, step);
        return { sequence: seq, ruleDisplay: `${step > 0 ? '+' : '–'} ${Math.abs(step)}`, step };
    }
}

const generateFillBlanks = (
    difficulty: DifficultyLevel,
    fullSequence: number[],
): { sequence: (number | null)[], answers: number[] } => {
    const length = fullSequence.length;
    const numBlanksOptions = difficulty === DifficultyLevel.PRE_SCHOOL_MAM ? [1, 2] : [2, 3];
    const numBlanks = shuffleArray(numBlanksOptions)[0];
    
    const sequence = [...fullSequence] as (number | null)[];
    const answers: number[] = [];
    
    const blankIndices = new Set<number>();
    
    // For Mầm, blanks are less likely to be at the very ends
    // CRITICAL FIX: The first two positions must NEVER be blank to establish the rule.
    const possibleIndices = Array.from({length}, (_, i) => i).slice(2);
    if (difficulty === DifficultyLevel.PRE_SCHOOL_MAM) {
        if (Math.random() < 0.7 && possibleIndices.length > 2) possibleIndices.pop();
    }

    const shuffledPossible = shuffleArray(possibleIndices);
    for(let i = 0; i < numBlanks; i++) {
        if (shuffledPossible[i] !== undefined) {
            blankIndices.add(shuffledPossible[i]);
        }
    }

    // Fallback if somehow no blanks were selected
    if (blankIndices.size === 0 && possibleIndices.length > 0) {
        blankIndices.add(shuffleArray(possibleIndices)[0]);
    }

    const sortedBlankIndices = Array.from(blankIndices).sort((a,b) => a-b);
    sortedBlankIndices.forEach(index => {
        answers.push(sequence[index] as number);
        sequence[index] = null;
    });

    return { sequence, answers };
}

const generateErrorsForDetective = (
    fullSequence: number[],
    numErrors: number // This will be 1
): { sequenceWithErrors: number[], errors: Record<number, number> } => {
    const length = fullSequence.length;
    const sequenceWithErrors = [...fullSequence];
    const errors: Record<number, number> = {};
    
    // A sequence must be long enough to establish a pattern before showing an error.
    // The error will be placed at index 3 or later. This requires a sequence of at least 5 numbers
    // to have a valid position for an error that isn't the last number.
    if (length < 5 || numErrors === 0) {
      return { sequenceWithErrors: fullSequence, errors: {} };
    }
    
    const errorIndices = new Set<number>();
    while(errorIndices.size < numErrors) {
        // CRITICAL FIX: The error must be at index 3 or later (the 4th number)
        // so the first 3 numbers shown to the user are always correct.
        // The last possible error position is the second to last number (index length - 2).
        const minErrorIndex = 3;
        const maxErrorIndex = length - 2;
        
        // This should not happen with current sequence lengths (5, 6, 7), but it is a robust safeguard.
        if (minErrorIndex > maxErrorIndex) break;

        const newIndex = Math.floor(Math.random() * (maxErrorIndex - minErrorIndex + 1)) + minErrorIndex;
        errorIndices.add(newIndex);
    }

    errorIndices.forEach(index => {
        const correctValue = fullSequence[index];
        errors[index] = correctValue;
        
        let wrongValue;
        do {
            const offset = shuffleArray([-2, -1, 1, 2])[0];
            wrongValue = correctValue + offset;
        } while (
            wrongValue <= 0 || // Must be positive
            wrongValue === correctValue // Must be different from the correct number
        );
        
        sequenceWithErrors[index] = wrongValue;
    });

    return { sequenceWithErrors, errors };
}

export const generateNumberSequenceQuestion = (
    difficulty: DifficultyLevel,
    existingSignatures: Set<string>
): NumberSequenceQuestion | null => {
    
    let signature: string;
    let question: NumberSequenceQuestion;
    const MAX_ATTEMPTS = 30;
    let attempts = 0;

    do {
        attempts++;
        if (attempts > MAX_ATTEMPTS) return null;

        let variant: 'fill_in_the_blanks' | 'rule_detective' | 'sort_sequence';
        const variantProb = Math.random();

        if (difficulty === DifficultyLevel.GRADE_1) {
            if (variantProb < 0.70) variant = 'fill_in_the_blanks';
            else variant = 'sort_sequence';
        } else if (difficulty === DifficultyLevel.PRE_SCHOOL_CHOI) {
            if (variantProb < 0.40) variant = 'fill_in_the_blanks';
            else if (variantProb < 0.75) variant = 'rule_detective';
            else variant = 'sort_sequence';
        } else { // Mầm
            if (variantProb < 0.50) variant = 'fill_in_the_blanks';
            else if (variantProb < 0.80) variant = 'rule_detective';
            else variant = 'sort_sequence';
        }


        const theme = shuffleArray<SequenceTheme>(['train', 'steps'])[0];
        const base = {
            id: generateId(),
            type: 'number_sequence' as const,
            mode: GameMode.NUMBER_SEQUENCE,
            difficulty,
            theme,
        };

        if (variant === 'sort_sequence') {
            const randomNumbers = generateRandomNumberSet(difficulty);
            const sortOrder = shuffleArray<'asc' | 'desc'>(['asc', 'desc'])[0];
            const fullSequence = [...randomNumbers].sort((a, b) => sortOrder === 'asc' ? a - b : b - a);
            let scrambledSequence = shuffleArray(randomNumbers);
            // Ensure it's actually scrambled
            let scrambleAttempts = 0;
            while(JSON.stringify(scrambledSequence) === JSON.stringify(fullSequence) && scrambleAttempts < 5) {
                scrambledSequence = shuffleArray(randomNumbers);
                scrambleAttempts++;
            }
            
            const promptText = `Sắp xếp các số theo thứ tự ${sortOrder === 'asc' ? 'tăng dần (bé đến lớn)' : 'giảm dần (lớn đến bé)'}:`;
            
            question = {
                ...base,
                variant,
                scrambledSequence,
                fullSequence,
                sortOrder,
                promptText,
            };
            signature = `ns-sort-${randomNumbers.sort((a,b)=>a-b).join(',')}-${sortOrder}`;
        } else { // fill_in_the_blanks or rule_detective now have similar setup
            if (difficulty === DifficultyLevel.GRADE_1 && variant === 'fill_in_the_blanks') {
                const grade1Pattern = generateGrade1FillBlanksPattern();
                question = {
                    ...base,
                    variant,
                    fullSequence: grade1Pattern.fullSequence,
                    rule: { type: 'skip_counting' as const, display: grade1Pattern.ruleDisplay, step: grade1Pattern.step },
                    sequence: grade1Pattern.sequence,
                    answers: grade1Pattern.answers,
                    ruleOptions: [], // Not needed for Grade 1
                    promptText: "Bé hãy tìm quy luật và hoàn thành dãy số nhé:",
                };
                signature = `ns-grade1-fill-${grade1Pattern.fullSequence.join(',')}-${grade1Pattern.sequence.join(',')}`;
            } else {
                const generated = generateAdvancedSequence(difficulty);
                const fullSequence = generated.sequence;
                const step = generated.step || 1; // Fallback if null (Fibonacci case)

                const correctOption = { display: generated.ruleDisplay, step: generated.step || 0 };
                const distractorSteps = new Set<number>();
                const possibleOffsets = [-2, -1, 1, 2];
                while (distractorSteps.size < 2) {
                    const offset = shuffleArray(possibleOffsets)[0];
                    const distractorStep = step + offset;
                    if (distractorStep !== 0 && distractorStep !== step) {
                        distractorSteps.add(distractorStep);
                    }
                }
                const ruleOptions = shuffleArray([
                    correctOption,
                    ...Array.from(distractorSteps).map(s => ({ display: `${s > 0 ? '+' : '–'} ${Math.abs(s)}`, step: s }))
                ]);

                if (variant === 'fill_in_the_blanks') {
                    const { sequence, answers } = generateFillBlanks(difficulty, fullSequence);
                    // If blank generation failed (e.g., sequence too short), we must retry.
                    if (answers.length === 0) {
                        signature = ''; // Invalid signature to force a retry
                        continue;
                    }
                    question = {
                        ...base,
                        variant,
                        fullSequence,
                        rule: { type: 'skip_counting' as const, step },
                        sequence,
                        answers,
                        ruleOptions, // Add rule options
                        promptText: "Bé hãy tìm quy luật và hoàn thành dãy số nhé:",
                    };
                    signature = `ns-fill-${fullSequence.join(',')}-${sequence.join(',')}`;
                } else { // rule_detective
                    const numErrors = 1; // Always generate exactly one error for this mode.
                    const { sequenceWithErrors, errors } = generateErrorsForDetective(fullSequence, numErrors);
                    
                    if (Object.keys(errors).length === 0) {
                        signature = ''; 
                        continue;
                    }

                    question = {
                        ...base,
                        variant,
                        fullSequence,
                        rule: { type: 'skip_counting' as const, step },
                        sequenceWithErrors,
                        errors,
                        ruleOptions,
                        promptText: "Bé hãy làm thám tử tìm và sửa lỗi sai nhé!",
                    };
                    signature = `ns-det-${fullSequence.join(',')}-${Object.values(errors)[0]}`;
                }
            }
        }
    } while(existingSignatures.has(signature));
    
    existingSignatures.add(signature);
    return question;
};