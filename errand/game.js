// 화면과 진행. 저장은 이 기기의 localStorage('errand-v1')에만 된다.
(function(){
'use strict';
var A=Art,mix=English.mix,rnd=English.rnd,KEY='errand-v1',DAY=864e5;
var app=document.getElementById('app'),live=document.getElementById('live');
var NAMES={e1:'그림 고르기',e2:'읽고 그대로 하기',e3:'이야기 읽기',add:'덧셈',sub:'뺄셈',mul:'곱셈',mix:'섞어 하기'};
// 스티커는 12장. 한 판에 두 장씩 받아 여섯 판이면 한 권이 찬다.
var STICK=['Soyi','rabbit','dog','sheep','dragon','squirrel','cat','frog','duck','pig','cake','star'];
var save={used:{},turn:{},wrong:{},stickers:[],books:0,level:{add:1,sub:1,mul:1},eng:1,mute:false};
try{var old=JSON.parse(localStorage.getItem(KEY));if(old)Object.keys(save).forEach(function(k){if(old[k]!==undefined)save[k]=old[k]})}catch(e){}
function keep(){try{localStorage.setItem(KEY,JSON.stringify(save))}catch(e){}}
var S={scr:'home'},timer=0;

// ---------- 소리
var ac=null,said=[];
function hush(){if(window.speechSynthesis)speechSynthesis.cancel()}
function speak(parts){
  live.textContent=parts.map(function(p){return p[0]}).join(' ');
  if(save.mute||!window.speechSynthesis)return;
  try{speechSynthesis.cancel();said=parts.map(function(p){var u=new SpeechSynthesisUtterance(p[0]),l=p[1]=='en'?'en-US':'ko-KR',vs=speechSynthesis.getVoices();u.lang=l;
    var v=vs.filter(function(v){return v.lang.replace('_','-')==l})[0];if(v)u.voice=v;u.rate=p[2]||.85;speechSynthesis.speak(u);return u})}catch(e){}
}
function tune(ns,d){if(save.mute)return;try{if(!ac)ac=new (window.AudioContext||window.webkitAudioContext)();ac.resume();ns.forEach(function(f,i){var o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*(d||.11);o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.16,t);g.gain.exponentialRampToValueAtTime(.001,t+.3);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+.3)})}catch(e){}}

// ---------- 문제 고르기: 다 풀기 전에는 같은 문제가 다시 나오지 않는다
function find(id){var p=id.split('.'),src=p[0][0]=='e'?English.modes[p[0][1]]:Numbers.modes[p[0]];return src&&src[p[1]]&&src[p[1]].n>+p[2]?src[p[1]]:null}
function fresh(group,kind,n){
  var key=group+'.'+kind,u=save.used[key]||(save.used[key]=[]),left=[],i;
  for(i=0;i<n;i++)if(u.indexOf(i)<0)left.push(i);
  if(!left.length){var last=u[u.length-1];u=save.used[key]=[];for(i=0;i<n;i++)if(i!=last)left.push(i)}
  i=left[rnd(left.length)];u.push(i);return key+'.'+i;
}
// 유형도 돌아가며 나온다: 한 판 안에서 겹치지 않고, 다음 판은 남은 유형부터
function kinds(group,all,n){var q=(save.turn[group]||[]).filter(function(k){return all.indexOf(k)>=0}),r=[];
  while(r.length<n){if(!q.length)q=mix(all);var i=0;while(i<q.length-1&&r.indexOf(q[i])>=0)i++;r.push(q.splice(i,1)[0])}
  save.turn[group]=q;return r}
