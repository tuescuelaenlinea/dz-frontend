// ✅ @/lib/dateUtils.ts
export const formatDateWithTimezone = (dateStr: string, timezone: string = 'America/Bogota'): { start: string; end: string } => {
  // Crear fecha en zona horaria local para el inicio del día (00:00:00)
  const [year, month, day] = dateStr.split('-').map(Number);
  
  // Inicio del día en zona horaria local
  const startDate = new Date(Date.UTC(year, month - 1, day, 0, 0, 0));
  
  // Fin del día en zona horaria local (23:59:59)
  const endDate = new Date(Date.UTC(year, month - 1, day, 23, 59, 59));
  
  // Convertir a ISO string para enviar al backend en UTC
  return {
    start: startDate.toISOString(),
    end: endDate.toISOString()
  };
};

// ← Alternativa más simple: usar offset manual para Colombia (UTC-5)
export const formatDateForAPI = (dateStr: string, isEnd: boolean = false): string => {
  const [year, month, day] = dateStr.split('-').map(Number);
  
  if (isEnd) {
    // Fin del día: 23:59:59 en hora local Colombia (UTC-5)
    return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}T23:59:59-05:00`;
  }
  // Inicio del día: 00:00:00 en hora local Colombia (UTC-5)
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}T00:00:00-05:00`;
};
// SIS01 - Colombia date utilities
export const ZONA_COLOMBIA = "America/Bogota";

export const getFechaHoraColombia = (instante: Date = new Date()) => {
  const partes = new Intl.DateTimeFormat("en-GB", {
    timeZone: ZONA_COLOMBIA, year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23"
  }).formatToParts(instante);
  const p = (tipo: string) => partes.find(x => x.type === tipo)?.value || "";
  return { fecha: `${p("year")}-${p("month")}-${p("day")}`, hora: `${p("hour")}:${p("minute")}:${p("second")}` };
};

export const getFechaColombia = (instante: Date = new Date()): string => getFechaHoraColombia(instante).fecha;
export const getHoraColombia = (instante: Date = new Date()): string => getFechaHoraColombia(instante).hora.slice(0, 5);

export const parseFechaColombia = (valor: string): Date => {
  if (/^\d{4}-\d{2}-\d{2}$/.test(valor)) return new Date(valor + "T00:00:00-05:00");
  const normalizado = valor.replace(" ", "T");
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?$/.test(normalizado)) return new Date(normalizado + "-05:00");
  return new Date(normalizado);
};

export const formatFechaColombia = (valor: string, opciones: Intl.DateTimeFormatOptions = {}): string => {
  const fecha = parseFechaColombia(valor);
  if (Number.isNaN(fecha.getTime())) return "-";
  return fecha.toLocaleDateString("es-CO", { ...opciones, timeZone: ZONA_COLOMBIA });
};

export const getInicioMesColombia = (instante: Date = new Date()): string => getFechaColombia(instante).slice(0, 7) + "-01";

export const getPeriodoSemanalColombia = (instante: Date = new Date()) => {
  const dia = new Date(getFechaColombia(instante) + "T00:00:00Z");
  dia.setUTCDate(dia.getUTCDate() - dia.getUTCDay());
  const inicio = dia.toISOString().slice(0, 10);
  dia.setUTCDate(dia.getUTCDate() + 6);
  return { inicio, fin: dia.toISOString().slice(0, 10) };
};

export const sumarMinutosHora = (horaInicio: string, duracionMinutos: number): string => {
  const [h, m] = horaInicio.split(":").map(Number);
  const total = (h * 60 + m + duracionMinutos) % 1440;
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
};

export const getMananaColombia = (instante: Date = new Date()): string => {
  const dia = new Date(getFechaColombia(instante) + "T00:00:00Z");
  dia.setUTCDate(dia.getUTCDate() + 1);
  return dia.toISOString().slice(0, 10);
};

export const getCalendarioHoyColombia = (): Date => new Date(getFechaColombia() + "T00:00:00");

export const formatFechaCalendario = (fecha: Date): string => {
  return `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, "0")}-${String(fecha.getDate()).padStart(2, "0")}`;
};
