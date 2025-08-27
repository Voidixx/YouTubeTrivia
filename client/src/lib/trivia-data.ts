export const TRIVIA_CATEGORIES = [
  {
    name: "Science & Technology",
    emoji: "🧪",
    description: "Questions about science, technology, and innovation"
  },
  {
    name: "Movies & Entertainment",
    emoji: "🎬",
    description: "Questions about films, TV shows, and entertainment"
  },
  {
    name: "Sports & Games",
    emoji: "⚽",
    description: "Questions about sports, gaming, and competitions"
  },
  {
    name: "History & Culture",
    emoji: "🏛️",
    description: "Questions about history, culture, and world events"
  },
  {
    name: "Music & Arts",
    emoji: "🎵",
    description: "Questions about music, arts, and creative works"
  },
  {
    name: "Geography & Travel",
    emoji: "🌍",
    description: "Questions about countries, cities, and travel"
  },
  {
    name: "Food & Cooking",
    emoji: "🍳",
    description: "Questions about cuisine, cooking, and food culture"
  },
  {
    name: "Nature & Animals",
    emoji: "🦁",
    description: "Questions about wildlife, nature, and biology"
  },
];

export const DIFFICULTY_LEVELS = [
  {
    name: "Easy",
    emoji: "😊",
    description: "Perfect for beginners",
    color: "bg-green-500"
  },
  {
    name: "Medium",
    emoji: "🤔",
    description: "A good challenge",
    color: "bg-yellow-500"
  },
  {
    name: "Hard",
    emoji: "😰",
    description: "For trivia experts",
    color: "bg-orange-500"
  },
  {
    name: "Expert",
    emoji: "🤯",
    description: "Ultimate challenge",
    color: "bg-red-500"
  },
];

export interface TriviaQuestionData {
  category: string;
  difficulty: string;
  question: string;
  answers: string[];
  correctAnswer: number;
  explanation: string;
}

export const SAMPLE_QUESTIONS: TriviaQuestionData[] = [
  // Science & Technology - Easy
  {
    category: "Science & Technology",
    difficulty: "Easy",
    question: "What does 'WWW' stand for?",
    answers: ["World Wide Web", "World Wide Width", "World War Web", "World Wide Wait"],
    correctAnswer: 0,
    explanation: "WWW stands for World Wide Web, the information system that enables documents to be connected by hyperlinks."
  },
  // Science & Technology - Medium
  {
    category: "Science & Technology",
    difficulty: "Medium",
    question: "Which programming language was created by Guido van Rossum?",
    answers: ["JavaScript", "Python", "Java", "C++"],
    correctAnswer: 1,
    explanation: "Python was created by Guido van Rossum and first released in 1991. It's known for its simple, readable syntax."
  },
  // Movies & Entertainment - Easy
  {
    category: "Movies & Entertainment",
    difficulty: "Easy",
    question: "Which movie features the famous line 'May the Force be with you'?",
    answers: ["Star Trek", "Star Wars", "Guardians of the Galaxy", "Avatar"],
    correctAnswer: 1,
    explanation: "This iconic line is from the Star Wars franchise, first appearing in the original 1977 film."
  },
  // Movies & Entertainment - Medium
  {
    category: "Movies & Entertainment",
    difficulty: "Medium",
    question: "Who directed the movie 'Inception'?",
    answers: ["Steven Spielberg", "Christopher Nolan", "Martin Scorsese", "Quentin Tarantino"],
    correctAnswer: 1,
    explanation: "Christopher Nolan directed Inception (2010), a complex sci-fi thriller about dreams within dreams."
  },
  // Sports & Games - Easy
  {
    category: "Sports & Games",
    difficulty: "Easy",
    question: "How many players are on a basketball team on the court at one time?",
    answers: ["4", "5", "6", "7"],
    correctAnswer: 1,
    explanation: "A basketball team has 5 players on the court at one time: point guard, shooting guard, small forward, power forward, and center."
  },
  // History & Culture - Medium
  {
    category: "History & Culture",
    difficulty: "Medium",
    question: "In which year did World War II end?",
    answers: ["1944", "1945", "1946", "1947"],
    correctAnswer: 1,
    explanation: "World War II ended in 1945, with VE Day (Victory in Europe) on May 8 and VJ Day (Victory over Japan) on August 15."
  },
];