function build(mode,level){
  var ids;
  if(mode[0]=='e'){var m=English.modes[mode[1]];ids=kinds(mode,Object.keys(m),mode=='e3'?4:6).map(function(k){return fresh(mode,k,m[k].n)})}
  else{ids=[];for(var i=0;i<6;i++){var k=mode=='mix'?['add','sub','mul'][i%3]:mode,l=mode=='mix'?save.level[k]:level;ids.push(fresh(k,l,Numbers.modes[k][l].n))}if(mode=='mix')ids=mix(ids)}
  // 며칠 전에 틀린 문제를 한 판에 하나까지만 섞는다
  var due=Object.keys(save.wrong).filter(function(id){return save.wrong[id]<=Date.now()&&find(id)&&ids.indexOf(id)<0&&(mode=='mix'?id[0]!='e':id.indexOf(mode[0]=='e'?mode+'.':mode+'.'+level+'.')==0)})[0];
  if(due)ids[ids.length-1]=due;
  keep();return ids}
function begin(mode,level){S={scr:'play',mode:mode,level:level,ids:build(mode,level),i:0,first:0,got:[]};load()}
function load(){var id=S.ids[S.i],p=id.split('.');S.q=find(id).make(+p[2]);S.no=[];S.slip=false;S.miss=0;S.done=false;S.sel=null;S.put=[];S.n=0;S.on=[];S.hint=false;S.flash=[];S.anim=true;draw();
  if(!eng())speak([[S.q.text,'ko']]);else{hush();if(S.i==0)speak([[ask(),'ko']])}}
function eng(){return S.mode[0]=='e'}
function win(){S.done=true;S.flash=[];tune([523,659,784,1047]);var id=S.ids[S.i],q=S.q;
  if(S.slip)save.wrong[id]=Date.now()+2*DAY;else{S.first++;delete save.wrong[id]}
  keep();
  if(eng())speak((q.story?[[q.text[q.key],'en',.8]]:q.text.map(function(t){return[t,'en',.8]})));
  else speak([[q.t=='sum'?q.x+(q.op=='+'?' 더하기 ':' 빼기 ')+q.y+(([2,4,5,9].indexOf(q.y%10)>=0)?'는 ':'은 ')+q.a+'!':q.g+Numbers.ga(q.g)+' '+Numbers.cnt[q.n]+' 개면 '+q.g*q.n+'! '+q.g+' 곱하기 '+q.n+'!','ko']]);
  draw()}
function slip(words){S.slip=true;S.miss++;S.flash=words||[];tune([330,294],.13);clearTimeout(timer);if(words)timer=setTimeout(function(){if(S.flash&&S.flash.length&&!S.done){S.flash=[];draw()}},2600)}
function sticker(){var left=STICK.filter(function(k){return save.stickers.indexOf(k)<0});if(!left.length)return null;var k=left[rnd(left.length)];save.stickers.push(k);S.got.push(k);keep();return k}

