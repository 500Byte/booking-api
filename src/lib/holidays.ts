/**
 * Festivos oficiales de Colombia para 2026.
 * Incluye festivos fijos y los trasladados al lunes siguiente (Ley Emiliani).
 * Formato: 'YYYY-MM-DD' en zona horaria America/Bogota.
 */
export const COLOMBIA_HOLIDAYS_2026: string[] = [
  // Enero
  '2026-01-01', // Año Nuevo
  '2026-01-12', // Día de los Reyes Magos (trasladado)

  // Marzo
  '2026-03-23', // Día de San José (trasladado)

  // Semana Santa (calculada para 2026)
  '2026-04-02', // Jueves Santo
  '2026-04-03', // Viernes Santo

  // Mayo
  '2026-05-01', // Día del Trabajo
  '2026-05-18', // Día de la Ascensión (trasladado)

  // Junio
  '2026-06-08', // Corpus Christi (trasladado)
  '2026-06-15', // Sagrado Corazón (trasladado)

  // Junio/Julio
  '2026-06-29', // San Pedro y San Pablo (trasladado → 29 junio cae lunes en 2026)

  // Julio
  '2026-07-20', // Día de la Independencia

  // Agosto
  '2026-08-07', // Batalla de Boyacá
  '2026-08-17', // Asunción de la Virgen (trasladado)

  // Octubre
  '2026-10-12', // Día de la Raza (trasladado)

  // Noviembre
  '2026-11-02', // Todos los Santos (trasladado)
  '2026-11-16', // Independencia de Cartagena (trasladado)

  // Diciembre
  '2026-12-08', // Inmaculada Concepción
  '2026-12-25', // Navidad
];

/**
 * Verifica si una fecha (formato YYYY-MM-DD) es festivo en Colombia 2026.
 */
export function isColombianHoliday(dateStr: string): boolean {
  return COLOMBIA_HOLIDAYS_2026.includes(dateStr);
}
