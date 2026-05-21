import { GoogleGenAI } from "@google/genai";


export enum GameMode {
  ADDITION = 'PHÉP CỘNG (+)',
  SUBTRACTION = 'PHÉP TRỪ (-)',
  COMPARISON = 'SO SÁNH (<, >, =)',
  NUMBER_SEQUENCE = 'HOÀN THIỆN DÃY SỐ',
  VISUAL_PATTERN = 'TÌM QUY LUẬT HÌNH ẢNH',
  ODD_ONE_OUT = 'TÌM VẬT KHÁC BIỆT',
  NUMBER_BOND = 'TÁCH GỘP SỐ',
  NUMBER_PYRAMID = 'THÁP SỐ',
  VERTICAL_ADDITION = 'CỘT DỌC PHÉP CỘNG (+)',
  VERTICAL_SUBTRACTION = 'CỘT DỌC PHÉP TRỪ (-)',
  MATH_MATCHING = 'NỐI ĐÁP ÁN',
  MISSING_SIGN = 'ĐIỀN DẤU',
  SEQUENTIAL_MATH = 'TÍNH TOÁN DÃY SỐ',
  PLACE_VALUE = 'CẤU TẠO SỐ',
  TIME_LEARNING = 'XEM ĐỒNG HỒ',
  WORD_PROBLEM = 'TOÁN LỜI VĂN',
  BALANCING_EQUATION = 'THĂNG BẰNG PHÉP TÍNH',
  COMPREHENSIVE_CHALLENGE = 'THỬ THÁCH TỔNG HỢP', // Timed mode
  MIXED_MATH_CHALLENGE = 'CÂU HỎI TỔNG HỢP', // New non-timed math mix
  
  // NEW MODES
  WORD_MATH_ADDITION = 'TOÁN LỜI VĂN (+)',
  WORD_MATH_SUBTRACTION = 'TOÁN LỜI VĂN (-)',
  WORD_MATH_COMPARISON = 'TOÁN LỜI VĂN (<, >)',
  WORD_MATH_ADVANCED = 'THÁM TỬ LOGIC',
  MEASUREMENT_VISUAL = 'ĐO LƯỜNG TRỰC QUAN',
}

export enum DifficultyLevel {
  PRE_SCHOOL_MAM = 'Mầm (3-4 tuổi)', // Seedling
  PRE_SCHOOL_CHOI = 'Chồi (4-5 tuổi)', // Sprout
  GRADE_1 = 'Lớp 1 (6-7 tuổi)',
}

// =================================================================
// ADAPTIVE MODE TYPES
// =================================================================
export enum PlayerPerformanceState {
  NEUTRAL = 'NEUTRAL', // Trạng thái bắt đầu hoặc sau một lỗi nhỏ
  FLOWING = 'FLOWING', // Trả lời đúng và nhanh, sẵn sàng cho thử thách
  CONSOLIDATING = 'CONSOLIDATING', // Đang củng cố, trả lời đúng nhưng chậm
  STRUGGLING = 'STRUGGLING', // Gặp khó khăn, sai nhiều lần
  GUESSING = 'GUESSING', // Đoán mò, trả lời sai và nhanh
}

export type QuestionRequestType = 'STANDARD' | 'CHALLENGE' | 'BOOSTER';

export interface QuestionGenerationContext {
  failedQuestion?: Question;
  existingSignatures: Set<string>;
  baseUnlockedIcons?: ShapeType[];
  globallyRecentIcons?: ShapeType[];
  iconsUsedInCurrentGenerationCycle?: Set<ShapeType>;
  usedIconsThisModeCycle?: Set<ShapeType>;
  allowZero?: boolean; // New flag to control zero generation
}


export interface BaseQuestion {
  id: string;
  mode: GameMode;
  difficulty: DifficultyLevel; // Add difficulty to all questions
  promptText: string; // Add promptText to all questions for dynamic AI prompts
  signature?: string;
}

export type MathQuestionUnknownSlot = 'operand1' | 'operand2' | 'result';

// =================================================================
// MATH QUESTION TYPES (NEW STRUCTURE)
// =================================================================
export interface BaseMathQuestion extends BaseQuestion {
  type: 'math';
  operator: '+' | '-';
}

export interface StandardMathQuestion extends BaseMathQuestion {
    variant: 'standard' | 'vertical';
    operand1True: number;
    operand2True: number;
    resultTrue: number;
    unknownSlot: MathQuestionUnknownSlot;
    answer: number;
}

