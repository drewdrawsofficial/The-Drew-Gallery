const {chromium}=require('playwright-core');
const fs=require('fs'),assert=require('assert');
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
 const p=await (await b.newContext()).newPage();
 p.setDefaultTimeout(8000);
 await p.emulateMedia({reducedMotion:'reduce'})
 await p.addInitScript({path:require.resolve('axe-core/axe.min.js')})
 let scans=0,issues=0,incomplete=0
 async function scan(label){
   const result=await p.evaluate(async()=>{
     const {violations,incomplete}=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}})
     return {flags:violations.map(v=>[v.id,v.nodes[0].target,v.nodes[0].failureSummary]),incomplete:incomplete.map(i=>i.id+':'+i.nodes[0].target).join(','),overflow:document.documentElement.scrollWidth-innerWidth}
   })
   scans++;incomplete+=Number(!!result.incomplete)
   if(result.incomplete)console.log('manual',label,result.incomplete)
   if(result.flags.length||result.overflow>1){issues++;console.log(label,JSON.stringify(result))}
 }
 p.on('requestfailed',r=>console.log('network',r.failure()?.errorText, new URL(r.url()).pathname))
 p.on('console',m=>{if(m.type()==='error')console.log('console',m.text().slice(0,140))})
 p.on('pageerror',err=>{throw err});
 const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=','base64');
 let catalog;
 let rows=[],editor=false,layouts=[];
 let renewed=0;await p.context().route('**/*',r=>{
 const u=new URL(r.request().url()),name=u.pathname.slice(1);
 if(r.request().resourceType()==='image')return r.fulfill({body:png,contentType:'image/png'});
 if(name.startsWith('assets/'))return r.fulfill({body:png,contentType:'image/png'});
 if(name==='uploads.json')return r.fulfill({json:[]});
 if(u.host==='gallery.test'){
 return r.fulfill({path:name});
 }
 let json={};
 if(name.includes('published_gallery'))json={...catalog,sections:[...catalog.sections,{id:'album-00000000-0000-0000-0000-000000000000',name:'Test collection',items:[{path:'assets/icon.jpg'}]}]};
 else if(name.includes('gallery_catalog')){
 if(r.request().method()==='PATCH')catalog=r.request().postDataJSON();
 json=[catalog];
 }
 else if(name.includes('gallery_layouts')){
   if(r.request().method()==='POST') layouts=[r.request().postDataJSON()];
   json=layouts;
 }
 else if(name.includes('token')){if(u.search.includes('refresh_token'))renewed++;json={access_token:'a'.repeat(900),refresh_token:'r'.repeat(25),expires_in:3600,token_type:'bearer',user:{id:'test',email:'artist@example.org'}};}
 else if(name.includes('rpc'))json=editor;
 else if(name.includes('list/'))json=r.request().postDataJSON().prefix==='portraits/'?rows:[];
 else if(r.request().method()==='DELETE')rows=[];
 else if(name.endsWith('.webp'))rows.push({name:name.split('/').pop()});
 return r.fulfill({json,headers:{'Access-Control-Allow-Origin':'*'}});
 });
 for(const width of [375]){
 catalog={sections:[{"id":"portraits","name":"Portraits"},{"id":"drawing-portfolio","name":"Drawing Portfolio"},{"id":"paint-portfolio","name":"Paint Portfolio"},{"id":"black-and-white","name":"Black & White"},{"id":"casual-color","name":"Casual Color"},{"id":"events-marketing","name":"Events & Marketing"},{"id":"couples-shoot","name":"Couples Shoot"},{"id":"halloween","name":"Halloween"},{"id":"valentines","name":"Valentines"}],revision:0};
 await p.setViewportSize({width,height:850});


 p.on('console',m=>{if(m.text().includes('Security Policy'))console.log(m.text())})
 const url='https://gallery.test/studio.html',key='drew-studio-session'
 const login=async remember=>{await p.goto(url);await p.fill('#email','test@example.org');await p.fill('#password','private-test-password');await p.setChecked('#remember',remember);await p.click('#signin')}
 editor=true
 await p.goto(url)
 await scan('login')
 await login(false)
 await p.waitForSelector('article')
 await p.setViewportSize({width:320,height:740})
 await scan('Studio narrow')
 await p.click('[data-act=drawer]');await scan('drawer');await p.keyboard.press('Escape')
 await p.setViewportSize({width:1280,height:850})
 for(const theme of ['Light','Midnight','Green']){
   await p.click('[data-act="theme:'+theme+'"]')
   await scan('studio '+theme)
   await p.click('article .caption button');await scan('options '+theme);await p.keyboard.press('Escape')
   await p.click('[data-act=new]');await scan('new '+theme);await p.keyboard.press('Escape')
   await p.click('article .photo');await scan('preview '+theme);await p.keyboard.press('Escape')
   await p.click('[data-act=settings]');await scan('settings '+theme);await p.keyboard.press('Escape')
   await p.click('article .caption button');await p.click('#menu [data-act^="describe:"]');await scan('description '+theme);await p.keyboard.press('Escape')
 }
 await p.setInputFiles('#files',{name:'fake.png',mimeType:'image/png',buffer:Buffer.from('invalid')})
 await p.click('#modal .option');await p.waitForSelector('text=File contents do not match')
 await p.setInputFiles('#files','assets/icon.jpg')
 await p.click('#modal .option');await p.waitForSelector('#modal .batch')
 await scan('upload preview')
 await p.click('#modal [data-act=ok]');await p.waitForSelector('#toast:text-is("Published")')
 assert.equal(rows.length,1)
 await p.reload();await p.waitForSelector('article')
 assert(await p.evaluate(k=>!!sessionStorage[k]&&!localStorage[k],key))
 const q=await p.context().newPage()
 await q.goto(url);await q.waitForSelector('#signin:enabled')
 await p.evaluate(k=>sessionStorage.removeItem(k),key)
 await login(true);await p.waitForSelector('article')
 console.log('session bytes',await p.evaluate(k=>new Blob([localStorage[k]]).size,key))
 assert(await p.evaluate(k=>!localStorage[k].includes('private-test-password'),key))
 await q.reload();await q.waitForSelector('article')
 await q.evaluate(k=>localStorage[k]=JSON.stringify({...JSON.parse(localStorage[k]),expires_at:1}),key)
 await q.reload();await q.waitForSelector('article')
 assert(renewed>0)
 await q.click('[data-act=settings]');await Promise.all([q.waitForNavigation(),q.click('[data-act=logout]')]);await q.waitForSelector('#signin:enabled')
 await p.waitForSelector('#signin:enabled')
 assert(await q.evaluate(k=>!localStorage[k],key))
 await login(true);await p.waitForSelector('article')
 editor=false;await p.reload();await p.waitForSelector('text=Only Drew can access Artist Studio.')
 await p.waitForFunction(k=>!localStorage[k],key)
 await p.waitForTimeout(350)
 console.log('auth passed')
 catalog.sections[0].items=[{path:"assets/portraits/portraits (1).jpg",alt:"Artwork description",star:1}]
 for(const page of ['index','portraits']){
 await p.goto('https://gallery.test/'+page+'.html',{waitUntil:'networkidle'})
 const img=p.locator('img[role=button]').first()
 if(page==='portraits')assert.equal(await img.getAttribute('alt'),'Artwork description')
 await img.focus();await p.keyboard.press('Enter')
 await p.waitForSelector('.lightbox.open')
 await scan(page+' lightbox')
 await p.keyboard.press('ArrowRight');await p.keyboard.press('ArrowLeft')
 await p.keyboard.press('Tab');assert(await p.evaluate(()=>document.activeElement.classList.contains('lightbox-prev')))
 await p.keyboard.press('Shift+Tab');await p.keyboard.press('Shift+Tab')
 assert(await p.evaluate(()=>document.activeElement.classList.contains('lightbox-next')))
 await p.keyboard.press('Escape')
 assert(await img.evaluate(x=>document.activeElement===x))
 await p.keyboard.press('Space');await p.waitForSelector('.lightbox.open');await p.keyboard.press('Escape')
 console.log(page,'passed')
 }
 }
 for(const file of fs.readdirSync('.').filter(n=>n.endsWith('.html')&&n!=='studio.html')){
    await p.goto('https://gallery.test/'+file+(file==='category.html'?'?id=album-00000000-0000-0000-0000-000000000000':''))
    await p.waitForTimeout(90)
    assert(await p.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches))
    await p.keyboard.press('Tab');await p.keyboard.press('Enter');assert(await p.evaluate(()=>document.activeElement.id==='main'),file)
    for(const [width,dark] of [[1280,false],[768,true],[640,false],[320,true]]){
      await p.setViewportSize({width,height:800})
      await p.evaluate(d=>document.documentElement.classList.toggle('dark-mode',d),dark)
      await scan(file+':'+width)
    }
 }
 console.log({scans,issues,incomplete})
 assert.equal(issues,0)
 }finally{await b.close()}
})()
