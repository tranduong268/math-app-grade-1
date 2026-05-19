import { DifficultyLevel, GameMode, MathMatchingQuestion, MathMatchingNode } from '../../../types';
import { generateId, shuffleArray } from '../questionUtils';

// Helpers for GRADE_1 no-carry/no-borrow requirements
const generateNoCarryAddition = (minTotal: number, maxTotal: number, fixedTotal?: number): { o1: number, o2: number, res: number } => {
    let res = fixedTotal !== undefined ? fixedTotal : Math.floor(Math.random() * (maxTotal - minTotal + 1)) + minTotal;
    if (res > 99) res = 99;
    
    const resTens = Math.floor(res / 10);
    const resUnits = res % 10;
    
    const o1Tens = Math.floor(Math.random() * (resTens + 1));
    const o1Units = Math.floor(Math.random() * (resUnits + 1));
    
    const o1 = o1Tens * 10 + o1Units;
    const o2 = (resTens - o1Tens) * 10 + (resUnits - o1Units);
    
    return { o1, o2, res };
};

const generateNoBorrowSubtraction = (minMinuend: number, maxMinuend: number, fixedResult?: number): { o1: number, o2: number, res: number } => {
    let maxAttempts = 20;
    while(maxAttempts > 0) {
        let o1 = Math.floor(Math.random() * (maxMinuend - minMinuend + 1)) + minMinuend;
        if (o1 > 99) o1 = 99;

        const o1Tens = Math.floor(o1 / 10);
        const o1Units = o1 % 10;
        
        let o2 = 0;
        let innerAttempts = 10;
        while(innerAttempts > 0) {
            const o2Tens = Math.floor(Math.random() * (o1Tens + 1));
            const o2Units = Math.floor(Math.random() * (o1Units + 1));
            o2 = o2Tens * 10 + o2Units;
            const res = o1 - o2;
            if (fixedResult !== undefined) {
                if (res === fixedResult) return { o1, o2, res };
            } else {
                return { o1, o2, res };
            }
            innerAttempts--;
        }
        maxAttempts--;
    }
    // Fallback if strict constraints fail
    const fallbackRes = fixedResult !== undefined ? fixedResult : 11;
    return { o1: fallbackRes + 10, o2: 10, res: fallbackRes };
};

