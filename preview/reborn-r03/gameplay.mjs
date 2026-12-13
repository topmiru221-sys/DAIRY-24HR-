// DAIRY 24HR REBORN — independent day loop and dairy-life simulation.
// Pure JavaScript; no old project imports and no database.
export const QUESTS=Object.freeze([
 {id:'feed',title:'為牛群準備早晨飼料',icon:'🌾',location:'飼料調製台'},
 {id:'brush',title:'幫小花刷毛，增進感情',icon:'🪮',location:'牛群小花園'},
 {id:'milk',title:'完成本日榨乳工作',icon:'🥛',location:'手作榨乳間'},
 {id:'market',title:'把鮮奶送往交流市集',icon:'🧺',location:'乳香小市集'}
]);
export const LOCATIONS=Object.freeze([
 {id:'feed',x:-15,z:7,icon:'🌾',label:'TMR 調製台',action:'調製飼料'},
 {id:'brush',x:-15,z:-8,icon:'🐄',label:'小花的牛欄',action:'幫小花刷毛'},
 {id:'milk',x:-5,z:6,icon:'🥛',label:'榨乳小屋',action:'榨乳'},
 {id:'market',x:19,z:14,icon:'🧺',label:'乳香小市集',action:'交付鮮奶'},
 {id:'mei',x:10,z:-1,icon:'💬',label:'牧場夥伴 阿禾',action:'聊天'},
 {id:'elder',x:25,z:8,icon:'💬',label:'市集老闆 惠子',action:'聊天'},
 {id:'windmill',x:27,z:-23,icon:'💨',label:'山坡風車',action:'看看風景'},
 {id:'rest',x:11,z:-11,icon:'🏡',label:'我的牧場小屋',action:'休息一下'},
 {id:'xiaokui',x:18,z:20,icon:'💬',label:'花草店員 小葵',action:'聊天'}
]);
export function createState(){
 return {day:1,minute:6*60,daySpeed:8,coins:80,energy:100,
  milk:0,mood:64,friendship:0,weather:'晴',completed:[],
  actions:{},history:[],notice:'早安！今天也要照顧好牧場的乳牛。',dailyReport:null};
}
export function clockText(minute){
 const m=((Math.floor(minute)%1440)+1440)%1440;
 return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
}
export function questProgress(state){
 const done=QUESTS.filter(q=>state.completed.includes(q.id)).length;
 const current=QUESTS.find(q=>!state.completed.includes(q.id))||null;
 return {done,total:QUESTS.length,current,allDone:!current};
}
export function currentPhase(state){
 const hour=state.minute/60;
 return hour<5?'深夜':hour<9?'清晨':hour<12?'上午':hour<17?'午後':hour<19?'黃昏':hour<22?'夜晚':'深夜';
}
export function perform(state,id){
 const done=x=>state.completed.includes(x);
 const finish=x=>{if(!done(x))state.completed.push(x);};
 const result={ok:false,text:'附近還沒有可以互動的事情。',kind:id};
 if(id==='feed'){
  if(state.actions.feed){result.text='飼槽已經裝滿囉，乳牛正在慢慢享用早餐。';return result;}
  if(state.energy<7){result.text='體力不足，先到家門口休息一下吧。';return result;}
  state.energy-=7;state.actions.feed=true;state.mood=Math.min(100,state.mood+8);
  finish('feed');result.ok=true;result.text='🌾 新鮮的 TMR 已經送到飼槽，小花開心地吃了起來！';
 }else if(id==='brush'){
  if(state.actions.brush){result.text='小花今天已經刷得亮晶晶了！';return result;}
  if(state.energy<5){result.text='先休息一下，再陪小花玩吧。';return result;}
  state.energy-=5;state.actions.brush=true;state.friendship+=12;state.mood=Math.min(100,state.mood+12);
  finish('brush');result.ok=true;result.text='💗 小花舒服地搖搖尾巴，好感度 +12！';
 }else if(id==='milk'){
  if(state.actions.milk){result.text='今天的榨乳完成了，乳牛可以好好休息。';return result;}
  if(!state.actions.feed){result.text='先準備好飼料，再安排早班榨乳吧。';return result;}
  if(state.energy<12){result.text='榨乳需要體力，先回家休息一下吧。';return result;}
  state.energy-=12;state.actions.milk=true;
  const produce=4+(state.actions.brush?2:0);state.milk+=produce;
  finish('milk');result.ok=true;result.text='🥛 順利收集 '+produce+' 瓶鮮奶！'+(state.actions.brush?' 小花今天心情特別好。':'');
 }else if(id==='market'){
  if(state.milk<1){result.text='籃子裡還沒有鮮奶，先完成榨乳吧。';return result;}
  const revenue=state.milk*28,amount=state.milk;state.coins+=revenue;state.milk=0;
  finish('market');result.ok=true;result.text='🧺 市集賣出 '+amount+' 瓶鮮奶，獲得 '+revenue+' 枚牧場幣！';
 }else if(id==='mei'){
  state.friendship+=2;result.ok=true;result.text=[
   '👩 阿禾：「記得先餵牛再榨乳，牠們今天看起來很有精神呢！」',
   '👩 阿禾：「這裡每天都不太一樣。最棒的是早晨的牛舍香氣。」',
   '👩 阿禾：「我幫你注意牛群，你去市集散散步吧！」'
  ][(state.day+Math.floor(state.minute/100))%3];
 }else if(id==='elder'){
  result.ok=true;result.text='🧓 惠子：「新鮮牛乳最受歡迎！今天市集的鄰居們都在等著呢。」';
 }else if(id==='windmill'){
  result.ok=true;result.text='🌬️ 山風吹過乳香谷，風車輕輕轉動。這裡的夕陽最漂亮了。';
 }else if(id==='xiaokui'){
  result.ok=true;result.text='🌷 小葵：「今天的花很漂亮！乳牛們最喜歡在開花的草地旁散步。」';
 }else if(id==='rest'){
  state.energy=Math.min(100,state.energy+35);result.ok=true;result.text='🏡 在小木屋歇了一會，體力恢復 35。';
 }
 if(result.ok){state.notice=result.text;state.history.push({day:state.day,minute:Math.floor(state.minute),id});}
 return result;
}
export function advance(state,seconds){
 if(!Number.isFinite(seconds)||seconds<=0)return null;
 state.minute+=Math.min(seconds,.1)*state.daySpeed;
 if(state.minute<1440)return null;
 const previous={day:state.day,done:questProgress(state).done,revenue:state.coins,friendship:state.friendship};
 state.day++;state.minute=state.minute-1440;
 state.energy=Math.min(100,state.energy+52);
 state.mood=Math.max(45,Math.min(100,state.mood+4));
 state.actions={};state.completed=[];
 state.weather=(state.day%6===0)?'多雲':(state.day%4===0)?'微風':'晴';
 state.dailyReport=previous;
 state.notice='🌅 第 '+state.day+' 天早晨！乳牛們又開始了新的一天。';
 return {newDay:true,report:previous};
}
export function percent(n,max){return Math.max(0,Math.min(100,Math.round(n/max*100)));}
