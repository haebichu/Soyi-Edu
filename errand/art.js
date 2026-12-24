// 그림 모음. 모두 이 게임을 위해 직접 그린 것. window.Art 로 내보낸다.
(function(){
'use strict';
var INK='#1f3b33';
var COL={red:'#e8344a',blue:'#3f86e0',yellow:'#ffc52e',green:'#45b05a',purple:'#8b62c9'};
var DARK={red:'#b81f36',blue:'#2660ad',yellow:'#dd9a12',green:'#2c8440',purple:'#6540a0'};
function dot(x,y,r){return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+INK+'"/><circle cx="'+(x+r*.3)+'" cy="'+(y-r*.35)+'" r="'+r*.35+'" fill="#fff"/>'}
function line(d,w,c){return '<path d="'+d+'" fill="none" stroke="'+(c||INK)+'" stroke-width="'+(w||2.6)+'" stroke-linecap="round" stroke-linejoin="round"/>'}
// 표정: e=[왼눈x, 오른눈x, 눈y, 크기], m=[입x, 입y, 폭]
function face(mood,e,m){
  var a=e[0],b=e[1],y=e[2],r=e[3],x=m[0],v=m[1],w=m[2];
  if(mood=='sleepy')return line('M'+(a-r)+' '+y+'q'+r+' '+r+' '+2*r+' 0M'+(b-r)+' '+y+'q'+r+' '+r+' '+2*r+' 0',2.8)+'<ellipse cx="'+x+'" cy="'+(v+2)+'" rx="3" ry="3.6" fill="'+INK+'"/><g fill="#3f6fc0" font-family="Andika,sans-serif" font-weight="700"><text x="80" y="22" font-size="17">z</text><text x="90" y="11" font-size="12">z</text></g>';
  var eyes=dot(a,y,r)+dot(b,y,r);if(w==1&&(!mood||mood=='happy'))return eyes;if(w==1)w=4;
  if(mood=='sad')return eyes+line('M'+(a-r-2)+' '+(y-r-2)+'l'+(r+3)+' -4M'+(b+r+2)+' '+(y-r-2)+'l-'+(r+3)+' -4',2.6)+line('M'+(x-w)+' '+(v+5)+'q'+w+' -'+w*1.2+' '+2*w+' 0')+'<path d="M'+(a-3)+' '+(y+r+2)+'q-6 9 0 11 6-2 0-11z" fill="#4aa8ee"/>';
  if(mood=='angry')return eyes+line('M'+(a-r-2)+' '+(y-r-6)+'l'+(r+5)+' 5M'+(b+r+2)+' '+(y-r-6)+'l-'+(r+5)+' 5',3.4)+line('M'+(x-w)+' '+(v+4)+'q'+w+' -'+w+' '+2*w+' 0',3);
  return eyes+(mood=='happy'?'<path d="M'+(x-w-1)+' '+v+'h'+(2*w+2)+'q-1 '+w*1.7+' -'+(w+1)+' '+w*1.7+'t-'+(w+1)+' -'+w*1.7+'z" fill="#c22b45"/>':line('M'+(x-w)+' '+v+'q'+w+' '+w*1.2+' '+2*w+' 0'));
}
function cheeks(a,b,y,c){return '<g fill="'+(c||'#ff9d9d')+'" opacity=".8"><circle cx="'+a+'" cy="'+y+'" r="4"/><circle cx="'+b+'" cy="'+y+'" r="4"/></g>'}
// 등장인물: 100x100, 발끝이 y=97 근처. top=모자를 얹을 [x,y]
var AN={
rabbit:{e:[40,60,47,4.2],m:[50,57,4],top:[50,33],b:'<path d="M37 36C24 20 27 2 35 2s12 14 11 32z" fill="#b9a7a0"/><path d="M38 30C31 18 32 8 35 8s7 10 6 22z" fill="#ffc9cf"/><path d="M55 34C54 14 60 4 68 4c10 0 12 10 22 20-10 6-18-2-20-4-1 8-4 12-8 17z" fill="#b9a7a0"/><circle cx="76" cy="80" r="8" fill="#fff"/><ellipse cx="50" cy="80" rx="22" ry="18" fill="#b9a7a0"/><ellipse cx="50" cy="84" rx="13" ry="13" fill="#fff"/><ellipse cx="50" cy="48" rx="27" ry="21" fill="#c9b8b0"/><ellipse cx="50" cy="57" rx="13" ry="9" fill="#fff"/><path d="M47 51h6l-3 4z" fill="#e8718a"/><path d="M29 66q21 9 42 0l2 7q-23 10-46 0z" fill="#3a9d6b"/><path d="M62 70l10 15-10 2-6-14z" fill="#2c8157"/><path d="M36 96h11M53 96h11" stroke="#a8958d" stroke-width="7" stroke-linecap="round"/>'+cheeks(30,70,55)},
dog:{e:[38,62,42,4.4],m:[50,58,5],top:[50,21],b:'<path d="M70 82c22 4 26-22 12-25-10-1-10 12-2 12-1 6-8 5-13 3z" fill="#d9823a"/><path d="M22 34 24 6l20 14zM78 34 76 6 56 20z" fill="#d9823a"/><path d="M27 24l1-11 9 7zM73 24l-1-11-9 7z" fill="#ffd9c2"/><ellipse cx="50" cy="79" rx="22" ry="19" fill="#e89a50"/><path d="M50 66q16 4 13 20-13 14-26 0-3-16 13-20z" fill="#fff6ea"/><path d="M50 16c20 0 31 12 31 28 0 15-14 24-31 24S19 59 19 44c0-16 11-28 31-28z" fill="#e89a50"/><path d="M20 48q12-4 20 4 4-6 10-6t10 6q8-8 20-4c-2 13-14 20-30 20s-28-7-30-20z" fill="#fff6ea"/><ellipse cx="38" cy="32" rx="4" ry="2.6" fill="#fff6ea"/><ellipse cx="62" cy="32" rx="4" ry="2.6" fill="#fff6ea"/><ellipse cx="50" cy="52" rx="5" ry="3.6" fill="#1f3b33"/><path d="M28 64q22 10 44 0L50 84z" fill="#3f6fd0"/><circle cx="50" cy="73" r="3" fill="#fff"/><path d="M36 96h11M53 96h11" stroke="#fff6ea" stroke-width="7" stroke-linecap="round"/>'+cheeks(27,73,54)},
cat:{e:[38,62,42,4.4],m:[50,54,4],top:[50,22],b:'<path d="M70 86c22 2 24-20 16-34" fill="none" stroke="#6b74a0" stroke-width="8" stroke-linecap="round"/><path d="M22 36 22 8l20 13zM78 36 78 8 58 21z" fill="#6b74a0"/><ellipse cx="50" cy="80" rx="21" ry="18" fill="#8a93bd"/><ellipse cx="50" cy="85" rx="12" ry="12" fill="#eef0fa"/><ellipse cx="50" cy="44" rx="30" ry="25" fill="#8a93bd"/><path d="M50 20v11M41 22l2 8M59 22l-2 8" stroke="#6b74a0" stroke-width="4" stroke-linecap="round"/><ellipse cx="50" cy="54" rx="12" ry="8" fill="#eef0fa"/><path d="M47 48h6l-3 4z" fill="#e8718a"/><path d="M14 46l14 3M14 56l14-2M86 46l-14 3M86 56l-14-2" stroke="#1f3b33" stroke-width="1.6"/><path d="M36 96h11M53 96h11" stroke="#6b74a0" stroke-width="7" stroke-linecap="round"/>'},
sheep:{e:[42,58,48,4],m:[50,57,4],top:[50,22],b:'<path d="M36 80v14M64 80v14" stroke="#6f7fc0" stroke-width="9" stroke-linecap="round"/><path d="M18 78a17 17 0 0 1-4-33 20 20 0 0 1 24-26 22 22 0 0 1 36 4 19 19 0 0 1 14 29 16 16 0 0 1-8 27z" fill="#fff" stroke="#d5def2" stroke-width="2"/><path d="M18 78a17 17 0 0 1-10-9q26 8 80-10a16 16 0 0 1-8 20z" fill="#d5def2"/><ellipse cx="50" cy="51" rx="22" ry="19" fill="#9fb0ea"/><path d="M28 43q-16-3-15 8 9 7 17-1zM72 43q16-3 15 8-9 7-17-1z" fill="#8496da"/>'+cheeks(34,66,57,'#ffb3cf')},
frog:{e:[33,67,27,5],m:[50,50,11],top:[50,27],b:'<path d="M18 92q-8-26 16-24M82 92q8-26-16-24" fill="none" stroke="#4d9c31" stroke-width="11" stroke-linecap="round"/><ellipse cx="50" cy="78" rx="24" ry="18" fill="#6cc24a"/><ellipse cx="50" cy="82" rx="15" ry="13" fill="#e4f7c8"/><circle cx="33" cy="26" r="13" fill="#6cc24a"/><circle cx="67" cy="26" r="13" fill="#6cc24a"/><ellipse cx="50" cy="46" rx="35" ry="22" fill="#6cc24a"/><circle cx="33" cy="26" r="8.5" fill="#fff"/><circle cx="67" cy="26" r="8.5" fill="#fff"/><path d="M12 96h20M68 96h20M40 96h20" stroke="#4d9c31" stroke-width="6" stroke-linecap="round"/>'+cheeks(23,77,50)},
duck:{e:[39,61,34,4.4],m:[50,58,1],top:[50,14],b:'<path d="M20 62Q4 64 8 84q14 4 22-8zM80 62q16 2 12 22-14 4-22-8z" fill="#f5b92e"/><ellipse cx="50" cy="74" rx="29" ry="21" fill="#ffd84d"/><circle cx="50" cy="36" r="24" fill="#ffd84d"/><path d="M46 13q-2-9 6-11 0 6 5 9" fill="#ffd84d" stroke="#f5b92e" stroke-width="2"/><path d="M36 45q14-9 28 0 4 8-14 9-18-1-14-9z" fill="#f2792b"/><path d="M38 48q12 4 24 0" stroke="#b84f12" stroke-width="2" fill="none"/><path d="M34 96h14M52 96h14" stroke="#f2792b" stroke-width="7" stroke-linecap="round"/>'+cheeks(30,70,44)},
pig:{e:[36,64,40,4.4],m:[50,62,5],top:[50,20],b:'<path d="M74 78q14 2 12-8-6-6-8 2 2 8 12 6" fill="none" stroke="#e9779a" stroke-width="4" stroke-linecap="round"/><path d="M24 30 20 8l22 11zM76 30l4-22-22 11z" fill="#e9779a"/><ellipse cx="50" cy="79" rx="25" ry="18" fill="#ffabc0"/><circle cx="50" cy="44" r="28" fill="#ffb7ca"/><ellipse cx="50" cy="51" rx="13" ry="9" fill="#ee7f9f"/><ellipse cx="45" cy="51" rx="2.6" ry="4" fill="#8c2f50"/><ellipse cx="55" cy="51" rx="2.6" ry="4" fill="#8c2f50"/><path d="M34 96h12M54 96h12" stroke="#e9779a" stroke-width="7" stroke-linecap="round"/>'},
dragon:{e:[36,64,34,5],m:[50,47,6],top:[50,12],b:'<path d="M22 62Q0 52 6 32q14 0 24 20zM78 62q22-10 16-30-14 0-24 20z" fill="#ffd95a"/><path d="M72 86q22 4 20-14" fill="none" stroke="#2fa79f" stroke-width="9" stroke-linecap="round"/><ellipse cx="50" cy="74" rx="26" ry="22" fill="#48c5b8"/><ellipse cx="50" cy="79" rx="15" ry="15" fill="#e4fbe9"/><path d="M34 18 29 4l15 9zM66 18 71 4l-15 9z" fill="#ff8a5c"/><path d="M50 10c26 0 32 18 30 30S66 60 50 60 22 52 20 40 24 10 50 10z" fill="#5bd6c8"/><path d="M50 60c-14 0-24-5-28-13q28 8 56 0c-4 8-14 13-28 13z" fill="#37b3a8"/><path d="M34 96h12M54 96h12" stroke="#2fa79f" stroke-width="7" stroke-linecap="round"/>'+cheeks(27,73,44,'#ff9d86')},
squirrel:{e:[36,60,63,4.5],m:[48,72,4],top:[48,16],b:'<path d="M72 88c30-4 28-44 10-46-12 0-12 14-4 16-2 14-10 14-14 18z" fill="#a8553a"/><ellipse cx="48" cy="68" rx="29" ry="27" fill="#d9825a"/><ellipse cx="48" cy="77" rx="17" ry="17" fill="#ffe6cc"/><path d="M12 48C14 20 32 14 48 14s34 6 36 34q-36 12-72 0z" fill="#7a4a8c"/><path d="M12 48q36 12 72 0-1-7-4-13-32 10-64 0-3 6-4 13z" fill="#5c3370"/><path d="M48 15q-2-8 6-11" fill="none" stroke="#5c3370" stroke-width="6" stroke-linecap="round"/><ellipse cx="48" cy="68" rx="3" ry="2" fill="#1f3b33"/><path d="M34 95h9M53 95h9" stroke="#a8553a" stroke-width="7" stroke-linecap="round"/>'+cheeks(27,69,70)}
};
function hat(c){return '<ellipse cx="0" cy="0" rx="25" ry="6" fill="'+DARK[c]+'"/><path d="M-16 0v-14q0-8 16-8t16 8V0q-16 5-32 0z" fill="'+COL[c]+'"/><path d="M-16-6q16 5 32 0v6q-16 5-32 0z" fill="#fff" opacity=".85"/>'}
function animal(k,o){o=o||{};var a=AN[k];return a.b+face(o.mood,a.e,a.m)+(o.hat?'<g transform="translate('+a.top[0]+' '+(a.top[1]+2)+')">'+hat(o.hat)+'</g>':'')}
// 소이: 첫 게임에서 꾸민 모습을 그대로 쓴다
var LOOK={style:0,color:0,wear:0};
try{var old=JSON.parse(localStorage.getItem('picnic-v1'));if(old&&old.look)LOOK=old.look}catch(e){}
function soyi(mood){var m=LOOK,h=['#3b2630','#7a452c','#c9824a'][m.color]||'#3b2630',w=['#e8344a','#ffc52e','#3f86e0','#8b62c9'][m.wear]||'#e8344a',
 back=['<path d="M22 34a28 28 0 0 1 56 0v22q0 8-9 8H31q-9 0-9-8z" fill="'+h+'"/>','<path d="M26 38Q6 34 8 58q8 8 16-6zM74 38q20-4 18 20-8 8-16-6z" fill="'+h+'"/><circle cx="24" cy="39" r="4.5" fill="'+w+'"/><circle cx="76" cy="39" r="4.5" fill="'+w+'"/>','<path d="M22 34a28 28 0 0 1 56 0l4 46q-10 6-18 0H36q-8 6-18 0z" fill="'+h+'"/>'][m.style]||'';
 return back+'<path d="M43 82v13M57 82v13" stroke="#f6c9a4" stroke-width="6"/><path d="M37 96h9M54 96h9" stroke="#43204f" stroke-width="6" stroke-linecap="round"/><path d="M38 66 27 76M62 66l11 10" stroke="#f6c9a4" stroke-width="6" stroke-linecap="round"/><path d="M39 60h22l9 27H30z" fill="'+w+'"/><path d="M39 60q11 12 22 0l2 7q-13 10-26 0z" fill="#fff"/><circle cx="50" cy="38" r="25" fill="#ffdcbd"/><path d="M23 40C20 16 36 9 50 9s30 7 27 31q-5-5-7-13-18 6-37-2-3 10-10 15z" fill="'+h+'"/>'+face(mood,[40,60,42,4],[50,50,5])+cheeks(33,67,49)+'<path d="M66 18q-8-9-9 0t9 0q8 8 9 0t-9 0z" fill="'+w+'"/>'}
// 물건: 100x100. 색이 있는 것은 c를 받는다
var TH={
apple:'<path d="M50 30C30 16 10 30 14 56c3 22 18 36 36 32 18 4 33-10 36-32 4-26-16-40-36-26z" fill="#e8344a"/><path d="M50 30q-2-14 6-22" stroke="#7c4a22" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M56 18q14-14 26-4-12 14-26 4z" fill="#45b05a"/><ellipse cx="30" cy="46" rx="6" ry="10" fill="#fff" opacity=".45"/>',
carrot:'<path d="M66 30C80 44 40 84 14 92 20 64 50 16 66 30z" fill="#f2832b"/><path d="M50 40l8 8M40 54l8 7M30 68l7 6" stroke="#c95f12" stroke-width="3" stroke-linecap="round"/><path d="M64 32q-4-20 6-26 6 8 2 20 10-12 22-6-4 12-20 12 8 4 6 10-10 0-16-10z" fill="#45b05a"/>',
fish:'<path d="M66 50 94 26v48z" fill="#2c6cc0"/><path d="M34 26q18-16 28 4zM40 74q12 12 22-4z" fill="#2c6cc0"/><ellipse cx="42" cy="50" rx="36" ry="26" fill="#58a6ee"/><path d="M36 26q12 24 0 48M52 28q12 22 0 44" fill="none" stroke="#cfe6fb" stroke-width="5"/>'+dot(22,45,5)+line('M13 58q5 5 9 1'),
bone:'<g transform="rotate(-35 50 50)" fill="#fff6e0" stroke="#c39c62" stroke-width="4"><path d="M26 42a11 11 0 1 0-15 8 11 11 0 1 0 15 8h48a11 11 0 1 0 15-8 11 11 0 1 0-15-8z"/></g>',
cake:'<rect x="12" y="50" width="76" height="38" rx="6" fill="#ffd9a0"/><path d="M12 66h76v7H12z" fill="#e8344a"/><path d="M8 48q0-12 12-12h60q12 0 12 12 0 12-9 12t-10-8q0 10-10 10t-10-10q0 14-10 14t-10-14q-1 10-11 10T22 52q-1 8-8 8t-6-12z" fill="#ff9dba"/><path d="M50 36V18" stroke="#4fc6c0" stroke-width="7"/><path d="M50 2q9 9 0 15-9-6 0-15z" fill="#ffb52e"/><path d="M4 90h92" stroke="#4fc6c0" stroke-width="7" stroke-linecap="round"/>',
egg:'<path d="M50 8c20 0 32 32 32 50S68 92 50 92 18 76 18 58 30 8 50 8z" fill="#fff3dc" stroke="#d9b77f" stroke-width="3"/><g fill="#e6bd84"><circle cx="38" cy="42" r="4"/><circle cx="60" cy="54" r="5"/><circle cx="42" cy="70" r="4"/></g>',
book:'<path d="M50 24Q30 12 8 20v60q22-8 42 4 20-12 42-4V20q-22-8-42 4z" fill="#8b62c9"/><path d="M50 26Q32 16 14 23v50q18-5 36 4 18-9 36-4V23q-18-7-36 3z" fill="#fff"/><path d="M50 26v51M22 34q10-3 20 2M22 46q10-3 20 2M58 36q10-5 20-2M58 48q10-5 20-2" stroke="#b9a6dc" stroke-width="3" fill="none"/>',
banana:'<path d="M20 14q4-6 10-4 0 40 58 56 2 8-4 12Q24 86 20 14z" fill="#ffd53d"/><path d="M26 24q8 40 58 50" fill="none" stroke="#dba714" stroke-width="3"/><path d="M20 14q4-6 10-4l0 8-9 2z" fill="#7c5a22"/>',
key:'<circle cx="30" cy="34" r="20" fill="none" stroke="#e0a21a" stroke-width="12"/><path d="M44 48l40 40M70 74l12-12M58 62l10-10" stroke="#e0a21a" stroke-width="11" stroke-linecap="round"/>',
cup:'<path d="M70 38h10a14 14 0 0 1 0 30H68" fill="none" stroke="#2f9c9a" stroke-width="8"/><path d="M16 28h58l-5 52q-1 8-9 8H30q-8 0-9-8z" fill="#4fc6c0"/><ellipse cx="45" cy="28" rx="29" ry="8" fill="#d9f6f3"/>',
milk:'<path d="M26 38 36 16h28l10 22v54H26z" fill="#fff" stroke="#8cc4ea" stroke-width="3"/><path d="M36 8h28v10H36z" fill="#3f86e0"/><path d="M26 66q12-9 24 0t24 0v26H26z" fill="#3f86e0"/><path d="M26 38h48L64 16H36z" fill="#a9d2f7"/>',
star:'<path d="M50 6l13 28 31 4-23 21 6 31-27-15-27 15 6-31L6 38l31-4z" fill="#ffd23f" stroke="#f2a92b" stroke-width="4" stroke-linejoin="round"/>',
moon:'<path d="M62 8a44 44 0 1 0 30 62A38 38 0 0 1 62 8z" fill="#ffe27a" stroke="#e0b03a" stroke-width="4" stroke-linejoin="round"/>',
sun:'<g stroke="#f7a823" stroke-width="8" stroke-linecap="round">'+[0,45,90,135,180,225,270,315].map(function(a){return '<path d="M50 5v9" transform="rotate('+a+' 50 50)"/>'}).join('')+'</g><circle cx="50" cy="50" r="28" fill="#ffcb2e"/>',
cloud:'<path d="M20 74a18 18 0 0 1 2-36 26 26 0 0 1 48-6 21 21 0 0 1 8 42z" fill="#fff" stroke="#9cc3e6" stroke-width="4"/>',
water:'<path d="M50 8c22 30 32 42 32 56a32 32 0 0 1-64 0c0-14 10-26 32-56z" fill="#4aa8ee"/><path d="M34 62q0 16 14 18" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>',
leaf:'<path d="M50 94V52" stroke="#2c8440" stroke-width="7" stroke-linecap="round"/><path d="M50 56Q18 58 16 28q32-2 34 28zM50 50q2-26 32-26 0 26-32 26z" fill="#5cc46f"/><path d="M20 94h60" stroke="#8f5a34" stroke-width="9" stroke-linecap="round"/>',
candy:'<path d="M26 40 4 28v44l22-12zM74 40l22-12v44L74 60z" fill="#ff9dba"/><circle cx="50" cy="50" r="28" fill="#e8344a"/><path d="M50 22q18 14 0 28t0 28M30 32q20 6 20 18t20 18" fill="none" stroke="#fff" stroke-width="6"/>',
bus:'<rect x="5" y="22" width="90" height="54" rx="10" fill="#ffc52e"/><path d="M5 58h90v8H5z" fill="#e8344a"/><g fill="#c8efff"><rect x="12" y="31" width="17" height="19" rx="3"/><rect x="33" y="31" width="17" height="19" rx="3"/><rect x="54" y="31" width="17" height="19" rx="3"/><path d="M76 31h15v36H76z"/></g><g fill="#1f3b33"><circle cx="26" cy="77" r="11"/><circle cx="70" cy="77" r="11"/></g><g fill="#fff"><circle cx="26" cy="77" r="4"/><circle cx="70" cy="77" r="4"/></g>',
bike:'<g fill="none" stroke-linecap="round" stroke-linejoin="round"><circle cx="24" cy="66" r="19" stroke="#1f3b33" stroke-width="5"/><circle cx="76" cy="66" r="19" stroke="#1f3b33" stroke-width="5"/><path d="M24 66 38 38h28L48 66zM38 38l10 28M66 38l10 28" stroke="#e8344a" stroke-width="6"/><path d="M34 28l4 10M27 27h15M66 38l-4-14h12" stroke="#1f3b33" stroke-width="6"/></g>',
snowman:'<circle cx="50" cy="68" r="27" fill="#fff" stroke="#b5d3ea" stroke-width="3"/><circle cx="50" cy="30" r="19" fill="#fff" stroke="#b5d3ea" stroke-width="3"/>'+dot(43,27,3)+dot(57,27,3)+'<path d="M50 32l14 4-14 3z" fill="#f2832b"/><g fill="#1f3b33"><circle cx="50" cy="60" r="3"/><circle cx="50" cy="72" r="3"/></g>'
};
var TC={
hat:function(c){return '<g transform="translate(50 74) scale(1.8 2)">'+hat(c)+'</g>'},
ball:function(c){return '<circle cx="50" cy="50" r="40" fill="'+COL[c]+'"/><path d="M50 10q-26 40 0 80M50 10q26 40 0 80M10 50h80" fill="none" stroke="#fff" stroke-width="5"/>'},
balloon:function(c){return '<path d="M50 70q-10 14 2 26" fill="none" stroke="'+INK+'" stroke-width="2.5"/><path d="M50 4c22 0 32 16 32 32S64 68 50 68 18 52 18 36 28 4 50 4z" fill="'+COL[c]+'"/><path d="M44 74l6-8 6 8z" fill="'+DARK[c]+'"/><ellipse cx="36" cy="26" rx="6" ry="10" fill="#fff" opacity=".5"/>'},
kite:function(c){return '<path d="M58 4 90 34 46 68 26 30z" fill="'+COL[c]+'"/><path d="M58 4 26 30l27 3z" fill="'+DARK[c]+'"/><path d="M58 4l-5 29-7 35M26 30l27 3 37 1" stroke="#fff" stroke-width="3" fill="none"/><path d="M46 68q-20 2-14 14t-18 12" fill="none" stroke="'+INK+'" stroke-width="3"/>'},
flower:function(c){var p='';for(var i=0;i<6;i++)p+='<ellipse cx="50" cy="16" rx="11" ry="14" transform="rotate('+i*60+' 50 34)"/>';return '<path d="M50 40v54" stroke="#2c8440" stroke-width="6"/><path d="M50 78q-22 2-24-16 22-2 24 16zM50 86q20 0 24-16-20-2-24 16z" fill="#5cc46f"/><g fill="'+COL[c]+'">'+p+'</g><circle cx="50" cy="34" r="10" fill="'+(c=='yellow'?'#a8642a':'#ffe27a')+'"/>'},
umbrella:function(c){return '<path d="M50 14v66q0 12-12 12-10 0-10-9" fill="none" stroke="#7c4a22" stroke-width="6" stroke-linecap="round"/><path d="M6 54Q10 12 50 10t44 44q-8-9-15 0-7-9-14.5 0-7-9-14.5 0-7-9-14.5 0-7-9-14.5 0-8-9-15 0z" fill="'+COL[c]+'"/><path d="M50 10Q32 24 35.500 54M50 10q18 14 14.500 44" fill="none" stroke="'+DARK[c]+'" stroke-width="3"/>'}
};
function thing(k,c){return TC[k]?TC[k](c||'red'):TH[k]}
// 장소: 바닥 가운데가 (0,0)
var PL={
table:'<path d="M-44-60V0M44-60V0" stroke="#8f5a34" stroke-width="8"/><rect x="-54" y="-68" width="108" height="12" rx="4" fill="#b87a4b"/>',
bed:'<path d="M-56-96V0M56-70V0" stroke="#8f5a34" stroke-width="9" stroke-linecap="round"/><rect x="-54" y="-62" width="108" height="9" fill="#b87a4b"/><rect x="-52" y="-76" width="104" height="16" rx="6" fill="#fff"/><path d="M-14-77h62q4 0 4 4v13h-66z" fill="#3f86e0"/><rect x="-50" y="-84" width="28" height="12" rx="6" fill="#ffe08a"/>',
chair:'<path d="M-28-118V0M28-60V0" stroke="#c23b2e" stroke-width="8" stroke-linecap="round"/><path d="M-28-112h0M-28-100q8-4 10 0v34h-10z" fill="#ef6a52"/><rect x="-34" y="-62" width="68" height="11" rx="4" fill="#ef6a52"/>',
box:'<path d="M-38-56h76V0h-76z" fill="#c98a4b"/><path d="M-38-56h76v11h-76z" fill="#a86d35"/><path d="M-9-56H9v24H-9z" fill="#f0d4a4"/>',
basket:'<path d="M-42-46h84l-9 46h-66z" fill="#d9a552"/><path d="M-39-32h78M-36-17h72M-20-46l4 46M0-46V0M20-46l-4 46" stroke="#a8742a" stroke-width="3"/><rect x="-46" y="-52" width="92" height="11" rx="5" fill="#a8742a"/>',
car:'<path d="M-64-14v-20q0-10 12-10h100q16 2 16 18v12z" fill="#e8344a"/><path d="M22-44 38-68" stroke="#8fc9ea" stroke-width="7" stroke-linecap="round"/><path d="M-64-24h128v7h-128z" fill="#b81f36"/><g fill="#1f3b33"><circle cx="-36" cy="-13" r="14"/><circle cx="36" cy="-13" r="14"/></g><g fill="#fff"><circle cx="-36" cy="-13" r="5"/><circle cx="36" cy="-13" r="5"/></g>',
tree:'<path d="M-9 0q4-40 0-70H9q-4 30 0 70z" fill="#8f5a34"/><circle cx="-24" cy="-82" r="27" fill="#2f9a56"/><circle cx="25" cy="-84" r="28" fill="#2f9a56"/><circle cx="0" cy="-106" r="33" fill="#3fb069"/><g fill="#e8344a"><circle cx="-26" cy="-76" r="4"/><circle cx="30" cy="-92" r="4"/><circle cx="8" cy="-126" r="4"/></g>',
house:'<rect x="-40" y="-52" width="80" height="52" fill="#fff0cf"/><path d="M-50-50-34-86h68l16 36z" fill="#d9482f"/><rect x="-10" y="-32" width="20" height="32" rx="3" fill="#8f5a34"/><rect x="-32" y="-40" width="15" height="15" fill="#8fc9ea"/><rect x="17" y="-40" width="15" height="15" fill="#8fc9ea"/>',
pond:'<ellipse cx="0" cy="-16" rx="88" ry="26" fill="#58b8ea"/><ellipse cx="0" cy="-18" rx="78" ry="20" fill="#7fcdf3"/><path d="M-60-14q8-5 16 0M34-24q8-5 16 0M-6-8q8-5 16 0" stroke="#fff" stroke-width="3" fill="none"/>'
};
var ON={table:-68,bed:-76,chair:-62,box:-56,house:-86};
function g(b,x,y,s){return '<g transform="translate('+(x-50*s)+' '+(y-97*s)+') scale('+s+')">'+b+'</g>'}
function pl(k,x,y){return '<g transform="translate('+x+' '+(y||150)+')">'+PL[k]+'</g>'}
var SKY={sun:'#a6defa',day:'#cfeefb',rain:'#a9bccb',snow:'#c3d4e6',night:'#2e3f78'};
function bg(w){var s='<rect width="200" height="160" fill="'+SKY[w||'day']+'"/><path d="M0 134q100-12 200 0v26H0z" fill="'+(w=='snow'?'#fff':w=='night'?'#2c7560':'#9bd77a')+'"/>',i;
 if(w=='rain')for(i=0;i<16;i++)s+='<path d="M'+(8+i*73%190)+' '+(8+i*41%112)+'l-5 14" stroke="#2f7fd0" stroke-width="4" stroke-linecap="round"/>';
 if(w=='snow')for(i=0;i<18;i++)s+='<circle cx="'+(8+i*73%190)+'" cy="'+(8+i*41%118)+'" r="4.500" fill="#fff"/>';
 if(w=='night')s+='<g transform="translate(154 6) scale(.36)">'+TH.moon+'</g><g fill="#ffe27a"><circle cx="24" cy="24" r="3"/><circle cx="60" cy="14" r="2.500"/><circle cx="110" cy="20" r="3"/></g>';
 if(w=='sun')s+='<g transform="translate(150 4) scale(.44)">'+TH.sun+'</g>';
 return s}
function wrap(b,vb,label){return '<svg viewBox="'+(vb||'0 0 100 100')+'" '+(label?'role="img" aria-label="'+label+'"':'aria-hidden="true"')+'>'+b+'</svg>'}
function sc(b){return wrap(b,'0 0 200 160')}
var Scene={
 where:function(b,prep,p){ // b=그림 조각
  if(prep=='next to')return bg()+pl(p,p=='car'?70:72)+g(b,166,150,.62);
  if(prep=='on')return bg()+pl(p,100)+g(b,p=='chair'?104:100,150+ON[p],p=='house'?.56:.66);
  if(prep=='under')return p=='tree'?bg()+pl(p,92)+g(b,128,152,.56):bg()+pl(p,100)+g(b,100,151,.5);
  return p=='tree'?bg()+pl(p,100)+g(b,100,70,.56):bg()+g(b,p=='car'?90:100,p=='car'?126:116,.68)+pl(p,100)},
 has:function(k,t,c){return bg()+g(animal(k),72,150,1.2)+g(thing(t,c),154,140,.68)},
 mood:function(k,m,w){return bg(w)+g(animal(k,{mood:m}),100,152,1.25)},
 count:function(k,n,p){var s=bg(),x=[[],[100],[62,138],[46,100,154],[34,78,122,166]][n];if(p=='pond')s+='<g transform="translate(100 154) scale(1.1 1.5)">'+PL.pond+'</g>';return s+x.map(function(v,i){return g(animal(k),v,p=='pond'?132+i%2*8:148-i%2*6,n>3?.44:.54)}).join('')},
 runs:function(k,p){return bg()+pl(p,140)+line('M4 100h20M0 116h18M6 132h18',4,'#fff')+g(animal(k),50,152,.56)},
 size:function(a,b){return bg()+g(animal(a),68,152,1.3)+g(animal(b),162,152,.52)},
 pair:function(k,h,b){return bg()+g(animal(k,{hat:h}),74,154,1.2)+g(thing('balloon',b),160,112,.86)},
 gives:function(a,t,b){return bg()+g(animal(a),40,152,.74)+g(animal(b),162,152,.74)+g(thing(t),100,86,.42)+line('M74 100h50m-9-8 10 8-10 8',6,'#ef5b3a')}
};
// 장면 함수는 모두 완성된 svg를 돌려준다
Object.keys(Scene).forEach(function(k){var f=Scene[k];Scene[k]=function(){return sc(f.apply(Scene,arguments))}});
window.Art={animal:animal,thing:thing,soyi:soyi,wrap:wrap,sc:sc,Scene:Scene,place:function(k){return sc(bg()+pl(k,100))},weather:function(w){return sc(bg(w))},bg:bg,pl:pl,g:g,ON:ON,animals:Object.keys(AN).filter(function(k){return k!='squirrel'}),COL:COL};
})();