export interface BalancingEquationQuestion extends BaseQuestion {
    type: 'balancing_equation';
    subType?: 'equation' | 'shapes'; // new property to differentiate
    leftParts?: (number | '+' | '-' | string)[]; // can be shape names if shapes
    rightParts?: (number | '+' | '-' | string)[];
    missingSide?: 'left' | 'right';
    missingIndex?: number;
    premises?: { left: string[]; right: string[] }[]; // e.g. for logic puzzles: level 1/2/3
    answer: number | string | string[]; // unknown value (maybe multiple shapes if we want it to be 4 tam giac? Currently string)
    options?: { id: string, content: string }[]; // missing shape options
    signature?: string;
}

export interface MultipleChoiceMathOption {
    id: string;
    value: number;
    isCorrect: boolean;
}

export interface MultipleChoiceMathQuestion extends BaseMathQuestion {
    variant: 'multiple_choice';
    operand1: number;
    operand2: number;
    options: MultipleChoiceMathOption[];
    answer: number; // The correct value
}

export interface TrueFalseMathQuestion extends BaseMathQuestion {
    variant: 'true_false';
    operand1: number;
    operand2: number;
    displayedResult: number; // The result shown to the user (can be wrong)
    answer: boolean; // true if the displayedResult is correct
}

export type MathQuestion = StandardMathQuestion | MultipleChoiceMathQuestion | TrueFalseMathQuestion;


// =================================================================
// COMPARISON QUESTION TYPES (NEW STRUCTURE)
// =================================================================
export interface BaseComparisonQuestion extends BaseQuestion {
  type: 'comparison';
}

export interface StandardComparisonQuestion extends BaseComparisonQuestion {
    variant: 'standard';
    number1: number;
    number2: number;
    answer: '<' | '>' | '=';
}

export interface ExpressionComparisonQuestion extends BaseComparisonQuestion {
    variant: 'expression_comparison';
    // e.g. 3 + 4 [?] 8 OR 8 [?] 3 + 4
    expOperand1: number;
    expOperand2: number;
    expOperator: '+' | '-';
    compareTo: number;
    answer: '<' | '>' | '=';
    expressionSide: 'left' | 'right';
}

export interface TrueFalseComparisonQuestion extends BaseComparisonQuestion {
    variant: 'true_false';
    number1: number;
    number2: number;
    displayedOperator: '<' | '>' | '=';
    answer: boolean;
}

export interface ComparisonGenerationOptions {
    requestType?: QuestionRequestType;
    failedQuestion?: Question;
    allowZero?: boolean;
    forceEquals?: boolean;
    forceNotEquals?: boolean;
}


export type ComparisonQuestion = StandardComparisonQuestion | ExpressionComparisonQuestion | TrueFalseComparisonQuestion;

export type ShapeType = string; // Emoji string

// New interface for rich icon data, to be used by OddOneOut and VisualPattern
export interface IconData {
  emoji: ShapeType;
  name: string; // Vietnamese name for explanations
  primaryCategory: 'animal' | 'plant' | 'food' | 'drink' | 'vehicle' | 'clothing' | 'tool' | 'household' | 'nature' | 'celestial' | 'activity' | 'technology' | 'toy' | 'instrument' | 'building' | 'misc' | 'shape_color';
  subCategory?: 'mammal' | 'bird' | 'reptile' | 'amphibian' | 'fish' | 'insect' | 'invertebrate' | 'fruit' | 'vegetable' | 'flower' | 'tree' | 'dish' | 'dessert' | 'furniture' | 'appliance' | 'land_vehicle' | 'water_vehicle' | 'air_vehicle' | 'sports_equipment' | 'school_supply' | 'shape' | 'toy' | 'technology';
  tertiaryCategory?: 'pet' | 'livestock' | 'wild_animal' | 'poultry';
  attributes: {
    color?: ('red' | 'orange' | 'yellow' | 'green' | 'blue' | 'purple' | 'pink' | 'brown' | 'black' | 'white' | 'gray' | 'multi_color')[];
    is_living_organism?: boolean;
    is_edible?: boolean;
    environment?: 'land' | 'water' | 'sky' | 'underwater' | 'indoor' | 'space';
    can_fly?: boolean;
    propulsion?: 'road' | 'rail';
    diet?: 'carnivore' | 'herbivore' | 'omnivore';
    is_real?: boolean;
    temperature?: 'hot' | 'cold';
    power_source?: 'electric' | 'manual';
    function?: 'write' | 'cut' | 'cook' | 'eat' | 'sit' | 'clean';
  }
}

