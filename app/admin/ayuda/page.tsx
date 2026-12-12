'use client';
import { useState } from 'react';
import { usePermisosContext } from '@/contexts/PermisosContext';
import { buscarDocumentosAyuda, documentosDisponibles } from '@/components/ayuda/catalogo';
import ModalInstrucciones from '@/components/ayuda/ModalInstrucciones';

export default function CentroAyuda() {
  const acceso = usePermisosContext();
  const [consulta, setConsulta] = useState('');
  const [seleccion, setSeleccion] = useState<string | null>(null);
  if (acceso.loading) return <p>Cargando instrucciones...</p>;
  if (acceso.error || !acceso.permisos) return <p role="alert">No fue posible verificar los permisos.</p>;
  const disponibles = documentosDisponibles(acceso);
  const resultados = buscarDocumentosAyuda(consulta, acceso);
  const documento = disponibles.find(d => d.id === seleccion);
  return <section className="mx-auto max-w-4xl space-y-5 text-gray-900">
    <header><h1 className="text-2xl font-bold">Centro de ayuda</h1><p className="text-sm text-gray-600">Consulta las instrucciones de tus módulos.</p></header>
    <div className="rounded-xl border bg-white p-4 space-y-3">
      <label htmlFor="buscar-ayuda" className="block font-medium">Buscar instrucciones</label>
      <input id="buscar-ayuda" type="search" value={consulta} onChange={e => setConsulta(e.target.value)} placeholder="Buscar por título o contenido" className="w-full rounded-md border px-3 py-2" />
      <p role="status" className="text-sm text-gray-600">{resultados.length} documentos encontrados</p>
      {resultados.length === 0 && <p className="py-4 text-gray-600">{disponibles.length === 0 ? 'Aún no hay instrucciones aprobadas disponibles para tu usuario.' : 'No se encontraron coincidencias.'}</p>}
      {resultados.map(d => <button key={d.id} type="button" onClick={() => setSeleccion(d.id)} className="block w-full rounded-lg border p-4 text-left font-medium hover:bg-gray-50">{d.titulo}</button>)}
    </div>
    {documento && <ModalInstrucciones titulo={documento.titulo} contenido={documento.contenido} onClose={() => setSeleccion(null)} />}
  </section>;
}