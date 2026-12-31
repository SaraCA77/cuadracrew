import type {Group} from "./ledger";
export function directoryPageSize(width:number){return width>=1351?3:2}
export function groupDirectoryPage(groups:Group[],pinned:string[],query:string,page:number,size:number){
 const normalized=query.trim().toLocaleLowerCase();
 const matched=groups.filter(g=>g.name.toLocaleLowerCase().includes(normalized));
 const fixed=matched.filter(g=>pinned.includes(g.id));
 const recent=matched.filter(g=>!pinned.includes(g.id));
 const pages=Math.max(1,Math.ceil(recent.length/size));
 const current=Math.min(Math.max(1,page),pages);
 const start=(current-1)*size;
 return {matched,fixed,recent,pages,current,visible:recent.slice(start,start+size),first:recent.length?start+1:0,last:Math.min(start+size,recent.length)}
}
