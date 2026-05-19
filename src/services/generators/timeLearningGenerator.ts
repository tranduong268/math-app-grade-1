import { DifficultyLevel, TimeLearningQuestion, GameMode, TimeLearningOption, TimeLearningVariant } from '../../../types';
import { getRandomInt, generateQuestionSignature, generateId, shuffleArray } from '../questionUtils';

export const generateTimeLearningQuestion = (
  difficulty: DifficultyLevel,
  existingSignatures: Set<string>
): TimeLearningQuestion | null => {
  let attempts = 0;
  while (attempts < 50) {
    attempts++;
    
    // Determine the minute interval: 0, 30, 5, 10, ... 55
    let minutes: number;
    let minuteTypeProp = Math.random();
    if (difficulty === DifficultyLevel.GRADE_1) {
        const rand = Math.random();
        if (rand < 0.6) minutes = 0;
        else if (rand < 0.8) minutes = 30;
        else {
            const allowed = [5, 10, 15, 20];
            minutes = allowed[getRandomInt(0, allowed.length - 1)];
        }
    } else if (difficulty === DifficultyLevel.PRE_SCHOOL_CHOI || difficulty === DifficultyLevel.PRE_SCHOOL_MAM) {
        minutes = 0; // Only o'clock for preschool
    } else {
        if (minuteTypeProp < 0.4) {
          minutes = 0; // o'clock
        } else if (minuteTypeProp < 0.7) {
          minutes = 30; // half-past
        } else {
          // 5-minute increments (except 0 and 30)
          const allowedMinutes = [5, 10, 15, 20, 25, 35, 40, 45, 50, 55];
          minutes = allowedMinutes[getRandomInt(0, allowedMinutes.length - 1)];
        }
    }

    const hours = getRandomInt(1, 12);
    const variant: TimeLearningVariant = Math.random() < 0.5 ? 'read_clock' : 'match_clock';
    
    const signatureStr = `${hours}_${minutes}_${variant}`;
    const signature = generateQuestionSignature(GameMode.TIME_LEARNING, signatureStr);
    
    if (existingSignatures.has(signature)) continue;

    // Helper to generate text for a time
    const getTimeText = (h: number, m: number) => {
        if (m === 0) return `${h} giờ`;
        if (m === 30) return `${h} giờ rưỡi (${h} giờ 30 phút)`;
        if (m > 30) {
            const nextHour = h === 12 ? 1 : h + 1;
            const remainingMinutes = 60 - m;
            return `${h} giờ ${m} phút (${nextHour} giờ kém ${remainingMinutes} phút)`;
        }
        return `${h} giờ ${m} phút`;
    };

    const timeStr = getTimeText(hours, minutes);
    let promptText = '';
    const options: TimeLearningOption[] = [];

    if (variant === 'read_clock') {
        promptText = `Đồng hồ đang chỉ mấy giờ?`;
        options.push({ id: generateId(), text: timeStr, isCorrect: true });
        
        while (options.length < 4) {
            const wrongHours = getRandomInt(1, 12);
            let wrongMinutes;
            if (difficulty === DifficultyLevel.PRE_SCHOOL_MAM || difficulty === DifficultyLevel.PRE_SCHOOL_CHOI) {
                wrongMinutes = 0;
            } else if (difficulty === DifficultyLevel.GRADE_1) {
                const rand = Math.random();
                if (rand < 0.6) wrongMinutes = 0;
                else if (rand < 0.8) wrongMinutes = 30;
                else {
                    const allowed = [5, 10, 15, 20];
                    wrongMinutes = allowed[getRandomInt(0, allowed.length - 1)];
                }
            } else if (minutes === 0 || minutes === 30) {
                wrongMinutes = Math.random() > 0.5 ? 0 : 30;
            } else {
                const allowedMinutes = [5, 10, 15, 20, 25, 35, 40, 45, 50, 55];
                wrongMinutes = allowedMinutes[getRandomInt(0, allowedMinutes.length - 1)];
            }
            const wrongTimeStr = getTimeText(wrongHours, wrongMinutes);
            
            if (!options.some(o => o.text === wrongTimeStr)) {
                options.push({ id: generateId(), text: wrongTimeStr, isCorrect: false });
            }
        }
    } else {
        promptText = `Bây giờ là ${timeStr}, thì hình nào dưới đây chỉ đúng?`;
        options.push({ id: generateId(), clockFace: { hours, minutes }, isCorrect: true });
        
        while (options.length < 4) {
            const wrongHours = getRandomInt(1, 12);
            let wrongMinutes;
            if (difficulty === DifficultyLevel.PRE_SCHOOL_MAM || difficulty === DifficultyLevel.PRE_SCHOOL_CHOI) {
                wrongMinutes = 0;
            } else if (difficulty === DifficultyLevel.GRADE_1) {
                const rand = Math.random();
                if (rand < 0.6) wrongMinutes = 0;
                else if (rand < 0.8) wrongMinutes = 30;
                else {
                    const allowed = [5, 10, 15, 20];
                    wrongMinutes = allowed[getRandomInt(0, allowed.length - 1)];
                }
            } else if (minutes === 0 || minutes === 30) {
                wrongMinutes = Math.random() > 0.5 ? 0 : 30;
            } else {
                const allowedMinutes = [5, 10, 15, 20, 25, 35, 40, 45, 50, 55];
                wrongMinutes = allowedMinutes[getRandomInt(0, allowedMinutes.length - 1)];
            }
            
            if (!options.some(o => o.clockFace?.hours === wrongHours && o.clockFace?.minutes === wrongMinutes)) {
                options.push({ id: generateId(), clockFace: { hours: wrongHours, minutes: wrongMinutes }, isCorrect: false });
            }
        }
    }

    return {
      id: generateId(),
      type: 'time_learning',
      mode: GameMode.TIME_LEARNING,
      difficulty,
      hours,
      minutes,
      variant,
      options: shuffleArray(options),
      signature,
      promptText,
    };
  }
  return null;
};
