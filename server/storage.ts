import { 
  type TriviaCategory, 
  type InsertTriviaCategory,
  type TriviaQuestion,
  type InsertTriviaQuestion,
  type GameRound,
  type InsertGameRound,
  type Vote,
  type InsertVote,
  type GameState
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Categories
  getCategories(): Promise<TriviaCategory[]>;
  createCategory(category: InsertTriviaCategory): Promise<TriviaCategory>;
  
  // Questions
  getQuestionsByCategory(categoryId: string, difficulty: string): Promise<TriviaQuestion[]>;
  createQuestion(question: InsertTriviaQuestion): Promise<TriviaQuestion>;
  
  // Game Rounds
  getCurrentRound(): Promise<GameRound | null>;
  createRound(round: InsertGameRound): Promise<GameRound>;
  updateRound(id: string, updates: Partial<GameRound>): Promise<GameRound>;
  
  // Votes
  getVotesByRound(roundId: string): Promise<Vote[]>;
  createVote(vote: InsertVote): Promise<Vote>;
  hasUserVoted(userId: string, roundId: string, voteType: string, questionId?: string): Promise<boolean>;
  
  // Game State
  getGameState(): Promise<GameState>;
  updateGameState(state: Partial<GameState>): Promise<void>;
}

export class MemStorage implements IStorage {
  private categories: Map<string, TriviaCategory>;
  private questions: Map<string, TriviaQuestion>;
  private rounds: Map<string, GameRound>;
  private votes: Map<string, Vote>;
  private gameState: GameState;

  constructor() {
    this.categories = new Map();
    this.questions = new Map();
    this.rounds = new Map();
    this.votes = new Map();
    
    // Initialize with default categories and questions
    this.initializeDefaultData();
    
    this.gameState = {
      phase: 'category_voting',
      currentRound: null,
      currentQuestion: null,
      categories: [],
      categoryVotes: {},
      answerVotes: {},
      participants: 0,
      countdown: 30,
      questionNumber: 0,
      totalQuestions: 15,
      difficulty: 'Medium',
      correctAnswer: null,
      explanation: null,
    };
  }

  private initializeDefaultData() {
    // Initialize categories
    const defaultCategories = [
      { name: "Science & Technology", emoji: "🧪", description: "Questions about science, technology, and innovation" },
      { name: "Movies & Entertainment", emoji: "🎬", description: "Questions about films, TV shows, and entertainment" },
      { name: "Sports & Games", emoji: "⚽", description: "Questions about sports, gaming, and competitions" },
      { name: "History & Culture", emoji: "🏛️", description: "Questions about history, culture, and world events" },
      { name: "Music & Arts", emoji: "🎵", description: "Questions about music, arts, and creative works" },
      { name: "Geography & Travel", emoji: "🌍", description: "Questions about countries, cities, and travel" },
      { name: "Food & Cooking", emoji: "🍳", description: "Questions about cuisine, cooking, and food culture" },
      { name: "Nature & Animals", emoji: "🦁", description: "Questions about wildlife, nature, and biology" },
    ];

    defaultCategories.forEach(cat => {
      const id = randomUUID();
      this.categories.set(id, { id, ...cat });
    });

    // Initialize sample questions for each category
    this.initializeSampleQuestions();
  }

