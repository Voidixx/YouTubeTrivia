import CountdownTimer from "./countdown-timer";

interface DifficultySelectionProps {
  countdown: number;
  onSelectDifficulty: (difficulty: string) => void;
}

export default function DifficultySelection({ countdown, onSelectDifficulty }: DifficultySelectionProps) {
  const difficulties = [
    { name: 'Easy', emoji: '😊', description: 'Perfect for beginners', color: 'bg-green-500' },
    { name: 'Medium', emoji: '🤔', description: 'A good challenge', color: 'bg-yellow-500' },
    { name: 'Hard', emoji: '😰', description: 'For trivia experts', color: 'bg-orange-500' },
    { name: 'Expert', emoji: '🤯', description: 'Ultimate challenge', color: 'bg-red-500' },
  ];

  return (
    <main className="flex-1 p-4 overflow-y-auto" data-testid="difficulty-selection">
      <div className="text-center mb-6 slide-in">
        <h2 className="text-2xl font-bold mb-2" data-testid="difficulty-title">Choose Difficulty Level!</h2>
        <p className="text-muted-foreground" data-testid="difficulty-subtitle">
          Select the challenge level for this round
        </p>
      </div>

      <div className="flex justify-center mb-6">
        <CountdownTimer countdown={countdown} size="large" />
      </div>

      <div className="space-y-4 mb-6">
        {difficulties.map((difficulty, index) => (
          <button
            key={difficulty.name}
            className="w-full category-card bounce-in"
            style={{ animationDelay: `${index * 0.1}s` }}
            onClick={() => onSelectDifficulty(difficulty.name)}
            data-testid={`difficulty-button-${difficulty.name.toLowerCase()}`}
          >
            <div className="flex items-center space-x-4">
              <div className={`w-12 h-12 ${difficulty.color} rounded-full flex items-center justify-center text-white text-xl`}>
                {difficulty.emoji}
              </div>
              <div className="flex-1 text-left">
                <h3 className="font-bold text-lg" data-testid={`difficulty-name-${difficulty.name.toLowerCase()}`}>
                  {difficulty.name}
                </h3>
                <p className="text-sm text-muted-foreground" data-testid={`difficulty-description-${difficulty.name.toLowerCase()}`}>
                  {difficulty.description}
                </p>
              </div>
            </div>
          </button>
        ))}
      </div>

      <div className="bg-muted rounded-lg p-4 text-center" data-testid="difficulty-instructions">
        <p className="text-sm text-muted-foreground">
          <i className="fas fa-clock mr-2"></i>
          Auto-select Medium difficulty in {countdown} seconds
        </p>
      </div>
    </main>
  );
}
