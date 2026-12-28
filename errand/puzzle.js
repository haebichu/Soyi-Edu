// 칠교놀이와 길 찾기. Puzzle.modes[놀이][단계] = {n: 문제 수, make(i)}, 화면과 누르기는 Puzzle.start(api)
(function(){
'use strict';
var A=Art,rnd=English.rnd;
function many(n,f){var s='';for(var i=0;i<n;i++)s+=f(i);return s}
function eul(w){return w+((w.charCodeAt(w.length-1)-0xAC00)%28?'을':'를')}

// ---------- 칠교 조각. 모든 꼭짓점이 모눈 위에 있어서, 칸을 넷으로 나눈 세모로 겹침과 맞음을 정확히 따진다
var FORM={B:[[0,0],[2,0],[0,2]],M:[[0,0],[2,0],[1,1]],S:[[0,0],[1,0],[0,1]],Q:[[0,0],[1,0],[1,1],[0,1]],P:[[0,0],[1,0],[2,1],[1,1]]};
var COLOR={B:['#e4502f','#3f86e0'],M:['#f2a33a'],S:['#e874a4','#2fa7a0'],Q:['#ffc93c'],P:['#8b62c9']};
function poly(t,r,f){var p=FORM[t].map(function(a){return f?[-a[0],a[1]]:a}),i;for(i=0;i<r;i++)p=p.map(function(a){return[-a[1],a[0]]});
  var x=Math.min.apply(null,p.map(function(a){return a[0]})),y=Math.min.apply(null,p.map(function(a){return a[1]}));return p.map(function(a){return[a[0]-x,a[1]-y]})}
function size(p){return[Math.max.apply(null,p.map(function(a){return a[0]})),Math.max.apply(null,p.map(function(a){return a[1]}))]}
function inside(p,x,y){var c=false;for(var i=0,j=p.length-1;i<p.length;j=i++){var a=p[i],b=p[j];if((a[1]>y)!=(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
var QUARTER=[[.5,.2],[.8,.5],[.5,.8],[.2,.5]];
function atoms(c){var p=poly(c.t,c.r,c.f),o=[];for(var x=0;x<2;x++)for(var y=0;y<2;y++)QUARTER.forEach(function(q,k){if(inside(p,x+q[0],y+q[1]))o.push((x+c.x)+','+(y+c.y)+','+k)});return o}
function all(cs){var o={};cs.forEach(function(c){atoms(c).forEach(function(k){o[k]=1})});return o}
// [이름, [조각, 돌린 횟수, 뒤집음, x, y] ...]
var TAN={1:[
['집',[['M',1,0,0,0],['P',1,1,1,0],['S',3,0,0,1],['S',3,0,1,1]]],
['배',[['B',3,0,1,0],['M',0,0,0,2],['P',0,1,1,2],['S',2,0,2,2],['S',0,0,3,2]]],
['나무',[['B',2,0,0,0],['B',3,0,2,0],['S',2,0,1,2],['S',3,0,2,2]]],
['로켓',[['M',2,0,0,0],['B',0,0,0,1],['B',2,0,0,1],['S',0,0,0,3],['S',1,0,1,3]]],
['하트',[['M',2,0,0,0],['B',1,0,0,1],['S',2,0,2,0],['B',0,0,2,1],['S',3,0,3,0]]],
['여우',[['B',3,0,0,0],['M',1,0,1,0],['S',1,0,0,2],['S',0,0,1,2]]],
['트럭',[['B',0,0,0,0],['B',2,0,0,0],['M',3,0,2,0],['S',2,0,2,1]]],
['리본',[['B',3,0,0,0],['S',2,0,2,0],['B',1,0,1,1],['S',0,0,0,2]]],
['버섯',[['S',2,0,0,0],['B',0,0,1,0],['B',2,0,1,0],['S',3,0,3,0]]]],
2:[
['물고기',[['B',2,0,0,0],['B',3,0,2,0],['M',1,0,4,1],['P',0,0,0,2],['S',1,0,1,2],['Q',0,0,2,2],['S',0,0,3,2]]],
['고양이',[['B',3,0,0,0],['B',2,0,2,0],['M',0,0,1,1],['P',0,0,0,2],['S',1,0,1,2],['Q',0,0,2,2],['S',0,0,3,2]]],
['집',[['B',2,0,0,0],['B',3,0,2,0],['M',0,0,0,2],['S',3,0,0,2],['P',0,1,1,2],['S',2,0,2,2],['Q',0,0,3,2]]],
['돛단배',[['B',2,0,0,0],['B',3,0,2,0],['M',0,0,0,2],['P',0,1,1,2],['S',2,0,2,2],['Q',0,0,3,2],['S',0,0,4,2]]],
['거북이',[['B',2,0,0,0],['P',0,0,2,0],['B',3,0,2,0],['M',0,0,3,1],['S',2,0,4,1],['Q',0,0,1,2],['S',0,0,3,2]]],
['오리',[['S',2,0,0,0],['Q',0,0,1,0],['B',1,0,1,1],['P',1,1,1,1],['S',3,0,2,2],['M',2,0,2,3],['B',0,0,3,1]]],
['고래',[['S',3,0,3,0],['M',1,0,0,1],['B',0,0,1,1],['B',2,0,1,1],['Q',0,0,3,1],['S',0,0,3,2],['P',1,0,4,0]]],
['왕관',[['B',3,0,0,0],['M',1,0,2,0],['B',3,0,3,0],['S',2,0,5,0],['P',0,0,1,1],['S',1,0,4,1],['Q',0,0,5,1]]],
['나비',[['B',3,0,0,0],['P',1,0,3,0],['B',0,0,0,2],['M',1,0,2,1],['S',2,0,3,1],['Q',0,0,3,2],['S',1,0,3,3]]],
['나무',[['B',2,0,0,0],['B',3,0,2,0],['P',0,1,0,2],['S',2,0,1,2],['M',2,0,1,3],['Q',0,0,2,2],['S',3,0,3,2]]]],
3:[
['토끼',[['Q',0,0,0,0],['S',0,0,3,0],['B',2,0,2,0],['S',1,0,0,1],['P',1,1,0,1],['B',3,0,1,1],['M',0,0,2,2]]],
['앉은 토끼',[['P',0,0,1,0],['M',2,0,0,1],['S',1,0,1,1],['B',0,0,1,2],['B',2,0,1,2],['S',3,0,3,2],['Q',0,0,3,3]]],
['강아지',[['M',1,0,0,0],['P',1,1,1,0],['B',3,0,1,1],['S',2,0,3,1],['B',1,0,2,2],['Q',0,0,1,3],['S',3,0,3,3]]],
['백조',[['M',2,0,0,0],['S',1,0,1,0],['Q',0,0,1,1],['B',1,0,1,2],['P',1,1,1,2],['B',0,0,3,2],['S',3,0,2,3]]],
['기린',[['S',2,0,0,0],['P',1,1,1,0],['B',3,0,1,1],['B',0,0,1,3],['S',2,0,1,4],['M',2,0,2,3],['Q',0,0,3,4]]],
['공룡',[['P',0,1,0,0],['S',2,0,1,0],['Q',0,0,1,1],['B',0,0,1,2],['S',3,0,2,1],['M',1,0,2,2],['B',3,0,3,2]]],
['새',[['P',0,1,0,0],['M',1,0,1,0],['S',3,0,1,1],['B',1,0,1,2],['Q',0,0,2,1],['B',3,0,3,1],['S',1,0,4,3]]],
['닭',[['S',2,0,0,0],['Q',0,0,1,0],['M',0,0,1,1],['P',1,1,1,1],['B',2,0,2,0],['B',0,0,2,2],['S',2,0,2,3]]],
['부엉이',[['P',1,1,0,0],['S',3,0,0,1],['B',0,0,0,2],['B',2,0,0,2],['M',0,0,0,4],['S',2,0,1,0],['Q',0,0,1,1]]],
['낙타',[['S',1,0,0,0],['B',3,0,0,0],['P',0,0,1,1],['Q',0,0,1,2],['M',2,0,2,0],['B',1,0,2,1],['S',3,0,3,2]]],
['코끼리',[['M',2,0,0,0],['B',0,0,0,1],['B',1,0,1,0],['S',2,0,1,1],['P',1,1,2,1],['S',3,0,3,0],['Q',0,0,3,1]]]]};
var HELP=['','조각을 끌어서 빈 곳을 채워 줘!','조각을 콕 누르면 돌아가!','조각을 돌리고 뒤집어서 채워 줘!'];
function tan(level){var list=TAN[level];return{n:list.length,make:function(i){
  var sol=list[i][1].map(function(c){return{t:c[0],r:c[1],f:c[2],x:c[3],y:c[4]}}),w=0,h=0;
  sol.forEach(function(c){var s=size(poly(c.t,c.r,c.f));w=Math.max(w,c.x+s[0]);h=Math.max(h,c.y+s[1])});
  return{t:'tan',level:level,name:list[i][0],text:eul(list[i][0])+' 만들어 보자!',help:HELP[level],win:list[i][0]+' 완성!',sol:sol,cells:all(sol),w:w,h:h,seams:level==2?[0,2,4]:[]}}}}

// ---------- 길 찾기. 번호마다 늘 같은 지도가 나오도록 정해진 순서의 난수를 쓴다
var DIR={U:[0,-1],D:[0,1],L:[-1,0],R:[1,0]},DN={U:'위로',D:'아래로',L:'왼쪽으로',R:'오른쪽으로'};
function key(p){return p[0]+','+p[1]}
function step(p,d){return[p[0]+DIR[d][0],p[1]+DIR[d][1]]}
function open(q,p){return p[0]>=0&&p[1]>=0&&p[0]<q.n&&p[1]<q.n&&!q.wet[key(p)]}
// 지금 자리에서 (당근을 줍고) 집까지 가는 가장 짧은 길
function route(q,from,got){
  if(q.carrot&&key(from)==key(q.carrot))got=true;
  var first={p:from,g:!q.carrot||got,way:''},line=[first],seen={};seen[key(from)+first.g]=1;
  while(line.length){var c=line.shift();if(c.g&&key(c.p)==key(q.home))return c.way;
    for(var d in DIR){var p=step(c.p,d);if(!open(q,p))continue;var g=c.g||key(p)==key(q.carrot),k=key(p)+g;if(seen[k])continue;seen[k]=1;line.push({p:p,g:g,way:c.way+d})}}
  return null}
function turns(w){var n=0;for(var i=1;i<w.length;i++)if(w[i]!=w[i-1])n++;return n}
var RULE={1:{n:4,wet:[2,3],len:[3,4],turn:1,spare:1},2:{n:5,wet:[5,7],len:[5,7],turn:2,spare:1},3:{n:6,wet:[7,10],len:[8,11],turn:3,spare:0}};
var PTEXT={1:'화살표를 놓아서 소이를 집에 데려다줘!',2:'웅덩이를 피해서 집에 가 보자!',3:'당근을 먼저 줍고 집에 가자!'};
function map(level,i){var o=RULE[level],s=level*7919+i*104729+17;function R(a,b){s=(s*1103515245+12345)%2147483648;return a+Math.floor(s/2147483648*(b-a+1))}
  for(;;){var q={n:o.n,wet:{},carrot:null},used={},spot=function(){for(;;){var p=[R(0,o.n-1),R(0,o.n-1)];if(!used[key(p)]){used[key(p)]=1;return p}}};
    q.start=spot();q.home=spot();if(level==3)q.carrot=spot();for(var k=R(o.wet[0],o.wet[1]);k--;)q.wet[key(spot())]=1;
    var w=route(q,q.start,false);if(w&&w.length>=o.len[0]&&w.length<=o.len[1]&&turns(w)>=o.turn&&(level<2||w.length>Math.abs(q.start[0]-q.home[0])+Math.abs(q.start[1]-q.home[1]))){q.t='path';q.level=level;q.max=w.length+o.spare;q.text=PTEXT[level];q.help='';q.win='집에 도착했어!';return q}}}
var MAPS=30;
function path(level){return{n:MAPS,make:function(i){return map(level,i)}}}

// ---------- 화면
var api,G; // G: 지금 문제의 상태
function begin(q){
  if(q.t=='tan')G={q:q,slot:null,pc:q.sol.map(function(c){var turn=q.level>1;return{t:c.t,r:turn?rnd(4):c.r,f:c.t=='P'&&q.level==3?rnd(2):c.f,x:null,y:null}})};
  else G={q:q,way:[],sel:null,bad:null,pos:q.start,got:false,run:0,msg:''}}
function pts(p,x,y){return p.map(function(a){return(a[0]+x)+','+(a[1]+y)}).join(' ')}
function shape(c,x,y,a){return '<polygon points="'+pts(poly(c.t,c.r,c.f),x,y)+'" '+a+'/>'}
// 조각이 기다리는 자리의 가운데
var TRAY=[[1.15,1.15],[3.45,1.15],[5.7,1.15],[1.15,3.35],[3.1,3.35],[4.55,3.35],[6,3.35]],ORDER='BMPQS';
function layout(){var q=G.q,wide=innerWidth>innerHeight,low=G.pc.length<6,tw=6.9,th=4.5,w=Math.max(q.w+.8,wide?5:6.9),h=Math.max(q.h+.7,wide?5:0);
  return wide?{W:w+tw+.3,H:h,bx:(w-q.w)/2,by:(h-q.h)/2,bw:w,bh:h,tx:w+.3,ty:(h-th)/2,cut:w}:{W:6.9,H:h+th+.2,bx:(6.9-q.w)/2,by:(h-q.h)/2,bw:6.9,bh:h,tx:0,ty:h+.2,cut:0}}
function seats(){var o=G.pc.map(function(_,i){return i}).sort(function(a,b){return ORDER.indexOf(G.pc[a].t)-ORDER.indexOf(G.pc[b].t)||a-b}),r=[];
  // 큰 조각부터 큰 자리에 앉힌다. 네다섯 조각이면 자리를 고르게 쓴다
  var spots=G.pc.length<6?[[1.15,1.2],[3.45,1.2],[5.7,1.2],[2,3.35],[4.6,3.35]]:TRAY;o.forEach(function(i,n){r[i]=spots[n]});return r}
function where(i,L,st){var c=G.pc[i];if(c.x!==null)return[L.bx+c.x,L.by+c.y];var s=size(poly(c.t,c.r,c.f));return[L.tx+st[i][0]-s[0]/2,L.ty+st[i][1]-s[1]/2]}
function paint(i){var n=0;for(var k=0;k<i;k++)if(G.pc[k].t==G.pc[i].t)n++;return COLOR[G.pc[i].t][n]}
function tanBody(done){var q=G.q,L=layout(),st=seats(),s='',i;
  s+='<rect x="0" y="0" width="'+L.bw+'" height="'+L.bh+'" rx=".45" fill="#fffaf0"/>'+(done?'':'<rect x="'+L.tx+'" y="'+L.ty+'" width="6.9" height="4.5" rx=".45" fill="#fff" fill-opacity=".55"/>');
  q.sol.forEach(function(c){s+=shape(c,L.bx+c.x,L.by+c.y,'fill="#c9d6c4" stroke="#7f9a86" stroke-width=".16" stroke-linejoin="round"')});
  q.sol.forEach(function(c){s+=shape(c,L.bx+c.x,L.by+c.y,'fill="#dfe8d8" stroke="#dfe8d8" stroke-width=".03"')});
  if(!done)q.seams.forEach(function(k){var c=q.sol[k];s+=shape(c,L.bx+c.x,L.by+c.y,'fill="none" stroke="#7f9a86" stroke-width=".05" stroke-dasharray=".12 .1"')});
  if(G.slot&&!done)s+=shape(G.slot,L.bx+G.slot.x,L.by+G.slot.y,'class="glow" fill="#ffd45e" stroke="#e4502f" stroke-width=".1" stroke-linejoin="round"');
  var o=G.pc.map(function(_,k){return k}).sort(function(a,b){return(G.pc[a].x===null)-(G.pc[b].x===null)});
  o.forEach(function(k){var p=where(k,L,st),c=G.pc[k];s+='<g data-p="'+k+'"'+(G.want===k&&c.x===null?' class="want"':'')+'>'+(c.x===null?'<circle cx="'+(L.tx+st[k][0])+'" cy="'+(L.ty+st[k][1])+'" r=".8" fill="#fff" fill-opacity="0"/>':'')+shape(c,p[0],p[1],'fill="'+paint(k)+'" stroke="#fff" stroke-width=".07" stroke-linejoin="round"')+'</g>'});
  return '<div class="tanbox" style="--r:'+(L.W/L.H).toFixed(3)+'"><svg viewBox="0 0 '+L.W+' '+L.H+'" role="img" aria-label="'+q.name+' 칠교 그림">'+s+'</svg></div>'+
   (done?'':'<div class="row">'+(q.level==3?api.btn('flip','','<svg viewBox="-.2 -.3 2.4 1.6">'+shape({t:'P',r:0,f:0},0,0,'fill="'+COLOR.P[0]+'"')+'</svg>뒤집기','soft flip'):'')+api.btn('help','','도와줘!','soft')+'</div>')}
function fits(k,x,y){var c={t:G.pc[k].t,r:G.pc[k].r,f:G.pc[k].f,x:x,y:y},busy=all(G.pc.filter(function(p,i){return i!=k&&p.x!==null}));return atoms(c).every(function(a){return G.q.cells[a]&&!busy[a]})}
// 놓은 자리에서 가장 가까운, 꼭 맞는 모눈 자리를 찾는다
function put(k,fx,fy){var c=G.pc[k],best=null;for(var x=Math.floor(fx)-1;x<=fx+2;x++)for(var y=Math.floor(fy)-1;y<=fy+2;y++){var d=(x-fx)*(x-fx)+(y-fy)*(y-fy);if(d<.75&&(!best||d<best[0])&&fits(k,x,y))best=[d,x,y]}
  if(!best){c.x=c.y=null;return false}c.x=best[1];c.y=best[2];if(G.slot){var got=all(G.pc.filter(function(p){return p.x!==null}));if(atoms(G.slot).some(function(a){return got[a]})){G.slot=null;G.want=null}}return true}
function out(c){c.x=c.y=null}
function same(c,s){return c.x!==null&&c.t==s.t&&atoms(c).join()==atoms(s).join()}
function tanHelp(){var q=G.q,slot=null,k,busy;
  function free(){busy=all(G.pc.filter(function(p){return p.x!==null}));return q.sol.filter(function(s){return atoms(s).every(function(a){return !busy[a]})&&G.pc.some(function(p){return p.t==s.t&&p.x===null})})[0]}
  slot=free();
  if(!slot){ // 다르게 놓아서 막혔으면 답과 다른 조각만 돌려보낸다
    G.pc.forEach(function(c){if(c.x!==null&&!q.sol.some(function(s){return same(c,s)}))out(c)});slot=free()}
  if(!slot)return;
  for(k=0;k<G.pc.length;k++)if(G.pc[k].t==slot.t&&G.pc[k].x===null)break;
  G.pc[k].r=slot.r;G.pc[k].f=slot.f;G.slot=slot;G.want=k}

function arrow(d){return '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 12 88 52H65v36H35V52H12z" transform="rotate('+{U:0,R:90,D:180,L:270}[d]+' 50 50)" fill="currentColor"/></svg>'}
function on(b,p,s,x){var w=100*s;return '<g '+(x||'')+' style="transform:translate('+(p[0]*100)+'px,'+(p[1]*100)+'px)"><g transform="translate('+(50-w/2)+' '+(94-w)+') scale('+s+')">'+b+'</g></g>'}
function pathBody(done){var q=G.q,s='',x,y,N=q.n*100;
  for(y=0;y<q.n;y++)for(x=0;x<q.n;x++){s+='<rect x="'+(x*100+3)+'" y="'+(y*100+3)+'" width="94" height="94" rx="20" fill="'+((x+y)%2?'#c3e6ae':'#d3efc2')+'"/>';if(q.wet[x+','+y])s+='<ellipse cx="'+(x*100+50)+'" cy="'+(y*100+54)+'" rx="42" ry="30" fill="#4fb0e4"/><ellipse cx="'+(x*100+50)+'" cy="'+(y*100+50)+'" rx="35" ry="22" fill="#8ad2f5"/>'}
  s+=A.pl('house',q.home[0]*100+50,q.home[1]*100+93);
  if(q.carrot&&!G.got)s+=on(A.thing('carrot'),q.carrot,.8,'id="carrot"');
  s+=on(A.soyi(done?'happy':''),G.pos,.98,'id="walker"');
  var slots=many(q.max,function(i){var d=G.way[i];return api.btn('slot',i,d?arrow(d):'','slot '+(G.bad===i?'bad ':'')+(G.sel===i?'sel':''),'aria-label="'+(i+1)+'번째 '+(d?DN[d]:'빈칸')+'"'+(d?'':' disabled'))});
  return '<div class="pathbox"><svg class="board" viewBox="0 0 '+N+' '+N+'" role="img" aria-label="길 지도">'+s+'</svg><div class="pad"><div class="slots">'+slots+'</div>'+(done?'':'<div class="arrows">'+['L','U','D','R'].map(function(d){return api.btn('arrow',d,arrow(d),'arr','aria-label="'+DN[d]+'"')}).join('')+'</div><div class="row">'+api.btn('erase','','지우기','soft')+api.btn('start','','출발!','next')+api.btn('help','','도와줘!','soft')+'</div>')+'</div></div>'}
function reset(){G.pos=G.q.start;G.got=false;G.bad=null;G.msg=''}
function say(t){G.msg=t;api.speak([[t,'ko']],250)}
function walk(){var q=G.q,me=G,i=0;reset();G.sel=null;G.run=1;api.hush();api.draw();
  function el(id){return document.getElementById(id)}
  function stop(t,bad){me.run=0;if(bad!==undefined){me.bad=bad;me.sel=bad}api.tune([330,294],.13);say(t);api.draw()}
  function go(){if(!api.now(me))return;
    [].forEach.call(document.querySelectorAll('.slot'),function(s,k){s.classList.toggle('on',k==i)});
    if(i>=me.way.length)return stop(me.pos==q.start?'화살표를 먼저 놓아 줘!':q.carrot&&!me.got?'당근을 먼저 주워 줘!':'집까지 조금 더 가야 해!');
    var p=step(me.pos,me.way[i]);if(!open(q,p))return stop('여기서 막혔어! 이 화살표를 바꿔 봐!',i);
    me.pos=p;var w=el('walker');if(w)w.style.transform='translate('+p[0]*100+'px,'+p[1]*100+'px)';api.tune([440+i*35]);
    if(q.carrot&&!me.got&&key(p)==key(q.carrot)){me.got=true;setTimeout(function(){var c=el('carrot');if(c&&api.now(me)){c.style.display='none';api.tune([784,1047])}},380)}
    i++;
    if(key(p)==key(q.home)&&(!q.carrot||me.got))return setTimeout(function(){if(api.now(me)){me.run=0;me.msg='';api.win()}},620);
    setTimeout(go,560)}
  setTimeout(go,350)}
// 맞게 놓인 화살표까지는 그대로 두고 그다음 하나만 알려 준다
function pathHelp(){var q=G.q,p=q.start,got=false,i=0,left;reset();
  for(;i<G.way.length;i++){var n=step(p,G.way[i]);if(!open(q,n))break;var g=got||!!q.carrot&&key(n)==key(q.carrot);left=route(q,n,g);if(left===null||left.length+i+1>q.max)break;p=n;got=g}
  left=route(q,p,got);if(!left)return;G.way[i]=left[0];G.sel=null;G.bad=null;G.tip=i}

var act={
  flip:function(){var c=G.pc.filter(function(p){return p.t=='P'})[0];if(!c)return;c.f=c.f?0:1;out(c);api.tune([520,660]);api.draw()},
  help:function(){if(G.run)return;api.helped();if(G.q.t=='tan'){tanHelp();api.speak([['반짝이는 곳에 놓아 봐!','ko']],100)}else{pathHelp();api.speak([['화살표 하나를 알려 줄게!','ko']],100)}api.draw()},
  arrow:function(d){if(G.run)return;reset();if(G.sel!==null){G.way[G.sel]=d;G.sel=null}else if(G.way.length<G.q.max)G.way.push(d);else{say('칸이 꽉 찼어! 바꿀 화살표를 눌러 봐!');return api.draw()}api.tune([440+G.way.length*30]);api.draw()},
  slot:function(i){if(G.run)return;i=+i;var s=G.sel;reset();G.sel=s===i?null:i;api.tune([520]);api.draw()},
  erase:function(){if(G.run||!G.way.length)return;var s=G.sel;reset();G.way.splice(s===null?G.way.length-1:s,1);G.sel=null;api.draw()},
  start:function(){if(!G.run)walk()}
};

// ---------- 칠교 조각 끌기
var hold=null;
function at(e){var s=document.querySelector('.tanbox svg');if(!s)return null;var r=s.getBoundingClientRect(),L=layout(),k=Math.min(r.width/L.W,r.height/L.H);return[(e.clientX-r.left-(r.width-L.W*k)/2)/k,(e.clientY-r.top-(r.height-L.H*k)/2)/k]}
function live(){return G&&G.q.t=='tan'&&api.now(G)&&!api.done()}
document.addEventListener('pointerdown',function(e){var b=e.target.closest&&e.target.closest('[data-p]');if(!b||hold||!live())return;var p=at(e),k=+b.getAttribute('data-p');hold={id:e.pointerId,k:k,el:b,x:p[0],y:p[1],cx:e.clientX,cy:e.clientY,from:where(k,layout(),seats()),moved:false}});
window.addEventListener('pointermove',function(e){if(!hold||e.pointerId!=hold.id)return;if(!hold.moved&&Math.abs(e.clientX-hold.cx)+Math.abs(e.clientY-hold.cy)<9)return;if(!hold.moved){ // 누른 조각을 화면에서 떼었다 붙이면 아이패드에서 끌기가 끊길 수 있어, 맨 위에 복사본을 띄운다
    hold.moved=true;hold.top=hold.el.cloneNode(true);hold.top.removeAttribute('data-p');hold.top.style.pointerEvents='none';hold.el.style.opacity=.15;hold.el.ownerSVGElement.appendChild(hold.top)}
  var p=at(e);if(p)hold.top.setAttribute('transform','translate('+(p[0]-hold.x)+' '+(p[1]-hold.y)+')')});
function drop(e,ok){if(!hold||e.pointerId!=hold.id)return;var h=hold;hold=null;if(!live())return;var c=G.pc[h.k],p=at(e),L=layout();
  if(!h.moved||!ok||!p){if(ok&&!h.moved){if(c.x!==null)out(c);else if(G.q.level>1)c.r=(c.r+1)%4;api.tune([500])}return api.draw()}
  if(put(h.k,h.from[0]+p[0]-h.x-L.bx,h.from[1]+p[1]-h.y-L.by)){if(G.pc.every(function(q){return q.x!==null}))return api.win();api.tune([600])}else api.tune([300]);
  api.draw()}
window.addEventListener('pointerup',function(e){drop(e,true)});
window.addEventListener('pointercancel',function(e){drop(e,false)});
window.addEventListener('resize',function(){if(live()&&!hold)api.draw()});

window.Puzzle={modes:{tan:{1:tan(1),2:tan(2),3:tan(3)},path:{1:path(1),2:path(2),3:path(3)}},act:act,begin:begin,
  body:function(q,done){return q.t=='tan'?tanBody(done):pathBody(done)},msg:function(){return G.msg||''},
  start:function(a){api=a},state:function(){return G},put:put,route:route,atoms:atoms,
  words:['조각을 끌어서 빈 곳을 채워 줘!','조각을 콕 누르면 돌아가!','조각을 돌리고 뒤집어서 채워 줘!','화살표를 먼저 놓아 줘!','당근을 먼저 주워 줘!','집까지 조금 더 가야 해!','여기서 막혔어! 이 화살표를 바꿔 봐!','칸이 꽉 찼어! 바꿀 화살표를 눌러 봐!','반짝이는 곳에 놓아 봐!','화살표 하나를 알려 줄게!']};
})();
