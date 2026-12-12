const minute = 60_000;
const hour = 60 * minute;
const day = 24 * hour;
const numbers = new Intl.NumberFormat("bn-BD");
const dateOptions = {
  timeZone: "Asia/Dhaka",
  year: "numeric",
  month: "long",
  day: "numeric",
} as const;
const date = new Intl.DateTimeFormat("bn-BD", dateOptions);
export const publicationDateTime = new Intl.DateTimeFormat("bn-BD", {
  ...dateOptions,
  hour: "numeric",
  minute: "2-digit",
});

export function publicationTime(published: number, now: number) {
  const age = Math.max(0, now - published);
  if (age >= day) return { label: date.format(published), nextChange: null };

  const inMinutes = age < hour;
  const unit = inMinutes ? minute : hour;
  const count = Math.max(1, Math.floor(age / unit));
  return {
    label: numbers.format(count) + (inMinutes ? " মিনিট আগে" : " ঘণ্টা আগে"),
    nextChange: published + (count + 1) * unit,
  };
}
