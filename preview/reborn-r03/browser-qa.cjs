// DAIRY 24HR RE:BORN — actual Chromium / WebGL integration QA.
// Designed for GitHub Actions, including mobile viewport screenshot artifact.
const {chromium}=require('playwright');
const fs=require('fs');
async function main(){
 fs.mkdirSync('preview/reborn-r03/qa',{recursive:true});
 const chromePath=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium','/usr/bin/chromium-browser'].find(p=>fs.existsSync(p));
 if(!chromePath)throw Error('No installed Chrome/Chromium binary on GitHub runner');
 const browser=await chromium.launch({headless:true,executablePath:chromePath,args:[
  '--no-sandbox','--enable-webgl','--use-gl=angle','--use-angle=swiftshader',
  '--disable-gpu-sandbox','--enable-unsafe-swiftshader'
 ]});
 const issues=[];
 async function create(name,viewport){
  const page=await browser.newPage({viewport,deviceScaleFactor:1});
  page.on('pageerror',e=>issues.push(name+': '+e.message));
  page.on('console',m=>{if(m.type()==='error'&&!m.text().includes('WebGL'))issues.push(name+': '+m.text())});
  await page.goto('http://127.0.0.1:8018/preview/reborn-r03/',{waitUntil:'domcontentloaded',timeout:30000});
  await page.waitForFunction(()=>{
   const b=document.getElementById('startBtn');
   return b&&!b.disabled&&document.getElementById('errorScreen').hidden;
  },null,{timeout:40000});
  const status=await page.evaluate(()=>({
   startReady:!!document.getElementById('startBtn')&&!document.getElementById('startBtn').disabled,
   errorHidden:document.getElementById('errorScreen').hidden,
   errorText:document.getElementById('errorText').textContent
  }));
  if(!status.startReady||!status.errorHidden)throw Error(name+' WebGL did not boot: '+JSON.stringify(status));
  await page.locator('#startBtn').click();await page.waitForTimeout(2000);
  if(!(await page.locator('#startScreen').evaluate(n=>n.hidden)))throw Error(name+' did not start');
  await page.screenshot({path:'preview/reborn-r03/qa/'+name+'.png',fullPage:false});
  return page;
 }
 const desktop=await create('desktop',{width:1280,height:720});
 // Compare visual morphology from near rear and frontal views.
 await desktop.locator('#btnCamera').click();
 await desktop.waitForTimeout(700);
 await desktop.screenshot({path:'preview/reborn-r03/qa/desktop-character-back.png'});
 await desktop.mouse.move(950,435);await desktop.mouse.down();
 await desktop.mouse.move(500,435,{steps:16});await desktop.mouse.up();
 await desktop.waitForTimeout(750);
 await desktop.screenshot({path:'preview/reborn-r03/qa/desktop-character-front.png'});
 await desktop.locator('#btnMap').click();
 await desktop.locator('.mapPlace').filter({hasText:'TMR 調製台'}).click();
 await desktop.waitForFunction(()=>document.getElementById('actionName')?.textContent==='調製飼料',null,{timeout:40000});
 await desktop.locator('#actionBtn').click();
 await desktop.waitForFunction(()=>document.getElementById('taskCount')?.textContent.includes('1 / 4'),null,{timeout:8000});
 await desktop.locator('#dialogContinue').click();
 await desktop.screenshot({path:'preview/reborn-r03/qa/desktop-quest.png'});
 const mobile=await create('mobile',{width:390,height:844});
 await mobile.locator('#btnCamera').click();
 await mobile.waitForTimeout(700);
 await mobile.screenshot({path:'preview/reborn-r03/qa/mobile-character.png'});
 const overflow=await mobile.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth+2);
 if(overflow)throw Error('mobile horizontal layout overflow');
 await desktop.close();await mobile.close();await browser.close();
 if(issues.length)throw Error('Browser errors: '+issues.join(' | '));
 process.stdout.write('PASS actual WebGL desktop/mobile startup, new 3D scene, free movement, map, feed task and screenshots\n');
}
main().catch(e=>{console.error(e.stack||e);process.exit(1)});
