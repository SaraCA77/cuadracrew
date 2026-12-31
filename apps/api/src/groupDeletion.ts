// Count persisted group data, not the initial participant list that every group has.
type RecordShape={expenses?:unknown;settlements?:unknown;plan?:unknown;trip?:unknown};
const object=(v:unknown):Record<string,unknown>=>v&&typeof v==="object"&&!Array.isArray(v)?v as Record<string,unknown>:{};
const array=(v:unknown):unknown[]=>Array.isArray(v)?v:[];
export function deletionSummary(g:RecordShape){
 const plan=object(g.plan),trip=object(g.trip),obligations=array(plan.obligations);
 const expenses=array(g.expenses).length,settlements=array(g.settlements).length,proposals=array(plan.proposals).length,tasks=array(plan.tasks).length,plans=obligations.length,payments=obligations.reduce<number>((n,o)=>n+array(object(o).payments).length,0);
 const details=Boolean(plan.budget||plan.paymentDue||trip.destination||trip.startDate||trip.endDate||trip.accommodation||trip.accommodationUrl||trip.privateAccommodation||trip.notes||trip.guests||(trip.provider&&trip.provider!=="None"));
 return {expenses,settlements,proposals,tasks,plans,payments,details,hasRecords:Boolean(expenses||settlements||proposals||tasks||plans||details)};
}
export function confirmedGroupDeletion(g:RecordShape&{name:string},acknowledge:boolean,confirmRecords:boolean,confirmation:string){
 return acknowledge&&(!deletionSummary(g).hasRecords||(confirmRecords&&confirmation===g.name));
}
