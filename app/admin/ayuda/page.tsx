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
  return <section className="mx-auto max-w-7xl space-y-6 px-3 py-4 sm:px-6 text-gray-900">
    <header><h1 className="text-2xl font-bold">Centro de ayuda</h1><p className="text-sm text-gray-600">Consulta las instrucciones de tus módulos.</p></header>
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
      <label htmlFor="buscar-ayuda" className="block font-medium">Buscar instrucciones</label>
      <input id="buscar-ayuda" type="search" value={consulta} onChange={e => setConsulta(e.target.value)} placeholder="Buscar por título o contenido" className="w-full rounded-lg border border-slate-300 px-4 py-3 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-200" />
      <p role="status" className="text-sm text-gray-600">{resultados.length} documentos encontrados</p>
      {resultados.length === 0 && <p className="py-4 text-gray-600">{disponibles.length === 0 ? 'Aún no hay instrucciones aprobadas disponibles para tu usuario.' : 'No se encontraron coincidencias.'}</p>}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">{resultados.map(d => <button key={d.id} type="button" onClick={() => setSeleccion(d.id)} className="flex min-h-24 items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 text-left transition hover:border-violet-400 hover:bg-violet-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-500"><span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-violet-100 text-xl text-violet-700">?</span><span className="flex-1"><span className="block font-semibold">{d.titulo}</span><span className="block text-sm text-slate-500">Consultar instrucciones</span></span><span aria-hidden="true" className="text-violet-600">›</span></button>)}</div>
    </div>
    {documento && <ModalInstrucciones titulo={documento.titulo} contenido={documento.contenido} onClose={() => setSeleccion(null)} />}
  </section>;
}
