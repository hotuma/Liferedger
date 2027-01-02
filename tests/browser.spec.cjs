const {test,expect}=require('@playwright/test');
const url='http://127.0.0.1:8765/index.html';
test('record persistence and offline restart',async({page,context})=>{
 await page.goto(url);
 await expect(page.locator('#draft')).toBeVisible();
 await page.evaluate(async()=>{await navigator.serviceWorker.ready});
 await page.locator('#draft').fill('Synthetic browser test');
 await page.locator('[data-a="save"]').click();
 await expect(page.getByText('記録しました',{exact:true})).toBeVisible();
 await page.reload();
 await expect(page.getByText('1 件',{exact:true})).toBeVisible();
 const saved=await page.evaluate(()=>new Promise((resolve,reject)=>{const q=indexedDB.open('life-ledger',1);q.onerror=()=>reject(q.error);q.onsuccess=()=>{const db=q.result;const g=db.transaction('state').objectStore('state').get('current');g.onsuccess=()=>{resolve(JSON.parse(g.result));db.close()};g.onerror=()=>reject(g.error)}}));
 expect(saved.logs[0].text).toBe('Synthetic browser test');
 await page.reload();
 await page.evaluate(async()=>{await navigator.serviceWorker.ready});
 await context.setOffline(true);
 await page.reload();
 await expect(page.getByText('1 件',{exact:true})).toBeVisible();
});

test('migrate an existing legacy record without deleting its source',async({page})=>{
 await page.addInitScript(()=>{
  if(sessionStorage.getItem('seeded'))return;
  localStorage.setItem('ll41',JSON.stringify({version:1,logs:[{id:'legacy',date:'2026-12-31',raw:'Synthetic legacy',text:'Synthetic legacy',type:'未分類',cat:'その他'}],rules:[],active:null,practice:[],dict:[],draft:'',raw:'',last:'',cue:'',wizard:{ids:[],hyp:'',titles:['','','']}}));
  sessionStorage.setItem('seeded','1');
 });
 await page.goto(url);
 await expect(page.getByText('1 件',{exact:true})).toBeVisible();
 const result=await page.evaluate(()=>new Promise((resolve,reject)=>{const q=indexedDB.open('life-ledger',1);q.onerror=()=>reject(q.error);q.onsuccess=()=>{const db=q.result;const g=db.transaction('state').objectStore('state').get('current');g.onsuccess=()=>{resolve({indexed:g.result,legacy:localStorage.getItem('ll41')});db.close()};g.onerror=()=>reject(g.error)}}));
 expect(result.indexed).toBe(result.legacy);
 expect(JSON.parse(result.indexed).logs[0].id).toBe('legacy');
});

