interface GameFooterProps {
  currentRound: number;
  gameTime: string;
  phase: string;
}

export default function GameFooter({ currentRound, gameTime, phase }: GameFooterProps) {
  const getPhaseDisplay = (phase: string) => {
    switch (phase) {
      case 'category_voting': return 'Category Selection';
      case 'difficulty_selection': return 'Difficulty Selection';
      case 'question': return 'Question';
      case 'results': return 'Results';
      case 'game_over': return 'Game Over';
      default: return 'Loading';
    }
  };

  return (
    <footer className="bg-card border-t border-border p-4" data-testid="game-footer">
      <div className="flex justify-between items-center text-sm">
        <div className="flex items-center space-x-4">
          <span className="text-muted-foreground" data-testid="round-display">
            <i className="fas fa-trophy mr-1"></i>
            Round <span className="font-bold">{currentRound}</span>
          </span>
          <span className="text-muted-foreground" data-testid="game-time">
            <i className="fas fa-clock mr-1"></i>
            <span className="font-bold">{gameTime}</span>
          </span>
          <span className="text-muted-foreground" data-testid="phase-display">
            <i className="fas fa-gamepad mr-1"></i>
            <span className="font-bold">{getPhaseDisplay(phase)}</span>
          </span>
        </div>
        <div className="text-muted-foreground" data-testid="ai-badge">
          <i className="fas fa-robot mr-1"></i>
          AI-Powered Questions
        </div>
      </div>
    </footer>
  );
}
