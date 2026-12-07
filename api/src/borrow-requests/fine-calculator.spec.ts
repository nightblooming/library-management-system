import { calculateFine } from './fine-calculator';

describe('calculateFine', () => {
  it('returns 0 when returned on or before the due date', () => {
    const dueDate = new Date('2026-12-10T00:00:00.000Z');
    const onTimeReturn = new Date('2026-12-10T00:00:00.000Z');
    const earlyReturn = new Date('2026-12-08T14:30:00.000Z');

    expect(calculateFine(dueDate, onTimeReturn, 1.5)).toBe(0);
    expect(calculateFine(dueDate, earlyReturn, 1.5)).toBe(0);
  });

  it('calculates the exact fine when returned multiple days late', () => {
    const dueDate = new Date('2026-12-10T00:00:00.000Z');
    const threeDaysLate = new Date('2026-12-13T00:00:00.000Z');

    expect(calculateFine(dueDate, threeDaysLate, 2)).toBe(6);
  });

  it('rounds partial overdue days up to the next full day', () => {
    const dueDate = new Date('2026-12-10T12:00:00.000Z');
    const twoHoursLate = new Date('2026-12-10T14:00:00.000Z');

    expect(calculateFine(dueDate, twoHoursLate, 1.5)).toBe(1.5);
  });

  it('returns 0 when dueDate or returnDate is missing or invalid', () => {
    expect(calculateFine(null, new Date(), 2)).toBe(0);
    expect(calculateFine(new Date(), undefined, 2)).toBe(0);
    expect(calculateFine('invalid-date', new Date(), 2)).toBe(0);
  });

  it('never returns a negative fine when ratePerDay is 0 or negative', () => {
    const dueDate = new Date('2026-12-10T00:00:00.000Z');
    const lateReturn = new Date('2026-12-15T00:00:00.000Z');

    expect(calculateFine(dueDate, lateReturn, 0)).toBe(0);
    expect(calculateFine(dueDate, lateReturn, -3)).toBe(0);
  });
});