export interface CountingQuestion extends BaseQuestion {
  type: 'counting';
  shapes: ShapeType[]; 
  iconType: ShapeType; 
  answer: number; 
}

// For Math Matching
export interface MathMatchingNode {
  id: string; // Unique ID for this node
  matchId: number; // The target value (e.g., 56). Used to link expressions to results.
  display: string; // "58 - 2" or "56"
  nodeType: 'expression' | 'result';
  isMatched: boolean;
  isSelected: boolean;
  position?: 'top' | 'middle' | 'bottom';
}

export interface MathMatchingQuestion extends BaseQuestion {
  type: 'math_matching';
  variant: '2-row' | '3-row';
  topRow: MathMatchingNode[];
  middleRow: MathMatchingNode[];
  bottomRow?: MathMatchingNode[];
}

// =================================================================
// NUMBER SEQUENCE QUESTION TYPES (NEW STRUCTURE)
// =================================================================
export type SequenceTheme = 'train' | 'steps' | 'default';

export interface NumberSequenceBase extends BaseQuestion {
  type: 'number_sequence';
  theme: SequenceTheme;
}

export interface FillInTheBlanksQuestion extends NumberSequenceBase {
  variant: 'fill_in_the_blanks';
  fullSequence: number[]; // The complete, correct sequence
  rule: {
    type: 'skip_counting';
    step: number; // e.g., 1, -1, 2
    display?: string;
  };
  sequence: (number | null)[]; // Sequence with nulls for blanks
  answers: number[]; // Correct answers for the blanks, in order
  ruleOptions: { display: string; step: number }[];
}

export interface RuleDetectiveQuestion extends NumberSequenceBase {
  variant: 'rule_detective';
  sequenceWithErrors: number[];
  errors: Record<number, number>; // { index: correctValue }
  fullSequence: number[];
  rule: {
    type: 'skip_counting';
    step: number;
    display?: string;
  };
  ruleOptions: { display: string; step: number }[];
}

export interface SortSequenceQuestion extends NumberSequenceBase {
  variant: 'sort_sequence';
  scrambledSequence: number[];
  fullSequence: number[]; // The sorted sequence is the answer
  sortOrder: 'asc' | 'desc'; // Explicitly define the sorting order
}

export type NumberSequenceQuestion = FillInTheBlanksQuestion | RuleDetectiveQuestion | SortSequenceQuestion;

// For Visual Pattern
export interface VisualPatternOption {
  id: string;
  emoji: ShapeType;
  isCorrect: boolean;
}

export interface VisualPatternQuestion extends BaseQuestion {
  type: 'visual_pattern';
  displayedSequence: ShapeType[];
  options: VisualPatternOption[];
  explanation: string; // The logic behind the correct answer
}

// For Odd One Out
export interface OddOneOutOption {
  id: string;
  emoji: ShapeType;
}

export interface OddOneOutQuestion extends BaseQuestion {
  type: 'odd_one_out';
  options: OddOneOutOption[]; // All items displayed to the user
  correctAnswerId: string;    // The ID of the OddOneOutOption that is the correct answer
  explanation: string; // The logic behind the correct answer
}

export interface NumberBondQuestion extends BaseQuestion {
  type: 'number_bond';
  total: number; // ...
  part1: number;
  part2: number;
  missing: 'total' | 'part1' | 'part2'; // which slot must be filled by the user
  options: number[]; // e.g. [part1, part2, another_number, another] for multiple choice if not numpad
}

export interface PyramidCell {
  value: number;
  isMissing: boolean;
}

export interface NumberPyramidQuestion extends BaseQuestion {
  type: 'number_pyramid';
  variant: 'addition' | 'subtraction';
  pyramidData: PyramidCell[][];
}

export interface MissingSignQuestion extends BaseQuestion {
  type: 'missing_sign';
  rightAnswer: '+' | '-';
  options: string[]; // ['+', '-']
  operand1: number;
  operand2: number;
  result: number;
}

// For SEQUENTIAL_MATH
export interface SequentialMathQuestion extends BaseQuestion {
  type: 'sequential_math';
  parts: (number | '+' | '-')[]; // e.g., [4, '+', 10, '-', 5]
  answer: number;
}

