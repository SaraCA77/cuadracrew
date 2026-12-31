import test from "node:test";
import assert from "node:assert/strict";
import {directoryPageSize,groupDirectoryPage} from "../src/groupDirectoryPage.ts";
const groups=Array.from({length:23},(_,i)=>({id:String(i),name:"Group "+i}));
const pinned=["0","2","3"];
test("23 groups show three pinned and a single desktop row of ordinary groups",()=>{
 const a=groupDirectoryPage(groups,pinned,"",1,3);
 assert.equal(a.fixed.length,3);assert.equal(a.visible.length,3);assert.equal(a.recent.length,20);
 const b=groupDirectoryPage(groups,pinned,"",7,3);
 assert.equal(b.visible.length,2);assert.equal(b.first,19);assert.equal(b.last,20);
 assert.deepEqual(b.fixed,a.fixed);assert.equal(b.pages,7);
});
test("compact widths show two unpinned groups; all groups reachable",()=>{
 assert.equal(directoryPageSize(390),2);assert.equal(directoryPageSize(1024),2);assert.equal(directoryPageSize(1440),3);
 const visible=Array.from({length:10},(_,i)=>groupDirectoryPage(groups,pinned,"",i+1,2).visible).flat();
 assert.equal(visible.length,20);assert.equal(new Set(visible.map(g=>g.id)).size,20);
});
test("search and removal clamp the page without hiding any matches",()=>{
 const a=groupDirectoryPage(groups,pinned,"Group 22",8,2);assert.equal(a.current,1);assert.equal(a.visible[0].id,"22");
 const b=groupDirectoryPage([],pinned,"",7,3);assert.equal(b.current,1);assert.equal(b.first,0);assert.equal(b.last,0);
});
