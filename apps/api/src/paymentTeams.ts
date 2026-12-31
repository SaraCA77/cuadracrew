type Member={id:string;paymentTeam?:{leadId:string;name:string}};
export function validPaymentTeams(members:Member[]){
 const teams=new Map<string,Member[]>();
 for(const m of members)if(m.paymentTeam){const t=teams.get(m.paymentTeam.leadId)||[];t.push(m);teams.set(m.paymentTeam.leadId,t)}
 return [...teams].every(([lead,ms])=>ms.length>=2&&ms.some(m=>m.id===lead)&&ms.every(m=>m.paymentTeam!.name===ms[0].paymentTeam!.name));
}
export function teamSignature(members:Member[]){return JSON.stringify(members.filter(m=>m.paymentTeam).map(m=>[m.id,m.paymentTeam!.leadId,m.paymentTeam!.name]).sort((a,b)=>a[0].localeCompare(b[0])))}
export function aggregatePaymentBalances(members:Member[],individual:Map<string,number>){
 const result=new Map<string,number>();for(const m of members){const id=m.paymentTeam?.leadId||m.id;result.set(id,(result.get(id)||0)+(individual.get(m.id)||0))}return result
}
export function validTeamSettlement(members:Member[],s:{from:string;to:string}){
 const a=members.find(m=>m.id===s.from),b=members.find(m=>m.id===s.to);
 return !!a&&!!b&&a.id!==b.id&&(!a.paymentTeam||a.paymentTeam.leadId===a.id)&&(!b.paymentTeam||b.paymentTeam.leadId===b.id)&&!!(a.paymentTeam||b.paymentTeam)
}
