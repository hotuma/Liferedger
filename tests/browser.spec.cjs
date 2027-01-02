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