export const generateMathMatchingQuestion = (
    difficulty: DifficultyLevel,
    existingSignatures: Set<string>
): MathMatchingQuestion | null => {
    // Basic (Mầm): 3 or 4 results, 1 expression each -> 2 rows
    // Advanced (Chồi): 4 results, 2 expressions each -> 3 rows
    const isAdvanced = difficulty === DifficultyLevel.PRE_SCHOOL_CHOI;
    const isGrade1 = difficulty === DifficultyLevel.GRADE_1;
    const is3Row = isAdvanced || isGrade1;
    const numResults = is3Row ? 4 : 3;
    let minNumber = 2;
    let maxNumber = 10;
    if (isGrade1) {
        minNumber = 20; // Will be overridden by no-carry/no-borrow mostly, but keep for bounds
        maxNumber = 99;
    } else if (isAdvanced) {
        minNumber = 2;
        maxNumber = 20;
    }
    
    const signatureBase = 'mm-math-';
    const MAX_GENERATION_ATTEMPTS = 50;
    let generationAttempts = 0;

    do {
        generationAttempts++;
        if (generationAttempts > MAX_GENERATION_ATTEMPTS) return null;

        const resultsTracker = new Set<number>();
        const generatedResults: number[] = [];
        
        while(generatedResults.length < numResults) {
             const res = Math.floor(Math.random() * (maxNumber - minNumber + 1)) + minNumber;
             if (!resultsTracker.has(res)) {
                 resultsTracker.add(res);
                 generatedResults.push(res);
             }
        }

        // Generate expressions for each result
        // For basic: 1 expression per result
        // For advanced: 2 expressions per result (1 for top, 1 for bottom)
        const topRowNodes: MathMatchingNode[] = [];
        const middleRowNodes: MathMatchingNode[] = [];
        const bottomRowNodes: MathMatchingNode[] = [];
        
        const usedNormalizedExps = new Set<string>();
        
        generatedResults.forEach(res => {
            // Middle row node (result)
            middleRowNodes.push({
                id: generateId(),
                matchId: res,
                display: res.toString(),
                nodeType: 'result',
                position: 'middle',
                isMatched: false,
                isSelected: false
            });

            // Need to generate 1 expression for top, and potentially 1 for bottom
            const expCount = is3Row ? 2 : 1;
            const expsForThisResult: string[] = [];
            
            for(let i=0; i<expCount; i++) {
                let exp = '';
                let expAttempts = 0;
                do {
                    const isAddition = Math.random() > 0.5;
                    let normalizedExp = '';
                    if (isAddition) {
                        if (isGrade1) {
                             const { o1, o2 } = generateNoCarryAddition(20, 99, res);
                             exp = `${o1} + ${o2}`;
                             normalizedExp = `${Math.min(o1, o2)}+${Math.max(o1, o2)}`;
                        } else {
                            const minOp = 1;
                            const maxOp = res - minOp;
                            if (maxOp < minOp) {
                                expAttempts++;
                                continue;
                            }
                            const op1 = Math.floor(Math.random() * (maxOp - minOp + 1)) + minOp;
                            const op2 = res - op1;
                            exp = `${op1} + ${op2}`;
                            normalizedExp = `${Math.min(op1, op2)}+${Math.max(op1, op2)}`;
                        }
                    } else {
                        if (isGrade1) {
                             const { o1, o2 } = generateNoBorrowSubtraction(res, 99, res);
                             exp = `${o1} - ${o2}`;
                             normalizedExp = `${o1}-${o2}`;
                        } else {
                            const maxStart = isAdvanced ? Math.min(res + 10, 20) : Math.min(res + 5, 10);
                            const minStart = res;
                            if (maxStart < minStart) {
                                expAttempts++;
                                continue;
                            }
                            const op1 = Math.floor(Math.random() * (maxStart - minStart + 1)) + minStart;
                            const op2 = op1 - res;
                            exp = `${op1} - ${op2}`;
                            normalizedExp = `${op1}-${op2}`;
                        }
                    }
                    expAttempts++;
                    
                    if (!usedNormalizedExps.has(normalizedExp)) {
                        usedNormalizedExps.add(normalizedExp);
                        break;
                    }
                } while (expAttempts < 20);
                
                expsForThisResult.push(exp);
            }
            
            // Add top expression
            topRowNodes.push({
                id: generateId(),
                matchId: res,
                display: expsForThisResult[0],
                nodeType: 'expression',
                position: 'top',
                isMatched: false,
                isSelected: false
            });
            
            if (is3Row && expsForThisResult.length > 1) {
                // Add bottom expression
                bottomRowNodes.push({
                    id: generateId(),
                    matchId: res,
                    display: expsForThisResult[1],
                    nodeType: 'expression',
                    position: 'bottom',
                    isMatched: false,
                    isSelected: false
                });
            }
        });

        // Validate uniqueness of the full question
        const sigPart = generatedResults.slice().sort((a,b)=>a-b).join('-');
        const fullSig = signatureBase + (is3Row ? '3row-' : '2row-') + sigPart;
        
        if (!existingSignatures.has(fullSig)) {
            existingSignatures.add(fullSig);
            
            return {
                id: generateId(),
                type: 'math_matching',
                mode: GameMode.MATH_MATCHING,
                difficulty,
                variant: is3Row ? '3-row' : '2-row',
                promptText: "Nối phép tính với kết quả đúng:",
                topRow: shuffleArray(topRowNodes),
                middleRow: shuffleArray(middleRowNodes),
                bottomRow: is3Row ? shuffleArray(bottomRowNodes) : undefined
            };
        }
    } while (generationAttempts <= MAX_GENERATION_ATTEMPTS);

    return null;
};
