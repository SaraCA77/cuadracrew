import {useEffect,useRef} from "react";
import {Trash2,X} from "lucide-react";
type Props={title:string;description:string;groupName:string;es:boolean;busy:boolean;error:string;onCancel:()=>void;onConfirm:()=>void};
export function DeleteConfirmation({title,description,groupName,es,busy,error,onCancel,onConfirm}:Props){
 const dialog=useRef<HTMLDialogElement>(null),cancel=useRef<HTMLButtonElement>(null);
 useEffect(()=>{const el=dialog.current;if(!el)return;const previous=document.activeElement as HTMLElement|null;el.showModal();cancel.current?.focus();return()=>{if(el.open)el.close();if(previous?.isConnected)previous.focus()}},[]);
 return <dialog ref={dialog} className="delete-dialog" aria-labelledby="delete-title" aria-describedby="delete-description" onCancel={e=>{e.preventDefault();if(!busy)onCancel()}} onClick={e=>{if(e.target===e.currentTarget&&!busy)onCancel()}}>
  <div className="delete-dialog-content">
   <div className="delete-dialog-top"><span className="delete-symbol"><Trash2 size={23}/></span><button type="button" className="icon" aria-label={es?"Cerrar":"Close"} disabled={busy} onClick={onCancel}><X size={20}/></button></div>
   <h2 id="delete-title">{title}</h2><div className="delete-group">{groupName}</div>
   <p id="delete-description">{description}</p>
   <p className="delete-warning">{es?"Esta acción no se puede deshacer.":"This action cannot be undone."}</p>
   {error&&<div className="error" role="alert">{error}</div>}
   <div className="delete-dialog-actions"><button type="button" ref={cancel} className="secondary" onClick={onCancel} disabled={busy}>{es?"Cancelar":"Cancel"}</button><button type="button" className="delete-button" onClick={onConfirm} disabled={busy}>{busy?(es?"Eliminando…":"Deleting…"):(es?"Confirmar eliminación":"Confirm deletion")}</button></div>
  </div>
 </dialog>
}