// For PLACE_VALUE
export interface PlaceValueOption {
  id: string;
  text: string;
  isCorrect: boolean;
}

export type PlaceValueVariant = 'find_total' | 'find_tens' | 'find_ones' | 'round_tens' | 'number_bond' | 'true_false_choice';

export interface PlaceValueQuestion extends BaseQuestion {
  type: 'place_value';
  tens: number;
  ones: number;
  total: number;
  variant: PlaceValueVariant;
  options?: PlaceValueOption[];
  numberBondMissing?: 'tens' | 'ones';
}

// For TIME_LEARNING
export type TimeLearningVariant = 'read_clock' | 'match_clock';

export interface TimeLearningOption {
  id: string;
  text?: string;
  clockFace?: { hours: number; minutes: number };
  isCorrect: boolean;
}

export interface TimeLearningQuestion extends BaseQuestion {
  type: 'time_learning';
  hours: number;
  minutes: number;
  variant: TimeLearningVariant;
  options: TimeLearningOption[];
}

// =================================================================
// WORD MATH AND MEASUREMENT QUESTION TYPES
// =================================================================
export interface WordMathQuestion extends BaseQuestion {
    type: 'word_math';
    subType: 'addition' | 'subtraction' | 'comparison' | 'advanced';
    story: string;
    blanks: string[]; 
    numbers: number[]; 
    answer: number;
    unit?: string;
    // Interactive step data (e.g., matching numbers to summary, building equation)
    interactivePhase?: 'summary' | 'equation' | 'direct';
    summaryData?: {
      label1: string; val1: number;
      label2: string; val2: number;
      labelResult: string;
    };
    buildEquationObj?: {
       expected: (number | '+' | '-' | '=')[]; // [36, '+', 23, '=', 59]
    };
}

export interface MeasurementQuestion extends BaseQuestion {
    type: 'measurement';
    subType: 'length' | 'height' | 'weight' | 'capacity' | 'conversion' | 'temperature';
    imageContext: string; // The visual context to draw
    measureData: {
        rulerStart?: number;
        rulerEnd?: number;
        objectLength?: number;
        leftWeight?: number;
        rightWeight?: number;
        waterLevel?: number;
        maxCapacity?: number;
        conversionFrom?: number;
        conversionRate?: number;
        conversionFromUnit?: string;
        conversionToUnit?: string;
        leftItemEmoji?: string;
        temperatureValue?: number;
    };
    options?: { id: string; text: string; isCorrect: boolean }[];
    blanks?: string[];
    answer: number;
    unit: 'cm' | 'm' | 'dm' | 'mm' | 'km' | 'kg' | 'g' | 'l' | 'ml' | 'giờ' | 'phút' | 'tuần' | 'ngày' | 'đơn vị' | '°C';
}

export interface WordProblemQuestion extends BaseQuestion {
    type: 'word_problem';
    story?: string;
    text?: string;
    answer: number;
    options?: {id: string, content: string}[];
}

export type Question = 
  | MathQuestion 
  | ComparisonQuestion 
  | MathMatchingQuestion 
  | NumberSequenceQuestion 
  | VisualPatternQuestion
  | OddOneOutQuestion
  | NumberBondQuestion
  | NumberPyramidQuestion
  | MissingSignQuestion
  | SequentialMathQuestion
  | PlaceValueQuestion
  | TimeLearningQuestion
  | BalancingEquationQuestion
  | WordMathQuestion
  | WordProblemQuestion
  | MeasurementQuestion;

export interface IncorrectAttempt {
  question: Question; 
  userAnswer: string | number | string[] | boolean;
}

export interface StoredSession {
  id: string;
  timestamp: number;
  incorrectAttempts: IncorrectAttempt[];
  score: number;
  totalQuestions: number;
  difficulty?: DifficultyLevel; // Optionally store difficulty of the session
}

export interface EndGameMessageInfo {
  text: string;
  type: 'congrats' | 'encourage';
  icons: string[];
  timeTaken?: number | null; // Optional: for timed modes
}

export interface ImageSet {
  id: string;
  name: string;
  starsRequired: number;
  icons: ShapeType[];
}

