// 화면과 진행. 저장은 이 기기의 localStorage('errand-v1')에만 된다.
(function(){
'use strict';
var A=Art,mix=English.mix,rnd=English.rnd,KEY='errand-v1',DAY=864e5;
var app=document.getElementById('app'),live=document.getElementById('live');
var NAMES={e1:'그림 고르기',e2:'읽고 그대로 하기',e3:'이야기 읽기',add:'덧셈',sub:'뺄셈',mul:'곱셈',div:'나눗셈',mix:'섞어 하기',tan:'칠교놀이',path:'길 찾기'};
// 스티커는 12장. 한 판에 두 장씩 받아 여섯 판이면 한 권이 찬다.
var STICK=['Soyi','rabbit','dog','sheep','dragon','squirrel','cat','frog','duck','pig','cake','star'];
var save={ver:2,used:{},turn:{},wrong:{},stickers:[],books:0,level:{add:1,sub:1,mul:1,div:1,tan:1,path:1},eng:1,mute:false};
try{var old=JSON.parse(localStorage.getItem(KEY));if(old){Object.keys(save).forEach(function(k){if(old[k]!==undefined)save[k]=old[k]});
  // 숫자 문제 목록이 바뀌었으므로 예전 숫자 기록만 지운다. 스티커와 영어 기록은 그대로 둔다
  if(old.ver!==2){save.ver=2;save.level={add:1,sub:1,mul:1,div:1};[save.used,save.wrong].forEach(function(o){Object.keys(o).forEach(function(k){if(k[0]!='e')delete o[k]})})}
  ['tan','path'].forEach(function(k){if(!save.level[k])save.level[k]=1})}}catch(e){}
function keep(){try{localStorage.setItem(KEY,JSON.stringify(save))}catch(e){}}
var S={scr:'home'},timer=0;

// ---------- 소리
// 영어와 한국어 모두 미리 만든 녹음(audio/*.mp3)을 튼다. 기기 음성은 기기마다 다르고 기계음이 섞여 있어서,
// 녹음을 못 불러왔을 때만 쓴다.
var ac=null,run=0,said=null,clip=window.Audio?new Audio():null,ready=false,synth=window.speechSynthesis;
var ROBOT=/albert|bad news|bahh|bells|boing|bubbles|cellos|fred|junior|ralph|kathy|trinoids|whisper|wobble|zarvox|good news|jester|organ|superstar|eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley/i;
var NICE={en:/samantha|ava|allison|nicky|zoe|aria|jenny|google/i,ko:/yuna|유나|sunhi|heami|google/i};
function voice(l){var vs=synth.getVoices().filter(function(v){return v.lang.slice(0,2)==l&&(l=='ko'||/US/.test(v.lang))&&!ROBOT.test(v.name)});return vs.filter(function(v){return NICE[l].test(v.name)})[0]||vs[0]}
function file(t){var h=2166136261,i;if(t.indexOf(' ')<0&&t!='Soyi')t=t.toLowerCase();for(i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)}return 'audio/'+(h>>>0).toString(36)+'.mp3'}
function hush(){run++;if(clip){clip.onended=clip.onerror=null;clip.pause()}var busy=synth&&(synth.speaking||synth.pending);if(busy)synth.cancel();mark(-1);return busy}
function mark(i){var l=document.querySelectorAll?document.querySelectorAll('.line'):[];for(var k=0;k<l.length;k++)l[k].classList.toggle('now-read',k===i)}
// 한 번만 부르는 콜백. 끝났다는 신호가 안 오는 기기를 위해 넉넉한 시간 뒤에는 스스로 넘어간다
function once(f,ms){var t,g=function(){if(!g.done){g.done=true;clearTimeout(t);f()}};t=setTimeout(g,ms);return g}
function tts(t,l,next){if(!synth)return next();try{var u=new SpeechSynthesisUtterance(t),v=voice(l);u.lang=l=='en'?'en-US':'ko-KR';if(v)u.voice=v;u.rate=.85;said=u;u.onend=u.onerror=once(next,2500+t.length*(l=='en'?130:260));synth.speak(u)}catch(e){next()}}
function play(t,l,id,next){
  if(!clip)return tts(t,l,next);
  var ended=once(function(){if(id==run)next()},15000),bad=false,fail=function(){if(bad||ended.done||id!=run)return;bad=true;ended.done=true;clip.onended=clip.onerror=null;clip.pause();tts(t,l,next)};
  clip.onended=ended;clip.onerror=fail;clip.src=file(t);
  var p=clip.play();if(p&&p.catch)p.catch(function(){if(id==run)fail()});
  setTimeout(function(){if(id==run&&!ended.done&&!(clip.currentTime>0))fail()},5000)}
// parts: [글, 'en'|'ko', 이야기 줄 번호]. 앞의 것이 끝난 다음에 다음 것을 읽는다
function speak(parts,wait){
  live.textContent=parts.map(function(p){return p[0]}).join(' ');
  var busy=hush(),id=run,i=0;if(save.mute)return;
  function step(){if(id!=run)return;if(i>=parts.length)return mark(-1);var p=parts[i++],next=function(){if(id==run)setTimeout(step,260)};mark(p[2]===undefined?-1:p[2]);play(p[0],p[1],id,next)}
  // 멈추자마자 다시 말하게 하면 사파리가 첫 문장을 빼먹어서 잠깐 쉰다
  wait=wait||(busy?150:0);if(wait)setTimeout(step,wait);else step()}
function lines(q){return q.text.concat(q.ask?[q.ask]:[]).map(function(t,i){return[t,'en',i]})}
// 아이패드는 처음 누를 때 소리를 한 번 켜 두어야 나중에도 재생된다
function wake(){if(ready||!clip||save.mute)return;ready=true;clip.src='audio/silence.mp3';var p=clip.play();if(p&&p.catch)p.catch(function(){})}
// 지금 문제와 다음 문제의 녹음을 미리 받아 둔다
function warm(q){if(window.fetch&&location.protocol!='file:')(eng()?lines(q):q.win?[[q.text],[q.win]]:[[q.text]].concat(solved(q))).forEach(function(l){fetch(file(l[0])).catch(function(){})})}
function solved(q){return[[say(q.x,q.op,q.y,q.a),'ko']].concat(q.op=='÷'?[[say(q.y,'×',q.a,q.x),'ko']]:[])}
function tune(ns,d){if(save.mute)return;try{if(!ac)ac=new (window.AudioContext||window.webkitAudioContext)();ac.resume();ns.forEach(function(f,i){var o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*(d||.11);o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.16,t);g.gain.exponentialRampToValueAtTime(.001,t+.3);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+.3)})}catch(e){}}

