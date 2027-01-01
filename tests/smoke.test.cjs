const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const root=path.join(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
test('required PWA assets exist',()=>{
 for(const f of ['index.html','manifest.json','sw.js','icon-180.png','icon-192.png','icon-512.png']) assert.ok(fs.statSync(path.join(root,f)).size>0,f);
});
test('manifest uses relative project paths',()=>{
 const m=JSON.parse(read('manifest.json'));
 assert.equal(m.display,'standalone');
 assert.equal(m.scope,'./');
 assert.ok(m.start_url.startsWith('./'));
 for(const i of m.icons) assert.ok(fs.existsSync(path.join(root,i.src)));
});
test('JavaScript syntax',()=>{
 const html=read('index.html');
 const scripts=[...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)];
 assert.ok(scripts.length);
 for(const s of scripts) new vm.Script(s[1]);
 new vm.Script(read('sw.js'));
});
