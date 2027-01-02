'use strict';
{
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const L=(h,e)=>S.lang==='en'?e:h;
const MH=['ינואר','פברואר','מרץ','אפריל','מאי','יוני','יולי','אוגוסט','ספטמבר','אוקטובר','נובמבר','דצמבר'],ME=['January','February','March','April','May','June','July','August','September','October','November','December'];let M=MH;
// once: פריט חד-פעמי שאינו חלק מהתפעול השוטף
const CATS={rent:{t:'in',h:'שכר דירה',e:'Rent'},s8:{t:'in',h:'Section 8',e:'Section 8'},late:{t:'in',h:'דמי איחור',e:'Late fees'},claim:{t:'in',h:'פיצוי ביטוח / חד-פעמי',e:'Insurance claim / one-time',once:1},oin:{t:'in',h:'הכנסה אחרת',e:'Other income'},
hoa:{t:'out',h:'ועד בית (HOA)',e:'HOA'},mgmt:{t:'out',h:'דמי ניהול',e:'Management fee'},maint:{t:'out',h:'תחזוקה ותיקונים',e:'Maintenance & repairs'},util:{t:'out',h:'חשמל ומים',e:'Electricity & water'},tax:{t:'out',h:'ארנונה (Property Tax)',e:'Property tax'},ins:{t:'out',h:'ביטוח',e:'Insurance'},agent:{t:'out',h:'עמלת תיווך',e:'Leasing commission'},mort:{t:'out',h:'משכנתא',e:'Mortgage'},restore:{t:'out',h:'שיקום נזק וייצוג מול הביטוח',e:'Damage restoration & claim fees',once:1},irsus:{t:'out',h:'מס הכנסה ארה״ב',e:'US income tax'},irsil:{t:'out',h:'מס הכנסה ישראל',e:'Israel income tax'},cpaus:{t:'out',h:'רו״ח ארה״ב',e:'US accountant'},cpail:{t:'out',h:'רו״ח ישראל',e:'Israel accountant'},oout:{t:'out',h:'הוצאה אחרת',e:'Other expense'}};
for(const c of Object.values(CATS))Object.defineProperty(c,'n',{get(){return L(this.h,this.e)}});
const cat=k=>CATS[k]||{t:'out',n:k},FIXED=['hoa','mgmt','mort'],isRent=t=>t.cat==='rent'||t.cat==='s8';
const now=()=>{const d=new Date;return{y:d.getFullYear(),m:d.getMonth()+1,d:d.getDate()}};
const ym=(y,m)=>`${y}-${String(m).padStart(2,'0')}`,mname=s=>`${M[s.slice(5)-1]} ${s.slice(0,4)}`;
const fmt=(v,c)=>`<span class="n">${v<0?'−':''}$${Math.abs(v).toLocaleString('en-US',{minimumFractionDigits:c?2:0,maximumFractionDigits:c?2:0})}</span>`;
const sum=a=>Math.round(a.reduce((s,t)=>s+t.amount,0)*100)/100,num=s=>{const v=parseFloat(String(s).replace(/[^\d.]/g,''));return isFinite(v)?Math.round(v*100)/100:0};
const VIEWS={home:[['ראשי','Home'],'M4 11l8-7 8 7v9h-5v-6H9v6H4z'],month:[['חודש','Month'],'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M9 15l2 2 4-4'],add:[['',''],'M12 5v14M5 12h14'],tx:[['תנועות','Entries'],'M4 7h16M4 12h16M4 17h10'],apts:[['דירות','Units'],'M5 20V5h9v15M14 10h5v10M8 9h3M8 13h3M3 20h18'],report:[['דוח','Report'],'M5 20V10M12 20V4M19 20v-7']};
const FB=window.FIREBASE_CONFIG?.apiKey?firebase.initializeApp(window.FIREBASE_CONFIG):null,auth=FB&&firebase.auth(),db=FB&&firebase.firestore();
if(FB&&window.EMULATOR){auth.useEmulator('http://127.0.0.1:9099',{disableWarnings:true});db.useEmulator('127.0.0.1',8080)}
db?.enablePersistence({synchronizeTabs:true}).catch(e=>console.warn('offline',e?.code));
let signed=false;
let S={lang:'he',view:'home',year:now().y,pid:'all',m:now().m,all:false,sel:null,q:'',fc:'',ft:''},P=[],T=[],PA=[],TA=[],col=null,dl={async save({filename,data}){const f=new File([data],filename,{type:data.type});if(navigator.maxTouchPoints&&navigator.canShare?.({files:[f]}))try{await navigator.share({files:[f]});return true}catch(e){if(e.name==='AbortError')return false}const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9e3);return true}},ready=false,msg='';
try{const p=JSON.parse(localStorage.apts||'{}');if(p.pid)S.pid=p.pid;if(p.lang==='en')S.lang='en';S.book=p.book||''}catch{}
S.book=S.book||'';
const svg=d=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const I={key:'M14 10a4 4 0 1 0-4 4l1-1h2v-2h2l1-1M13 11l7 7v2h-3l-1-2-3-3',cash:'M3 7h18v10H3zM12 14.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5M6 12h.01M18 12h.01',bill:'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6',cal:VIEWS.month[1],rep:VIEWS.report[1],shield:'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z',tool:'M15 4a5 5 0 0 0-5 7l-6 6 3 3 6-6a5 5 0 0 0 7-5l-3 2-3-3 2-3z',bolt:'M13 3L5 14h6l-1 7 8-11h-6z',bank:'M3 9l9-5 9 5zM5 9v9M10 9v9M14 9v9M19 9v9M3 20h18',man:'M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21c0-5 4-7 8-7s8 2 8 7',house:VIEWS.apts[1],clock:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 7v5l3 2',dots:'M6 12h.01M12 12h.01M18 12h.01'};
const CI={rent:'cash',s8:'cash',late:'clock',claim:'shield',hoa:'house',mgmt:'man',maint:'tool',restore:'tool',util:'bolt',tax:'bank',irsus:'bank',irsil:'bank',mort:'bank',ins:'shield',agent:'key',cpaus:'bill',cpail:'bill'};
const ci=c=>`<span class="ci ${cat(c).t}">${svg(I[CI[c]]||I.dots)}</span>`;
// איור במקום תמונה, גוון אחר לכל דירה
const PIC=[['#8fd0f5','#dff3ff','#fff4e4','#e2cfb4','#f2745c','#2c6f9e'],['#ffc59a','#fff0dc','#e9f3f4','#bcd4d8','#2f8f8b','#35566e'],['#b9c8ff','#edf0ff','#fff','#d5d9ec','#e0a030','#48558c']];
const pic=p=>{const i=Math.max(0,[...P].sort((a,b)=>(a.order||0)-(b.order||0)).findIndex(x=>x.id===p.id)),[s1,s2,w,sh,rf,gl]=PIC[i%3],g='sky'+i,pl=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})"><path d="M-3 0q5-34-1-66h6q5 32 1 66z" fill="#a9794f"/><path d="M1-66q-20-16-36 6 18-10 36-6zm0 0q-10-24-30-20 20 4 30 20zm0 0q6-24 25-20-16 4-25 20zm0 0q20-14 32 8-14-11-32-8zm0 0q-4 16-20 22 6-16 20-22zm0 0q8 14 20 20-4-16-20-20z" fill="#2f9a72"/></g>`,b=(x,n)=>`<rect x="${x}" y="46" width="${n*34+10}" height="84" fill="${w}"/><rect x="${x+n*34-6}" y="46" width="16" height="84" fill="${sh}"/><path d="M${x-7} 46l12-16h${n*34}l12 16z" fill="${rf}"/>${[56,84].map(y=>[...Array(n)].map((_,k)=>`<rect x="${x+9+k*34}" y="${y}" width="20" height="16" rx="1" fill="${gl}"/><path d="M${x+9+k*34} ${y+16}l9-16h6l-9 16z" fill="#fff" opacity=".28"/><rect x="${x+6+k*34}" y="${y+16}" width="26" height="3" fill="${rf}"/>`).join('')).join('')}<rect x="${x+n*17-6}" y="108" width="16" height="22" fill="${rf}"/>`;
return`<svg viewBox="0 0 400 150" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="${g}" x2="0" y2="1"><stop stop-color="${s1}"/><stop offset="1" stop-color="${s2}"/></linearGradient></defs><rect width="400" height="150" fill="url(#${g})"/><circle cx="330" cy="36" r="15" fill="#fff6d0"/><path d="M0 118q60-22 130-8t130-6 140 6v40H0z" fill="#8cc9a4"/>${i%2?b(60,3)+b(196,4):b(96,6)}<path d="M0 128h400v22H0z" fill="#5fae7f"/><path d="M0 140h400v10H0z" fill="#d9dde6"/>${pl(i%2?36:58,132,1)}${pl(i%2?366:340,134,1.25)}</svg>`};
// החודש שמוצג בראשי: הנוכחי, דצמבר בשנה שעברה, ינואר בשנה שעוד לא התחילה
const cm=()=>S.year===now().y?now().m:S.year>now().y?1:12;
function stat(p,k){const g=got(p.id,k),m=+k.slice(5),ls=lease(p,k);if(!ls)return g?['ok',L('שולם','Paid')]:['off',L('לא מושכר','Not rented')];return g>=ls.rent-1?['ok',L('שולם','Paid')]:g?['part',L('שולם חלקית','Partly paid')]:m<=lastMonth()?['no',L('לא שולם','Unpaid')]:['off',L('טרם התקבל','Not received yet')]}
const tag=([c,t])=>`<span class="tag ${c}">${t}</span>`,ini=s=>esc(String(s||'?').trim().split(/\s+/).slice(0,2).map(x=>x[0]).join(''));
let form=null; // {kind,id,vals}

// תרגום לאנגלית: שדה אנגלי אם מולא, אחרת הטקסט המקורי
const nm=p=>p&&L(p.name,p.nameEn||p.name),note=t=>L(t.note,t.noteEn||t.note)||'';
// קבוצות דירות: p.book הוא שם הקבוצה (ריק: הדירות שלי). PA ו-TA הם כל הנתונים, P ו-T רק הקבוצה שמוצגת, כך ששום סיכום לא מערבב
const bk=p=>p?.book||'',books=()=>[...new Set(PA.map(bk))].sort((a,b)=>(a?1:0)-(b?1:0)||a.localeCompare(b)),bkName=b=>b?L(b,PA.find(p=>bk(p)===b&&p.bookEn)?.bookEn||b):L('הדירות שלי','My units'),allN=()=>P.length===1?nm(P[0]):S.book?bkName(S.book):L('כל הדירות','All units');
function split(){const bs=books();if(bs.length&&!bs.includes(S.book))S.book=bs[0];P=PA.filter(p=>bk(p)===S.book);const by=Object.fromEntries(PA.map(p=>[p.id,bk(p)]));T=TA.filter(t=>(by[t.pid]??'')===S.book)}

const props=()=>P.filter(p=>!p.archived||T.some(t=>t.pid===p.id&&em(t).startsWith(S.year))).sort((a,b)=>(a.order||0)-(b.order||0)||a.name.localeCompare(b.name));
const pn=id=>nm(P.find(p=>p.id===id))||L('דירה שנמחקה','Deleted unit');
// החודש שאליו התנועה שייכת בסיכומים: הוצאה עם fm נספרת בחודש שעבורו שולמה, שכר דירה לפי מועד התשלום
const em=t=>t.fm&&!isRent(t)?t.fm:t.ym;
const inYear=(pid=S.pid)=>T.filter(t=>em(t).startsWith(S.year+'-')&&(pid==='all'||t.pid===pid));
const io=a=>{const i=sum(a.filter(t=>cat(t.cat).t==='in')),o=sum(a.filter(t=>cat(t.cat).t==='out'));return{i,o,n:Math.round((i-o)*100)/100}};
// fm: החודש שעבורו שולם שכר הדירה, אם שונה מחודש התשלום
const rm=t=>t.fm||t.ym,got=(pid,k)=>sum(T.filter(t=>t.pid===pid&&rm(t)===k&&isRent(t)));
// השכירות שהייתה בתוקף בחודש k: הנוכחית או אחת מהקודמות (past), או undefined
// p.start: החודש שממנו מנהלים את הדירה באתר. לפניו אין ציפייה לתשלומים, גם אם החוזה ישן יותר
const lease=(p,k)=>p.start&&k<p.start?undefined:[p,...(p.past||[])].find(l=>l.rent>0&&l.leaseStart&&k>=l.leaseStart&&(!l.leaseEnd||k<=l.leaseEnd));
const lastMonth=(y=S.year)=>{const n=now();return y<n.y?12:y>n.y?0:n.d>=26?n.m:n.m-1};

function alerts(){
  const out=[],lm=lastMonth(),sc=props().filter(p=>!p.archived&&(S.pid==='all'||p.id===S.pid));
  for(const p of sc){
    const off=p.dismissed||{},push=(k,b,s,acts)=>{k+='-'+S.year;if(!off[k])out.push({b:`${nm(p)}: ${b}`,s,acts,p:p.id,k})};
    if(S.year===now().y){let d=0;for(let m=1;m<=12;m++){const k=ym(S.year-1,m),l=lease(p,k);if(l)d+=l.rent-got(p.id,k)}if(d>1)push('prev',L(`נשאר חוב שכר דירה של ${fmt(d)} מ־${S.year-1}`,`${fmt(d)} of rent still owed from ${S.year-1}`),L('תשלום שמגיע עכשיו רושמים עם "עבור חודש" של השנה הקודמת.','Record a late payment with "Rent for month" set to last year.'),`<button data-act="year" data-d="-1">${L('לשנת','Go to')} ${S.year-1}</button>`)}
    if(S.year===now().y)tens(p).forEach(x=>{const d=x.l.dep;if(x.l.leaseEnd&&x.l.leaseEnd<ym(now().y,now().m)&&d?.amount&&!d.done)push('dep'+x.l.leaseEnd,L(`הפיקדון של ${esc(x.l.tenant||'הדייר')} עוד לא נסגר`,`${esc(x.l.tenant||'The tenant')}'s deposit is not settled`),`${fmt(d.amount)}, ${L('החוזה הסתיים ב','lease ended ')}${mname(x.l.leaseEnd)}`,`<button data-act="ten" data-p="${esc(p.id)}" data-i="${x.i}">${L('לטיפול','Settle')}</button>`)});
    let exp=0,rec=0;const miss=[];
    for(let m=1;m<=lm;m++){const k=ym(S.year,m);const l=lease(p,k);if(!l)continue;const g=got(p.id,k);exp+=l.rent;rec+=g;if(!g)miss.push(m)}
    if(exp-rec>1)push('rent',L(`חסרים ${fmt(exp-rec)} בשכר הדירה`,`${fmt(exp-rec)} of rent missing`),`${L('לפי החוזה','Per lease')} ${fmt(exp)}, ${L('התקבל','received')} ${fmt(rec)}${miss.length?`. ${L('לא נרשם תשלום','No payment recorded')}: ${miss.map(m=>M[m-1]).join(', ')}`:''}`,miss.length?`<button data-act="gomonth" data-m="${miss[0]}">${L('לרישום','Record')}</button>`:'');
    for(const c of FIXED){const f=p.fixed?.[c];if(!f?.amount)continue;const ms=[];for(let m=1;m<=lm;m++){const k=ym(S.year,m);if(f.from&&k<f.from||f.paidTo&&k<=f.paidTo||c==='mgmt'&&!lease(p,k))continue;if(!T.some(t=>t.pid===p.id&&em(t)===k&&t.cat===c))ms.push(m)}
      if(ms.length)push(c,`${cat(c).n} ${L('לא נרשם','not recorded')}`,`${ms.length>2?`${ms.length} ${L('חודשים','months')}: `:''}${ms.map(m=>M[m-1]).join(', ')}`,`<button data-act="fill" data-p="${esc(p.id)}" data-c="${c}" data-ms="${ms}">${L('רשום','Record')} ${fmt(f.amount)} ${L('לכל חודש','for each month')}</button>`)}
    if(lm>=11&&!(p.start>ym(S.year,12)))for(const c of['tax','ins'])if(!inYear(p.id).some(t=>t.cat===c))push(c,L(`לא נרשם תשלום ${cat(c).n} השנה`,`No ${cat(c).n} payment recorded this year`),'',`<button data-act="add" data-p="${esc(p.id)}" data-c="${c}">${L('הוספה','Add')}</button>`);
  }
  for(const t of inYear())if(t.check)out.push({b:`${pn(t.pid)}: ${esc(note(t)||cat(t.cat).n)}, ${fmt(t.amount,1)}`,s:esc(L(t.check,t.checkEn||t.check)),raw:1,acts:`<button data-act="edit" data-id="${esc(t.id)}">${L('עריכה','Edit')}</button>`,t:t.id});
  return out;
}
const dstr=d=>`${d.getDate()}.${d.getMonth()+1}.${d.getFullYear()}`;
// תשואה: נטו חלקי שווי הדירה. סופית כוללת חד-פעמי, שוטפת בלי
const yld=p=>{const y=inYear(p.id);return{n:io(y).n,o:io(y.filter(t=>!cat(t.cat).once)).n,v:p.value||0,any:y.length>0}},pct=(a,v)=>`<span class="n">${(a/v*100).toFixed(1).replace(/^-(0\.0)$/,'$1').replace('-','−')}%</span>`;
const ynote=()=>S.year===now().y?L(' עד עכשיו',' so far'):'';
const yieldBox=p=>{const y=yld(p);return!y.v?`<button class="soft" data-act="prop" data-id="${esc(p.id)}" style="margin-bottom:12px">${L('להוסיף שווי דירה כדי לראות תשואה','Add the unit value to see its yield')}</button>`:!y.any?'':`<div class="yld"><div><span>${L('תשואה','Yield')} ${S.year}${ynote()}</span><b>${pct(y.n,y.v)}</b></div><div><span>${L('שוטפת, בלי חד־פעמי','Operating, no one-time')}</span><b>${pct(y.o,y.v)}</b></div></div>`};
function yieldCard(){
  const a=props().filter(p=>(S.pid==='all'||p.id===S.pid)&&p.value).map(p=>({p,...yld(p)})).filter(x=>x.any);if(!a.length)return'';
  const t=a.reduce((s,x)=>({n:s.n+x.n,o:s.o+x.o,v:s.v+x.v}),{n:0,o:0,v:0}),row=(h,x,c='')=>`<tr class="${c}"><th>${h}</th><td><b>${pct(x.n,x.v)}</b></td><td>${pct(x.o,x.v)}</td><td>${fmt(x.n)}</td><td>${fmt(x.o)}</td><td>${fmt(x.v)}</td></tr>`;
  return`<section class="card" style="padding:18px;margin-bottom:16px"><h2>${L('תשואה לפי דירה','Yield by unit')}, ${S.year}${ynote()}</h2><p class="sub">${L('נטו חלקי שווי הדירה. "שוטף" הוא בלי פיצוי ביטוח ושיקום נזק. את השווי משנים בעריכת הדירה.','Net divided by unit value. "Operating" leaves out insurance claims and damage restoration. Change the value by editing the unit.')}</p><div class="scroll" tabindex="0"><table><thead><tr>${['',L('תשואה','Yield'),L('שוטפת','Operating'),L('נטו סופי','Final net'),L('נטו שוטף','Operating net'),L('שווי','Value')].map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${a.map(x=>row(esc(nm(x.p)),x)).join('')}${a.length>1?row(L('יחד','Together'),t,'sum'):''}</tbody></table></div></section>`;
}
const strip=p=>{const lm=lastMonth();return`<div class="strip" role="img" aria-label="${L('שכר דירה לפי חודש','Rent by month')}">${M.map((n,i)=>{const k=ym(S.year,i+1),g=got(p.id,k),l=lease(p,k);let c='',s=L('טרם התקבל','Not received yet');if(l&&i<lm){c=g>=l.rent-1?'ok':g?'part':'no';s=g?L('התקבל','Received')+' $'+g.toLocaleString('en-US'):L('לא נרשם','Not recorded')}else if(g){c='part';s=L('התקבל','Received')+' $'+g.toLocaleString('en-US')}else if(!l)s=L('לא מושכר','Not rented');return`<span class="${c}" title="${n}: ${s}">${c==='no'?'!':i+1}</span>`}).join('')}</div>`};

