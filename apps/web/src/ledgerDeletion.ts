import type {Group} from "./ledger.ts";
export type LedgerKind="expenses"|"settlements";
export function selectedIds(ids:readonly string[],selection:readonly string[]){const selected=new Set(selection);return ids.filter(id=>selected.has(id))}
export function toggleIds(current:readonly string[],target:readonly string[],checked:boolean){const next=new Set(current);for(const id of target){if(checked)next.add(id);else next.delete(id)}return [...next]}
export function deleteLedgerEntries(g:Group,kind:LedgerKind,ids:readonly string[]):Group{
 if(g.closedAt)throw Error("Group is closed");
 const selected=new Set(ids);
 if(kind==="expenses")return {...g,expenses:g.expenses.filter(e=>!selected.has(e.id))};
 return {...g,settlements:g.settlements.filter(e=>!selected.has(e.id))};
}
