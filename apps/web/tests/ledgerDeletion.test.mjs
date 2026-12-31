import {test} from "node:test";
import assert from "node:assert/strict";
import {deleteLedgerEntries,selectedIds,toggleIds} from "../src/ledgerDeletion.ts";
import {balances} from "../src/ledger.ts";
const g={id:"g",name:"Trip",kind:"Trip",currency:"COP",revision:5,members:[{id:"a",name:"A"},{id:"b",name:"B"}],expenses:[{id:"x",payerId:"a",minor:100,shares:[{memberId:"a",minor:50},{memberId:"b",minor:50}]},{id:"y",payerId:"b",minor:80,shares:[{memberId:"a",minor:40},{memberId:"b",minor:40}]}],settlements:[{id:"p",from:"b",to:"a",minor:10}]};
test("remove multiple selected expenses, preserving payments, group and revision",()=>{const d=deleteLedgerEntries(g,"expenses",["x","unknown"]);assert.deepEqual(d.expenses.map(x=>x.id),["y"]);assert.deepEqual(d.settlements,g.settlements);assert.equal(d.revision,5);assert.equal(g.expenses.length,2);assert.deepEqual(balances(d),{a:-50,b:50})});
test("delete all expenses and liquidations separately",()=>{const d=deleteLedgerEntries(g,"expenses",g.expenses.map(x=>x.id));assert.equal(d.expenses.length,0);assert.equal(d.settlements.length,1);const settled=deleteLedgerEntries(g,"settlements",["p"]);assert.deepEqual(settled.expenses,g.expenses);assert.deepEqual(balances(settled),{a:10,b:-10})});
test("selection persists between pages and excludes stale IDs",()=>{assert.deepEqual(toggleIds(["a"],["b","c"],true),["a","b","c"]);assert.deepEqual(toggleIds(["a","b","c"],["b"],false),["a","c"]);assert.deepEqual(selectedIds(["a","b"],["a","stale"]),["a"])});
test("closed groups cannot be edited",()=>assert.throws(()=>deleteLedgerEntries({...g,closedAt:"2026-12-30"},"expenses",["x"])));
