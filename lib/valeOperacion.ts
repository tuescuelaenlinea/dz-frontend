export type ValeOperacion = { id: string; firma: string; incierta: boolean };

function claveOperacion(url: string, headers: Record<string,string>) {
  const token = headers.Authorization?.replace(/^Bearer /i, '');
  if (!token) throw new Error('Inicia sesión antes de registrar un vale.');
  const parte = token.split('.')[1];
  if (!parte) throw new Error('No se pudo identificar la sesión.');
  const datos = JSON.parse(atob(parte.replace(/-/g, '+').replace(/_/g, '/')));
  const usuario = datos.user_id ?? datos.sub;
  if (usuario == null) throw new Error('No se pudo identificar el usuario.');
  return 'dz:vale:pendiente:' + url + ':' + usuario;
}

export function prepararVale(ref: { current: ValeOperacion | null }, payload: object) {
  const firma = JSON.stringify(payload);
  if (ref.current && ref.current.firma !== firma) {
    throw new Error('Hay un vale pendiente de confirmar. Reintenta con los datos originales antes de crear otro.');
  }
  if (!ref.current) ref.current = { id: crypto.randomUUID(), firma, incierta: false };
  return { ...payload, id_operacion: ref.current.id };
}

export async function enviarVale(ref: { current: ValeOperacion | null }, url: string, headers: Record<string,string>, payload: object) {
  const clave = claveOperacion(url, headers);
  const guardada = sessionStorage.getItem(clave);
  ref.current = guardada ? JSON.parse(guardada) as ValeOperacion : null;
  const body = prepararVale(ref, payload);
  const anterior = ref.current!.incierta;
  ref.current!.incierta = true;
  sessionStorage.setItem(clave, JSON.stringify(ref.current));
  const res = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body) });
  if (!res.ok) {
    if (!anterior && [400,401,403,404,422].includes(res.status)) {
      sessionStorage.removeItem(clave);
      ref.current = null;
    }
    const error = await res.json().catch(() => ({}));
    throw new Error(Object.entries(error || {}).map(([campo, valor]) => campo + ': ' + (typeof valor === 'string' ? valor : JSON.stringify(valor))).join(' | ') || 'No se pudo confirmar el vale. Reintenta con los mismos datos.');
  }
  const vale = await res.json();
  if (!vale?.id || vale.id_operacion !== body.id_operacion) throw new Error('Respuesta no confirmada. Reintenta con los mismos datos.');
  sessionStorage.removeItem(clave);
  ref.current = null;
  return { vale, nuevo: res.status === 201 };
}

export function recuperarValePendiente(url: string, headers: Record<string,string>, nomina: boolean) {
  const guardada = sessionStorage.getItem(claveOperacion(url, headers));
  if (!guardada) return null;
  const operacion = JSON.parse(guardada) as ValeOperacion;
  const datos = JSON.parse(operacion.firma);
  if (Boolean(datos.es_nomina) !== nomina) {
    alert('Existe un vale pendiente de otro tipo. Abre el formulario de ' + (datos.es_nomina ? 'nomina' : 'vale normal') + ' para recuperarlo.');
    return null;
  }
  return { operacion, formulario: { profesional: String(datos.profesional), monto: String(datos.monto), session_caja: String(datos.session_caja), metodo_pago: String(datos.metodo_pago), notas: datos.notas || '', notificar_whatsapp: Boolean(datos.notificacion_whatsapp_enviada) } };
}
