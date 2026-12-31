import {useState} from "react";
import {KeyRound,Eye,EyeOff} from "lucide-react";
export type ChangePasswordInput={currentPassword:string;newPassword:string;confirmation:string};
export function PasswordPanel({es,busy,onChangePassword}:{es:boolean;busy:boolean;onChangePassword:(input:ChangePasswordInput)=>Promise<string|null>}){
 const t=(a:string,b:string)=>es?a:b;
 const [expanded,setExpanded]=useState(false),[current,setCurrent]=useState(""),[next,setNext]=useState(""),[confirmation,setConfirmation]=useState(""),[show,setShow]=useState(false),[error,setError]=useState("");
 const valid=current.length>0&&next.length>=10&&next.length<=128&&next!==current&&next===confirmation;
 function reset(){setExpanded(false);setCurrent("");setNext("");setConfirmation("");setShow(false);setError("")}
 return <section className="panel profile-panel password-panel"><div className="panel-header"><div><h3>{t("Seguridad","Security")}</h3><small>{t("Administra la contraseña de tu cuenta.","Manage your account password.")}</small></div><KeyRound size={21}/></div>
 {!expanded?<button className="secondary" onClick={()=>setExpanded(true)} disabled={busy}><KeyRound size={16}/>{t("Cambiar contraseña","Change password")}</button>:<form className="password-form" onSubmit={async e=>{e.preventDefault();if(!valid||busy)return;setError("");const failure=await onChangePassword({currentPassword:current,newPassword:next,confirmation});if(failure)setError(failure);else reset()}}>
 <label>{t("Contraseña actual","Current password")}<div className="password-field"><input type={show?"text":"password"} autoComplete="current-password" required maxLength={128} value={current} disabled={busy} onChange={e=>{setCurrent(e.target.value);setError("")}}/><button className="icon" type="button" aria-label={show?t("Ocultar contraseñas","Hide passwords"):t("Mostrar contraseñas","Show passwords")} aria-pressed={show} onClick={()=>setShow(!show)}>{show?<EyeOff size={18}/>:<Eye size={18}/>}</button></div></label>
 <label>{t("Nueva contraseña","New password")}<input type={show?"text":"password"} autoComplete="new-password" required minLength={10} maxLength={128} disabled={busy} value={next} onChange={e=>{setNext(e.target.value);setError("")}}/><small>{t("Mínimo 10 caracteres. Debe ser diferente de la contraseña actual.","At least 10 characters. Must differ from your current password.")}</small></label>
 <label>{t("Confirmar nueva contraseña","Confirm new password")}<input type={show?"text":"password"} autoComplete="new-password" required minLength={10} maxLength={128} disabled={busy} value={confirmation} onChange={e=>{setConfirmation(e.target.value);setError("")}}/>{confirmation&&confirmation!==next&&<small className="red">{t("Las contraseñas no coinciden.","Passwords do not match.")}</small>}</label>
 {next&&next===current&&<small className="red">{t("Elige una contraseña distinta de la actual.","Choose a different password.")}</small>}
 {error&&<div className="error" role="alert">{error}</div>}
 <p className="muted">{t("Al guardar se cerrarán todas tus sesiones. Ingresa nuevamente con tu nueva contraseña.","Saving will sign you out of all sessions. Sign in again with your new password.")}</p><div className="button-row"><button type="button" className="secondary" disabled={busy} onClick={reset}>{t("Cancelar","Cancel")}</button><button className="primary" disabled={busy||!valid}>{busy?t("Guardando…","Saving…"):t("Guardar nueva contraseña","Save new password")}</button></div></form>}
 </section>
}
