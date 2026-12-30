const {test}=require("node:test");
const assert=require("node:assert/strict");
const {spawn}=require("node:child_process");
const crypto=require("node:crypto");
test("Google identity endpoints reject forged browser requests and expose only public config",async()=>{
 const port=19877,origin="http://localhost:5173",base="http://127.0.0.1:"+port+"/api/auth";
 const server=spawn(process.execPath,["dist/main.js"],{cwd:require("node:path").join(__dirname,".."),env:{...process.env,JWT_SECRET:crypto.randomBytes(48).toString("hex"),GOOGLE_CLIENT_ID:"test.apps.googleusercontent.com",WEB_ORIGIN:origin,PORT:String(port),DATABASE_URL:"postgresql://test:test@localhost:5432/test",DIRECT_URL:"postgresql://test:test@localhost:5432/test"},stdio:"ignore"});
 try{
  for(let i=0;i<60;i++){try{if((await fetch("http://127.0.0.1:"+port+"/api/health")).ok)break}catch{}await new Promise(r=>setTimeout(r,100))}
  const options=await fetch(base+"/options");assert.deepEqual(await options.json(),{google:true,clientId:"test.apps.googleusercontent.com"});
  const post=(path,body,headers={})=>fetch(base+path,{method:"POST",headers:{"Content-Type":"application/json",...headers},body:JSON.stringify(body),redirect:"manual"});
  assert.equal((await post("/google/intent",{}, {Origin:"https://untrusted.example"})).status,403);
  const intent=await post("/google/intent",{}, {Origin:origin});assert.equal(intent.status,201);assert.match((await intent.json()).nonce,/^[a-f0-9]{48}$/);assert.match(intent.headers.get("set-cookie"),/HttpOnly/i);
  assert.equal((await post("/google/popup",{credential:"forged"}, {Origin:origin})).status,401);
  const callback=await post("/google/callback",{credential:"forged",g_csrf_token:"wrong"},{Cookie:"g_csrf_token=other"});assert.equal(callback.status,303);assert.equal(callback.headers.get("location"),origin+"/#google_error=failed");
 }finally{server.kill()}
});
