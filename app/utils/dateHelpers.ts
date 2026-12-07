import { getFechaColombia, formatFechaColombia } from "@/lib/dateUtils";
// utils/dateHelpers.ts

/**
 * Obtiene la fecha actual en formato ISO local (YYYY-MM-DD)
 * evitando problemas de zona horaria UTC
 */
export const getLocalDateISOString = (): string => getFechaColombia();

/**
 * Formatea una fecha ISO a formato legible en español
 */
export const formatDateES = (dateStr: string): string => formatFechaColombia(dateStr, { weekday: "short", day: "2-digit", month: "short" });