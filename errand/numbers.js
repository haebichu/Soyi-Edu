// 숫자 문제. Numbers.modes[놀이][단계] = {n: 문제 수, make(i)}
// 같은 번호는 늘 같은 글이 된다. 글마다 녹음이 있으므로, 글을 바꾸면 녹음도 새로 만들어야 한다
(function(){
'use strict';
var mix=English.mix,rnd=English.rnd;
function range(a,b){var r=[];for(;a<=b;a++)r.push(a);return r}
function pairs(as,bs,ok){return English.combos([as,bs],999,function(x){return ok(x[0],x[1])})}
var ADD=[['bone','보리가 뼈다귀 {a}개를 찾았어. {b}개를 더 찾으면 모두 몇 개일까?'],['carrot','바구니에 당근이 {a}개 있어. {b}개를 더 담으면 모두 몇 개일까?'],['apple','사과를 {a}개 주웠어. {b}개를 더 주우면 모두 몇 개일까?'],['star','하늘에 별이 {a}개 떴어. {b}개가 더 뜨면 모두 몇 개일까?'],['egg','오리가 알 {a}개를 모았어. {b}개를 더 모으면 모두 몇 개일까?'],['candy','소이가 사탕 {a}개를 받았어. {b}개를 더 받으면 모두 몇 개일까?']];
var SUB=[['carrot','당근 {a}개 중에서 토끼가 {b}개를 먹었어. 몇 개 남았을까?'],['bone','뼈다귀 {a}개 중에서 보리가 {b}개를 숨겼어. 몇 개 남았을까?'],['balloon','풍선 {a}개 중에서 {b}개가 날아갔어. 몇 개 남았을까?'],['apple','사과 {a}개 중에서 {b}개를 친구에게 줬어. 몇 개 남았을까?'],['egg','알 {a}개 중에서 {b}개가 깨어났어. 몇 개 남았을까?'],['candy','사탕 {a}개 중에서 {b}개를 나눠 줬어. 몇 개 남았을까?']];
// 곱셈 이야기: 1단계는 식만, 2단계부터 가게와 상자
var MUL=[['candy','{a}원짜리 사탕 {n} 개는 모두 얼마일까?',1],['cake','{a}원짜리 케이크 {n} 개는 모두 얼마일까?',1],['apple','사과가 {a}개씩 {n} 상자 있어. 모두 몇 개일까?'],['egg','알이 {a}개씩 {n} 바구니 있어. 모두 몇 개일까?'],['balloon','{a}원짜리 풍선 {n} 개는 모두 얼마일까?',1]];
var CNT=['','한','두','세','네','다섯','여섯','일곱','여덟','아홉'];
function fill(s,a,b){return s.replace('{a}',a).replace('{b}',b).replace('{n}',CNT[b])}
function near(a,c){return mix([a].concat(mix(c.filter(function(x,i){return x>0&&x!=a&&c.indexOf(x)==i})).slice(0,3)))}
function same(list){return function(i){return list[i][0]+','+list[i][1]}} // 한 판에 같은 식이 두 번 나오지 않게 비교할 때 쓴다
function add(list){return{n:list.length,eq:same(list),make:function(i){var a=list[i][0],b=list[i][1],c=ADD[i%ADD.length],r=a+b,big=Math.max(a,b),s=Math.min(a,b),t=10-big%10;
 return{t:'sum',op:'+',x:a,y:b,icon:c[0],text:fill(c[1],a,b),a:r,opts:near(r,[r-1,r+1,r-2,r+2,r+10,r-10]),
  tip:s>9?(a-a%10)+' + '+(b-b%10)+' 하고, '+a%10+' + '+b%10:s>t?big+' + '+t+' + '+(s-t)+' = '+(big+t)+' + '+(s-t):(big-big%10)+'은 그대로, '+big%10+' + '+s}}}}
function sub(list){return{n:list.length,eq:same(list),make:function(i){var a=list[i][0],b=list[i][1],c=SUB[i%SUB.length],o=a%10,r=a-b;
 return{t:'sum',op:'−',x:a,y:b,icon:c[0],text:fill(c[1],a,b),a:r,opts:near(r,[r-1,r+1,r-2,r+2,r+10,r-10]),
  tip:b>9?(a-o)+' − '+(b-b%10)+' 하고, '+o+' − '+b%10:b>o?a+' − '+o+' − '+(b-o)+' = '+(a-o)+' − '+(b-o):(a-o)+'은 그대로, '+o+' − '+b}}}}
function mul(list,story){return{n:list.length,eq:same(list),make:function(i){var a=list[i][0],b=list[i][1],r=a*b,o=a%10,c=MUL[i%MUL.length];
 return{t:'sum',op:'×',x:a,y:b,icon:c[0],shop:story&&!!c[2],text:story?fill(c[1],a,b):a+' 곱하기 '+b+'! 얼마일까?',a:r,opts:near(r,[r+a,r-a,r+b,r-b,r+1,r-1,r+10,r-10]),
  tip:a<10?'':o?(a-o)+' × '+b+' 하고, '+o+' × '+b:'10이 '+a/10+'개씩 '+b+'번'}}}}
// 나눗셈: 나머지 없이 똑같이 나눠 주기
var DIV=[['carrot','rabbit','당근 {a}개를 토끼 {n} 마리에게'],['bone','dog','뼈다귀 {a}개를 강아지 {n} 마리에게'],['fish','cat','물고기 {a}마리를 고양이 {n} 마리에게'],['apple','pig','사과 {a}개를 돼지 {n} 마리에게'],['candy','squirrel','사탕 {a}개를 다람쥐 {n} 마리에게']];
function div(list,story){var k=story?4:1;return{n:list.length*k,eq:function(i){return same(list)(Math.floor(i/k))},make:function(i){var p=list[Math.floor(i/k)],a=p[0],b=p[1],c=DIV[story?(i%k+a)%5:rnd(5)],r=a/b;
 return{t:'sum',op:'÷',x:a,y:b,icon:c[0],pal:c[1],show:!!story,text:story?fill(c[2],a,b)+' 똑같이 나눠 주면 몇 개씩일까?'.replace('몇 개씩',c[0]=='fish'?'몇 마리씩':'몇 개씩'):a+' 나누기 '+b+'! 얼마일까?',a:r,opts:near(r,[r-1,r+1,r+2,r-2,r+3]),tip:''}}}}
function parts(ys,max,ok){return pairs(range(4,max),ys,function(a,b){return a%b==0&&a/b>1&&a/b<11&&(!ok||ok(a,b))})}
// 받아올림이나 받아내림이 없는 문제가 "쉽게"이다
var modes={
 add:{1:add(pairs(range(2,9),range(11,25),function(a,b){return b%10>0}).slice(0,60)),
      2:add(pairs(range(15,69),range(3,9),function(a,b){return a%10+b>10}).slice(0,60)),
      3:add(pairs(range(11,68),range(11,45),function(a,b){return a%10>0&&b%10>0&&a%10+b%10<10&&a+b<90}).slice(0,60))},
 sub:{1:sub(pairs(range(21,69),range(2,8),function(a,b){return a%10>b}).slice(0,60)),
      2:sub(pairs(range(21,69),range(3,9),function(a,b){return a%10>0&&a%10<b}).slice(0,60)),
      3:sub(pairs(range(23,89),range(11,55),function(a,b){return b%10>0&&a%10>b%10&&a-b>10}).slice(0,60))},
 mul:{1:mul(pairs(range(2,9),range(2,9),function(){return true})),
      2:mul(pairs(range(11,44),range(2,8),function(a,b){return a%10*b<10&&a*b<100}),true),
      3:mul(pairs(range(12,48),range(2,8),function(a,b){return a%10*b>=10&&a*b<100}),true)},
 div:{1:div(parts([2,3],12),true),
      2:div(parts([2,3,4,5],20,function(a,b){return a>12||b>3}),true),
      3:div(parts(range(2,9),30,function(a,b){return a/b<10}))}
};
window.Numbers={modes:modes};
})();
