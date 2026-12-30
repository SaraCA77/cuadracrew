import {linkDetails} from "./planning.ts";
import type {Proposal} from "./planning.ts";

const isoDate=(v:string|null)=>{if(!v||!/^\d{4}-\d{2}-\d{2}$/.test(v))return undefined;const d=new Date(v+"T00:00:00Z");return Number.isFinite(+d)&&d.toISOString().slice(0,10)===v?v:undefined};
export function proposalLink(link:string){
 const source=linkDetails(link),u=new URL(link),q=u.searchParams;
 const start=isoDate(q.get("check_in")||q.get("checkin")),end=isoDate(q.get("check_out")||q.get("checkout"));
 const adult=q.get("adults")||q.get("group_adults"),child=q.get("children")||q.get("group_children");
 const count=adult!==null?Number(adult)+Number(child||0):Number(q.get("guests")||0);
 const people=Number.isInteger(count)&&count>0&&count<=50?count:undefined;
 const currency=(q.get("currency")||q.get("selected_currency")||"").toUpperCase();
 const listingId=source.provider==="Airbnb"?u.pathname.match(/^\/rooms\/(\d{1,22})\/?$/)?.[1]:undefined;
 let title:string|undefined; if(source.provider==="Booking.com"){const slug=u.pathname.match(/^\/hotel\/[a-z]{2}\/([^/]+?)\.(?:[a-z-]+\.)?html$/i)?.[1];if(slug){try{title=decodeURIComponent(slug).replace(/[-_]+/g," ").replace(/^./,c=>c.toUpperCase()).slice(0,100)}catch{}}}
 const kind:Proposal["kind"]|undefined=source.provider==="Airbnb"||source.provider==="Booking.com"?"Stay":["LATAM","Avianca","Skyscanner"].includes(source.provider)||source.provider==="Google"&&u.pathname.includes("/flights")?"Flight":undefined;
 return {...source,start,end,people,currency:currency.length===3?currency:undefined,listingId,title,kind};
}
export function officialEmbedId(html:string,link:string){
 const id=proposalLink(link).listingId;
 if(!id||html.length>12000||!/<(?:div)\b[^>]*class\s*=\s*["'][^"']*\bairbnb-embed-frame\b[^"']*["']/i.test(html)||!html.includes("https://www.airbnb.com/embeddable/airbnb_jssdk"))return undefined;
 const extracted=html.match(/\bdata-id\s*=\s*["'](\d{1,22})["']/i)?.[1];
 return extracted===id?id:undefined;
}
const currencies=["COP","USD","EUR","MXN","CLP","PEN","BRL"];
function moneyText(raw:string,currency:string){
 let s=raw.replace(/\s/g,"");if(!/^\d[\d.,]*$/.test(s))return undefined;
 if(currency==="COP"||currency==="CLP"){if(/^\d{1,3}(?:[.,]\d{3})+$/.test(s))s=s.replace(/[.,]/g,"");else if(!/^\d+$/.test(s))return undefined}
 else {if(/^\d{1,3}(?:,\d{3})+(?:\.\d{1,2})?$/.test(s))s=s.replace(/,/g,"");else if(/^\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?$/.test(s))s=s.replace(/\./g,"").replace(",",".");else if(/^\d+,\d{1,2}$/.test(s))s=s.replace(",",".");else if(!/^\d+(?:\.\d{1,2})?$/.test(s))return undefined}
 return Number(s)>0&&Number(s)<1e9?s:undefined;
}
export function parseProposalText(text:string,groupCurrency:string){
 const lines=text.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
 // Only suggest explicitly labeled totals. Never treat a nightly price or installment as a total.
 const matches:string[]=[];
 for(let i=0;i<lines.length;i++){
  if(!/\b(?:total(?:\s+(?:price|amount|a pagar|con impuestos|for|por|de la reserva))?|precio total|importe total|grand total)\b/i.test(lines[i])||/subtotal|por noche|per night|ahorro|saving|cuota|installment|total taxes|total fees|total impuestos|total tasas/i.test(lines[i]))continue;
  const row=lines[i]+(i+1<lines.length?" "+lines[i+1]:"");
  const pattern=/(COP|USD|EUR|MXN|CLP|PEN|BRL)\s*\$?\s*(\d[\d.,]*)(?!\d)|\$?\s*(\d[\d.,]*)\s*(COP|USD|EUR|MXN|CLP|PEN|BRL)\b/gi;
  for(const m of row.matchAll(pattern)){const c=(m[1]||m[4]).toUpperCase();if(c===groupCurrency&&currencies.includes(c)){const val=moneyText(m[2]||m[3],c);if(val)matches.push(val)}}
 }
 const unique=[...new Set(matches)];
 const peopleRaw=text.match(/\b(\d{1,2})\s*(?:huéspedes|huespedes|guests|adultos|adults|viajeros|travelers)\b/i)?.[1];const people=peopleRaw&&Number(peopleRaw)>=1&&Number(peopleRaw)<=50?Number(peopleRaw):undefined;
 const rating=text.match(/(?:★|⭐|rating|calificaci[oó]n)\s*([1-5](?:[.,]\d{1,2})?)/i)?.[1];
 return {cost:unique.length===1?unique[0]:undefined,people,rating:rating&&Number(rating.replace(",","."))<=5?rating.replace(",","."):undefined,lines:lines.slice(0,60)};
}
