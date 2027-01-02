const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const html=fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
const source=html.slice(html.indexOf('let db=null'),html.indexOf('const b=',html.indexOf('let db=null')));
function setup(existing,legacy){
 const writes=[];
 const state={version:1,logs:[],rules:[],practice:[]};
 const ctx=vm.createContext({s:state,storage:true,render(){},$:()=>null,localStorage:{getItem:()=>legacy},writes,existing});
 vm.runInContext(source+';openStore=async()=>({});readStore=async()=>existing;compareWrite=async(v)=>{writes.push(v);existing=v;};',ctx);
 return {ctx,writes};
}
const snapshot=JSON.stringify({version:1,logs:[],rules:[],practice:[]});
test('divergent snapshots are never overwritten at startup',async()=>{
 const {ctx,writes}=setup(snapshot,JSON.stringify({version:1,logs:[{id:1}],rules:[],practice:[]}));
 await vm.runInContext('initStore()',ctx);
 assert.equal(writes.length,0);
 assert.equal(vm.runInContext('conflict',ctx),true);
});
test('legacy migration copies without deleting legacy',async()=>{
 const {ctx,writes}=setup(undefined,snapshot);
 await vm.runInContext('initStore()',ctx);
 assert.deepEqual(writes,[snapshot]);
 assert.equal(vm.runInContext('conflict',ctx),false);
});
test('invalid snapshot stops writes',async()=>{
 const {ctx,writes}=setup(undefined,'{}');
 await vm.runInContext('initStore()',ctx);
 assert.equal(writes.length,0);
 assert.equal(vm.runInContext('conflict',ctx),true);
});
