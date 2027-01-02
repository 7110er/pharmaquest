/* 接線（建置時接在遊戲外框後面，同一個函式裡）：交出框架給關卡包、交出工具給 isles-net.js、擋住沒開放的站 */
const PQK={NS,C,FF,s,g,R,P,L,O,t,act,btn,sh,defs,person,bubble,anim,wait,drag,AU,tone,noise,snd,rng,pick,shuffle,clone,wOf,measure,wrap,$,view,ST,VIEW,ORDER,MAIN,WHO8,
 station(d){if(!ST[d.id])ORDER.push(d.id);ST[d.id]=d;},get REDUCE(){return REDUCE;}};
globalThis.PQPACK=fn=>fn(PQK);
const DEMO_IDS=ORDER.slice();
const toSet=()=>B('去設定頁登入',()=>go('set'),'lime');
const need_=need,showRules_=showRules;
need=async id=>{
 if(NET&&!(ST[id]&&VIEW[id])&&!NET.can(id)){screen('page',M(id).n||'',M(id).isle);$('page').append(...[note(NET.why(id)),el('p',{class:'row'},NET.role?null:toSet(),B('回到島上',()=>go('isle',M(id).isle),'white'))]);return false;}
 if(!await need_(id))return false;
 if(ST[id]&&VIEW[id])return true;
 screen('page',M(id).n||'',M(id).isle);$('page').append(note('這一站現在沒有開放。'),B('回到島上',()=>go('isle',M(id).isle),'white'));return false;};
/* 審核頁：島上已經載入一部分時，也要把其餘的拿來 */
showRules=async isle=>{isle=isle||1;if(NET&&NET.role&&META().some(m=>m.isle===isle&&!ST[m.id])){screen('page','規則卡審核');$('page').append(el('p',{class:'w wait',text:'正在把這座島的紙拿過來……'}));const r=await NET.pack(isle);if(where.v!=='rule'||(where.a[0]||1)!==isle)return;if(r!==true&&!sorted().some(m=>m.isle===isle&&ST[m.id])){screen('page','規則卡審核');$('page').append(note(r),B('回設定',()=>go('set'),'white'));return;}}showRules_(isle);};
/* 說明欄：關卡原始碼寫的是「尚未簽核」；兩位藥師都同意之後，畫面改成已簽核（不改原始碼，簽核指紋才不會變） */
const side_=side;
side=(d,open)=>{side_(d,open);if(!NET||!NET.signed(d.id))return;$('side').querySelectorAll('p').forEach(p=>{const x=p.textContent,y=x.replace('規則還沒有藥師簽核。','規則已經由兩位藥師簽核。').replace('規則卡尚未簽核。','規則卡已由兩位藥師簽核。');if(x!==y)p.textContent=y;});};
if(NET&&NET.bind)NET.bind({DB,ST,VIEW,el,B,note,go,M,ISLES,DAY,WEEK,at:()=>where.v,
 /* 登出或換人：把登入後才拿到的關卡、記憶體裡的走法都收掉 */
 drop(){leave();for(const k of ORDER.slice())if(!DEMO_IDS.includes(k)){delete ST[k];delete VIEW[k];ORDER.splice(ORDER.indexOf(k),1);}for(const k in HIST)delete HIST[k];for(const k in WHO8)delete WHO8[k];}});
