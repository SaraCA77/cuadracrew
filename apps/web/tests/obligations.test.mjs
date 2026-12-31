import {test} from "node:test";
import assert from "node:assert/strict";
import {dueDate,installments,remainingPrincipal,validatePayment,nextInstallment} from "../src/obligations.ts";
import {reminders} from "../src/planning.ts";
const loan={id:"loan",title:"Crédito",kind:"credit",firstDue:"2027-01-31",months:3,amount:100,openingPrincipal:250,payments:[]};
const payment={id:"payment",period:0,date:"2027-01-31",amount:50,principal:30,extra:false,payerId:"a"};
test("month-end schedules clamp February and preserve the original day",()=>{assert.equal(dueDate(loan.firstDue,1),"2027-02-28");assert.equal(dueDate(loan.firstDue,2),"2027-03-31");assert.equal(dueDate("2028-01-31",1),"2028-02-29")});
test("partial installments and extra principal are separate",()=>{
 assert.equal(validatePayment(loan,payment),true);
 const extra={...payment,id:"extra",amount:70,principal:70,extra:true};
 const partial={...loan,payments:[payment,extra]};
 assert.equal(installments(partial)[0].pending,50);
 assert.equal(remainingPrincipal(partial),150);
 assert.equal(validatePayment(partial,{...payment,amount:51}),false);
 assert.equal(validatePayment(partial,{...payment,extra:true,principal:49}),false);
 assert.equal(validatePayment(partial,{...extra,amount:151,principal:151}),false);
 assert.equal(validatePayment({...loan,kind:"monthly",openingPrincipal:undefined},payment),false);
 assert.equal(nextInstallment({...partial,payments:[...partial.payments,{...payment,principal:20}]}).index,1);
});
test("non-trip scheduled payments generate reminders without trip reminders",()=>{
 const group={id:"g",kind:"Home",name:"Casa",members:[],expenses:[],settlements:[],plan:{proposals:[],tasks:[],obligations:[loan]}};
 assert.deepEqual(reminders(group,"2027-01-25"),[{type:"scheduled",title:"Crédito",days:6}]);
 assert.deepEqual(reminders({...group,closedAt:"2027-01-25"},"2027-01-25"),[]);
 assert.deepEqual(reminders({...group,kind:"Trip"},"2027-01-25"),[]);
});
