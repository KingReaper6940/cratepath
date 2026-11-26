export function parsePlaylist(source){
 const hadBOM=source.startsWith('\uFEFF'),s=hadBOM?source.slice(1):source;
 if(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(s))throw Error('Playlist has unsupported control characters.');
 const lines=s.replaceAll('\r\n','\n').replaceAll('\r','\n').split('\n');if(lines.length>10000)throw Error('Playlist exceeds 10,000 lines.');
 const rows=lines.map((raw,i)=>{if(!raw)return {line:i+1,kind:'blank',raw};if(raw.startsWith('#')){
 if(/^#EXT-X-/i.test(raw))throw Error('HLS playlists are not supported (line '+(i+1)+').');
 if(/^#EXTENC:/i.test(raw)&&!/^#EXTENC:UTF-8$/i.test(raw))throw Error('Only UTF-8 encoding declarations are supported.');
 if(/^#EXT/i.test(raw)&&!/^#(?:EXTM3U$|EXTINF:|EXTENC:UTF-8$)/i.test(raw))throw Error('Unsupported extended directive at line '+(i+1)+'.');
 return {line:i+1,kind:'comment',raw};}return {line:i+1,kind:'entry',raw};});
 if(!rows.some(r=>r.kind==='entry'))throw Error('No local file entries found.');return {hadBOM,rows};
}
