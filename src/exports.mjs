import {audit} from './rewrite.mjs';
export const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;");
export const projectJSON=r=>JSON.stringify(r.project,null,2)+'\n';
export const receiptJSON=r=>JSON.stringify({schema:'cratepath-receipt/1',scope:'Lexical relationships only. No filesystem, media or player verification.',...r},null,2)+'\n';
function csvCell(v){let s=String(v??'');if(/^[=+@-]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"';}
export function changesCSV(r){return [['line','status','source','output','duplicate_of_line','error'],...r.rows.filter(x=>x.kind==='entry').map(x=>[x.line,x.status,x.raw,x.output,x.duplicateOf,x.error])].map(a=>a.map(csvCell).join(',')).join('\r\n')+'\r\n';}
export function playlistText(r){audit(r);return r.output;}
export function mapSVG(r){const rows=r.rows.filter(x=>x.kind==='entry').slice(0,12);return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 '+(90+rows.length*70)+'" role="img" aria-label="Playlist path rewrite receipt"><rect width="100%" height="100%" fill="#112b38"/><text x="28" y="35" fill="#ddf7ef" font-family="sans-serif" font-size="22">Cratepath / first '+rows.length+' of '+r.entries+' entries</text>'+rows.map((x,i)=>'<text x="28" y="'+(80+i*70)+'" fill="#c7d8df" font-family="monospace" font-size="14">'+escape(x.line+': '+x.raw.slice(0,80))+'</text><text x="28" y="'+(103+i*70)+'" fill="#80e6bf" font-family="monospace" font-size="14">'+escape(x.output??'BLOCKED: '+x.error)+'</text>').join('')+'</svg>';}
