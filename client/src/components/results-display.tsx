import CountdownTimer from "./countdown-timer";
import type { TriviaQuestion } from "@shared/schema";

interface ResultsDisplayProps {
  question: TriviaQuestion | null;
  correctAnswer: string | null;
  explanation: string | null;
  answerVotes: Record<string, number>;
  participants: number;
  countdown: number;
}

export default function ResultsDisplay({
  question,
  correctAnswer,
  explanation,
  answerVotes,
  participants,
  countdown
}: ResultsDisplayProps) {
  if (!question || !correctAnswer) {
    return (
      <main className="flex-1 p-4 flex items-center justify-center" data-testid="results-loading">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading results...</p>
        </div>
      </main>
    );
  }

  const totalVotes = Object.values(answerVotes).reduce((sum, votes) => sum + votes, 0);
  const correctLetter = String.fromCharCode(65 + question.correctAnswer); // A, B, C, D

  const getVotePercentage = (letter: string) => {
    const votes = answerVotes[letter] || 0;
    return totalVotes > 0 ? Math.round((votes / totalVotes) * 100) : 0;
  };

  return (
    <main className="flex-1 p-4 overflow-y-auto" data-testid="results-display">
      <div className="text-center mb-6 fade-in">
        <div className="w-20 h-20 bg-success rounded-full flex items-center justify-center mx-auto mb-4 success-glow" data-testid="success-icon">
          <i className="fas fa-check text-3xl text-success-foreground"></i>
        </div>
        <h2 className="text-2xl font-bold mb-2" data-testid="results-title">Correct Answer!</h2>
        <p className="text-lg text-success font-medium" data-testid="correct-answer">
          {correctLetter}) {correctAnswer}
        </p>
      </div>

      <div className="space-y-3 mb-6">
        {(question.answers as string[]).map((answer: string, index: number) => {
          const letter = String.fromCharCode(65 + index);
          const isCorrect = index === question.correctAnswer;
          const votes = answerVotes[letter] || 0;
          const percentage = getVotePercentage(letter);
          
          return (
            <div
              key={index}
              className={`bg-card border rounded-lg p-4 scale-in ${
                isCorrect ? 'border-success success-glow' : 'border-border'
              }`}
              style={{ animationDelay: `${index * 0.1}s` }}
              data-testid={`result-option-${letter}`}
            >
              <div className="flex justify-between items-center mb-2">
                <div className="flex items-center space-x-3">
                  <span className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                    isCorrect ? 'bg-success text-success-foreground' : 'bg-destructive text-destructive-foreground'
                  }`} data-testid={`result-letter-${letter}`}>
                    {letter}
                  </span>
                  <span className={isCorrect ? 'font-bold' : ''} data-testid={`result-text-${letter}`}>
                    {answer} {isCorrect ? '✓' : ''}
                  </span>
                </div>
                <span className={`font-bold ${isCorrect ? 'text-success' : ''}`} data-testid={`result-percentage-${letter}`}>
                  {percentage}%
                </span>
              </div>
              <div className="w-full bg-muted rounded-full h-2">
                <div 
                  className={`h-2 rounded-full ${isCorrect ? 'bg-success' : 'bg-destructive'}`}
                  style={{ width: `${percentage}%` }}
                  data-testid={`result-bar-${letter}`}
                ></div>
              </div>
            </div>
          );
        })}
      </div>

      {explanation && (
        <div className="bg-accent text-accent-foreground rounded-lg p-4 mb-6 fade-in" data-testid="explanation-card">
          <h3 className="font-bold mb-2">
            <i className="fas fa-lightbulb mr-2"></i>Explanation
          </h3>
          <p className="text-sm" data-testid="explanation-text">
            {explanation}
          </p>
        </div>
      )}

      <div className="text-center">
        <p className="text-sm text-muted-foreground mb-2" data-testid="next-question-label">Next question in:</p>
        <CountdownTimer countdown={countdown} size="large" className="pulse-animation" />
      </div>
    </main>
  );
}