// ---------- 문제 고르기: 다 풀기 전에는 같은 문제가 다시 나오지 않는다
function find(id){var p=id.split('.'),src=p[0][0]=='e'?English.modes[p[0][1]]:Numbers.modes[p[0]]||Puzzle.modes[p[0]];return src&&src[p[1]]&&src[p[1]].n>+p[2]?src[p[1]]:null}
function fresh(group,kind,n,eq,seen){
  var key=group+'.'+kind,u=save.used[key]||(save.used[key]=[]),left=[],i;
  for(i=0;i<n;i++)if(u.indexOf(i)<0)left.push(i);
  if(!left.length){var last=u[u.length-1];u=save.used[key]=[];for(i=0;i<n;i++)if(i!=last)left.push(i)}
  if(eq){var other=left.filter(function(j){return seen.indexOf(eq(j))<0});if(other.length)left=other}
  i=left[rnd(left.length)];u.push(i);if(eq)seen.push(eq(i));return key+'.'+i;
}
// 유형도 돌아가며 나온다: 한 판 안에서 겹치지 않고, 다음 판은 남은 유형부터
function kinds(group,all,n){var q=(save.turn[group]||[]).filter(function(k){return all.indexOf(k)>=0}),r=[];
  while(r.length<n){if(!q.length)q=mix(all);var i=0;while(i<q.length-1&&r.indexOf(q[i])>=0)i++;r.push(q.splice(i,1)[0])}
  save.turn[group]=q;return r}
