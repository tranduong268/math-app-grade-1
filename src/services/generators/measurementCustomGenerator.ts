import { MeasurementQuestion, DifficultyLevel, GameMode } from '../../../types';
import { generateId, shuffleArray } from '../questionUtils';

export const generateMeasurementVisualQuestion = (
    difficulty: DifficultyLevel,
    existingSignatures: Set<string>
): MeasurementQuestion => {
    // Generate valid types based on difficulty
    const types = ['length', 'weight'];
    if (difficulty !== DifficultyLevel.PRE_SCHOOL_MAM) {
        types.push('height', 'capacity', 'conversion', 'temperature');
    }
    
    // Fallback or override testing
    const type = shuffleArray(types)[0] as 'length' | 'height' | 'weight' | 'capacity' | 'conversion' | 'temperature';
    const isManualInput = Math.random() > 0.4;

    if (type === 'length' || type === 'height') {
        const isHeight = type === 'height';
        const length = difficulty === DifficultyLevel.PRE_SCHOOL_MAM ? Math.floor(Math.random() * 5) + 3 : Math.floor(Math.random() * 8) + 4;
        let start = 0;
        if (type === 'length' && difficulty !== DifficultyLevel.PRE_SCHOOL_MAM && Math.random() > 0.5) {
            start = Math.floor(Math.random() * 3) + 1;
        }
        const end = start + length;
        const unit = isHeight && Math.random() > 0.5 ? 'm' : 'cm';

        return {
            id: generateId(),
            mode: GameMode.MEASUREMENT_VISUAL,
            type: 'measurement',
            subType: type,
            difficulty,
            promptText: isHeight ? `Bé nhìn xem, toà nhà này cao bao nhiêu ${unit}?` : `Bé nhìn thước kẻ xem, vật này dài bao nhiêu ${unit} nhé!`,
            imageContext: isHeight ? 'height_building' : 'ruler_pencil',
            measureData: {
                rulerStart: start,
                rulerEnd: end,
                objectLength: length
            },
            answer: length,
            unit: unit as any,
            blanks: isManualInput ? ['_'] : undefined,
            options: isManualInput ? undefined : generateOptions(length, [length + 1, end, length - 1, length + 2], unit)
        };
    } else if (type === 'weight') {
        const emojis = ['🍉', '🎁', '🎃', '📚', '🧸', '🐷', '🏀'];
        const emoji = shuffleArray(emojis)[0];
        const numItems = (difficulty !== DifficultyLevel.PRE_SCHOOL_MAM && Math.random() > 0.5) ? (Math.random() > 0.5 ? 2 : 3) : 1;
        const singleWeight = Math.floor(Math.random() * 4) + 1;
        const totalWeight = numItems * singleWeight;
        const emojiStr = Array(numItems).fill(emoji).join('');

        return {
            id: generateId(),
            mode: GameMode.MEASUREMENT_VISUAL,
            type: 'measurement',
            subType: 'weight',
            difficulty,
            promptText: numItems > 1 ? `${emojiStr} cân nặng ${totalWeight}kg. Hỏi 1 ${emoji} nặng bao nhiêu kg?` : `Bé xem ${emoji} nặng bao nhiêu kg?`,
            imageContext: 'scale',
            measureData: {
                leftWeight: totalWeight,
                rightWeight: totalWeight,
                leftItemEmoji: emojiStr
            },
            answer: singleWeight,
            unit: 'kg' as any,
            blanks: isManualInput ? ['_'] : undefined,
            options: isManualInput ? undefined : generateOptions(singleWeight, [singleWeight + 1, Math.max(1, singleWeight - 1), singleWeight + 2, totalWeight], 'kg')
        };
    } else if (type === 'capacity') {
        const level = Math.floor(Math.random() * 6) + 2; // 2 to 7
        const capacity = level + Math.floor(Math.random() * 3) + 1; // max capacity is bigger
        
        return {
            id: generateId(),
            mode: GameMode.MEASUREMENT_VISUAL,
            type: 'measurement',
            subType: 'capacity',
            difficulty,
            promptText: "Bé nhìn bình nước xem có bao nhiêu lít nước nhé!",
            imageContext: 'water_jug',
            measureData: {
                waterLevel: level,
                maxCapacity: capacity
            },
            answer: level,
            unit: 'l',
            blanks: isManualInput ? ['_'] : undefined,
            options: isManualInput ? undefined : generateOptions(level, [capacity, level + 1, Math.max(1, level - 1), level + 2], 'l')
        };
    } else if (type === 'conversion') {
        const conversions = [
            { rate: 10, fromUnit: 'dm', toUnit: 'cm', max: 9 }, // 1dm = 10cm
            { rate: 100, fromUnit: 'm', toUnit: 'cm', max: 5 }, // 1m = 100cm
            { rate: 10, fromUnit: 'cm', toUnit: 'mm', max: 9 },
            { rate: 1000, fromUnit: 'km', toUnit: 'm', max: 5 },
            { rate: 1000, fromUnit: 'kg', toUnit: 'g', max: 5 },
            { rate: 1000, fromUnit: 'l', toUnit: 'ml', max: 5 }
        ];
        // Ensure reverse is sometimes possible (e.g. 20cm = 2dm)
        const isReverse = Math.random() > 0.5;
        const conv = shuffleArray(conversions)[0];
        
        const baseVal = Math.floor(Math.random() * conv.max) + 1;
        const largeVal = baseVal * conv.rate;
        
        const fromVal = isReverse ? largeVal : baseVal;
        const toVal = isReverse ? baseVal : largeVal;
        const displayFromUnit = isReverse ? conv.toUnit : conv.fromUnit;
        const displayToUnit = isReverse ? conv.fromUnit : conv.toUnit;

        return {
            id: generateId(),
            mode: GameMode.MEASUREMENT_VISUAL,
            type: 'measurement',
            subType: 'conversion',
            difficulty,
            promptText: `${fromVal}${displayFromUnit} = ? ${displayToUnit}. Bé hãy quy đổi nhé!`,
            imageContext: 'conversion_board',
            measureData: {
                conversionFrom: fromVal,
                conversionFromUnit: displayFromUnit,
                conversionToUnit: displayToUnit,
                conversionRate: conv.rate // purely metadata if needed
            },
            answer: toVal,
            unit: displayToUnit as any,
            blanks: isManualInput ? ['_'] : undefined,
            options: isManualInput ? undefined : generateOptions(toVal, [isReverse ? toVal * 10 : toVal / 10, toVal + 10, Math.max(1, toVal - 10), toVal * 2], displayToUnit)
        };
    } else { // temperature
        // 10 to 40 step 2 or 5
        const isStep5 = Math.random() > 0.5;
        const temp = isStep5 ? (Math.floor(Math.random() * 7) + 2) * 5 : (Math.floor(Math.random() * 16) + 10) * 2;
        
        return {
            id: generateId(),
            mode: GameMode.MEASUREMENT_VISUAL,
            type: 'measurement',
            subType: 'temperature',
            difficulty,
            promptText: "Bé nhìn nhiệt kế xem hôm nay là bao nhiêu độ nhé!",
            imageContext: 'thermometer',
            measureData: {
                temperatureValue: temp
            },
            answer: temp,
            unit: '°C' as any,
            blanks: isManualInput ? ['_'] : undefined,
            options: isManualInput ? undefined : generateOptions(temp, [temp + 5, temp - 5, temp + 10, temp - 10], '°C')
        };
    }
};

const generateOptions = (correct: number, fallbacks: number[], unit: string) => {
    let opts = [{ id: generateId(), text: `${correct} ${unit}`, isCorrect: true }];
    for (let f of fallbacks) {
        if (!opts.some(o => Math.round(parseFloat(o.text)) === Math.round(f))) { // Check integer part match to avoid dups
            opts.push({ id: generateId(), text: `${f} ${unit}`, isCorrect: false });
        }
    }
    // limit to 3 options
    opts = opts.slice(0, 3);
    return shuffleArray(opts);
};