// For useGameLogic hook - This is the PUBLIC API of the hook
export interface GameLogicState {
  questions: Question[];
  currentQuestion: Question | null;
  currentQuestionIndex: number;
  score: number;
  starsEarnedThisRound: number;
  incorrectAttempts: IncorrectAttempt[];
  incorrectAttemptsCount: number;
  feedbackMessage: string | null;
  feedbackType: 'positive' | 'encouraging' | null;
  isInputDisabled: boolean;
  lastSubmittedAnswer: string | number | string[] | boolean | null; 
  currentMatchingQuestionState: MathMatchingQuestion | null;
  showTimesUpOverlay: boolean;
  showEndGameOverlay: boolean;
  endGameMessageInfo: EndGameMessageInfo | null;
  progressPercent: number;
  gameModeTitle: string;
  isLoading: boolean;
  isGeneratingNextQuestion: boolean;
  numQuestionsForRound: number; 
  // For timed mode
  gameStatus: 'idle' | 'countdown' | 'playing' | 'ended';
  timeLeft: number | null;
  totalTime: number | null;
}

// These are the internal types for the reducer within useGameLogic.
export interface GameReducerState {
  isLoading: boolean;
  isGeneratingNextQuestion: boolean; // For adaptive mode question fetching
  questions: Question[];
  currentQuestionIndex: number;
  score: number;
  starsEarnedThisRound: number;
  incorrectAttempts: IncorrectAttempt[];
  feedbackMessage: string | null;
  feedbackType: 'positive' | 'encouraging' | null;
  isInputDisabled: boolean;
  lastSubmittedAnswer: string | number | string[] | boolean | null;
  currentMatchingQuestionState: MathMatchingQuestion | null;
  showEndGameOverlay: boolean;
  showTimesUpOverlay: boolean;
  endGameMessageInfo: EndGameMessageInfo | null;
  numQuestionsForRound: number;
  iconsUsedThisRound: Set<ShapeType>;
  // For timed mode
  gameStatus: 'idle' | 'countdown' | 'playing' | 'ended';
  timeLeft: number | null;
  totalTime: number | null;
  // For adaptive mode
  playerState: PlayerPerformanceState;
  consecutiveCorrect: number;
  consecutiveIncorrect: number;
  questionStartTime: number; // timestamp
  zerosUsed: number; // For limiting zero questions in a round
}

export type GameReducerAction =
  | { type: 'INITIALIZE_GAME_START' }
  | { type: 'INITIALIZE_GAME_SUCCESS'; payload: { questions: Question[]; iconsUsed: Set<ShapeType>; numQuestions: number; timeLimit: number | null; gameStatus: 'countdown' | 'playing'; zerosUsed: number } }
  | { type: 'INITIALIZE_GAME_FAILURE' }
  | { type: 'START_GAME' }
  | { type: 'TIMER_TICK' }
  | { type: 'PROCESS_ANSWER'; payload: { isCorrect: boolean; answerTime: number; question: Question; userAnswer: string | number | string[] | boolean; feedback: string } }
  | { type: 'SET_LAST_ANSWER'; payload: { answer: string | number | string[] | boolean } }
  | { type: 'FETCH_NEXT_QUESTION_START' }
  | { type: 'FETCH_NEXT_QUESTION_SUCCESS'; payload: { newQuestion: Question; containsZero: boolean } }
  | { type: 'FETCH_NEXT_QUESTION_FAILURE' }
  | { type: 'PROCEED_TO_NEXT_QUESTION' } // For non-adaptive modes
  | { type: 'UPDATE_MATCHING_QUESTION'; payload: { newMatchingState: MathMatchingQuestion } }
  | { type: 'SET_MATCHING_FEEDBACK'; payload: { message: string, type: 'positive' | 'encouraging' } }
  | { type: 'CLEAR_FEEDBACK' }
  | { type: 'SHOW_TIMES_UP_OVERLAY' }
  | { type: 'HIDE_TIMES_UP_OVERLAY' }
  | { type: 'SHOW_END_GAME_OVERLAY'; payload: { messageInfo: EndGameMessageInfo; stars: number } }
  | { type: 'CONFIRM_END_GAME' };


export interface GameLogicActions {
  submitAnswer: (userAnswer: string | number | string[] | boolean) => void; 
  selectMatchingPairItem: (itemId: string) => void;
  confirmEndGameAndNavigate: () => void;
  goToNextQuestionAfterFeedback: () => void; 
  startGame: () => void; // To start the timer after countdown
}