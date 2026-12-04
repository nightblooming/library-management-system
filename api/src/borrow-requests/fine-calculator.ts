export function calculateFine(
  dueDate: Date | string | null | undefined,
  returnDate: Date | string | null | undefined,
  ratePerDay = 1.0,
): number {
  if (!dueDate || !returnDate) {
    return 0;
  }

  const due = new Date(dueDate);
  const returned = new Date(returnDate);

  if (Number.isNaN(due.getTime()) || Number.isNaN(returned.getTime())) {
    return 0;
  }

  const msPerDay = 1000 * 60 * 60 * 24;
  const diffMs = returned.getTime() - due.getTime();

  if (diffMs <= 0) {
    return 0;
  }

  const overdueDays = Math.ceil(diffMs / msPerDay);
  const safeRate = Math.max(0, ratePerDay);
  const total = overdueDays * safeRate;

  return Number(total.toFixed(2));
}