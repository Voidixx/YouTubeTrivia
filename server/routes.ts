import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { randomUUID } from "crypto";
import type { WebSocketMessage, GameState } from "@shared/schema";

interface ConnectedClient {
  id: string;
  ws: WebSocket;
  userId: string;
}

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });
  
  const clients = new Map<string, ConnectedClient>();
  let gameTimer: NodeJS.Timeout | null = null;

  // Initialize game state
  async function initializeGame() {
    const categories = await storage.getCategories();
    const randomCategories = categories.sort(() => Math.random() - 0.5).slice(0, 4);
    
    await storage.updateGameState({
      phase: 'category_voting',
      categories: randomCategories,
      categoryVotes: {},
      answerVotes: {},
      participants: 0,
      countdown: 30,
      questionNumber: 0,
      currentQuestion: null,
      correctAnswer: null,
      explanation: null,
    });

    startCountdown(30, async () => {
      await selectWinningCategory();
    });
  }

  async function selectWinningCategory() {
    const gameState = await storage.getGameState();
    const votes = gameState.categoryVotes;
    
    let winningCategory = gameState.categories[0];
    let maxVotes = 0;
    
    for (const category of gameState.categories) {
      const categoryVotes = votes[category.id] || 0;
      if (categoryVotes > maxVotes) {
        maxVotes = categoryVotes;
        winningCategory = category;
      }
    }

    const round = await storage.createRound({
      categoryId: winningCategory.id,
      difficulty: 'Medium',
      status: 'difficulty_selection',
      currentQuestion: 0,
      totalQuestions: 15,
      participants: clients.size,
    });

    await storage.updateGameState({
      phase: 'difficulty_selection',
      currentRound: round,
      countdown: 15,
    });

    startCountdown(15, async () => {
      await startQuestions('Medium');
    });

    broadcastGameState();
  }

  async function startQuestions(difficulty: string) {
    const gameState = await storage.getGameState();
    if (!gameState.currentRound) return;

    const questions = await storage.getQuestionsByCategory(
      gameState.currentRound.categoryId!,
      difficulty
    );

    if (questions.length === 0) {
      // Fallback to any difficulty if no questions found
      const allQuestions = await storage.getQuestionsByCategory(
        gameState.currentRound.categoryId!,
        'Medium'
      );
      questions.push(...allQuestions);
    }

    const randomQuestions = questions.sort(() => Math.random() - 0.5).slice(0, 15);
    
    await storage.updateRound(gameState.currentRound.id, {
      difficulty,
      status: 'in_progress',
    });

    await storage.updateGameState({
      phase: 'question',
      difficulty,
      questionNumber: 1,
      currentQuestion: randomQuestions[0] || null,
      answerVotes: {},
      countdown: 30,
    });

    startCountdown(30, async () => {
      await showResults();
    });

    broadcastGameState();
  }

  async function showResults() {
    const gameState = await storage.getGameState();
    if (!gameState.currentQuestion) return;

    await storage.updateGameState({
      phase: 'results',
      correctAnswer: (gameState.currentQuestion.answers as string[])[gameState.currentQuestion.correctAnswer],
      explanation: gameState.currentQuestion.explanation,
      countdown: 15,
    });

    broadcastGameState();

    startCountdown(15, async () => {
      await nextQuestion();
    });
  }

  async function nextQuestion() {
    const gameState = await storage.getGameState();
    if (!gameState.currentRound) return;

    if (gameState.questionNumber >= 15) {
      await storage.updateGameState({
        phase: 'game_over',
        countdown: 30,
      });
      
      setTimeout(async () => {
        await initializeGame();
        broadcastGameState();
      }, 30000);
      
      broadcastGameState();
      return;
    }

    const questions = await storage.getQuestionsByCategory(
      gameState.currentRound.categoryId!,
      gameState.difficulty
    );
    
    const randomQuestions = questions.sort(() => Math.random() - 0.5);
    const nextQuestion = randomQuestions[gameState.questionNumber] || randomQuestions[0];

    await storage.updateGameState({
      phase: 'question',
      questionNumber: gameState.questionNumber + 1,
      currentQuestion: nextQuestion,
      answerVotes: {},
      countdown: 30,
      correctAnswer: null,
      explanation: null,
    });

    startCountdown(30, async () => {
      await showResults();
    });

    broadcastGameState();
  }

  function startCountdown(seconds: number, callback: () => void) {
    if (gameTimer) clearInterval(gameTimer);
    
    let timeLeft = seconds;
    gameTimer = setInterval(async () => {
      timeLeft--;
      
      await storage.updateGameState({ countdown: timeLeft });
      broadcastMessage({ type: 'countdown_update', data: timeLeft });
      
      if (timeLeft <= 0) {
        if (gameTimer) clearInterval(gameTimer);
        callback();
      }
    }, 1000);
  }

  function broadcastMessage(message: WebSocketMessage) {
    clients.forEach(client => {
      if (client.ws.readyState === WebSocket.OPEN) {
        client.ws.send(JSON.stringify(message));
      }
    });
  }

  async function broadcastGameState() {
    const gameState = await storage.getGameState();
    gameState.participants = clients.size;
    await storage.updateGameState({ participants: clients.size });
    
    broadcastMessage({
      type: 'game_state',
      data: gameState,
    });
  }

  // WebSocket connection handling
  wss.on('connection', async (ws, req) => {
    console.log('WebSocket connection attempt from:', req.socket.remoteAddress);
    const clientId = randomUUID();
    const userId = randomUUID();
    
    const client: ConnectedClient = {
      id: clientId,
      ws,
      userId,
    };
    
    clients.set(clientId, client);
    console.log(`Client connected: ${clientId}, total clients: ${clients.size}`);
    
    // Send current game state to new client
    try {
      const gameState = await storage.getGameState();
      ws.send(JSON.stringify({
        type: 'game_state',
        data: { ...gameState, participants: clients.size },
      }));

      // Update participant count
      await broadcastGameState();
    } catch (error) {
      console.error('Error sending initial game state:', error);
    }

    ws.on('message', async (data) => {
      try {
        const message: WebSocketMessage = JSON.parse(data.toString());
        message.userId = userId;

        switch (message.type) {
          case 'vote_category':
            await handleCategoryVote(message);
            break;
          case 'vote_answer':
            await handleAnswerVote(message);
            break;
          case 'select_difficulty':
            await handleDifficultySelection(message);
            break;
        }
      } catch (error) {
        console.error('Error processing message:', error);
        ws.send(JSON.stringify({
          type: 'error',
          data: 'Invalid message format',
        }));
      }
    });

    ws.on('close', async () => {
      console.log(`Client disconnected: ${clientId}, remaining clients: ${clients.size - 1}`);
      clients.delete(clientId);
      await broadcastGameState();
    });

    ws.on('error', (error) => {
      console.error(`WebSocket error for client ${clientId}:`, error);
      clients.delete(clientId);
    });
  });

  async function handleCategoryVote(message: WebSocketMessage) {
    if (!message.userId || !message.data?.categoryId) return;

    const gameState = await storage.getGameState();
    if (gameState.phase !== 'category_voting' || !gameState.currentRound) return;

    // Check if user already voted
    const hasVoted = await storage.hasUserVoted(
      message.userId,
      gameState.currentRound.id,
      'category'
    );
    
    if (hasVoted) return;

    // Record vote
    await storage.createVote({
      roundId: gameState.currentRound.id,
      userId: message.userId,
      voteType: 'category',
      voteValue: message.data.categoryId,
      questionId: null,
    });

    // Update vote counts
    const newCategoryVotes = { ...gameState.categoryVotes };
    newCategoryVotes[message.data.categoryId] = (newCategoryVotes[message.data.categoryId] || 0) + 1;
    
    await storage.updateGameState({ categoryVotes: newCategoryVotes });
    await broadcastGameState();
  }

  async function handleAnswerVote(message: WebSocketMessage) {
    if (!message.userId || !message.data?.answer) return;

    const gameState = await storage.getGameState();
    if (gameState.phase !== 'question' || !gameState.currentQuestion || !gameState.currentRound) return;

    // Check if user already voted for this question
    const hasVoted = await storage.hasUserVoted(
      message.userId,
      gameState.currentRound.id,
      'answer',
      gameState.currentQuestion.id
    );
    
    if (hasVoted) return;

    // Record vote
    await storage.createVote({
      roundId: gameState.currentRound.id,
      userId: message.userId,
      voteType: 'answer',
      voteValue: message.data.answer,
      questionId: gameState.currentQuestion.id,
    });

    // Update vote counts
    const newAnswerVotes = { ...gameState.answerVotes };
    newAnswerVotes[message.data.answer] = (newAnswerVotes[message.data.answer] || 0) + 1;
    
    await storage.updateGameState({ answerVotes: newAnswerVotes });
    await broadcastGameState();
  }

  async function handleDifficultySelection(message: WebSocketMessage) {
    if (!message.data?.difficulty) return;

    const gameState = await storage.getGameState();
    if (gameState.phase !== 'difficulty_selection') return;

    if (gameTimer) clearInterval(gameTimer);
    await startQuestions(message.data.difficulty);
  }

  // Initialize the game when server starts
  initializeGame().catch(console.error);

  return httpServer;
}
