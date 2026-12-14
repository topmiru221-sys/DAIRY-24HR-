// DAIRY 24HR V1.0 actual Chromium WebGL integration and visual test.
// Executed by GitHub Actions; game logic tests run separately.
const {chromium}=require('playwright');
const fs=require('fs');
async function run(){
 fs.mkdirSync('preview/v100/qa',{recursive:true});
 const exe=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium','/usr/bin/chromium-browser'].find(p=>fs.existsSync(p));
 if(!exe)throw Error('Chrome/Chromium is missing');
 const browser=await chromium.launch({headless:true,executablePath:exe,
  args:['--no-sandbox','--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox']});
 const report={},issues=[];
 async function open(name,viewport){
  const page=await browser.newPage({viewport,deviceScaleFactor:1});
  page.on('pageerror',e=>{const item=name+' JS ERROR '+e.stack;issues.push(item);console.error(item);});
  page.on('console',m=>{if(m.type()==='error'){const item=name+' CONSOLE '+m.text();issues.push(item);console.error(item);}});
  page.on('response',r=>{if(r.status()>=400)issues.push(name+' HTTP '+r.status()+' '+r.url())});
  await page.goto('http://127.0.0.1:8021/preview/v100/?qa=1',{waitUntil:'domcontentloaded',timeout:30000});
  await page.waitForFunction(()=>!document.getElementById('beginButton').disabled||!document.getElementById('loadingError').hidden,
   null,{timeout:90000});
  await page.waitForFunction(()=>window.__DAIRY_QA?.().frame>2||!document.getElementById('loadingError').hidden,null,{timeout:40000});
  const ready=await page.evaluate(()=>({frame:window.__DAIRY_QA?.().frame,enabled:!document.getElementById('beginButton').disabled,
   errorHidden:document.getElementById('loadingError').hidden,
   loading:document.getElementById('loadingText').textContent,
   error:document.getElementById('loadingErrorText').textContent}));
  if(!ready.enabled||!ready.errorHidden)throw Error(name+' GLB/scene boot failed '+JSON.stringify(ready));
  await page.locator('#beginButton').click();
  await page.waitForSelector('#storyModal:not([hidden])',{timeout:10000});
  await page.waitForTimeout(1200);
  const first=await page.evaluate(()=>({title:document.getElementById('storyTitle').textContent,
   station:document.getElementById('objectiveLoc').textContent,
   initial:document.getElementById('progressText').textContent,
   canvasSize:[document.getElementById('gameCanvas').width,document.getElementById('gameCanvas').height],
   modelLoaded:document.getElementById('loadingText').textContent}));
  await page.screenshot({path:'preview/v100/qa/'+name+'-prologue.png'});
  report[name]={ready,first};
  if(!first.title.includes('警報'))throw Error(name+' wrong V3.1 prologue '+first.title);
  if(first.canvasSize[0]===0||first.canvasSize[1]===0)throw Error(name+' zero WebGL framebuffer');
  if(!first.modelLoaded.includes('模型已就位'))throw Error(name+' not all GLB loaded');
  return page;
 }
 const desktop=await open('desktop',{width:1280,height:720});
 await desktop.locator('#storyOptions button').first().click();
 await desktop.locator('#nextStory').click();
 await desktop.waitForSelector('#storyModal:not([hidden])',{timeout:10000});
 const after=await desktop.locator('#storyTitle').textContent();
 if(!after.includes('手機先響'))throw Error('Prologue state did not progress '+after);
 await desktop.locator('#storyOptions button').first().click();
 await desktop.locator('#nextStory').click();
 await desktop.waitForTimeout(1000);
 await desktop.locator('#buttonRoute').click();
 await desktop.waitForTimeout(800);
 await desktop.screenshot({path:'preview/v100/qa/desktop-route.png'});
 const routeState=await desktop.evaluate(()=>({
  objective:document.getElementById('objectiveTitle').textContent,
  buttonStory:document.getElementById('buttonStory').textContent,
  promptHidden:document.getElementById('interactPrompt').hidden,
  visibleDialog:!document.getElementById('storyModal').hidden
 }));
 console.log('NAV STATE',JSON.stringify(routeState),'INTERNAL',JSON.stringify(await desktop.evaluate(()=>window.__DAIRY_QA?.())));
 await desktop.locator('#buttonStory').click();
 try{await desktop.waitForSelector('#storyModal:not([hidden])',{timeout:12000});}
 catch(e){
  const afterClick=await desktop.evaluate(()=>({
   objective:document.getElementById('objectiveTitle').textContent,
   promptHidden:document.getElementById('interactPrompt').hidden,
   storyHidden:document.getElementById('storyModal').hidden,
   endingHidden:document.getElementById('endingModal').hidden,
   loadingErrorHidden:document.getElementById('loadingError').hidden,
   buttonStory:document.getElementById('buttonStory').textContent
  }));
  console.error('STORY AFTER CLICK',JSON.stringify(afterClick),'INTERNAL',JSON.stringify(await desktop.evaluate(()=>window.__DAIRY_QA?.())));
  await desktop.screenshot({path:'preview/v100/qa/desktop-route-failure.png'});
  throw e;
 }
 const third=await desktop.locator('#storyTitle').textContent();
 if(!third.includes('通勤路上'))throw Error('3D route or story gate failed '+third);
 await desktop.screenshot({path:'preview/v100/qa/desktop-stage-3.png'});
 report.desktop.third=third;
 await desktop.locator('#closeStory').click();
 await desktop.locator('#buttonMap').click();await desktop.waitForSelector('#mapModal:not([hidden])');
 const mapCount=await desktop.locator('.mapBtn').count();
 if(mapCount<14)throw Error('map missing facilities '+mapCount);
 report.desktop.mapCount=mapCount;
 await desktop.screenshot({path:'preview/v100/qa/desktop-world-map.png'});
 await desktop.locator('#closeMap').click();
 await desktop.evaluate(()=>{window.__DAIRY_QA_TRAVEL('lactating');window.__DAIRY_QA_CAMERA(13,.57);});
 await desktop.waitForTimeout(1000);
 await desktop.screenshot({path:'preview/v100/qa/desktop-animated-Holstein-and-farmer.png'});
 const mobile=await open('mobile',{width:390,height:844});
 const overflow=await mobile.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth+1);
 if(overflow)throw Error('mobile UI overflow');
 report.mobile.overflow=overflow;
 await mobile.locator('#closeStory').click();
 await mobile.screenshot({path:'preview/v100/qa/mobile-world.png'});
 await mobile.evaluate(()=>{window.__DAIRY_QA_TRAVEL('lactating');window.__DAIRY_QA_CAMERA(11,.55);});
 await mobile.waitForTimeout(1200);
 await mobile.screenshot({path:'preview/v100/qa/mobile-animated-Holstein-and-farmer.png'});
 await browser.close();
 fs.writeFileSync('preview/v100/qa/report.json',JSON.stringify(report,null,2));
 if(issues.length){
  fs.writeFileSync('preview/v100/qa/browser-errors.txt',issues.join('\n'));
  throw Error('Console/network/browser errors: '+issues.join(' | ').slice(0,1800));
 }
 console.log('PASS V1.0 real WebGL: 3D GLB assets, V3.1 prologue, player route, 15-station map, mobile');
 console.log(JSON.stringify(report));
}
run().catch(e=>{console.error(e.stack||e);process.exit(1)});