test('backup export and restore round trip',async({page})=>{
 await page.goto(url);
 await page.locator('#draft').fill('Synthetic backup record');
 await page.locator('[data-a="save"]').click();
 await expect(page.getByText('記録しました',{exact:true})).toBeVisible();
 await page.locator('[data-a="settings"]').click();
 const downloading=page.waitForEvent('download');
 await page.locator('[data-a="export"]').click();
 const download=await downloading;
 const file=await download.path();
 const backup=JSON.parse(require('node:fs').readFileSync(file,'utf8'));
 expect(backup.logs[0].text).toBe('Synthetic backup record');
 await page.locator('[data-a="record"]').click();
 await page.locator('#draft').fill('Synthetic second record');
 await page.locator('[data-a="save"]').click();
 await expect(page.getByText('2 件',{exact:true})).toBeVisible();
 await page.locator('[data-a="settings"]').click();
 page.once('dialog',d=>d.accept());
 await page.locator('#restore').setInputFiles({name:'backup.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(backup))});
 await expect(page.getByText('復元しました',{exact:true})).toBeVisible();
 await page.reload();
 await page.locator('[data-a="record"]').click();
 await expect(page.getByText('1 件',{exact:true})).toBeVisible();
});
test('invalid restore preserves current records',async({page})=>{
 await page.goto(url);
 await page.locator('#draft').fill('Synthetic protected record');
 await page.locator('[data-a="save"]').click();
 await expect(page.getByText('記録しました',{exact:true})).toBeVisible();
 await page.locator('[data-a="settings"]').click();
 await page.locator('#restore').setInputFiles({name:'invalid.json',mimeType:'application/json',buffer:Buffer.from('{}')});
 await expect(page.getByText(/復元できませんでした/)).toBeVisible();
 await page.reload();
 await page.locator('[data-a="record"]').click();
 await expect(page.getByText('1 件',{exact:true})).toBeVisible();
});

test('rescue export retains working and indexed snapshots when legacy read fails',async({page})=>{
 await page.goto(url);
 await page.locator('#draft').fill('Synthetic rescue record');
 await page.locator('[data-a="save"]').click();
 await expect(page.getByText('記録しました',{exact:true})).toBeVisible();
 await page.locator('[data-a="settings"]').click();
 await page.evaluate(()=>{Storage.prototype.getItem=function(){throw Error('synthetic read failure')}});
 page.on('dialog',d=>d.accept());
 const downloading=page.waitForEvent('download');
 await page.locator('[data-a="rescue"]').click();
 const file=await (await downloading).path();
 const rescue=JSON.parse(require('node:fs').readFileSync(file,'utf8'));
 expect(rescue.format).toBe('life-ledger-rescue-v1');
 expect(rescue.errors.legacy).toContain('synthetic read failure');
 expect(JSON.parse(rescue.indexed).logs[0].text).toBe('Synthetic rescue record');
 expect(JSON.parse(rescue.working).logs[0].text).toBe('Synthetic rescue record');
});

test('explicit rescue recovery preserves pre-recovery snapshot',async({page})=>{
 await page.goto(url);
 await page.locator('#draft').fill('Synthetic original');
 await page.locator('[data-a="save"]').click();
 await expect(page.getByText('記録しました',{exact:true})).toBeVisible();
 await page.locator('[data-a="settings"]').click();
 const downloading=page.waitForEvent('download');
 await page.locator('[data-a="rescue"]').click();
 const bundle=JSON.parse(require('node:fs').readFileSync(await (await downloading).path(),'utf8'));
 const selected=JSON.parse(bundle.indexed);
 selected.logs[0].text='Synthetic recovered';
 bundle.indexed=JSON.stringify(selected);
 await page.locator('#rescue-choice').selectOption('indexed');
 page.once('dialog',d=>d.accept());
 await page.locator('#rescue-restore').setInputFiles({name:'rescue.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(bundle))});
 await expect(page.getByText('救出データを復旧しました',{exact:true})).toBeVisible();
 const before=await page.evaluate(()=>new Promise((resolve,reject)=>{const q=indexedDB.open('life-ledger',1);q.onerror=()=>reject(q.error);q.onsuccess=()=>{const db=q.result;const g=db.transaction('state').objectStore('state').get('before-recovery');g.onsuccess=()=>{resolve(JSON.parse(g.result));db.close()};g.onerror=()=>reject(g.error)}}));
 expect(JSON.parse(before.indexed).logs[0].text).toBe('Synthetic original');
 await page.reload();
 await page.getByRole('button',{name:'振り返り',exact:true}).click();
 await expect(page.getByText('Synthetic recovered',{exact:true})).toBeVisible();
});

test('approved service worker update preserves saved record',async({page})=>{
 const fs=require('node:fs');
 const swPath=require('node:path').resolve(__dirname,'../sw.js');
 const original=fs.readFileSync(swPath,'utf8');
 await page.goto(url);
 await expect(page.locator('#draft')).toBeVisible();
 await page.evaluate(async()=>{await navigator.serviceWorker.ready});
 await expect.poll(()=>page.evaluate(()=>!!navigator.serviceWorker.controller)).toBe(true);
 await page.locator('#draft').fill('Synthetic update record');
 await page.locator('[data-a="save"]').click();
 await expect(page.getByText('記録しました',{exact:true})).toBeVisible();
 try{
  fs.writeFileSync(swPath,original.replace(/life-ledger-413-preview2/g,'life-ledger-413-test-update'));
  await page.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration();await r.update()});
  const button=page.getByRole('button',{name:'保存して更新',exact:true});
  await expect(button).toBeVisible({timeout:15000});
  page.once('dialog',d=>d.dismiss());
  await button.click();
  await expect(button).toBeVisible();
  expect(await page.evaluate(async()=>!!(await navigator.serviceWorker.getRegistration()).waiting)).toBe(true);
  page.once('dialog',d=>d.accept());
  await Promise.all([page.waitForEvent('framenavigated',{predicate:f=>f===page.mainFrame()}),button.click()]);
  await expect(page.getByText('1 件',{exact:true})).toBeVisible();
  expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('ll41')).logs[0].text)).toBe('Synthetic update record');
 }finally{fs.writeFileSync(swPath,original)}
});