  private initializeSampleQuestions() {
    const sampleQuestions = [
      // Science & Technology
      {
        categoryName: "Science & Technology",
        difficulty: "Medium",
        question: "Which programming language was created by Guido van Rossum?",
        answers: ["JavaScript", "Python", "Java", "C++"],
        correctAnswer: 1,
        explanation: "Python was created by Guido van Rossum and first released in 1991. It's known for its simple, readable syntax and is widely used in web development, data science, and artificial intelligence."
      },
      {
        categoryName: "Science & Technology",
        difficulty: "Hard",
        question: "What does 'AI' stand for in computer science?",
        answers: ["Automatic Intelligence", "Artificial Intelligence", "Advanced Integration", "Algorithmic Intelligence"],
        correctAnswer: 1,
        explanation: "AI stands for Artificial Intelligence, which refers to the simulation of human intelligence in machines."
      },
      // Movies & Entertainment
      {
        categoryName: "Movies & Entertainment",
        difficulty: "Easy",
        question: "Which movie features the famous line 'May the Force be with you'?",
        answers: ["Star Trek", "Star Wars", "Guardians of the Galaxy", "Avatar"],
        correctAnswer: 1,
        explanation: "This iconic line is from the Star Wars franchise, first appearing in the original 1977 film."
      },
      {
        categoryName: "Movies & Entertainment",
        difficulty: "Medium",
        question: "Who directed the movie 'Inception'?",
        answers: ["Steven Spielberg", "Christopher Nolan", "Martin Scorsese", "Quentin Tarantino"],
        correctAnswer: 1,
        explanation: "Christopher Nolan directed Inception (2010), a complex sci-fi thriller about dreams within dreams."
      },
      // Sports & Games
      {
        categoryName: "Sports & Games",
        difficulty: "Easy",
        question: "How many players are on a basketball team on the court at one time?",
        answers: ["4", "5", "6", "7"],
        correctAnswer: 1,
        explanation: "A basketball team has 5 players on the court at one time: point guard, shooting guard, small forward, power forward, and center."
      },
      {
        categoryName: "Sports & Games",
        difficulty: "Medium",
        question: "Which video game character is known for collecting rings?",
        answers: ["Mario", "Sonic the Hedgehog", "Link", "Pac-Man"],
        correctAnswer: 1,
        explanation: "Sonic the Hedgehog is famous for collecting golden rings throughout the game levels."
      },
      // History & Culture
      {
        categoryName: "History & Culture",
        difficulty: "Medium",
        question: "In which year did World War II end?",
        answers: ["1944", "1945", "1946", "1947"],
        correctAnswer: 1,
        explanation: "World War II ended in 1945, with VE Day (Victory in Europe) on May 8 and VJ Day (Victory over Japan) on August 15."
      },
      {
        categoryName: "History & Culture",
        difficulty: "Hard",
        question: "Who was the first person to walk on the moon?",
        answers: ["Buzz Aldrin", "Neil Armstrong", "John Glenn", "Alan Shepard"],
        correctAnswer: 1,
        explanation: "Neil Armstrong was the first person to walk on the moon during the Apollo 11 mission on July 20, 1969."
      },
    ];

    sampleQuestions.forEach(q => {
      const category = Array.from(this.categories.values()).find(c => c.name === q.categoryName);
      if (category) {
        const id = randomUUID();
        this.questions.set(id, {
          id,
          categoryId: category.id,
          difficulty: q.difficulty,
          question: q.question,
          answers: q.answers as string[],
          correctAnswer: q.correctAnswer,
          explanation: q.explanation,
          aiGenerated: false,
          createdAt: new Date(),
        });
      }
    });
  }

  async getCategories(): Promise<TriviaCategory[]> {
    return Array.from(this.categories.values());
  }

  async createCategory(category: InsertTriviaCategory): Promise<TriviaCategory> {
    const id = randomUUID();
    const newCategory: TriviaCategory = { ...category, id };
    this.categories.set(id, newCategory);
    return newCategory;
  }

  async getQuestionsByCategory(categoryId: string, difficulty: string): Promise<TriviaQuestion[]> {
    return Array.from(this.questions.values()).filter(
      q => q.categoryId === categoryId && q.difficulty === difficulty
    );
  }

  async createQuestion(question: InsertTriviaQuestion): Promise<TriviaQuestion> {
    const id = randomUUID();
    const newQuestion: TriviaQuestion = {
      ...question,
      id,
      categoryId: question.categoryId || null,
      aiGenerated: question.aiGenerated || false,
      createdAt: new Date(),
    };
    this.questions.set(id, newQuestion);
    return newQuestion;
  }

  async getCurrentRound(): Promise<GameRound | null> {
    const rounds = Array.from(this.rounds.values());
    return rounds.find(r => r.status !== 'completed') || null;
  }

  async createRound(round: InsertGameRound): Promise<GameRound> {
    const id = randomUUID();
    const newRound: GameRound = {
      ...round,
      id,
      categoryId: round.categoryId || null,
      currentQuestion: round.currentQuestion || 0,
      totalQuestions: round.totalQuestions || 15,
      participants: round.participants || 0,
      createdAt: new Date(),
    };
    this.rounds.set(id, newRound);
    return newRound;
  }

  async updateRound(id: string, updates: Partial<GameRound>): Promise<GameRound> {
    const round = this.rounds.get(id);
    if (!round) throw new Error('Round not found');
    
    const updatedRound = { ...round, ...updates };
    this.rounds.set(id, updatedRound);
    return updatedRound;
  }

  async getVotesByRound(roundId: string): Promise<Vote[]> {
    return Array.from(this.votes.values()).filter(v => v.roundId === roundId);
  }

  async createVote(vote: InsertVote): Promise<Vote> {
    const id = randomUUID();
    const newVote: Vote = {
      ...vote,
      id,
      roundId: vote.roundId || null,
      questionId: vote.questionId || null,
      createdAt: new Date(),
    };
    this.votes.set(id, newVote);
    return newVote;
  }

  async hasUserVoted(userId: string, roundId: string, voteType: string, questionId?: string): Promise<boolean> {
    return Array.from(this.votes.values()).some(v => 
      v.userId === userId && 
      v.roundId === roundId && 
      v.voteType === voteType &&
      (!questionId || v.questionId === questionId)
    );
  }

  async getGameState(): Promise<GameState> {
    return { ...this.gameState };
  }

  async updateGameState(state: Partial<GameState>): Promise<void> {
    this.gameState = { ...this.gameState, ...state };
  }
}

export const storage = new MemStorage();
