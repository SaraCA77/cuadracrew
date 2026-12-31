import {useState} from "react";
import {Users,Plus,Edit3,Trash2} from "lucide-react";
import {paymentUnits,type Group} from "./ledger";
type Props={group:Group;es:boolean;busy:boolean;canEdit:boolean;save:(g:Group)=>Promise<boolean>};
export function PaymentTeamsPanel({group,es,busy,canEdit,save}:Props){
 const t=(a:string,b:string)=>es?a:b, teams=paymentUnits(group).filter(u=>u.members.length>1);
 const locked=group.settlements.some(s=>s.teamPayment),editable=canEdit&&!group.closedAt&&!locked;
 const [draft,setDraft]=useState<{original:string;name:string;ids:string[];lead:string}|null>(null);
 const [removing,setRemoving]=useState<string|null>(null);
 const available=group.members.filter(m=>!m.paymentTeam||m.paymentTeam.leadId===draft?.original);
 const valid=!!draft&&draft.name.trim().length>0&&draft.ids.length>=2&&draft.ids.includes(draft.lead)&&draft.ids.every(id=>available.some(m=>m.id===id));
 async function commit(){
  if(!draft||!valid||!editable)return;
  const team={leadId:draft.lead,name:draft.name.trim()};
  const members=group.members.map(m=>{if(draft.ids.includes(m.id))return {...m,paymentTeam:team};if(m.paymentTeam?.leadId===draft.original){const {paymentTeam,...rest}=m;return rest}return m});
  if(await save({...group,members}))setDraft(null)
 }
 async function remove(lead:string){if(!editable)return;const members=group.members.map(m=>{if(m.paymentTeam?.leadId!==lead)return m;const {paymentTeam,...rest}=m;return rest});if(await save({...group,members})){setRemoving(null);setDraft(null)}}
 return <div className="payment-teams"><div className="panel-header"><div><h3><Users size={18}/> {t("Equipos de pago","Payment teams")}</h3><small>{t("Agrupa parejas, familias o amigos. Cada persona conserva su parte del gasto; el responsable transfiere o recibe el saldo conjunto.","Group couples, families or friends. Each person keeps their own share; the representative sends or receives the combined balance.")}</small></div>{editable&&!draft&&<button className="secondary compact" disabled={busy||group.members.filter(m=>!m.paymentTeam).length<2} onClick={()=>{setRemoving(null);setDraft({original:"",name:"",ids:[],lead:""})}}><Plus size={16}/>{t("Nuevo equipo","New team")}</button>}</div>
 {locked&&<small className="muted">{t("Los equipos quedan fijos al registrar pagos conjuntos para conservar su historial.","Teams are locked after recording combined payments to preserve their history.")}</small>}
 {!teams.length&&!draft&&<p className="muted">{t("Sin equipos: cada persona liquida por separado.","No teams: each person settles separately.")}</p>}
 {teams.map(u=><div className="team-card" key={u.id}><div><b>{u.label}</b><small>{t("Responsable: ","Representative: ")}{u.name} · {u.members.length} {t("personas","people")}</small><small>{u.members.map(m=>m.name).join(" · ")}</small></div>{editable&&<div className="actions"><button className="icon" disabled={busy} aria-label={t("Editar equipo","Edit team")} onClick={()=>{setRemoving(null);setDraft({original:u.id,name:u.label,ids:u.members.map(m=>m.id),lead:u.id})}}><Edit3 size={16}/></button><button className="icon danger" disabled={busy} aria-label={t("Desagrupar equipo","Ungroup team")} onClick={()=>{setDraft(null);setRemoving(u.id)}}><Trash2 size={16}/></button></div>}{removing===u.id&&editable&&<div className="team-confirm"><small>{t("Volverán a liquidar individualmente. No se eliminan gastos ni pagos.","Members will settle individually. Expenses and payments are not deleted.")}</small><button className="secondary compact" onClick={()=>setRemoving(null)}>{t("Cancelar","Cancel")}</button><button className="secondary compact danger" disabled={busy} onClick={()=>void remove(u.id)}>{t("Desagrupar","Ungroup")}</button></div>}</div>)}
 {draft&&editable&&<div className="team-form"><label>{t("Nombre del equipo","Team name")}<input value={draft.name} maxLength={60} placeholder={t("Ej. Elena y Mateo","E.g. Elena and Mateo")} onChange={e=>setDraft({...draft,name:e.target.value})}/></label><b>{t("Integrantes (mínimo 2)","Members (at least 2)")}</b><div className="team-choices">{available.map(m=><label key={m.id}><input type="checkbox" checked={draft.ids.includes(m.id)} onChange={e=>setDraft({...draft,ids:e.target.checked?[...draft.ids,m.id]:draft.ids.filter(x=>x!==m.id),lead:!e.target.checked&&draft.lead===m.id?"":draft.lead})}/>{m.name}</label>)}</div><label>{t("Responsable de transferir y recibir","Payment representative")}<select value={draft.lead} onChange={e=>setDraft({...draft,lead:e.target.value})}><option value="">{t("Selecciona una persona","Select a person")}</option>{available.filter(m=>draft.ids.includes(m.id)).map(m=><option key={m.id} value={m.id}>{m.name}</option>)}</select></label><div className="actions"><button className="secondary" onClick={()=>setDraft(null)}>{t("Cancelar","Cancel")}</button><button className="primary" disabled={!valid||busy} onClick={()=>void commit()}>{t("Guardar equipo","Save team")}</button></div></div>}
 </div>
}
