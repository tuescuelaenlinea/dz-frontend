'use client';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { useState, useRef, useEffect, Fragment } from 'react';
import { getFechaColombia, getInicioMesColombia, formatFechaColombia } from '@/lib/dateUtils';

type Totales = { ingresos: string; egresos: string; cantidad?: number };
type Movimiento = { id: string; fecha: string; codigo_recibo: string | null; persona: string | null; concepto: string; direccion: string | null; medio: string; monto: string; fuente: string; session_id: number | null; responsable_id: number | null; observaciones: string[]; detalle_documental: {id:number; descripcion:string; subtotal:string}[] };
type Informe = { desde:string; hasta:string; cantidad:number; cantidad_observaciones:number; resumen:Totales & {neto:string; importe_por_revisar:string; por_medio:Record<string,Totales>}; por_concepto:Record<string,Totales>; movimientos:Movimiento[]; observaciones:Movimiento[] };
const conceptos: Record<string,string> = {cobro_venta:'Cobros de ventas',anticipo_cliente:'Anticipos de clientes',otro_ingreso:'Otros ingresos',liquidacion:'Liquidaciones',vale_anticipo:'Vales y anticipos',costo_fijo:'Costos fijos',nomina:'Nomina',devolucion:'Devoluciones',gasto_operativo:'Gastos operativos',otros_egresos:'Otros egresos',sin_clasificar:'Sin clasificar'};
const moneda = (v:string) => new Intl.NumberFormat('es-CO',{style:'currency',currency:'COP',minimumFractionDigits:2,maximumFractionDigits:2}).format(Number(v));

