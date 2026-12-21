'use client';
import {useState} from 'react';
import {usePermisosContext} from '@/contexts/PermisosContext';
import {obtenerDocumentoAyuda} from './catalogo';
import ModalInstrucciones from './ModalInstrucciones';

export default function BotonInstrucciones({documentoId,seccion}:{documentoId:string;seccion?:string}){
 const acceso=usePermisosContext();
 const [abierto,setAbierto]=useState(false);
 const documento=acceso.loading||acceso.error||!acceso.permisos?undefined:obtenerDocumentoAyuda(documentoId,acceso);
 if(!documento)return null;
 return <><button type="button" onClick={()=>setAbierto(true)} className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-slate-500 bg-slate-700 px-4 py-3 text-sm font-semibold text-slate-100 transition-colors hover:bg-slate-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400"><span aria-hidden="true" className="flex h-5 w-5 items-center justify-center rounded-full border border-blue-300 text-blue-300">?</span>{documento.titulo}</button>{abierto&&<ModalInstrucciones titulo={documento.titulo} contenido={documento.contenido} seccion={seccion} onClose={()=>setAbierto(false)}/>}</>;
}