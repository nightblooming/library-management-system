import { calculateFine } from './fine-calculator';

describe('calculateFine', () => {
  it('returns 0 when returned on or before the due date', () => {
    const dueDate = new Date('2026-12-10T00:00:00.000Z');
    const onTimeReturn = new Date('2026-12-10T00:00:00.000Z');
    const earlyReturn = new Date('2026-12-08T00:00:00.000Z');

    expect(calculateFine(dueDate, onTimeReturn, 2)).toBe(0);
    expect(calculateFine(dueDate, earlyReturn, 2)).toBe(0);
  });

  it('calculates a fine when returned late past the due date', () => {
    const dueDate = new Date('2026-12-10T00:00:00.000Z');
    const lateReturn = new Date('2026-12-13T00:00:00.000Z'); // 3 days late

    expect(calculateFine(dueDate, lateReturn, 2)).toBe(6);
  });
});