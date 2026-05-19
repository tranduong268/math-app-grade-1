import { DifficultyLevel, PlaceValueQuestion, GameMode, PlaceValueVariant, PlaceValueOption } from '../../../types';
import { getRandomInt, generateQuestionSignature, generateId, shuffleArray } from '../questionUtils';

export const generatePlaceValueQuestion = (
  difficulty: DifficultyLevel,
  existingSignatures: Set<string>
): PlaceValueQuestion | null => {
  let attempts = 0;
  while (attempts < 50) {
    attempts++;
    
    // Grade 1 usually goes up to 99 limit to > 20
    const isRoundTens = Math.random() < 0.2; 
    const tens = getRandomInt(isRoundTens ? 2 : 2, 9);
    const ones = isRoundTens ? 0 : getRandomInt(1, 9);
    const total = tens * 10 + ones;
    
    const variants: PlaceValueVariant[] = isRoundTens 
        ? ['round_tens', 'true_false_choice', 'number_bond'] 
        : ['find_total', 'find_tens', 'find_ones', 'number_bond', 'true_false_choice'];
    
    let variant = variants[Math.floor(Math.random() * variants.length)];
    
    // For number_bond, find missing part
    let numberBondMissing: 'tens' | 'ones' | undefined;
    if (variant === 'number_bond') {
        numberBondMissing = Math.random() > 0.5 ? 'tens' : 'ones';
    }

    let options: PlaceValueOption[] = [];
    if (variant === 'true_false_choice') {
        options = [
            { id: generateId(), text: `${tens} chục và ${ones} đơn vị`, isCorrect: true },
            { id: generateId(), text: `${tens * 10} chục và ${ones} đơn vị`, isCorrect: false },
            { id: generateId(), text: `${tens * 10} và ${ones}`, isCorrect: false },
            { id: generateId(), text: `${ones} chục và ${tens} đơn vị`, isCorrect: false }
        ];
        // Select 3 random options including the true one
        // remove the last element or randomly pick 3 out of 4 (always keep isCorrect: true)
        const wrongOptions = options.filter(o => !o.isCorrect);
        const correctOption = options.find(o => o.isCorrect)!;
        options = shuffleArray([correctOption, ...shuffleArray(wrongOptions).slice(0, 2)]);
    }

    let promptText = '';
    switch(variant) {
        case 'find_total': promptText = `${tens} chục và ${ones} đơn vị = ...`; break;
        case 'find_tens': promptText = `${total} = ... chục và ${ones} đơn vị`; break;
        case 'find_ones': promptText = `${total} = ${tens} chục và ... đơn vị`; break;
        case 'round_tens': promptText = `${total} = ... chục`; break;
        case 'number_bond': promptText = `Điền số còn thiếu vào sơ đồ tách gộp:`; break;
        case 'true_false_choice': promptText = `Chọn đáp án đúng. Số ${total} gồm:`; break;
    }
    
    const signatureStr = `${tens}_${ones}_${variant}_${numberBondMissing || ''}`;
    const signature = generateQuestionSignature(GameMode.PLACE_VALUE, signatureStr);
    
    if (existingSignatures.has(signature)) continue;

    return {
      id: generateId(),
      type: 'place_value',
      mode: GameMode.PLACE_VALUE,
      difficulty,
      tens,
      ones,
      total,
      variant,
      options,
      numberBondMissing,
      signature,
      promptText
    };
  }
  return null;
};
