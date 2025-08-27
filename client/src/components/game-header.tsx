interface GameHeaderProps {
  participants: number;
}

export default function GameHeader({ participants }: GameHeaderProps) {
  return (
    <header className="bg-primary text-primary-foreground p-4 flex justify-between items-center" data-testid="game-header">
      <div className="flex items-center space-x-2">
        <i className="fab fa-youtube text-2xl" data-testid="youtube-icon"></i>
        <h1 className="text-lg font-bold" data-testid="game-title">YouTube Trivia</h1>
      </div>
      <div className="flex items-center space-x-4">
        <div className="flex items-center space-x-1">
          <i className="fas fa-users text-sm" data-testid="users-icon"></i>
          <span className="text-sm font-medium" data-testid="participant-count">
            {participants.toLocaleString()}
          </span>
        </div>
        <div className="bg-primary-foreground text-primary px-2 py-1 rounded-full text-xs font-bold" data-testid="live-badge">
          LIVE
        </div>
      </div>
    </header>
  );
}
