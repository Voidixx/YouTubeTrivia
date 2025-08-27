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

  if (!isConnected || !gameState) {
    return (
      <div className="game-container min-h-screen flex items-center justify-center bg-gradient-to-br from-youtube-dark via-background to-youtube-grey">
        <div className="text-center space-y-6 p-8">
          <div className="relative">
            <div className="w-20 h-20 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
            <div className="absolute inset-0 w-20 h-20 border-4 border-accent border-b-transparent rounded-full animate-spin mx-auto" style={{ animationDirection: 'reverse', animationDuration: '1.5s' }}></div>
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-foreground">YouTube Trivia</h2>
            <p className="text-muted-foreground animate-pulse">Connecting to game...</p>
            <div className="flex justify-center space-x-1 mt-4">
              <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
              <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
              <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const renderGamePhase = () => {
    switch (gameState.phase) {
      case 'category_voting':
        return (
          <CategorySelection
            categories={gameState.categories}
            categoryVotes={gameState.categoryVotes}
            countdown={gameState.countdown}
            participants={gameState.participants}
            onVote={(categoryId) => sendMessage({ type: 'vote_category', data: { categoryId } })}
          />
        );
      
      case 'difficulty_selection':
        return (
          <DifficultySelection
            countdown={gameState.countdown}
            onSelectDifficulty={(difficulty) => sendMessage({ type: 'select_difficulty', data: { difficulty } })}
          />
        );
      
      case 'question':
        return (
          <QuestionDisplay
            question={gameState.currentQuestion}
            questionNumber={gameState.questionNumber}
            totalQuestions={gameState.totalQuestions}
            difficulty={gameState.difficulty}
            countdown={gameState.countdown}
            answerVotes={gameState.answerVotes}
            participants={gameState.participants}
            onVote={(answer) => sendMessage({ type: 'vote_answer', data: { answer } })}
          />
        );
      
      case 'results':
        return (
          <ResultsDisplay
            question={gameState.currentQuestion}
            correctAnswer={gameState.correctAnswer}
            explanation={gameState.explanation}
            answerVotes={gameState.answerVotes}
            participants={gameState.participants}
            countdown={gameState.countdown}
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
                  {gameState.countdown}s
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
      <GameHeader participants={gameState.participants} />
      {renderGamePhase()}
      <GameFooter 
        currentRound={1} 
        gameTime="05:42" 
        phase={gameState.phase}
      />
    </div>
  );
}
