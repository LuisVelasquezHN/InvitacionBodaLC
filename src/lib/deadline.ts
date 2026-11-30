// Fecha límite para responder la invitación.
// Las fechas se guardan como "YYYY-MM-DD" y vencen al final de ese día en
// hora de Honduras (UTC-6, sin horario de verano).

const TZ_OFFSET = "-06:00";
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export interface RsvpSettings {
  fechaLimite: string | null;
}

export function isValidDate(date: unknown): date is string {
  return typeof date === "string" && DATE_RE.test(date) && !isNaN(new Date(`${date}T00:00:00Z`).getTime());
}

export function deadlineInstant(date: string | null | undefined): Date | null {
  if (!isValidDate(date)) return null;
  return new Date(`${date}T23:59:59.999${TZ_OFFSET}`);
}

/** La fecha propia de la invitación tiene prioridad sobre la general. */
export function effectiveDeadline(
  guest: { fechaLimite?: string | null },
  settings: RsvpSettings
): string | null {
  return guest.fechaLimite || settings.fechaLimite || null;
}

/** Vencida = no ha respondido y ya pasó su fecha límite. */
export function isExpired(
  guest: { confirmado: boolean; fechaLimite?: string | null },
  settings: RsvpSettings,
  now: Date = new Date()
): boolean {
  if (guest.confirmado) return false;
  const instant = deadlineInstant(effectiveDeadline(guest, settings));
  return !!instant && now.getTime() > instant.getTime();
}

export function formatDeadline(date: string): string {
  return new Date(`${date}T12:00:00Z`).toLocaleDateString("es-HN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}
