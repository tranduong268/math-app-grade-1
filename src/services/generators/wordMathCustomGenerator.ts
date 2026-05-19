import { WordMathQuestion, DifficultyLevel, GameMode } from '../../../types';
import { generateId, shuffleArray } from '../questionUtils';

// Logical Context Groupings for more coherent stories
const CONTEXTS = [
    {
        type: 'animals',
        items: ['con chim', 'con mèo', 'con gà', 'con chó', 'con vịt', 'con bò', 'con cừu', 'con cá'],
        addActions: ['mua thêm', 'được người ta tặng thêm', 'mới sinh thêm đàn con gồm', 'xin thêm được'],
        subActions: ['chạy đi mất', 'vừa bán đi', 'đi lạc mất', 'chết đi', 'cho người khác'],
        where: ['Trang trại nhà', 'Ngoài sân nhà', 'Nhà', 'Khu vườn nhà']
    },
    {
        type: 'fruits',
        items: ['quả táo', 'quả xoài', 'quả chuối', 'quả cam', 'quả dứa', 'quả bưởi', 'cái bánh', 'cái kẹo'],
        addActions: ['mua hái bé thêm', 'được mẹ cho thêm', 'đi chợ mua thêm', 'được bà đem cho thêm'],
        subActions: ['ăn mất', 'đem biếu người khác', 'cho em một người', 'làm rớt mất'],
        where: ['Trong rổ nhà', 'Trên mâm nhà', 'Trên bàn nhà', 'Trong tủ lạnh nhà']
    },
    {
        type: 'school',
        items: ['quyển vở', 'chiếc bút chì', 'cái nhãn vở', 'cục tẩy', 'chiếc thước kẻ', 'hộp màu'],
        addActions: ['được mẹ mua cho thêm', 'được cô giáo tặng thêm', 'xin bạn được thêm'],
        subActions: ['đã dùng hết', 'cho bạn mượn', 'làm rơi mất ở lớp', 'đem đi tặng bạn'],
        where: ['Trong cặp sách của', 'Trong hộp bút của', 'Góc học tập của', 'Bạn']
    },
    {
        type: 'books',
        items: ['quyển truyện tranh', 'quyển sách giáo khoa', 'báo thiếu nhi', 'quyển tiểu thuyết'],
        addActions: ['nhập mới thêm', 'được quyên góp thêm', 'nhà trường mua tặng thêm'],
        subActions: ['cho học sinh mượn', 'bị rách và phải huỷ', 'đem đi tặng lớp khác'],
        where: ['Thư viện lớp của', 'Thư viện trường của', 'Tủ sách nhà lớp']
    },
    {
        type: 'plants',
        items: ['chậu hoa', 'cây chuối', 'cây hoa hồng', 'cây cảnh', 'luống rau'],
        addActions: ['trồng thêm', 'bứng về trồng thêm', 'mang gốc mới về thêm'],
        subActions: ['bị héo mất', 'nhổ đem đi chỗ khác', 'mang đem đi bán', 'bị ngập chết'],
        where: ['Ngoài ban công của', 'Khu vườn của', 'Cảnh quan trường của']
    },
    {
        type: 'toys',
        items: ['viên bi', 'chiếc xe mô hình', 'chiếc kẹp tóc', 'chiếc ô tô đồ chơi', 'cái nơ', 'con thú bông'],
        addActions: ['được tặng thêm', 'sưu tầm thêm được', 'nhặt được thêm'],
        subActions: ['làm hỏng mất', 'đem cho bạn bè', 'rơi đâu mất tiêu', 'bị hỏng'],
        where: ['Trên kệ đồ chơi nhà', 'Trong phòng ngủ của', 'Bộ sưu tập của']
    }
];

const NAMES = ["Lan", "Hùng", "Bình", "Mai", "Nam", "Nga", "Minh", "Khánh", "Tuấn", "Hương", "Trang", "Phong", "Hoa", "Vy", "Bảo", "Linh"];

