export function formatDate(value) {
  if (typeof value !== "string" || value.trim() === "") return value ?? "";

  const date = value.trim();
  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  const finnishMatch = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(date);

  if (!isoMatch && !finnishMatch) return value;

  const [, first, second, third] = isoMatch || finnishMatch;
  const year = Number(isoMatch ? first : third);
  const month = Number(second);
  const day = Number(isoMatch ? third : first);
  const daysInMonth = [
    31,
    year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0) ? 29 : 28,
    31,
    30,
    31,
    30,
    31,
    31,
    30,
    31,
    30,
    31,
  ];

  if (month < 1 || month > 12 || day < 1 || day > daysInMonth[month - 1]) {
    return value;
  }

  return `${String(day).padStart(2, "0")}.${String(month).padStart(2, "0")}.${String(year).padStart(4, "0")}`;
}
