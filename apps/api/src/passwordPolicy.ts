import {createHmac,timingSafeEqual} from "node:crypto";
export function passwordVersion(hash:string,secret:string):string{return createHmac("sha256",secret).update("cuadracrew:password-session:"+hash).digest("hex")}
export function validPasswordSession(hash:string|null,version:unknown,secret:string):boolean{
 if(!hash)return true;
 if(typeof version!=="string"||!/^[a-f0-9]{64}$/.test(version))return false;
 return timingSafeEqual(Buffer.from(version,"hex"),Buffer.from(passwordVersion(hash,secret),"hex"));
}
export function validNewPassword(current:string,next:string,confirmation:string):boolean{
 return next.length>=10&&next.length<=128&&next===confirmation&&next!==current;
}
