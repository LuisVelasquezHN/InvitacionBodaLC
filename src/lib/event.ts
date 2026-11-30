// Datos del evento para "Guardar en calendario".
// 20 feb 2027, 4:00 PM – 11:00 PM hora de Honduras (UTC-6) = 22:00Z – 05:00Z.
export const evento = {
  titulo: "Boda Cesia & Luis",
  inicioUTC: "20270220T220000Z",
  finUTC: "20270221T050000Z",
  lugar: "Casa Venuat, Valle de Ángeles, Francisco Morazán, Honduras",
  descripcion: "Celebración del enlace matrimonial de Cesia Mejía y Luis Velásquez",
};

export const ICS_PATH = "/boda-cesia-luis.ics";

export const googleCalendarUrl =
  "https://calendar.google.com/calendar/render?action=TEMPLATE" +
  `&text=${encodeURIComponent(evento.titulo)}` +
  `&dates=${evento.inicioUTC}/${evento.finUTC}` +
  `&ctz=America/Tegucigalpa` +
  `&location=${encodeURIComponent(evento.lugar)}` +
  `&details=${encodeURIComponent(evento.descripcion)}`;

const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");

export function icsContent(): string {
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Boda C&L//ES",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    "UID:boda-cesia-luis-20270220@invitacion",
    "DTSTAMP:20260101T000000Z",
    `DTSTART:${evento.inicioUTC}`,
    `DTEND:${evento.finUTC}`,
    `SUMMARY:${esc(evento.titulo)}`,
    `LOCATION:${esc(evento.lugar)}`,
    `DESCRIPTION:${esc(evento.descripcion)}`,
    "BEGIN:VALARM",
    "TRIGGER:-P1D",
    "ACTION:DISPLAY",
    `DESCRIPTION:${esc(evento.titulo)}`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}
