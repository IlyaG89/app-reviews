import { Search } from 'lucide-react';
import type { FiltersState } from '../hooks/useFilters';
import { useEffect, useState } from 'react';
import { useDebounce } from '../hooks/useDebounce';
import { RatingSelect } from './RatingSelect';

interface FiltersProps {
  initialQ: string;
  initialStars: number[];
  onChange: (filters: Partial<FiltersState>) => void;
}

export function Filters({ initialQ, initialStars, onChange }: FiltersProps) {
  // Local state for immediate typing feedback
  const [localQ, setLocalQ] = useState(initialQ);

  // Debounce the target state
  const debouncedQ = useDebounce(localQ, 300);

  // Apply debounce to the parent hook
  useEffect(() => {
    if (debouncedQ !== initialQ) {
      onChange({ q: debouncedQ });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedQ]);

  // Sync if URL completely resets (e.g. via browser history interaction)
  useEffect(() => {
    setLocalQ(initialQ);
  }, [initialQ]);

  /* 
  // Uncomment this function if switching back to Toggle Buttons
  const handleStarToggle = (starItem: number) => {
    const isSelected = initialStars.includes(starItem);
    let newStars: number[] = [];
    if (isSelected) {
      newStars = initialStars.filter(r => r !== starItem);
    } else {
      newStars = [...initialStars, starItem];
    }
    onChange({ stars: newStars });
  };
  */

  return (
    <div className="bg-white p-5 rounded-3xl shadow-sm border border-gray-100 flex flex-col md:flex-row gap-8 mb-8 mt-6">
      {/* Text Search */}
      <div className="flex-1">
        <label className="block text-sm font-semibold text-gray-700 mb-3">Search Reviews</label>
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500/60 transition-all text-sm font-medium placeholder-gray-400"
            placeholder="e.g. fast, simple, amazing"
            value={localQ}
            onChange={(e) => setLocalQ(e.target.value)}
          />
        </div>
      </div>

      {/* Rating Filters */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-3">Filter by Rating</label>

        {/* === UX APPROACH 1: Toggle Buttons (Active) === */}
        {/* <div className="flex gap-2 flex-wrap">
          {[1, 2, 3, 4, 5].map((star) => {
            const active = initialStars.includes(star);
            return (
              <button
                key={star}
                onClick={() => handleStarToggle(star)}
                className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl border text-sm font-semibold transition-all ${active
                  ? 'border-yellow-400 bg-yellow-50 text-yellow-800 shadow-sm'
                  : 'border-gray-200 bg-gray-50 text-gray-500 hover:bg-gray-100 hover:text-gray-700'
                  }`}
              >
                {star}
                <Star className={`w-4 h-4 ${active ? 'fill-yellow-400 text-yellow-400' : 'fill-gray-300 text-gray-300'}`} />
              </button>
            )
          })}
        </div> */}

        {/* === UX APPROACH 2: Multi-select Dropdown (Alternative) === */}
        {/* To use the strict requirements dropdown, comment out the Toggle Buttons above and uncomment the line below. */}

        <RatingSelect
          initialStars={initialStars}
          onChange={(newStars) => onChange({ stars: newStars })}
        />

      </div>
    </div>
  );
}
