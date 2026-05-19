import { DifficultyLevel, NumberPyramidQuestion, PyramidCell, GameMode } from '../../../types';
import { getRandomInt, generateQuestionSignature, generateId } from '../questionUtils';

const generateGrade1NoCarryTriple = (): number[] => {
   let a = 0, b = 0, c = 0, top = 0;
   let valid = false;
   while (!valid) {
       const bt = Math.floor(Math.random() * 4);
       const bu = Math.floor(Math.random() * 4);
       const maxT = 9 - 2 * bt;
       const at = Math.floor(Math.random() * (maxT + 1));
       const ct = Math.floor(Math.random() * (maxT - at + 1));
       
       const maxU = 9 - 2 * bu;
       const au = Math.floor(Math.random() * (maxU + 1));
       const cu = Math.floor(Math.random() * (maxU - au + 1));
       
       a = at * 10 + au;
       b = bt * 10 + bu;
       c = ct * 10 + cu;
       
       top = a + 2 * b + c;
       if (top > 20 && top <= 99 && a > 0 && b > 0 && c > 0) {
           valid = true;
       }
   }
   return [a, b, c];
};

export const generateNumberPyramidQuestion = (
  difficulty: DifficultyLevel,
  existingSignatures: Set<string>
): NumberPyramidQuestion | null => {
  const MAX_ATTEMPTS = 50;
  let attempts = 0;

  const levels = (difficulty === DifficultyLevel.PRE_SCHOOL_MAM || difficulty === DifficultyLevel.GRADE_1) ? 3 : 4;
  const numMissingCells = difficulty === DifficultyLevel.PRE_SCHOOL_MAM ? getRandomInt(2, 3) : getRandomInt(3, 4);

  const isSolvable = (pyramid: PyramidCell[][], variant: 'addition' | 'subtraction') => {
    // Create a grid of 'known' booleans
    const known = pyramid.map(row => row.map(cell => !cell.isMissing));
    let madeProgress = true;
    while (madeProgress) {
      madeProgress = false;
      for (let r = 0; r < pyramid.length - 1; r++) {
        for (let c = 0; c < pyramid[r].length; c++) {
          // Triangle: top = r,c; left = r+1,c; right = r+1,c+1
          let topKnown = known[r][c];
          let leftKnown = known[r + 1][c];
          let rightKnown = known[r + 1][c + 1];

          if (!topKnown && leftKnown && rightKnown) {
            known[r][c] = true;
            madeProgress = true;
          } else if (!leftKnown && topKnown && rightKnown) {
            known[r + 1][c] = true;
            madeProgress = true;
          } else if (!rightKnown && topKnown && leftKnown) {
            known[r + 1][c + 1] = true;
            madeProgress = true;
          }
        }
      }
    }
    return known.every(row => row.every(k => k));
  };

  while (attempts < MAX_ATTEMPTS) {
    attempts++;

    // Randomly choose addition or subtraction pyramid
    const variant: 'addition' | 'subtraction' = Math.random() > 0.5 ? 'addition' : 'subtraction';

    const fullPyramid: number[][] = [];

    if (variant === 'addition') {
      // Generate basic pyramid bottom-up
      if (difficulty === DifficultyLevel.GRADE_1) {
          const bottomRow = generateGrade1NoCarryTriple();
          fullPyramid[levels - 1] = bottomRow;
      } else {
        let minBase = 0;
        let maxBase = 5;
        const bottomRow = Array.from({ length: levels }, () => getRandomInt(minBase, maxBase));
        fullPyramid[levels - 1] = bottomRow;
      }
      
      for (let r = levels - 2; r >= 0; r--) {
        fullPyramid[r] = [];
        for (let c = 0; c <= r; c++) {
          fullPyramid[r][c] = fullPyramid[r + 1][c] + fullPyramid[r + 1][c + 1];
        }
      }
    } else {
      // Generate subtraction pyramid right-to-left
      // Rightmost diagonal is generated randomly
      if (difficulty === DifficultyLevel.GRADE_1) {
          const rightEdge = generateGrade1NoCarryTriple();
          for (let r = 0; r < levels; r++) {
              fullPyramid[r] = [];
              fullPyramid[r][r] = rightEdge[r];
          }
      } else {
          let minEdge = 1;
          let maxEdge = 4;
          for (let r = 0; r < levels; r++) {
            fullPyramid[r] = [];
            fullPyramid[r][r] = getRandomInt(minEdge, maxEdge); // Random right edge
          }
      }
      
      // Calculate remaining cells: left = top + right
      for (let r = 1; r < levels; r++) {
        for (let c = r - 1; c >= 0; c--) {
          fullPyramid[r][c] = fullPyramid[r - 1][c] + fullPyramid[r][c + 1];
        }
      }
    }

    if (difficulty === DifficultyLevel.GRADE_1 && fullPyramid[0][0] <= 20) {
      continue; // Force top value > 20 for Grade 1
    }
    if (fullPyramid[0][0] > 100) {
      continue; // Keep under 100 for all difficulty
    }

    // Attempt to drill holes
    for (let tryHole = 0; tryHole < 50; tryHole++) {
      const candidate: PyramidCell[][] = fullPyramid.map(row => 
        row.map(val => ({ value: val, isMissing: false }))
      );

      let hiddenCount = 0;
      while (hiddenCount < numMissingCells) {
        const r = getRandomInt(0, levels - 1);
        const c = getRandomInt(0, r);
        if (!candidate[r][c].isMissing) {
          candidate[r][c].isMissing = true;
          hiddenCount++;
        }
      }

      if (isSolvable(candidate, variant)) {
        // Build signature to check duplicates
        const signatureStr = `${variant}|` + candidate.map(row => 
          row.map(cell => cell.isMissing ? '?' : cell.value).join(',')
        ).join('|');

        const signature = generateQuestionSignature(GameMode.NUMBER_PYRAMID, signatureStr);

        if (!existingSignatures.has(signature)) {
          existingSignatures.add(signature);
          return {
            id: generateId(),
            mode: GameMode.NUMBER_PYRAMID,
            type: 'number_pyramid',
            variant,
            difficulty,
            promptText: variant === 'addition' ? 'Điền số thích hợp vào tháp cộng (ô trên bằng tổng 2 ô dưới):' : 'Điền số thích hợp vào tháp trừ (ô trên bằng hiệu 2 ô dưới):',
            pyramidData: candidate
          };
        }
        break; // duplicate signature, go back to top string loop
      }
    }
  }

  return null;
};