export const generateWordMathAdditionQuestion = (
    difficulty: DifficultyLevel,
    existingSignatures: Set<string>
): WordMathQuestion => {
    const contextGroup = shuffleArray([...CONTEXTS])[0];
    const name = shuffleArray(NAMES)[0];
    const item = shuffleArray(contextGroup.items)[0];
    const action = shuffleArray(contextGroup.addActions)[0];
    const whereStrRaw = shuffleArray(contextGroup.where)[0];
    
    // Resolve "Bạn X" vs "Trang trại của X"
    const whereStr = whereStrRaw === 'Bạn' ? `Bạn ${name}` : `${whereStrRaw} ${name}`;

    let startObj = 0;
    let addObj = 0;

    if (difficulty === DifficultyLevel.PRE_SCHOOL_MAM) {
        startObj = Math.floor(Math.random() * 4) + 1; // 1 to 4
        addObj = Math.floor(Math.random() * 4) + 1; // 1 to 4 (sum max 8)
    } else if (difficulty === DifficultyLevel.PRE_SCHOOL_CHOI) {
        startObj = Math.floor(Math.random() * 5) + 3; // 3 to 7
        addObj = Math.floor(Math.random() * 6) + 1; // 1 to 6
    } else {
        startObj = Math.floor(Math.random() * 80) + 10; // 10 to 89
        addObj = Math.floor(Math.random() * 20) + 1; // 1 to 20
    }

    const total = startObj + addObj;

    const phrases = [
        `${whereStr} có ${startObj} ${item}. Sau đó ${action} ${addObj} ${item} nữa. Hỏi bây giờ có tất cả bao nhiêu ${item}?`,
        `${whereStr} hiện có ${startObj} ${item}, và vừa ${action} ${addObj} ${item}. Vậy tổng cộng có bao nhiêu ${item}?`,
        `Đang có ${startObj} ${item} ở ${whereStr.toLowerCase()}, bỗng nhiên được ${action} thêm ${addObj} ${item}. Tính tổng số ${item} hiện tại?`
    ];

    const isManualInput = Math.random() > 0.4; // 60% chance for manual input keyboard

    const story = shuffleArray(phrases)[0];
    
    return {
        id: generateId(),
        mode: GameMode.WORD_MATH_ADDITION,
        type: 'word_math',
        subType: 'addition',
        difficulty,
        promptText: "Bé hãy đọc bài toán và trả lời nhé!",
        story,
        blanks: isManualInput ? ['_'] : [], // use blanks array to indicate manual input
        numbers: [startObj, addObj],
        answer: total,
        interactivePhase: 'summary',
        summaryData: {
            label1: "Lúc đầu:", val1: startObj,
            label2: "Thêm vào:", val2: addObj,
            labelResult: "Có tất cả:"
        },
        buildEquationObj: {
            expected: [startObj, '+', addObj, '=', total]
        }
    };
};

export const generateWordMathSubtractionQuestion = (
    difficulty: DifficultyLevel,
    existingSignatures: Set<string>
): WordMathQuestion => {
    const contextGroup = shuffleArray([...CONTEXTS])[0];
    const name = shuffleArray(NAMES)[0];
    const item = shuffleArray(contextGroup.items)[0];
    const action = shuffleArray(contextGroup.subActions)[0];
    const whereStrRaw = shuffleArray(contextGroup.where)[0];
    
    const whereStr = whereStrRaw === 'Bạn' ? `Bạn ${name}` : `${whereStrRaw} ${name}`;

    let startObj = 0;
    let removeObj = 0;

    if (difficulty === DifficultyLevel.PRE_SCHOOL_MAM) {
        startObj = Math.floor(Math.random() * 5) + 5; // 5 to 9
        removeObj = Math.floor(Math.random() * 4) + 1; // 1 to 4
    } else if (difficulty === DifficultyLevel.PRE_SCHOOL_CHOI) {
        startObj = Math.floor(Math.random() * 5) + 5; // 5 to 9
        removeObj = Math.floor(Math.random() * 4) + 1; // 1 to 4
    } else {
        startObj = Math.floor(Math.random() * 80) + 15; // 15 to 94
        removeObj = Math.floor(Math.random() * 15) + 1; // 1 to 15
    }

    const total = startObj - removeObj;

    const phrases = [
        `${whereStr} có ${startObj} ${item}. Hôm nay đã ${action} ${removeObj} ${item}. Hỏi bây giờ còn lại bao nhiêu ${item}?`,
        `${whereStr} lúc đầu có ${startObj} ${item}, nhưng đã ${action} ${removeObj} ${item}. Vậy chỉ còn lại bao nhiêu ${item}?`,
        `Có ${startObj} ${item} ở ${whereStr.toLowerCase()}, không may bị ${action} ${removeObj} ${item}. Số ${item} còn lại là bao nhiêu?`
    ];

    const isManualInput = Math.random() > 0.4;

    const story = shuffleArray(phrases)[0];
    
    return {
        id: generateId(),
        mode: GameMode.WORD_MATH_SUBTRACTION,
        type: 'word_math',
        subType: 'subtraction',
        difficulty,
        promptText: "Bé hãy đọc bài toán và trả lời nhé!",
        story,
        blanks: isManualInput ? ['_'] : [],
        numbers: [startObj, removeObj],
        answer: total,
        interactivePhase: 'summary',
        summaryData: {
            label1: "Lúc đầu:", val1: startObj,
            label2: "Đã bớt:", val2: removeObj,
            labelResult: "Còn lại:"
        },
        buildEquationObj: {
            expected: [startObj, '-', removeObj, '=', total]
        }
    };
};

