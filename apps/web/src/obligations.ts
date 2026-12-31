export type ScheduledPayment={id:string;period:number;date:string;amount:number;principal:number;extra:boolean;payerId:string};
export type Obligation={id:string;title:string;kind:"once"|"monthly"|"credit";firstDue:string;months:number;amount:number;openingPrincipal?:number;payments:ScheduledPayment[]};
export function dueDate(first:string,index:number){
 const [y,m,d]=first.split("-").map(Number),end=new Date(Date.UTC(y,m+index,0)).getUTCDate();
 return new Date(Date.UTC(y,m-1+index,Math.min(d,end))).toISOString().slice(0,10);
}
export function installments(o:Obligation){
 return Array.from({length:o.months},(_,index)=>{
  const paid=o.payments.filter(p=>p.period===index&&!p.extra).reduce((s,p)=>s+p.amount,0);
  return {index,due:dueDate(o.firstDue,index),paid,pending:Math.max(0,o.amount-paid)};
 });
}
export function remainingPrincipal(o:Obligation){
 return o.openingPrincipal===undefined?undefined:Math.max(0,o.openingPrincipal-o.payments.reduce((s,p)=>s+p.principal,0));
}
export function nextInstallment(o:Obligation){return installments(o).find(x=>x.pending>0)}
export function validatePayment(o:Obligation,p:ScheduledPayment){
 if(!Number.isSafeInteger(p.amount)||p.amount<=0||!Number.isSafeInteger(p.principal)||p.principal<0||p.principal>p.amount||!Number.isInteger(p.period)||p.period<0||p.period>=o.months)return false;
 if(o.kind!=="credit"&&(p.principal!==0||p.extra))return false;
 if(p.extra&&p.principal!==p.amount)return false;
 if(!p.extra&&p.amount>(installments(o)[p.period]?.pending??0))return false;
 const remaining=remainingPrincipal(o);
 return remaining===undefined||p.principal<=remaining;
}