function build(mode,level){
  var ids;
  if(mode[0]=='e'){var m=English.modes[mode[1]];ids=kinds(mode,Object.keys(m),mode=='e3'?4:6).map(function(k){return fresh(mode,k,m[k].n)})}
  else if(Puzzle.modes[mode]){ids=[];for(var j=0;j<3;j++)ids.push(fresh(mode,level,Puzzle.modes[mode][level].n))}
  else{ids=[];var seen=[],four=mix(['add','sub','mul','div']);for(var i=0;i<6;i++){var k=mode=='mix'?four[i%4]:mode,l=mode=='mix'?save.level[k]:level;ids.push(fresh(k,l,Numbers.modes[k][l].n,Numbers.modes[k][l].eq,seen))}if(mode=='mix')ids=mix(ids)}
  // 며칠 전에 틀린 문제를 한 판에 하나까지만 섞는다
  var due=Object.keys(save.wrong).filter(function(id){return save.wrong[id]<=Date.now()&&find(id)&&ids.indexOf(id)<0&&(mode=='mix'?id[0]!='e':id.indexOf(mode[0]=='e'?mode+'.':mode+'.'+level+'.')==0)})[0];
  if(due)ids[ids.length-1]=due;
  keep();return ids}
function begin(mode,level){S={scr:'play',mode:mode,level:level,ids:build(mode,level),i:0,first:0,got:[]};load()}
function load(){var id=S.ids[S.i],p=id.split('.');S.q=find(id).make(+p[2]);S.no=[];S.slip=false;S.miss=0;S.done=false;S.sel=null;S.put=[];S.n=0;S.deal=0;S.hint=false;S.flash=[];S.anim=true;if(brain())Puzzle.begin(S.q);draw();
  if(!eng())speak(told(S.q));else{hush();if(S.i==0)speak([[ask(),'ko']])}
  warm(S.q);if(S.ids[S.i+1]){p=S.ids[S.i+1].split('.');warm(find(S.ids[S.i+1]).make(+p[2]))}}
function eng(){return S.mode[0]=='e'}
function brain(){return !!Puzzle.modes[S.mode]}
function told(q){return[[q.text,'ko']].concat(q.help&&S.i==0?[[q.help,'ko']]:[])}
function win(){S.done=true;S.flash=[];tune([523,659,784,1047]);var id=S.ids[S.i],q=S.q;
  if(S.slip){if(!brain())save.wrong[id]=Date.now()+2*DAY}else{S.first++;delete save.wrong[id]}
  keep();
  draw();
  if(eng())speak(q.story?lines(q).slice(0,q.text.length):lines(q),600);
  else speak(brain()?[[q.win,'ko']]:solved(q),600)}
function say(x,op,y,a){return x+{'+':' 더하기 ','−':' 빼기 ','×':' 곱하기 ','÷':' 나누기 '}[op]+y+([2,4,5,9].indexOf(y%10)>=0?'는 ':'은 ')+a+'!'}
function slip(words){S.slip=true;S.miss++;S.flash=words||[];tune([330,294],.13);clearTimeout(timer);if(words)timer=setTimeout(function(){if(S.flash&&S.flash.length&&!S.done){S.flash=[];draw()}},2600)}
function sticker(){var left=STICK.filter(function(k){return save.stickers.indexOf(k)<0});if(!left.length)return null;var k=left[rnd(left.length)];save.stickers.push(k);S.got.push(k);keep();return k}

