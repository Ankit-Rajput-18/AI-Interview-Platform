import { useState, useEffect, useRef } from 'react';
import { FaClock } from 'react-icons/fa';

const Timer = ({ onTimeUp, initialSeconds = 120 }) => {
  const [seconds, setSeconds] = useState(initialSeconds);
  const [isWarning, setIsWarning] = useState(false);
  const intervalRef = useRef(null);

  useEffect(() => {
    setSeconds(initialSeconds);
    setIsWarning(false);
  }, [initialSeconds]);

  useEffect(() => {
    intervalRef.current = setInterval(() => {
      setSeconds(prev => {
        if (prev <= 1) {
          clearInterval(intervalRef.current);
          onTimeUp && onTimeUp();
          return 0;
        }
        if (prev <= 30) setIsWarning(true);
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(intervalRef.current);
  }, [initialSeconds]);

  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  const percentage = (seconds / initialSeconds) * 100;

  return (
    <div className={`flex items-center gap-3 px-4 py-2 rounded-xl border-2 transition-all ${
      isWarning 
        ? 'border-red-400 bg-red-50 animate-pulse' 
        : 'border-gray-200 bg-white'
    }`}>
      <FaClock className={isWarning ? 'text-red-500' : 'text-gray-400'} />
      <div>
        <div className={`text-xl font-bold font-mono ${isWarning ? 'text-red-600' : 'text-gray-700'}`}>
          {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
        </div>
        <div className="w-24 h-1.5 bg-gray-200 rounded-full mt-1">
          <div
            className={`h-1.5 rounded-full transition-all ${
              isWarning ? 'bg-red-500' : percentage > 50 ? 'bg-green-500' : 'bg-yellow-500'
            }`}
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>
    </div>
  );
};

export default Timer;
