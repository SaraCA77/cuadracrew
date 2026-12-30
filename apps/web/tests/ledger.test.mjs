import test from "node:test";import assert from "node:assert/strict";import {equalSplit,weightedSplit,balances,simplify,parseMoney} from "../src/ledger.ts";
const group={id:'g',members:['a','b','c'].map(id=>({id,name:id})),expenses:[{id:'e',payerId:'a',minor:100,shares:equalSplit(100,['a','b','c'])}],settlements:[]};
test("equal split preserves every peso",()=>assert.deepEqual(equalSplit(100,['a','b','c']).map(x=>x.minor),[34,33,33]));
test("subset split",()=>assert.deepEqual(equalSplit(51,['b','c']).map(x=>x.minor),[26,25]));
test("weighted split preserves total",()=>assert.deepEqual(weightedSplit(101,[{memberId:'a',weight:2},{memberId:'b',weight:1}]).map(x=>x.minor),[67,34]));
test("balances net zero",()=>assert.deepEqual(balances(group),{a:66,b:-33,c:-33}));
test("suggested transfers settle group",()=>{let s=simplify(group);assert.equal(s.length,2);assert.deepEqual(balances({...group,settlements:s}),{a:0,b:0,c:0})});
test("partial settlement",()=>assert.deepEqual(balances({...group,settlements:[{from:'b',to:'a',minor:10}]}),{a:56,b:-23,c:-33}));
test("precision",()=>{assert.equal(parseMoney('10.21','USD'),1021);assert.throws(()=>parseMoney('10.21','COP'));assert.throws(()=>parseMoney('-1','COP'))});
