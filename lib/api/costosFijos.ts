// lib/api/costosFijos.ts

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://api.dzsalon.com/api';

export interface CostoFijoMensual {
  id: number;
  nombre: string;
  categoria: string;
  categoria_display: string;
  descripcion: string;
   monto: number | string;           // ← ← ← PERMITE NÚMERO O STRING
  monto_proyectado: number | string | null; // ← ← ← PERMITE NÚMERO O STRING
  frecuencia: string;
  frecuencia_display: string;
  mes_referencia: number;
  mes_nombre: string;
  anio_referencia: number;
  dia_pago: number;
  fecha_pago_real: string | null;
  metodo_pago: string;
  metodo_pago_display: string;
  
  referencia_pago: string;
  estado: string;
  estado_display: string;
  es_recurrente: boolean;
  es_esencial: boolean;
  es_vencido: boolean;
  dias_para_vencer: number | null;
  recibo_caja: number | null;
  recibo_codigo: string | null;
  session_caja: number | null;
  notas: string;
  registrado_por: number | null;
  registrado_por_username: string | null;
  creado: string;
  actualizado: string;
  proyeccion_anual: number; 
  tipo_beneficiario?: 'proveedor' | 'profesional';
  profesional?: number | null;
  profesional_nombre?: string | null;
  proveedor?: number | null;
  proveedor_nombre?: string | null;
}

export interface ResumenMensual {
  periodo: {
    mes: number;
    mes_nombre: string;
    anio: number;
  };
  totales: {
    total: number;
    pagado: number;
    pendiente: number;
    proyectado: number;
    porcentaje_ejecucion: number;
  };
  cantidades: {
    total: number;
    pagados: number;
    pendientes: number;
    proyectados: number;
  };
  por_categoria: Array<{
    categoria: string;
    categoria_display: string;
    total: number;
    cantidad: number;
  }>;
  top_costos: CostoFijoMensual[];
}

export interface ProyeccionAnual {
  anio: number;
  total_anual: number;
  promedio_mensual: number;
  por_mes: Array<{
    mes: number;
    mes_nombre: string;
    total: number;
    pagado: number;
    pendiente: number;
    cantidad: number;
  }>;
  por_categoria: Array<{
    categoria: string;
    categoria_display: string;
    total: number;
    cantidad: number;
    porcentaje: number;
  }>;
}

// Obtener token
const getToken = (): string | null => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('admin_token');
  }
  return null;
};

