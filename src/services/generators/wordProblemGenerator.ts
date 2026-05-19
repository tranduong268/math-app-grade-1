import { DifficultyLevel, WordProblemQuestion, GameMode } from '../../../types';
import { getRandomInt, generateQuestionSignature, generateId } from '../questionUtils';

const ADDITION_TEMPLATES = [
  "Có {A} con chim trên cành, {B} con chim bay tới. Hỏi có tất cả bao nhiêu con chim?",
  "Bé có {A} quả táo, mẹ cho bé thêm {B} quả táo nữa. Hỏi bé có tất cả bao nhiêu quả táo?",
  "Trong rổ có {A} quả cam và đội {B} quả dưa hấu. Hỏi trong rổ có tổng cộng bao nhiêu quả?"
];

const SUBTRACTION_TEMPLATES = [
  "Có {A} con cá trong hồ, {B} con cá bơi đi. Hỏi hồ còn lại bao nhiêu con cá?",
  "Bạn An có {A} viên bi, bạn An cho em {B} viên. Hỏi bạn An còn lại mấy viên bi?",
  "Cành cây có {A} chiếc lá, có {B} chiếc lá rụng xuống. Hỏi trên cành còn mấy chiếc lá?"
];

export const generateWordProblemQuestion = (
  difficulty: DifficultyLevel,
  existingSignatures: Set<string>
): WordProblemQuestion | null => {
  let attempts = 0;
  while (attempts < 50) {
    attempts++;
    
    const isAddition = Math.random() > 0.5;
    
    let answer = 0;
    let A = 0;
    let B = 0;

    if (isAddition) {
        A = getRandomInt(20, 80);
        B = getRandomInt(20, 100 - A); // Ensure sum <= 100
        answer = A + B;
        if (answer <= 20 || B < 20) continue; // Keep >= 20
    } else {
        A = getRandomInt(40, 100); // Start higher to allow A - B >= 20
        B = getRandomInt(20, A - 20 > 0 ? A - 20 : 20); 
        answer = A - B;
        if (answer < 20) continue; // Keep >= 20
    }

    const templates = isAddition ? ADDITION_TEMPLATES : SUBTRACTION_TEMPLATES;
    const template = templates[getRandomInt(0, templates.length - 1)];
    const text = template.replace('{A}', A.toString()).replace('{B}', B.toString());
    
    const signatureStr = text; // Text is unique enough
    const signature = generateQuestionSignature(GameMode.WORD_PROBLEM, signatureStr);
    
    if (existingSignatures.has(signature)) continue;

    return {
      id: generateId(),
      type: 'word_problem',
      mode: GameMode.WORD_PROBLEM,
      difficulty,
      text,
      answer,
      signature,
      promptText: 'Đọc kỹ câu hỏi và trả lời:',
    };
  }
  return null;
};
