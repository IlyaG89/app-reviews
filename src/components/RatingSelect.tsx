import { ChevronDown, Star, Check } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';

function getDisplayText(stars: number[]): string {
  if (stars.length === 5) {
    return 'All Ratings';
  } else if (stars.length === 1) {
    const s = stars[0];
    return `${s} Star${s > 1 ? 's' : ''}`;
  } else if (stars.length > 0) {
    return `${stars.join(', ')} Stars`;
  }
  return 'Any Rating';
}
interface RatingSelectProps {
  initialStars: number[];
  onChange: (stars: number[]) => void;
}

export function RatingSelect({ initialStars, onChange }: RatingSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close the popup when clicking outside of it
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleStar = (star: number) => {
    const isSelected = initialStars.includes(star);
    if (isSelected) {
      onChange(initialStars.filter((s) => s !== star));
    } else {
      onChange([...initialStars, star].sort());
    }
  };

  const displayText = getDisplayText(initialStars);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-between w-48 px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl hover:bg-gray-100 transition-colors text-sm font-semibold text-gray-700 shadow-sm"
      >
        <span className="flex items-center gap-2">
          <Star className="w-4 h-4 text-gray-500" />
          {displayText}
        </span>
        <ChevronDown className={`w-4 h-4 text-gray-500 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute top-full mt-2 w-48 bg-white border border-gray-100 rounded-xl shadow-xl shadow-gray-200/50 py-2 z-50 overflow-hidden transform opacity-100 scale-100 transition-all origin-top-left">
          {[1, 2, 3, 4, 5].map((star) => {
            const isSelected = initialStars.includes(star);
            return (
              <button
                key={star}
                onClick={() => toggleStar(star)}
                className="w-full flex items-center justify-between px-4 py-2.5 hover:bg-blue-50/50 transition-colors text-sm text-gray-700 font-medium"
              >
                <div className="flex items-center gap-2">
                  <span className="w-4 flex justify-center">
                    {isSelected && <Check className="w-4 h-4 text-blue-600" strokeWidth={3} />}
                  </span>
                  <span>{star} Star{star > 1 ? 's' : ''}</span>
                </div>
                <Star className={`w-4 h-4 ${isSelected ? 'fill-yellow-400 text-yellow-400' : 'fill-gray-200 text-gray-200'}`} />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
