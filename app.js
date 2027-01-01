{
const $=s=>document.querySelector(s),app=$('#app');
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const norm=s=>s.toLowerCase().replace(/ё/g,'е').replace(/[^а-яa-z0-9\s-]/g,' ').split(/\s+/).filter(Boolean);
const STEPS=[['повтори','Повтори','Послушай фразу и скажи её вслух'],['начни','Продолжи','Начало уже есть, конец придумай сам'],['ответь','Ответь','Ответь на вопрос полной фразой'],['диалог','Поговори','Разыграй разговор по ролям'],['расскажи','Расскажи','Говори сам, по плану']];
const DEF={k:5,code:'',done:{},words:0,best:{},sheet:''};
let M={...DEF};try{M={...DEF,...JSON.parse(localStorage.zagovori||'{}')}}catch{}
const save=()=>{try{localStorage.zagovori=JSON.stringify(M)}catch{}};
let V={v:'home'},T=window.TASKS,rec=null,tick=0,note='';
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
let micOff=!SR;

// ---------- голос ----------
const say=t=>{try{const S=speechSynthesis;S.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='ru-RU';u.rate=.85;const v=S.getVoices().find(v=>/^ru/i.test(v.lang));if(v)u.voice=v;S.speak(u)}catch{}};
const canSay='speechSynthesis'in window;
function stop(){clearInterval(tick);const r=rec;rec=null;if(r){r.on=0;try{r.r.stop()}catch{}}}
// onText(весь текст) вызывается на каждое уточнение; onFail, если микрофон недоступен
function listen(onText,onFail){
 stop();try{speechSynthesis.cancel()}catch{}
 const s={on:1,base:'',cur:''},start=()=>{
  const r=s.r=new SR();r.lang='ru-RU';r.continuous=true;r.interimResults=true;
  r.onresult=e=>{let t='';for(const x of e.results)t+=' '+x[0].transcript;s.cur=t;onText((s.base+' '+t).trim())};
  r.onerror=e=>{if(['not-allowed','service-not-allowed','audio-capture','network','language-not-supported'].includes(e.error)){s.on=0;micOff=true;rec=null;onFail(e.error)}};
  r.onend=()=>{s.base+=' '+s.cur;s.cur='';if(s.on&&rec===s)try{start()}catch{}};
  r.start()};
 rec=s;try{start()}catch{rec=null;micOff=true;onFail('start')}
}
const WHY={'not-allowed':'Браузер не дал доступ к микрофону.','audio-capture':'Микрофон не найден.','network':'Для распознавания речи нужен интернет.'};
const face=o=>`<svg class="face" viewBox="0 0 84 84" aria-hidden="true"><path d="M10 8H74Q80 8 80 14V56Q80 62 74 62H40L22 78V62H10Q4 62 4 56V14Q4 8 10 8Z" fill="${o?'#ffcf5c':'#fff'}" stroke="#16307a" stroke-width="4"/><circle cx="29" cy="27" r="4" fill="#1b2740"/><circle cx="55" cy="27" r="4" fill="#1b2740"/>${o?'<ellipse cx="42" cy="44" rx="10" ry="9" fill="#e2572b"/>':'<path d="M33 44H51" stroke="#1b2740" stroke-width="4" stroke-linecap="round"/>'}</svg>`;

// ---------- экраны ----------
const go=v=>{stop();note='';V={...v};draw();scrollTo(0,0)};
function home(){
 app.innerHTML=`<div class="home"><div><h1>Понимаешь по-русски? Теперь говори!</h1><p>Пять коротких шагов: от одной фразы до своего рассказа. Ошибки здесь не считают. Считают слова, которые ты сказал вслух.</p>
 <b id="cl">Твой класс</b><div class="cl" role="group" aria-labelledby="cl">${Object.keys(T).map(k=>`<button data-k="${k}" aria-pressed="${k==M.k}">${k}</button>`).join('')}</div>
 <label for="code" style="max-width:340px;margin-bottom:22px">Твой код от учителя, без имени<input id="code" maxlength="12" placeholder="например, 5А-07" value="${esc(M.code)}"></label>
 <div class="acts"><button class="go" data-go="steps">Начать говорить</button><button data-go="jury">Показать игру</button></div></div>
 <svg class="pic" viewBox="0 0 560 500" role="img" aria-label="Молчащее облачко речи и говорящее облачко речи"><path d="M40 30H270Q292 30 292 52V178Q292 200 270 200H150L92 250V200H40Q18 200 18 178V52Q18 30 40 30Z" fill="#8fa9e8" stroke="#16307a" stroke-width="9"/><circle cx="112" cy="98" r="11" fill="#16307a"/><circle cx="200" cy="98" r="11" fill="#16307a"/><path d="M128 148H184" stroke="#16307a" stroke-width="10" stroke-linecap="round"/><path d="M200 210H520Q544 210 544 234V416Q544 440 520 440H450V494L386 440H200Q176 440 176 416V234Q176 210 200 210Z" fill="#ffcf5c" stroke="#16307a" stroke-width="9"/><circle cx="300" cy="288" r="14" fill="#1b2740"/><circle cx="420" cy="288" r="14" fill="#1b2740"/><path d="M308 338H412Q408 408 360 408T308 338Z" fill="#e2572b" stroke="#1b2740" stroke-width="7" stroke-linejoin="round"/><path d="M352 96Q392 70 432 96M334 62Q392 22 450 62" fill="none" stroke="#fbf6ea" stroke-width="11" stroke-linecap="round"/></svg></div>`;
}
const key=s=>M.k+':'+s;
function steps(){
 app.innerHTML=`<div class="bar" style="align-items:end"><div><p>${M.k} класс</p><h1 style="font-size:clamp(34px,4.4vw,60px)">${esc(T[M.k].t)}</h1></div><div class="totals"><p><b>${M.words}</b>слов сказано вслух</p><p><b>${STEPS.filter(s=>M.done[key(s[0])]).length} из 5</b>шагов пройдено</p></div></div>
 <div class="stairs">${STEPS.map((s,i)=>`<button data-s="${i}" class="${M.done[key(s[0])]?'ok':''}" style="height:${52+i*12}%"><span><h3>${s[1]}</h3><span>${s[2]}</span></span><b>${M.done[key(s[0])]?'Пройдено, повторить':'Начать'}</b></button>`).join('')}</div>`;
}
// один пункт шага: {head, text, hint, kk, say}
function item(){const d=T[M.k],s=STEPS[V.s][0],a=d[s],n=V.n;
 if(s=='повтори')return{q:a[n][0],kk:a[n][1],say:a[n][0],of:a.length};
 if(s=='начни')return{q:a[n][0],kk:a[n][1],say:a[n][0].replace('…',''),of:a.length};
 if(s=='ответь')return{q:a[n][0],hint:a[n][1],kk:a[n][2],say:a[n][0],of:a.length};
 if(s=='диалог')return{top:a[0],q:a[1][n][0],hint:a[1][n][1],kk:a[1][n][2],say:a[1][n][0],of:a[1].length};
 return{q:a[0],plan:a[1],kk:a[2],of:1}}
function verdict(text){const s=STEPS[V.s][0],w=norm(text),d=T[M.k];
 if(s=='повтори'){const need=norm(item().q),hit=need.map(x=>w.includes(x)),r=hit.filter(Boolean).length/need.length;return{need,hit,ok:r>=.7,msg:r==1?'Каждое слово прозвучало чётко!':r>=.7?'Тебя хорошо слышно!':'Послушай ещё раз и скажи погромче.'}}
 const min=s=='расскажи'?d.min*3:d.min;
 return{ok:w.length>=min,msg:w.length>=min?`Ты сказал(а) ${w.length} ${pl(w.length)}!`:`Уже ${w.length} ${pl(w.length)}. Добавь ещё, хватит и ${min}.`}}
const pl=n=>n%10==1&&n%100!=11?'слово':n%10>1&&n%10<5&&(n%100<10||n%100>20)?'слова':'слов';
function task(){const x=item(),S=STEPS[V.s];
 app.innerHTML=`<div class="card"><div class="bar"><span>${S[1]}: ${esc(T[M.k].t)}</span><span>${V.n+1} из ${x.of}</span></div>
 ${x.top?`<p class="muted">${esc(x.top)}</p>`:''}<h2>${esc(x.q)}</h2>
 ${x.plan?`<ol class="plan">${x.plan.map(p=>`<li>${esc(p)}</li>`).join('')}</ol><p class="muted">Говори ${T[M.k].sec} секунд. Можно останавливаться и думать.</p>`:''}
 ${V.hint&&x.hint?`<p style="font-size:22px">Начни так: <b>${esc(x.hint)}</b></p>`:''}${V.kk?`<p class="kk" lang="kk">${esc(x.kk)}</p>`:''}
 <div class="acts">${canSay&&x.say?'<button data-a="say">Послушать</button>':''}${x.hint&&!V.hint?'<button data-a="hint">С чего начать?</button>':''}${V.kk?'':'<button data-a="kk">Қазақша көмек</button>'}</div>
 <div class="mic"><span id="face">${face(0)}</span>${micOff?'<button class="go rec" data-a="self">Я сказал(а) вслух</button>':'<button class="go rec" data-a="rec" aria-pressed="false">Говорить</button>'}<b id="sec"></b></div>
 ${micOff?`<p class="muted">${note||'Этот браузер не умеет распознавать речь.'} Скажи фразу вслух соседу и нажми кнопку. Слова посчитаются, если открыть страницу в Chrome с микрофоном.</p>`:''}
 <div class="heard" id="heard" aria-live="polite" data-e="Здесь появятся твои слова"></div><div class="acts" id="after"></div></div>`;
}
let text='';
function finish(){const sec=V.sec||0;stop();const b=$('[data-a=rec]');if(b){b.textContent='Сказать ещё раз';b.setAttribute('aria-pressed',false)}$('#face').innerHTML=face(0);
 if(!text){$('#after').innerHTML='<b>Ничего не слышно. Подойди ближе к микрофону и попробуй ещё раз.</b>';return}
 const r=verdict(text),n=norm(text).length;M.words+=n;
 if(STEPS[V.s][0]=='расскажи')M.best[M.k]=Math.max(M.best[M.k]||0,n);save();
 if(r.need)$('#heard').innerHTML=r.need.map((w,i)=>`<span class="${r.hit[i]?'w1':'w0'}">${esc(w)}</span>`).join(' ');
 $('#after').innerHTML=`<b>${r.msg}</b><button class="go" data-a="next">${r.ok?'Дальше':'Всё равно дальше'}</button>`}
function next(){if(V.n+1<item().of){go({v:'task',s:V.s,n:V.n+1});return}
 M.done[key(STEPS[V.s][0])]=1;save();const last=V.s==4;go({v:'end',s:V.s,last})}
function end(){app.innerHTML=`<div class="card" style="justify-items:start">${face(1)}<h2>${V.last?'Ты рассказал(а) это сам(а)!':'Шаг пройден!'}</h2><p style="font-size:22px">Всего вслух сказано: <b>${M.words} ${pl(M.words)}</b>.</p><div class="acts">${V.last?'':`<button class="go" data-s="${V.s+1}">Следующий шаг: ${STEPS[V.s+1][1].toLowerCase()}</button>`}<button data-go="steps">К шагам</button><button data-go="word">Сыграть</button></div></div>`}

// ---------- «Секретное слово» ----------
const stem=w=>{w=norm(w)[0]||'';return w.length>4?w.slice(0,Math.max(4,w.length-2)):w.length>3?w.slice(0,3):w};
function word(){const L=T[M.k].слова,i=V.i||0,x=L[i%L.length];V.i=i;V.pts=V.pts||0;
 const ban=x[1].split(',').map(s=>s.trim());
 app.innerHTML=`<div class="card" id="wc"><div class="bar"><span>Секретное слово, ${M.k} класс</span><span>Угадано: ${V.pts}</span></div>
 <p class="muted">Объясни слово классу. Само слово и три запрещённых говорить нельзя: платформа услышит! Класс смотрит на тебя, а не на экран.</p>
 <div class="secret">${esc(x[0])}</div><div class="tab">${ban.map(b=>`<span data-b="${esc(b)}">${esc(b)}</span>`).join('')}</div>
 <div class="mic"><span id="face">${face(0)}</span><button class="go rec" data-a="wrec" aria-pressed="false">${micOff?'Начать 60 секунд':'Объяснять'}</button><b id="sec" class="big"></b></div>
 ${micOff?`<p class="muted">${note} Микрофон недоступен, поэтому за запрещёнными словами следит соперник.</p>`:''}
 <div class="heard" id="heard" data-e="Здесь появится твоё объяснение"></div><div id="al" role="alert"></div>
 <div class="acts"><button class="go" data-a="got">Угадали!</button><button data-a="skip">Другое слово</button></div></div>`;
}
const beep=()=>{try{const c=new(window.AudioContext||webkitAudioContext)(),o=c.createOscillator(),g=c.createGain();o.type='square';o.frequency.value=160;g.gain.value=.12;o.connect(g).connect(c.destination);o.start();o.stop(c.currentTime+.45)}catch{}};
function check(t){const x=T[M.k].слова[V.i%T[M.k].слова.length],w=norm(t),all=[x[0],...x[1].split(',').map(s=>s.trim())];
 return all.find(b=>{const s=stem(b);return s&&w.some(y=>y.startsWith(s))})}
function wrec(b){
 if(b.getAttribute('aria-pressed')=='true'){stop();word();return}
 b.setAttribute('aria-pressed',true);b.textContent='Остановить';$('#al').innerHTML='';text='';let s=60;
 const over=m=>{stop();const n=norm(text).length;M.words+=n;save();const q=$('[data-a=wrec]');if(q){q.setAttribute('aria-pressed',false);q.textContent='Ещё раз'}$('#al').innerHTML=m};
 if(!micOff)listen(t=>{text=t;$('#heard').textContent=t;$('#face').innerHTML=face(1);const h=check(t);if(h){beep();$('#wc').classList.add('buzz');document.querySelectorAll('.tab span').forEach(e=>e.dataset.b==h&&e.classList.add('hit'));over(`<p class="alarm">Стоп! Прозвучало запрещённое слово «${esc(h)}».</p>`)}},e=>{note=WHY[e]||'';word()});
 $('#sec').textContent=s;tick=setInterval(()=>{const c=$('#sec');if(!c){stop();return}c.textContent=--s;if(s<=0)over('<p class="alarm">Время вышло!</p>')},1000);
}

// ---------- учителю ----------
const today=()=>{const d=new Date();return[d.getFullYear(),d.getMonth()+1,d.getDate()].map(x=>String(x).padStart(2,0)).join('-')};
const row=()=>[today(),M.code||'без кода',M.k,STEPS.filter(s=>M.done[key(s[0])]).length,M.words,M.best[M.k]||0];
function teach(){app.innerHTML=`<div class="card teach"><section><h3>Результат ученика</h3><p>Скопируйте строку и вставьте её в лист «Журнал» своей Google Таблицы.</p><pre>Дата: ${row()[0]}
Код: ${esc(row()[1])}
Класс: ${row()[2]}
Шагов пройдено: ${row()[3]} из 5
Слов вслух: ${row()[4]}
Лучший рассказ, слов: ${row()[5]}</pre><div class="acts"><button class="go" data-a="copy">Скопировать строку</button><button data-a="clear">Новый ученик</button></div><p class="muted">Платформа хранит только код и счёт, и только в этом браузере. Имя писать не нужно. Голос она не записывает, но для распознавания браузер отправляет речь своему сервису.</p></section>
<section><h3>Свои задания из Google Таблицы</h3><label for="sh">Ссылка на таблицу<input id="sh" inputmode="url" value="${esc(M.sheet)}" placeholder="https://docs.google.com/spreadsheets/d/…"></label><p class="muted">Лист должен называться «Задания», а доступ по ссылке быть «Читатель». Не держите в этой таблице данные учеников.</p><div class="acts"><button class="go" data-a="load">Загрузить задания</button><button data-a="std">Вернуть готовые</button></div><p id="st" role="status"><b>${esc(note)}</b></p></section></div>`}
const STEP={повтори:1,начни:1,ответь:1,диалог:1,расскажи:1,слово:1};
function fromRows(rows){const o=JSON.parse(JSON.stringify(window.TASKS)),got={};let n=0;
 for(const r of rows){const[k,t,s0,q,h,kk]=r.map(x=>String(x??'').trim()),s=s0.toLowerCase();if(!o[k]||!STEP[s]||!q)continue;const d=o[k],f=k+s;if(t)d.t=t;n++;
  const first=!got[f];got[f]=1;
  if(s=='повтори'||s=='начни'){if(first)d[s]=[];d[s].push([q,kk])}
  else if(s=='ответь'){if(first)d[s]=[];d[s].push([q,h,kk])}
  else if(s=='диалог'){if(first)d[s]=[d[s][0],[]];d[s][1].push([q,h,kk])}
  else if(s=='расскажи')d[s]=[q,h.split(';').map(x=>x.trim()).filter(Boolean),kk];
  else{if(first)d.слова=[];d.слова.push([q.toLowerCase(),h])}}
 return[n,o]}
function load(url){const id=(url.match(/\/d\/([\w-]{20,})/)||[])[1];if(!id){note='Не похоже на ссылку Google Таблицы.';teach();return}
 $('#st').textContent='Загружаю…';const cb='zg'+Date.now(),sc=document.createElement('script');let t;
 const fin=m=>{clearTimeout(t);delete window[cb];sc.remove();note=m;if(V.v=='teach')teach()};
 window[cb]=j=>{const rows=(j.table?.rows||[]).map(r=>r.c.map(c=>c?.v)),[n,o]=fromRows(rows);if(n){T=o;M.sheet=url;save();fin('Загружено заданий: '+n)}else fin('В листе «Задания» не нашлось подходящих строк.')};
 sc.onerror=()=>fin('Таблица не открылась. Проверьте доступ по ссылке.');t=setTimeout(()=>fin('Таблица не ответила. Проверьте доступ по ссылке и интернет.'),10000);
 sc.src=`https://docs.google.com/spreadsheets/d/${id}/gviz/tq?headers=1&sheet=${encodeURIComponent('Задания')}&tqx=responseHandler:${cb}`;document.head.append(sc)}
window.__fromRows=fromRows;

function draw(){({home,steps,task,end,word,teach,rule(){app.innerHTML='<iframe src="game.html" title="Игра «Сломай правило!»" allow="fullscreen"></iframe>'}})[V.v]();
 document.querySelectorAll('nav button').forEach(b=>b.dataset.v==(V.v=='task'||V.v=='end'?'steps':V.v)?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'))}
$('#logo').onclick=()=>go({v:'home'});
$('nav').onclick=e=>{const v=e.target.dataset.v;if(v)go({v})};
app.addEventListener('input',e=>{if(e.target.id=='code'){M.code=e.target.value.trim();save()}});
app.onclick=e=>{const b=e.target.closest('button');if(!b)return;const{k,go:g,s,a}=b.dataset;
 if(k){M.k=+k;save();draw();return}
 if(g=='jury'){M.k=10;save();go({v:'word'});return}
 if(g){go({v:g});return}
 if(s!=null){go({v:'task',s:+s,n:0});return}
 if(a=='say')say(item().say);
 if(a=='hint'||a=='kk'){stop();V[a]=1;task()}
 if(a=='self')$('#after').innerHTML='<b>Отлично, голос прозвучал!</b><button class="go" data-a="next">Дальше</button>';
 if(a=='next')next();
 if(a=='rec'){if(rec){finish();return}
  text='';V.sec=0;b.textContent='Готово';b.setAttribute('aria-pressed',true);$('#after').innerHTML='';$('#heard').textContent='';
  listen(t=>{text=t;$('#heard').textContent=t;$('#face').innerHTML=face(1)},er=>{note=WHY[er]||'';task()});
  const lim=STEPS[V.s][0]=='расскажи'?T[M.k].sec:0;tick=setInterval(()=>{const c=$('#sec');if(!c){stop();return}V.sec++;c.textContent=lim?`${V.sec} из ${lim} секунд`:`${V.sec} с`},1000)}
 if(a=='wrec')wrec(b);
 if(a=='got'||a=='skip'){stop();V.pts+=a=='got'?1:0;V.i++;word()}
 if(a=='copy')navigator.clipboard.writeText(row().join('\t')).then(()=>{b.textContent='Скопировано'},()=>{b.textContent='Выделите текст и скопируйте'});
 if(a=='clear'){if(b.dataset.sure){M={...DEF,k:M.k,sheet:M.sheet};save();teach()}else{b.dataset.sure=1;b.textContent='Точно обнулить счёт?'}}
 if(a=='load')load($('#sh').value.trim());
 if(a=='std'){T=window.TASKS;M.sheet='';save();note='Вернулись готовые задания.';teach()}};
addEventListener('pagehide',stop);
window.claude?.hot?.snapshot?.(()=>({V}));
const boot=d=>{if(d?.V?.v)V=d.V;draw();if(M.sheet)load(M.sheet)};
window.claude?.hot?.ready?window.claude.hot.ready(boot):boot();
}
