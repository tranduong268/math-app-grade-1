import { DifficultyLevel, NumberBondQuestion, GameMode } from '../../../types';
import { getRandomInt, generateQuestionSignature } from '../questionUtils';

export const generateNumberBondQuestion = (
  difficulty: DifficultyLevel,
  existingSignatures: Set<string>
): NumberBondQuestion | null => {
  const MAX_ATTEMPTS = 50;
  let attempts = 0;

  // Determine max sum based on difficulty
  let minTotal = 4;
  let maxTotal = 10;
  if (difficulty === DifficultyLevel.GRADE_1) {
      minTotal = 21;
      maxTotal = 100;
  } else if (difficulty === DifficultyLevel.PRE_SCHOOL_CHOI) {
      minTotal = 11;
      maxTotal = 20;
  }

  while (attempts < MAX_ATTEMPTS) {
    attempts++;

    // Generate total and parts
    // Ensure total is at least 2 so parts can be non-zero (or allow zero depending on rules, let's say parts > 0)
    const total = getRandomInt(minTotal, maxTotal); // Make it slightly interesting
    const part1 = getRandomInt(1, total - 1);
    const part2 = total - part1;

    // Decide which part is missing
    const missingOptions: ('total' | 'part1' | 'part2')[] = ['total', 'part1', 'part2'];
    const missing = missingOptions[getRandomInt(0, 2)];

    let correctAnswer: number;
    let promptText: string;

    if (missing === 'total') {
      correctAnswer = total;
      promptText = 'Điền số thích hợp vào ô trống.';
    } else if (missing === 'part1') {
      correctAnswer = part1;
      promptText = 'Điền số thích hợp vào ô trống.';
    } else {
      correctAnswer = part2;
      promptText = 'Điền số thích hợp vào ô trống.';
    }

    const signature = generateQuestionSignature(GameMode.NUMBER_BOND, `${total}_${part1}_${part2}_${missing}`);

    if (existingSignatures.has(signature)) {
      continue;
    }

    existingSignatures.add(signature);

    return {
      id: Math.random().toString(36).substring(7),
      mode: GameMode.NUMBER_BOND,
      type: 'number_bond',
      difficulty,
      promptText,
      total,
      part1,
      part2,
      missing,
      options: [] // We can populate this if we want multiple choice later, for now we will use Numpad
    };
  }

  return null;
};
