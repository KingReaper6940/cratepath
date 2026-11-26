export function text(s,label,max){if(typeof s!=='string'||s.length>max||!s.isWellFormed()||/[\x00-\x1f\x7f]/.test(s))throw Error(label+' has unsupported text or length.');return s;}
export const slash=s=>s.replaceAll('\\','/');
export const same=(a,b,mode)=>mode==='windows'?a.toLowerCase()===b.toLowerCase():a===b;
export function normalize(parts,base=[]){const out=[...base];for(const p of parts){if(!p||p==='.')continue;if(p==='..'){if(!out.length)throw Error('Path escapes the library root.');out.pop();}else out.push(p);}return out;}
export function rootPath(s,mode){text(s,'Library root',1000);if(!s||s!==s.trim())throw Error('Enter an absolute library root without surrounding spaces.');s=slash(s);if(s.startsWith('//'))throw Error('UNC and network roots are not supported.');
 if(mode==='windows'){if(!/^[A-Za-z]:\//.test(s))throw Error('Windows root needs a drive, e.g. D:/Music.');const rest=s.slice(3);if(rest.includes(':'))throw Error('Unsupported root colon.');if(rest.split('/').includes('..'))throw Error('Root must not contain parent traversal.');return {volume:s.slice(0,2),parts:normalize(rest.split('/'))};}
 if(mode!=='posix'||!s.startsWith('/')||s.includes(':'))throw Error('POSIX root needs an absolute /folder path without colons.');if(s.split('/').includes('..'))throw Error('Root must not contain parent traversal.');return {volume:'/',parts:normalize(s.split('/'))};
}
export function folder(s){text(s,'Playlist folder',1000);s=slash(s);if(s!==s.trim()||s.startsWith('/')||s.includes(':')||s.split('/').includes('..'))throw Error('Playlist folders must be relative to the library, with no parent traversal. Use . for the root.');return normalize(s.split('/'));}
export function relative(base,target,mode){let i=0;while(i<base.length&&i<target.length&&same(base[i],target[i],mode))i++;return [...Array(base.length-i).fill('..'),...target.slice(i)].join('/')||'.';}
export function resolveEntry(entry,config){
 text(entry,'Entry',2000);if(!entry||entry!==entry.trim())throw Error('Empty paths or surrounding whitespace are unsupported.');const s=slash(entry),root=rootPath(config.root,config.mode),source=folder(config.sourceFolder);
 if(s.startsWith('//')||/^[A-Za-z][A-Za-z0-9+.-]*:/.test(s)&&! /^[A-Za-z]:\//.test(s))throw Error('URLs, file URIs and drive-relative paths are unsupported.');
 if(s.includes(':')&&!/^[A-Za-z]:\//.test(s))throw Error('Unsupported colon in local path.');
 let parts;
 if(/^[A-Za-z]:\//.test(s)||s.startsWith('/')){
  if(config.mode==='windows'&&!/^[A-Za-z]:\//.test(s))throw Error('Windows rooted paths need an explicit drive.');
  if(config.mode==='posix'&&!s.startsWith('/'))throw Error('Windows drive path in POSIX mode.');
  const volume=config.mode==='windows'?s.slice(0,2):'/',raw=config.mode==='windows'?s.slice(3):s.slice(1);
  if(!same(volume,root.volume,config.mode)||raw.includes(':'))throw Error('Entry is outside the configured library.');
  const absolute=normalize(raw.split('/'));if(absolute.length<=root.parts.length||root.parts.some((p,i)=>!same(p,absolute[i],config.mode)))throw Error('Entry is outside the configured library.');
  parts=absolute.slice(root.parts.length);
 }else parts=normalize(s.split('/'),source);
 if(!parts.length||s.endsWith('/')||['.','..'].includes(s.split('/').at(-1)))throw Error('Entry must identify a file path, not a directory.');
 return parts;
}
