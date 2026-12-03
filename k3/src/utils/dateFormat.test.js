import { formatDate } from "./dateFormat";

test.each([
  ["2026-12-03", "03.12.2026"],
  ["3.2.2026", "03.02.2026"],
  ["03.02.2026", "03.02.2026"],
  ["", ""],
  ["2026-02-30", "2026-02-30"],
  ["not a date", "not a date"],
])("formats %s as %s", (value, expected) => {
  expect(formatDate(value)).toBe(expected);
});
