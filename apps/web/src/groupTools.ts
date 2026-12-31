import type {Group,Trip} from "./ledger.ts";
import {proposalLink} from "./proposalImport.ts";
export type Preferences={pinned:string[];memberByGroup:Record<string,string>};
export const emptyPrefs=():Preferences=>({pinned:[],memberByGroup:{}});
export function sortGroups(groups:Group[],pinned:string[]){return [...groups].sort((a,b)=>Number(pinned.includes(b.id))-Number(pinned.includes(a.id))||(b.createdAt||"").localeCompare(a.createdAt||""))}
export function lodgingLink(input:string){try{const u=new URL(input.trim());if(u.protocol!=="https:"||u.username||u.password||u.port)return;const p=proposalLink(input.trim());if(!(/^(www\.)?airbnb\.com(\.co)?$/.test(u.hostname)&&p.listingId)&&!(/^(www\.)?booking\.com$/.test(u.hostname)&&/^\/hotel\/[a-z]{2}\/[^/]+\.html$/i.test(u.pathname)))return;return p}catch{return}}
export function tripLodging(trip?:Trip){return lodgingLink(trip?.accommodationUrl||trip?.accommodation||"")}
export function monthlyReport(groups:Group[],prefs:Preferences,month:string){
 const result:Record<string,{spend:number;advanced:number;received:number;sent:number;receivable:number;owed:number;paid:number}>={};
 for(const g of groups){const m=prefs.memberByGroup[g.id];if(!g.members.some(x=>x.id===m))continue;const r=result[g.currency]??={spend:0,advanced:0,received:0,sent:0,receivable:0,owed:0,paid:0};let net=0;
 for(const e of g.expenses){const share=e.shares.find(x=>x.memberId===m)?.minor||0,paid=e.payerId===m?e.minor:0;if(e.date.slice(0,7)<=month)net+=paid-share;if(e.date.slice(0,7)===month){r.spend+=share;r.paid+=paid;r.advanced+=Math.max(0,paid-share)}}
 for(const s of g.settlements){const received=s.to===m?s.minor:0,sent=s.from===m?s.minor:0;if(s.date.slice(0,7)<=month)net+=sent-received;if(s.date.slice(0,7)===month){r.received+=received;r.sent+=sent}}
 r.receivable+=Math.max(0,net);r.owed+=Math.max(0,-net);
 }return result
}

export function groupLodging(g:Group){const direct=tripLodging(g.trip);if(direct)return direct;const selected=g.plan?.proposals.filter(x=>x.kind==="Stay"&&x.selected)||[];return selected.length===1?lodgingLink(selected[0].url):undefined}
