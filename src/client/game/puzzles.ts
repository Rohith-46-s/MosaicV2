/**
 * Puzzle data model
 */
export interface PuzzleTile {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  revealed: boolean;
}

/**
 * Demo puzzle with 9 brain-test questions
 */
export const DEMO_PUZZLE: PuzzleTile[] = [
  {
    id: 1,
    question: "What has keys but can't open locks?",
    options: ["Piano", "Map", "Keyboard", "Treasure chest"],
    correctIndex: 0,
    revealed: false,
  },
  {
    id: 2,
    question: "What gets wetter the more it dries?",
    options: ["Sponge", "Towel", "Water", "Rain"],
    correctIndex: 1,
    revealed: false,
  },
  {
    id: 3,
    question: "What has many teeth but can't bite?",
    options: ["Comb", "Saw", "Zipper", "Alligator"],
    correctIndex: 2,
    revealed: false,
  },
  {
    id: 4,
    question: "What goes up but never comes down?",
    options: ["Balloon", "Age", "Rocket", "Smoke"],
    correctIndex: 1,
    revealed: false,
  },
  {
    id: 5,
    question: "What has a head and a tail but no body?",
    options: ["Snake", "Coin", "Tadpole", "Arrow"],
    correctIndex: 1,
    revealed: false,
  },
  {
    id: 6,
    question: "What gets bigger the more you take away?",
    options: ["Hole", "Shadow", "Distance", "Puzzle"],
    correctIndex: 0,
    revealed: false,
  },
  {
    id: 7,
    question: "What has cities but no houses?",
    options: ["Map", "Country", "World", "Atlas"],
    correctIndex: 0,
    revealed: false,
  },
  {
    id: 8,
    question: "What has hands but can't clap?",
    options: ["Robot", "Clock", "Gloves", "Person"],
    correctIndex: 1,
    revealed: false,
  },
  {
    id: 9,
    question: "What can you break without touching it?",
    options: ["Promise", "Glass", "Wall", "Silence"],
    correctIndex: 0,
    revealed: false,
  },
];

export const GRID_SIZE = 3;
export const MAX_HEARTS = 5;
