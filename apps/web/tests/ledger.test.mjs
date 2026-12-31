import test from "node:test";import assert from "node:assert/strict";import {equalSplit,weightedSplit,balances,simplify,parseMoney} from "../src/ledger.ts";
const group={id:'g',members:['a','b','c'].map(id=>({id,name:id})),expenses:[{id:'e',payerId:'a',minor:100,shares:equalSplit(100,['a','b','c'])}],settlements:[]};
test("equal split preserves every peso",()=>assert.deepEqual(equalSplit(100,['a','b','c']).map(x=>x.minor),[34,33,33]));
test("subset split",()=>assert.deepEqual(equalSplit(51,['b','c']).map(x=>x.minor),[26,25]));
test("weighted split preserves total",()=>assert.deepEqual(weightedSplit(101,[{memberId:'a',weight:2},{memberId:'b',weight:1}]).map(x=>x.minor),[67,34]));
test("balances net zero",()=>assert.deepEqual(balances(group),{a:66,b:-33,c:-33}));
test("suggested transfers settle group",()=>{let s=simplify(group);assert.equal(s.length,2);assert.deepEqual(balances({...group,settlements:s}),{a:0,b:0,c:0})});
test("partial settlement",()=>assert.deepEqual(balances({...group,settlements:[{from:'b',to:'a',minor:10}]}),{a:56,b:-23,c:-33}));
test("precision",()=>{assert.equal(parseMoney('10.21','USD'),1021);assert.throws(()=>parseMoney('10.21','COP'));assert.throws(()=>parseMoney('-1','COP'))});

import {paymentBalances,paymentUnits} from "../src/ledger.ts";
import {validPaymentTeams,aggregatePaymentBalances,validTeamSettlement} from "../../api/src/paymentTeams.ts";
test("12 people, two payment teams and a payer: shares stay individual, external transfers settle",()=>{
 const members=Array.from({length:12},(_,i)=>({id:String(i),name:"Member "+i}));
 for(const i of [1,2])members[i].paymentTeam={leadId:"1",name:"Couple"};
 for(const i of [3,4,5])members[i].paymentTeam={leadId:"4",name:"Family"};
 const shares=equalSplit(1200000,members.map(m=>m.id));
 const g={members,expenses:[{payerId:"0",minor:1200000,shares}],settlements:[]};
 assert.equal(paymentUnits(g).length,9);
 assert.equal(paymentBalances(g)["1"],-200000);assert.equal(paymentBalances(g)["4"],-300000);
 assert.equal(balances(g)["2"],-100000);
 assert.equal(validPaymentTeams(members),true);
 assert.equal(validTeamSettlement(members,{from:"2",to:"0"}),false);
 const partial={...g,settlements:[{from:"1",to:"0",minor:100000,teamPayment:true}]};
 assert.equal(paymentBalances(partial)["1"],-100000);
 const transfers=simplify(partial);
 assert.ok(transfers.every(s=>!["2","3","5"].includes(s.from)));
 const settled={...partial,settlements:[...partial.settlements,...transfers]};
 assert.ok(Object.values(paymentBalances(settled)).every(n=>n===0));
 assert.deepEqual(Object.fromEntries(aggregatePaymentBalances(members,new Map(Object.entries(balances(g))))),paymentBalances(g));
 assert.equal(validPaymentTeams(members.filter(m=>m.id!=="4")),false);
});
import {equalUnitSplit} from "../src/ledger.ts";
test("equal per team differs from equal per person and preserves every peso",()=>{
 const members=[{id:"a",name:"A",paymentTeam:{leadId:"a",name:"Couple"}},{id:"b",name:"B",paymentTeam:{leadId:"a",name:"Couple"}},{id:"c",name:"C"}];
 assert.deepEqual(equalUnitSplit({members},101,["a","b","c"]),[{memberId:"a",minor:26},{memberId:"b",minor:25},{memberId:"c",minor:50}]);
 assert.equal(equalUnitSplit({members},1,["a","b","c"]).reduce((n,x)=>n+x.minor,0),1);
});
