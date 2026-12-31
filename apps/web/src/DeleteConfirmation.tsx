import {useEffect,useRef,useState} from "react";
import {Trash2,X} from "lucide-react";
import {SelectCheckbox} from "./BulkActions";
import {toggleIds} from "./ledgerDeletion";
type Payment={id:string;label:string;date:string;amount:string};
type Props={title:string;description:string;groupName:string;es:boolean;busy:boolean;error:string;payments?:Payment[];onCancel:()=>void;onConfirm:(paymentIds:string[])=>void};
export function DeleteConfirmation({title,description,groupName,es,busy,error,payments,onCancel,onConfirm}:Props){
 const [removePayments,setRemovePayments]=useState(false),[paymentIds,setPaymentIds]=useState<string[]>([]);
 const t=(a:string,b:string)=>es?a:b;
 const dialog=useRef<HTMLDialogElement>(null),cancel=useRef<HTMLButtonElement>(null);
 useEffect(()=>{const el=dialog.current;if(!el)return;const previous=document.activeElement as HTMLElement|null;el.showModal();cancel.current?.focus();return()=>{if(el.open)el.close();if(previous?.isConnected)previous.focus()}},[]);
 return <dialog ref={dialog} className="delete-dialog" aria-labelledby="delete-title" aria-describedby="delete-description" onCancel={e=>{e.preventDefault();if(!busy)onCancel()}} onClick={e=>{if(e.target===e.currentTarget&&!busy)onCancel()}}>
  <div className="delete-dialog-content">
   <div className="delete-dialog-top"><span className="delete-symbol"><Trash2 size={23}/></span><button type="button" className="icon" aria-label={es?"Cerrar":"Close"} disabled={busy} onClick={onCancel}><X size={20}/></button></div>
   <h2 id="delete-title">{title}</h2><div className="delete-group">{groupName}</div>
   <p id="delete-description">{description}</p>
   {payments&&payments.length>0&&<div className="delete-payments">
    <h3>{t("¿Qué hacemos con las liquidaciones?","What about settlements?")}</h3>
    <p>{t("Los pagos se registran contra el saldo del grupo, no contra un gasto individual. Elige cuáles corresponden a los gastos que estás eliminando.","Payments settle the group balance, not a specific expense. Choose which ones correspond to the expenses you are deleting.")}</p>
    <label className="delete-payment-choice"><input type="radio" name="delete-payments" checked={!removePayments} disabled={busy} onChange={()=>{setRemovePayments(false);setPaymentIds([])}}/><span><strong>{t("Conservar liquidaciones","Keep settlements")}</strong><small>{t("No se eliminará ningún pago registrado.","No recorded payment will be deleted.")}</small></span></label>
    <label className="delete-payment-choice"><input type="radio" name="delete-payments" checked={removePayments} disabled={busy} onChange={()=>setRemovePayments(true)}/><span><strong>{t("Eliminar también liquidaciones","Also delete settlements")}</strong><small>{t("Selecciona los pagos que deseas borrar.","Select the payments you want to delete.")}</small></span></label>
    {removePayments&&<div className="delete-payment-list"><label className="delete-payment-select-all"><SelectCheckbox checked={paymentIds.length===payments.length} mixed={paymentIds.length>0&&paymentIds.length<payments.length} disabled={busy} label={t("Seleccionar todas las liquidaciones","Select all settlements")} onChange={checked=>setPaymentIds(checked?payments.map(p=>p.id):[])}/><span>{t("Seleccionar todas","Select all")} ({payments.length})</span></label>
     <div className="delete-payment-rows">{payments.map(p=><label className="delete-payment-row" key={p.id}><SelectCheckbox checked={paymentIds.includes(p.id)} disabled={busy} label={t("Seleccionar pago ","Select payment ")+p.label+" "+p.date+" "+p.amount} onChange={checked=>setPaymentIds(ids=>toggleIds(ids,[p.id],checked))}/><span><strong>{p.label}</strong><small>{p.date}</small></span><b>{p.amount}</b></label>)}</div>
     <small aria-live="polite">{paymentIds.length} {t("liquidaciones seleccionadas","settlements selected")}</small>
     <p>{t("Eliminar un registro no devuelve dinero ni revierte una transferencia real.","Deleting a record does not refund money or reverse an actual transfer.")}</p>
    </div>}
   </div>}
   {payments&&payments.length===0&&<p>{t("Este grupo no tiene liquidaciones registradas.","This group has no recorded settlements.")}</p>}
   <p className="delete-warning">{es?"Esta acción no se puede deshacer.":"This action cannot be undone."}</p>
   {error&&<div className="error" role="alert">{error}</div>}
   <div className="delete-dialog-actions"><button type="button" ref={cancel} className="secondary" onClick={onCancel} disabled={busy}>{es?"Cancelar":"Cancel"}</button><button type="button" className="delete-button" onClick={()=>onConfirm(removePayments?paymentIds:[])} disabled={busy||removePayments&&paymentIds.length===0}>{busy?(es?"Eliminando…":"Deleting…"):(es?"Confirmar eliminación":"Confirm deletion")}</button></div>
  </div>
 </dialog>
}
