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
 return <><button type="button" onClick={()=>setAbierto(true)} className="rounded-md border border-gray-300 px-3 py-2 text-sm font-medium hover:bg-gray-500/10">? {documento.titulo}</button>{abierto&&<ModalInstrucciones titulo={documento.titulo} contenido={documento.contenido} seccion={seccion} onClose={()=>setAbierto(false)}/>}</>;
}