function chart(){
  const a=inYear().filter(t=>S.all||!cat(t.cat).once),d=M.map((_,i)=>io(a.filter(t=>+em(t).slice(5)===i+1)));
  const mx=Math.max(100,...d.flatMap(x=>[x.i,x.o])),p=10**Math.floor(Math.log10(mx)),st=[.25,.5,1,2,2.5,5].map(x=>x*p).find(s=>mx/s<=4)||p*5,top=Math.ceil(mx/st)*st,tk=[];for(let v=0;v<=top;v+=st)tk.push(v);
  const h=S.sel==null?null:d[S.sel],t=h||io(a),lab=h?M[S.sel]:S.year;
  return`<div class="read" id="read"><b style="color:var(--ink)">${lab}</b><span><i class="dot" style="background:var(--in)"></i>${L('הכנסות','Income')} ${fmt(t.i)}</span><span><i class="dot" style="background:var(--out)"></i>${L('הוצאות','Expenses')} ${fmt(t.o)}</span><span>${L('נטו','Net')} ${fmt(t.n)}</span></div>
  <div class="chart"><div class="ax">${tk.map(v=>`<span class="n" style="bottom:${v/top*100}%">${v>=1000?v/1000+'K':v}</span>`).join('')}</div><div class="plot">${tk.slice(1).map(v=>`<hr style="bottom:${v/top*100}%">`).join('')}${d.map((x,i)=>`<button data-act="sel" data-i="${i}" aria-pressed="${S.sel===i}" aria-label="${M[i]}: ${L('הכנסות','Income')} ${x.i}, ${L('הוצאות','Expenses')} ${x.o}"><i style="height:${x.i/top*100}%;background:var(--in)"></i><i style="height:${x.o/top*100}%;background:var(--out)"></i></button>`).join('')}</div></div><div class="mon">${M.map((_,i)=>`<span>${i+1}</span>`).join('')}</div>`;
}
const V={
home(){
  if(!P.length)return empty();
  const y=inYear(),al=alerts(),cs=Object.keys(CATS).filter(c=>CATS[c].t==='out').map(c=>[c,sum(y.filter(t=>t.cat===c))]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]),mx=cs[0]?.[1]||1;
  const list=props().filter(p=>S.pid==='all'||p.id===S.pid);
  const r=io(y),op=io(y.filter(t=>!cat(t.cat).once)),k=ym(S.year,cm()),ls=list.filter(p=>lease(p,k)),ex=sum(ls.map(p=>({amount:lease(p,k).rent}))),gt=sum(ls.map(p=>({amount:got(p.id,k)}))),pc=ex?Math.min(100,Math.round(gt/ex*100)):0;
  const rec=[...y].sort((a,b)=>em(b).localeCompare(em(a))||(b.day||0)-(a.day||0)).slice(0,5),qa=(a,i,t)=>`<button ${a}><i>${svg(i)}</i>${t}</button>`;
  return`<div class="grid">${agBar()}${bkBar()}
  <div class="hero w7"><div><p>${L(`${r.n<0?'הפסד':'רווח'} נטו ב־${S.year}`,`Net ${r.n<0?'loss':'profit'} in ${S.year}`)}</p><span class="big">${fmt(r.n)}</span></div><div class="trio">${[[L('הכנסות','Income'),r.i],[L('הוצאות','Expenses'),r.o],[L('נטו שוטף','Operating net'),op.n]].map(x=>`<div><span>${x[0]}</span><b>${fmt(x[1])}</b></div>`).join('')}</div></div>
  <div class="card w5"><div class="head" style="margin:0"><h2>${L('שכר דירה,','Rent,')} ${M[cm()-1]}</h2><b>${pc}%</b></div>${ls.length?`<div class="bar" role="img" aria-label="${pc}%"><i style="width:${pc}%"></i></div><div class="tiles"><div><span>${L('התקבל','Received')}</span><b>${fmt(gt)}</b></div><div class="${ex-gt>1&&S.year<=now().y?'':'z'}"><span>${S.year>now().y?L('טרם התקבל','Not received yet'):L('חסר','Still due')}</span><b>${fmt(Math.max(0,ex-gt))}</b></div></div><ul class="rows rent">${ls.map(p=>`<li><span class="av">${ini(lease(p,k).tenant||p.name)}</span><div class="t"><b>${esc(lease(p,k).tenant||L('ללא דייר','No tenant'))}</b><span class="sub">${esc(nm(p))} · ${fmt(got(p.id,k))} / ${fmt(lease(p,k).rent)}</span></div>${tag(stat(p,k))}</li>`).join('')}</ul>`:`<p class="sub">${L('אין דירה מושכרת בחודש הזה.','No unit is rented this month.')}</p>`}</div>
  <div class="quick">${qa('data-act="add" data-c="rent"',I.cash,L('קבלת שכירות','Rent received'))}${qa('data-act="add" data-c="maint"',I.bill,L('הוצאה','Expense'))}${qa('data-act="gomonth" data-m="'+cm()+'"',I.cal,L('סימון חודש','This month'))}${qa('data-act="view" data-v="report"',I.rep,L('דוח שנתי','Annual report'))}</div>
  <section><div class="head"><h2>${list.length>1?L('הדירות','Units'):L('הדירה','Unit')}</h2></div><div class="apts">${list.map(p=>{const a=io(inYear(p.id)),o=io(inYear(p.id).filter(t=>!cat(t.cat).once));return`<div class="apt unit"><span class="photo">${pic(p)}${tag(stat(p,k))}</span><div><h3>${esc(nm(p))}</h3><p class="sub">${esc((lease(p,k)||p).tenant||L('ללא דייר','No tenant'))}${(lease(p,k)||p).rent?` · ${fmt((lease(p,k)||p).rent)} ${L('לחודש','/ month')}`:''}</p><dl><div><dt>${L('נטו','Net')}</dt><dd>${fmt(a.n)}</dd></div><div><dt>${L('נטו שוטף','Operating net')}</dt><dd>${fmt(o.n)}</dd></div></dl>${yieldBox(p)}${p.leaseStart?`<p style="margin-bottom:12px"><button class="soft" data-act="ten" data-p="${esc(p.id)}">${L('כרטיס דייר','Tenant account')}${owe(p)>1?` · ${L('חוב','owes')} ${fmt(owe(p))}`:''}</button></p>`:''}<p class="sub">${L('שכר דירה ב־','Rent in ')}${S.year}</p>${strip(p)}</div></div>`}).join('')}</div><p class="sub" style="margin-top:10px">${L('ירוק: שולם במלואו. צהוב: שולם חלקית. סימן קריאה: לא נרשם תשלום.','Green: paid in full. Yellow: partly paid. Exclamation mark: no payment recorded.')}</p></section>
  <div class="card w7"><div class="head"><h2>${L('תזרים לפי חודש','Cash flow by month')}</h2><div class="seg"><button data-act="mode" data-v="" aria-pressed="${!S.all}">${L('שוטף','Operating')}</button><button data-act="mode" data-v="1" aria-pressed="${S.all}">${L('כולל חד-פעמי','With one-time')}</button></div></div>${chart()}</div>
  <div class="card w5"><div class="head"><h2>${L('תנועות אחרונות','Recent entries')}</h2><button class="soft" data-act="view" data-v="tx">${L('הכול','All')}</button></div>${rec.length?`<ul class="rows tx">${rec.map(tr).join('')}</ul>`:`<p class="sub">${L('עדיין אין תנועות ב־','No entries yet in ')}${S.year}.</p>`}</div>
  <div class="card w7"><div class="head"><h2>${L('לבדיקה','To review')}${al.length?` (${al.length})`:''}</h2></div>${al.length?`<ul class="rows alert">${al.map(a=>`<li><div class="t"><b>${a.raw?a.b:a.b.replace(/^[^:]*/,x=>esc(x))}</b><span class="sub">${a.s}</span></div><div class="acts">${a.acts}<button class="line" data-act="dismiss" data-p="${esc(a.p||'')}" data-k="${esc(a.k||'')}" data-t="${esc(a.t||'')}">${L('תקין, הסתר','OK, hide')}</button></div></li>`).join('')}</ul>`:`<p class="sub">${L('הכול רשום. אין פריטים פתוחים.','Everything is recorded. No open items.')}</p>`}</div>
  <div class="card w5"><div class="head"><h2>${L('לאן הלך הכסף','Where the money went')}</h2></div>${cs.length?`<ul class="cats">${cs.map(([c,v])=>`<li><span>${cat(c).n}</span>${fmt(v)}<i style="width:${v/mx*100}%"></i></li>`).join('')}</ul>`:`<p class="sub">${L('עדיין לא נרשמו הוצאות ב־','No expenses recorded yet in ')}${S.year}.</p>`}</div></div>`;
},
month(){
  if(!P.length)return empty();
  const k=ym(S.year,S.m),r=io(T.filter(t=>em(t)===k&&(S.pid==='all'||t.pid===S.pid)));
  return`<section><div class="head"><h2>${mname(k)}</h2><div class="acts"><button class="soft" data-act="mstep" data-d="-1">${L('החודש הקודם','Previous month')}</button><button class="soft" data-act="mstep" data-d="1">${L('החודש הבא','Next month')}</button></div></div><div class="read"><span>${L('הכנסות','Income')} ${fmt(r.i)}</span><span>${L('הוצאות','Expenses')} ${fmt(r.o)}</span><span>${L('נטו','Net')} ${fmt(r.n)}</span></div></section>
  <div class="apts">${props().filter(p=>!p.archived&&(S.pid==='all'||p.id===S.pid)).map(p=>{
    const row=(n,d,b)=>`<li><div class="t"><b>${n}</b><span class="sub">${d}</span></div>${b}</li>`,rows=[],used=new Set;
    const g=got(p.id,k);T.forEach(t=>{if(t.pid===p.id&&rm(t)===k&&isRent(t)&&lease(p,k))used.add(t.id)});
    const l=lease(p,k);if(l){const left=Math.round((l.rent-g)*100)/100;rows.push(row(L('שכר דירה','Rent'),g?L(`התקבל ${fmt(g)} מתוך ${fmt(l.rent)}`,`Received ${fmt(g)} of ${fmt(l.rent)}`):`${L('לפי החוזה','Per lease')} ${fmt(l.rent)}`,left>1?`<div class="acts"><button data-act="quick" data-p="${esc(p.id)}" data-c="rent" data-a="${left}">${L('התקבל','Received')} ${fmt(left)}</button><button class="line" data-act="add" data-p="${esc(p.id)}" data-c="rent">${L('סכום אחר','Other amount')}</button></div>`:`<b>✓ ${L('התקבל','Received')}</b>`))}
    for(const c of FIXED){const f=p.fixed?.[c];if(!f?.amount||f.from&&k<f.from)continue;const x=T.filter(t=>t.pid===p.id&&em(t)===k&&t.cat===c);if(c==='mgmt'&&!lease(p,k)&&!x.length)continue;x.forEach(t=>used.add(t.id));rows.push(row(cat(c).n,x.length?`${L('נרשם','Recorded')} ${fmt(sum(x))}`:f.paidTo&&k<=f.paidTo?`${L('שולם מראש עד','Prepaid through')} ${mname(f.paidTo)}`:`${L('קבוע','Fixed')} ${fmt(f.amount)}`,x.length||f.paidTo&&k<=f.paidTo?`<b>✓ ${L('שולם','Paid')}</b>`:`<button data-act="quick" data-p="${esc(p.id)}" data-c="${c}" data-a="${f.amount}">${L('שולם','Paid')} ${fmt(f.amount)}</button>`))}
    const rest=T.filter(t=>t.pid===p.id&&em(t)===k&&!used.has(t.id));
    return`<div class="apt"><div class="head" style="margin:0"><h3>${esc(nm(p))}</h3>${tag(stat(p,k))}</div><ul class="rows">${rows.join('')||`<li class="sub">${L('אין תשלומים קבועים לחודש זה','No fixed payments this month')}</li>`}</ul>${rest.length?`<p class="sub" style="margin-top:14px">${L('תנועות נוספות','Other entries')}</p><ul class="rows tx">${rest.map(tr).join('')}</ul>`:''}<p style="margin-top:14px"><button class="line" data-act="add" data-p="${esc(p.id)}" data-c="maint">${L('הוספת הוצאה אחרת','Add another expense')}</button></p></div>`}).join('')}</div>`;
},
tx(){
  if(!P.length)return empty();
  return`<section><div class="head"><h2>${L('תנועות','Entries')} ${S.year}</h2>${scanOk()?`<button class="soft" data-act="scan">${L('סריקת מייל','Scan email')}</button>`:''}</div><div class="filters"><label>${L('חיפוש','Search')}<input id="q" type="search" value="${esc(S.q)}" placeholder="${L('ספק, הערה או סכום','Vendor, note or amount')}"></label><label>${L('סוג','Type')}<select id="ft"><option value="">${L('הכול','All')}</option><option value="in" ${S.ft==='in'?'selected':''}>${L('הכנסות','Income')}</option><option value="out" ${S.ft==='out'?'selected':''}>${L('הוצאות','Expenses')}</option><option value="no" ${S.ft==='no'?'selected':''}>${L('הוצאות בלי קבלה','Expenses without a receipt')}</option></select></label><label>${L('קטגוריה','Category')}<select id="fc"><option value="">${L('כל הקטגוריות','All categories')}</option>${Object.entries(CATS).map(([c,x])=>`<option value="${c}" ${S.fc===c?'selected':''}>${x.n}</option>`).join('')}</select></label></div></section><div id="txl">${txl()}</div>`;
},
apts(){
  if(!P.length)return empty();
  return`<section><div class="head"><h2>${L('הדירות','Units')}</h2><button data-act="prop">${L('הוספת דירה','Add unit')}</button></div><div class="apts">${[...P].sort((a,b)=>(a.order||0)-(b.order||0)).map(p=>`<div class="apt unit"><span class="photo">${pic(p)}</span><div><h3>${esc(nm(p))}${p.archived?L(' (בארכיון)',' (archived)'):''}</h3><p class="sub" dir="ltr" style="text-align:${L('right','left')}">${esc(p.address)}</p><ul class="rows kv"><li><span class="t">${L('דייר','Tenant')}</span><b>${esc(p.tenant||'—')}</b></li><li><span class="t">${L('שכר דירה','Rent')}</span><b>${p.rent?fmt(p.rent):'—'}</b></li><li><span class="t">${L('תחילת חוזה','Lease start')}</span><b>${p.leaseStart?mname(p.leaseStart):'—'}</b></li><li><span class="t">${L('סיום חוזה','Lease end')}</span><b>${p.leaseEnd?mname(p.leaseEnd):'—'}</b></li>${FIXED.filter(c=>p.fixed?.[c]?.amount).map(c=>`<li><span class="t">${cat(c).n}</span><b>${fmt(p.fixed[c].amount)} ${L('לחודש','/ month')}</b></li>`).join('')}${p.leaseStart?`<li><span class="t">${L('פיקדון','Deposit')}</span><b>${p.dep?.amount?fmt(p.dep.amount):'—'}</b></li>`:''}<li><span class="t">${L('שווי משוער','Estimated value')}</span><b>${p.value?fmt(p.value):'—'}</b></li>${(p.past||[]).map(l=>`<li><span class="t">${L('דייר קודם','Past tenant')}<span class="sub" style="display:block">${mname(l.leaseStart)} – ${mname(l.leaseEnd)}</span></span><b>${esc(l.tenant||'—')} · ${fmt(l.rent)}</b></li>`).join('')}${p.notes?`<li><span>${esc(L(p.notes,p.notesEn||p.notes))}</span></li>`:''}</ul><p class="acts" style="margin-top:14px">${p.leaseStart?`<button class="soft" data-act="ten" data-p="${esc(p.id)}">${L('כרטיס דייר ופיקדון','Tenant account & deposit')}</button>`:''}<button class="line" data-act="prop" data-id="${esc(p.id)}">${L('עריכת פרטים','Edit details')}</button>${p.rent&&p.leaseStart?` <button class="line" data-act="swap" data-id="${esc(p.id)}">${L('דייר יוצא / חדש','Tenant leaving / new')}</button>`:''}</p></div></div>`).join('')}</div></section>`;
},
report(){
  if(!P.length)return empty();
  const r=grid(),c=v=>v?`<span class="n">${v<0?'−':''}${Math.abs(v).toLocaleString('en-US',{maximumFractionDigits:0})}</span>`:'';
  return yieldCard()+compare()+`<section class="card" style="padding:18px"><div class="head"><h2>${L('דוח שנתי','Annual report')} ${S.year}, ${S.pid==='all'?esc(allN()):esc(pn(S.pid))}</h2><div class="acts">${dl?`<button data-act="cpa">${L('דוח לרואה חשבון','Accountant report')}</button><button class="line" data-act="send">${L('קובץ לשליחה','File to send')}</button><button class="line" data-act="csv">${L('הורדה לאקסל (CSV)','Download for Excel (CSV)')}</button>`:''}<button class="line" data-act="copy">${L('העתקת הטבלה','Copy table')}</button></div></div><p class="sub">${L('בדולרים. לסיכום של דירה אחת בוחרים אותה למעלה.','In US dollars. To see one unit, pick it at the top.')}</p>${dl?`<label class="chk"><input type="checkbox" id="priv" ${S.priv?'checked':''}>${L('לכלול בקובץ לשליחה גם מס הכנסה ורו״ח','Include income tax and accountant in the file to send')}</label>`:''}<div class="scroll" tabindex="0"><table><thead><tr>${r[0].map((h,i)=>`<th>${i?esc(h):''}</th>`).join('')}</tr></thead><tbody>${r.slice(1).map(x=>`<tr class="${x.sum?'sum':''}"><th>${esc(x[0])}</th>${x.slice(1).map(v=>`<td>${c(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></section>`;
}};
function grid(skip=[]){
  const y=inYear().filter(t=>!skip.includes(t.cat)),line=(n,f)=>{const v=M.map((_,i)=>Math.round(f(ym(S.year,i+1))*100)/100);return[n,Math.round(v.reduce((a,b)=>a+b,0)*100)/100,...v]};
  const part=t=>Object.keys(CATS).filter(c=>CATS[c].t===t&&y.some(x=>x.cat===c)).map(c=>line(cat(c).n,k=>sum(y.filter(x=>x.cat===c&&em(x)===k)))),tot=(n,f)=>Object.assign(line(n,k=>io(y.filter(x=>em(x)===k))[f]),{sum:1});
  return[[L('קטגוריה','Category'),L('סה״כ','Total'),...M],...part('in'),tot(L('סה״כ הכנסות','Total income'),'i'),...part('out'),tot(L('סה״כ הוצאות','Total expenses'),'o'),tot(L('נטו','Net'),'n')];
}
const tr=t=>`<li><button data-act="edit" data-id="${esc(t.id)}">${ci(t.cat)}<span class="t"><span>${esc(note(t)||cat(t.cat).n)}</span><span class="sub" style="display:block">${S.pid==='all'?esc(pn(t.pid))+' · ':''}${cat(t.cat).n}${t.day?` · ${L(`${t.day}/${+t.ym.slice(5)}`,`${+t.ym.slice(5)}/${t.day}`)}${em(t).slice(0,4)!==t.ym.slice(0,4)?'/'+t.ym.slice(0,4):''}`:''}${t.fm?` · ${L('עבור','for')} ${mname(t.fm)}`:''}</span></span>${filesOf(t.id).length?`<span class="clip" title="${L('יש קבלה','Has a receipt')}">${svg(CLIP)}</span>`:''}<span class="n">${cat(t.cat).t==='in'?'+':'−'}$${t.amount.toLocaleString('en-US',{minimumFractionDigits:2})}</span></button></li>`;
function txl(){
  const q=S.q.trim().toLowerCase(),a=inYear().filter(t=>(!S.ft||(S.ft==='no'?cat(t.cat).t==='out'&&!filesOf(t.id).length:cat(t.cat).t===S.ft))&&(!S.fc||t.cat===S.fc)&&(!q||`${t.note} ${t.noteEn||''} ${cat(t.cat).n} ${t.amount} ${pn(t.pid)}`.toLowerCase().includes(q)));
  if(!a.length)return`<div class="empty"><p>${inYear().length?L('אין תנועות שמתאימות לסינון.','No entries match the filter.'):`${L('עדיין אין תנועות ב־','No entries yet in ')}${S.year}.`}</p><button data-act="add">${L('הוספת תנועה','Add entry')}</button></div>`;
  return[...new Set(a.map(em))].sort().reverse().map(k=>{const x=a.filter(t=>em(t)===k).sort((p,q)=>(q.day||0)-(p.day||0));return`<div class="card"><div class="mh"><b>${mname(k)}</b><span>${L('נטו','Net')} ${fmt(io(x).n)}</span></div><ul class="rows tx">${x.map(tr).join('')}</ul></div>`}).join('');
}
const empty=()=>`<div class="empty"><h2>${L('מתחילים בדירה הראשונה','Start with your first unit')}</h2><p>${L('מוסיפים דירה, שכר דירה ותשלומים קבועים, ומשם כל חודש נרשם בכמה לחיצות.','Add a unit, its rent and fixed payments. After that, each month takes a few taps.')}</p><button data-act="prop">${L('הוספת דירה','Add unit')}</button><ol class="steps">${[L('<b>מוסיפים דירה:</b> שם הדייר, שכר הדירה, ועד בית ודמי ניהול. הסכומים בדולרים.','<b>Add a unit:</b> tenant, rent, HOA and management fees. Amounts are in US dollars.'),L('<b>כל חודש:</b> במסך "חודש" לוחצים "התקבל" או "שולם" ליד כל תשלום.','<b>Every month:</b> on the Month screen, press "Received" or "Paid" next to each payment.'),L('<b>ארנונה, ביטוח ותיקונים:</b> רושמים אחרי ששילמת, עם הכפתור "+". אפשר לצרף קבלה.','<b>Tax, insurance and repairs:</b> record them after you pay, with the "+" button. You can attach a receipt.'),L('<b>בסוף השנה:</b> דוח מוכן לרואה החשבון במסך "דוח".','<b>At year end:</b> the Report screen has a report ready for your accountant.')].map(x=>`<li>${x}</li>`).join('')}</ol><p class="sub">${L('כדי לפתוח כמו אפליקציה: בתפריט הדפדפן בטלפון בוחרים "הוספה למסך הבית".','To open it like an app, choose "Add to Home Screen" in your phone browser menu.')}</p></div>`;

function render(){
  const de=document.documentElement;de.lang=S.lang;de.dir=L('rtl','ltr');M=L(MH,ME);$('ttl').textContent=L('ניהול דירות','Property manager');$('lang').textContent=L('English','עברית');$('lang').lang=L('en','he');$('nav').ariaLabel=L('ניווט','Navigation');
  $('yprev').textContent=L('›','‹');$('ynext').textContent=L('‹','›');$('yprev').ariaLabel=L('שנה קודמת','Previous year');$('ynext').ariaLabel=L('שנה הבאה','Next year');
  const n=now(),ys=T.map(t=>+em(t).slice(0,4)),lo=Math.min(n.y,...ys),hi=Math.max(n.y+1,...ys);
  $('yr').textContent=S.year;$('yprev').disabled=S.year<=lo;$('ynext').disabled=S.year>=hi;
  if(ready&&S.pid!=='all'&&!P.some(p=>p.id===S.pid))S.pid='all';
  const bs=books();$('books').innerHTML=bs.length>1?bs.map(b=>`<button data-act="book" data-b="${esc(b)}" aria-pressed="${S.book===b}">${esc(bkName(b))}</button>`).join(''):'';
  const ps=props();$('chips').innerHTML=ps.length>1?[{id:'all',name:'כל הדירות',nameEn:'All units'},...ps].map(p=>`<button data-act="pid" data-id="${esc(p.id)}" aria-pressed="${S.pid===p.id}">${esc(nm(p))}</button>`).join(''):'';
  $('nav').innerHTML=Object.entries(VIEWS).map(([k,[l,d]])=>k==='add'?`<button class="add" data-act="add" aria-label="${L('הוספת תנועה','Add entry')}"><i>${svg(d)}</i><span>${L('הוספת תנועה','Add entry')}</span></button>`:`<button data-act="view" data-v="${k}" ${S.view===k?'aria-current="page"':''}>${svg(d)}${L(...l)}</button>`).join('');
  const f=document.activeElement?.id==='q'?$('q').selectionStart:null;
  document.body.className=signed?'':'out';$('main').innerHTML=!signed&&auth?login():!ready?`<div class="empty"><p>${esc(msg?L(...msg):L('טוען את הנתונים…','Loading your data…'))}</p></div>`:V[S.view]();
  if(f!=null&&$('q')){$('q').focus();$('q').setSelectionRange(f,f)}
}
let tt;function toast(m,undo){clearTimeout(tt);const e=$('toast');e.textContent=m;if(undo){const b=document.createElement('button');b.textContent=L('ביטול','Undo');b.onclick=()=>{e.hidden=true;undo()};e.append(b)}e.hidden=false;tt=setTimeout(()=>e.hidden=true,undo?7000:3500)}
const fail=e=>{console.error(e);toast(e?.code==='permission-denied'?L('אין הרשאה לשמור בעותק הזה','You cannot save in this copy'):L('השמירה נכשלה, נסה שוב','Saving failed, try again'))};
const strip_=({id,...d})=>d;
// בלי קליטה Firestore שומר במכשיר ומסנכרן אחר כך, אז לא מחכים לשרת
const wrote=p=>{let slow=!navigator.onLine;const q=p.catch(e=>{if(slow)fail(e);throw e});q.catch(()=>{});return slow?Promise.resolve():Promise.race([q,new Promise(r=>setTimeout(()=>{slow=true;r()},4000))])};
async function save(k,id,d){if(!col){toast(L('אין חיבור לנתונים, לא נשמר','Not connected, nothing was saved'));throw 0}const r=id?col[k].doc(id):col[k].doc();await wrote(r.set(JSON.parse(JSON.stringify(d))));return r.id}
const del=(k,id)=>wrote(col[k].doc(id).delete());

const opt=(o,v)=>o.map(([k,n])=>`<option value="${esc(k)}" ${String(k)===String(v)?'selected':''}>${esc(n)}</option>`).join('');
const years=()=>{const a=[];for(let y=now().y-6;y<=now().y+2;y++)a.push([y,y]);return a};
const mpick=(n,l,v,b)=>`<div class="g2"><label>${l}<select name="${n}M" id="f-${n}M">${b?`<option value="">${L('לא הוגדר','Not set')}</option>`:''}${opt(M.map((x,i)=>[i+1,x]),v?+v.slice(5):'')}</select></label><label>${L('שנה','Year')}<select name="${n}Y" id="f-${n}Y">${opt(years(),v?v.slice(0,4):S.year)}</select></label></div>`;
function openTx(t,vals){
  if(!P.length)return openProp();
  const n=now(),type=vals?.type||cat(t.cat||'rent').t;form={kind:'tx',id:t.id||null,seed:t,add:[],rm:new Set};
  const pid=t.pid||(S.pid!=='all'?S.pid:props()[0]?.id),m=t.ym?+t.ym.slice(5):S.view==='month'?S.m:S.year===n.y?n.m:1;
  $('dlg').innerHTML=`<form id="ft_"><h2>${t.id?L('עריכת תנועה','Edit entry'):L('תנועה חדשה','New entry')}</h2><div class="seg"><button type="button" data-act="ftype" data-v="in" aria-pressed="${type==='in'}">${L('הכנסה','Income')}</button><button type="button" data-act="ftype" data-v="out" aria-pressed="${type==='out'}">${L('הוצאה','Expense')}</button></div><input type="hidden" name="type" id="f-type" value="${type}">
  <label>${L('סכום בדולר','Amount in USD')}<input class="amount" name="amount" id="f-amount" inputmode="decimal" autocomplete="off" value="${t.amount??''}" placeholder="0.00"></label>
  <div class="g2"><label>${L('דירה','Unit')}<select name="pid" id="f-pid">${opt(P.filter(p=>!p.archived||p.id===pid).map(p=>[p.id,nm(p)]),pid)}</select></label><label>${L('קטגוריה','Category')}<select name="cat" id="f-cat">${catopt(type,t.cat)}</select></label></div>
  <div class="g3"><label>${L('חודש','Month')}<select name="m" id="f-m">${opt(M.map((x,i)=>[i+1,x]),m)}</select></label><label>${L('שנה','Year')}<select name="y" id="f-y">${opt(years(),t.ym?t.ym.slice(0,4):S.year)}</select></label><label>${L('יום (רשות)','Day (optional)')}<input name="day" id="f-day" inputmode="numeric" value="${t.day||''}"></label></div>
  <label>${L('עבור חודש (אם שולם באיחור או מראש)','For month (if paid late or early)')}<select name="fm" id="f-fm">${opt([['',L('אותו חודש שבו שולם','Same month it was paid')],...fms(t.ym?+t.ym.slice(0,4):S.year,t.fm)],t.fm||'')}</select></label><label>${L('הערה או ספק','Note or vendor')}<input name="note" id="f-note" value="${esc(t.note)}"></label><label>${L('הערה באנגלית (רשות)','Note in English (optional)')}<input name="noteEn" id="f-noteEn" dir="ltr" value="${esc(t.noteEn)}"></label><fieldset><legend>${L('חשבונית או קבלה','Invoice or receipt')}</legend><div id="fx">${filesUI()}</div></fieldset>${t.check?`<p class="err">${L('לבדיקה','To review')}: ${esc(L(t.check,t.checkEn||t.check))}. ${L('שמירה תסמן כמאושר.','Saving marks it as approved.')}</p>`:''}<p class="err" id="ferr" hidden></p>
  <div class="acts"><button>${L('שמירה','Save')}</button><button type="button" class="line" data-act="close">${L('ביטול','Cancel')}</button>${t.id?`<button type="button" class="bad" data-act="deltx" data-id="${esc(t.id)}">${L('מחיקה','Delete')}</button>`:''}</div></form>`;fillForm(vals);if(!t.id)$('f-amount').focus();
}
// ---------- חשבוניות וקבלות ----------
// files/{id}={tx,name,type,size,n}, והתוכן בחלקים של עד 700KB ב-files/{id}/parts/{0..7}
const PART=700000,MAXF=5e6,CLIP='M20 11l-8.500 8.500a5 5 0 0 1-7-7L13 4a3.300 3.300 0 0 1 4.700 4.700l-8.500 8.500a1.700 1.700 0 0 1-2.400-2.400L14 7.500';
let F=[],fOff=false;
const filesOf=id=>id?F.filter(f=>f.tx===id):[],kb=n=>n>=1e6?(n/1e6).toFixed(1)+' MB':Math.max(1,Math.round(n/1e3))+' KB';
const filesUI=()=>{const cur=filesOf(form.id).filter(f=>!form.rm.has(f.id));return`${fOff?`<p class="sub">${L('צירוף קבצים עוד לא הופעל באתר.','File uploads are not enabled on this site yet.')}</p>`:`<label class="btn up">${svg(CLIP)}${L('צירוף צילום או PDF','Attach a photo or PDF')}<input type="file" id="f-file" accept="image/*,application/pdf" multiple></label>`}${cur.length||form.add.length?`<ul class="fl">${[...cur.map(f=>[f,`data-id="${esc(f.id)}"`]),...form.add.map((f,i)=>[f,`data-i="${i}"`])].map(([f,a])=>`<li><button type="button" class="line" data-act="fopen" ${a}><bdi>${esc(f.name)}</bdi> <span class="sub n">${kb(f.size)}</span></button><button type="button" class="bad" data-act="frm" ${a} aria-label="${L('הסרת הקובץ','Remove file')}">✕</button></li>`).join('')}</ul>`:''}<p class="err" id="fxerr" role="alert" hidden></p>`};
const fxRender=()=>{if($('fx'))$('fx').innerHTML=filesUI()};
// תמונה מוקטנת ל-JPEG, קובץ PDF נשמר כמו שהוא
async function prep(file){
  const name=file.name.slice(0,150)||'file';
  if(file.type==='application/pdf'||/\.pdf$/i.test(name)){if(file.size>MAXF)throw L('הקובץ גדול מ־5MB','The file is larger than 5MB');const u8=new Uint8Array(await file.arrayBuffer());if(String.fromCharCode(...u8.slice(0,1024)).indexOf('%PDF')<0)throw L('הקובץ הוא לא PDF תקין','This is not a valid PDF');return{name,type:'application/pdf',size:u8.length,u8}}
  let b;try{b=await createImageBitmap(file)}catch{throw L('אפשר לצרף רק תמונה או PDF','Only an image or a PDF can be attached')}
  const k=Math.min(1,1800/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(b.width*k));c.height=Math.max(1,Math.round(b.height*k));const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(b,0,0,c.width,c.height);b.close();
  const j=await new Promise(r=>c.toBlob(r,'image/jpeg',.8));if(!j)throw L('לא הצלחתי לקרוא את התמונה','The image could not be read');const u8=new Uint8Array(await j.arrayBuffer());return{name:name.replace(/\.[^.]*$/,'')+'.jpg',type:'image/jpeg',size:u8.length,u8};
}
async function addFiles(list){
  const fm=form,bad=[];if(!fm)return;fm.wait=(fm.wait||0)+1;
  for(const f of list)try{const x=await prep(f);fm.add.push(x)}catch(e){console.error(e);bad.push(`${f.name}: ${typeof e==='string'?e:L('לא הצלחתי לקרוא את הקובץ','The file could not be read')}`)}
  fm.wait--;if(form!==fm)return;fxRender();if(bad.length){$('fxerr').textContent=bad.join('. ');$('fxerr').hidden=false}
}
const parts=f=>[...Array(f.n)].map((_,i)=>col.files.doc(f.id).collection('parts').doc(String(i)));
const wipe=(b,f)=>{b.delete(col.files.doc(f.id));parts(f).forEach(r=>b.delete(r))};
async function saveFiles(tx,fm){
  for(const f of[...fm.add]){await putFile(null,tx,f);fm.add.splice(fm.add.indexOf(f),1)}
  for(const id of[...fm.rm]){const f=F.find(f=>f.id===id);if(f){const b=db.batch();wipe(b,f);await wrote(b.commit())}fm.rm.delete(id)}
}
async function bytes(f){if(f.u8)return f.u8;const a=await Promise.all(parts(f).map(r=>r.get())),o=new Uint8Array(f.size);let at=0;for(const d of a){if(!d.exists)throw Error('missing part');const u=d.data().d.toUint8Array();o.set(u,at);at+=u.length}return o}
async function openFile(f){
  let u8;try{u8=await bytes(f)}catch(e){console.error(e);const m=navigator.onLine?L('לא הצלחתי לפתוח את הקובץ','The file could not be opened'):L('צריך חיבור לאינטרנט כדי לפתוח את הקובץ','Opening the file needs an internet connection');$('fxerr').textContent=m;$('fxerr').hidden=false;return}
  const url=URL.createObjectURL(new Blob([u8],{type:f.type})),d=document.createElement('dialog');d.className='view';
  d.innerHTML=`<div class="acts"><button type="button" data-x>${L('סגירה','Close')}</button><button type="button" class="soft" data-s>${L('שמירה או שיתוף','Save or share')}</button>${f.type==='application/pdf'?`<a class="btn" href="${url}" target="_blank" rel="noopener">${L('פתיחה','Open')}</a>`:''}</div>${f.type==='application/pdf'?`<p><bdi>${esc(f.name)}</bdi></p>`:`<img src="${url}" alt="${esc(f.name)}">`}`;
  d.querySelector('[data-x]').onclick=()=>d.close();d.querySelector('[data-s]').onclick=()=>dl.save({filename:f.name,data:new Blob([u8],{type:f.type})}).catch(console.error);
  d.addEventListener('close',()=>{d.remove();setTimeout(()=>URL.revokeObjectURL(url),6e4)});document.body.append(d);d.showModal();
}
const yearFiles=()=>T.filter(t=>cpaIn(t)&&t.ym.slice(0,4)===String(S.year)).sort((a,b)=>a.ym.localeCompare(b.ym)||(a.day||0)-(b.day||0)).flatMap(t=>filesOf(t.id).map((f,i)=>({f,name:`${t.ym}${t.day?'-'+String(t.day).padStart(2,'0'):''}_${pn(t.pid)}_${inLang('en',()=>cat(t.cat).n)}_${t.amount}_${i+1}`.replace(/[\\/:*?"<>|&\s]+/g,'-')+(f.type==='application/pdf'?'.pdf':'.jpg')})));
const fms=(y,v)=>{const a=[];for(let i=-6;i<15;i++){const d=new Date(y,i,1);a.push(ym(d.getFullYear(),d.getMonth()+1))}if(v&&!a.includes(v))a.unshift(v);return a.map(k=>[k,mname(k)])};
const catopt=(t,v)=>opt(Object.entries(CATS).filter(([,c])=>c.t===t).map(([k,c])=>[k,c.n]),v);
const newStart=()=>`${Math.max(2027,now().y)}-01`;
function openProp(p={},vals){
  form={kind:'prop',id:p.id||null,seed:p};const has=p.id&&T.some(t=>t.pid===p.id),st=p.id?p.start||'':newStart();
  $('dlg').innerHTML=`<form id="fp_"><h2>${p.id?L('עריכת דירה','Edit unit'):L('דירה חדשה','New unit')}</h2><label>${L('שם קצר','Short name')}<input name="name" id="f-name" value="${esc(p.name)}" placeholder="${L('למשל: תל אביב, דירה 4','e.g. Main St, Unit 4')}"></label><label>${L('שם באנגלית (רשות)','Name in English (optional)')}<input name="nameEn" id="f-nameEn" dir="ltr" value="${esc(p.nameEn)}"></label><label>${L('כתובת','Address')}<input name="address" id="f-address" dir="ltr" value="${esc(p.address)}"></label><label>${L('שווי משוער בדולר','Estimated value in USD')}<input name="value" id="f-value" inputmode="decimal" value="${p.value||''}"></label>
  <fieldset><legend>${L('שכירות','Rental')}</legend><div class="g2"><label>${L('שם הדייר','Tenant name')}<input name="tenant" id="f-tenant" value="${esc(p.tenant)}"></label><label>${L('שכר דירה לחודש','Monthly rent')}<input name="rent" id="f-rent" inputmode="decimal" value="${p.rent||''}"></label></div>${mpick('ls',L('חודש מלא ראשון בחוזה','First full month of lease'),p.leaseStart,1)}${mpick('le',L('חודש אחרון בחוזה','Last month of lease'),p.leaseEnd,1)}</fieldset>
  <fieldset><legend>${L('תחילת הרישום באתר','Start of records')}</legend>${mpick('st',L('לרשום תשלומים מחודש','Track payments from'),st,1)}<p class="sub">${L('גם אם החוזה התחיל קודם. האתר לא יחפש תשלומים מלפני החודש הזה.','Even if the lease began earlier. Payments before this month are not expected.')}</p></fieldset>
  <fieldset><legend>${L('קבוצה נפרדת','Separate group')}</legend><label>${L('שם הקבוצה (ריק: הדירות שלי)','Group name (empty: my units)')}<input name="book" id="f-book" maxlength="30" list="bkl" value="${esc(p.id?p.book:S.book)}" placeholder="${L('למשל: ההורים','e.g. Parents')}"></label><datalist id="bkl">${books().filter(Boolean).map(b=>`<option value="${esc(b)}">`).join('')}</datalist><p class="sub">${L('דירות בקבוצה אחרת מוצגות בנפרד ולא נכנסות לסיכומים שלך.','Units in another group are shown on their own and never counted in your totals.')}</p></fieldset>
  <fieldset><legend>${L('תשלומים קבועים בכל חודש','Fixed monthly payments')}</legend>${FIXED.map(c=>`<label>${cat(c).n}<input name="x_${c}" id="f-x-${c}" inputmode="decimal" value="${p.fixed?.[c]?.amount||''}" placeholder="${L('אין','None')}"></label>`).join('')}<p class="sub">${L('הסכום משמש רק לכפתור "שולם" במסך "חודש". שום תשלום לא נרשם לבד.','Used only for the "Paid" button on the Month screen. Nothing is recorded by itself.')}</p></fieldset>
  <label>${L('הערות','Notes')}<textarea name="notes" id="f-notes" rows="2">${esc(p.notes)}</textarea></label><label>${L('הערות באנגלית (רשות)','Notes in English (optional)')}<textarea name="notesEn" id="f-notesEn" dir="ltr" rows="2">${esc(p.notesEn)}</textarea></label>${p.id?`<label class="chk"><input type="checkbox" name="archived" id="f-arch" ${p.archived?'checked':''}>${L('להעביר לארכיון (הנתונים נשמרים)','Move to archive (data is kept)')}</label>`:''}<p class="err" id="ferr" hidden></p>
  <div class="acts"><button>${L('שמירה','Save')}</button><button type="button" class="line" data-act="close">${L('ביטול','Cancel')}</button>${p.id&&!has?`<button type="button" class="bad" data-act="delprop" data-id="${esc(p.id)}">${L('מחיקה','Delete')}</button>`:''}</div></form>`;fillForm(vals);
}
function openSwap(p,vals){
  form={kind:'swap',id:p.id,seed:p};
  $('dlg').innerHTML=`<form id="fs_"><h2>${L('החלפת דייר','Change tenant')} · ${esc(nm(p))}</h2><fieldset><legend>${L('יוצא','Leaving')}: ${esc(p.tenant||'—')}</legend>${mpick('le',L('חודש אחרון בדירה','Last month in the unit'),p.leaseEnd,1)}</fieldset>
  <fieldset><legend>${L('דייר חדש','New tenant')}</legend><p class="sub">${L('עוד אין? השאר ריק וחזור לכאן כשיהיה.','None yet? Leave this empty and come back later.')}</p><div class="g2"><label>${L('שם הדייר','Tenant name')}<input name="tenant" id="f-tenant"></label><label>${L('שכר דירה לחודש','Monthly rent')}<input name="rent" id="f-rent" inputmode="decimal"></label></div>${mpick('ls',L('חודש ראשון','First month'),'',1)}</fieldset>
  <p class="sub">${L('כל התשלומים של הדייר היוצא נשמרים.','All payments of the leaving tenant are kept.')}</p><p class="err" id="ferr" hidden></p><div class="acts"><button>${L('שמירה','Save')}</button><button type="button" class="line" data-act="close">${L('ביטול','Cancel')}</button></div></form>`;fillForm(vals);
}
async function saveSwap(v,id,p){
  const k=n=>v[n+'M']?ym(v[n+'Y'],v[n+'M']):'',le=k('le'),ls=k('ls'),rent=num(v.rent),name=v.tenant.trim();
  if(!le)return ferr(L('צריך לבחור חודש אחרון','Choose the last month'));if(le<p.leaseStart)return ferr(L('סיום החוזה לפני תחילתו','The lease ends before it starts'));
  const x={...strip_(p),leaseEnd:le};
  if(name||rent||ls){if(!name||!rent||!ls)return ferr(L('לדייר חדש צריך שם, שכר דירה וחודש ראשון','A new tenant needs a name, rent and first month'));if(ls<=le)return ferr(L('הדייר החדש מתחיל לפני שהקודם יצא','The new tenant starts before the last one left'));
    x.past=[{tenant:p.tenant||'',rent:p.rent,leaseStart:p.leaseStart,leaseEnd:le,...(p.dep?{dep:p.dep}:{})},...(p.past||[])];delete x.dep;Object.assign(x,{tenant:name,rent,leaseStart:ls,leaseEnd:''})}
  await save('properties',id,x);$('dlg').close();toast(L('פרטי הדירה נשמרו','Unit details saved'));
}
function fillForm(v){const f=$('dlg').firstElementChild;if(v)for(const[k,x]of Object.entries(v))if(f.elements[k]){const e=f.elements[k];e.type==='checkbox'?e.checked=!!x:e.value=x}if(!$('dlg').open)$('dlg').showModal()}
const vals=()=>Object.fromEntries(new FormData($('dlg').firstElementChild));
const ferr=m=>{$('ferr').textContent=m;$('ferr').hidden=false};
$('dlg').addEventListener('close',()=>{if($('dlg').open)return;const back=form?.seed?.back;form=null;$('dlg').innerHTML='';if(back&&user)openIn()});
let busy=false;
$('dlg').addEventListener('submit',async e=>{
  e.preventDefault();if(busy||!form)return;const v=vals(),fm=form,{kind,id,seed}=form;busy=true;
  try{
    if(kind==='tx'){
      const a=num(v.amount),d=v.day?+v.day:null;if(!a)return ferr(L('צריך סכום גדול מאפס','Enter an amount above zero'));if(d!=null&&!(d>=1&&d<=new Date(+v.y,+v.m,0).getDate()))return ferr(L('היום לא קיים בחודש הזה','That day does not exist in this month'));
      const x={pid:v.pid,ym:ym(v.y,v.m),cat:v.cat,amount:a,note:v.note.trim()};if(d)x.day=d;if(v.fm&&v.fm!==x.ym)x.fm=v.fm;if(v.noteEn.trim())x.noteEn=v.noteEn.trim();if(fm.wait)return ferr(L('הקובץ עוד נטען, נסה שוב בעוד רגע','The file is still loading, try again in a moment'));fm.id=await save('tx',id||(seed.back?'gm-'+seed.gm:null),x);const sb=e.submitter,st=sb?.textContent;try{if(sb&&fm.add.length){sb.disabled=true;sb.textContent=L('שומר…','Saving…')}await saveFiles(fm.id,fm)}catch(e){console.error(e);if(sb){sb.disabled=false;sb.textContent=st}fxRender();return ferr(L('התנועה נשמרה, אבל הקובץ לא. לחץ שמירה כדי לנסות שוב.','The entry was saved, but the file was not. Press Save to try again.'))}if(seed.gm)gmDone(seed.gm);$('dlg').close();toast(+em(x).slice(0,4)===S.year?L('נשמר','Saved'):`${L('נשמר בשנת','Saved in')} ${em(x).slice(0,4)}`);if(seed.gm)if(seed.back){inEnd(seed.gm);inMsg=L('נרשם ✓','Recorded ✓');openIn()}else scanList();
    }else if(kind==='dep'){await saveDep(v,id,seed);
    }else if(kind==='scan'){await runScan(v);
    }else if(kind==='swap'){await saveSwap(v,id,seed);
    }else{
      if(!v.name.trim())return ferr(L('צריך שם לדירה','The unit needs a name'));const k=n=>v[n+'M']?ym(v[n+'Y'],v[n+'M']):'',ls=k('ls'),le=k('le');if(ls&&le&&le<ls)return ferr(L('סיום החוזה לפני תחילתו','The lease ends before it starts'));
      const st=k('st'),fixed={};for(const c of FIXED){const a=num(v['x_'+c]);if(a){const o=seed.fixed?.[c],x={...o,amount:a,from:o?.from||st||ym(now().y,now().m)};delete x.auto;delete x.day;delete x.last;fixed[c]=x}}
      const nb=v.book.trim(),{book:_b,bookEn:_e,start:_s,...sd}=strip_(seed),be=nb&&(_b===nb?_e:PA.find(p=>bk(p)===nb)?.bookEn);if(nb!==S.book){S.book=nb;S.pid='all';keep()}
      await save('properties',id,{...sd,...(st?{start:st}:{}),...(nb?{book:nb}:{}),...(be?{bookEn:be}:{}),name:v.name.trim(),nameEn:v.nameEn.trim(),notesEn:v.notesEn.trim(),address:v.address.trim(),value:num(v.value),tenant:v.tenant.trim(),rent:num(v.rent),leaseStart:ls,leaseEnd:le,fixed,notes:v.notes.trim(),archived:!!v.archived,order:seed.order||PA.length+1});split();render();$('dlg').close();toast(L('פרטי הדירה נשמרו','Unit details saved'));
    }
  }catch(x){fail(x)}finally{busy=false}
});
const csv=(s)=>grid().map(r=>r.map(c=>s==='\t'?c:/[",\n]/.test(c)?`"${String(c).replace(/"/g,'""')}"`:c).join(s)).join('\r\n');
// קובץ עצמאי לשליחה, בשפה שמוצגת כרגע
const PRIV=['irsus','irsil','cpaus','cpail'];
function sendDoc(){
  const skip=S.priv?[]:PRIV,g=grid(skip),y=inYear().filter(t=>!skip.includes(t.cat)).sort((a,b)=>a.ym.localeCompare(b.ym)||(a.day||0)-(b.day||0)),hid=inYear().some(t=>skip.includes(t.cat)),n=v=>v?v.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}):'',d=now();
  return`<!DOCTYPE html><html lang="${S.lang}" dir="${L('rtl','ltr')}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${L('דוח שכירות','Rental report')} ${S.year}</title><style>body{font:15px/1.5 Arial,sans-serif;color:#10282d;background:#fff;margin:24px auto;max-width:1100px;padding:0 16px}h1{font-size:24px;margin:0}h2{font-size:18px;margin:28px 0 8px}p{color:#506a6f;margin:4px 0}.s{overflow-x:auto}table{border-collapse:collapse;width:100%;font-size:13px}td,th{padding:6px 8px;border-bottom:1px solid #d5e0df;text-align:start;vertical-align:top}.a{text-align:end;direction:ltr;white-space:nowrap;font-variant-numeric:tabular-nums}.sum>*{font-weight:700;border-top:2px solid #10282d}thead th{color:#506a6f}@media print{@page{size:landscape;margin:10mm}body{margin:0;max-width:none;padding:0}.s{overflow:visible}table{font-size:9.5px}td,th{padding:3px 4px}tr{break-inside:avoid}}</style>
<h1>${L('דוח שכירות','Rental report')} ${S.year}: ${S.pid==='all'?esc(allN()):esc(pn(S.pid))}</h1><p>${L('בדולרים. הופק ב־','In US dollars. Prepared ')}${d.d} ${M[d.m-1]} ${d.y}.${hid?' '+L('הדוח לא כולל מס הכנסה ושכר רו״ח.','Income tax and accountant fees are not included.'):''}</p>
<h2>${L('סיכום לפי חודש','Summary by month')}</h2><div class="s"><table><thead><tr>${g[0].map((h,i)=>`<th${i?' class="a"':''}>${esc(i>1&&S.lang==='en'?h.slice(0,3):h)}</th>`).join('')}</tr></thead><tbody>${g.slice(1).map(x=>`<tr${x.sum?' class="sum"':''}><th>${esc(x[0])}</th>${x.slice(1).map(v=>`<td class="a">${n(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
<h2>${L('פירוט תנועות','All entries')}</h2><div class="s"><table><thead><tr>${[L('תאריך','Date'),L('דירה','Unit'),L('קטגוריה','Category'),L('הערה או ספק','Note or vendor')].map(h=>`<th>${h}</th>`).join('')}<th class="a">${L('סכום','Amount')}</th></tr></thead><tbody>${y.map(t=>`<tr><td>${t.day?t.day+' ':''}${mname(t.ym)}</td><td>${esc(pn(t.pid))}</td><td>${esc(cat(t.cat).n)}${t.fm?` (${L('עבור','for')} ${mname(t.fm)})`:''}</td><td>${esc(note(t))}</td><td class="a">${cat(t.cat).t==='in'?'':'−'}${n(t.amount)}</td></tr>`).join('')}</tbody></table></div></html>`;
}
// ---------- דוח לרואה חשבון: כל הדירות, לפי מועד התשלום ----------
// מריץ פונקציה בשפה אחרת בלי לשנות את התצוגה
const inLang=(l,f)=>{const o=S.lang;S.lang=l;M=L(MH,ME);try{return f()}finally{S.lang=o;M=L(MH,ME)}};
const r2=v=>Math.round(v*100)/100;
// דירות שהמשתמש הוציא מהדוח, למשל דירה של בעלים אחר שמגיש דוח נפרד
const cpaOff=new Set,cpaIn=t=>!cpaOff.has(t.pid);
function cpaData(){
  const y=T.filter(t=>cpaIn(t)&&t.ym.slice(0,4)===String(S.year)).sort((a,b)=>a.ym.localeCompare(b.ym)||(a.day||0)-(b.day||0)),us=[...P].filter(p=>!cpaOff.has(p.id)).sort((a,b)=>(a.order||0)-(b.order||0)).filter(p=>y.some(t=>t.pid===p.id)||!p.archived&&[p,...(p.past||[])].some(l=>l.leaseStart&&l.leaseStart.slice(0,4)<=S.year));
  const keys=[...new Set([...Object.keys(CATS),...y.map(t=>t.cat)])].filter(c=>y.some(t=>t.cat===c)),priv=c=>PRIV.includes(c);
  const line=(name,f,k)=>{const v=us.map(p=>r2(y.filter(t=>t.pid===p.id).reduce((a,t)=>a+f(t),0)));return{name,v:[...v,r2(y.reduce((a,t)=>a+f(t),0))],k}},sg=t=>cat(t.cat).t==='in'?t.amount:-t.amount;
  const rows=[],head=n=>rows.push({name:n,k:'head'}),cats=q=>keys.filter(q).forEach(c=>rows.push(line(cat(c).n,t=>t.cat===c?t.amount:0)));
  const reg=c=>!cat(c).once&&!priv(c),inc=c=>cat(c).t==='in';
  head(L('הכנסות שוטפות','Operating income'));cats(c=>reg(c)&&inc(c));rows.push(line(L('סך הכנסות שוטפות','Total operating income'),t=>reg(t.cat)&&inc(t.cat)?t.amount:0,'sum'));
  head(L('הוצאות שוטפות','Operating expenses'));cats(c=>reg(c)&&!inc(c));rows.push(line(L('סך הוצאות שוטפות','Total operating expenses'),t=>reg(t.cat)&&!inc(t.cat)?t.amount:0,'sum'));
  rows.push(line(L('נטו לפני חד־פעמיים ומסים','Net before one-time items and taxes'),t=>reg(t.cat)?sg(t):0,'sum'));
  if(keys.some(c=>cat(c).once)){head(L('חד־פעמי','One-time items'));keys.filter(c=>cat(c).once).forEach(c=>rows.push(line(`${cat(c).n} (${inc(c)?L('הכנסה','income'):L('הוצאה','expense')})`,t=>t.cat===c?t.amount:0)));rows.push(line(L('נטו חד־פעמי','One-time net'),t=>cat(t.cat).once?sg(t):0,'sum'))}
  if(keys.some(priv)){head(L('מס הכנסה ורואי חשבון','Income tax and accountants'));cats(priv);rows.push(line(L('סך מס הכנסה ורואי חשבון','Total income tax and accountants'),t=>priv(t.cat)?t.amount:0,'sum'))}
  rows.push(line(L('נטו סופי','Final net'),sg,'sum'));
  const a=`${S.year}-01`,b=`${S.year}-12`,leases=us.flatMap(p=>[...(p.past||[])].reverse().concat(p).filter(l=>l.leaseStart&&l.leaseStart<=b&&(!l.leaseEnd||l.leaseEnd>=a)).map(l=>[nm(p),p.address||'',l.tenant||'',l.leaseStart,l.leaseEnd||'',l.rent||0]));
  return{y,us,rows,leases};
}
const CPAT=()=>({title:`${L('דוח שכירות לרואה חשבון','Rental report for accountant')} ${S.year}`,basis:L('בדולרים. כל סכום רשום לפי המועד שבו הכסף נכנס או יצא, ולא לפי החודש שעבורו שולם, לכן ייתכנו הבדלים מהסיכום באתר. הסיווג לצורכי מס הוא של רואה החשבון.','In US dollars, on a cash basis: every amount is listed by the date it was received or paid, so totals may differ from the app. Tax treatment is for the accountant to decide.'),sum:L('סיכום שנתי לפי דירה','Annual summary by unit'),tot:L('סה״כ','Total'),item:L('סעיף','Item'),ls:L('דירות ושכירויות','Units and leases'),lh:[L('דירה','Unit'),L('כתובת','Address'),L('דייר','Tenant'),L('מחודש','From'),L('עד חודש','To'),L('שכר דירה לחודש','Monthly rent')],en:L('פירוט תנועות','All entries'),eh:[L('תאריך','Date'),L('דירה','Unit'),L('סוג','Type'),L('קטגוריה','Category'),L('עבור חודש','For month'),L('הערה או ספק','Note or vendor'),L('סכום','Amount')],i:L('הכנסה','Income'),o:L('הוצאה','Expense')});
const money=v=>v?(v<0?'−':'')+Math.abs(v).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}):'0.00';
function cpaHtml(){
  const d=cpaData(),t=CPAT(),n=now(),th=a=>`<thead><tr>${a.map(([h,e])=>`<th${e?' class="a"':''}>${esc(h)}</th>`).join('')}</tr></thead>`;
  return`<h1>${t.title}</h1><p>${t.basis} ${L('הופק ב־','Prepared ')}${n.d} ${M[n.m-1]} ${n.y}.</p>
<h2>${t.sum}</h2><table>${th([[t.item],...d.us.map(p=>[nm(p),1]),[t.tot,1]])}<tbody>${d.rows.map(x=>x.k==='head'?`<tr class="h"><th colspan="${d.us.length+2}">${esc(x.name)}</th></tr>`:`<tr${x.k?' class="sum"':''}><th>${esc(x.name)}</th>${x.v.map(v=>`<td class="a">${money(v)}</td>`).join('')}</tr>`).join('')}</tbody></table>
<h2>${t.ls}</h2><table>${th(t.lh.map((h,i)=>[h,i===5]))}<tbody>${d.leases.map(l=>`<tr><td>${esc(l[0])}</td><td><bdi>${esc(l[1])}</bdi></td><td><bdi>${esc(l[2]||'—')}</bdi></td><td>${mname(l[3])}</td><td>${l[4]?mname(l[4]):'—'}</td><td class="a">${money(l[5])}</td></tr>`).join('')}</tbody></table>
<h2>${t.en}</h2><table>${th(t.eh.map((h,i)=>[h,i===6]))}<tbody>${d.y.map(x=>`<tr><td>${x.day?x.day+' ':''}${mname(x.ym)}</td><td>${esc(pn(x.pid))}</td><td>${cat(x.cat).t==='in'?t.i:t.o}</td><td>${esc(cat(x.cat).n)}</td><td>${x.fm?mname(x.fm):''}</td><td>${esc(note(x))}</td><td class="a">${money(cat(x.cat).t==='in'?x.amount:-x.amount)}</td></tr>`).join('')}</tbody></table>`;
}
// קובץ אקסל אמיתי בלי ספרייה: XML בתוך ZIP ללא דחיסה
function zip(files,type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'){
  const te=new TextEncoder,tb=[...Array(256)].map((_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^n>>>1:n>>>1;return n>>>0}),crc=b=>{let c=~0;for(const x of b)c=tb[(c^x)&255]^c>>>8;return~c>>>0};
  const le=(...a)=>new Uint8Array(a.flatMap(([v,n])=>[...Array(n)].map((_,i)=>v>>>8*i&255))),out=[],dir=[];let at=0,ds=0;
  for(const[name,txt]of files){const f=te.encode(name),b=typeof txt==='string'?te.encode(txt):txt,m=[[20,2],[0x800,2],[0,2],[0,2],[0x5a21,2],[crc(b),4],[b.length,4],[b.length,4],[f.length,2],[0,2]],h=le([0x04034b50,4],...m),c=le([0x02014b50,4],[20,2],...m,[0,2],[0,2],[0,2],[0,4],[at,4]);out.push(h,f,b);dir.push(c,f);at+=h.length+f.length+b.length;ds+=c.length+f.length}
  return new Blob([...out,...dir,le([0x06054b50,4],[0,2],[0,2],[files.length,2],[files.length,2],[ds,4],[at,4],[0,2])],{type});
}
function xlsx(sheets,rtl){
  const x=v=>String(v).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]),col=i=>(i>25?String.fromCharCode(64+Math.floor(i/26)):'')+String.fromCharCode(65+i%26),H='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',N='http://schemas.openxmlformats.org/',R=N+'officeDocument/2006/relationships';
  const sheet=s=>`${H}<worksheet xmlns="${N}spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"${rtl?' rightToLeft="1"':''}/></sheetViews><cols>${s.w.map((w,i)=>`<col min="${i+1}" max="${i+1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${s.rows.map((r,i)=>`<row r="${i+1}">${r.c.map((v,j)=>v===''||v==null?'':typeof v==='number'?`<c r="${col(j)}${i+1}" s="${r.b?3:2}"><v>${v}</v></c>`:`<c r="${col(j)}${i+1}" s="${r.b?1:0}" t="inlineStr"><is><t xml:space="preserve">${x(v)}</t></is></c>`).join('')}</row>`).join('')}</sheetData></worksheet>`;
  return zip([['[Content_Types].xml',`${H}<Types xmlns="${N}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheets.map((_,i)=>`<Override PartName="/xl/worksheets/sheet${i+1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`],
  ['_rels/.rels',`${H}<Relationships xmlns="${N}package/2006/relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
  ['xl/workbook.xml',`${H}<workbook xmlns="${N}spreadsheetml/2006/main" xmlns:r="${R}"><sheets>${sheets.map((s,i)=>`<sheet name="${x(s.name)}" sheetId="${i+1}" r:id="rId${i+1}"/>`).join('')}</sheets></workbook>`],
  ['xl/_rels/workbook.xml.rels',`${H}<Relationships xmlns="${N}package/2006/relationships">${sheets.map((_,i)=>`<Relationship Id="rId${i+1}" Type="${R}/worksheet" Target="worksheets/sheet${i+1}.xml"/>`).join('')}<Relationship Id="rId${sheets.length+1}" Type="${R}/styles" Target="styles.xml"/></Relationships>`],
  ['xl/styles.xml',`${H}<styleSheet xmlns="${N}spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Arial"/></font><font><b/><sz val="11"/><name val="Arial"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="4"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="4" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="4" fontId="1" fillId="0" borderId="0" xfId="0" applyNumberFormat="1" applyFont="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`],
  ...sheets.map((s,i)=>[`xl/worksheets/sheet${i+1}.xml`,sheet(s)])]);
}
function cpaXlsx(){
  const d=cpaData(),t=CPAT(),b=c=>({c,b:1}),r=c=>({c});
  return xlsx([{name:L('סיכום','Summary'),w:[44,...d.us.map(()=>18),16],rows:[b([t.title]),r([t.basis]),r([]),b([t.item,...d.us.map(nm),t.tot]),...d.rows.map(x=>x.k==='head'?b([x.name]):{c:[x.name,...x.v],b:x.k==='sum'})]},
  {name:L('שכירויות','Leases'),w:[20,44,32,12,12,16],rows:[b(t.lh),...d.leases.map(r)]},
  {name:L('תנועות','Entries'),w:[14,20,12,34,14,60,14],rows:[b(t.eh),...d.y.map(x=>r([x.ym+(x.day?'-'+String(x.day).padStart(2,'0'):''),pn(x.pid),cat(x.cat).t==='in'?t.i:t.o,cat(x.cat).n,x.fm||'',note(x)||'',cat(x.cat).t==='in'?x.amount:-x.amount]))]}],S.lang==='he');
}
// ---------- מדפיס מסמך בלבד, בלי המסך ----------
function printDoc(l,h,title){const o=document.title;let e=$('print');if(!e){e=document.createElement('div');e.id='print';document.body.append(e)}e.lang=l;e.dir=l==='he'?'rtl':'ltr';e.innerHTML=h;$('dlg').close();document.title=title;addEventListener('afterprint',()=>setTimeout(()=>{document.title=o;e.remove()},1000),{once:true});setTimeout(()=>print(),50)}
const addM=(k,n)=>{const d=new Date(+k.slice(0,4),+k.slice(5)-1+n,1);return ym(d.getFullYear(),d.getMonth()+1)},thisM=()=>ym(now().y,now().m);
// ---------- כרטיס דייר ----------
// הדיירים של דירה: הנוכחי (i=-1) והקודמים לפי מקומם ב-past
const tens=p=>[{l:p,i:-1},...(p.past||[]).map((l,i)=>({l,i}))].filter(x=>x.l.leaseStart&&x.l.rent>0);
const since=(p,l)=>p.start>l.leaseStart?`${L('החשבון מחודש','Account starts')} ${mname(p.start)}`:'';
function ledger(p,l){
  const c=thisM(),lm=lastMonth(now().y),dueTo=lm?ym(now().y,lm):`${now().y-1}-12`,rows=[];let bal=0;
  for(let k=p.start>l.leaseStart?p.start:l.leaseStart;k<=c&&(!l.leaseEnd||k<=l.leaseEnd);k=addM(k,1)){
    const pay=T.filter(t=>t.pid===p.id&&isRent(t)&&rm(t)===k).sort((a,b)=>a.ym.localeCompare(b.ym)||(a.day||0)-(b.day||0)),paid=sum(pay),open=k>dueTo;
    const cnt=!open||paid>=l.rent;if(cnt)bal=r2(bal+l.rent-paid); // חודש שעוד לא הסתיים לא נספר כחוב
    rows.push({k,rent:l.rent,paid,pay,open:open&&paid<l.rent,late:pay.some(t=>t.ym>k),bal});
  }
  const pre=sum(T.filter(t=>t.pid===p.id&&isRent(t)&&rm(t)>c&&rm(t)>=l.leaseStart&&(!l.leaseEnd||rm(t)<=l.leaseEnd))),fees=sum(T.filter(t=>t.pid===p.id&&t.cat==='late'&&t.ym>=l.leaseStart&&(!l.leaseEnd||t.ym<=l.leaseEnd)));
  return{rows,bal,pre,fees,rent:r2(rows.filter(r=>!r.open).reduce((a,r)=>a+r.rent,0)),paid:r2(rows.filter(r=>!r.open).reduce((a,r)=>a+r.paid,0)),late:rows.filter(r=>r.late).length};
}
const owe=p=>p.leaseStart&&p.rent?Math.max(0,ledger(p,p).bal):0;
const pday=t=>t.day?`${t.day}.${+t.ym.slice(5)}`:M[t.ym.slice(5)-1];
const HOLD=()=>[['',L('לא ידוע','Not known')],['me',L('אצלי','With me')],['mgr',L('אצל המנהל / מתווך','With the manager / agent')],['oth',L('אחר','Other')]];
const depLeft=d=>r2((d.amount||0)-(d.ret||0)-(d.ded||0));
function openTen(d){
  const p=P.find(p=>p.id===d.p),a=tens(p);if(!a.length)return openProp(p);const x=a.find(x=>x.i===+(d.i??-1))||a[0],l=x.l,g=ledger(p,l),dp=l.dep;form=null;
  $('dlg').innerHTML=`<form><h2>${L('כרטיס דייר','Tenant account')} · ${esc(nm(p))}</h2>${a.length>1?`<label>${L('דייר','Tenant')}<select id="ten-s" data-p="${esc(p.id)}">${opt(a.map(y=>[y.i,`${y.l.tenant||'—'} (${mname(y.l.leaseStart)})`]),x.i)}</select></label>`:`<p><b>${esc(l.tenant||'—')}</b></p>`}
  <p class="sub">${L('מ','From ')}${mname(l.leaseStart)}${l.leaseEnd?` ${L('עד','to')} ${mname(l.leaseEnd)}`:''} · ${fmt(l.rent)} ${L('לחודש','/ month')}${since(p,l)?`. ${since(p,l)}`:''}</p>
  <div class="sum3"><div><span>${L('היה צריך לשלם','Rent due')}</span><b>${fmt(g.rent)}</b></div><div><span>${L('שולם','Paid')}</span><b>${fmt(g.paid)}</b></div><div class="${g.bal>1?'no':'ok'}"><span>${g.bal<-1?L('שולם מראש','Paid ahead'):L('יתרת חוב','Balance owed')}</span><b>${fmt(Math.abs(g.bal))}</b></div></div>
  ${g.pre||g.fees||g.late?`<p class="sub">${[g.late?L(g.late===1?'חודש אחד הושלם באיחור':`${g.late} חודשים הושלמו באיחור`,`Months completed late: ${g.late}`):'',g.fees?`${L('דמי איחור ששולמו','Late fees paid')} ${fmt(g.fees)}`:'',g.pre?`${L('שולם מראש לחודשים הבאים','Paid ahead for coming months')} ${fmt(g.pre)}`:''].filter(Boolean).join(' · ')}</p>`:''}
  <ul class="rows">${[...g.rows].reverse().map(r=>`<li><div class="t"><b>${mname(r.k)}</b><span class="sub">${r.pay.length?r.pay.map(t=>`${fmt(t.amount,t.amount%1?1:0)} (<bdi>${pday(t)}</bdi>)`).join(' + '):L('לא נרשם תשלום','No payment recorded')}</span></div>${tag(r.paid>=r.rent-1?['ok',r.late?L('שולם באיחור','Paid late'):L('שולם','Paid')]:r.open?['off',L('עוד לא הסתיים','In progress')]:r.paid?['part',`${L('חסר','Short')} ${fmt(r.rent-r.paid)}`]:['no',L('לא שולם','Unpaid')])}</li>`).join('')||`<li class="sub">${L('עוד אין חודשים בחשבון','No months in this account yet')}</li>`}</ul>
  <fieldset><legend>${L('פיקדון','Deposit')}</legend>${dp?.amount?`<p>${fmt(dp.amount)}${dp.hold?` · ${esc(dp.hold==='oth'?dp.who||L('אחר','Other'):Object.fromEntries(HOLD())[dp.hold])}`:''}</p><p class="sub">${dp.done?`${L('נסגר','Settled')}: ${L('הוחזר','returned')} ${fmt(dp.ret||0)}, ${L('קוזז','deducted')} ${fmt(dp.ded||0)}`:`${L('נשאר להחזיר','Left to return')} ${fmt(depLeft(dp))}`}${dp.note?` · ${esc(dp.note)}`:''}</p>`:`<p class="sub">${L('עוד לא נרשם פיקדון.','No deposit recorded yet.')}</p>`}<button type="button" class="soft" data-act="dep" data-p="${esc(p.id)}" data-i="${x.i}">${dp?.amount?L('עדכון, החזר או קיזוז','Update, return or deduct'):L('רישום פיקדון','Record a deposit')}</button></fieldset>
  <fieldset><legend>${L('דף חשבון לשליחה','Statement to send')}</legend><div class="acts"><button type="button" data-act="tenpdf" data-l="en" data-p="${esc(p.id)}" data-i="${x.i}">${L('PDF באנגלית','PDF in English')}</button><button type="button" class="soft" data-act="tenpdf" data-l="he" data-p="${esc(p.id)}" data-i="${x.i}">${L('PDF בעברית','PDF in Hebrew')}</button></div></fieldset><button type="button" class="line" data-act="close">${L('סגירה','Close')}</button></form>`;if(!$('dlg').open)$('dlg').showModal();$('dlg').scrollTop=0;
}
function tenHtml(p,l){
  const g=ledger(p,l),n=now(),d=l.dep,st=r=>r.paid>=r.rent-1?(r.late?L('שולם באיחור','Paid late'):L('שולם','Paid')):r.open?L('עוד לא הסתיים','In progress'):r.paid?L('שולם חלקית','Partly paid'):L('לא שולם','Unpaid'),kv=(a,b)=>`<tr><th>${a}</th><td>${b}</td></tr>`;
  return`<h1>${L('דף חשבון דייר','Tenant rent statement')}</h1><p>${L('בדולרים. הופק ב־','In US dollars. Prepared ')}${n.d} ${M[n.m-1]} ${n.y}, ${L('לפי התשלומים שנרשמו אצל בעל הדירה.','based on payments recorded by the landlord.')}</p>
<table><tbody>${kv(L('דירה','Unit'),`<bdi>${esc(p.address||nm(p))}</bdi>`)}${kv(L('דייר','Tenant'),`<bdi>${esc(l.tenant||'—')}</bdi>`)}${kv(L('שכירות','Lease'),`${mname(l.leaseStart)} – ${l.leaseEnd?mname(l.leaseEnd):L('היום','present')}`)}${since(p,l)?kv(L('תחילת החשבון','Account starts'),mname(p.start)):''}${kv(L('שכר דירה לחודש','Monthly rent'),money(l.rent))}${d?.amount?kv(L('פיקדון','Security deposit'),`${money(d.amount)}${d.done?` (${L('הוחזר','returned')} ${money(d.ret||0)}, ${L('קוזז','deducted')} ${money(d.ded||0)})`:''}`):''}</tbody></table>
<h2>${L('פירוט לפי חודש','Month by month')}</h2><table><thead><tr>${[[L('חודש','Month')],[L('לתשלום','Rent due'),1],[L('שולם','Paid'),1],[L('תשלומים','Payments')],[L('מצב','Status')],[L('יתרה מצטברת','Running balance'),1]].map(([h,a])=>`<th${a?' class="a"':''}>${h}</th>`).join('')}</tr></thead><tbody>${g.rows.map(r=>`<tr><td>${mname(r.k)}</td><td class="a">${money(r.rent)}</td><td class="a">${money(r.paid)}</td><td>${r.pay.map(t=>`<bdi>${money(t.amount)} (${t.day?t.day+' ':''}${mname(t.ym)})</bdi>`).join(', ')}</td><td>${st(r)}</td><td class="a">${money(r.bal)}</td></tr>`).join('')}<tr class="sum"><th>${g.bal<-1?L('שולם מראש','Paid ahead'):L('יתרת חוב','Balance owed')}</th><td class="a">${money(g.rent)}</td><td class="a">${money(g.paid)}</td><td></td><td></td><td class="a">${money(Math.abs(g.bal))}</td></tr></tbody></table>${g.fees?`<p>${L('דמי איחור ששולמו, לא כלולים בטבלה:','Late fees paid, not included in the table:')} ${money(g.fees)}</p>`:''}${g.pre?`<p>${L('שולם מראש לחודשים הבאים:','Paid ahead for coming months:')} ${money(g.pre)}</p>`:''}`;
}
// ---------- פיקדון: p.dep או past[i].dep = {amount,ym,hold,who,ret,ded,note,done} ----------
function openDep(d){
  const p=P.find(p=>p.id===d.p),i=+d.i,l=i<0?p:p.past[i],x=l.dep||{};form={kind:'dep',id:p.id,seed:{i,start:l.leaseStart,tenant:l.tenant||''}};
  $('dlg').innerHTML=`<form id="fd_"><h2>${L('פיקדון','Deposit')} · ${esc(l.tenant||nm(p))}</h2><label>${L('סכום הפיקדון בדולר','Deposit amount in USD')}<input class="amount" name="amount" id="f-amount" inputmode="decimal" autocomplete="off" value="${x.amount||''}" placeholder="0.00"></label>${mpick('dp',L('התקבל בחודש','Received in'),x.ym||'',1)}<div class="g2"><label>${L('מי מחזיק בכסף','Who holds it')}<select name="hold" id="f-hold">${opt(HOLD(),x.hold||'')}</select></label><label>${L('שם (אם אחר)','Name (if other)')}<input name="who" id="f-who" value="${esc(x.who)}"></label></div>
  <fieldset><legend>${L('בסיום השכירות','When the lease ends')}</legend><div class="g2"><label>${L('הוחזר לדייר','Returned to tenant')}<input name="ret" id="f-ret" inputmode="decimal" value="${x.ret||''}"></label><label>${L('קוזז (נזק, חוב)','Deducted (damage, debt)')}<input name="ded" id="f-ded" inputmode="decimal" value="${x.ded||''}"></label></div><label>${L('הסבר','Details')}<input name="note" id="f-note" value="${esc(x.note)}"></label><label class="chk"><input type="checkbox" name="done" id="f-done" ${x.done?'checked':''}>${L('הפיקדון נסגר','The deposit is settled')}</label></fieldset>
  <p class="sub">${L('פיקדון הוא כסף של הדייר, לכן הוא לא נספר בהכנסות. אם קיזזת סכום ונשאר אצלך, רשום אותו גם כהכנסה אחרת.','A deposit is the tenant\'s money, so it is not counted as income. If you keep a deduction, also record it as other income.')}</p><p class="err" id="ferr" hidden></p><div class="acts"><button>${L('שמירה','Save')}</button><button type="button" class="line" data-act="ten" data-p="${esc(p.id)}" data-i="${i}">${L('חזרה','Back')}</button></div></form>`;$('dlg').scrollTop=0;fillForm();
}
async function saveDep(v,id,{i,start,tenant}){
  const p=P.find(p=>p.id===id),x={amount:num(v.amount)};if(v.dpM)x.ym=ym(v.dpY,v.dpM);if(v.hold)x.hold=v.hold;if(v.who.trim()&&v.hold==='oth')x.who=v.who.trim();if(num(v.ret))x.ret=num(v.ret);if(num(v.ded))x.ded=num(v.ded);if(v.note.trim())x.note=v.note.trim();if(v.done)x.done=true;
  if(!x.amount&&(x.ret||x.ded||x.done))return ferr(L('צריך סכום פיקדון','Enter the deposit amount'));if(depLeft(x)<0)return ferr(L('ההחזר והקיזוז ביחד גדולים מהפיקדון','Returned and deducted add up to more than the deposit'));
  if(x.done&&depLeft(x)>.01)return ferr(L(`כדי לסגור צריך להסביר עוד $${depLeft(x)}: הוחזר או קוזז`,`To settle, account for another $${depLeft(x)}: returned or deducted`));
  const l=i<0?p:p.past?.[i];if(!l||l.leaseStart!==start||(l.tenant||'')!==tenant)return ferr(L('פרטי הדייר השתנו במכשיר אחר. סגור ונסה שוב.','The tenant changed on another device. Close and try again.'));
  const n=strip_(p),dep=x.amount?x:undefined;if(i<0)n.dep=dep;else n.past=p.past.map((o,j)=>j===i?{...o,dep}:o);await save('properties',id,n);toast(L('נשמר','Saved'));PA=PA.map(o=>o.id===id?{...JSON.parse(JSON.stringify(n)),id}:o);split();openTen({p:id,i});
}
// ארנונה בארה״ב משולמת עד מרץ על השנה הקודמת
const taxFor=(c,k)=>c==='tax'&&+k.slice(5)<=6?`${k.slice(0,4)-1}-12`:'';
// ---------- השוואה בין שנים ----------
function compare(){
  const ps=P.filter(p=>S.pid==='all'||p.id===S.pid),ids=new Set(ps.map(p=>p.id)),n=now(),all=T.filter(t=>ids.has(t.pid)),ys=[...new Set(all.filter(isRent).map(t=>+t.ym.slice(0,4)))].filter(y=>y<=n.y).sort((a,b)=>a-b).slice(-5);if(ys.length<2)return'';
  const v=ps.reduce((s,p)=>s+(p.value||0),0),val=ps.every(p=>p.value),mk=(h,a,c='',y=1)=>{const r=io(a),o=io(a.filter(t=>!cat(t.cat).once));return`<tr class="${c}"><th>${h}</th><td>${fmt(r.i)}</td><td>${fmt(r.o)}</td><td>${fmt(o.n)}</td><td><b>${fmt(r.n)}</b></td><td>${val&&y?`<b>${pct(r.n,v)}</b>`:''}</td></tr>`},of=y=>all.filter(t=>em(t).startsWith(y+'-')),part=ys.at(-1)===n.y&&n.m<12,pv=ys.at(-2);
  return`<section class="card" style="padding:18px;margin-bottom:16px"><h2>${L('השוואה בין שנים','Year by year')}</h2><p class="sub">${L('התשואה בכל השנים מחושבת לפי שווי הדירה היום.','Yield in every year uses the current unit value.')}</p><div class="scroll" tabindex="0"><table><thead><tr>${['',L('הכנסות','Income'),L('הוצאות','Expenses'),L('נטו שוטף','Operating net'),L('נטו סופי','Final net'),L('תשואה','Yield')].map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${ys.map(y=>(part&&y===n.y?mk(L(`${pv}, עד ${M[n.m-1]}`,`${pv}, through ${M[n.m-1]}`),of(pv).filter(t=>+em(t).slice(5)<=n.m),'',0):'')+mk(y+(part&&y===n.y?L(' עד עכשיו',' so far'):''),of(y),y===ys.at(-1)?'sum':'')).join('')}</tbody></table></div></section>`;
}
// ---------- גיבוי ----------
// meta/app = {backup,snooze,gm,words}. אם הכללים באתר עוד לא מתירים את זה, נשמר רק במכשיר
let META={};
const lget=()=>{try{return JSON.parse(localStorage['meta-'+user.uid]||'{}')}catch{return{}}},meta=k=>{const a=META[k],b=user&&lget()[k];return typeof a==='number'||typeof b==='number'?Math.max(a||0,b||0):a??b};
function setMeta(o){META={...META,...o};try{localStorage['meta-'+user.uid]=JSON.stringify({...lget(),...o})}catch{}col?.meta.doc('app').set(o,{merge:true}).catch(e=>console.warn('meta',e?.code));render()}
const bkAt=()=>meta('backup')||0;
function bkBar(){
  if(TA.length<10||Date.now()<Math.max(bkAt()+30*864e5,meta('snooze')||0))return'';
  return`<div class="soon bk">${svg(I.shield)}<span><b>${bkAt()?L('עבר חודש מהגיבוי האחרון','A month since the last backup'):L('עוד לא הורדת גיבוי','No backup downloaded yet')}</b><span>${L('קובץ אחד עם כל הנתונים והקבלות.','One file with all data and receipts.')}</span></span><span class="acts" style="flex:none"><button data-act="backup">${L('גיבוי עכשיו','Back up now')}</button><button class="line" data-act="snooze">${L('בעוד שבוע','In a week')}</button></span></div>`;
}
async function backup(){
  const o=a=>Object.fromEntries(a.map(({id,...d})=>[id,d])),d={app:'rentals',v:1,properties:o(PA),tx:o(TA)},name=`rentals-backup-${now().y}-${now().m}-${now().d}`,js=x=>JSON.stringify(x);let data,ext='.json';
  try{
    if(F.length){toast(L('מכין את הגיבוי…','Preparing the backup…'));const fs=[];d.files={};for(const f of F){const path=`receipts/${f.id}${f.type==='application/pdf'?'.pdf':'.jpg'}`;d.files[f.id]={...strip_(f),path};fs.push([path,await bytes(f)])}ext='.zip';data=zip([['data.json',js(d)],...fs],'application/zip')}else data=new Blob([js(d)],{type:'application/json'});
    if(await dl.save({filename:name+ext,data})===false)return false;setMeta({backup:Date.now()});toast(L('הגיבוי ירד. כדאי לשמור אותו גם ב־Drive או במחשב.','Backup downloaded. Keep a copy in Drive or on a computer.'));return true;
  }catch(e){console.error(e);toast(navigator.onLine?L('הגיבוי לא הושלם','The backup did not finish'):L('צריך חיבור לאינטרנט כדי לגבות קבלות','Backing up receipts needs an internet connection'))}
}
// קורא רק ZIP שהאתר יצר: בלי דחיסה
function unzip(u8){
  const v=new DataView(u8.buffer,u8.byteOffset,u8.length),o={};let at=0;
  while(at+30<=u8.length&&v.getUint32(at,true)===0x04034b50){if(v.getUint16(at+8,true))throw Error('compressed');const n=v.getUint32(at+18,true),nl=v.getUint16(at+26,true),x=v.getUint16(at+28,true),s=at+30+nl+x;if(s+n>u8.length)throw Error('truncated');o[new TextDecoder().decode(u8.subarray(at+30,at+30+nl))]=u8.subarray(s,s+n);at=s+n}
  return o;
}
async function readBackup(file){const u8=new Uint8Array(await file.arrayBuffer()),z=u8[0]===0x50&&u8[1]===0x4b;if(!z)return{d:JSON.parse(new TextDecoder().decode(u8))};const zf=unzip(u8);return{d:JSON.parse(new TextDecoder().decode(zf['data.json'])),zf}}
async function loadFiles({files,zf,tx}){
  if(!zf||!files)return;for(const[id,f]of Object.entries(files)){const u8=zf[f?.path];if(!/^[\w-]{1,80}$/.test(id)||F.some(x=>x.id===id)||!u8||!u8.length||u8.length>MAXF+1e5||!['image/jpeg','application/pdf'].includes(f.type)||!(tx[f.tx]||TA.some(t=>t.id===f.tx)))continue;await putFile(id,f.tx,{name:String(f.name||'file').slice(0,150),type:f.type,size:u8.length,u8})}
}
async function putFile(id,tx,f){const b=db.batch(),r=id?col.files.doc(id):col.files.doc(),n=Math.ceil(f.size/PART);b.set(r,{tx,name:f.name,type:f.type,size:f.size,n});for(let i=0;i<n;i++)b.set(r.collection('parts').doc(String(i)),{d:firebase.firestore.Blob.fromUint8Array(f.u8.slice(i*PART,(i+1)*PART))});await wrote(b.commit())}
// ---------- סריקת מייל ----------
// קריאה בלבד, מהדפדפן ישר ל-Gmail. שום דבר לא נרשם בלי אישור של המשתמש
let tok=null,GM=null;
const GAPI='https://gmail.googleapis.com/gmail/v1/users/me/messages';
async function gmTok(){
  if(tok&&tok.exp>Date.now())return tok.v;const p=new firebase.auth.GoogleAuthProvider(),u=auth.currentUser;p.addScope('https://www.googleapis.com/auth/gmail.readonly');if(u.email)p.setCustomParameters({login_hint:u.email});let c;
  try{c=(await(u.providerData.some(x=>x.providerId==='google.com')?u.reauthenticateWithPopup(p):u.linkWithPopup(p))).credential}catch(e){if(!/credential-already-in-use|email-already-in-use/.test(e?.code||'')||!e.credential?.accessToken)throw e;c=e.credential}
  if(!c?.accessToken)throw Error('no token');tok={v:c.accessToken,exp:Date.now()+50*6e4};return tok.v;
}
async function gmGet(url){
  const r=await fetch(url,{headers:{Authorization:'Bearer '+tok.v}});if(r.ok)return r.json();const j=await r.json().catch(()=>({})),s=JSON.stringify(j);if(r.status===401)tok=null;
  throw Object.assign(Error('gmail '+r.status),{gm:/SERVICE_DISABLED|accessNotConfigured|has not been used/.test(s)?'api':r.status===401||/insufficient|SCOPE/i.test(s)?'scope':'net'});
}
const words=()=>{const w=new Set;for(const p of P){if(p.archived)continue;for(const s of[p.name,p.nameEn,p.address]){const m=/\b\d{3,6}\b/.exec(s||'');if(m){w.add(m[0]);break}}for(const n of String(p.tenant||'').split(/[\/,&+]/)){const x=n.replace(/["{}()]/g,'').trim();if(x)w.add(x)}}return[...w]};
const gq=(own,days)=>{const q=s=>`"${s.replace(/["{}()]/g,'').trim()}"`,a=[...words(),...own.split(',')].filter(s=>s.trim()).map(q);return`newer_than:${days}d -in:spam -in:trash -category:promotions {${a.join(' ')}} {payment paid receipt invoice zelle tax insurance bill rent statement repair}`};
// הסריקה דורשת הרשאת Gmail שפתוחה רק לבעל האתר (הדירות שלו נטענו מקובץ, עם מזהה p ומספר), לכן היא לא מוצגת לאחרים
const scanOk=()=>PA.some(p=>/^p\d{4}$/.test(p.id));
function openScan(){
  form={kind:'scan',id:null,seed:{}};$('dlg').innerHTML=`<form id="fg_"><h2>${L('סריקת מייל','Scan email')}</h2><p>${L('האתר מחפש ב־Gmail שלך תשלומים וקבלות של הדירות, ומציע אותם אחד אחד. שום דבר לא נרשם בלי אישור שלך.','The site looks in your Gmail for payments and receipts about your units and suggests them one by one. Nothing is recorded without your approval.')}</p><label>${L('כמה זמן אחורה','How far back')}<select name="days" id="f-days">${opt([[14,L('שבועיים','2 weeks')],[35,L('חודש','A month')],[95,L('3 חודשים','3 months')],[370,L('שנה','A year')]],35)}</select></label><label>${L('מילים נוספות לחיפוש, מופרדות בפסיק (רשות)','More words to search, separated by commas (optional)')}<input name="words" id="f-words" maxlength="300" value="${esc(meta('words')||'')}" placeholder="${L('שם המנהל, חברת הביטוח','Manager name, insurance company')}"></label><p class="sub">${L('מחפש גם לפי','Also searching by')}: <bdi>${esc(words().join(', ')||'—')}</bdi></p><p class="sub">${L('Google תבקש אישור לקריאת מיילים. ההרשאה היא לקריאה בלבד, תוכן המיילים לא נשמר, והגישה פגה בתוך כשעה.','Google will ask you to allow reading mail. Access is read-only, mail content is not stored, and access expires in about an hour.')}</p><p class="err" id="ferr" role="alert" hidden></p><div class="acts"><button>${L('סריקה','Scan')}</button>${GM?.length?`<button type="button" class="soft" data-act="scanlist">${L('לתוצאות הקודמות','Previous results')}</button>`:''}<button type="button" class="line" data-act="close">${L('סגירה','Close')}</button></div></form>`;if(!$('dlg').open)$('dlg').showModal();
}
const b64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
function readMsg(m){
  const h=n=>m.payload.headers?.find(x=>x.name.toLowerCase()===n)?.value||'',txt=[],html=[],att=[];
  (function walk(p){if(!p)return;const f=p.filename||'';if(f&&p.body?.attachmentId){if(/^(application\/pdf|image\/(jpe?g|png|webp|heic))$/i.test(p.mimeType)||/\.pdf$/i.test(f)){if(p.body.size>15000&&p.body.size<2e7)att.push({id:p.body.attachmentId,name:f,type:/\.pdf$/i.test(f)?'application/pdf':p.mimeType,size:p.body.size})}}else if(p.body?.data&&/^text\//.test(p.mimeType||''))(p.mimeType==='text/plain'?txt:html).push(new TextDecoder().decode(b64(p.body.data)));(p.parts||[]).forEach(walk)})(m.payload);
  let t=txt.join('\n');if(!t.trim()){const d=new DOMParser().parseFromString(html.join('\n'),'text/html');d.querySelectorAll('style,script').forEach(x=>x.remove());t=d.body?.textContent||''}
  t=t.replace(/[ \t\u00a0]+/g,' ').split(/\n\s*(?:>|On .{5,120}wrote:|-{3,} ?Forwarded)/)[0].slice(0,20000);const dt=new Date(+m.internalDate);
  return{id:m.id,from:h('from').replace(/<.*>/,'').replace(/"/g,'').trim()||h('from'),mail:(/[\w.+-]+@[\w.-]+/.exec(h('from'))||[''])[0].toLowerCase(),sub:h('subject'),d:dt,text:t,att:att.slice(0,3)};
}
function guess(m){
  const s=`${m.sub}\n${m.text}`,lo=s.toLowerCase(),am=[...s.matchAll(/(?:US)?\$ ?(\d{1,3}(?:,\d{3})+(?:\.\d{2})?|\d+(?:\.\d{2})?)(?![\d,])/g)].map(x=>({v:parseFloat(x[1].replace(/,/g,'')),w:lo.slice(Math.max(0,x.index-45),x.index)})).filter(x=>x.v>=5&&x.v<2e5);if(!am.length)return null;
  const best=am.find(x=>/sent you|you received/.test(x.w))||am.find(x=>/(total|amount)[^$]{0,25}(paid|charged|payment)|total paid|you paid|payment of/.test(x.w))||am.find(x=>/total|amount|paid/.test(x.w))||am[0];
  const k=ym(m.d.getFullYear(),m.d.getMonth()+1),ps=props().filter(p=>!p.archived),num_=p=>(/\b\d{3,6}\b/.exec(p.name||'')||/\b\d{3,6}\b/.exec(p.address||'')||[])[0],nmHit=p=>String(p.tenant||'').split(/[\/,&+]/).some(n=>n.trim().length>3&&lo.includes(n.trim().toLowerCase()));
  const p=ps.find(nmHit)||ps.find(p=>num_(p)&&new RegExp(`\\b${num_(p)}\\b`).test(s)),got_=/sent you|you received|deposited into|has been deposited/.test(lo);
  const cats=[['tax',/property tax|tax collector|real estate tax/],['ins',/insurance|policy|premium/],['hoa',/\bhoa\b|homeowners|association/],['util',/electric|water bill|utility|utilities/],['cpaus',/\bcpa\b|tax return|accountant/],['agent',/leasing commission|commission/],['mgmt',/management fee/]],c=got_?'rent':(cats.find(([,r])=>r.test(lo))||['maint'])[0];
  const seen=T.find(t=>Math.abs(t.amount-best.v)<.011&&[addM(k,-1),k,addM(k,1)].includes(t.ym));
  return{...m,amount:best.v,more:[...new Set(am.map(x=>x.v))].filter(v=>v!==best.v).slice(0,4),pid:p?.id,cat:c,ym:k,day:m.d.getDate(),seen};
}
async function runScan(v){
  const b=$('dlg').querySelector('form button:not([type])'),tx=b.textContent;$('ferr').hidden=true;b.disabled=true;
  try{
    await gmTok();b.textContent=L('סורק…','Scanning…');const w=v.words.trim().slice(0,300);if(w!==(meta('words')||''))setMeta({words:w});
    const l=(await gmGet(`${GAPI}?maxResults=60&q=${encodeURIComponent(gq(w,v.days))}`)).messages||[],done=new Set(meta('gm')||[]),ids=l.map(x=>x.id).filter(id=>!done.has(id)),out=[];
    for(let i=0;i<ids.length;i+=8)out.push(...await Promise.all(ids.slice(i,i+8).map(id=>gmGet(`${GAPI}/${encodeURIComponent(id)}?format=full`))));
    if(!$('fg_'))return;const me=(user.email||'').toLowerCase();GM=out.map(readMsg).filter(m=>m.mail!==me).map(guess).filter(Boolean).sort((a,b)=>!!a.seen-!!b.seen||b.d-a.d);scanList(l.length===60);
  }catch(e){console.error(e);if(!$('fg_'))return;const c=e?.code||'';if(/popup-closed|cancelled-popup/.test(c))ferr(L('חלון האישור נסגר. אפשר לנסות שוב.','The approval window was closed. You can try again.'));else if(/popup-blocked/.test(c))ferr(L(...AE[c]));else if(/user-mismatch/.test(c))ferr(L('צריך לבחור את אותו חשבון Google שאיתו נכנסת לאתר','Choose the same Google account you signed in with'));
    else ferr(e.gm==='api'?L('סריקת המייל עוד לא הופעלה באתר (צריך להפעיל Gmail API).','Email scanning is not enabled on this site yet (Gmail API is off).'):e.gm==='scope'?L('לא ניתן אישור לקריאת מיילים. נסה שוב וסמן את התיבה של Gmail.','Permission to read mail was not given. Try again and tick the Gmail box.'):L('הסריקה לא הצליחה, נסה שוב','The scan did not work, try again')+(c?` (${c})`:''))}
  finally{if(b.isConnected){b.disabled=false;b.textContent=tx}}
}
function scanList(more){
  form=null;const a=GM||[];$('dlg').innerHTML=`<form><h2>${L('נמצאו במייל','Found in email')}${a.length?` (${a.length})`:''}</h2>${a.length?`<p class="sub">${L('הדירה, הסוג והסכום הם ניחוש. בודקים לפני ששומרים.','Unit, type and amount are guesses. Check them before saving.')}${more?' '+L('יש עוד מיילים מעבר ל־60 האחרונים. אפשר לסרוק תקופה קצרה יותר.','There are more than the latest 60 messages. Try a shorter period.'):''}</p><ul class="gm">${a.map(m=>`<li><b><bdi>${esc(m.sub||'—')}</bdi></b><span class="sub"><bdi>${esc(m.from)}</bdi> · <span class="n">${dstr(m.d)}</span>${m.att.length?` · ${L('קובץ מצורף','attachment')}`:''}</span><span>${cat(m.cat).t==='in'?'+':'−'}${fmt(m.amount,1)} · ${cat(m.cat).n}${m.pid?` · ${esc(pn(m.pid))}`:''}</span>${m.seen?`<span>${tag(['ok',L('כנראה כבר רשום','Probably recorded already')])}</span>`:''}<div class="acts"><button type="button" ${m.seen?'class="soft"':''} data-act="gmadd" data-id="${esc(m.id)}">${L('בדיקה והוספה','Check and add')}</button><button type="button" class="line" data-act="gmskip" data-id="${esc(m.id)}">${L('לא רלוונטי','Not relevant')}</button></div></li>`).join('')}</ul>`:`<p>${L('אין מיילים חדשים עם סכומים שקשורים לדירות.','No new messages with amounts related to your units.')}</p>`}<div class="acts"><button type="button" class="soft" data-act="scan">${L('סריקה חדשה','New scan')}</button><button type="button" class="line" data-act="close">${L('סגירה','Close')}</button></div></form>`;if(!$('dlg').open)$('dlg').showModal();
}
const gmDone=id=>{GM=GM?.filter(m=>m.id!==id);setMeta({gm:[...(meta('gm')||[]).filter(x=>x!==id),id].slice(-500)})};
async function gmAdd(id){
  const m=GM.find(m=>m.id===id);$('dlg').scrollTop=0;openTx({pid:m.pid,cat:m.cat,amount:m.amount,ym:m.ym,day:m.day,note:m.sub.slice(0,200),gm:id});const fm=form;
  if(m.more.length)$('f-amount').closest('label').insertAdjacentHTML('afterend',`<div class="acts" id="gm-am"><span class="sub">${L('סכומים נוספים במייל:','Other amounts in the message:')}</span>${m.more.map(v=>`<button type="button" class="line" data-act="gmam" data-v="${v}">$${v.toLocaleString('en-US')}</button>`).join('')}</div>`);
  if(fOff||!m.att.length)return;fm.wait=(fm.wait||0)+1;
  try{await gmTok();const fs=[];for(const a of m.att){const r=await gmGet(`${GAPI}/${encodeURIComponent(id)}/attachments/${encodeURIComponent(a.id)}`);fs.push(new File([b64(r.data)],a.name,{type:a.type}))}if(form===fm)await addFiles(fs)}
  catch(e){console.error(e);if(form===fm&&$('fxerr')){$('fxerr').textContent=L('הקובץ מהמייל לא נטען. אפשר לצרף אותו ידנית.','The file from the message did not load. You can attach it by hand.');$('fxerr').hidden=false}}finally{fm.wait--}
}
// ---------- הצעות מהסוכן ----------
// הסוכן כותב מסמך לכל יום ב-agent/{יום}: {k:מפתח כתיבה,d:JSON}. רק בעל האתר קורא (ראה firestore.rules). אפשר גם קישור #in=<base64url JSON>.
// JSON: {v:1,items:[{id,pid,cat,amount,date,fm,note,noteEn,thread} | {id,k:'note',note,noteEn}]}. רק תשלומים שכבר בוצעו
// הסוכן רק מציע: כל שדה נבדק, ושום דבר לא נרשם בלי לחיצה
let IN=[],AG=[],agOn=0,popped=new Set,metaOk=false,inMsg='';
const inItems=d=>{const str=(x,n)=>typeof x==='string'?x.slice(0,n):'';return(Array.isArray(d?.items)?d.items:[]).slice(0,60).filter(i=>i&&/^[\w-]{1,60}$/.test(i.id)&&i.k!=='due'&&(i.k==='note'?typeof i.note==='string':Object.hasOwn(CATS,i.cat)&&typeof i.amount==='number'&&i.amount>0&&i.amount<1e6&&/^20\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(i.date)&&typeof i.pid==='string'))
  .map(i=>i.k==='note'?{id:i.id,k:'note',note:str(i.note,600),noteEn:str(i.noteEn,600)}:({id:i.id,k:'paid',pid:i.pid,cat:i.cat,amount:Math.round(i.amount*100)/100,ym:i.date.slice(0,7),day:+i.date.slice(8),fm:/^20\d\d-(0[1-9]|1[0-2])$/.test(i.fm)&&i.fm!==i.date.slice(0,7)?i.fm:'',note:str(i.note,300),noteEn:str(i.noteEn,300),thread:/^[0-9a-f]{10,20}$/.test(i.thread)?i.thread:''}))};
function readIn(h){const m=/^#?in=([\w-]{4,60000})$/.exec(h);if(!m)return false;try{IN=inItems(JSON.parse(new TextDecoder().decode(b64(m[1]))))}catch(e){console.error(e);IN=[]}popped.clear();return true}
// מקשיבים רק כשיש דירות שנטענו מקובץ, כלומר אצל בעל האתר. לאחרים הכללים חוסמים
let agTry=0,agStop=null;
function agWatch(){if(agOn||!user||!scanOk())return;agOn=1;const u=user;agStop=db.collection('agent').onSnapshot(s=>{agOn=2;agTry=0;AG=s.docs.map(d=>{let items=[];try{items=inItems(JSON.parse(d.data().d))}catch(e){console.warn('agent',e.message)}return{doc:d.id,items}});render();agPop()},async e=>{console.warn('agent',e?.code);agStop=null;if(user!==u)return;
  // אישור כניסה ישן: מרעננים פעם אחת ומנסים שוב
  if(!agTry++){try{await u.reload();await u.getIdToken(true)}catch{}if(user!==u)return;agOn=0;return agWatch()}
  agOn=3;render()})}
function agAgain(){if(agOn===3){agOn=0;agTry=0;agWatch()}}
function agPop(){if(!user||!ready||!metaOk||$('dlg').open)return;const q=inNew(),nw=new Set(q.map(i=>i.id)),t=now(),lim=Date.UTC(t.y,t.m-1,t.d)-7*864e5;for(const a of AG)if(Date.parse(a.doc)<lim&&!a.items.some(i=>nw.has(i.id)))db.collection('agent').doc(a.doc).delete().catch(()=>{});if(q.some(i=>!popped.has(i.id)))openIn()}
const inUnit=i=>PA.find(p=>p.id===i.pid),inLeft=()=>{const d=new Set(meta('gm')||[]),u=new Set;return[...IN,...AG.flatMap(a=>a.items)].filter(i=>!u.has(i.id)&&u.add(i.id)&&!d.has(i.id)&&!TA.some(t=>t.id==='gm-'+i.id))};
// מה שכבר רשום לא נשאל שוב, רק מופיע בסוף
const inNew=()=>inLeft().filter(i=>!inDup(i)),inOld=()=>inLeft().filter(i=>inDup(i));
// תשלום דומה שכבר רשום: אותה דירה ואותו סכום, בהפרש של עד 6 ימים, או באותו חודש כשאין יום
const inDup=i=>{if(i.k==='note')return;const at=t=>Date.UTC(+t.ym.slice(0,4),+t.ym.slice(5)-1,t.day);return TA.find(t=>t.pid===i.pid&&Math.abs(t.amount-i.amount)<.011&&(t.day?Math.abs(at(t)-at(i))<=6*864e5:t.ym===i.ym))};
const inTx=i=>{const f=i.fm||taxFor(i.cat,i.ym),x={pid:i.pid,ym:i.ym,day:i.day,cat:i.cat,amount:i.amount,note:i.note};if(i.noteEn)x.noteEn=i.noteEn;if(f&&f!==i.ym)x.fm=f;return x};
const inCard=(i,old)=>{const id=`data-id="${esc(i.id)}"`,no=t=>`<button type="button" class="line" data-act="inno" ${id}>${t}</button>`;
  if(i.k==='note')return`<div class="ask"><p>${esc(L(i.note,i.noteEn||i.note))}</p></div><button type="button" data-act="inno" ${id}>${L('הבנתי','Got it')}</button>`;
  const p=inUnit(i),inc=cat(i.cat).t==='in',tx=inTx(i),n=L(i.note||i.noteEn,i.noteEn||i.note);
  return`<div class="ask"><span class="sub">${inc?L('נכנס תשלום','Money came in'):L('יצא תשלום','A payment went out')}</span><b class="big">${fmt(i.amount,i.amount%1?1:0)}</b><span>${cat(i.cat).n}${p?` · ${L('דירה','Unit')} <bdi>${esc(nm(p))}</bdi>`:''}</span><span class="sub"><span class="n">${dstr(new Date(+i.ym.slice(0,4),+i.ym.slice(5)-1,i.day))}</span>${tx.fm?` · ${L('עבור','for')} ${i.cat==='tax'?tx.fm.slice(0,4):mname(tx.fm)}`:''}${n?` · <bdi>${esc(n)}</bdi>`:''}</span>${i.thread?`<a href="https://mail.google.com/mail/u/0/#all/${i.thread}" target="_blank" rel="noopener">${L('לראות את המייל','See the email')}</a>`:''}</div>
  ${p?`${old?'':`<p class="q">${L('לרשום את זה באתר?','Record it on the site?')}</p>`}<button type="button" ${old?'class="soft"':''} data-act="inok" ${id}>${old?L('לרשום בכל זאת','Record anyway'):L('כן, לרשום','Yes, record it')}</button>${old?'':`<button type="button" class="soft" data-act="inedit" ${id}>${L('לתקן פרטים או לצרף קבלה','Fix details or attach a receipt')}</button>`}${no(L('לא לרשום','Do not record'))}`:`<p class="q">${L(`הדירה ${esc(i.pid.replace(/^p/,''))} לא נמצאת באתר, אז אי אפשר לרשום.`,`Unit ${esc(i.pid.replace(/^p/,''))} is not on the site, so this cannot be recorded.`)}</p>${no(L('להסיר מהרשימה','Remove from the list'))}`}`};
function openIn(){
  form=null;const a=inNew(),o=inOld(),i=a[0],m=inMsg;inMsg='';a.forEach(x=>popped.add(x.id));
  $('dlg').innerHTML=`<form class="inb"><h2>${i?a.length>1?L(`${a.length} עדכונים מהמייל`,`${a.length} updates from email`):L('עדכון מהמייל','Update from email'):L('עדכונים מהמייל','Updates from email')}</h2>${m?`<p class="done" role="status">${m}</p>`:''}${i?inCard(i):`<p>${L('זהו, אין עוד מה לאשר.','All done, nothing left to approve.')}</p>`}${o.length?`<details><summary>${L(o.length===1?'עוד אחד כבר רשום אצלך':`עוד ${o.length} כבר רשומים אצלך`,`${o.length} more already on your site`)}</summary><p class="sub">${L('מצאתי אצלך תשלום זהה, אז אין צורך לעשות כלום.','You already have a matching payment, so there is nothing to do.')}</p>${o.map(x=>inCard(x,1)).join('')}</details>`:''}<button type="button" class="line" data-act="close">${i?L('אחר כך','Later'):L('סגירה','Close')}</button></form>`;$('dlg').scrollTop=0;if(!$('dlg').open)$('dlg').showModal();
}
const VER=20;
const agBar=()=>{const n=inNew().length,box=(t,b)=>`<div class="soon bk"><span>${t}</span>${b}</div>`;
  if(n)return box(`<b>${L(n===1?'עדכון אחד מהמייל מחכה לך':`${n} עדכונים מהמייל מחכים לך`,n===1?'1 update from email is waiting':`${n} updates from email are waiting`)}</b>`,`<button data-act="inopen">${L('לעבור עליהם','Review')}</button>`);
  if(agOn!==3||!user)return'';const v=user.emailVerified;
  return box(`<b>${L('סוכן המייל לא מחובר','The email agent is not connected')}</b><br>${v?L('נכנסת לאתר עם','You are signed in as'):L('צריך לאשר פעם אחת את המייל','Confirm your email once:')} <bdi>${esc(user.email||'—')}</bdi>${v?L('. הסוכן מחובר לחשבון אחר.','. The agent belongs to another account.'):''}`,v?`<button data-act="agretry">${L('לנסות שוב','Try again')}</button>`:`<button data-act="agmail">${L('לשלוח לי מייל אישור','Send a confirmation email')}</button>`)};
async function inSave(i){
  const p=inUnit(i);if(!p)return;
  await save('tx','gm-'+i.id,inTx(i));
  inEnd(i.id);
}
// מסמך שכל ההצעות בו טופלו נמחק
function inEnd(id){gmDone(id);const l=new Set(inLeft().map(i=>i.id));for(const a of AG)if(a.items.some(i=>i.id===id)&&!a.items.some(i=>l.has(i.id)))db.collection('agent').doc(a.doc).delete().catch(e=>console.warn('agent',e?.code))}

document.addEventListener('change',e=>{if(e.target.id==='ten-s')openTen({p:e.target.dataset.p,i:e.target.value})});

const go=v=>{S.view=v;S.sel=null;if(location.hash.slice(1)!==v)history.replaceState(null,'','#'+v);render();scrollTo(0,0)};
const keep=()=>{try{localStorage.apts=JSON.stringify({pid:S.pid,lang:S.lang,book:S.book})}catch{}};
const A={
lang:()=>{S.lang=L('en','he');keep();render()},
view:d=>go(d.v),year:d=>{S.year+=+d.d;S.sel=null;render()},pid:d=>{S.pid=d.id;keep();render()},book:d=>{S.book=d.b;S.pid='all';S.sel=null;S.q=S.fc=S.ft='';split();keep();render()},
mode:d=>{S.all=!!d.v;render()},sel:d=>{S.sel=S.sel===+d.i?null:+d.i;render()},
mstep:d=>{let m=S.m+ +d.d;if(m<1){if($('yprev').disabled)return;m=12;S.year--}if(m>12){if($('ynext').disabled)return;m=1;S.year++}S.m=m;render()},gomonth:d=>{S.m=+d.m;go('month')},
add:d=>openTx({pid:d.p,cat:d.c}),edit:d=>{const t=T.find(t=>t.id===d.id);t&&openTx(t)},prop:d=>openProp(P.find(p=>p.id===d.id)),close:()=>$('dlg').close(),
ftype:d=>{$('f-type').value=d.v;$('f-cat').innerHTML=catopt(d.v,d.v==='out'?'maint':'rent');for(const b of $('dlg').querySelectorAll('.seg button'))b.setAttribute('aria-pressed',b.dataset.v===d.v)},
async quick(d){const k=ym(S.year,S.m),c=ym(now().y,now().m),x={pid:d.p,ym:k,cat:d.c,amount:+d.a,note:''};if(d.c==='rent'&&k>c){x.ym=c;x.fm=k}const id=await save('tx',null,x);toast(L('נרשם','Recorded'),()=>del('tx',id).catch(fail))},



swap(d){openSwap(P.find(p=>p.id===d.id))},
async fill(d){const ids=[],a=P.find(p=>p.id===d.p).fixed[d.c].amount;for(const m of d.ms.split(','))ids.push(await save('tx',null,{pid:d.p,ym:ym(S.year,+m),cat:d.c,amount:a,note:''}));toast(L(`נרשמו ${ids.length} תשלומים`,`${ids.length} payments recorded`),async()=>{try{for(const i of ids)await del('tx',i)}catch(e){fail(e)}})},
async deltx(d){const t=T.find(t=>t.id===d.id),fs=filesOf(d.id);if(fs.length){if(!confirm(L(`למחוק את התנועה ואת הקבצים שצורפו אליה (${fs.length})? אי אפשר לבטל.`,`Delete this entry and its attached files (${fs.length})? This cannot be undone.`)))return;const b=db.batch();b.delete(col.tx.doc(d.id));fs.forEach(f=>wipe(b,f));await wrote(b.commit());$('dlg').close();return toast(L('התנועה והקבצים נמחקו','Entry and files deleted'))}await del('tx',d.id);$('dlg').close();toast(L('התנועה נמחקה','Entry deleted'),()=>save('tx',t.id,strip_(t)).catch(fail))},
async delprop(d){const p=P.find(p=>p.id===d.id);await del('properties',d.id);$('dlg').close();toast(L('הדירה נמחקה','Unit deleted'),()=>save('properties',p.id,strip_(p)).catch(fail))},
async dismiss(d){if(d.t){const t=T.find(t=>t.id===d.t),{check,checkEn,...x}=strip_(t);await save('tx',t.id,x);toast(L('סומן כתקין','Marked as OK'),()=>save('tx',t.id,strip_(t)).catch(fail))}else{const p=P.find(p=>p.id===d.p);await save('properties',p.id,{...strip_(p),dismissed:{...p.dismissed,[d.k]:true}});toast(L('הוסתר','Hidden'),()=>save('properties',p.id,strip_(p)).catch(fail))}},
async csv(){try{await dl.save({filename:`rentals-${S.year}.csv`,data:new Blob(['\ufeff'+csv(',')],{type:'text/csv'})})}catch(e){if(!/declin|cancel|denied/i.test(e?.code||''))toast(L('ההורדה לא הושלמה','The download did not finish'))}},
cpa(){const ps=props().filter(p=>!p.archived||T.some(t=>t.pid===p.id&&t.ym.slice(0,4)===String(S.year)));cpaOff.clear();if(S.pid!=='all')ps.forEach(p=>p.id!==S.pid&&cpaOff.add(p.id));const c=T.filter(t=>t.check&&t.ym.slice(0,4)===String(S.year)).length,he=T.filter(t=>t.ym.slice(0,4)===String(S.year)&&!t.noteEn&&/[\u0590-\u05ff]/.test(t.note||'')).length;$('dlg').innerHTML=`<form><h2>${L('דוח לרואה חשבון','Accountant report')} ${S.year}</h2><p class="sub">${L('סיכום לפי סוג, שכירויות וכל התנועות, כולל מס הכנסה ורו״ח.','Summary by category, leases and every entry, including income tax and accountants.')}</p>${ps.length>1?`<fieldset><legend>${L('דירות בדוח','Units in the report')}</legend>${ps.map(p=>`<label class="chk"><input type="checkbox" data-cpa="${esc(p.id)}" ${cpaOff.has(p.id)?'':'checked'}>${esc(nm(p))}</label>`).join('')}</fieldset>`:''}<label>${L('שפת הדוח','Report language')}<select id="cpa-l">${opt([['he','עברית'],['en','English']],S.lang)}</select></label>${c?`<p class="err">${L(c===1?'יש תנועה אחת שמסומנת "לבדיקה". כדאי לסגור אותה לפני ששולחים.':`יש ${c} תנועות שמסומנות "לבדיקה". כדאי לסגור אותן לפני ששולחים.`,`Entries still marked "to review": ${c}. Settle them before sending.`)}</p>`:''}${he?`<p class="sub">${L(`בדוח באנגלית, ${he} הערות יופיעו בעברית כי אין להן תרגום.`,`${he} notes have no English text and will appear in Hebrew.`)}</p>`:''}<button type="button" data-act="cpapdf">${L('PDF (הדפסה או שמירה)','PDF (print or save)')}</button><button type="button" class="soft" data-act="cpaxls">${L('קובץ אקסל','Excel file')}</button>${F.length?`<button type="button" class="soft" data-act="cpazip">${L('כל הקבלות','All receipts')}, ZIP</button>`:''}<button type="button" class="line" data-act="close">${L('סגירה','Close')}</button></form>`;$('dlg').showModal()},
cpapdf(){const l=$('cpa-l').value;printDoc(l,inLang(l,cpaHtml),`rentals-accountant-${S.year}-${l}`)},
async cpaxls(){const l=$('cpa-l').value;try{await dl.save({filename:`rentals-accountant-${S.year}-${l}.xlsx`,data:inLang(l,cpaXlsx)})}catch(e){console.error(e);toast(L('ההורדה לא הושלמה','The download did not finish'))}},
async fopen(d){const f=d.id?F.find(f=>f.id===d.id):form.add[d.i];if(f)await openFile(f)},
frm(d){if(d.id)form.rm.add(d.id);else form.add.splice(+d.i,1);fxRender()},
async cpazip(){const a=yearFiles();if(!a.length)return toast(L('אין קבלות לדירות ולשנה האלה','No receipts for these units and year'));toast(L('מכין את הקובץ…','Preparing the file…'));try{const o=[];for(const x of a)o.push([x.name,await bytes(x.f)]);await dl.save({filename:`rentals-receipts-${S.year}.zip`,data:zip(o,'application/zip')});$('toast').hidden=true}catch(e){console.error(e);toast(L('ההורדה לא הושלמה','The download did not finish'))}},
async send(){try{await dl.save({filename:`rentals-${(S.pid==='all'?S.book||'all':pn(S.pid)).replace(/[^\w\u0590-\u05ff]+/g,'-')}-${S.year}-${S.lang}.html`,data:new Blob([sendDoc()],{type:'text/html'})})}catch(e){if(!/declin|cancel|denied/i.test(e?.code||''))toast(L('ההורדה לא הושלמה','The download did not finish'))}},
async copy(){try{await navigator.clipboard.writeText(csv('\t'));toast(L('הועתק. אפשר להדביק באקסל','Copied. You can paste it into Excel'))}catch{toast(L('ההעתקה נחסמה בדפדפן','The browser blocked copying'))}}};
document.addEventListener('click',async e=>{const b=e.target.closest('[data-act]');if(!b||b.disabled)return;const r=A[b.dataset.act](b.dataset);if(r?.then){b.disabled=true;try{await r}catch(x){x&&fail(x)}finally{b.disabled=false}}});
document.addEventListener('input',e=>{const i=e.target.id,cu=e.target.dataset?.cpa;if(cu){cpaOff[e.target.checked?'delete':'add'](cu);$('dlg').querySelectorAll('[data-act^=cpa]').forEach(b=>b.disabled=![...$('dlg').querySelectorAll('[data-cpa]')].some(x=>x.checked))}else if(i==='f-file'){addFiles([...e.target.files]);e.target.value=''}else if(i==='priv')S.priv=e.target.checked;else if(i==='q'||i==='ft'||i==='fc'){S[i]=e.target.value;$('txl').innerHTML=txl()}});
addEventListener('hashchange',()=>{if(readIn(location.hash)){history.replaceState(null,'','#'+S.view);if(ready){inMsg=IN.length?'':L('הקישור לא תקין','This link is not valid');openIn()}return}const v=location.hash.slice(1);if(V[v]&&v!==S.view)go(v)});

let off=[],user=null,y0=false;
// מי שמתחיל לנהל משנה שעוד לא הגיעה רואה אותה מיד
function firstYear(){if(y0)return;y0=true;if(!TA.length&&PA.every(p=>p.start>ym(S.year,12)))S.year=Math.max(S.year,2027)}
function connect(u){
  user=u;const base=db.collection('users').doc(u.uid);
  // כל משתמש רואה רק את הנתונים שלו
  col={properties:base.collection('properties'),tx:base.collection('tx'),files:base.collection('files'),meta:base.collection('meta')};
  const got={},live={},late=setTimeout(()=>{if(ready)return;msg=['לא מצליחים להגיע לנתונים כרגע. ממשיכים לנסות…','Cannot reach your data right now. Still trying…'];render()},10000);
  const on=(k,f)=>off.push(col[k].onSnapshot({includeMetadataChanges:true},s=>{f(s.docs.map(d=>({...d.data(),id:d.id})));got[k]=got[k]||!s.metadata.fromCache||s.docs.length>0;live[k]=!s.metadata.fromCache;if(got.properties&&got.tx){ready=true;clearTimeout(late)}if(ready){if(!s.metadata.fromCache&&live.properties&&live.tx)firstYear();render();if(live.properties&&live.tx){agWatch();agPop()}};},e=>{clearTimeout(late);console.error(e);msg=['החיבור לנתונים נותק. סגור ופתח מחדש את האפליקציה.','The data connection was lost. Close and reopen the app.'];ready?toast(L(...msg)):render()}));
  off.push(col.files.onSnapshot(s=>{F=s.docs.map(d=>({...d.data(),id:d.id}));fOff=false;if(ready)render()},e=>{console.warn('files',e?.code);fOff=true}));
  off.push(col.meta.doc('app').onSnapshot(s=>{META=s.data()||{};metaOk=true;if(ready)render();agPop()},e=>{metaOk=true;console.warn('meta',e?.code);agPop()}));
  on('properties',a=>{PA=a;split()});on('tx',a=>{TA=a.filter(t=>typeof t.ym==='string'&&typeof t.amount==='number');split()});
}
function disconnect(){off.forEach(f=>f());off=[];agStop?.();agStop=null;agTry=0;y0=false;AG=[];agOn=0;metaOk=false;S.year=now().y;user=col=null;P=[];T=[];PA=[];TA=[];F=[];META={};GM=null;tok=null;fOff=false;ready=false;msg='';if($('dlg').open)$('dlg').close()}

const AE={'auth/invalid-email':['כתובת המייל לא תקינה','That email address is not valid'],'auth/email-already-in-use':['כבר יש חשבון עם המייל הזה. לחץ "כניסה"','That email already has an account. Choose "Sign in"'],'auth/weak-password':['הסיסמה קצרה מדי, צריך לפחות 6 תווים','The password needs at least 6 characters'],'auth/too-many-requests':['יותר מדי ניסיונות. נסה שוב בעוד כמה דקות','Too many attempts. Try again in a few minutes'],'auth/network-request-failed':['אין חיבור לאינטרנט','No internet connection'],'auth/popup-blocked':['הדפדפן חסם את החלון של Google. אשר חלונות קופצים ונסה שוב','The browser blocked the Google window. Allow pop-ups and try again'],'auth/user-disabled':['החשבון הזה חסום','This account is disabled']};
const aerr=e=>{console.error(e);const c=e?.code||'';if(/popup-closed|cancelled-popup/.test(c))return;ferr(AE[c]?L(...AE[c]):/credential|wrong-password|user-not-found/.test(c)?L('המייל או הסיסמה לא נכונים','Wrong email or password'):L('הפעולה נכשלה','That did not work')+` (${c||'?'})`)};
const login=()=>`<div class="card login">${pic({id:''})}<form id="lf"><h2>${L('כניסה לניהול הדירות','Sign in to manage your units')}</h2><button type="button" data-act="google">${L('כניסה עם Google','Continue with Google')}</button><p class="sub">${L('חדש כאן? הכניסה הראשונה עם Google פותחת לך חשבון.','New here? Your first Google sign-in creates your account.')}</p><p class="or">${L('או עם מייל וסיסמה','or with email and password')}</p><label>${L('מייל','Email')}<input id="l-mail" type="email" dir="ltr" autocomplete="username" required></label><label>${L('סיסמה','Password')}<input id="l-pass" type="password" dir="ltr" autocomplete="current-password" minlength="6" required></label><p class="err" id="ferr" role="alert" hidden></p><button class="soft">${L('כניסה','Sign in')}</button><button type="button" class="line" data-act="signup">${L('פתיחת חשבון חדש','Create an account')}</button><button type="button" class="line" data-act="forgot">${L('שכחתי סיסמה','Forgot password')}</button><p class="sub">${L('כל משתמש רואה רק את הדירות שלו.','Each user sees only their own units.')} <a href="privacy.html">${L('פרטיות','Privacy')}</a></p></form></div>`;
const cred=()=>[$('l-mail').value.trim(),$('l-pass').value];
document.addEventListener('submit',async e=>{if(e.target.id!=='lf')return;e.preventDefault();$('ferr').hidden=true;try{await auth.signInWithEmailAndPassword(...cred())}catch(x){aerr(x)}});
Object.assign(A,{
async google(){if(/FBAN|FBAV|Instagram|WhatsApp|Line\/|Telegram|; wv\)/i.test(navigator.userAgent))return ferr(L('הכניסה עם Google לא עובדת מתוך וואטסאפ או אפליקציה אחרת. פתח את האתר ב-Chrome או ב-Safari.','Google sign-in does not work inside another app. Open the site in Chrome or Safari.'));const p=new firebase.auth.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});try{await auth.signInWithPopup(p)}catch(x){aerr(x)}},
async signup(){if(!$('lf').reportValidity())return;try{await auth.createUserWithEmailAndPassword(...cred())}catch(x){aerr(x)}},
async forgot(){const m=$('l-mail').value.trim();if(!m)return ferr(L('כתוב את המייל שלך ולחץ שוב','Enter your email and press again'));try{await auth.sendPasswordResetEmail(m)}catch(x){if(x?.code==='auth/invalid-email'||x?.code==='auth/network-request-failed')return aerr(x)}ferr(L('אם יש חשבון עם המייל הזה, נשלח אליו קישור לאיפוס. בדוק גם בספאם.','If that email has an account, a reset link was sent. Check spam too.'))},
acct(){$('dlg').innerHTML=`<form><h2>${L('החשבון שלי','My account')}</h2><p dir="ltr" style="text-align:start">${esc(user.email||'')}</p><button type="button" class="soft" data-act="backup">${L('הורדת גיבוי','Download a backup')}</button><p class="sub">${bkAt()?`${L('גיבוי אחרון:','Last backup:')} <span class="n">${dstr(new Date(bkAt()))}</span>. `:''}${F.length?L(`כולל ${F.length} קבלות.`,`Includes ${F.length} receipts.`):''}</p>${scanOk()?`<button type="button" class="soft" data-act="scan">${L('סריקת מייל','Scan email')}</button>`:''}${scanOk()?`<p class="sub">${agOn===2?(inNew().length?L(`הסוכן מחובר. ${inNew().length} עדכונים מחכים לך.`,`The agent is connected. Updates waiting: ${inNew().length}.`):L('הסוכן מחובר. אין כרגע עדכון חדש לאישור.','The agent is connected. Nothing new to approve right now.'))+(inOld().length?' '+L(`${inOld().length} כבר רשומים אצלך.`,`Already recorded: ${inOld().length}.`):''):agOn===3?L('הסוכן עוד לא מחובר לאתר: צריך לפרסם את הכללים החדשים ב-Firebase.','The agent is not connected yet: publish the new Firebase rules.'):L('בודק את החיבור לסוכן…','Checking the agent connection…')}</p>${inLeft().length?`<button type="button" class="soft" data-act="inopen">${L('לראות את העדכונים','See the updates')}</button>`:''}`:''}<button type="button" class="soft" data-act="invite">${L('שליחת קישור לחבר','Send a link to a friend')}</button><label>${L('טעינת נתונים מקובץ גיבוי','Load data from a backup file')}<input type="file" id="imp" accept=".json,.zip,application/json,application/zip"></label><p class="err" id="ferr" role="status" hidden></p><div class="acts"><button type="button" class="line" data-act="close">${L('סגירה','Close')}</button><button type="button" class="bad" data-act="signout">${L('יציאה מהחשבון','Sign out')}</button></div><p><button type="button" class="line" data-act="wipe">${L('מחיקת החשבון וכל הנתונים','Delete my account and all data')}</button></p><p class="sub">${L('גרסה','Version')} ${VER}</p></form>`;$('dlg').showModal()},
async signout(){IN=[];await auth.signOut()},
async invite(){const u=location.origin+location.pathname,t=L('אתר לניהול דירות להשכרה: שכירות, הוצאות, קבלות ודוח שנתי. כל אחד נכנס עם חשבון משלו ורואה רק את הדירות שלו.','A site for managing rental units: rent, expenses, receipts and a yearly report. Everyone signs in to their own account and sees only their own units.');if(navigator.maxTouchPoints&&navigator.share)try{return void await navigator.share({text:t,url:u})}catch(e){if(e.name==='AbortError')return}try{await navigator.clipboard.writeText(`${t}\n${u}`);toast(L('הקישור הועתק. אפשר להדביק בוואטסאפ','Link copied. Paste it in a message'))}catch{toast(u)}},
wipe(){form=null;$('dlg').innerHTML=`<form><h2>${L('מחיקת החשבון','Delete account')}</h2><p>${L(`יימחקו לתמיד ${PA.length} דירות, ${TA.length} תנועות ו־${F.length} קבלות, מכל המכשירים. אי אפשר לשחזר בלי גיבוי.`,`This permanently deletes ${PA.length} units, ${TA.length} entries and ${F.length} receipts from every device. They cannot be restored without a backup.`)}</p><button type="button" class="soft" data-act="backup">${L('הורדת גיבוי','Download a backup')}</button><label>${L('כדי לאשר, כתוב: מחק','To confirm, type: delete')}<input id="wp" autocomplete="off"></label><p class="err" id="ferr" role="alert" hidden></p><div class="acts"><button type="button" class="line" data-act="close">${L('ביטול','Cancel')}</button><button type="button" class="bad" data-act="wipego">${L('מחיקה לתמיד','Delete forever')}</button></div></form>`;if(!$('dlg').open)$('dlg').showModal()},
async wipego(){
  if(!/^(מחק|delete)$/i.test($('wp').value.trim()))return ferr(L('כתוב "מחק" כדי לאשר','Type "delete" to confirm'));if(!navigator.onLine)return ferr(L('צריך חיבור לאינטרנט','This needs an internet connection'));
  const u=auth.currentUser;if(Date.now()-new Date(u.metadata.lastSignInTime)>4*6e4)return ferr(L('מטעמי אבטחה, צא מהחשבון, היכנס שוב ונסה מיד.','For security, sign out, sign in again and retry right away.'));
  try{const refs=[...F.flatMap(f=>[...[...Array(f.n||0)].map((_,i)=>col.files.doc(f.id).collection('parts').doc(String(i))),col.files.doc(f.id)]),...TA.map(t=>col.tx.doc(t.id)),...PA.map(p=>col.properties.doc(p.id))];
    if(META&&Object.keys(META).length)refs.push(col.meta.doc('app'));for(let i=0;i<refs.length;i+=400){const b=db.batch();refs.slice(i,i+400).forEach(x=>b.delete(x));await b.commit()}try{localStorage.removeItem('meta-'+u.uid);localStorage.removeItem('apts')}catch{}await u.delete();toast(L('החשבון והנתונים נמחקו','Account and data deleted'))}catch(e){console.error(e);ferr(L('המחיקה לא הושלמה. נסה שוב.','The deletion did not finish. Try again.'))}},
backup});
Object.assign(A,{ten:openTen,dep:openDep,tenpdf(d){const p=P.find(p=>p.id===d.p),l=+d.i<0?p:p.past[d.i];printDoc(d.l,inLang(d.l,()=>tenHtml(p,l)),`rent-statement-${inLang('en',()=>nm(p)).replace(/[^\w]+/g,'-')}-${d.l}`)},snooze(){setMeta({snooze:Date.now()+7*864e5})},scan(){openScan()},scanlist(){scanList()},gmadd:d=>gmAdd(d.id),gmskip(d){gmDone(d.id);scanList()},gmam(d){$('f-amount').value=d.v},
inopen(){openIn()},agretry(){agAgain();toast(L('מנסה להתחבר…','Connecting…'))},
async agmail(){await auth.currentUser.sendEmailVerification();toast(L('נשלח אליך מייל. לחץ על הקישור בו וחזור לכאן. אם לא הגיע, בדוק בספאם.','Email sent. Press the link in it and come back. Check spam if it is missing.'))},
async inok(d){const i=inLeft().find(i=>i.id===d.id);if(i){await inSave(i);inMsg=L('נרשם ✓','Recorded ✓')}openIn()},
inno(d){const i=inLeft().find(i=>i.id===d.id);inEnd(d.id);if(i?.k==='note'){if(inNew().length)openIn();else $('dlg').close();return}inMsg=L('לא נרשם','Not recorded');openIn()},
inedit(d){const i=inLeft().find(i=>i.id===d.id),p=i&&inUnit(i);if(!p)return openIn();if(S.book!==bk(p)){S.book=bk(p);S.pid='all';split();keep();render()}$('dlg').scrollTop=0;openTx({...inTx(i),gm:i.id,back:1})}});
// ייבוא: מוסיף, ומחליף רק רשומות עם אותו מזהה
let imp=null;
document.addEventListener('change',async e=>{if(e.target.id!=='imp')return;imp=null;try{
  const{d,zf}=await readBackup(e.target.files[0]),ok=o=>o&&typeof o==='object'&&!Array.isArray(o),id=k=>/^[\w-]{1,80}$/.test(k);
  if(d.app==='rentals'&&ok(d.patch)&&Object.entries(d.patch).every(([k,p])=>id(k)&&ok(p))){if(!Object.keys(d.patch).every(k=>PA.some(p=>p.id===k)))return ferr(L('קודם טוענים את קובץ הנתונים הראשי','Load the main data file first'));d.properties={}}else d.patch={};
  if(d.app!=='rentals'||!ok(d.properties)||!ok(d.tx)||!Object.entries(d.properties).every(([k,p])=>id(k)&&ok(p)&&typeof p.name==='string')||!Object.entries(d.tx).every(([k,t])=>id(k)&&ok(t)&&/^\d{4}-\d\d$/.test(t.ym)&&typeof t.amount==='number'&&typeof t.pid==='string'&&typeof t.cat==='string'))throw Error('format');
  if(Object.keys(d.patch).length){d.tx=Object.fromEntries(Object.entries(d.tx).filter(([k,t])=>!TA.some(o=>o.id===k||o.pid===t.pid&&o.cat===t.cat&&o.ym===t.ym&&o.amount===t.amount)));
    for(const[k,{unplan,...p}]of Object.entries(d.patch)){const old=PA.find(o=>o.id===k).plan||[],un=Array.isArray(unplan)?unplan:[];if(Array.isArray(p.plan)||un.length)p.plan=[...old.filter(i=>!un.includes(i.id)),...(p.plan||[]).filter(i=>!old.some(o=>o.id===i.id))];d.patch[k]=p}}
  imp=d;imp.zf=zf;const nf=zf?Object.keys(d.files||{}).filter(k=>!F.some(f=>f.id===k)).length:0;const n=Object.keys(d.properties).length,m=Object.keys(d.tx).length;ferr('');$('ferr').textContent=Object.keys(d.patch).length?L(`עדכון ל-${Object.keys(d.patch).length} דירות${m?`, ו-${m} תנועות`:''}. `,`Update for ${Object.keys(d.patch).length} units${m?` and ${m} entries`:''}. `):L(`בקובץ ${n} דירות ו-${m} תנועות. `,`The file has ${n} units and ${m} entries. `);if(nf)$('ferr').append(L(`ו-${nf} קבלות חדשות. `,`Plus ${nf} new receipts. `));// קובץ שמחליף נתונים קיימים: קודם מציעים גיבוי
  const js=o=>JSON.stringify(o,(k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).sort(([a],[b])=>a<b?-1:1)):v),dif=(a,o)=>Object.entries(o).filter(([k,x])=>{const y=a.find(z=>z.id===k);return y&&js(strip_(y))!==js(x)}),op=[...dif(PA,d.properties).map(([k])=>k),...Object.keys(d.patch)],ot=dif(TA,d.tx).length;
  const btn=(a,t,c)=>{const b=document.createElement('button');b.type='button';b.dataset.act=a;b.textContent=t;if(c)b.className=c;return b};
  if(op.length||ot){const w=document.createElement('b');w.style.display='block';w.textContent=L(`הקובץ יחליף פרטים שכבר שמורים: ${[op.length?`דירות (${op.map(k=>nm(PA.find(p=>p.id===k))).join(', ')})`:'',ot?(ot===1?'תנועה אחת':`${ot} תנועות`):''].filter(Boolean).join(', ')}. כדאי לגבות קודם.`,`This file will replace saved details: ${[op.length?`units (${op.map(k=>nm(PA.find(p=>p.id===k))).join(', ')})`:'',ot?`${ot} entr${ot===1?'y':'ies'}`:''].filter(Boolean).join(' and ')}. Back up first.`);const g=document.createElement('div');g.className='acts';g.style.marginTop='10px';g.append(btn('loadbk',L('גיבוי ואז טעינה','Back up, then load')),btn('load',L('לטעון בלי גיבוי','Load without a backup'),'line'));$('ferr').append(w,g)}
  else $('ferr').append(btn('load',L('לטעון','Load')))
}catch(x){console.error(x);ferr(L('זה לא קובץ גיבוי של ניהול דירות','This is not a backup file from this app'))}});
A.loadbk=async()=>{if(!navigator.onLine)return ferr(L('צריך חיבור לאינטרנט כדי לטעון','Loading needs an internet connection'));const i=imp;if(await backup()===true&&imp===i&&$('imp'))await A.load()};
A.load=async()=>{if(!navigator.onLine)return ferr(L('צריך חיבור לאינטרנט כדי לטעון','Loading needs an internet connection'));const w=[...Object.entries(imp.properties).map(x=>['properties',...x]),...Object.entries(imp.tx).map(x=>['tx',...x])];for(let i=0;!i||i<w.length;i+=400){const b=db.batch();for(const[k,id,d]of w.slice(i,i+400))b.set(col[k].doc(id),d);if(!i)for(const[id,d]of Object.entries(imp.patch))b.set(col.properties.doc(id),d,{merge:true});await b.commit()}try{await loadFiles(imp)}catch(e){console.error(e);return ferr(L('הנתונים נטענו, אבל חלק מהקבלות לא. אפשר לטעון שוב את אותו קובץ.','The data was loaded, but some receipts were not. You can load the same file again.'))}$('dlg').close();toast(L('הנתונים נטענו','Data loaded'))};

if(readIn(location.hash))history.replaceState(null,'',location.pathname);const v0=location.hash.slice(1);if(V[v0])S.view=v0;
if(!window.FIREBASE_CONFIG?.apiKey){msg=['האתר עוד לא מחובר ל-Firebase.','This site is not connected to Firebase yet.'];render()}
else{render();auth.onAuthStateChanged(u=>{disconnect();signed=!!u;if(u)connect(u);render()})}
// חזרה לאפליקציה אחרי זמן ברקע: להציג שוב מה שמחכה
let hid=0;document.addEventListener('visibilitychange',()=>{if(document.hidden)hid=Date.now();else if(hid&&Date.now()-hid>6e4){popped.clear();agPop()}if(!document.hidden)agAgain()});
if('serviceWorker'in navigator&&location.protocol==='https:'){const sw=navigator.serviceWorker,had=!!sw.controller;let old=false;const fresh=()=>{if(old&&!$('dlg').open)location.reload()};sw.register('sw.js').then(g=>document.addEventListener('visibilitychange',()=>{if(!document.hidden)g.update().catch(()=>{})})).catch(console.error);
  // גרסה חדשה: לטעון מחדש, אבל לא באמצע טופס
  if(had)sw.addEventListener('controllerchange',()=>{old=true;fresh()});$('dlg').addEventListener('close',()=>setTimeout(fresh,300))}
}
