import type {Group,Trip} from "./ledger.ts";
import {proposalLink} from "./proposalImport.ts";
export type Preferences={pinned:string[];memberByGroup:Record<string,string>};
export const emptyPrefs=():Preferences=>({pinned:[],memberByGroup:{}});
export function sortGroups(groups:Group[],pinned:string[]){return [...groups].sort((a,b)=>Number(pinned.includes(b.id))-Number(pinned.includes(a.id))||(b.createdAt||"").localeCompare(a.createdAt||""))}
export function lodgingLink(input:string){try{const u=new URL(input.trim());if(u.protocol!=="https:"||u.username||u.password||u.port)return;const p=proposalLink(input.trim());if(!(/^(www\.)?airbnb\.com(\.co)?$/.test(u.hostname)&&p.listingId)&&!(/^(www\.)?booking\.com$/.test(u.hostname)&&/^\/hotel\/[a-z]{2}\/[^/]+\.html$/i.test(u.pathname)))return;return p}catch{return}}
export function tripLodging(trip?:Trip){return lodgingLink(trip?.accommodationUrl||trip?.accommodation||"")}
const normalizeName=(name:string)=>name.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase().trim().replace(/\s+/g," ");
export function resolveOwnMember(g:Group,prefs:Preferences,accountName:string){
 const saved=g.members.find(m=>m.id===prefs.memberByGroup[g.id]);
 if(saved)return saved;
 const name=normalizeName(accountName);
 if(!name)return;
 const exact=g.members.filter(m=>normalizeName(m.name)===name);
 if(exact.length===1)return exact[0];
 if(exact.length>1)return;
 const first=name.split(" ")[0];
 const matches=g.members.filter(m=>normalizeName(m.name).split(" ")[0]===first);
 if(matches.length===1&&normalizeName(matches[0].name)===first)return matches[0];
}
export function reportScope(groups:Group[],prefs:Preferences,accountName:string,groupId:string,participantId:string){
 const group=groups.find(g=>g.id===groupId);
 const own=group?resolveOwnMember(group,prefs,accountName):undefined;
 const participant=group?.members.find(m=>m.id===participantId)||own;
 const scopedGroups=group?[group]:groups;
 const memberByGroup:Record<string,string>={};
 for(const g of scopedGroups){
  const member=group?participant:resolveOwnMember(g,prefs,accountName);
  if(member)memberByGroup[g.id]=member.id;
 }
 return {group,own,participant,groups:scopedGroups,prefs:{...prefs,memberByGroup},missing:scopedGroups.filter(g=>!memberByGroup[g.id])};
}
export function monthlyReport(groups:Group[],prefs:Preferences,month:string){
 const result:Record<string,{spend:number;advanced:number;received:number;sent:number;receivable:number;owed:number;paid:number}>={};
 for(const g of groups){const m=prefs.memberByGroup[g.id];if(!g.members.some(x=>x.id===m))continue;const r=result[g.currency]??={spend:0,advanced:0,received:0,sent:0,receivable:0,owed:0,paid:0};let net=0;
 for(const e of g.expenses){const share=e.shares.find(x=>x.memberId===m)?.minor||0,paid=e.payerId===m?e.minor:0;if(e.date.slice(0,7)<=month)net+=paid-share;if(e.date.slice(0,7)===month){r.spend+=share;r.paid+=paid;r.advanced+=Math.max(0,paid-share)}}
 for(const s of g.settlements){const received=s.to===m?s.minor:0,sent=s.from===m?s.minor:0;if(s.date.slice(0,7)<=month)net+=sent-received;if(s.date.slice(0,7)===month){r.received+=received;r.sent+=sent}}
 r.receivable+=Math.max(0,net);r.owed+=Math.max(0,-net);
 }return result
}

export function groupLodging(g:Group){const direct=tripLodging(g.trip);if(direct)return direct;const selected=g.plan?.proposals.filter(x=>x.kind==="Stay"&&x.selected)||[];return selected.length===1?lodgingLink(selected[0].url):undefined}

export function reportYears(groups:Group[],today:string,selectedYear:string){
 const current=Number(today.slice(0,4));
 const years=new Set(Array.from({length:6},(_,i)=>String(current-i)));
 years.add(selectedYear);
 for(const g of groups)for(const row of [...g.expenses,...g.settlements]){const year=row.date.slice(0,4);if(/^\d{4}$/.test(year))years.add(year)}
 return [...years].sort((a,b)=>Number(b)-Number(a));
}
