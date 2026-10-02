export const isTenureValid = (start: Date, end: Date): boolean => {
  const now = new Date();
  return start <= now && end >= now;
};
