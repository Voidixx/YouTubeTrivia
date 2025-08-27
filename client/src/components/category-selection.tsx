import CountdownTimer from "./countdown-timer";
import type { TriviaCategory } from "@shared/schema";

interface CategorySelectionProps {
  categories: TriviaCategory[];
  categoryVotes: Record<string, number>;
  countdown: number;
  participants: number;
  onVote: (categoryId: string) => void;
}

export default function CategorySelection({ 
  categories, 
  categoryVotes, 
  countdown, 
  participants,
  onVote 
}: CategorySelectionProps) {
  const totalVotes = Object.values(categoryVotes).reduce((sum, votes) => sum + votes, 0);
  
  const getVotePercentage = (categoryId: string) => {
    const votes = categoryVotes[categoryId] || 0;
    return totalVotes > 0 ? (votes / totalVotes) * 100 : 0;
  };

  const getBarColor = (index: number) => {
    const colors = ['bg-accent', 'bg-primary', 'bg-success', 'bg-yellow-500'];
    return colors[index % colors.length];
  };

  return (
    <main className="flex-1 p-4 overflow-y-auto" data-testid="category-selection">
      <div className="text-center mb-6 slide-in">
        <h2 className="text-2xl font-bold mb-2" data-testid="category-title">Choose Your Category!</h2>
        <p className="text-muted-foreground" data-testid="category-subtitle">
          Vote for the trivia topic you want to play
        </p>
      </div>

      <div className="flex justify-center mb-6">
        <CountdownTimer countdown={countdown} size="large" />
      </div>

      <div className="space-y-3 mb-6">
        {categories.map((category, index) => {
          const votes = categoryVotes[category.id] || 0;
          const percentage = getVotePercentage(category.id);
          
          return (
            <div
              key={category.id}
              className="category-card bounce-in"
              style={{ animationDelay: `${index * 0.1}s` }}
              onClick={() => onVote(category.id)}
              data-testid={`category-card-${category.id}`}
            >
              <div className="flex justify-between items-center mb-2">
                <h3 className="font-bold text-lg" data-testid={`category-name-${category.id}`}>
                  {category.emoji} {category.name}
                </h3>
                <span className="text-sm text-muted-foreground" data-testid={`category-votes-${category.id}`}>
                  {votes} votes
                </span>
              </div>
              <div className="w-full bg-muted rounded-full h-2">
                <div 
                  className={`h-2 rounded-full vote-bar ${getBarColor(index)}`}
                  style={{ width: `${percentage}%` }}
                  data-testid={`category-bar-${category.id}`}
                ></div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-muted rounded-lg p-4 text-center" data-testid="category-instructions">
        <p className="text-sm text-muted-foreground">
          <i className="fas fa-info-circle mr-2"></i>
          Click on a category to cast your vote! Most popular category wins.
        </p>
      </div>
    </main>
  );
}
