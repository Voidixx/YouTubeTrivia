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
      { name: "Video Games", emoji: "🎮", description: "Questions about video games, gaming culture, and esports" },
      { name: "Anime & Manga", emoji: "🎌", description: "Questions about Japanese animation and manga" },
      { name: "Internet & Memes", emoji: "🌐", description: "Questions about internet culture, social media, and memes" },
      { name: "Space & Astronomy", emoji: "🚀", description: "Questions about space exploration and astronomy" },
      { name: "Cars & Vehicles", emoji: "🚗", description: "Questions about automobiles, motorcycles, and transportation" },
      { name: "Fashion & Style", emoji: "👗", description: "Questions about fashion, style, and beauty trends" },
      { name: "Business & Money", emoji: "💼", description: "Questions about business, economics, and finance" },
      { name: "Health & Fitness", emoji: "💪", description: "Questions about health, fitness, and wellness" },
      { name: "Books & Literature", emoji: "📚", description: "Questions about books, authors, and literature" },
      { name: "Celebrities & Fame", emoji: "⭐", description: "Questions about celebrities, influencers, and famous people" },
      { name: "Social Media", emoji: "📱", description: "Questions about social media platforms and trends" },
      { name: "YouTube Culture", emoji: "📺", description: "Questions about YouTube, content creators, and viral videos" },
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
      // More Science & Technology questions
      {
        categoryName: "Science & Technology",
        difficulty: "Easy",
        question: "What does 'CPU' stand for in computers?",
        answers: ["Central Processing Unit", "Computer Processing Unit", "Central Power Unit", "Computer Power Unit"],
        correctAnswer: 0,
        explanation: "CPU stands for Central Processing Unit, which is the main processor that executes instructions in a computer."
      },
      {
        categoryName: "Science & Technology",
        difficulty: "Hard",
        question: "Which element has the atomic number 1?",
        answers: ["Helium", "Hydrogen", "Lithium", "Carbon"],
        correctAnswer: 1,
        explanation: "Hydrogen is the lightest element with atomic number 1, consisting of just one proton."
      },
      // More Movies & Entertainment questions
      {
        categoryName: "Movies & Entertainment",
        difficulty: "Easy",
        question: "In which movie does the character Jack say 'I'm the king of the world!'?",
        answers: ["Pirates of the Caribbean", "Titanic", "The Matrix", "Avatar"],
        correctAnswer: 1,
        explanation: "This famous line is from the 1997 movie Titanic, spoken by Leonardo DiCaprio's character Jack Dawson."
      },
      {
        categoryName: "Movies & Entertainment",
        difficulty: "Hard",
        question: "Which animated movie was the first to be completely computer-generated?",
        answers: ["The Lion King", "Toy Story", "Shrek", "Finding Nemo"],
        correctAnswer: 1,
        explanation: "Toy Story (1995) was the first fully computer-animated feature film, produced by Pixar Animation Studios."
      },
      // More Sports & Games questions
      {
        categoryName: "Sports & Games",
        difficulty: "Medium",
        question: "In which sport would you perform a slam dunk?",
        answers: ["Tennis", "Basketball", "Volleyball", "Soccer"],
        correctAnswer: 1,
        explanation: "A slam dunk is a basketball shot where the player jumps and forces the ball through the hoop from above."
      },
      {
        categoryName: "Sports & Games",
        difficulty: "Hard",
        question: "Which game company created the Super Mario franchise?",
        answers: ["Sony", "Nintendo", "Microsoft", "Sega"],
        correctAnswer: 1,
        explanation: "Nintendo created the Super Mario franchise, with the first game released in 1985 for the Nintendo Entertainment System."
      },
      // Music & Arts questions
      {
        categoryName: "Music & Arts",
        difficulty: "Easy",
        question: "Which instrument has 88 keys?",
        answers: ["Guitar", "Piano", "Violin", "Drums"],
        correctAnswer: 1,
        explanation: "A standard piano has 88 keys - 52 white keys and 36 black keys."
      },
      {
        categoryName: "Music & Arts",
        difficulty: "Medium",
        question: "Who painted the famous artwork 'The Starry Night'?",
        answers: ["Pablo Picasso", "Vincent van Gogh", "Claude Monet", "Leonardo da Vinci"],
        correctAnswer: 1,
        explanation: "The Starry Night was painted by Vincent van Gogh in 1889 while he was at the Saint-Paul-de-Mausole asylum."
      },
      // Geography & Travel questions
      {
        categoryName: "Geography & Travel",
        difficulty: "Easy",
        question: "Which is the largest continent by area?",
        answers: ["Africa", "Asia", "North America", "Europe"],
        correctAnswer: 1,
        explanation: "Asia is the largest continent, covering about 30% of Earth's total land area and 8.7% of Earth's surface."
      },
      {
        categoryName: "Geography & Travel",
        difficulty: "Medium",
        question: "What is the capital of Australia?",
        answers: ["Sydney", "Canberra", "Melbourne", "Perth"],
        correctAnswer: 1,
        explanation: "Canberra is the capital city of Australia, located between Sydney and Melbourne."
      },
      // Food & Cooking questions
      {
        categoryName: "Food & Cooking",
        difficulty: "Easy",
        question: "Which spice is derived from the Crocus flower?",
        answers: ["Turmeric", "Saffron", "Paprika", "Cinnamon"],
        correctAnswer: 1,
        explanation: "Saffron is derived from the flower of Crocus sativus and is one of the world's most expensive spices."
      },
      {
        categoryName: "Food & Cooking",
        difficulty: "Medium",
        question: "What type of pastry is used to make profiteroles?",
        answers: ["Phyllo", "Choux", "Puff", "Shortcrust"],
        correctAnswer: 1,
        explanation: "Profiteroles are made with choux pastry, a light pastry dough that puffs up when baked."
      },
      // Nature & Animals questions
      {
        categoryName: "Nature & Animals",
        difficulty: "Easy",
        question: "Which animal is known as the 'King of the Jungle'?",
        answers: ["Tiger", "Lion", "Elephant", "Gorilla"],
        correctAnswer: 1,
        explanation: "The lion is traditionally known as the 'King of the Jungle', although lions actually live in savannas, not jungles."
      },
      {
        categoryName: "Nature & Animals",
        difficulty: "Medium",
        question: "How many hearts does an octopus have?",
        answers: ["1", "3", "2", "4"],
        correctAnswer: 1,
        explanation: "An octopus has three hearts: two pump blood to the gills, and one pumps blood to the rest of the body."
      },

      // Video Games questions
      {
        categoryName: "Video Games",
        difficulty: "Easy",
        question: "What is the best-selling video game of all time?",
        answers: ["Tetris", "Minecraft", "Grand Theft Auto V", "Super Mario Bros."],
        correctAnswer: 1,
        explanation: "Minecraft is the best-selling video game of all time with over 300 million copies sold across all platforms."
      },
      {
        categoryName: "Video Games",
        difficulty: "Medium",
        question: "Which company created the game 'Fortnite'?",
        answers: ["Epic Games", "Activision", "EA Games", "Ubisoft"],
        correctAnswer: 0,
        explanation: "Epic Games developed and published Fortnite, which became a global phenomenon in the battle royale genre."
      },
      {
        categoryName: "Video Games",
        difficulty: "Hard",
        question: "What does 'RPG' stand for in gaming?",
        answers: ["Rocket Propelled Grenade", "Role Playing Game", "Real Player Game", "Random Player Generator"],
        correctAnswer: 1,
        explanation: "RPG stands for Role Playing Game, a genre where players assume the roles of characters in a fictional setting."
      },

      // Anime & Manga questions
      {
        categoryName: "Anime & Manga",
        difficulty: "Easy",
        question: "What is the main character's name in 'Naruto'?",
        answers: ["Sasuke", "Naruto Uzumaki", "Kakashi", "Sakura"],
        correctAnswer: 1,
        explanation: "Naruto Uzumaki is the main protagonist of the anime and manga series Naruto."
      },
      {
        categoryName: "Anime & Manga",
        difficulty: "Medium",
        question: "Which anime features characters called 'Titan Shifters'?",
        answers: ["One Piece", "Attack on Titan", "Dragon Ball", "Demon Slayer"],
        correctAnswer: 1,
        explanation: "Attack on Titan (Shingeki no Kyojin) features characters who can transform into Titans, called Titan Shifters."
      },
      {
        categoryName: "Anime & Manga",
        difficulty: "Hard",
        question: "What is the name of the notebook in 'Death Note'?",
        answers: ["Life Note", "Death Note", "Soul Note", "Black Note"],
        correctAnswer: 1,
        explanation: "The supernatural notebook that kills people whose names are written in it is called the Death Note."
      },

      // Internet & Memes questions
      {
        categoryName: "Internet & Memes",
        difficulty: "Easy",
        question: "What does 'LOL' stand for?",
        answers: ["Lots of Love", "Laugh Out Loud", "Life of Luxury", "League of Legends"],
        correctAnswer: 1,
        explanation: "LOL is a common internet acronym that stands for 'Laugh Out Loud'."
      },
      {
        categoryName: "Internet & Memes",
        difficulty: "Medium",
        question: "Which social media platform is known for 280-character limit posts?",
        answers: ["Instagram", "Twitter/X", "Facebook", "TikTok"],
        correctAnswer: 1,
        explanation: "Twitter (now called X) is famous for its character limit on posts, originally 140, then expanded to 280 characters."
      },
      {
        categoryName: "Internet & Memes",
        difficulty: "Hard",
        question: "What does 'Sus' mean in internet slang?",
        answers: ["Super", "Suspicious", "System", "Sunset"],
        correctAnswer: 1,
        explanation: "'Sus' is internet slang for 'suspicious', popularized by the game Among Us."
      },

      // Space & Astronomy questions
      {
        categoryName: "Space & Astronomy",
        difficulty: "Easy",
        question: "What is the closest planet to the Sun?",
        answers: ["Venus", "Mercury", "Mars", "Earth"],
        correctAnswer: 1,
        explanation: "Mercury is the closest planet to the Sun in our solar system."
      },
      {
        categoryName: "Space & Astronomy",
        difficulty: "Medium",
        question: "What company does Elon Musk use for space exploration?",
        answers: ["Blue Origin", "SpaceX", "NASA", "Virgin Galactic"],
        correctAnswer: 1,
        explanation: "SpaceX is Elon Musk's private space exploration company that has revolutionized space travel."
      },
      {
        categoryName: "Space & Astronomy",
        difficulty: "Hard",
        question: "How long does it take light from the Sun to reach Earth?",
        answers: ["8 minutes", "1 hour", "24 hours", "1 second"],
        correctAnswer: 0,
        explanation: "Light from the Sun takes approximately 8 minutes and 20 seconds to reach Earth."
      },

      // YouTube Culture questions
      {
        categoryName: "YouTube Culture",
        difficulty: "Easy",
        question: "What is the most-watched YouTube video of all time?",
        answers: ["Gangnam Style", "Baby Shark", "Despacito", "See You Again"],
        correctAnswer: 1,
        explanation: "Baby Shark Dance by Pinkfong is the most-watched YouTube video with over 14 billion views."
      },
      {
        categoryName: "YouTube Culture",
        difficulty: "Medium",
        question: "Who is known as the highest-paid YouTuber?",
        answers: ["PewDiePie", "MrBeast", "Ryan Kaji", "Dude Perfect"],
        correctAnswer: 2,
        explanation: "Ryan Kaji (Ryan's World) has been consistently ranked as one of the highest-paid YouTubers."
      },
      {
        categoryName: "YouTube Culture",
        difficulty: "Hard",
        question: "What year was YouTube founded?",
        answers: ["2004", "2005", "2006", "2007"],
        correctAnswer: 1,
        explanation: "YouTube was founded in February 2005 by Chad Hurley, Steve Chen, and Jawed Karim."
      },

      // Social Media questions
      {
        categoryName: "Social Media",
        difficulty: "Easy",
        question: "Which platform is known for disappearing messages?",
        answers: ["Instagram", "Snapchat", "TikTok", "Facebook"],
        correctAnswer: 1,
        explanation: "Snapchat pioneered the concept of disappearing messages and temporary content sharing."
      },
      {
        categoryName: "Social Media",
        difficulty: "Medium",
        question: "What is the maximum length of a TikTok video?",
        answers: ["15 seconds", "60 seconds", "10 minutes", "3 minutes"],
        correctAnswer: 2,
        explanation: "TikTok currently allows videos up to 10 minutes long, though it started with much shorter limits."
      },

      // Cars & Vehicles questions
      {
        categoryName: "Cars & Vehicles",
        difficulty: "Easy",
        question: "Which company makes the Tesla electric cars?",
        answers: ["Ford", "Tesla", "BMW", "Toyota"],
        correctAnswer: 1,
        explanation: "Tesla, Inc. is the American electric vehicle and clean energy company founded by Elon Musk and others."
      },
      {
        categoryName: "Cars & Vehicles",
        difficulty: "Medium",
        question: "What does 'BMW' stand for?",
        answers: ["British Motor Works", "Bavarian Motor Works", "Berlin Motor Works", "Belgium Motor Works"],
        correctAnswer: 1,
        explanation: "BMW stands for Bayerische Motoren Werke, which means Bavarian Motor Works in English."
      },

      // Business & Money questions
      {
        categoryName: "Business & Money",
        difficulty: "Easy",
        question: "What cryptocurrency is also known as 'digital gold'?",
        answers: ["Ethereum", "Bitcoin", "Dogecoin", "Litecoin"],
        correctAnswer: 1,
        explanation: "Bitcoin is often referred to as 'digital gold' due to its store of value properties and limited supply."
      },
      {
        categoryName: "Business & Money",
        difficulty: "Medium",
        question: "Who is the CEO of Amazon?",
        answers: ["Jeff Bezos", "Andy Jassy", "Tim Cook", "Satya Nadella"],
        correctAnswer: 1,
        explanation: "Andy Jassy became CEO of Amazon in 2021, taking over from founder Jeff Bezos."
      },

      // Celebrities & Fame questions
      {
        categoryName: "Celebrities & Fame",
        difficulty: "Easy",
        question: "Which reality TV family is known for 'Keeping Up with...'?",
        answers: ["The Smiths", "The Kardashians", "The Johnsons", "The Williams"],
        correctAnswer: 1,
        explanation: "The Kardashian family starred in 'Keeping Up with the Kardashians' reality TV show."
      },
      {
        categoryName: "Celebrities & Fame",
        difficulty: "Medium",
        question: "Which singer is known as 'Queen B'?",
        answers: ["Rihanna", "Beyoncé", "Taylor Swift", "Ariana Grande"],
        correctAnswer: 1,
        explanation: "Beyoncé is commonly referred to as 'Queen B' by her fans and the media."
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