export const generateWordMathComparisonQuestion = (
    difficulty: DifficultyLevel,
    existingSignatures: Set<string>
): WordMathQuestion => {
    const contextGroup = shuffleArray([...CONTEXTS])[0];
    const nameA = shuffleArray(NAMES)[0];
    const nameB = shuffleArray(NAMES.filter(n => n !== nameA))[0];
    const item = shuffleArray(contextGroup.items)[0];
    const whereStrRaw = shuffleArray(contextGroup.where)[0];
    
    // For comparison, simplify the location string to apply to both nicely
    const entityA = whereStrRaw === 'Bạn' ? `Bạn ${nameA}` : `${whereStrRaw} ${nameA}`;
    const entityB = whereStrRaw === 'Bạn' ? `Bạn ${nameB}` : `${whereStrRaw} ${nameB}`;

    let startObj = 0;
    let diffObj = 0;

    if (difficulty === DifficultyLevel.PRE_SCHOOL_MAM) {
        startObj = Math.floor(Math.random() * 3) + 2; 
        diffObj = Math.floor(Math.random() * 2) + 1; 
    } else if (difficulty === DifficultyLevel.PRE_SCHOOL_CHOI) {
        startObj = Math.floor(Math.random() * 5) + 3; 
        diffObj = Math.floor(Math.random() * 3) + 1; 
    } else {
        startObj = Math.floor(Math.random() * 30) + 15; 
        diffObj = Math.floor(Math.random() * 10) + 2; 
    }

    const isMore = Math.random() < 0.5;
    const answer = isMore ? startObj + diffObj : startObj - diffObj;
    
    let finalAnswer = answer;
    let finalDiff = diffObj;
    if (startObj - diffObj < 0 && !isMore) {
       finalDiff = startObj - 1;
       finalAnswer = startObj - finalDiff;
    }

    const phrases = [
        `${entityA} có ${startObj} ${item}. ${entityB} có ${isMore ? 'nhiều hơn' : 'ít hơn'} ${entityA} ${finalDiff} ${item}. Hỏi ${entityB} có bao nhiêu ${item}?`,
        `Thống kê cho thấy ${entityA} đang sở hữu ${startObj} ${item}. Của ${entityB} thì ${isMore ? 'nhiều hơn' : 'ít hơn'} ${finalDiff} ${item}. Vậy ${entityB} có bao nhiêu ${item}?`
    ];

    const isManualInput = Math.random() > 0.4;

    const story = shuffleArray(phrases)[0];
    
     return {
        id: generateId(),
        mode: GameMode.WORD_MATH_COMPARISON,
        type: 'word_math',
        subType: 'comparison',
        difficulty,
        promptText: "Bé hãy đọc bài toán và trả lời nhé!",
        story,
        blanks: isManualInput ? ['_'] : [],
        numbers: [startObj, finalDiff],
        answer: finalAnswer,
        interactivePhase: 'summary',
        summaryData: {
            label1: `${nameA} có:`, val1: startObj,
            label2: `${isMore ? 'Nhiều hơn:' : 'Ít hơn:'}`, val2: finalDiff,
            labelResult: `${nameB} có:`
        },
        buildEquationObj: {
            expected: [startObj, isMore ? '+' : '-', finalDiff, '=', finalAnswer]
        }
    };
};

