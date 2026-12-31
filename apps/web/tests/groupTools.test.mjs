import {test} from "node:test";
import assert from "node:assert/strict";
import {monthlyReport,sortGroups,lodgingLink,groupLodging,resolveOwnMember,reportScope,reportYears} from "../src/groupTools.ts";
import {groupStage,reminders} from "../src/planning.ts";
const g={id:"g",name:"Trip",kind:"Trip",currency:"COP",revision:0,createdAt:"2026-11-01",members:[{id:"a",name:"A"},{id:"b",name:"B"}],expenses:[{payerId:"a",minor:100,shares:[{memberId:"a",minor:40},{memberId:"b",minor:60}],date:"2026-11-10"}],settlements:[{from:"b",to:"a",minor:60,date:"2026-12-01"}]};
const prefs={pinned:[],memberByGroup:{g:"a"}};
test("own allocation, advance, repayment and month-end balance are distinct",()=>{assert.deepEqual(monthlyReport([g],prefs,"2026-11").COP,{spend:40,advanced:60,received:0,sent:0,receivable:60,owed:0,paid:100});assert.deepEqual(monthlyReport([g],prefs,"2026-12").COP,{spend:0,advanced:0,received:60,sent:0,receivable:0,owed:0,paid:0});assert.deepEqual(monthlyReport([g],{pinned:[],memberByGroup:{}},"2026-11"),{})});
test("pinned first, then newest",()=>{const a={...g,id:"a",createdAt:"2026-12-01"},b={...g,id:"b",createdAt:"2026-12-02"};assert.deepEqual(sortGroups([g,a,b],["g"]).map(x=>x.id),["g","b","a"])});
test("lodging strips private parameters and rejects reservation routes",()=>{assert.equal(lodgingLink("https://www.airbnb.com.co/rooms/123?check_in=2027-01-01&adults=2&token=private").people,2);assert.equal(lodgingLink("https://www.airbnb.com.co/trips/v1/example"),undefined);assert.equal(lodgingLink("https://airbnb.com.evil.org/rooms/123"),undefined);assert.equal(groupLodging({...g,plan:{proposals:[{selected:true,kind:"Stay",url:"https://www.booking.com/hotel/co/example.html"}]}}).provider,"Booking.com")});
test("quick trip and closed group status; outstanding closure keeps payment reminder",()=>{assert.equal(groupStage({...g,trip:{mode:"quick"}},"2026-11-01"),"finished");const closed={...g,closedAt:"2026-11-11",settlements:[]};assert.equal(groupStage(closed,"2026-11-12"),"closed");assert.equal(reminders(closed,"2026-11-12")[0].type,"payment")});

test("report defaults to my participation across groups without mutating saved mappings",()=>{
 const g2={...g,id:"g2",members:[{id:"a",name:"Sara"},{id:"b",name:"Mike"}]};
 const scope=reportScope([g,g2],prefs,"Sara Camacho","","");
 assert.deepEqual(scope.prefs.memberByGroup,{g:"a",g2:"a"});
 assert.equal(monthlyReport(scope.groups,scope.prefs,"2026-11").COP.spend,80);
 assert.deepEqual(prefs.memberByGroup,{g:"a"});
 const selected=reportScope([g,g2],prefs,"Sara Camacho","g2","b");
 assert.equal(monthlyReport(selected.groups,selected.prefs,"2026-11").COP.spend,60);
 assert.equal(selected.own.id,"a");assert.deepEqual(prefs.memberByGroup,{g:"a"});
 assert.equal(reportScope([g,g2],prefs,"Sara Camacho","g2","invalid").participant.id,"a");
});
test("automatic identity needs a saved match, a unique exact name or a unique first-name alias",()=>{
 const group={...g,members:[{id:"a",name:"Sára"},{id:"b",name:"Sara López"}]};
 assert.equal(resolveOwnMember(group,{pinned:[],memberByGroup:{}},"Sara Camacho"),undefined);
 assert.equal(resolveOwnMember(group,{pinned:[],memberByGroup:{}},"Sara López").id,"b");
 assert.equal(resolveOwnMember(group,prefs,"Different name").id,"a");
 assert.equal(resolveOwnMember({...g,members:[{id:"a",name:"Sara y Mike"}]},{pinned:[],memberByGroup:{}},"Sara Camacho"),undefined);
 assert.equal(reportScope([group],{pinned:[],memberByGroup:{}},"Sara Camacho","","").missing.length,1);
});

test("report year filter includes current year, old and future transaction years",()=>{
 const old={...g,expenses:[{...g.expenses[0],date:"2018-01-01"}],settlements:[{...g.settlements[0],date:"2028-01-01"}]};
 assert.deepEqual(reportYears([old],"2026-12-30","2024"),["2028","2026","2025","2024","2023","2022","2021","2018"]);
 assert.equal(reportYears([],"2027-01-01","2027")[0],"2027");
});
