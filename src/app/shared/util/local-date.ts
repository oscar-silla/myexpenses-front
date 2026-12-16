const TIME_ZONE = 'Europe/Madrid';

const isoFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

const monthFormatter = new Intl.DateTimeFormat('es-ES', {
  timeZone: TIME_ZONE,
  month: 'long',
  year: 'numeric',
});

/** Fecha de hoy en Europe/Madrid con formato yyyy-MM-dd. */
export function todayIso(now: Date = new Date()): string {
  return isoFormatter.format(now);
}

/** Mes y año en español y capitalizado ("Diciembre 2026"). */
export function monthLabel(now: Date = new Date()): string {
  const label = monthFormatter.format(now).replace(' de ', ' ');
  return label.charAt(0).toUpperCase() + label.slice(1);
}