export const generateWordMathAdvancedQuestion = (
    difficulty: DifficultyLevel,
    existingSignatures: Set<string>
): WordMathQuestion | null => {
    
    let attempts = 0;
    const types = ['reverse', 'age', 'trees', 'time_duration', 'calendar', 'legs', 'queue', 'stairs', 'cut_pieces', 'sharing'];
    
    while (attempts < 50) {
        attempts++;
        const type = shuffleArray(types)[0];
        const isManualInput = Math.random() > 0.4;
        
        let signature = '';
        let questionObj: any = null;

        if (type === 'reverse') {
            const sold1 = Math.floor(Math.random() * 5) + 2;
            const sold2 = Math.floor(Math.random() * 5) + 2;
            const remaining = Math.floor(Math.random() * 5) + 2;
            const initial = sold1 + sold2 + remaining;
            signature = `adv_rev_${sold1}_${sold2}_${remaining}`;
            
            if (!existingSignatures.has(signature)) {
                questionObj = {
                    id: generateId(),
                    mode: GameMode.WORD_MATH_ADVANCED,
                    type: 'word_math',
                    subType: 'advanced',
                    difficulty,
                    promptText: "Bài toán Thám Tử logic! Bé hãy xếp tính ngược lại nhé!",
                    story: `Thám tử có nhiệm vụ tìm số quả táo ban đầu! Biết rằng chú khỉ đã ăn ${sold1} quả táo, sau đó ăn thêm ${sold2} quả nữa. Trong rổ lúc này chỉ còn lại đúng ${remaining} quả táo. Theo bé, lúc đầu trong rổ có tất cả bao nhiêu quả táo?`,
                    blanks: isManualInput ? ['_'] : [],
                    numbers: [sold1, sold2, remaining],
                    answer: initial,
                    interactivePhase: 'equation',
                    buildEquationObj: {
                        expected: [remaining, '+', sold2, '+', sold1, '=', initial]
                    }
                };
            }
        } else if (type === 'age') {
            const diff = Math.floor(Math.random() * 20) + 20; // 20 - 39
            const conAge = Math.floor(Math.random() * 5) + 3;
            const meAge = conAge + diff;
            const yearsLater = Math.floor(Math.random() * 5) + 2;
            signature = `adv_age_${meAge}_${conAge}_${yearsLater}`;
            
            if (!existingSignatures.has(signature)) {
                questionObj = {
                    id: generateId(),
                    mode: GameMode.WORD_MATH_ADVANCED,
                    type: 'word_math',
                    subType: 'advanced',
                    difficulty,
                    promptText: "Thám tử logic: Khoảng cách tuổi có thay đổi không nhỉ?",
                    story: `Năm nay bố ${meAge} tuổi, con ${conAge} tuổi. Hỏi ${yearsLater} năm nữa, bố sẽ hơn con bao nhiêu tuổi?`,
                    blanks: isManualInput ? ['_'] : [],
                    numbers: [meAge, conAge, yearsLater],
                    answer: diff,
                    interactivePhase: 'direct'
                };
            }
        } else if (type === 'trees') {
            const trees = Math.floor(Math.random() * 5) + 4; // 4 to 8 trees
            const gap = Math.floor(Math.random() * 3) + 2; // 2 or 4 meters
            const answer = (trees - 1) * gap;
            signature = `adv_trees_${trees}_${gap}`;
            
            if (!existingSignatures.has(signature)) {
                questionObj = {
                    id: generateId(),
                    mode: GameMode.WORD_MATH_ADVANCED,
                    type: 'word_math',
                    subType: 'advanced',
                    difficulty,
                    promptText: "Thám tử logic: Thử vẽ sơ đồ cây ra nháp nào!",
                    story: `Bác nông dân trồng ${trees} cây chuối dọc bờ ao. Mỗi cây cách đều nhau ${gap} mét. Hỏi cây đầu tiên cách cây cuối cùng bao nhiêu mét? (Nhớ chú ý số khoảng trống nhé!)`,
                    blanks: isManualInput ? ['_'] : [],
                    numbers: [trees, gap],
                    answer: answer,
                    interactivePhase: 'direct'
                };
            }
        } else if (type === 'time_duration') {
            const startHour = Math.floor(Math.random() * 4) + 7; // 7, 8, 9, 10
            const duration = Math.floor(Math.random() * 3) + 1; // 1, 2, 3 hours
            const endHour = startHour + duration;
            signature = `adv_time_${startHour}_${duration}`;
            
            if (!existingSignatures.has(signature)) {
                questionObj = {
                    id: generateId(),
                    mode: GameMode.WORD_MATH_ADVANCED,
                    type: 'word_math',
                    subType: 'advanced',
                    difficulty,
                    promptText: "Thám tử thời gian: Bé cộng thêm giờ nhé!",
                    story: `Bạn thỏ bắt đầu làm bài tập lúc ${startHour} giờ sáng. Thỏ làm bài mất ${duration} tiếng. Hỏi thỏ làm xong bài lúc mấy giờ?`,
                    blanks: isManualInput ? ['_'] : [],
                    numbers: [startHour, duration],
                    answer: endHour,
                    interactivePhase: 'direct'
                };
            }
        } else if (type === 'calendar') {
             const daysToAdd = Math.floor(Math.random() * 10) + 3; // 3 to 12
             const dayOptions = ["Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy", "Chủ Nhật"];
             const startIdx = Math.floor(Math.random() * 7);
             const endIdx = (startIdx + daysToAdd) % 7;
             // Here answer is a number? WordMath expects number answer, so we can't use strings for answers.
             // Let's ask: If today is Monday, and a project takes 14 days, it will be finished in how many weeks?
             // Or "Tháng này có 30 ngày, hôm nay là ngày mùng 2. Còn bao nhiêu ngày nữa thì hết tháng?"
             const daysInMonth = Math.random() > 0.5 ? 30 : 31;
             const currentDay = Math.floor(Math.random() * 10) + 2;
             const daysLeft = daysInMonth - currentDay;
             signature = `adv_cal_${daysInMonth}_${currentDay}`;
             
             if (!existingSignatures.has(signature)) {
                 questionObj = {
                     id: generateId(),
                     mode: GameMode.WORD_MATH_ADVANCED,
                     type: 'word_math',
                     subType: 'advanced',
                     difficulty,
                     promptText: "Thám tử thời gian: Tính ngày trong tháng!",
                     story: `Tháng này có ${daysInMonth} ngày. Hôm nay là ngày mùng ${currentDay}. Hỏi còn bao nhiêu ngày nữa thì hết tháng?`,
                     blanks: isManualInput ? ['_'] : [],
                     numbers: [daysInMonth, currentDay],
                     answer: daysLeft,
                     interactivePhase: 'direct'
                 };
             }
        } else if (type === 'legs') {
            const numChickens = Math.floor(Math.random() * 4) + 2;
            const numDogs = Math.floor(Math.random() * 3) + 1;
            const totalLegs = numChickens * 2 + numDogs * 4;
            signature = `adv_legs_${numChickens}_${numDogs}`;
            
            if (!existingSignatures.has(signature)) {
                questionObj = {
                    id: generateId(),
                    mode: GameMode.WORD_MATH_ADVANCED,
                    type: 'word_math',
                    subType: 'advanced',
                    difficulty,
                    promptText: "Thám tử đếm chân: Nhớ kỹ số chân của mỗi con vật!",
                    story: `Trong sân có ${numChickens} con gà và ${numDogs} con chó. Hỏi có tất cả bao nhiêu cái chân?`,
                    blanks: isManualInput ? ['_'] : [],
                    numbers: [numChickens, numDogs],
                    answer: totalLegs,
                    interactivePhase: 'direct'
                };
            }
        } else if (type === 'queue') {
            const beforeMe = Math.floor(Math.random() * 5) + 3;
            const afterMe = Math.floor(Math.random() * 5) + 3;
            const total = beforeMe + 1 + afterMe;
            signature = `adv_queue_${beforeMe}_${afterMe}`;
            
            if (!existingSignatures.has(signature)) {
                questionObj = {
                    id: generateId(),
                    mode: GameMode.WORD_MATH_ADVANCED,
                    type: 'word_math',
                    subType: 'advanced',
                    difficulty,
                    promptText: "Thám tử xếp hàng: Đừng quên cộng thêm chính mình nhé!",
                    story: `Lớp bé đang xếp hàng. Phía trước bé có ${beforeMe} bạn, phía sau bé có ${afterMe} bạn. Hỏi hàng có tất cả bao nhiêu bạn?`,
                    blanks: isManualInput ? ['_'] : [],
                    numbers: [beforeMe, afterMe],
                    answer: total,
                    interactivePhase: 'direct'
                };
            }
        } else if (type === 'stairs') {
            const currentFloor = Math.floor(Math.random() * 3) + 2;
            const targetFloor = currentFloor + Math.floor(Math.random() * 4) + 2;
            const stepsPerFloor = Math.floor(Math.random() * 3) + 5; // e.g., 5 to 7
            const floorsToClimb = targetFloor - currentFloor;
            const totalSteps = floorsToClimb * stepsPerFloor;
            signature = `adv_stairs_${currentFloor}_${targetFloor}_${stepsPerFloor}`;
            
            if (!existingSignatures.has(signature)) {
                questionObj = {
                    id: generateId(),
                    mode: GameMode.WORD_MATH_ADVANCED,
                    type: 'word_math',
                    subType: 'advanced',
                    difficulty,
                    promptText: "Thám tử leo cầu thang: Tính số tầng cần leo!",
                    story: `Bé đang ở tầng ${currentFloor}. Bé muốn đi bộ lên tầng ${targetFloor}. Biết khoảng cách giữa mỗi tầng là ${stepsPerFloor} bậc thang. Bé cần phải bước bao nhiêu bậc thang?`,
                    blanks: isManualInput ? ['_'] : [],
                    numbers: [currentFloor, targetFloor, stepsPerFloor],
                    answer: totalSteps,
                    interactivePhase: 'direct'
                };
            }
        } else if (type === 'cut_pieces') {
            const pieces = Math.floor(Math.random() * 5) + 4; // 4 to 8 pieces
            const lengthPerPiece = Math.floor(Math.random() * 3) + 2; // 2 to 4
            // How many cuts to get N pieces? N - 1. But division might be too hard. Let's do multiplication.
            const cuts = pieces - 1;
            signature = `adv_cut_${pieces}`;
            
            if (!existingSignatures.has(signature)) {
                questionObj = {
                    id: generateId(),
                    mode: GameMode.WORD_MATH_ADVANCED,
                    type: 'word_math',
                    subType: 'advanced',
                    difficulty,
                    promptText: "Thám tử cắt dây: Chú ý số lần cắt và số đoạn!",
                    story: `Một thợ mộc cần cưa khúc gỗ thành ${pieces} đoạn. Mỗi lần cưa được 1 đoạn gỗ. Hỏi bác thợ phải cưa bao nhiêu lần?`,
                    blanks: isManualInput ? ['_'] : [],
                    numbers: [pieces],
                    answer: cuts,
                    interactivePhase: 'direct'
                };
            }
        } else if (type === 'sharing') {
            const numKids = Math.floor(Math.random() * 3) + 3; // 3 to 5 kids
            const itemsPerKid = Math.floor(Math.random() * 3) + 2; // 2 to 4
            const extraItems = Math.floor(Math.random() * 3) + 1; // 1 to 3
            const totalItems = numKids * itemsPerKid + extraItems;
            signature = `adv_sharing_${numKids}_${itemsPerKid}_${totalItems}`;
            
            if (!existingSignatures.has(signature)) {
                questionObj = {
                    id: generateId(),
                    mode: GameMode.WORD_MATH_ADVANCED,
                    type: 'word_math',
                    subType: 'advanced',
                    difficulty,
                    promptText: "Thám tử chia đồ: Hãy làm phép chia và tính dư nhé!",
                    story: `Cô giáo có ${totalItems} cây kẹo, cô chia đều cho ${numKids} bạn, mỗi bạn ${itemsPerKid} cây. Hỏi cô giáo còn dư mấy cây kẹo?`,
                    blanks: isManualInput ? ['_'] : [],
                    numbers: [totalItems, numKids, itemsPerKid],
                    answer: extraItems,
                    interactivePhase: 'direct'
                };
            }
        }
        
        if (questionObj) {
            existingSignatures.add(signature);
            return questionObj;
        }
    }
    
    return null;
};
