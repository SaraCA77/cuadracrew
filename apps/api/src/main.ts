import "dotenv/config";import "reflect-metadata";
import {Body,Controller,Get,Post,Put,Param,Req,Res,Query,Injectable,CanActivate,ExecutionContext,UnauthorizedException,BadRequestException,ConflictException,NotFoundException,ForbiddenException,Module,UseGuards,OnModuleDestroy} from "@nestjs/common";
import {NestFactory} from "@nestjs/core";import {APP_GUARD} from "@nestjs/core";import {JwtModule,JwtService} from "@nestjs/jwt";import {ThrottlerGuard,ThrottlerModule,Throttle} from "@nestjs/throttler";import helmet from "helmet";import {z} from "zod";import {randomBytes,createHash,scrypt,timingSafeEqual} from "node:crypto";import {promisify} from "node:util";import {PrismaClient,type Crew} from "../generated";import {OAuth2Client} from "google-auth-library";import type {Request,Response} from "express";
const secret=process.env.JWT_SECRET;if(!secret||secret.length<32)throw Error("JWT_SECRET must be configured");
const derive=promisify(scrypt);async function hash(p:string){const salt=randomBytes(16).toString("hex");return salt+":"+((await derive(p,salt,64)) as Buffer).toString("hex")}async function verify(p:string,h:string){const [salt,v]=h.split(":");const actual=(await derive(p,salt,64))as Buffer;const expected=Buffer.from(v,"hex");return expected.length===actual.length&&timingSafeEqual(actual,expected)}
const email=z.string().email().max(254).transform(v=>v.toLowerCase());const pass=z.string().min(10).max(128);const uid=z.string().uuid();const cents=z.number().int().min(1).max(99999999999);const day=z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(s=>{const d=new Date(s+"T00:00:00Z");return Number.isFinite(d.valueOf())&&d.toISOString().slice(0,10)===s});
const member=z.object({id:uid,name:z.string().trim().min(1).max(80)});const expense=z.object({id:uid,title:z.string().trim().min(1).max(100),category:z.enum(["Food","Transport","Stay","Groceries","Entertainment","Other"]),date:day,payerId:uid,minor:cents,shares:z.array(z.object({memberId:uid,minor:z.number().int().min(0).max(99999999999)})).min(1).max(50)});const settlement=z.object({id:uid,from:uid,to:uid,minor:cents,date:day});
const trip=z.object({destination:z.string().trim().max(120),startDate:day.optional(),endDate:day.optional(),provider:z.enum(["None","Airbnb","Booking.com","Hotel","Hostel","Other"]),accommodation:z.string().trim().max(120),notes:z.string().trim().max(500)}).refine(t=>!t.startDate||!t.endDate||t.endDate>=t.startDate);
const crew=z.object({id:uid,name:z.string().trim().min(1).max(80),currency:z.enum(["COP","USD","EUR","MXN","CLP","PEN","BRL"]),kind:z.enum(["Trip","Home","Couple","Friends","Other"]),trip:trip.optional(),members:z.array(member).min(2).max(50),expenses:z.array(expense).max(1000),settlements:z.array(settlement).max(1000),revision:z.number().int().min(0)});
function parse<T>(schema:z.ZodType<T>,raw:unknown):T{const r=schema.safeParse(raw);if(!r.success)throw new BadRequestException("Invalid input");return r.data}
type Draft=z.infer<typeof crew>;function check(d:Draft){const ids=new Set(d.members.map(x=>x.id));if(ids.size!==d.members.length||new Set(d.members.map(x=>x.name.toLowerCase())).size!==d.members.length||new Set(d.expenses.map(x=>x.id)).size!==d.expenses.length||new Set(d.settlements.map(x=>x.id)).size!==d.settlements.length)throw new BadRequestException("Duplicate IDs or member names");for(const e of d.expenses)if(!ids.has(e.payerId)||e.shares.some(s=>!ids.has(s.memberId))||new Set(e.shares.map(s=>s.memberId)).size!==e.shares.length||e.shares.reduce((n,x)=>n+x.minor,0)!==e.minor)throw new BadRequestException("Invalid expense allocation");for(const s of d.settlements)if(!ids.has(s.from)||!ids.has(s.to)||s.from===s.to)throw new BadRequestException("Invalid settlement")}
@Injectable() class DB extends PrismaClient implements OnModuleDestroy{async onModuleDestroy(){await this.$disconnect()}}
type AuthReq={headers:Record<string,string|undefined>;userId:string};
@Injectable() class Guard implements CanActivate{constructor(private jwt:JwtService){}async canActivate(ctx:ExecutionContext){const r=ctx.switchToHttp().getRequest<AuthReq>();try{const h=r.headers.authorization;if(!h?.startsWith("Bearer "))throw Error();const p=await this.jwt.verifyAsync<{sub:string}>(h.slice(7),{issuer:"cuadracrew",audience:"cuadracrew-web",algorithms:["HS256"]});r.userId=p.sub;return true}catch{throw new UnauthorizedException()}}}
@Controller("auth") class Auth{constructor(private db:DB,private jwt:JwtService){}private token(id:string){return {token:this.jwt.sign({sub:id})}}
 @Throttle({default:{limit:8,ttl:60000}}) @Post("register") async register(@Body() raw:unknown){const d=parse(z.object({name:z.string().trim().min(1).max(80),email,password:pass}),raw);try{const u=await this.db.user.create({data:{name:d.name,email:d.email,password:await hash(d.password)}});return this.token(u.id)}catch(e){if((e as {code?:string}).code==="P2002")throw new ConflictException("Account already exists");throw e}}
 @Throttle({default:{limit:10,ttl:60000}}) @Post("login") async login(@Body() raw:unknown){const d=parse(z.object({email,password:z.string().min(1).max(128)}),raw);const u=await this.db.user.findUnique({where:{email:d.email}});if(!u?.password||!await verify(d.password,u.password))throw new UnauthorizedException("Invalid credentials");return this.token(u.id)}
 @Get("options") options(){const clientId=process.env.GOOGLE_CLIENT_ID;return {google:Boolean(clientId),clientId:clientId||null}}
 private client(){if(!process.env.GOOGLE_CLIENT_ID)throw new ForbiddenException("Google not configured");return new OAuth2Client(process.env.GOOGLE_CLIENT_ID)}
 private web(){return (process.env.WEB_ORIGIN||"http://localhost:5173").split(",")[0]}
 private async googleUser(credential:string,nonce?:string){
  const p=await this.client().verifyIdToken({idToken:credential,audience:process.env.GOOGLE_CLIENT_ID}).then(t=>t.getPayload()).catch(()=>{throw new UnauthorizedException("Invalid Google credential")});
  if(!p?.email_verified||!p.email||!p.sub||(nonce&&(p as unknown as {nonce?:string}).nonce!==nonce))throw new UnauthorizedException("Invalid Google credential");
  const existing=await this.db.user.findUnique({where:{googleSub:p.sub}});if(existing)return existing;
  // Never silently link a password account or another Google identity by email.
  if(await this.db.user.findUnique({where:{email:p.email.toLowerCase()}}))throw new ConflictException("Account already exists");
  try{return await this.db.user.create({data:{name:p.name?.slice(0,80)||"Google user",email:email.parse(p.email),googleSub:p.sub}})}
  catch(e){if((e as {code?:string}).code==="P2002"){const u=await this.db.user.findUnique({where:{googleSub:p.sub}});if(u)return u;throw new ConflictException("Account already exists")}throw e}
 }
 private cookie(req:Request,name:string){return req.headers.cookie?.split(";").map(s=>s.trim()).find(s=>s.startsWith(name+"="))?.slice(name.length+1)||""}
 private same(a:string,b:string){const x=Buffer.from(a),y=Buffer.from(b);return x.length>0&&x.length===y.length&&timingSafeEqual(x,y)}
 private popupCookie(){return {httpOnly:true,secure:this.web().startsWith("https:"),sameSite:"strict" as const,path:"/api/auth/google"}}
 @Throttle({default:{limit:30,ttl:60000}}) @Post("google/intent") intent(@Req() req:Request,@Res({passthrough:true}) res:Response){
  if(req.headers.origin!==this.web())throw new ForbiddenException();this.client();
  const nonce=randomBytes(24).toString("hex");
  res.cookie("cc_google_intent",this.jwt.sign({nonce},{expiresIn:"10m",audience:"cuadracrew-google-popup"}),{...this.popupCookie(),maxAge:600000});return {nonce}
 }
 @Throttle({default:{limit:15,ttl:60000}}) @Post("google/popup") async googlePopup(@Req() req:Request,@Res({passthrough:true}) res:Response,@Body() raw:unknown){
  if(req.headers.origin!==this.web())throw new ForbiddenException();
  const {credential}=parse(z.object({credential:z.string().min(1).max(12000)}),raw);
  const cookie=this.cookie(req,"cc_google_intent");res.clearCookie("cc_google_intent",this.popupCookie());
  let nonce:string;try{const p=await this.jwt.verifyAsync<{nonce:string}>(cookie,{issuer:"cuadracrew",audience:"cuadracrew-google-popup",algorithms:["HS256"]});if(!p.nonce)throw Error();nonce=p.nonce}catch{throw new UnauthorizedException("Google session expired")}
  const u=await this.googleUser(credential,nonce);return this.token(u.id)
 }
 @Throttle({default:{limit:15,ttl:60000}}) @Post("google/callback") async googleCallback(@Req() req:Request,@Res() res:Response,@Body() raw:unknown){
  try{
   const {credential,g_csrf_token}=parse(z.object({credential:z.string().min(1).max(12000),g_csrf_token:z.string().min(1).max(1024)}),raw);
   if(!this.same(this.cookie(req,"g_csrf_token"),g_csrf_token))throw new UnauthorizedException();
   const u=await this.googleUser(credential);
   const grant=randomBytes(32).toString("hex");await this.db.loginGrant.deleteMany({where:{expiresAt:{lt:new Date()}}});await this.db.loginGrant.create({data:{digest:digest(grant),userId:u.id,expiresAt:new Date(Date.now()+60000)}});
   return res.redirect(303,this.web()+"/#google_grant="+grant)
  }catch(e){return res.redirect(303,this.web()+"/#google_error="+(e instanceof ConflictException?"existing":"failed"))}
 }
 @Throttle({default:{limit:15,ttl:60000}}) @Post("google/exchange") async exchange(@Body() raw:unknown){const {grant}=parse(z.object({grant:z.string().regex(/^[a-f0-9]{64}$/)}),raw);const key=digest(grant);const g=await this.db.loginGrant.findUnique({where:{digest:key}});if(!g||g.expiresAt<=new Date())throw new UnauthorizedException();const used=await this.db.loginGrant.deleteMany({where:{digest:key,expiresAt:{gt:new Date()}}});if(used.count!==1)throw new UnauthorizedException();return this.token(g.userId)}
 @UseGuards(Guard) @Get("me") async me(@Req() r:AuthReq){const u=await this.db.user.findUnique({where:{id:r.userId},select:{id:true,name:true,email:true}});if(!u)throw new UnauthorizedException();return u}
}
const digest=(s:string)=>createHash("sha256").update(s).digest("hex");const present=(c:Crew,user:string)=>({id:c.id,name:c.name,kind:c.kind,trip:c.trip??undefined,currency:c.currency,members:c.members,expenses:c.expenses,settlements:c.settlements,revision:c.revision,role:c.ownerId===user?"owner":"member"});
@Controller("groups") @UseGuards(Guard) class Groups{constructor(private db:DB){}private async access(id:string,user:string){const c=await this.db.crew.findFirst({where:{id,OR:[{ownerId:user},{access:{some:{userId:user}}}]}});if(!c)throw new NotFoundException();return c}
 @Get() async list(@Req() r:AuthReq){return (await this.db.crew.findMany({where:{OR:[{ownerId:r.userId},{access:{some:{userId:r.userId}}}]},orderBy:{createdAt:"desc"},take:100})).map(c=>present(c,r.userId))}
 @Post() async create(@Req() r:AuthReq,@Body() raw:unknown){const d=parse(crew,raw);check(d);const c=await this.db.crew.create({data:{id:d.id,ownerId:r.userId,name:d.name,kind:d.kind,trip:d.trip,currency:d.currency,members:d.members,expenses:d.expenses,settlements:d.settlements}});return present(c,r.userId)}
 @Post("join") @Throttle({default:{limit:15,ttl:60000}}) async join(@Req() r:AuthReq,@Body() raw:unknown){const {code}=parse(z.object({code:z.string().regex(/^[a-f0-9]{32}$/)}),raw);const c=await this.db.crew.findFirst({where:{inviteDigest:digest(code),inviteExpires:{gt:new Date()}}});if(!c)throw new NotFoundException("Invalid or expired invite");if(c.ownerId!==r.userId)await this.db.crewAccess.upsert({where:{crewId_userId:{crewId:c.id,userId:r.userId}},create:{crewId:c.id,userId:r.userId},update:{}});return present(c,r.userId)}
 @Post(":id/invite") async invite(@Req() r:AuthReq,@Param("id") id:string){const c=await this.access(id,r.userId);if(c.ownerId!==r.userId)throw new ForbiddenException();const code=randomBytes(16).toString("hex");await this.db.crew.update({where:{id:c.id},data:{inviteDigest:digest(code),inviteExpires:new Date(Date.now()+86400000)}});return {code}}
 @Put(":id") async update(@Req() r:AuthReq,@Param("id") id:string,@Body() raw:unknown){const c=await this.access(id,r.userId);const d=parse(crew,raw);check(d);if(id!==d.id||d.currency!==c.currency)throw new BadRequestException("Cannot change group identity or currency");const result=await this.db.crew.updateMany({where:{id,revision:d.revision,OR:[{ownerId:r.userId},{access:{some:{userId:r.userId}}}]},data:{name:d.name,kind:d.kind,trip:d.trip,members:d.members,expenses:d.expenses,settlements:d.settlements,revision:{increment:1}}});if(!result.count)throw new ConflictException("Group changed. Reload before editing.");return present((await this.db.crew.findUniqueOrThrow({where:{id}})),r.userId)}
}
@Controller("health")class Health{@Get() health(){return {status:"ok"}}}
@Module({imports:[JwtModule.register({secret,signOptions:{expiresIn:"2h",issuer:"cuadracrew",audience:"cuadracrew-web",algorithm:"HS256"}}),ThrottlerModule.forRoot([{ttl:60000,limit:120}])],providers:[DB,Guard,{provide:APP_GUARD,useClass:ThrottlerGuard}],controllers:[Auth,Groups,Health]})class AppModule{}
async function init(){const app=await NestFactory.create(AppModule);app.use(helmet());app.use((_req:Request,res:Response,next:()=>void)=>{res.setHeader("Cache-Control","no-store");next()});app.enableCors({origin:(process.env.WEB_ORIGIN||"http://localhost:5173").split(","),methods:["GET","POST","PUT","OPTIONS"],allowedHeaders:["Content-Type","Authorization"]});app.setGlobalPrefix("api");await app.init();return app}
let initialized:ReturnType<typeof init>|undefined;export default async function handler(req:Request,res:Response){const app=await (initialized??=init());return app.getHttpAdapter().getInstance()(req,res)}
if(require.main===module){void init().then(app=>{app.enableShutdownHooks();return app.listen(Number(process.env.PORT||3000),"0.0.0.0")})}
