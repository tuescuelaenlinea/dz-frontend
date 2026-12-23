import { Fragment } from 'react';
function inline(s:string) { return s.split(/(\*\*[^*]+\*\*)/g).map((p,i)=>p.startsWith('**')&&p.endsWith('**')?<strong key={i}>{p.slice(2,-2)}</strong>:<Fragment key={i}>{p}</Fragment>); }
function BloquesMarkdown({contenido}:{contenido:string}) {
 const lines=contenido.replace(/\r/g,'').split('\n'); const blocks=[];
 for(let i=0;i<lines.length;i++){
 const s=lines[i].trim(); if(!s)continue;
 const h=s.match(/^#{1,6}\s+(.+)$/); if(h){blocks.push(<h3 key={i} className="mt-4 text-lg font-semibold">{inline(h[1])}</h3>);continue;}
 const l=s.match(/^([-*]|\d+\.)\s+(.+)$/);
 if(l){const start=i, ordered=/^\d/.test(l[1]), items=[]; while(i<lines.length){const m=lines[i].trim().match(/^([-*]|\d+\.)\s+(.+)$/);if(!m||/^\d/.test(m[1])!==ordered)break;items.push(<li key={i}>{inline(m[2])}</li>);i++;}i--;const Tag=ordered?'ol':'ul';blocks.push(<Tag key={start} className={ordered?'list-decimal pl-6':'list-disc pl-6'}>{items}</Tag>);continue;}
 if(s.startsWith('|') && /^\s*\|?[\s:|-]+\|?\s*$/.test(lines[i+1]||'') && (lines[i+1]||'').includes('-')){const start=i,cells=(v:string)=>v.trim().replace(/^\||\|$/g,'').split('|').map(x=>x.trim()),headers=cells(s),rows=[];i+=2;while(i<lines.length&&lines[i].trim().startsWith('|')){rows.push(<tr key={i}>{cells(lines[i]).map((c,j)=><td key={j} className="border p-2">{inline(c)}</td>)}</tr>);i++;}i--;blocks.push(<div key={start} className="overflow-x-auto"><table className="w-full border-collapse text-sm"><thead><tr>{headers.map((c,j)=><th key={j} className="border p-2 text-left">{inline(c)}</th>)}</tr></thead><tbody>{rows}</tbody></table></div>);continue;}
 blocks.push(<p key={i}>{inline(s)}</p>);
 } return <div className="space-y-3 break-words text-base leading-relaxed text-slate-700">{blocks}</div>;
}

export default function ContenidoMarkdown({contenido,seccion}:{contenido:string;seccion?:string}) {
 const marker = /^## Instrucciones detalladas\s*$/m;
 const match = marker.exec(contenido);
 if (!match) return <BloquesMarkdown contenido={contenido}/>;
 const resumen = contenido.slice(0, match.index);
 const detalle = contenido.slice(match.index + match[0].length).trim();
 const procedimientos = detalle.split(/(?=^###\s+)/m).filter(s=>s.trim());
 return <div className="space-y-4">
   <BloquesMarkdown contenido={resumen}/>
   <h3 className="mt-4 text-lg font-semibold">Instrucciones detalladas</h3>
   {procedimientos.map((p,i)=>{
     const m=p.match(/^###\s+([^\n]+)\n?/);
     if(!m)return <BloquesMarkdown key={i} contenido={p}/>;
     return <details key={i} open={seccion ? m[1].startsWith(seccion) : i===0} className="rounded-xl border border-slate-200 bg-slate-50 p-4 open:border-violet-300 open:bg-white">
       <summary className="cursor-pointer font-semibold text-slate-800 hover:text-violet-700">{m[1]}</summary>
       <div className="mt-3"><BloquesMarkdown contenido={p.slice(m[0].length)}/></div>
     </details>;
   })}
 </div>;
}
