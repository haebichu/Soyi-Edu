// 영어 문제. English.modes[단계][유형] = {n: 문제 수, make(i): i번째 문제}
// 같은 번호는 늘 같은 문장이 되므로, 게임이 번호를 기억해 반복을 막는다.
(function(){
'use strict';
var A=Art,SC=A.Scene,an=A.animals,cols=['red','blue','yellow','green','purple'],moods=['happy','sad','angry','sleepy'];
var NUM=['','one','two','three','four','five'];
var PR={rabbit:'She',dog:'He',cat:'She',sheep:'He',frog:'He',duck:'She',pig:'He',dragon:'She'};
var foods=['apple','carrot','fish','bone','cake','egg','banana','milk'],things=foods.concat(['book','key','cup','star']);
function rnd(n){return Math.floor(Math.random()*n)}
function mix(a){a=a.slice();for(var i=a.length;i>1;){var j=rnd(i--),t=a[i];a[i]=a[j];a[j]=t}return a}
function not(a){var x=[].slice.call(arguments,1);return mix(a.filter(function(k){return x.indexOf(k)<0}))}
function cap(s){return s[0].toUpperCase()+s.slice(1)}
function a(w){return (/^[aeiou]/.test(w)?'an ':'a ')+w}
function pl(k){return k=='cherry'?'cherries':k+'s'}
function some(t){return t=='milk'?'some milk':a(t)}
// 모든 조합을 만들고 고르게 섞은 뒤 앞에서 n개만 쓴다 (섞는 순서는 고정)
function combos(lists,n,ok){var r=[[]];lists.forEach(function(l){var q=[];r.forEach(function(x){l.forEach(function(v){q.push(x.concat([v]))})});r=q});
 if(ok)r=r.filter(ok);var s=7;for(var i=r.length;i>1;){s=(s*1103+12345)%65536;var j=s%i;i--;var t=r[i];r[i]=r[j];r[j]=t}return r.slice(0,n)}
function type(list,make){return{n:list.length,make:function(i){return make.apply(null,list[i])}}}
function choose(text,right,wrong,key){return{t:'choose',text:[text],a:right,opts:mix([right].concat(mix(wrong).slice(0,2))),key:key}}

// ---------- 1단계: 읽고 장면 고르기
var spots=[['on','bed'],['under','bed'],['next to','bed'],['on','table'],['under','table'],['on','chair'],['under','chair'],['on','box'],['in','box'],['next to','box'],['in','basket'],['next to','basket'],['in','car'],['next to','car'],['in','tree'],['under','tree'],['on','house'],['next to','house']];
function spotPic(k,s){return SC.where(A.animal(k),s[0],s[1])}
function otherPrep(s){return mix(spots.filter(function(x){return x[1]==s[1]&&x[0]!=s[0]}))[0]}
function otherPlace(s){return mix(spots.filter(function(x){return x[1]!=s[1]&&x[0]==s[0]}))[0]}
var one={
where:type(combos([an,spots],48),function(k,s){return choose('The '+k+' is '+s[0]+' the '+s[1]+'.',spotPic(k,s),[spotPic(k,otherPrep(s)),spotPic(not(an,k)[0],s),spotPic(k,otherPlace(s))])}),
has:type(combos([an,things],32),function(k,t){return choose('The '+k+' has '+some(t)+'.',SC.has(k,t),[SC.has(k,not(things,t)[0]),SC.has(not(an,k)[0],t)])}),
mood:type(combos([an,moods,['rain','sun','snow','night']],40),function(k,m,w){var W={rain:'It is raining.',sun:'It is sunny.',snow:'It is snowing.',night:'It is night.'};
 return choose(W[w]+' The '+k+' is '+m+'.',SC.mood(k,m,w),[SC.mood(k,not(moods,m)[0],w),SC.mood(k,m,not(['rain','sun','snow','night'],w)[0])])}),
count:type(combos([['duck','frog','cat','pig','rabbit','dog'],[2,3,4],['pond','grass']],24),function(k,n,p){return choose(cap(NUM[n])+' '+pl(k)+(p=='pond'?' swim in the pond.':' play on the grass.'),SC.count(k,n,p),[SC.count(k,n==4?3:n+1,p),SC.count(k,n,p=='pond'?'grass':'pond')])}),
runs:type(combos([an,['tree','house','car','box','chair']],24),function(k,p){return choose('The '+k+' runs to the '+p+'.',SC.runs(k,p),[SC.runs(k,not(['tree','house','car','box','chair'],p)[0]),SC.runs(not(an,k)[0],p)])}),
size:type(combos([an,an],24,function(x){return x[0]!=x[1]}),function(k,j){return choose('The big '+k+' is next to the small '+j+'.',SC.size(k,j),[SC.size(j,k),SC.size(k,not(an,k,j)[0])])}),
pair:type(combos([an,cols,cols],32,function(x){return x[1]!=x[2]}),function(k,h,b){return choose('The '+k+' has a '+h+' hat and a '+b+' balloon.',SC.pair(k,h,b),[SC.pair(k,b,h),SC.pair(k,h,not(cols,h,b)[0])])}),
gives:type(combos([an,foods,an],32,function(x){return x[0]!=x[2]}),function(k,t,j){return choose('The '+k+' gives '+some(t)+' to the '+j+'.',SC.gives(k,t,j),[SC.gives(j,t,k),SC.gives(k,not(foods,t)[0],j)])})
};

// ---------- 2단계: 읽고 그대로 하기
// items: {k, pic, w:틀렸을 때 반짝일 낱말}, goals: [[물건, 받을 곳], ...]
function it(k,c,w){return{k:c?c+' '+k:k,pic:A.wrap(A.thing(k,c)),w:w||(c?[c,k]:[k])}}
function sized(k,s){return{k:s+' '+k,pic:A.wrap(s=='big'?A.thing(k):'<g transform="translate(26 48) scale(.48)">'+A.thing(k)+'</g>'),w:[s,k]}}
function who(k){return{k:k,animal:k,w:[k]}}
function drag(text,items,targets,goals){return{t:'drag',text:[text],items:mix(items),targets:mix(targets),goals:goals}}
function tap(text,opts,seq){return{t:'tap',text:[text],opts:mix(opts),seq:seq}}
var act={
give:type(combos([foods,an],40),function(t,k){var o=not(foods,t),z=not(an,k);return drag('Give the '+t+' to the '+k+'.',[it(t),it(o[0]),it(o[1])],[who(k),who(z[0]),who(z[1])],[[t,k]])}),
big:type(combos([['cake','apple','fish','carrot','bone'],['big','small'],an],32),function(t,s,k){var o=s=='big'?'small':'big',z=not(an,k),u=not(['cake','apple','fish','carrot','bone'],t)[0];return drag('Give the '+s+' '+t+' to the '+k+'.',[sized(t,s),sized(t,o),sized(u,s)],[who(k),who(z[0]),who(z[1])],[[s+' '+t,k]])}),
wear:type(combos([cols,an],32),function(c,k){var o=not(cols,c),z=not(an,k);return drag('Put the '+c+' hat on the '+k+'.',[it('hat',c),it('hat',o[0]),it('ball',c)],[who(k),who(z[0]),who(z[1])],[[c+' hat',k]])}),
place:type(combos([['ball','apple','book','cup','egg'],[['on','table'],['under','table'],['on','chair'],['under','chair'],['on','box'],['in','box'],['next to','box'],['under','bed'],['on','bed'],['next to','table'],['next to','bed']]],40),function(t,s){var o=not(['ball','apple','book','cup','egg'],t);
 return{t:'place',text:['Put the '+t+' '+s[0]+' the '+s[1]+'.'],items:mix([it(t),it(o[0]),it(o[1])]),furn:s[1],zones:s[1]=='box'?['on','in','next to']:['on','under','next to'],goals:[[t,s[0]]],
  done:SC.where(A.thing(t),s[0],s[1])}}),
two:type(combos([foods,an,foods,an],40,function(x){return x[0]!=x[2]&&x[1]!=x[3]}),function(t,k,u,j){return drag('Give the '+t+' to the '+k+' and the '+u+' to the '+j+'.',[it(t),it(u),it(not(foods,t,u)[0])],[who(k),who(j),who(not(an,k,j)[0])],[[t,k],[u,j]])}),
count:type(combos([['egg','apple','carrot','fish','banana'],[2,3,4,5]],20),function(t,n){return{t:'count',text:['Put '+NUM[n]+' '+(t=='fish'?'fish':pl(t))+' in the basket.'],k:t,n:n}}),
seq:type(combos([['moon','star','sun','cloud','leaf','key'],['moon','star','sun','cloud','leaf','key']],24,function(x){return x[0]!=x[1]}),function(x,y){var o=not(['moon','star','sun','cloud','leaf','key'],x,y);return tap('First, tap the '+x+'. Then, tap the '+y+'.',[it(x),it(y),it(o[0]),it(o[1])],[x,y])}),
find:type(combos([an,moods,cols],40),function(k,m,c){function f(m2,c2){return{k:m2+c2,pic:A.wrap(A.animal(k,{mood:m2,hat:c2})),w:m2!=m?[m]:[c]}}var m2=not(moods,m)[0],c2=not(cols,c)[0];return tap('Find the '+m+' '+k+' with the '+c+' hat.',[f(m,c),f(m2,c),f(m,c2),f(m2,c2)],[m+c])}),
riddle:type([['can swim and quack',['duck']],['has long ears and can hop',['rabbit']],['says meow',['cat']],['has wings and a long tail',['dragon']],['is green and can jump',['frog']],['has soft white wool',['sheep']],['is pink and says oink',['pig']],['says woof and likes bones',['dog']],['has a yellow body and an orange bill',['duck']],['gives us wool for warm hats',['sheep']],['loves to eat carrots',['rabbit']],['likes to run after a mouse',['cat']]],function(s,r){var o=not(an,r[0],'dragon','frog').slice(0,3);return tap('Tap the animal that '+s+'.',[r[0]].concat(o).map(function(k){return{k:k,pic:A.wrap(A.animal(k)),w:s.split(' ').slice(-1)}}),r)})
};

// ---------- 3단계: 짧은 이야기 읽고 답하기
function P(k,m){return A.wrap(k=='Soyi'?A.soyi(m):A.animal(k,{mood:m}))}
function T(k,c){return A.wrap(A.thing(k,c))}
function L(k){return A.place(k)}
function N(k,n){var s='';for(var i=0;i<n;i++)s+='<g transform="translate('+(4+i%3*32)+' '+(18+Math.floor(i/3)*34)+') scale(.3)">'+A.thing(k)+'</g>';return A.wrap(s)}
function name(k){return k=='Soyi'?k:'the '+k}
// q: [질문, 정답 그림, 틀린 그림들, 답이 있는 문장 번호]
var stories={
kite:function(x,y,c,t){return[['Soyi has a '+c+' kite.','The wind is strong.','The kite is stuck in a tree!','The '+x+' helps her.'],[['Where is the kite?',L('tree'),[L('house'),L('car')],2],['Who helps Soyi?',P(x),[P(y),P(not(an,x,y)[0])],3],['What color is the kite?',T('kite',c),not(cols,c).slice(0,2).map(function(d){return T('kite',d)}),0]]]},
box:function(x,y,c,t){return[['The '+x+' is hungry.',PR[x]+' looks in the box.',PR[x]+' finds '+some(t)+'.','Now '+PR[x].toLowerCase()+' is happy.'],[['What is in the box?',T(t),not(foods,t).slice(0,2).map(function(d){return T(d)}),2],['How does the '+x+' feel now?',P(x,'happy'),[P(x,'sad'),P(x,'angry')],3],['Who is hungry?',P(x),[P(y),P('Soyi')],0]]]},
rain:function(x,y,c){return[['It is raining.','The '+x+' has no umbrella.','Soyi has a '+c+' umbrella, so they share it.','They walk home together.'],[['Who has an umbrella?',P('Soyi'),[P(x),P(y)],2],['How is the weather?',A.weather('rain'),[A.weather('sun'),A.weather('snow')],0],['What color is the umbrella?',T('umbrella',c),not(cols,c).slice(0,2).map(function(d){return T('umbrella',d)}),2]]]},
bone:function(x,y){if(x=='dog')x='pig';if(y=='dog')y='cat';if(x==y)y='frog';return[['The dog hides a bone under the tree.','The next day, he looks for it.','The bone is not there!','The '+x+' has it.'],[['Who has the bone now?',P(x),[P('dog'),P(y)],3],['Where did the dog hide the bone?',L('tree'),[L('bed'),L('house')],0],['What did the dog hide?',T('bone'),[T('fish'),T('key')],0]]]},
party:function(x,y,c,t){if(t=='cake')t='egg';return[['Today is the '+x+"'s birthday.",'Soyi makes a big cake.','The '+y+' brings '+some(t)+'.','They sing and eat together.'],[['Who has a birthday today?',P(x),[P(y),P('Soyi')],0],['What does the '+y+' bring?',T(t),[T('cake'),T(not(foods,t,'cake')[0])],2],['Who makes the cake?',P('Soyi'),[P(x),P(y)],1]]]},
lost:function(x,y,c,t){var u=['key','book','cup','ball'][foods.indexOf(t)%4],b=A.thing(u);return[['The '+x+' lost a '+u+'.','It is not on the bed.','It is not in the box.','Look! It is under the chair.'],[['Where is the '+u+'?',SC.where(b,'under','chair'),[SC.where(b,'on','bed'),SC.where(b,'in','box')],3],['What did the '+x+' lose?',T(u),not(['key','book','cup','ball'],u).slice(0,2).map(function(d){return T(d)}),0]]]},
race:function(x,y,c,t){var l=an.filter(function(k){return k!=x&&k!=y}),z=l[foods.indexOf(t)%l.length];return[['The '+x+', the '+y+', and the '+z+' run a race.','The '+x+' is fast, but the '+y+' is faster.','The '+z+' stops to eat '+some(t)+'.','The '+y+' wins!'],[['Who wins the race?',P(y),[P(x),P(z)],3],['Who stops to eat?',P(z),[P(x),P(y)],2],['What does the '+z+' eat?',T(t),not(foods,t).slice(0,2).map(function(d){return T(d)}),2]]]},
shop:function(x,y,c,t){var l=['apple','carrot','egg','banana','cake'],n=foods.indexOf(t),u=l[n%5],v=l[(n+1+n%3)%5];return[['Soyi goes to the shop.','She wants '+some(u)+'.','But there are no '+pl(u)+' today.','So she buys '+some(v)+'.'],[['What does Soyi buy?',T(v),[T(u),T(not(foods,u,v)[0])],3],['What did Soyi want first?',T(u),[T(v),T(not(foods,u,v)[0])],1]]]},
night:function(x,y){return[['It is night.','The '+x+' can not sleep.','The '+y+' reads a book to '+(PR[x]=='He'?'him':'her')+'.','Soon the '+x+' is asleep.'],[['Who reads the book?',P(y),[P(x),P('Soyi')],2],['Who can not sleep?',P(x),[P(y),P('Soyi')],1],['How is the '+x+' at the end?',P(x,'sleepy'),[P(x,'angry'),P(x,'sad')],3]]]},
paint:function(x,y,c,t){return[['The '+x+' paints a picture.','First, '+PR[x].toLowerCase()+' paints a yellow sun.','Next, '+PR[x].toLowerCase()+' paints a '+c+' flower.','Last, '+PR[x].toLowerCase()+' paints '+some(t)+'.'],[['What does the '+x+' paint first?',T('sun'),[T('flower',c),T(t)],1],['What does the '+x+' paint last?',T(t),[T('sun'),T('flower',c)],3],['What color is the flower?',T('flower',c),not(cols,c).slice(0,2).map(function(d){return T('flower',d)}),2]]]},
seed:function(x,y,c){return[['Soyi plants a seed.','She gives it water every day.','First, a small leaf comes up.','At last, there is a '+c+' flower!'],[['What comes up first?',T('leaf'),[T('flower',c),T('apple')],2],['What does Soyi give the seed?',T('water'),[T('milk'),T('candy')],1],['What does Soyi see at last?',T('flower',c),[T('leaf'),T('flower',not(cols,c)[0])],3]]]},
snow:function(x,y,c){return[['It is cold and white outside.','Soyi and the '+x+' make a snowman.','They give it a '+c+' hat.','The sun comes out, and the snowman gets smaller and smaller.'],[['What makes the snowman small?',T('sun'),[T('moon'),T('cloud')],3],['Who makes the snowman with Soyi?',P(x),[P(y),P(not(an,x,y)[0])],1],['What color is the hat?',T('hat',c),not(cols,c).slice(0,2).map(function(d){return T('hat',d)}),2]]]},
share:function(x,y,c,t){var n=3+foods.indexOf(t)%3,u=['apple','carrot','egg','banana'][foods.indexOf(t)%4],g=n==3?1:2;return[['The '+x+' has '+NUM[n]+' '+pl(u)+'.','The '+y+' has no '+pl(u)+'.','The '+x+' gives '+NUM[g]+' '+(g==1?u:pl(u))+' to the '+y+'.','They eat together.'],[['How many '+pl(u)+' does the '+x+' have now?',N(u,n-g),[N(u,n),N(u,n-g==1?2:1)],2],['Who had no '+pl(u)+'?',P(y),[P(x),P('Soyi')],1]]]},
late:function(x,y){return[['The '+x+' waits for the bus.','The bus is late.','"Come with me!" says the '+y+'. '+PR[y]+' has a car.','They drive to the pond.'],[['How do they go to the pond?',L('car'),[A.sc(A.bg()+A.g(A.thing('bus'),100,146,1.2)),A.sc(A.bg()+A.g(A.thing('bike'),100,146,1.1))],2],['Where do they go?',L('pond'),[L('house'),L('tree')],3],['Who has a car?',P(y),[P(x),P('Soyi')],2]]]},
hide:function(x,y){return[['They play hide and seek with Soyi.','The '+x+' hides behind the tree.','The '+y+' hides in the box.','Soyi looks in the box first.'],[['Who does Soyi find first?',P(y),[P(x),P(not(an,x,y)[0])],3],['Where is the '+x+'?',L('tree'),[L('box'),L('bed')],1]]]},
trip:function(x,y,c,t){var l=[['hat',c],['ball',c],['book'],['cup']],f=foods.indexOf(t)%4,k=l[f],o=l.filter(function(z){return z!=k});return[['Soyi goes to the pond with the '+x+'.','She takes a '+o[0][0]+' and a '+o[1][0]+'.','Oh no! She forgets her '+k[0]+'.','The '+x+' runs back to get it.'],[['What does Soyi forget?',T(k[0],k[1]),[T(o[0][0],o[0][1]),T(o[1][0],o[1][1])],2],['Who runs back?',P(x),[P(y),P('Soyi')],3]]]}
};
var cast=combos([an,an,cols,foods],12,function(x){return x[0]!=x[1]}),three={};
Object.keys(stories).forEach(function(k,j){var f=stories[k],nq=f('cat','pig','red','egg')[1].length;
 three[k]={n:nq*4,make:function(i){var s=f.apply(null,cast[(Math.floor(i/nq)*4+j+i%nq*3)%12]),q=s[1][i%nq];return{t:'choose',story:true,text:s[0],ask:q[0],a:q[1],opts:mix([q[1]].concat(q[2])),key:q[3]}}}});
window.English={modes:{1:one,2:act,3:three},mix:mix,rnd:rnd,combos:combos};
})();
