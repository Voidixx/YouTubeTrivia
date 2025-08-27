import CountdownTimer from "./countdown-timer";
import type { TriviaQuestion } from "@shared/schema";

interface QuestionDisplayProps {
  question: TriviaQuestion | null;
  questionNumber: number;
  totalQuestions: number;
  difficulty: string;
  countdown: number;
  answerVotes: Record<string, number>;
  participants: number;
  onVote: (answer: string) => void;
}

export default function QuestionDisplay({
  question,
  questionNumber,
  totalQuestions,
  difficulty,
  countdown,
  answerVotes,
  participants,
  onVote
}: QuestionDisplayProps) {
  if (!question) {
    return (
      <main className="flex-1 p-4 flex items-center justify-center" data-testid="question-loading">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading question...</p>
        </div>
      </main>
    );
  }

  const totalVotes = Object.values(answerVotes).reduce((sum, votes) => sum + votes, 0);
  const progressPercentage = (questionNumber / totalQuestions) * 100;

  const getDifficultyColor = (diff: string) => {
    switch (diff.toLowerCase()) {
      case 'easy': return 'bg-green-500';
      case 'medium': return 'bg-yellow-500';
      case 'hard': return 'bg-orange-500';
      case 'expert': return 'bg-red-500';
      default: return 'bg-accent';
    }
  };

  const getDifficultyIcon = (diff: string) => {
    switch (diff.toLowerCase()) {
      case 'easy': return 'fas fa-leaf';
      case 'medium': return 'fas fa-star';
      case 'hard': return 'fas fa-fire';
      case 'expert': return 'fas fa-crown';
      default: return 'fas fa-star';
    }
  };

  return (
    <main className="flex-1 p-4 overflow-y-auto" data-testid="question-display">
      <div className="flex justify-between items-center mb-4">
        <div className={`${getDifficultyColor(difficulty)} text-white px-3 py-1 rounded-full text-sm font-bold flex items-center space-x-2`} data-testid="difficulty-badge">
          <i className={`${getDifficultyIcon(difficulty)} text-xs`}></i>
          <span>{difficulty.toUpperCase()}</span>
        </div>
        <div className="text-sm text-muted-foreground" data-testid="question-progress">
          Question <span className="font-bold">{questionNumber}</span> of <span className="font-bold">{totalQuestions}</span>
        </div>
      </div>

      <div className="w-full bg-muted rounded-full h-2 mb-6">
        <div 
          className="bg-primary h-2 rounded-full transition-all duration-500" 
          style={{ width: `${progressPercentage}%` }}
          data-testid="progress-bar"
        ></div>
      </div>

      <div className="flex justify-center mb-6">
        <CountdownTimer countdown={countdown} size="medium" />
      </div>

      <div className="bg-card border border-border rounded-lg p-6 mb-6 text-center slide-in" data-testid="question-card">
        <h2 className="text-xl font-bold mb-4" data-testid="question-text">
          {question.question}
        </h2>
      </div>

      <div className="space-y-3 mb-6">
        {(question.answers as string[]).map((answer: string, index: number) => {
          const letter = String.fromCharCode(65 + index); // A, B, C, D
          const votes = answerVotes[letter] || 0;
          
          return (
            <button
              key={index}
              className="answer-button bounce-in"
              style={{ animationDelay: `${index * 0.1}s` }}
              onClick={() => onVote(letter)}
              data-testid={`answer-button-${letter}`}
            >
              <div className="flex items-center space-x-3">
                <span className="bg-primary text-primary-foreground w-8 h-8 rounded-full flex items-center justify-center font-bold" data-testid={`answer-letter-${letter}`}>
                  {letter}
                </span>
                <span className="font-medium flex-1" data-testid={`answer-text-${letter}`}>
                  {answer}
                </span>
                {votes > 0 && (
                  <span className="text-sm text-muted-foreground" data-testid={`answer-votes-${letter}`}>
                    {votes}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      <div className="bg-muted rounded-lg p-4 text-center" data-testid="vote-summary">
        <p className="text-sm text-muted-foreground mb-2">
          <i className="fas fa-chart-bar mr-2"></i>Live Vote Count
        </p>
        <div className="text-2xl font-bold text-primary" data-testid="total-votes">
          {totalVotes}
        </div>
      </div>
    </main>
  );
}
