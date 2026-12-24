// 숫자 문제. Numbers.modes[놀이][단계] = {n: 문제 수, make(i)}
(function(){
'use strict';
var mix=English.mix,rnd=English.rnd;
function range(a,b){var r=[];for(;a<=b;a++)r.push(a);return r}
function pairs(as,bs,ok){return English.combos([as,bs],99,function(x){return ok(x[0],x[1])})}
var ADD=[['bone','보리가 뼈다귀 {a}개를 찾았어. {b}개를 더 찾으면 모두 몇 개일까?'],['carrot','바구니에 당근이 {a}개 있어. {b}개를 더 담으면 모두 몇 개일까?'],['apple','사과를 {a}개 땄어. {b}개를 더 따면 모두 몇 개일까?'],['star','하늘에 별이 {a}개 떴어. {b}개가 더 뜨면 모두 몇 개일까?'],['egg','오리가 알 {a}개를 모았어. {b}개를 더 모으면 모두 몇 개일까?'],['candy','소이가 사탕 {a}개를 받았어. {b}개를 더 받으면 모두 몇 개일까?']];
var SUB=[['carrot','당근 {a}개 중에서 토끼가 {b}개를 먹었어. 몇 개 남았을까?'],['bone','뼈다귀 {a}개 중에서 보리가 {b}개를 숨겼어. 몇 개 남았을까?'],['balloon','풍선 {a}개 중에서 {b}개가 날아갔어. 몇 개 남았을까?'],['apple','사과 {a}개 중에서 {b}개를 친구에게 줬어. 몇 개 남았을까?'],['egg','알 {a}개 중에서 {b}개가 깨어났어. 몇 개 남았을까?'],['candy','사탕 {a}개 중에서 {b}개를 나눠 줬어. 몇 개 남았을까?']];
var CNT=['','한','두','세','네','다섯','여섯'];
function ga(n){return [1,3,6,7,8].indexOf(n)>=0?'이':'가'}
function fill(s,a,b){return s.replace('{a}',a).replace('{b}',b)}
function near(a,c){return mix([a].concat(mix(c.filter(function(x,i){return x>0&&x!=a&&c.indexOf(x)==i})).slice(0,3)))}
function add(list){return{n:list.length,make:function(i){var a=list[i][0],b=list[i][1],c=ADD[rnd(ADD.length)],t=(10-a%10)%10,r=a+b;
 return{t:'sum',op:'+',x:a,y:b,icon:c[0],text:fill(c[1],a,b),a:r,opts:near(r,[r-1,r+1,r-2,r+2,r+10,r>20?r-10:0]),
  tip:t&&b>t?a+' + '+t+' + '+(b-t)+' = '+(a+t)+' + '+(b-t):''}}}}
function sub(list){return{n:list.length,make:function(i){var a=list[i][0],b=list[i][1],c=SUB[rnd(SUB.length)],o=a%10,r=a-b;
 return{t:'sum',op:'−',x:a,y:b,icon:c[0],text:fill(c[1],a,b),a:r,opts:near(r,[r-1,r+1,r-2,r+2,r+3]),
  tip:a>10&&o&&b>o?a+' − '+o+' − '+(b-o)+' = 10 − '+(b-o):''}}}}
function times(kind,list){return{n:list.length,make:function(i){var g=list[i][0],n=list[i][1],k=kind=='mix'?(i%2?'pickEq':'pickPic'):kind,r=g*n,
  opts=near(r,[r+g,r-g,r+1,r-1,g+n]),ic=['candy','apple','balloon','cake'][rnd(4)],nm={candy:'사탕',apple:'사과',balloon:'풍선',cake:'케이크'}[ic];
  if(k=='plates')return{t:'groups',g:g,n:n,icon:['apple','carrot','egg','bone'][rnd(4)],text:g+'개씩 '+CNT[n]+' 접시야. 모두 몇 개일까?',a:r,opts:opts};
  if(k=='shop')return{t:'shop',g:g,n:n,icon:ic,text:g+'원짜리 '+nm+' '+CNT[n]+' 개는 모두 얼마일까?',a:r,opts:opts};
  // 순서만 바꾼 식(3×5와 5×3)은 헷갈리므로 보기에 함께 넣지 않는다
  var w=mix([[g,n+1],[g,n-1],[g+1,n],[g-1,n]].filter(function(x){return x[0]>1&&x[1]>1&&!(x[0]==n&&x[1]==g)})).slice(0,2),all=mix([[g,n]].concat(w));
  return{t:'match',pick:k,g:g,n:n,text:k=='pickEq'?g+ga(g)+' '+CNT[n]+' 개! 알맞은 곱셈식은 뭘까?':g+' 곱하기 '+n+'! 알맞은 그림은 뭘까?',a:g+'x'+n,opts:all}}}}
var modes={
 add:{1:add(pairs(range(2,9),range(2,9),function(a,b){return a+b>10})),
      2:add(pairs(range(11,18),range(2,8),function(a,b){return a+b<20})),
      3:add(pairs(range(13,29),range(3,9),function(a,b){return a%10+b>10&&a%10>0}).slice(0,60))},
 sub:{1:sub(pairs(range(5,10),range(1,8),function(a,b){return a-b>0&&a<10})),
      2:sub(pairs(range(10,19),range(2,9),function(a,b){return a==10||a%10>b})),
      3:sub(pairs(range(11,18),range(2,9),function(a,b){return a%10<b}))},
 mul:{1:times('plates',pairs([2,3,5],range(2,6),function(){return true})),
      2:times('shop',pairs([2,3,4,5],range(2,6),function(){return true})),
      3:times('mix',pairs([2,3,4,5,6],range(2,6),function(){return true}))}
};
window.Numbers={modes:modes,ga:ga,cnt:CNT};
})();
