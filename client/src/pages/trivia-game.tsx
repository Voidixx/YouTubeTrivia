import { useEffect } from "react";
import { useWebSocket } from "@/hooks/use-websocket";
import GameHeader from "@/components/game-header";
import CategorySelection from "@/components/category-selection";
import DifficultySelection from "@/components/difficulty-selection";
import QuestionDisplay from "@/components/question-display";
import ResultsDisplay from "@/components/results-display";
import GameFooter from "@/components/game-footer";
import type { GameState } from "@shared/schema";

export default function TriviaGame() {
  const { gameState, sendMessage, isConnected } = useWebSocket();

  useEffect(() => {
    document.title = "YouTube Trivia - AI-Powered Question Generation";
  }, []);

  // Show offline mode with default game state if connection fails
  const defaultGameState = gameState || {
    phase: 'category_voting' as const,
    currentRound: null,
    currentQuestion: null,
    categories: [
      { id: '1', name: 'Video Games', emoji: '🎮', description: 'Gaming questions' },
      { id: '2', name: 'Movies & Entertainment', emoji: '🎬', description: 'Movie questions' },
      { id: '3', name: 'Science & Technology', emoji: '🧪', description: 'Science questions' },
      { id: '4', name: 'Sports & Games', emoji: '⚽', description: 'Sports questions' }
    ],
    categoryVotes: {},
    answerVotes: {},
    participants: isConnected ? gameState?.participants || 1 : 1,
    countdown: 30,
    questionNumber: 0,
    totalQuestions: 15,
    difficulty: 'Medium',
    correctAnswer: null,
    explanation: null,
  };

  const renderGamePhase = () => {
    switch (defaultGameState.phase) {
      case 'category_voting':
        return (
          <CategorySelection
            categories={defaultGameState.categories}
            categoryVotes={defaultGameState.categoryVotes}
            countdown={defaultGameState.countdown}
            participants={defaultGameState.participants}
            onVote={(categoryId) => sendMessage({ type: 'vote_category', data: { categoryId } })}
          />
        );
      
      case 'difficulty_selection':
        return (
          <DifficultySelection
            countdown={defaultGameState.countdown}
            onSelectDifficulty={(difficulty) => sendMessage({ type: 'select_difficulty', data: { difficulty } })}
          />
        );
      
      case 'question':
        return (
          <QuestionDisplay
            question={defaultGameState.currentQuestion}
            questionNumber={defaultGameState.questionNumber}
            totalQuestions={defaultGameState.totalQuestions}
            difficulty={defaultGameState.difficulty}
            countdown={defaultGameState.countdown}
            answerVotes={defaultGameState.answerVotes}
            participants={defaultGameState.participants}
            onVote={(answer) => sendMessage({ type: 'vote_answer', data: { answer } })}
          />
        );
      
      case 'results':
        return (
          <ResultsDisplay
            question={defaultGameState.currentQuestion}
            correctAnswer={defaultGameState.correctAnswer}
            explanation={defaultGameState.explanation}
            answerVotes={defaultGameState.answerVotes}
            participants={defaultGameState.participants}
            countdown={defaultGameState.countdown}
          />
        );
      
      case 'game_over':
        return (
          <div className="flex-1 p-4 flex items-center justify-center">
            <div className="text-center space-y-6">
              <div className="w-24 h-24 bg-primary rounded-full flex items-center justify-center mx-auto glow-effect">
                <i className="fas fa-trophy text-4xl text-primary-foreground"></i>
              </div>
              <div>
                <h2 className="text-3xl font-bold mb-2">Game Complete!</h2>
                <p className="text-muted-foreground">Thanks for playing YouTube Trivia</p>
              </div>
              <div className="bg-card rounded-lg p-4">
                <p className="text-sm text-muted-foreground mb-2">Next game starts in:</p>
                <div className="text-2xl font-bold text-primary pulse-animation">
                  {defaultGameState.countdown}s
                </div>
              </div>
            </div>
          </div>
        );
      
      default:
        return (
          <div className="flex-1 p-4 flex items-center justify-center">
            <p className="text-muted-foreground">Loading game...</p>
          </div>
        );
    }
  };

  return (
    <div className="game-container min-h-screen flex flex-col" data-testid="trivia-game">
      <GameHeader participants={defaultGameState.participants} />
      {renderGamePhase()}
      <GameFooter 
        currentRound={1} 
        gameTime="05:42" 
        phase={defaultGameState.phase}
      />
    </div>
  );
}
