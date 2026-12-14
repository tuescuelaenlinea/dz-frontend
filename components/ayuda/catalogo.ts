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

const aprobados: Record<string, string> = {"referidos":"# Plan de Referidos en caja\n\n## Descripción\nEl Plan de Referidos incentiva a los clientes que recomiendan el salón a otras personas. Las comisiones obtenidas pueden utilizarse como descuentos en sus propios servicios.\n\n## Requisitos\n- Tener registrados al cliente referente y al cliente referido.\n- Tener acceso a las funciones correspondientes.\n- Para aplicar una comisión, disponer de un recibo con servicios guardados.\n\n## Funcionamiento general\n1. Registrar la recomendación.\n2. Generar la comisión.\n3. Consultar las comisiones pendientes del referente.\n4. Aplicar una comisión a un servicio.\n5. Revisar el descuento y el total del recibo.\n\n## Instrucciones detalladas\n\n### Registrar una recomendación\n1. Selecciona al cliente que recibe el servicio.\n2. Pulsa **Referidos**, junto al campo Descuento.\n3. Selecciona **Referido por...**.\n4. Busca al cliente referente.\n5. Configura el porcentaje entre 1% y 30% (inicialmente 10%).\n6. Revisa los datos y pulsa **Crear Comisión**.\n\n### Utilizar una comisión pendiente\n1. Selecciona al cliente referente en el recibo.\n2. Abre Referidos y elige **Comisión de referente**.\n3. Selecciona una comisión pendiente y un servicio disponible.\n4. Confirma la aplicación y revisa el descuento y el total.\n\nSi el guardado automático falla, guarda el borrador manualmente antes de continuar. Las comisiones se aplican a servicios guardados, no a productos. Cada servicio admite una comisión de referido.\n\n### Retirar una comisión aplicada\nUtiliza la opción de liberar la comisión y confirma. El descuento se elimina y la comisión vuelve a estar disponible. Revisa el total actualizado.","aliados":"# Plan de Aliados\n\n## Descripción\nPermite establecer acuerdos comerciales con empresas para ofrecer descuentos especiales a sus empleados en los servicios del salón. Administra empresas, convenios, empleados afiliados y beneficios en caja.\n\n## Requisitos\n- Registrar la empresa aliada.\n- Crear un convenio de descuento con porcentaje y vigencia.\n- Mantener activos la empresa y el convenio.\n- Vincular al empleado mediante el código de acceso del convenio.\n- Identificar al empleado como cliente al elaborar el recibo.\n\n## Funcionamiento general\n1. Registrar la empresa aliada.\n2. Crear el convenio.\n3. Compartir el código de acceso.\n4. Afiliar al empleado.\n5. Verificar la afiliación.\n6. Aplicar el descuento desde Caja.\n\n## Instrucciones detalladas\n\n### Registrar una empresa aliada\n1. Ingresa al panel administrativo y selecciona **Aliados**.\n2. Abre **Empresas Aliadas** y pulsa **+ Nueva Empresa**.\n3. Registra nombre y NIT.\n4. Completa los datos de contacto y notas si corresponde.\n5. Marca la empresa como activa y pulsa **Guardar**.\n\n### Crear un convenio\n1. En Empresas Aliadas, localiza la empresa registrada.\n2. Pulsa **+ Nuevo Convenio**.\n3. Define el porcentaje de descuento y la fecha de inicio.\n4. Indica la fecha de finalización si corresponde.\n5. Marca Convenio activo y pulsa **Crear Convenio**.\n6. Consulta el código de acceso del convenio.\n\n### Vincular un empleado al convenio\n1. Consulta el código de acceso del convenio.\n2. Entrega el código al empleado.\n3. El empleado utiliza el código de convenio durante su registro en DZSalon.\n4. Comprueba la afiliación en la pestaña **Empleados**.\n\n### Consultar empleados afiliados\n1. Ingresa a Aliados y selecciona **Empleados**.\n2. Filtra por empresa.\n3. Consulta los empleados afiliados y su estado.\n\n### Revocar o reactivar una afiliación\n1. Localiza al empleado en Empleados.\n2. Utiliza **Revocar** para retirar el beneficio.\n3. Utiliza **Reactivar** cuando corresponda restablecerlo.\n\n### Aplicar el descuento desde Caja\n1. Crea o abre un recibo de venta.\n2. Identifica al cliente afiliado.\n3. Agrega los servicios correspondientes.\n4. Verifica el descuento automático del convenio.\n5. Revisa el total antes de publicar.\n\nEl sistema verifica el convenio mediante correo, teléfono o cita asociada. El descuento mostrado en caja se calcula sobre servicios, no productos. Si no aparece el descuento esperado, revisa los datos del cliente y solicita verificar el convenio antes de introducir un descuento manual.\n\n### Editar empresas y convenios\n1. Localiza la empresa o convenio.\n2. Abre su opción de edición.\n3. Actualiza los datos necesarios y guarda los cambios.\n"};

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