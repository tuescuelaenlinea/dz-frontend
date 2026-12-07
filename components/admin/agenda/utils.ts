import { getFechaColombia } from "@/lib/dateUtils";
/**
 * components/admin/agenda/utils.ts
 * Genera un código de reserva con prefijo específico para el frontend.
 * Formato: PREFIJO-YYYYMMDD-XXXX (ej: ADM-20231026-A7B9)
 */
export const generarCodigoReservaFrontend = (prefijo: 'ADM' | 'PRO'): string => {
  const [yyyy, mm, dd] = getFechaColombia().split("-");
  
  // Genera 4 caracteres alfanuméricos aleatorios en mayúsculas
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  
  return `${prefijo}-${yyyy}${mm}${dd}-${random}`;
};