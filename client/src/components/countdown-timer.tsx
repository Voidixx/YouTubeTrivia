import { useEffect, useState } from "react";
import { motion } from "framer-motion";

interface CountdownTimerProps {
  countdown: number;
  size?: 'small' | 'medium' | 'large';
  className?: string;
  totalTime?: number;
}

export default function CountdownTimer({ countdown, size = 'medium', className = '', totalTime = 30 }: CountdownTimerProps) {
  const [displayCountdown, setDisplayCountdown] = useState(countdown);
  const [isUrgent, setIsUrgent] = useState(false);

  useEffect(() => {
    setDisplayCountdown(countdown);
    setIsUrgent(countdown <= 5 && countdown > 0);
  }, [countdown]);

  const getSizeClasses = () => {
    switch (size) {
      case 'small':
        return { container: 'w-16 h-16', text: 'text-lg', svg: 'w-16 h-16' };
      case 'medium':
        return { container: 'w-20 h-20', text: 'text-2xl', svg: 'w-20 h-20' };
      case 'large':
        return { container: 'w-24 h-24', text: 'text-3xl', svg: 'w-24 h-24' };
      default:
        return { container: 'w-20 h-20', text: 'text-2xl', svg: 'w-20 h-20' };
    }
  };

  const sizeClasses = getSizeClasses();
  const circumference = 283;
  const progress = displayCountdown / totalTime;
  const strokeDashoffset = circumference - (circumference * progress);
  
  const getTimerColor = () => {
    if (displayCountdown <= 3) return "hsl(0 100% 50%)"; // Red
    if (displayCountdown <= 10) return "hsl(39 100% 50%)"; // Orange
    return "hsl(120 100% 50%)"; // Green
  };

  return (
    <motion.div 
      className={`relative ${sizeClasses.container} ${className} ${isUrgent ? 'animate-pulse' : ''}`} 
      data-testid="countdown-timer"
      animate={{ 
        scale: isUrgent ? [1, 1.1, 1] : 1,
        rotate: isUrgent ? [0, 5, -5, 0] : 0
      }}
      transition={{ 
        duration: isUrgent ? 0.5 : 0,
        repeat: isUrgent ? Infinity : 0,
        repeatType: "reverse"
      }}
    >
      <svg className={`${sizeClasses.svg} transform -rotate-90`} viewBox="0 0 100 100">
        <circle 
          cx="50" 
          cy="50" 
          r="45" 
          stroke="hsl(0 0% 16%)" 
          strokeWidth="6" 
          fill="none" 
        />
        <motion.circle 
          cx="50" 
          cy="50" 
          r="45" 
          stroke={getTimerColor()}
          strokeWidth="6" 
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          className="transition-all duration-1000 ease-linear drop-shadow-lg"
          data-testid="countdown-ring"
          style={{
            filter: `drop-shadow(0 0 ${isUrgent ? '12px' : '6px'} ${getTimerColor()})`
          }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <motion.span 
          className={`${sizeClasses.text} font-bold`} 
          data-testid="countdown-text"
          style={{ color: getTimerColor() }}
          animate={{ 
            scale: isUrgent ? [1, 1.2, 1] : 1,
          }}
          transition={{ 
            duration: 0.3,
            repeat: isUrgent ? Infinity : 0,
            repeatType: "reverse"
          }}
        >
          {displayCountdown}
        </motion.span>
      </div>
      {isUrgent && (
        <motion.div
          className="absolute inset-0 rounded-full border-2 border-red-500"
          animate={{ 
            scale: [1, 1.3, 1],
            opacity: [0.7, 0, 0.7]
          }}
          transition={{ 
            duration: 1,
            repeat: Infinity,
            ease: "easeOut"
          }}
        />
      )}
    </motion.div>
  );
}
