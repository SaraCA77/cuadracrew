import type {Group} from "./ledger.ts";
import {nextInstallment,type Obligation} from "./obligations.ts";
import {simplify} from "./ledger.ts";
export type Proposal={id:string;kind:"Stay"|"Flight"|"Transport"|"Activity"|"Other";title:string;url:string;provider:string;location:string;cost:number|null;transportCost:number;people:number;distanceMinutes?:number;review:"unknown"|"verified"|"concerns";notes:string;author:string;selected:boolean;createdAt:string;visitStart?:string;visitEnd?:string;embedId?:string;thumbnail?:string;rating?:number};
export type Task={id:string;title:string;due?:string;done:boolean};
export type Plan={budget?:number;paymentDue?:string;proposals:Proposal[];tasks:Task[];obligations?:Obligation[]};
export const emptyPlan=():Plan=>({proposals:[],tasks:[]});
export const groupStage=(g:Group,today:string)=>{
 if(g.closedAt)return "closed";
 if(g.trip?.mode==="quick")return "finished";
 if(g.kind==="Trip"&&(!g.trip?.startDate&&!g.expenses.length||g.trip?.startDate&&today<g.trip.startDate))return "planning";
 if(g.kind==="Trip"&&g.trip?.endDate&&today>g.trip.endDate)return "finished";
 return "active";
};
export const financialState=(g:Group)=>simplify(g).length?"pending":g.expenses.length?"settled":"empty";
export function dayDifference(today:string,target:string){return Math.round((Date.parse(target+"T00:00:00Z")-Date.parse(today+"T00:00:00Z"))/86400000)}
export function linkDetails(input:string){
 const u=new URL(input);if(u.protocol!=="https:"||u.username||u.password||u.port)throw Error("Use a public HTTPS link.");
 const h=u.hostname.toLowerCase();if(!h.includes(".")||h==="localhost"||/^[0-9.]+$/.test(h)||h.endsWith(".local")||h.endsWith(".internal"))throw Error("Use a public HTTPS link.");
 const domain=(d:string)=>h===d||h.endsWith("."+d);
 const provider=domain("airbnb.com")||domain("airbnb.com.co")?"Airbnb":domain("booking.com")?"Booking.com":domain("google.com")?"Google":domain("skyscanner.com")||domain("skyscanner.com.co")?"Skyscanner":domain("avianca.com")?"Avianca":domain("latamairlines.com")?"LATAM":domain("expedia.com")?"Expedia":h;
 // Only retain recognizable public search parameters; remove tracking/secret query values.
 const clean=new URL(u.origin+u.pathname);
 for(const k of ["check_in","check_out","checkin","checkout","adults","children","guests","group_adults","group_children","currency","selected_currency"]){const v=u.searchParams.get(k);if(v&&/^[a-zA-Z0-9-]{1,20}$/.test(v))clean.searchParams.set(k,v)}
 return {provider,url:clean.href};
}
export const totalCost=(p:Proposal)=>p.cost===null?null:p.cost+p.transportCost;
export function rankProposals(items:Proposal[]){return [...items].sort((a,b)=>(a.cost===null?Infinity:(a.cost+a.transportCost)/a.people)-(b.cost===null?Infinity:(b.cost+b.transportCost)/b.people)||(a.distanceMinutes??Infinity)-(b.distanceMinutes??Infinity)||a.title.localeCompare(b.title))}
export function reminders(g:Group,today:string){const items:{type:"trip"|"payment"|"task"|"scheduled";title:string;days?:number;count?:number}[]=[];if(!g.closedAt&&g.trip?.mode!=="quick"&&g.trip?.startDate){const days=dayDifference(today,g.trip.startDate);if(days>=0&&days<=30)items.push({type:"trip",title:g.name,days})}const transfers=simplify(g);if(transfers.length)items.push({type:"payment",title:g.name,count:transfers.length,days:g.plan?.paymentDue?dayDifference(today,g.plan.paymentDue):undefined});for(const task of g.closedAt||g.trip?.mode==="quick"?[]:g.plan?.tasks||[])if(!task.done&&task.due&&dayDifference(today,task.due)<=7)items.push({type:"task",title:task.title,days:dayDifference(today,task.due)});if(!g.closedAt&&g.kind!=="Trip")for(const o of g.plan?.obligations||[]){const next=nextInstallment(o);if(next&&dayDifference(today,next.due)<=7)items.push({type:"scheduled",title:o.title,days:dayDifference(today,next.due)})}return items;}
