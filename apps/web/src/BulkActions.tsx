import {useEffect,useRef} from "react";
import {Trash2} from "lucide-react";
export function SelectCheckbox({checked,mixed=false,disabled=false,label,onChange}:{checked:boolean;mixed?:boolean;disabled?:boolean;label:string;onChange:(checked:boolean)=>void}){
 const ref=useRef<HTMLInputElement>(null);
 useEffect(()=>{if(ref.current)ref.current.indeterminate=mixed},[mixed]);
 return <input ref={ref} className="select-checkbox" type="checkbox" aria-label={label} checked={checked} disabled={disabled} onChange={e=>onChange(e.target.checked)}/>;
}
export function BulkActions({total,count,es,busy,onToggleAll,onClear,onDelete}:{total:number;count:number;es:boolean;busy:boolean;onToggleAll:(checked:boolean)=>void;onClear:()=>void;onDelete:()=>void}){
 const t=(a:string,b:string)=>es?a:b;if(!total)return null;
 return <div className="bulk-actions"><label className="bulk-check"><SelectCheckbox checked={count===total} mixed={count>0&&count<total} disabled={busy} label={t("Seleccionar todos los registros del grupo","Select every record in this group")} onChange={onToggleAll}/><span>{t("Seleccionar todos","Select all")} ({total})</span></label>
  <span className="bulk-count" aria-live="polite">{count} {t("seleccionados","selected")}</span>
  {count>0&&<button className="text-btn bulk-clear" disabled={busy} onClick={onClear}>{t("Limpiar selección","Clear selection")}</button>}
  <button className="secondary bulk-delete" disabled={busy||count===0} onClick={onDelete}><Trash2 size={15}/>{t("Eliminar","Delete")}{count>0?" ("+count+")":""}</button>
 </div>;
}
