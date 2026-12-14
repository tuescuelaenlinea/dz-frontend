export interface DocumentoAyuda {
  id: string;
  titulo: string;
  modulo: string | null;
  estado: 'pendiente' | 'aprobado';
  contenido: string;
}

const pendientes: [string, string, string | null][] = [
  ['caja', 'Caja', 'caja'],
  ['citas', 'Citas', 'citas'],
  ['agenda', 'Agenda', null],
  ['nomina', 'Nómina', null],
  ['vales-liquidaciones', 'Vales y liquidaciones', null],
  ['referidos', 'Referidos', 'referidos'],
  ['aliados', 'Aliados', 'aliados'],
  ['publicidad', 'Publicidad', 'publicidad'],
  ['cotizaciones', 'Cotizaciones', 'cotizaciones'],
  ['valoraciones', 'Valoraciones', 'valoraciones'],
  ['costos-fijos', 'Costos fijos', 'costos_fijos'],
];

const aprobados: Record<string, string> = {"referidos":"# Plan de Referidos en caja\n\n## Descripción\nEl Plan de Referidos incentiva a los clientes que recomiendan el salón a otras personas. Las comisiones obtenidas pueden utilizarse como descuentos en sus propios servicios.\n\n## Requisitos\n- Tener registrados al cliente referente y al cliente referido.\n- Tener acceso a las funciones correspondientes.\n- Para aplicar una comisión, disponer de un recibo con servicios guardados.\n\n## Funcionamiento general\n1. Registrar la recomendación.\n2. Generar la comisión.\n3. Consultar las comisiones pendientes del referente.\n4. Aplicar una comisión a un servicio.\n5. Revisar el descuento y el total del recibo.\n\n## Instrucciones detalladas\n\n### Registrar una recomendación\n1. Selecciona al cliente que recibe el servicio.\n2. Pulsa **Referidos**, junto al campo Descuento.\n3. Selecciona **Referido por...**.\n4. Busca al cliente referente.\n5. Configura el porcentaje entre 1% y 30% (inicialmente 10%).\n6. Revisa los datos y pulsa **Crear Comisión**.\n\n### Utilizar una comisión pendiente\n1. Selecciona al cliente referente en el recibo.\n2. Abre Referidos y elige **Comisión de referente**.\n3. Selecciona una comisión pendiente y un servicio disponible.\n4. Confirma la aplicación y revisa el descuento y el total.\n\nSi el guardado automático falla, guarda el borrador manualmente antes de continuar. Las comisiones se aplican a servicios guardados, no a productos. Cada servicio admite una comisión de referido.\n\n### Retirar una comisión aplicada\nUtiliza la opción de liberar la comisión y confirma. El descuento se elimina y la comisión vuelve a estar disponible. Revisa el total actualizado.","aliados":"# Plan de Aliados en caja\n\n## Descripción\nEl Plan de Aliados permite aplicar automáticamente descuentos a clientes vinculados a convenios del salón.\n\n## Requisitos\n- Contar con un convenio aplicable al cliente y su porcentaje de descuento.\n- Identificar al cliente mediante correo, teléfono o cita asociada.\n- Tener servicios en el recibo de venta y acceso a las funciones correspondientes.\n\n## Funcionamiento general\n1. Identificar al cliente en el recibo.\n2. Verificar automáticamente su convenio.\n3. Calcular el descuento sobre los servicios.\n4. Revisar el descuento y el total antes de publicar.\n\n## Instrucciones detalladas\n\n### Descuento automático\nEl sistema verifica el convenio del cliente mediante correo, teléfono o cita asociada. El descuento se calcula sobre el subtotal de servicios según el porcentaje del convenio; no incluye productos.\n\n### Antes de publicar\n- Verifica el cliente seleccionado.\n- Revisa el convenio, porcentaje y descuento calculado.\n- Comprueba el total del recibo.\n\nSi el descuento esperado no aparece, revisa los datos del cliente y solicita verificar el convenio antes de introducir un descuento manual."};

export const catalogoAyuda: readonly DocumentoAyuda[] = pendientes.map(([id, titulo, modulo]) => ({
  id, titulo, modulo, estado: aprobados[id] ? 'aprobado' : 'pendiente', contenido: aprobados[id] || '',
}));

export interface AccesoAyuda {
  esSuperadmin: boolean;
  tieneAccesoAModulo: (codigo: string) => boolean;
}

export function documentosDisponibles(acceso: AccesoAyuda): DocumentoAyuda[] {
  return catalogoAyuda.filter(d => d.estado === 'aprobado' && d.contenido.trim() &&
    (acceso.esSuperadmin || (d.modulo !== null && acceso.tieneAccesoAModulo(d.modulo))));
}

export function obtenerDocumentoAyuda(id: string, acceso: AccesoAyuda): DocumentoAyuda | undefined {
  return documentosDisponibles(acceso).find(d => d.id === id);
}

function normalizar(texto: string): string {
  return texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

export function buscarDocumentosAyuda(consulta: string, acceso: AccesoAyuda): DocumentoAyuda[] {
  const palabras = normalizar(consulta).trim().split(/\s+/).filter(Boolean);
  return documentosDisponibles(acceso).filter(d => {
    const texto = normalizar(d.titulo + ' ' + d.contenido);
    return palabras.every(p => texto.includes(p));
  });
}