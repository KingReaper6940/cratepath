import {validate} from './model.mjs';import {parsePlaylist} from './parse.mjs';import {folder,resolveEntry,relative,same} from './paths.mjs';
export function rewrite(input){
 const project=validate(input),parsed=parsePlaylist(project.playlist),outFolder=folder(project.outputFolder),seen=new Map(),rows=[];
 for(const row of parsed.rows){if(row.kind!=='entry'){rows.push({...row,output:row.raw,status:'preserved'});continue;}
 try{const target=resolveEntry(row.raw,project),output=relative(outFolder,target,project.mode),key=project.mode==='windows'?target.join('/').toLowerCase():target.join('/'),earlier=seen.get(key)||null;if(!earlier)seen.set(key,row.line);
 // Prevent a generated leading # from becoming a comment.
 const safe=output.startsWith('#')?'./'+output:output;
 rows.push({...row,target,output:safe,status:safe===row.raw?'unchanged':'rewritten',duplicateOf:earlier});}catch(e){rows.push({...row,output:null,status:'blocked',error:e.message});}}
 const blocked=rows.filter(r=>r.status==='blocked').length,entries=rows.filter(r=>r.kind==='entry'),eol=project.eol==='LF'?'\n':'\r\n';
 const result={project,hadBOM:parsed.hadBOM,rows,blocked,entries:entries.length,changed:rows.filter(r=>r.status==='rewritten').length,duplicates:entries.filter(r=>r.duplicateOf).length,output:blocked?null:rows.map(r=>r.output).join(eol)};
 if(!blocked)audit(result);return result;
}
export function audit(r){
 if(r.blocked||typeof r.output!=='string')throw Error('Blocked layouts cannot be exported.');
 const from=folder(r.project.sourceFolder),to=folder(r.project.outputFolder);
 const output=parsePlaylist(r.output),a=r.rows.filter(x=>x.kind==='entry'),b=output.rows.filter(x=>x.kind==='entry');if(a.length!==b.length)throw Error('Entry count changed.');
 for(let i=0;i<a.length;i++){const original=resolveEntry(a[i].raw,r.project),rewritten=resolveEntry(b[i].raw,{...r.project,sourceFolder:to.join('/')});if(original.length!==rewritten.length||original.some((x,j)=>!same(x,rewritten[j],r.project.mode)))throw Error('Rewritten entry resolves to a different lexical target.');}
 if(output.rows.length!==r.rows.length||r.rows.some((x,i)=>x.kind!=='entry'&&(x.raw!==output.rows[i].raw||x.kind!==output.rows[i].kind)))throw Error('Non-entry lines changed.');
 return true;
}