// ---------- 누르기와 끌기
var act={
  home:function(){hush();S={scr:'home'};draw()},
  mute:function(){save.mute=!save.mute;if(save.mute)hush();keep();draw()},
  go:function(v){var p=v.split('-');begin(p[0],+p[1])},
  book:function(){S={scr:'book'};draw()},
  newbook:function(){save.books++;save.stickers=[];keep();draw()},
  stick:function(k){speak([[k,'en',.75]])},
  word:function(w){speak([[w.replace(/[^A-Za-z']/g,''),'en',.7]])},
  read:function(){var q=S.q;if(eng())speak(q.text.concat(q.ask?[q.ask]:[]).map(function(t){return[t,'en',.7]}));else speak([[q.text,'ko']])},
  hint:function(){S.hint=true;draw()},
  choose:function(i){var q=S.q,o=q.opts[+i];if(S.done||S.no.indexOf(+i)>=0)return;if(o===q.a)return win();S.no.push(+i);slip();if(S.miss==1&&!q.story)speak([['다시 읽어 볼까?','ko']]);if(q.story)speak([['반짝이는 문장을 다시 읽어 봐!','ko']]);draw()},
  num:function(i){var q=S.q,o=q.opts[+i];if(S.done||S.no.indexOf(+i)>=0)return;if((q.t=='match'?o[0]+'x'+o[1]:o)===q.a)return win();S.no.push(+i);slip();S.hint=true;if(q.t=='groups'||q.t=='shop')for(S.on=[];S.on.length<q.n;)S.on.push(S.on.length);speak([['그림을 보고 다시 해 보자!','ko']]);draw()},
  group:function(i){if(S.done||S.on.indexOf(+i)>=0)return;S.on.push(+i);tune([440+S.on.length*60]);speak([[''+S.on.length*S.q.g,'ko',1]]);draw()},
  tap:function(k){var q=S.q;if(S.done||S.put.indexOf(k)>=0)return;if(k==q.seq[S.put.length]){S.put.push(k);if(S.put.length==q.seq.length)return win();tune([600])}else{var o=q.opts.filter(function(x){return x.k==k})[0];slip(q.seq.length>1?[q.seq[S.put.length]]:o.w)}draw()},
  item:function(k){if(S.done||used(k))return;S.sel=S.sel==k?null:k;tune([520]);draw()},
  target:function(k){if(!S.done&&S.sel)drop(S.sel,k)},
  add:function(){if(!S.done&&S.n<8){S.n++;S.flash=[];tune([440+S.n*50]);draw()}},
  less:function(){if(!S.done&&S.n>0){S.n--;draw()}},
  check:function(){if(S.done)return;if(S.n==S.q.n)win();else{slip([['','one','two','three','four','five'][S.q.n]]);draw()}},
  next:function(){
    var half=Math.floor(S.ids.length/2);
    if(S.i+1==half&&!S.pop){var k=sticker();if(k){S.pop=k;tune([784,1047]);speak([['스티커 한 장!','ko']]);return draw()}}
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
  speak([[S.full?'우아, 스티커북을 다 모았어!':S.got.length?'소이야, 스티커를 받았어!':'소이야, 참 잘했어!','ko']].concat(up?[[up,'ko']]:[]));draw()}
function used(k){return S.put.some(function(p){return p[0]==k})}
function drop(k,t){
  if(S.done||used(k))return;S.sel=null;var q=S.q,g=q.goals.filter(function(x){return x[0]==k&&x[1]==t})[0];
  if(g){S.put.push([k,t]);S.flash=[];if(S.put.length==q.goals.length)return win();tune([600]);return draw()}
  var it=q.items.filter(function(x){return x.k==k})[0],right=q.goals.filter(function(x){return x[0]==k})[0];
  slip(right?right[1].split(' '):S.q.goals.filter(function(x){return !used(x[0])})[0][0].split(' '));draw()}

app.addEventListener('click',function(e){if(dragged){dragged=false;return}var b=e.target.closest('[data-a]');if(b&&!b.disabled)act[b.dataset.a](b.dataset.v)});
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
window.addEventListener('pointercancel',function(e){release(e,false)});

// ---------- 그리기
var ICON={home:'<path d="M10 52 50 16l40 36v38H60V64H40v26H10z" fill="#1f3b33"/>',on:'<path d="M10 36h20l26-22v72L30 64H10z" fill="#1f3b33"/><path d="M68 34q14 16 0 32M80 22q26 28 0 56" fill="none" stroke="#1f3b33" stroke-width="8" stroke-linecap="round"/>',off:'<path d="M10 36h20l26-22v72L30 64H10z" fill="#1f3b33"/><path d="M68 38l24 24M92 38 68 62" stroke="#1f3b33" stroke-width="8" stroke-linecap="round"/>'};
function btn(a,v,html,cls,extra){return '<button type="button" id="'+a+'-'+String(v).replace(/ /g,'_')+'" data-a="'+a+'" data-v="'+v+'" class="'+(cls||'')+'" '+(extra||'')+'>'+html+'</button>'}
function round(a,ic,label){return btn(a,'',A.wrap(ICON[ic]),'round','aria-label="'+label+'"')}
function mute(){return round('mute',save.mute?'off':'on',save.mute?'소리 켜기':'소리 끄기')}
function pal(k,m){return A.wrap(k=='Soyi'?A.soyi(m):A.animal(k,{mood:m}),0,k)}
function stickPic(k){return k=='cake'||k=='star'?A.wrap(A.thing(k),0,k):pal(k)}
function ask(){var q=S.q;if(!eng())return q.text;return '소이야, '+(q.story?'이야기를 읽고 답을 골라 줘!':q.t=='choose'?'읽고 맞는 그림을 골라 줘!':q.t=='tap'?'읽고 그대로 눌러 줘!':q.t=='count'?'읽고 바구니에 담아 줘!':'읽고 그대로 옮겨 줘!')}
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
sum:function(q){return '<div class="eq">'+q.x+' '+q.op+' '+q.y+' = '+(S.done?'<b>'+q.a+'</b>':'<b class="qm">?</b>')+'</div>'+(S.hint?frames(q):'')},
groups:function(q){return '<div class="plates" style="--n:'+q.n+'">'+many(q.n,function(i){return btn('group',i,'<span class="'+(q.g<5?'few':'')+'">'+many(q.g,function(){return A.wrap(A.thing(q.icon))})+'</span>'+total(i),'plate '+(S.on.indexOf(i)>=0?'on':''),'aria-label="'+q.g+'개 접시"')})+'</div>'+after(q)},
shop:function(q){return '<div class="plates" style="--n:'+q.n+'">'+many(q.n,function(i){return btn('group',i,A.wrap(A.thing(q.icon))+'<u>'+q.g+'원</u>'+total(i),'good '+(S.on.indexOf(i)>=0?'on':''),'aria-label="'+q.g+'원"')})+'</div>'+after(q)},
match:function(q){return '<div class="eq">'+(q.pick=='pickPic'||S.done?q.g+' × '+q.n+(S.done?' = <b>'+q.g*q.n+'</b>':''):q.g+Numbers.ga(q.g)+' '+q.n+'개')+'</div>'+(q.pick=='pickEq'||S.hint&&!S.done?S.hint||q.pick=='pickEq'?dots(q.g,q.n):'':'')+(S.done&&q.pick=='pickPic'?dots(q.g,q.n):'')}
};
function many(n,f){var s='';for(var i=0;i<n;i++)s+=f(i);return s}
function total(i){var k=S.on.indexOf(i);return k<0?'':'<em>'+(k+1)*S.q.g+'</em>'}
function after(q){return S.done?'<div class="eq small">'+many(q.n,function(i){return(i?' + ':'')+q.g})+' = '+q.a+'<br>'+q.g+' × '+q.n+' = <b>'+q.a+'</b></div>':''}
function dots(g,n){return '<div class="dots">'+many(n,function(){return '<span>'+many(g,function(){return '<i></i>'})+'</span>'})+'</div>'}
// 10칸 판: 10을 만들고 남은 수가 보이게 한다
function frames(q){var add=q.op=='+',tot=add?q.x+q.y:q.x,pic=A.wrap(A.thing(q.icon,q.icon=='balloon'?'red':0));
  return '<div class="frames">'+many(Math.ceil(tot/10),function(f){return '<div>'+many(10,function(c){var k=f*10+c;return '<i class="'+(k>=tot?'':add?(k<q.x?'a':'b'):(k<q.x-q.y?'a':'x'))+'">'+(k<tot?pic:'')+'</i>'})+'</div>'})+'</div>'+(q.tip?'<div class="tip">'+q.tip+'</div>':'')}
function answers(q){return '<div class="nums '+(q.t=='match'?'three':'')+'">'+q.opts.map(function(o,i){return btn('num',i,q.t=='match'?(q.pick=='pickEq'?o[0]+' × '+o[1]:dots(o[0],o[1])):o+(q.t=='shop'?'<small>원</small>':''),state(i),q.t=='match'?'aria-label="'+o[0]+'개씩 '+o[1]+'묶음"':'')}).join('')+'</div>'}
var V={
home:function(){
  function lv(m,n){return btn('go',m+'-'+n,n+'','lv '+(save.level[m]==n?'now':''),'aria-label="'+NAMES[m]+' '+n+'단계"')}
  return '<div class="top"><span class="grow"></span>'+btn('book','','스티커북 '+save.stickers.length+' / '+STICK.length,'pill')+mute()+'</div><h1>소이의 숲속 심부름</h1><div class="menu">'+
  '<section><div class="who">'+pal('rabbit','happy')+'<h2>토끼랑 영어 읽기</h2></div>'+['e1','e2','e3'].map(function(m,i){return btn('go',m+'-'+(i+1),'<b>'+(i+1)+'</b>'+NAMES[m],'wide '+(save.eng==i+1?'now':''))}).join('')+'</section>'+
  '<div class="mid">'+pal('Soyi','happy')+'</div>'+
  '<section><div class="who">'+pal('dog','happy')+'<h2>보리랑 숫자 놀이</h2></div>'+['add','sub','mul'].map(function(m){return '<div class="lvrow"><span>'+NAMES[m]+'</span>'+lv(m,1)+lv(m,2)+lv(m,3)+'</div>'}).join('')+btn('go','mix-1',NAMES.mix,'wide mixb')+'</section></div>'},
play:function(){var q=S.q,e=eng();
  if(S.pop)return '<div class="top">'+round('home','home','처음으로')+'<span class="grow"></span>'+mute()+'</div><div class="prize"><h1>스티커 한 장!</h1><div class="big">'+stickPic(S.pop)+'</div>'+btn('more','','계속하기','next')+'</div>';
  return '<div class="top trail">'+round('home','home','처음으로')+'<div class="path" role="img" aria-label="'+S.ids.length+'문제 중 '+(S.i+1)+'번째">'+S.ids.map(function(_,i){return '<i class="'+(i<S.i||i==S.i&&S.done?'on':'')+'">'+(i==S.i?A.wrap(A.soyi(S.done?'happy':'')):'')+'</i>'}).join('')+'</div>'+mute()+'</div>'+
  '<div class="play '+(e?'eng ':'num ')+q.t+(q.story?' tale':'')+(S.anim?' in':'')+'"><div class="ask"><div class="host">'+pal(e?'rabbit':q.t=='shop'?'squirrel':'dog',S.done?'happy':'')+'</div><div class="say">'+(S.done?'잘했어!':ask())+'</div>'+round('read','on','소리로 듣기')+'</div>'+
  (e?sentence():'')+'<div class="work">'+body[q.t](q)+'</div>'+
  (e||S.done?'':answers(q))+
  (S.done?btn('next','',S.i==S.ids.length-1?'다 했다!':'다음','next'):!e&&q.t=='sum'&&!S.hint?btn('hint','','그림으로 보기','soft'):'')+'</div>'},
prize:function(){return '<div class="top">'+round('home','home','처음으로')+'<span class="grow"></span>'+mute()+'</div><div class="prize"><h1>'+(S.full?'스티커북 완성!':S.up?'다음 단계로!':'참 잘했어!')+'</h1><div class="cheer">'+pal('rabbit','happy')+pal('Soyi','happy')+pal('dog','happy')+'</div>'+
  (S.got.length?'<div class="got">'+S.got.map(function(k){return '<div>'+stickPic(k)+'</div>'}).join('')+'</div>':'')+'<div class="row">'+btn('go',S.mode+'-'+S.level,'한 번 더','next')+btn('book','','스티커북','next alt')+'</div></div>'},
book:function(){var full=save.stickers.length==STICK.length;return '<div class="top">'+round('home','home','처음으로')+'<h2>스티커북'+(save.books?' '+(save.books+1)+'권':'')+'</h2>'+mute()+'</div>'+(full?'<div class="row full"><p>소이야, 다 모았어!</p>'+btn('newbook','','새 스티커북 시작','next')+'</div>':'')+'<div class="stickers">'+STICK.map(function(k){return save.stickers.indexOf(k)>=0?btn('stick',k,stickPic(k)+'<span>'+k+'</span>'):'<div aria-label="아직 못 받은 스티커">'+stickPic(k)+'<span>?</span></div>'}).join('')+'</div>'}
};
function draw(){var id=document.activeElement&&document.activeElement.id;app.innerHTML=V[S.scr]();S.anim=false;var el=id&&document.getElementById(id);if(el)el.focus({preventScroll:true})}
draw();
window.__game={state:function(){return S},save:save,act:act,drop:drop};
})();
