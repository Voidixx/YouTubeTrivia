import { useEffect, useState } from "react";

interface CountdownTimerProps {
  countdown: number;
  size?: 'small' | 'medium' | 'large';
  className?: string;
}

export default function CountdownTimer({ countdown, size = 'medium', className = '' }: CountdownTimerProps) {
  const [displayCountdown, setDisplayCountdown] = useState(countdown);

  useEffect(() => {
    setDisplayCountdown(countdown);
  }, [countdown]);

  const getSizeClasses = () => {
    switch (size) {
      case 'small':
        return { container: 'w-12 h-12', text: 'text-lg', svg: 'w-12 h-12' };
      case 'medium':
        return { container: 'w-16 h-16', text: 'text-xl', svg: 'w-16 h-16' };
      case 'large':
        return { container: 'w-20 h-20', text: 'text-2xl', svg: 'w-20 h-20' };
      default:
        return { container: 'w-16 h-16', text: 'text-xl', svg: 'w-16 h-16' };
    }
  };

  const sizeClasses = getSizeClasses();
  const circumference = 283;
  const strokeDashoffset = circumference - (circumference * (30 - displayCountdown)) / 30;

  return (
    <div className={`relative ${sizeClasses.container} ${className}`} data-testid="countdown-timer">
      <svg className={`${sizeClasses.svg} transform -rotate-90`} viewBox="0 0 100 100">
        <circle 
          cx="50" 
          cy="50" 
          r="45" 
          stroke="hsl(0 0% 16%)" 
          strokeWidth="4" 
          fill="none" 
        />
        <circle 
          cx="50" 
          cy="50" 
          r="45" 
          stroke="hsl(0 100% 50%)" 
          strokeWidth="4" 
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          className="transition-all duration-1000 ease-linear"
          data-testid="countdown-ring"
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className={`${sizeClasses.text} font-bold text-primary`} data-testid="countdown-text">
          {displayCountdown}
        </span>
      </div>
    </div>
  );
}
