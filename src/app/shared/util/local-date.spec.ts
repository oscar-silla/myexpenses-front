import { monthLabel, todayIso } from './local-date';

describe('local-date', () => {
  it('todayIso usa la fecha de Madrid, no la UTC', () => {
    expect(todayIso(new Date('2026-12-31T23:30:00Z'))).toBe('2027-01-01');
    expect(todayIso(new Date('2026-12-13T10:00:00Z'))).toBe('2026-12-13');
  });

  it('monthLabel devuelve mes y año capitalizados', () => {
    expect(monthLabel(new Date('2026-12-13T10:00:00Z'))).toBe('Diciembre 2026');
  });

  it('todayIso respeta el horario de verano (UTC+2) y el cambio de día', () => {
    expect(todayIso(new Date('2026-07-15T22:30:00Z'))).toBe('2026-07-16');
    expect(todayIso(new Date('2026-07-15T21:59:00Z'))).toBe('2026-07-15');
  });

  it('todayIso rellena con ceros mes y día', () => {
    expect(todayIso(new Date('2026-03-05T12:00:00Z'))).toBe('2026-03-05');
  });

  it('todayIso y monthLabel usan el reloj simulado por defecto', () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-12-31T23:30:00Z'));
    try {
      expect(todayIso()).toBe('2027-01-01');
      expect(monthLabel()).toBe('Enero 2027');
    } finally {
      vi.useRealTimers();
    }
  });

  it('monthLabel cambia de mes según la hora de Madrid, no UTC', () => {
    expect(monthLabel(new Date('2026-11-30T23:30:00Z'))).toBe('Diciembre 2026');
  });
});