// ---------- 누르기와 끌기
var act={
  home:function(){hush();S={scr:'home'};draw()},
  mute:function(){save.mute=!save.mute;if(save.mute)hush();keep();draw()},
  go:function(v){var p=v.split('-');begin(p[0],+p[1])},
  book:function(){S={scr:'book'};draw()},
  newbook:function(){save.books++;save.stickers=[];keep();draw()},
  stick:function(k){speak([[k,'en']])},
  word:function(w){w=w.replace(/[^A-Za-z']/g,'');speak([[w,'en']])},
  read:function(){var q=S.q;speak(eng()?lines(q):told(q))},
  hint:function(){S.hint=true;draw()},
  deal:function(){if(S.done||S.deal>=S.q.a)return;S.deal++;tune([440+S.deal*50]);draw()},
  choose:function(i){var q=S.q,o=q.opts[+i];if(S.done||S.no.indexOf(+i)>=0)return;if(o===q.a)return win();S.no.push(+i);slip();if(S.miss==1&&!q.story)speak([['다시 읽어 볼까?','ko']],350);if(q.story)speak([['반짝이는 문장을 다시 읽어 봐!','ko']],350);draw()},
  num:function(i){var q=S.q;if(S.done||S.no.indexOf(+i)>=0)return;if(q.opts[+i]===q.a)return win();S.no.push(+i);slip();S.hint=true;S.deal=q.op=='÷'?q.a:0;speak([['그림을 보고 다시 해 보자!','ko']],350);draw()},
  tap:function(k){var q=S.q;if(S.done||S.put.indexOf(k)>=0)return;if(k==q.seq[S.put.length]){S.put.push(k);if(S.put.length==q.seq.length)return win();tune([600])}else{var o=q.opts.filter(function(x){return x.k==k})[0];slip(q.seq.length>1?[q.seq[S.put.length]]:o.w)}draw()},
  item:function(k){if(S.done||used(k))return;S.sel=S.sel==k?null:k;tune([520]);draw()},
  target:function(k){if(!S.done&&S.sel)drop(S.sel,k)},
  add:function(){if(!S.done&&S.n<8){S.n++;S.flash=[];tune([440+S.n*50]);draw()}},
  less:function(){if(!S.done&&S.n>0){S.n--;draw()}},
  check:function(){if(S.done)return;if(S.n==S.q.n)win();else{slip([['','one','two','three','four','five'][S.q.n]]);draw()}},
  next:function(){
    var half=Math.floor(S.ids.length/2);
    if(S.i+1==half&&!S.pop){var k=sticker();if(k){S.pop=k;tune([784,1047]);speak([['스티커 한 장!','ko']],350);return draw()}}
    S.pop=null;if(S.i+1==half)S.halfDone=true;
    if(++S.i<S.ids.length)return load();
    finish()},
  more:function(){S.pop=null;S.i++;load()}
};
function finish(){
  sticker();var up='';
  if(S.first>=S.ids.length-1){
    if(eng()&&+S.mode[1]==save.eng&&save.eng<3){save.eng++;up='이제 다음 단계야!'}
    else if(save.level[S.mode]&&S.level==save.level[S.mode]&&S.level<3){save.level[S.mode]++;up='이제 다음 단계야!'}
  }
  keep();S={scr:'prize',mode:S.mode,level:S.level,got:S.got,up:up,full:save.stickers.length==STICK.length};tune([523,659,784,1047,784,1047]);
  speak([[S.full?'우아, 스티커북을 다 모았어!':S.got.length?'소이야, 스티커를 받았어!':'소이야, 참 잘했어!','ko']].concat(up?[[up,'ko']]:[]),750);draw()}
function used(k){return S.put.some(function(p){return p[0]==k})}
function drop(k,t){
  if(S.done||used(k))return;S.sel=null;var q=S.q,g=q.goals.filter(function(x){return x[0]==k&&x[1]==t})[0];
  if(g){S.put.push([k,t]);S.flash=[];if(S.put.length==q.goals.length)return win();tune([600]);return draw()}
  var it=q.items.filter(function(x){return x.k==k})[0],right=q.goals.filter(function(x){return x[0]==k})[0];
  slip(right?right[1].split(' '):S.q.goals.filter(function(x){return !used(x[0])})[0][0].split(' '));draw()}

Object.keys(Puzzle.act).forEach(function(k){act['p-'+k]=function(v){if(!S.done&&brain())Puzzle.act[k](v)}});
Puzzle.start({btn:function(a,v,h,c,x){return btn('p-'+a,v,h,c,x)},draw:draw,win:function(){win()},speak:speak,tune:tune,hush:hush,done:function(){return S.done},helped:function(){S.slip=true},now:function(g){return S.scr=='play'&&!S.pop&&Puzzle.state()===g}});
app.addEventListener('click',function(e){wake();if(dragged){dragged=false;return}var b=e.target.closest('[data-a]');if(b&&!b.disabled)act[b.dataset.a](b.dataset.v)});
// 끌기: 손가락을 따라다니는 그림을 만들고, 놓은 자리의 받을 곳을 찾는다
var drag=null,dragged=false;
app.addEventListener('pointerdown',function(e){dragged=false;var b=e.target.closest('[data-drag]');if(!b||S.done||b.disabled)return;drag={k:b.dataset.drag,x:e.clientX,y:e.clientY,el:b,id:e.pointerId,ghost:null}});
window.addEventListener('pointermove',function(e){if(!drag||e.pointerId!=drag.id)return;
  if(!drag.ghost){if(Math.abs(e.clientX-drag.x)+Math.abs(e.clientY-drag.y)<9)return;var r=drag.el.getBoundingClientRect(),g=drag.el.cloneNode(true);g.removeAttribute('id');g.className='ghost';g.style.width=r.width+'px';g.style.height=r.height+'px';document.body.appendChild(g);drag.ghost=g;drag.el.style.opacity=.25}
  drag.ghost.style.left=e.clientX+'px';drag.ghost.style.top=e.clientY+'px';e.preventDefault()},{passive:false});
function release(e,ok){if(!drag||e.pointerId!=drag.id)return;var d=drag;drag=null;if(!d.ghost)return;d.ghost.parentNode.removeChild(d.ghost);d.el.style.opacity='';
  dragged=true;setTimeout(function(){dragged=false},60);
  if(!ok)return;var el=document.elementFromPoint(e.clientX,e.clientY),t=el&&el.closest?el.closest('[data-drop]'):null;if(!t)return;
  if(S.q.t=='count')act.add();else drop(d.k,t.dataset.drop)}
window.addEventListener('pointerup',function(e){release(e,true)});
window.addEventListener('touchend',wake);
window.addEventListener('pointercancel',function(e){release(e,false)});

// ---------- 그리기
var ICON={home:'<path d="M10 52 50 16l40 36v38H60V64H40v26H10z" fill="#1f3b33"/>',on:'<path d="M10 36h20l26-22v72L30 64H10z" fill="#1f3b33"/><path d="M68 34q14 16 0 32M80 22q26 28 0 56" fill="none" stroke="#1f3b33" stroke-width="8" stroke-linecap="round"/>',off:'<path d="M10 36h20l26-22v72L30 64H10z" fill="#1f3b33"/><path d="M68 38l24 24M92 38 68 62" stroke="#1f3b33" stroke-width="8" stroke-linecap="round"/>'};
function btn(a,v,html,cls,extra){return '<button type="button" id="'+a+'-'+String(v).replace(/ /g,'_')+'" data-a="'+a+'" data-v="'+v+'" class="'+(cls||'')+'" '+(extra||'')+'>'+html+'</button>'}
function round(a,ic,label){return btn(a,'',A.wrap(ICON[ic]),'round','aria-label="'+label+'"')}
function mute(){return round('mute',save.mute?'off':'on',save.mute?'소리 켜기':'소리 끄기')}
function pal(k,m){return A.wrap(k=='Soyi'?A.soyi(m):A.animal(k,{mood:m}),0,k)}
function stickPic(k){return k=='cake'||k=='star'?A.wrap(A.thing(k),0,k):pal(k)}
function ask(){var q=S.q;if(brain())return Puzzle.msg()||q.text;if(!eng())return q.text;return '소이야, '+(q.story?'이야기를 읽고 답을 골라 줘!':q.t=='choose'?'읽고 맞는 그림을 골라 줘!':q.t=='tap'?'읽고 그대로 눌러 줘!':q.t=='count'?'읽고 바구니에 담아 줘!':'읽고 그대로 옮겨 줘!')}
function words(t,hot){return '<span class="line '+(hot?'hot':'')+'">'+t.split(' ').map(function(w){var c=w.toLowerCase().replace(/[^a-z']/g,'');return '<button type="button" class="w '+(S.flash.indexOf(c)>=0?'hot':'')+'" data-a="word" data-v="'+w.replace(/"/g,'')+'">'+w+'</button>'}).join(' ')+'</span>'}
function sentence(){var q=S.q;return '<div class="sent '+(q.story?'story':'')+'" lang="en">'+q.text.map(function(t,i){return words(t,q.story&&(S.miss>0||S.done)&&i==q.key)}).join(' ')+'</div>'+(q.ask?'<div class="sent qn" lang="en">'+words(q.ask)+'</div>':'')}
function state(i,right){return S.no.indexOf(i)>=0?'no':S.done&&right?'yes':''}
function itemRow(){return '<div class="items">'+S.q.items.map(function(x){var u=used(x.k);return btn('item',x.k,x.pic,'item '+(u?'used':S.sel==x.k?'sel':''),'data-drag="'+x.k+'" aria-label="'+x.k+'" '+(u?'disabled':''))}).join('')+'</div>'}
var body={
choose:function(q){return '<div class="pics '+(q.opts[0].indexOf('200 160')>0?'scenes':'')+'">'+q.opts.map(function(o,i){return btn('choose',i,o,state(i,o===q.a),'aria-label="그림 '+(i+1)+'"')}).join('')+'</div>'},
drag:function(q){return '<div class="targets">'+q.targets.map(function(t){var got=S.put.filter(function(p){return p[1]==t.k})[0],it=got&&q.items.filter(function(x){return x.k==got[0]})[0],h=got&&/ hat$/.test(got[0])&&got[0].split(' ')[0];
  return btn('target',t.k,A.wrap(A.animal(t.k,{mood:got?'happy':'',hat:h||0}))+(it&&!h?'<i>'+it.pic+'</i>':''),'target '+(S.sel?'open':''),'data-drop="'+t.k+'" aria-label="'+t.k+'"')}).join('')+'</div>'+(S.done?'':itemRow())},
place:function(q){var p=q.furn,z={on:[50,p=='table'?38:p=='bed'?33:p=='chair'?41:44],under:[50,83],'in':[50,70],'next to':[84,80]};if(p=='box')z.on[1]=43;
  if(S.done)return '<div class="stage">'+q.done+'</div>';
  return '<div class="stage">'+A.sc(A.bg()+A.pl(p,100))+q.zones.map(function(k){return btn('target',k,'','zone '+(S.sel?'open':''),'data-drop="'+k+'" aria-label="'+k+'" style="left:'+z[k][0]+'%;top:'+z[k][1]+'%"')}).join('')+'</div>'+itemRow()},
count:function(q){var s='';for(var i=0;i<S.n;i++)s+=A.wrap(A.thing(q.k));
  return '<div class="basket" data-drop="basket"><div class="in">'+s+'</div>'+A.wrap('<g transform="translate(60 50)">'+'<path d="M-52-34h104l-11 34h-82z" fill="#d9a552"/><path d="M-48-22h96M-45-10h90M-24-34l5 34M0-34V0M24-34l-5 34" stroke="#a8742a" stroke-width="2.500"/><rect x="-56" y="-40" width="112" height="9" rx="4.500" fill="#a8742a"/></g>','0 8 120 44')+'</div>'+
   (S.done?'':'<div class="row">'+btn('add','',A.wrap(A.thing(q.k)),'item','data-drag="x" aria-label="하나 담기"')+btn('less','','하나 빼기','soft')+btn('check','','다 담았어!','next')+'</div>')},
tap:function(q){return '<div class="pics four">'+q.opts.map(function(o){var i=S.put.indexOf(o.k);return btn('tap',o.k,o.pic+(i>=0&&q.seq.length>1?'<em>'+(i+1)+'</em>':''),i>=0?'yes':'','aria-label="그림"')}).join('')+'</div>'},
sum:function(q){return '<div class="eq">'+q.x+' '+q.op+' '+q.y+' = '+(S.done?'<b>'+q.a+'</b>':'<b class="qm">?</b>')+'</div>'+(q.op=='÷'?(q.show||S.hint?share(q):'')+(S.done?'<div class="tip">'+q.y+' × '+q.a+' = '+q.x+'</div>':''):S.hint?picture(q)+(q.tip?'<div class="tip">'+q.tip+'</div>':''):'')}
};
function many(n,f){var s='';for(var i=0;i<n;i++)s+=f(i);return s}
function dots(g,n){return '<div class="dots">'+many(n,function(){return '<span>'+many(g,function(){return '<i></i>'})+'</span>'})+'</div>'}
// 그림 힌트. 긴 막대는 10, 칸에 든 그림은 낱개
function rods(n,c){return many(n,function(){return '<u class="'+c+'"></u>'})}
function frame(list,pic){return many(Math.ceil(list.length/10),function(f){return '<div>'+many(10,function(c){var k=list[f*10+c];return '<i class="'+(k||'')+'">'+(k?pic:'')+'</i>'})+'</div>'})}
function rep(k,n){var a=[];while(n-->0)a.push(k);return a}
// 나눗셈 그림: 단추를 누를 때마다 친구마다 하나씩 나눠 준다
function share(q){var pic=A.wrap(A.thing(q.icon)),d=S.done?q.a:S.deal,rest=q.x-d*q.y;
  return '<div class="share">'+many(q.y,function(){return '<div>'+A.wrap(A.animal(q.pal,{mood:S.done?'happy':''}))+'<span>'+many(d,function(){return pic})+'</span></div>'})+'</div>'+(S.done?'':'<div class="row"><div class="pile">'+(rest?many(rest,function(){return pic}):'다 나눠 줬어!')+'</div>'+(rest?btn('deal','','하나씩 나눠 주기','soft'):'')+'</div>')}
function picture(q){var pic=A.wrap(A.thing(q.icon,q.icon=='balloon'?'red':0)),x=q.x,y=q.y,tx=Math.floor(x/10),ty=Math.floor(y/10),ux=x%10,uy=y%10,r,f;
  if(q.op=='×')return x<10?dots(x,y):'<div class="packs">'+many(y,function(){return '<span>'+rods(tx,'a')+(ux?'<s>'+many(ux,function(){return '<i></i>'})+'</s>':'')+'</span>'})+'</div>';
  if(q.op=='+'){r=rods(tx,'a')+rods(ty,'b');f=rep('a',ux).concat(rep('b',uy))}
  else if(uy>ux){r=rods(tx-1,'a');f=rep('a',10+ux-uy).concat(rep('x',uy))} // 막대 하나를 풀어 낱개 10개로
  else{r=rods(tx-ty,'a')+rods(ty,'x');f=rep('a',ux-uy).concat(rep('x',uy))}
  return '<div class="frames">'+(r?'<p>'+r+'</p>':'')+frame(f,pic)+'</div>'}
function answers(q){return '<div class="nums">'+q.opts.map(function(o,i){return btn('num',i,o+(q.shop?'<small>원</small>':''),state(i))}).join('')+'</div>'}
var V={
home:function(){
  function lv(m,n){return btn('go',m+'-'+n,n+'','lv '+(save.level[m]==n?'now':''),'aria-label="'+NAMES[m]+' '+n+'단계"')}
  return '<div class="top"><span class="grow"></span>'+btn('book','','스티커북 '+save.stickers.length+' / '+STICK.length,'pill')+mute()+'</div><h1>소이의 숲속 심부름</h1><div class="menu">'+
  '<section><div class="who">'+pal('rabbit','happy')+'<h2>토끼랑 영어 읽기</h2></div>'+['e1','e2','e3'].map(function(m,i){return btn('go',m+'-'+(i+1),'<b>'+(i+1)+'</b>'+NAMES[m],'wide '+(save.eng==i+1?'now':''))}).join('')+'</section>'+
    '<section><div class="who">'+pal('dog','happy')+'<h2>보리랑 숫자 놀이</h2></div>'+['add','sub','mul','div'].map(function(m){return '<div class="lvrow"><span>'+NAMES[m]+'</span>'+lv(m,1)+lv(m,2)+lv(m,3)+'</div>'}).join('')+btn('go','mix-1',NAMES.mix,'wide mixb')+'</section>'+
  '<section><div class="who">'+pal('Soyi','happy')+'<h2>소이랑 퍼즐 놀이</h2></div>'+['tan','path'].map(function(m){return '<h3>'+NAMES[m]+'</h3><div class="lvrow three">'+lv(m,1)+lv(m,2)+lv(m,3)+'</div>'}).join('')+'</section></div>'},
play:function(){var q=S.q,e=eng();
  if(S.pop)return '<div class="top">'+round('home','home','처음으로')+'<span class="grow"></span>'+mute()+'</div><div class="prize"><h1>스티커 한 장!</h1><div class="big">'+stickPic(S.pop)+'</div>'+btn('more','','계속하기','next')+'</div>';
  return '<div class="top trail">'+round('home','home','처음으로')+'<div class="path" role="img" aria-label="'+S.ids.length+'문제 중 '+(S.i+1)+'번째">'+S.ids.map(function(_,i){return '<i class="'+(i<S.i||i==S.i&&S.done?'on':'')+'">'+(i==S.i?A.wrap(A.soyi(S.done?'happy':'')):'')+'</i>'}).join('')+'</div>'+mute()+'</div>'+
  '<div class="play '+(e?'eng ':'num ')+(brain()?'puz':q.t)+(q.story?' tale':'')+(S.anim?' in':'')+'"><div class="ask"><div class="host">'+pal(e?'rabbit':q.shop?'squirrel':q.t=='tan'?'cat':q.t=='path'?'frog':'dog',S.done?'happy':'')+'</div><div class="say">'+(S.done?q.win||'잘했어!':ask())+'</div>'+round('read','on','소리로 듣기')+'</div>'+
  (e?sentence():'')+'<div class="work">'+(brain()?Puzzle.body(q,S.done):body[q.t](q))+'</div>'+
  (e||S.done||brain()?'':answers(q))+
  (S.done?btn('next','',S.i==S.ids.length-1?'다 했다!':'다음','next'):!e&&!S.hint&&!q.show&&!brain()?btn('hint','','그림으로 보기','soft'):'')+'</div>'},
prize:function(){return '<div class="top">'+round('home','home','처음으로')+'<span class="grow"></span>'+mute()+'</div><div class="prize"><h1>'+(S.full?'스티커북 완성!':S.up?'다음 단계로!':'참 잘했어!')+'</h1><div class="cheer">'+pal('rabbit','happy')+pal('Soyi','happy')+pal('dog','happy')+'</div>'+
  (S.got.length?'<div class="got">'+S.got.map(function(k){return '<div>'+stickPic(k)+'</div>'}).join('')+'</div>':'')+'<div class="row">'+btn('go',S.mode+'-'+S.level,'한 번 더','next')+btn('book','','스티커북','next alt')+'</div></div>'},
book:function(){var full=save.stickers.length==STICK.length;return '<div class="top">'+round('home','home','처음으로')+'<h2>스티커북'+(save.books?' '+(save.books+1)+'권':'')+'</h2>'+mute()+'</div>'+(full?'<div class="row full"><p>소이야, 다 모았어!</p>'+btn('newbook','','새 스티커북 시작','next')+'</div>':'')+'<div class="stickers">'+STICK.map(function(k){return save.stickers.indexOf(k)>=0?btn('stick',k,stickPic(k)+'<span>'+k+'</span>'):'<div aria-label="아직 못 받은 스티커">'+stickPic(k)+'<span>?</span></div>'}).join('')+'</div>'}
};
function draw(){var id=document.activeElement&&document.activeElement.id;app.innerHTML=V[S.scr]();S.anim=false;var el=id&&document.getElementById(id);if(el)el.focus({preventScroll:true})}
draw();
window.__game={state:function(){return S},save:save,act:act,drop:drop};
})();
