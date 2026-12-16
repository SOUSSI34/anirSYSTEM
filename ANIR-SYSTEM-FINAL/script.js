const KEY='ANIR_SYSTEM_FINAL_DATA';
const dailyTasks=[
 {id:'review',title:'مراجعة ما تعلمته',desc:'راجع درساً أو مفهوماً سابقاً',xp:10,skill:'int'},
 {id:'learn',title:'تعلم شيء جديد',desc:'درس جديد في البرمجة أو الإنجليزية',xp:20,skill:'int'},
 {id:'code',title:'تطبيق عملي بالبرمجة',desc:'اكتب كوداً وطبّق ما تعلمته',xp:30,skill:'int'},
 {id:'body',title:'تدريب الجسم',desc:'جري أو تمارين لمدة 30–60 دقيقة',xp:20,skill:'vit'},
 {id:'mind',title:'تطوير العقل',desc:'قراءة أو تعلم مفيد لمدة 15 دقيقة',xp:10,skill:'str'}
];
const mainTasks=[
 'Setup Development Environment','HTML Mastery','CSS Mastery','JavaScript Fundamentals',
 'JavaScript DOM','Git & GitHub','Python Fundamentals','Backend & APIs',
 'Database & Memory','AI Brain','Voice System','ANIR AI — First Release'
];
const bossTasks=['الدراسة 6 أيام هذا الأسبوع','إنجاز مشروع عملي صغير','اجتياز اختبار من 10 أسئلة','شرح الكود الذي كتبته'];
const today=()=>new Date().toISOString().slice(0,10);
const week=()=>{const d=new Date();const t=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()));t.setUTCDate(t.getUTCDate()+4-(t.getUTCDay()||7));const y=new Date(Date.UTC(t.getUTCFullYear(),0,1));return `${t.getUTCFullYear()}-${Math.ceil((((t-y)/86400000)+1)/7)}`};
function fresh(){return {xp:0,streak:0,lastDoneDate:null,dailyDate:today(),dailyDone:[],mainDone:[],bossWeek:week(),bossDone:[],bossRewarded:false,skill:{str:1,agi:1,vit:1,int:1}}}
let state=load();
function load(){try{const s=JSON.parse(localStorage.getItem(KEY));return s&&typeof s==='object'?{...fresh(),...s,skill:{...fresh().skill,...s.skill}}:fresh()}catch{return fresh()}}
function save(){localStorage.setItem(KEY,JSON.stringify(state))}
function resetPeriods(){if(state.dailyDate!==today()){state.dailyDate=today();state.dailyDone=[]}if(state.bossWeek!==week()){state.bossWeek=week();state.bossDone=[];state.bossRewarded=false}}
function rank(x){return x>=1000?'S':x>=800?'A':x>=600?'B':x>=400?'C':x>=200?'D':'E'}
function level(x){return Math.floor(x/100)+1}
function toast(msg){const el=document.getElementById('toast');el.textContent=msg;el.classList.add('show');clearTimeout(window.toastTimer);window.toastTimer=setTimeout(()=>el.classList.remove('show'),2300)}
function updateStreak(){const t=today();if(state.lastDoneDate===t)return;if(state.lastDoneDate){const prev=new Date(state.lastDoneDate+'T00:00:00');prev.setDate(prev.getDate()+1);state.streak=prev.toISOString().slice(0,10)===t?state.streak+1:1}else state.streak=1;state.lastDoneDate=t}
function changeDaily(id,checked){const task=dailyTasks.find(x=>x.id===id);if(!task)return;const had=state.dailyDone.includes(id);if(checked&&!had){state.dailyDone.push(id);state.xp+=task.xp;state.skill[task.skill]++;updateStreak();toast(`أحسنت! +${task.xp} XP`)}else if(!checked&&had){state.dailyDone=state.dailyDone.filter(x=>x!==id);state.xp=Math.max(0,state.xp-task.xp);state.skill[task.skill]=Math.max(1,state.skill[task.skill]-1);toast('تم إلغاء المهمة')}save();render()}
function changeMain(i,checked){const had=state.mainDone.includes(i);if(checked&&!had){state.mainDone.push(i);state.xp+=100;state.skill.int++;toast('مهمة رئيسية مكتملة! +100 XP')}else if(!checked&&had){state.mainDone=state.mainDone.filter(x=>x!==i);state.xp=Math.max(0,state.xp-100);state.skill.int=Math.max(1,state.skill.int-1)}save();render()}
function changeBoss(i,checked){const had=state.bossDone.includes(i);if(checked&&!had)state.bossDone.push(i);if(!checked&&had)state.bossDone=state.bossDone.filter(x=>x!==i);if(state.bossDone.length===4&&!state.bossRewarded){state.xp+=300;state.bossRewarded=true;toast('Boss Fight complete! +300 XP')}else if(state.bossDone.length<4&&state.bossRewarded){state.xp=Math.max(0,state.xp-300);state.bossRewarded=false}save();render()}
function render(){resetPeriods();const x=state.xp,l=level(x),within=x%100;document.getElementById('rank').textContent=rank(x)+'-RANK';document.getElementById('level').textContent=`LEVEL ${String(l).padStart(2,'0')}`;document.getElementById('xpLabel').textContent=`${within} / 100 XP`;document.getElementById('levelBar').style.width=within+'%';document.getElementById('totalXP').textContent=x;document.getElementById('statLevel').textContent=l;document.getElementById('streak').textContent=state.streak;document.getElementById('completedCount').textContent=state.dailyDone.length+state.mainDone.length;document.getElementById('todayDate').textContent=new Date().toLocaleDateString('ar-MA',{weekday:'long',year:'numeric',month:'long',day:'numeric'});
 document.getElementById('dailyList').innerHTML=dailyTasks.map(t=>`<label class="quest ${state.dailyDone.includes(t.id)?'done':''}"><input type="checkbox" data-daily="${t.id}" ${state.dailyDone.includes(t.id)?'checked':''}><span class="quest-info"><strong>${t.title}</strong><small>${t.desc}</small></span><span class="reward">+${t.xp} XP</span></label>`).join('');
 document.getElementById('mainCounter').textContent=`${state.mainDone.length} / ${mainTasks.length}`;document.getElementById('mainList').innerHTML=mainTasks.map((t,i)=>`<label class="quest ${state.mainDone.includes(i)?'done':''}"><input type="checkbox" data-main="${i}" ${state.mainDone.includes(i)?'checked':''}><span class="quest-info"><strong>${String(i+1).padStart(2,'0')}. ${t}</strong><small>أنجز هذه المرحلة لإكمال رحلتك</small></span><span class="reward">+100 XP</span></label>`).join('');
 document.getElementById('bossList').innerHTML=bossTasks.map((t,i)=>`<label class="boss-item"><input type="checkbox" data-boss="${i}" ${state.bossDone.includes(i)?'checked':''}>${t}</label>`).join('');document.getElementById('bossReward').textContent=`${state.bossDone.length} / 4`;document.getElementById('bossStatus').textContent=state.bossRewarded?'تم هزيمة الزعيم!':'لم يكتمل التحدي بعد';
 const skills=[['str','القوة','تمارين وتحديات'],['agi','الرشاقة','الحركة والرياضة'],['vit','الحيوية','الصحة واللياقة'],['int','الذكاء','التعلم والبرمجة']];document.getElementById('skillsList').innerHTML=skills.map(([k,n,d])=>`<div class="skill"><strong>${n} · ${state.skill[k]}</strong><small>${d}</small><div class="progress"><span style="width:${Math.min(100,state.skill[k]*5)}%"></span></div></div>`).join('');
 const achievements=[['🌱','البداية','أكمل أول مهمة',state.xp>0],['⚡','مئة XP','اجمع 100 XP',state.xp>=100],['🔥','الاستمرارية','سجّل سلسلة 3 أيام',state.streak>=3],['🏆','رتبة D','بلوغ 200 XP',state.xp>=200],['👑','رتبة S','بلوغ 1000 XP',state.xp>=1000],['⚔️','قاتل الزعيم','أكمل Boss Fight',state.bossRewarded]];document.getElementById('achievementList').innerHTML=achievements.map(([ico,n,d,ok])=>`<div class="achievement ${ok?'':'locked'}"><div class="symbol">${ico}</div><strong>${n}</strong><small>${d}</small></div>`).join('');
 save()}
document.addEventListener('change',e=>{const t=e.target;if(t.dataset.daily)changeDaily(t.dataset.daily,t.checked);if(t.dataset.main!==undefined)changeMain(Number(t.dataset.main),t.checked);if(t.dataset.boss!==undefined)changeBoss(Number(t.dataset.boss),t.checked)});
document.getElementById('backupBtn').addEventListener('click',()=>{const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='ANIR-SYSTEM-backup.json';a.click();URL.revokeObjectURL(a.href);toast('تم تجهيز النسخة الاحتياطية')});
document.getElementById('restoreBtn').addEventListener('click',()=>document.getElementById('restoreInput').click());
document.getElementById('restoreInput').addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;try{const data=JSON.parse(await f.text());if(typeof data.xp!=='number'||!Array.isArray(data.dailyDone))throw Error();state={...fresh(),...data,skill:{...fresh().skill,...data.skill}};save();render();toast('تم استيراد بياناتك بنجاح')}catch{toast('ملف النسخة الاحتياطية غير صالح')}e.target.value=''});
render();
if('serviceWorker' in navigator && location.protocol.startsWith('http'))window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