// Headers con autenticación
const getHeaders = () => {
  const token = getToken();
  return {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` }),
  };
};

export async function obtenerListaCompleta<T>(url: string, headers: HeadersInit): Promise<T[]> {
  const origen = new URL(url).origin;
  const resultado: T[] = [];
  const visitadas = new Set<string>();
  let siguiente: string | null = url;
  while (siguiente) {
    if (visitadas.has(siguiente)) throw new Error("Paginacion circular");
    visitadas.add(siguiente);
    const res: Response = await fetch(siguiente, { headers, cache: "no-store" });
    if (!res.ok) throw new Error("Error consultando registros");
    const data = await res.json();
    if (Array.isArray(data)) { resultado.push(...data); break; }
    if (!Array.isArray(data.results)) throw new Error("Respuesta de API no valida");
    resultado.push(...data.results);
    const next: URL | null = data.next ? new URL(data.next, siguiente) : null;
    siguiente = next ? origen + next.pathname + next.search : null;
  }
  return resultado;
}

// Listar costos fijos
export async function getCostosFijos(params?: {
  mes?: number;
  anio?: number;
  categoria?: string;
  estado?: string;
  es_recurrente?: boolean;
  es_esencial?: boolean;
}): Promise<CostoFijoMensual[]> {
  const searchParams = new URLSearchParams();
  
  if (params?.mes) searchParams.append('mes', params.mes.toString());
  if (params?.anio) searchParams.append('anio', params.anio.toString());
  if (params?.categoria) searchParams.append('categoria', params.categoria);
  if (params?.estado) searchParams.append('estado', params.estado);
  if (params?.es_recurrente !== undefined) searchParams.append('es_recurrente', params.es_recurrente.toString());
  if (params?.es_esencial !== undefined) searchParams.append('es_esencial', params.es_esencial.toString());

  return obtenerListaCompleta<CostoFijoMensual>(API_URL + "/costos-fijos/?" + searchParams.toString(), getHeaders());
}

// Identificar empleados asociados a la nomina del mes actual
export async function getProfesionalesNominaActual(): Promise<number[]> {
  const partes = new Intl.DateTimeFormat("en-US", { timeZone: "America/Bogota", year: "numeric", month: "numeric" }).formatToParts(new Date());
  const mes = Number(partes.find(p => p.type === "month")?.value);
  const anio = Number(partes.find(p => p.type === "year")?.value);
  const costos = await getCostosFijos({ mes, anio, categoria: "nomina_fija" });
  return Array.from(new Set(costos.filter(c => c.tipo_beneficiario === "profesional" && c.estado !== "anulado" && Number(c.profesional) > 0).map(c => Number(c.profesional))));
}

// Crear costo fijo
export async function createCostoFijo(data: Partial<CostoFijoMensual>): Promise<CostoFijoMensual> {
  const res = await fetch(`${API_URL}/costos-fijos/`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.detail || 'Error al crear costo fijo');
  }

  return res.json();
}

// Actualizar costo fijo
export async function updateCostoFijo(id: number, data: Partial<CostoFijoMensual>): Promise<CostoFijoMensual> {
  const res = await fetch(`${API_URL}/costos-fijos/${id}/`, {
    method: 'PATCH',
    headers: getHeaders(),
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.detail || 'Error al actualizar costo fijo');
  }

  return res.json();
}

// Eliminar costo fijo
export async function deleteCostoFijo(id: number): Promise<void> {
  const res = await fetch(`${API_URL}/costos-fijos/${id}/`, {
    method: 'DELETE',
    headers: getHeaders(),
  });

  if (!res.ok) throw new Error('Error al eliminar costo fijo');
}

// Marcar como pagado
export async function marcarComoPagado(
  id: number,
  data: {
    fecha_pago_real?: string;
    recibo_caja_id?: number;
    referencia_pago?: string;
    notas?: string;
  }
): Promise<CostoFijoMensual> {
  const res = await fetch(`${API_URL}/costos-fijos/${id}/marcar-pagado/`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || 'Error al marcar como pagado');
  }

  const result = await res.json();
  return result.costo;
}

// Proyectar para próximo mes
export async function proyectarCosto(
  id: number,
  data: {
    monto_proyectado?: number;
    mes_referencia?: number;
    anio_referencia?: number;
  }
): Promise<CostoFijoMensual> {
  const res = await fetch(`${API_URL}/costos-fijos/${id}/proyectar/`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || 'Error al proyectar costo');
  }

  const result = await res.json();
  return result.proyeccion;
}

// Obtener resumen mensual
export async function getResumenMensual(mes?: number, anio?: number): Promise<ResumenMensual> {
  const searchParams = new URLSearchParams();
  if (mes) searchParams.append('mes', mes.toString());
  if (anio) searchParams.append('anio', anio.toString());

  const res = await fetch(`${API_URL}/costos-fijos/resumen-mensual/?${searchParams.toString()}`, {
    headers: getHeaders(),
    cache: 'no-store',
  });

  if (!res.ok) throw new Error('Error al cargar resumen mensual');
  return res.json();
}

// Obtener proyección anual
export async function getProyeccionAnual(anio?: number): Promise<ProyeccionAnual> {
  const searchParams = new URLSearchParams();
  if (anio) searchParams.append('anio', anio.toString());

  const res = await fetch(`${API_URL}/costos-fijos/proyeccion-anual/?${searchParams.toString()}`, {
    headers: getHeaders(),
    cache: 'no-store',
  });

  if (!res.ok) throw new Error('Error al cargar proyección anual');
  return res.json();
}

// Obtener costos por categoría
export async function getCostosPorCategoria(mes?: number, anio?: number) {
  const searchParams = new URLSearchParams();
  if (mes) searchParams.append('mes', mes.toString());
  if (anio) searchParams.append('anio', anio.toString());

  const res = await fetch(`${API_URL}/costos-fijos/por-categoria/?${searchParams.toString()}`, {
    headers: getHeaders(),
    cache: 'no-store',
  });

  if (!res.ok) throw new Error('Error al cargar costos por categoría');
  return res.json();
}

// Replicar costos recurrentes
export async function replicarCostosRecurrentes(
  mes_destino: number,
  anio_destino: number
): Promise<{
  mensaje: string;
  periodo_destino: { mes: number; mes_nombre: string; anio: number };
  resumen: { creados: number; omitidos: number; errores: number };
  errores: string[] | null;
}> {
  const res = await fetch(`${API_URL}/costos-fijos/replicar-recurrentes/`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ mes_destino, anio_destino }),
  });

  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || 'Error al replicar costos');
  }

  return res.json();
}