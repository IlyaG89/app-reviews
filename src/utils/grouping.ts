import type { Review } from '../api/reviews';
import { 
  subMonths, 
  format, 
  parseISO,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  isWithinInterval,
  subWeeks,
  isToday,
  isYesterday,
  isSameMonth
} from 'date-fns';

export interface GroupedSection {
  title: string;
  reviews: Review[];
}

export function groupReviewsByChronology(reviews: Review[]): GroupedSection[] {
  const now = new Date();
  
  // Define time buckets
  // Constraint: Week starts on Monday
  const WEEK_OPTIONS = { weekStartsOn: 1 as const }; 

  const thisWeekStart = startOfWeek(now, WEEK_OPTIONS);
  const thisWeekEnd = endOfWeek(now, WEEK_OPTIONS);
  
  const lastWeekStart = startOfWeek(subWeeks(now, 1), WEEK_OPTIONS);
  const lastWeekEnd = endOfWeek(subWeeks(now, 1), WEEK_OPTIONS);
  
  const lastMonthStart = startOfMonth(subMonths(now, 1));
  const lastMonthEnd = endOfMonth(subMonths(now, 1));
  
  const sectionsMap = new Map<string, Review[]>();
  const orderedKeys: string[] = []; // Preserves insertion order
  
  const addReview = (title: string, review: Review) => {
    if (!sectionsMap.has(title)) {
      sectionsMap.set(title, []);
      orderedKeys.push(title);
    }
    sectionsMap.get(title)!.push(review);
  };
  
  for (const review of reviews) {
    let revDate: Date;
    try {
      revDate = parseISO(review.date);
    } catch {
      continue; // Skip invalid dates
    }
    
    // 1. Today: reviews matching today’s date.
    if (isToday(revDate)) {
      addReview('Today', review);
      continue;
    }
    
    // 2. Yesterday: reviews with a date matching yesterday’s date.
    if (isYesterday(revDate)) {
      addReview('Yesterday', review);
      continue;
    }
    
    // 3. This week: reviews that happened this week (starting at the most recent Monday) 
    //    not including today or yesterday.
    //    (Since we cascade, Today and Yesterday are already excluded).
    if (isWithinInterval(revDate, { start: thisWeekStart, end: thisWeekEnd })) {
      addReview('This week', review);
      continue;
    }
    
    // 4. Last week: All the reviews that happened between the first Monday of last week to Sunday.
    if (isWithinInterval(revDate, { start: lastWeekStart, end: lastWeekEnd })) {
      addReview('Last week', review);
      continue;
    }
    
    // 5. This month: All the reviews that happened during the same month as today, 
    //    but not this week or last week.
    //    (Since we cascade, those weeks are already excluded).
    if (isSameMonth(revDate, now)) {
      addReview('This month', review);
      continue;
    }
    
    // 6. Last month: All the reviews that happened since the beginning of last month 
    //    to the end of last month.
    if (isWithinInterval(revDate, { start: lastMonthStart, end: lastMonthEnd })) {
      addReview('Last month', review);
      continue;
    }
    
    // 7. The month before: Same rules, just one month prior. The title should just contain 
    //    the name of the month and the year (eg. ‘Oct 2016’).
    const formattedMonthYear = format(revDate, 'MMM yyyy');
    addReview(formattedMonthYear, review);
  }
  
  return orderedKeys.map(key => ({
    title: key,
    reviews: sectionsMap.get(key) || []
  }));
}
