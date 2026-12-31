import {useEffect,useRef,useState} from "react";
import {Trash2,X} from "lucide-react";
import type {Group} from "./ledger";
import {confirmedGroupDeletion,deletionSummary} from "./groupDeletion";
export function GroupDeleteDialog({group,es,busy,error,onCancel,onConfirm}:{group:Group;es:boolean;busy:boolean;error:string;onCancel:()=>void;onConfirm:(acknowledge:boolean,confirmRecords:boolean,confirmation:string)=>void}){
 const t=(a:string,b:string)=>es?a:b;
 const [ack,setAck]=useState(false),[records,setRecords]=useState(false),[confirmation,setConfirmation]=useState("");
 const summary=deletionSummary(group),dialog=useRef<HTMLDialogElement>(null),cancel=useRef<HTMLButtonElement>(null);
 const rows:[[number,string],[number,string],[number,string],[number,string],[number,string],[number,string]]=[[summary.expenses,t("Gastos","Expenses")],[summary.settlements,t("Liquidaciones","Settlements")],[summary.proposals,t("Propuestas","Proposals")],[summary.tasks,t("Pendientes","Tasks")],[summary.plans,t("Planes de pago","Payment plans")],[summary.payments,t("Pagos de planes","Plan payments")]];
 useEffect(()=>{const el=dialog.current;if(!el)return;const previous=document.activeElement as HTMLElement|null;el.showModal();cancel.current?.focus();return()=>{if(el.open)el.close();if(previous?.isConnected)previous.focus()}},[]);
 return <dialog ref={dialog} className="delete-dialog" aria-labelledby="group-delete-title" aria-describedby="group-delete-desc" onCancel={e=>{e.preventDefault();if(!busy)onCancel()}} onClick={e=>{if(e.target===e.currentTarget&&!busy)onCancel()}}>
 <div className="delete-dialog-content">
 <div className="delete-dialog-top"><span className="delete-symbol"><Trash2 size={23}/></span><button className="icon" aria-label={t("Cerrar","Close")} disabled={busy} onClick={onCancel}><X size={20}/></button></div>
 <h2 id="group-delete-title">{t("¿Eliminar grupo?","Delete group?")}</h2><div className="delete-group">{group.name}</div>
 <p id="group-delete-desc">{t("Se eliminará permanentemente el grupo para todos sus integrantes, incluyendo participantes y enlaces de invitación.","The group will be permanently deleted for all members, including participants and invitation links.")}</p>
 {summary.hasRecords&&<div className="delete-payments"><h3>{t("Registros que se eliminarán","Records to be deleted")}</h3><div className="group-delete-counts">{rows.filter(([n])=>n>0).map(([n,label])=><div key={label}><span>{label}</span><strong>{n}</strong></div>)}{summary.details&&<div><span>{t("Presupuesto o detalles del grupo","Budget or group details")}</span><strong>✓</strong></div>}</div><p>{t("Se recalcularán los reportes y balances sin este grupo. No se revertirán pagos ni transferencias reales.","Reports and balances will exclude this group. Actual payments and transfers will not be reversed.")}</p></div>}
 <label className="group-delete-check"><input type="checkbox" checked={ack} disabled={busy} onChange={e=>{setAck(e.target.checked);if(!e.target.checked){setRecords(false);setConfirmation("")}}}/><span>{t("Entiendo que eliminaré el grupo de forma definitiva.","I understand that the group will be permanently deleted.")}</span></label>
 {summary.hasRecords&&<><label className="group-delete-check"><input type="checkbox" checked={records} disabled={busy||!ack} onChange={e=>{setRecords(e.target.checked);if(!e.target.checked)setConfirmation("")}}/><span>{t("Confirmo que también quiero eliminar todos sus registros relacionados, incluso los pagos pendientes.","I confirm that I also want to delete all related records, including outstanding payments.")}</span></label><label className="group-delete-name">{t("Escribe el nombre exacto del grupo para confirmar","Type the exact group name to confirm")}<input value={confirmation} disabled={busy||!ack||!records} onChange={e=>setConfirmation(e.target.value)} placeholder={group.name} autoComplete="off"/></label></>}
 <p className="delete-warning">{t("Esta acción no se puede deshacer.","This action cannot be undone.")}</p>
 {error&&<div className="error" role="alert">{error}</div>}
 <div className="delete-dialog-actions"><button ref={cancel} className="secondary" disabled={busy} onClick={onCancel}>{t("Cancelar","Cancel")}</button><button className="delete-button" disabled={busy||!confirmedGroupDeletion(group,ack,records,confirmation)} onClick={()=>onConfirm(ack,records,confirmation)}>{busy?t("Eliminando…","Deleting…"):t("Eliminar definitivamente","Delete permanently")}</button></div>
 </div></dialog>
}
