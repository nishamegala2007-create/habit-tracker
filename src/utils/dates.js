// "YYYY-MM-DD" in the user's local time (toISOString would use UTC and can be off by a day)
export function toKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export const todayKey = () => toKey(new Date());

export function isDateKey(key) {
  return /^\d{4}-\d{2}-\d{2}$/.test(key) && toKey(new Date(`${key}T00:00:00`)) === key;
}

export function habitStreak(habit, logs, today = todayKey()) {
  let streak = 0;
  const date = new Date(`${today}T00:00:00`);

  while (toKey(date) >= (habit.createdAt ?? today) && (logs[toKey(date)] ?? []).includes(habit.id)) {
    streak += 1;
    date.setDate(date.getDate() - 1);
  }

  return streak;
}

// Returns the last n days as Date objects, oldest first, ending today
export function lastNDays(n) {
  const days = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(d);
  }
  return days;
}
