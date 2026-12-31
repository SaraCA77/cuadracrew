import {test} from "node:test";
import assert from "node:assert/strict";
import * as front from "../src/groupDeletion.ts";
import * as api from "../../api/src/groupDeletion.ts";
for(const [label,logic] of [["frontend",front],["backend",api]]){
 test(label+": empty group still needs irreversible-delete confirmation",()=>{
  const g={name:"Casa",expenses:[],settlements:[],plan:{tasks:[],proposals:[]}};
  assert.equal(logic.deletionSummary(g).hasRecords,false);
  assert.equal(logic.confirmedGroupDeletion(g,false,false,""),false);
  assert.equal(logic.confirmedGroupDeletion(g,true,false,""),true);
 });
 test(label+": every kind of stored content needs a second check and exact name",()=>{
  for(const data of [{expenses:[{}]},{settlements:[{}]},{plan:{proposals:[{}]}},{plan:{tasks:[{}]}},{plan:{budget:100}},{plan:{paymentDue:"2027-01-01"}},{plan:{obligations:[{payments:[{},{}]}]}},{trip:{destination:"Bogotá"}},{trip:{privateAccommodation:true}}]){
   const g={name:"Casa",...data};
   assert.equal(logic.deletionSummary(g).hasRecords,true);
   assert.equal(logic.confirmedGroupDeletion(g,true,false,"Casa"),false);
   assert.equal(logic.confirmedGroupDeletion(g,true,true,"casa"),false);
   assert.equal(logic.confirmedGroupDeletion(g,true,true,"Casa"),true);
  }
  assert.equal(logic.deletionSummary({plan:{obligations:[{payments:[{},{}]}]}}).payments,2);
 });
}