const medios: Record<string,string> = {efectivo:'Efectivo',bold:'Bold',transferencia:'Transferencia',nequi:'Nequi',daviplata:'Daviplata',tarjeta:'Tarjeta',por_revisar:'Por revisar'};
const fechaTexto = (m:Movimiento) => formatFechaColombia(m.fecha,{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'});
const neto = (v:Totales) => (Math.round(Number(v.ingresos)*100)-Math.round(Number(v.egresos)*100))/100;
const valor = (m:Movimiento) => m.direccion==='egreso' ? -Math.abs(Number(m.monto)) : Number(m.monto);
const decimal = (v:string|number) => Number(v).toFixed(2).replace('.',',');
const csvTexto = (v:unknown) => { const s=String(v??''); return '"'+(/^[\s]*[=+@-]|^[\t\r\n]/.test(s)?"'"+s:s).replace(/"/g,'""')+'"'; };
const campo = 'w-full rounded-lg border border-gray-300 bg-white p-2 text-gray-900';
function TablaMovimientos({movimientos,detalle,setDetalle,observaciones=false}:{movimientos:Movimiento[];detalle:string;setDetalle:(v:string)=>void;observaciones?:boolean}) {
 return <table className="w-full text-sm"><thead className="bg-gray-100"><tr>{['Fecha y hora','Recibo','Concepto / Persona','Medio','Valor'].map(h=><th key={h} className="p-2 text-left">{h}</th>)}</tr></thead><tbody>{movimientos.map(m=><Fragment key={m.id}><tr tabIndex={0} aria-expanded={detalle===m.id} onClick={()=>setDetalle(detalle===m.id?'':m.id)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();setDetalle(detalle===m.id?'':m.id);}}} className="border-b border-gray-200 cursor-pointer hover:bg-teal-50"><td className="p-2 whitespace-nowrap">{detalle===m.id?'▾':'▸'} {fechaTexto(m)}</td><td className="p-2">{m.codigo_recibo||'-'}</td><td className="p-2">{conceptos[m.concepto]||m.concepto}<div className="text-gray-500">{m.persona||'-'}</div></td><td className="p-2">{medios[m.medio]||m.medio}</td><td className={`p-2 text-right whitespace-nowrap ${observaciones?'text-amber-800':m.direccion==='ingreso'?'text-green-700':'text-red-700'}`}>{moneda(String(observaciones?m.monto:valor(m)))}</td></tr>{detalle===m.id&&<tr><td colSpan={5} className="bg-gray-100 p-4"><p>Fuente: {m.fuente} | ID: {m.id} | Sesion: {m.session_id??'-'} | Responsable ID: {m.responsable_id??'-'}</p>{m.observaciones.map(o=><p key={o} className="text-amber-800">{o}</p>)}<p className="font-semibold mt-2">Detalle documental (no distribucion del pago)</p>{(m.detalle_documental||[]).map(i=><div key={i.id} className="flex justify-between gap-3"><span>{i.descripcion}</span><span>{moneda(i.subtotal)}</span></div>)}</td></tr>}</Fragment>)}</tbody></table>;
}
function DetalleGrupo({movimientos}:{movimientos:Movimiento[]}) {
 const [pagina,setPagina]=useState(0);const [detalle,setDetalle]=useState('');
 return <div className="space-y-2"><p className="font-medium">{movimientos.length} movimientos confirmados</p><div className="overflow-auto"><TablaMovimientos movimientos={movimientos.slice(pagina*25,(pagina+1)*25)} detalle={detalle} setDetalle={setDetalle}/></div><div className="flex justify-between items-center"><button disabled={!pagina} onClick={()=>{setPagina(pagina-1);setDetalle('');}} className="p-2 bg-white rounded disabled:opacity-40">Anterior</button><span>{movimientos.length?pagina*25+1:0}-{Math.min((pagina+1)*25,movimientos.length)} de {movimientos.length}</span><button disabled={(pagina+1)*25>=movimientos.length} onClick={()=>{setPagina(pagina+1);setDetalle('');}} className="p-2 bg-white rounded disabled:opacity-40">Siguiente</button></div></div>;
}
export default function InformeFinancieroModal({onClose,apiUrl,token}:{onClose:()=>void;apiUrl:string;token:string|null}) {
 const [desde,setDesde]=useState(getInicioMesColombia());
 const [hasta,setHasta]=useState(getFechaColombia());
 const [direccion,setDireccion]=useState(''); const [medio,setMedio]=useState(''); const [concepto,setConcepto]=useState('');
 const [datos,setDatos]=useState<Informe|null>(null); const [error,setError]=useState(''); const [cargando,setCargando]=useState(false);
 const [tab,setTab]=useState('movimientos'); const [pagina,setPagina]=useState(0); const [detalle,setDetalle]=useState('');
 const peticion=useRef<AbortController|null>(null);
 useEffect(()=>()=>peticion.current?.abort(),[]);
 function invalidar(){peticion.current?.abort();setCargando(false);setDatos(null);setError('');setPagina(0);setDetalle('');}
 async function consultar(){
  invalidar(); if(!token){setError('Sesion no disponible. Inicie sesion nuevamente.');return;}
  if(!desde||!hasta||desde>hasta){setError('Seleccione un rango de fechas valido.');return;}
  const control=new AbortController();peticion.current=control;setCargando(true);
  try {
   const params=new URLSearchParams({desde,hasta}); if(direccion)params.set('direccion',direccion);if(medio)params.set('medio',medio);if(concepto)params.set('concepto',concepto);
   const apiInforme = apiUrl; const res=await fetch(`${apiInforme.replace(/\/$/,'')}/caja/informe-financiero/?${params}`,{headers:{Authorization:`Bearer ${token}`},cache:'no-store',signal:control.signal});
   if(!res.ok)throw new Error(res.status===404?'Informe aun no disponible en este servidor.':res.status===401||res.status===403?'Acceso administrativo requerido.':`Error de consulta (${res.status}).`);
   const informe=await res.json() as Informe;
   if(!control.signal.aborted)setDatos(informe);
  }catch(e){if(!control.signal.aborted)setError(e instanceof Error?e.message:'Error de consulta');}finally{if(!control.signal.aborted)setCargando(false);}
 }

 function exportar(formato:'pdf'|'csv') {
  if(!datos)return;
  try {
   const nombre=`Informe-financiero-${datos.desde}-${datos.hasta}`;
   const filtros=`Tipo: ${direccion||'Todos'} | Medio: ${medios[medio]||'Todos'} | Concepto: ${conceptos[concepto]||'Todos'}`;
   const encabezados=['Fecha y hora','Recibo','Concepto','Persona','Medio','Tipo','Valor COP','Fuente','ID','Sesion','Responsable ID','Observaciones','Detalle documental (no distribucion del pago)'];
   const fila=(m:Movimiento,confirmado:boolean)=>[fechaTexto(m),m.codigo_recibo||'',conceptos[m.concepto]||m.concepto,m.persona||'',medios[m.medio]||m.medio,m.direccion||'',decimal(confirmado?valor(m):m.monto),m.fuente,m.id,String(m.session_id??''),String(m.responsable_id??''),m.observaciones.join(' | '),(m.detalle_documental||[]).map(i=>`${i.descripcion}: ${moneda(i.subtotal)}`).join(' | ')];
   const grupos=[{titulo:'Medios de pago',datos:datos.resumen.por_medio},{titulo:'Conceptos',datos:datos.por_concepto}];
   if(formato==='csv'){
    const lineas:string[]=[];
    const linea=(a:unknown[],numeros:number[]=[])=>lineas.push(a.map((v,i)=>numeros.includes(i)?String(v):csvTexto(v)).join(';'));
    linea(['DZ Salon - Informe financiero',datos.desde,datos.hasta]);linea([filtros]);
    linea(['Ingresos','Egresos','Flujo neto']);linea([decimal(datos.resumen.ingresos),decimal(datos.resumen.egresos),decimal(datos.resumen.neto)],[0,1,2]);
    grupos.forEach(g=>{linea([]);linea([g.titulo]);linea(['Categoria','Ingresos','Egresos','Neto']);Object.entries(g.datos).forEach(([k,v])=>linea([medios[k]||conceptos[k]||k,decimal(v.ingresos),decimal(v.egresos),decimal(neto(v))],[1,2,3]));});
    linea([]);linea(['Movimientos confirmados',datos.cantidad]);linea(encabezados);datos.movimientos.forEach(m=>linea(fila(m,true),[6]));
    linea([]);linea(['Observaciones excluidas de los totales',datos.cantidad_observaciones]);linea(encabezados);datos.observaciones.forEach(m=>linea(fila(m,false),[6]));
    const url=URL.createObjectURL(new Blob(['\uFEFF'+lineas.join('\r\n')],{type:'text/csv;charset=utf-8;'}));const a=document.createElement('a');a.href=url;a.download=nombre+'.csv';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
   }else{
    const doc=new jsPDF({orientation:'landscape',unit:'mm',format:'a4'});
    doc.setFontSize(16);doc.text('DZ Salon - Informe financiero',14,15);doc.setFontSize(10);doc.text(`${datos.desde} a ${datos.hasta} | ${datos.cantidad} movimientos confirmados`,14,23);doc.text(filtros,14,30);
    autoTable(doc,{startY:35,head:[['Ingresos','Egresos','Flujo neto']],body:[[moneda(datos.resumen.ingresos),moneda(datos.resumen.egresos),moneda(datos.resumen.neto)]]});
    const siguiente=()=>((doc as jsPDF & {lastAutoTable:{finalY:number}}).lastAutoTable.finalY+8);
    grupos.forEach(g=>autoTable(doc,{startY:siguiente(),head:[[g.titulo,'Ingresos','Egresos','Neto']],body:Object.entries(g.datos).map(([k,v])=>[medios[k]||conceptos[k]||k,moneda(v.ingresos),moneda(v.egresos),moneda(String(neto(v)))])}));
    const tabla=(titulo:string,ms:Movimiento[],confirmado:boolean)=>{doc.addPage();doc.setFontSize(12);doc.text(titulo,14,15);autoTable(doc,{startY:20,head:[encabezados],body:ms.map(m=>fila(m,confirmado)),styles:{fontSize:7,cellPadding:1,overflow:'linebreak'},showHead:'everyPage'});};
    tabla('Movimientos confirmados',datos.movimientos,true);if(datos.observaciones.length)tabla('Observaciones excluidas de los totales',datos.observaciones,false);
    for(let p=1;p<=doc.getNumberOfPages();p++){doc.setPage(p);doc.setFontSize(8);doc.text(`${p} / ${doc.getNumberOfPages()}`,280,204,{align:'right'});}
    doc.save(nombre+'.pdf');
   }
  }catch(e){setError(e instanceof Error?e.message:'Error al exportar');}
 }
 const filas=datos?(tab==='observaciones'?datos.observaciones:datos.movimientos):[];
 return <div className="fixed inset-0 z-[100] bg-black/70 flex items-center justify-center p-2 md:p-4"><section role="dialog" aria-modal="true" aria-label="Informe financiero" className="bg-white text-gray-900 rounded-xl w-full max-w-7xl max-h-[95vh] flex flex-col overflow-hidden shadow-xl">
 <header className="shrink-0 bg-white border-b border-gray-200 p-4 flex justify-between items-center z-10"><div><h2 className="text-xl font-bold">Informe financiero</h2><p className="text-sm text-gray-500">Movimientos de caja por fecha real de pago</p></div><button onClick={onClose} className="px-3 py-2 rounded bg-gray-100" aria-label="Cerrar">Cerrar</button></header>
 <div className="p-4 space-y-3 min-h-0 flex flex-col overflow-auto">
 <form onSubmit={e=>{e.preventDefault();void consultar();}} className="grid grid-cols-2 lg:grid-cols-6 gap-2 items-end shrink-0">
 <label>Desde<input className={campo} type="date" required value={desde} onChange={e=>{invalidar();setDesde(e.target.value);}}/></label>
 <label>Hasta<input className={campo} type="date" required value={hasta} onChange={e=>{invalidar();setHasta(e.target.value);}}/></label>
 <label>Tipo<select className={campo} value={direccion} onChange={e=>{invalidar();setDireccion(e.target.value);}}><option value="">Todos</option><option value="ingreso">Ingresos</option><option value="egreso">Egresos</option></select></label>
 <label>Medio<select className={campo} value={medio} onChange={e=>{invalidar();setMedio(e.target.value);}}><option value="">Todos</option>{['efectivo','bold','transferencia','nequi','daviplata','tarjeta','por_revisar'].map(x=><option key={x} value={x}>{medios[x]}</option>)}</select></label>
 <label>Concepto<select className={campo} value={concepto} onChange={e=>{invalidar();setConcepto(e.target.value);}}><option value="">Todos</option>{Object.entries(conceptos).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label>
 <button disabled={cargando} className="bg-teal-700 text-white rounded-lg p-2 disabled:opacity-50">{cargando?'Consultando...':'Consultar'}</button></form>
 <div className="flex gap-2 justify-end shrink-0"><button disabled={!datos||cargando} onClick={()=>exportar('pdf')} className="px-3 py-2 rounded border border-gray-300 disabled:opacity-40">Imprimir / PDF</button><button disabled={!datos||cargando} onClick={()=>exportar('csv')} className="px-3 py-2 rounded bg-green-700 text-white disabled:opacity-40">Excel (CSV)</button></div>
 {error&&<p role="alert" className="text-red-700 bg-red-50 p-3 rounded">{error}</p>}
 {!datos&&!error&&!cargando&&<p className="text-gray-500">Seleccione los filtros y pulse Consultar.</p>}
 {datos&&<><p className="text-sm text-gray-500">Periodo: {datos.desde} a {datos.hasta} | {datos.cantidad} movimientos confirmados</p>
 <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 shrink-0">{[['Ingresos',datos.resumen.ingresos,'text-green-700'],['Egresos',datos.resumen.egresos,'text-red-700'],['Flujo neto',datos.resumen.neto,'text-gray-900']].map(([n,v,color])=><div key={n} className="border border-gray-200 rounded-xl p-4 bg-gray-50"><p className="text-sm text-gray-500">{n}</p><p className={`text-xl font-bold ${color}`}>{moneda(v)}</p></div>)}</div>
 {datos.cantidad_observaciones>0&&<p className="bg-amber-50 text-amber-900 p-3 rounded">{datos.cantidad_observaciones} observaciones excluidas de los totales. No representan necesariamente dinero faltante.</p>}
 <nav className="flex flex-wrap gap-2 shrink-0">{['movimientos','medios','conceptos','observaciones'].map(t=><button key={t} onClick={()=>{setTab(t);setPagina(0);setDetalle('');}} className={`capitalize px-3 py-2 rounded-lg ${tab===t?'bg-teal-700 text-white':'bg-gray-100'}`}>{t}{t==='observaciones'?` (${datos.cantidad_observaciones})`:''}</button>)}</nav>
 {tab==='medios'||tab==='conceptos'?<div className="overflow-auto min-h-[100px]"><table className="w-full text-sm"><thead className="bg-gray-100 sticky top-0 z-[1]"><tr><th className="p-2 text-left">{tab==='medios'?'Medio':'Concepto'}</th><th className="text-right p-2">Ingresos</th><th className="text-right p-2">Egresos</th><th className="text-right p-2">Flujo neto</th></tr></thead><tbody>{Object.entries(tab==='medios'?datos.resumen.por_medio:datos.por_concepto).map(([k,v])=>{const abierto=detalle===k;const grupo=datos.movimientos.filter(m=>(tab==='medios'?m.medio:m.concepto)===k);return <Fragment key={k}><tr tabIndex={0} aria-expanded={abierto} onClick={()=>setDetalle(abierto?'':k)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();setDetalle(abierto?'':k);}}} className="border-b border-gray-200 cursor-pointer hover:bg-teal-50"><td className="p-2">{abierto?'▾':'▸'} {medios[k]||conceptos[k]||k}</td><td className="p-2 text-right text-green-700">{moneda(v.ingresos)}</td><td className="p-2 text-right text-red-700">{moneda(v.egresos)}</td><td className="p-2 text-right font-medium">{moneda(String(neto(v)))}</td></tr>{abierto&&<tr><td colSpan={4} className="bg-gray-50 p-3"><DetalleGrupo movimientos={grupo}/></td></tr>}</Fragment>;})}</tbody></table></div>:<><div className="overflow-auto min-h-[100px]"><TablaMovimientos movimientos={filas.slice(pagina*25,(pagina+1)*25)} detalle={detalle} setDetalle={setDetalle} observaciones={tab==='observaciones'}/>{!filas.length&&<p className="p-4 text-gray-500">Sin movimientos para esta consulta.</p>}</div><div className="flex justify-between items-center shrink-0"><button disabled={pagina===0} onClick={()=>{setPagina(pagina-1);setDetalle('');}} className="p-2 bg-gray-100 rounded disabled:opacity-40">Anterior</button><span>{filas.length?pagina*25+1:0}-{Math.min((pagina+1)*25,filas.length)} de {filas.length}</span><button disabled={(pagina+1)*25>=filas.length} onClick={()=>{setPagina(pagina+1);setDetalle('');}} className="p-2 bg-gray-100 rounded disabled:opacity-40">Siguiente</button></div></>}
 </>}
 </div></section></div>;
}
