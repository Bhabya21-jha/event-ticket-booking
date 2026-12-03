// Event date is stored as midnight UTC (e.g. 2026-12-20T00:00:00Z).
// In India (IST, UTC+5:30) the event day runs from date - 5:30h to date + 18:29:59.999h.
export const eventStartsAt = (date) => new Date(new Date(date).getTime() - 5.5 * 60 * 60 * 1000);

export const eventEndsAt = (date) => {
  const d = new Date(date);
  d.setUTCHours(18, 29, 59, 999);
  return d;
};

export const hasEnded = (date) => Date.now() > eventEndsAt(date).getTime();

// Events with date >= this value have not ended yet
export const upcomingCutoff = () => new Date(Date.now() - (18 * 3600000 + 29 * 60000 + 59999));