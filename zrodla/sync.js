/* ---------- kopia na Dysku Google (własny skrypt użytkownika) ---------- */
const SK='czas-pracy-dysk';let sy={};try{sy=JSON.parse(localStorage.getItem(SK))||{}}catch(e){}
const saveSy=()=>{try{localStorage.setItem(SK,JSON.stringify(sy))}catch(e){}};
const nDays=o=>Object.keys(o.days).length;
let syT,syBusy=false,skrypt='';
const touch=()=>{if(!sy.url)return;sy.dirty=(sy.dirty||0)+1;saveSy();clearTimeout(syT);syT=setTimeout(()=>push(),2500)};
async function call(op,o={},c=sy){
  const ac=new AbortController(),t=setTimeout(()=>ac.abort(),240000);
  try{const r=await fetch(c.url,{method:'POST',body:JSON.stringify({k:c.key,op,...o}),redirect:'follow',credentials:'omit',signal:ac.signal});return JSON.parse(await r.text())}
  catch(e){return{ok:false,err:navigator.onLine===false?'offline':'siec'}}finally{clearTimeout(t)}}
const errTxt=r=>({offline:'Brak internetu. Zapis nastąpi po odzyskaniu połączenia.',siec:'Nie udało się połączyć ze skryptem. Sprawdź internet, adres i to, czy przy wdrożeniu wybrano dostęp „Każdy”.',klucz:'Kod połączenia ma zły klucz. Skopiuj cały kod jeszcze raz.',brak:'Na Dysku nie ma jeszcze kopii.',wersja:'W projekcie Google jest skrypt innej aplikacji (Stan narzędzi). Wklej z powrotem skrypt Czas pracy. Dane są bezpieczne w telefonie.'})[r.err]||'Skrypt zgłosił błąd: '+(r.opis||r.err);
function took(r){['folder','folderNazwa','arkusz','arkuszNazwa'].forEach(k=>{if(r[k])sy[k]=r[k]});if(r.rev)sy.rev=r.rev;sy.wer=r.wer||1;sy.err=r.arkuszErr?'Kopia jest zapisana, ale arkusz nie: '+r.arkuszErr:''}
const redraw=()=>{if((tab==='i'||tab==='m')&&!$('#dlg').open&&!/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement||{}).tagName||'')){const s=scrollY;render();scrollTo(0,s)}};
function tables(){
  const out=[],Y=[...new Set(Object.keys(db.days).map(d=>d.slice(0,4)))].sort(),h=x=>C.r2(x/60),td=now().d.slice(0,7);
  Y.forEach(Y1=>{const yy=+Y1,p=C.pay(yy,12,db.days,db.st,db.inny[yy]),w=[];
    p.rok.forEach(q=>{const k=Y1+'-'+C.p2(q.m);if(!Object.keys(db.days).some(d=>d.startsWith(k))&&!(k<=td&&q.uop>0))return;const t=q.t,pd=db.paid[k]||{};
      w.push([MN[q.m-1],t.nom,h(t.worked),h(t.wd),h(t.sat),h(t.sun),h(t.ot),(t.abs.U||0)+(t.abs.UZ||0),q.uop,q.otNet,q.razem,q.dop,pd.u==null?'':pd.u,pd.z==null?'':pd.z])});
    if(w.length)w.push(['Razem',...w[0].slice(1).map((_,i)=>C.r2(w.reduce((a,r)=>a+(+r[i+1]||0),0)))]);
    out.push({nazwa:'Rok '+Y1,kol:[['Miesiąc','t'],['Wymiar (h)','h'],['Przepracowane (h)','h'],['Nadgodziny w dni robocze (h)','h'],['Nadgodziny w soboty (h)','h'],['Nadgodziny w niedziele i święta (h)','h'],['Nadgodziny razem (h)','h'],['Urlop (dni)','n'],['Umowa o pracę netto','z'],['Nadgodziny netto','z'],['Razem netto','z'],['Drugi próg: dodatkowy podatek','z'],['Otrzymano z umowy o pracę','z'],['Otrzymano ze zlecenia','z']],w});
    const H=C.holidays(yy);
    out.push({nazwa:'Dni '+Y1,kol:[['Data','d'],['Dzień','t'],['Rozpoczęcie','t'],['Zakończenie','t'],['Czas pracy (h)','h'],['Nadgodziny (h)','h'],['Rodzaj dnia','t'],['Notatka','t']],
      w:Object.keys(db.days).filter(d=>d.startsWith(Y1)).sort().map(d=>{const e=db.days[d],r=C.day(d,e,db.st),i=e.h?[]:e.in||[];return[d,DL[C.dow(d)],i.map(q=>q[0]).join(', '),i.map(q=>q[1]).join(', '),h(r.worked),h(r.wd+r.sat+r.sun),r.abs?C.ABS[r.abs]:H[d]||({work:'Dzień roboczy',sat:'Sobota',sun:'Niedziela'})[r.kind],e.note||'']})})});
  return out}
const MK=['#2f5d8a','#4a6fa5','#35806f','#4f8a3a','#6f8f22','#b0861a','#c9771a','#c45a1c','#a84a2a','#87503c','#6b5570','#a93440'];
const mix=(c,k)=>'#'+[1,3,5].map(i=>C.p2(Math.round(parseInt(c.slice(i,i+2),16)*k+255*(1-k)).toString(16))).join('');
/* zakładki arkusza: rok i każdy miesiąc osobno */
function sheets(){
  const out=[],GH='[h]:mm',GZ='#,##0.00 "zł"',D='dd.MM.yyyy',Y=[...new Set(Object.keys(db.days).map(d=>d.slice(0,4)))].sort().reverse(),st0={...db.st,zaokr:0};
  Y.forEach(Y1=>{const yy=+Y1,H=C.holidays(yy),p=C.pay(yy,12,db.days,db.st,db.inny[yy]),mies=[],R=p.rok.filter(q=>Object.keys(db.days).some(d=>d.startsWith(Y1+'-'+C.p2(q.m))));
    R.forEach(q=>{const kol=MK[q.m-1],k=Y1+'-'+C.p2(q.m),pd=db.paid[k]||{},w=[],s=[],N=8,ma=q.net0>0,z=v=>ma?v:'';
      const T={ty:{b:kol,c:'#ffffff',g:1,r:16},ps:{b:kol,c:'#ffffff',r:10},nl:{b:mix(kol,.2),c:mix(kol,1),g:1},np:{b:mix(kol,.2),c:kol,g:1,h:'right'},p:{},
        sk:{b:mix(kol,.2),c:kol,g:1},st:{b:'#ffffff'},sh:{f:GH,h:'right'},sx:{f:'"× "0.0#',h:'right',c:'#5f6368'},sz:{f:GZ,h:'right'},rt:{b:mix(kol,.12),g:1},rh:{b:mix(kol,.12),g:1,f:GH,h:'right'},rz:{b:mix(kol,.12),g:1,f:GZ,h:'right'},ft:{b:kol,c:'#ffffff',g:1,r:12},fz:{b:kol,c:'#ffffff',g:1,r:12,f:GZ,h:'right'},mu:{c:'#80868b',r:9}};
      const TL={work:'#ffffff',sat:'#f1f3f4',sun:'#e6e9ec',hol:'#fde8e4',U:'#e3f3e6',L4:'#fbe4ef',A:'#ebe5f7'};
      Object.entries(TL).forEach(([a,b])=>{const cz=a==='sat'||a==='sun'?'#5f6368':a==='hol'?'#b3402a':'#202124';T[a+'d']={b,c:cz,f:D};T[a+'t']={b,c:cz};T[a+'g']={b,c:cz,h:'right'};T[a+'h']={b,f:GH,h:'right'};T[a+'n']={b,f:GH,h:'right',c:'#c2500a',g:1};T[a+'z']={b,f:GZ,h:'right',c:'#c2500a',g:1}});
      const add=(v,c)=>{while(v.length<N)v.push('');w.push(v);s.push(typeof c==='string'?Array(N).fill(c):c)};
      add([MN[q.m-1]+' '+yy],'ty');add([ma?`Stawka godzinowa ${zl(q.sn)} netto (${zl(q.net0)} ÷ ${q.t.nom} h)`:'Brak kwoty netto w Ustawieniach'],'ps');
      add(['Data','Dzień','Rozpoczęcie','Zakończenie','Czas pracy','Nadgodziny','Kwota za nadgodziny','Uwagi'],['nl','nl','np','np','np','np','np','nl']);
      const S={wd:[0,0],sat:[0,0],sun:[0,0]};
      for(let i=1;i<=C.dim(yy,q.m);i++){const d=C.iso(yy,q.m,i),e=db.days[d],r=C.day(d,e,st0),iv=e&&!e.h&&e.in||[],ot=r.wd+r.sat+r.sun,g=r.wd?'wd':r.sat?'sat':'sun',x={wd:+db.st.mW,sat:+db.st.mS,sun:+db.st.mN}[g],kw=C.r2(ot/60*q.sn*x);
        if(ot){S[g][0]+=ot;S[g][1]+=kw}
        const c=r.abs&&!r.worked?(r.abs==='U'||r.abs==='UZ'?'U':r.abs==='L4'?'L4':'A'):r.kind;
        w.push([{d},DL[C.dow(d)],iv.map(a=>a[0]).join(', '),iv.map(a=>a[1]).join(', '),r.worked?r.worked/1440:'',ot?ot/1440:'',ot?z(kw):'',[H[d],r.abs?C.ABS[r.abs]:'',r.comp?'Odebrane dniem wolnym':'',r.open?'Brak pary wejście–wyjście':'',e&&e.note].filter(Boolean).join(', ')]);
        s.push([c+'d',c+'t',c+'g',c+'g',c+'h',c+'n',c+'z',c+'t'])}
      const last=w.length;add([],'p');add(['Podsumowanie nadgodzin','','','','Godziny','Mnożnik','Kwota netto',''],['sk','sk','sk','sk','np','np','np','sk']);const h0=w.length;
      const row=(n,mi,x,kw)=>add([n,'','','',mi/1440,x,z(kw)],['st','st','st','st','sh','sx','sz','st']);
      row('Dni robocze',S.wd[0],+db.st.mW,C.r2(S.wd[1]));row('Soboty',S.sat[0],+db.st.mS,C.r2(S.sat[1]));row('Niedziele i święta',S.sun[0],+db.st.mN,C.r2(S.sun[1]));
      const ex=S.wd[0]+S.sat[0]+S.sun[0],df=q.ot-ex,sm=C.r2(S.wd[1]+S.sat[1]+S.sun[1]);
      if(df)add([`Zaokrąglenie sumy: ${hm(ex)} → ${hm(q.ot)}`,'','','','('+(df>0?'+':'−')+Math.abs(df)+' min)','',z(C.r2(q.otNet-sm))],['st','st','st','st','np0','sx','sz','st']);
      T.np0={h:'right'};
      add(['Razem za nadgodziny','','','',q.ot/1440,'',z(q.otNet)],['rt','rt','rt','rt','rh','rt','rz','rt']);
      add([],'p');add(['Wypłata netto'],'sk');const h1=w.length;
      const kr=(n,v)=>add([n,'','','','','',v],['st','st','st','st','st','st','sz','st']);
      kr('Umowa o pracę',z(q.uop));kr('Nadgodziny',z(q.otNet));add(['Razem','','','','','',z(q.razem)],['ft','ft','ft','ft','ft','ft','fz','ft']);
      if(q.dop)kr('Drugi próg podatkowy: do odłożenia na rozliczenie roczne',q.dop);
      if(pd.u!=null)kr('Otrzymano z umowy o pracę',+pd.u);if(pd.z!=null)kr('Otrzymano ze zlecenia',+pd.z);
      add([],'p');const L=w.length+1;add(['Kolory:','sobota','niedziela','święto','urlop','L4','inna nieobecność',''],['mu','satt','sunt','holt','Ut','L4t','At','p']);
      const sc=[[1,1,1,N],[2,1,1,N]];for(let i=h0;i<=w.length-2;i++)if(!w[i-1].slice(1,4).some(Boolean)&&typeof w[i-1][0]==='string'&&w[i-1][0])sc.push([i,1,1,4]);
      mies.push({nazwa:MN[q.m-1]+' '+yy,kolor:kol,szer:[92,112,100,100,96,96,150,250],w,s,style:T,scal:sc,mroz:3,linie:[[4,1,last-3,N],[h0+1,1,3+(df?1:0),N],[h1+1,1,2,N]],zawin:[[4,8,last-3,1]],wys:[[1,38],[2,24],[3,30]]})});
    const g='#14363a',w=[],s=[],N=9,T={ty:{b:g,c:'#ffffff',g:1,r:18},ps:{b:g,c:'#bfe3e6'},nl:{b:'#d9eaeb',c:g,g:1},np:{b:'#d9eaeb',c:g,g:1,h:'right'},rt:{b:g,c:'#ffffff',g:1},rh:{b:g,c:'#ffffff',g:1,f:GH,h:'right'},rn:{b:g,c:'#ffffff',g:1,f:'0',h:'right'},rz:{b:g,c:'#ffffff',g:1,f:GZ,h:'right'}};
    const add=(v,c)=>{while(v.length<N)v.push('');w.push(v);s.push(typeof c==='string'?Array(N).fill(c):c)},sum=f=>R.reduce((a,q)=>a+f(q),0),ur=q=>(q.t.abs.U||0)+(q.t.abs.UZ||0);
    add(['Czas pracy '+yy],'ty');add(['Aktualizacja: '+now().d.split('-').reverse().join('.')],'ps');add(['Miesiąc','Przepracowane','Wymiar','Nadgodziny','Urlop (dni)','Umowa o pracę','Za nadgodziny','Razem netto','Drugi próg (podatek)'],['nl',...Array(8).fill('np')]);
    R.forEach((q,i)=>{const b=i%2?'#f6f9f9':'#ffffff',k='m'+q.m;T[k]={b:mix(MK[q.m-1],.22),c:MK[q.m-1],g:1};['h','n','z','o','r'].forEach(x=>T[x+i%2]={b,h:'right',f:x==='h'||x==='o'?GH:x==='n'?'0':GZ,...(x==='o'?{c:'#c2500a',g:1}:x==='r'?{g:1}:{})});const e=i%2,ma=q.net0>0;
      add([MN[q.m-1],q.t.worked/1440,q.t.nom/24,q.ot/1440,ur(q)||'',ma?q.uop:'',ma?q.otNet:'',ma?q.razem:'',q.dop||''],[k,'h'+e,'h'+e,'o'+e,'n'+e,'z'+e,'z'+e,'r'+e,'z'+e])});
    const f=q=>q.net0>0;add(['Razem',sum(q=>q.t.worked)/1440,sum(q=>q.t.nom)/24,sum(q=>q.ot)/1440,sum(ur),C.r2(sum(q=>f(q)?q.uop:0)),C.r2(sum(q=>q.otNet)),C.r2(sum(q=>f(q)?q.razem:0)),sum(q=>q.dop)],['rt','rh','rh','rh','rn','rz','rz','rz','rz']);
    out.push({nazwa:'Rok '+yy,kolor:g,szer:[120,120,100,110,95,130,130,135,150],w,s,style:T,scal:[[1,1,1,N],[2,1,1,N]],mroz:3,linie:[[4,1,R.length,N]],zawin:[[3,1,1,N]],wys:[[1,42],[2,24],[3,34]],wykres:{zakresy:[[3,1,R.length+1,1],[3,7,R.length+1,1]],tytul:'Kwota za nadgodziny w kolejnych miesiącach (zł netto)',kolory:['#d4570f'],szer:900,wys:300,poz:[R.length+6,1]}},...mies)});
  return out}
/* porównanie treści niezależne od kolejności pól; data ostatniej kopii ręcznej się nie liczy */
const canon=v=>Array.isArray(v)?v.map(canon):v&&typeof v==='object'?Object.keys(v).sort().reduce((o,k)=>{o[k]=canon(v[k]);return o},{}):v;
const odcisk=o=>{const c=clean(o),t=JSON.stringify(canon({days:c.days,st:c.st,paid:c.paid,inny:c.inny}));let a=5381,b=52711;for(let i=0;i<t.length;i++){const x=t.charCodeAt(i);a=(a*33^x)>>>0;b=(b*31+x)>>>0}return t.length+'-'+a+'-'+b};
/* konflikt pozorny: na Dysku jest to samo co w telefonie albo to, co ten telefon sam wysłał */
async function pozorny(){const r=await call('pull');if(!r.ok)return false;let h;try{const o=JSON.parse(r.data);if(!o.days||!o.st)return false;h=odcisk(o)}catch(e){return false}
  if(h!==odcisk(db)&&!(sy.sent||[]).includes(h))return false;took(r);sy.konf=null;sy.dirty=sy.dirty||1;saveSy();return true}
async function push(force,pelny,raz){
  if(!sy.url||syBusy||(sy.konf&&!force))return;if(!nDays(db)&&!force)return;
  syBusy=true;const mark=sy.dirty||0;sy.sent=[odcisk(db),...(sy.sent||[])].filter((x,i,a)=>a.indexOf(x)===i).slice(0,5);saveSy();const r=await call('push',{base:sy.rev||'',force:!!force,n:nDays(db),data:JSON.stringify(db),...(sy.wer>=2?{arkusz:sheets(),pelny:!!pelny}:{tab:tables()})});syBusy=false;if(!sy.url)return;
  if(r.ok){const st1=(sy.wer||1)<2&&r.wer>=2;took(r);if(st1)sy.dirty=(sy.dirty||0)+1;sy.konf=null;sy.last=Date.now();if((sy.dirty||0)===mark)sy.dirty=0;else{clearTimeout(syT);syT=setTimeout(()=>push(),1500)}}
  else if(r.err==='konflikt'&&!raz&&await pozorny())return push(false,pelny,true);
  else if(r.err==='konflikt')sy.konf={kiedy:r.kiedy,n:r.n};else sy.err=errTxt(r);
  saveSy();redraw();return r}
function useCloud(r){let o;try{o=JSON.parse(r.data);if(!o.days||!o.st)throw 0}catch(e){toast('Kopia na Dysku jest uszkodzona. Wybierz starszą.');return false}
  db=clean(o);fr=null;try{localStorage.setItem(KEY,JSON.stringify(db))}catch(e){toast('Nie udało się zapisać danych w telefonie');return false}return true}
async function pull(id){const r=await call('pull',id?{id}:{});if(!r.ok){toast(errTxt(r));return}if(!useCloud(r))return;took(r);sy.konf=null;sy.last=Date.now();sy.dirty=0;saveSy();if(id)touch();render();toast('Przywrócono dni: '+nDays(db))}
async function auto(){
  if(!sy.url||syBusy||navigator.onLine===false)return;
  if(sy.konf){syBusy=true;const ok=await pozorny();syBusy=false;if(!ok)return;redraw();return push(false,true,true)}
  if(sy.dirty)return push();
  const r=await call('info');if(!r.ok){sy.err=errTxt(r);saveSy();redraw();return}
  if(syBusy)return;
  if(r.rev&&r.rev!==sy.rev){if(sy.dirty){sy.konf={kiedy:r.kiedy,n:r.n};saveSy();redraw()}else if(!$('#dlg').open&&(!fr||(fr.length===1&&fr[0].auto)))await pull();return}
  const nw=(sy.wer||1)<2&&r.wer>=2;took(r);saveSy();if(nw||!sy.last||new Date(sy.last).toDateString()!==new Date().toDateString())await push()}
async function connect(code){
  const x=code.trim().match(/^(https:\/\/script\.google\.com\/(?:a\/)?(?:macros\/)(?:[^\/\s|]+\/)?s\/[\w-]+\/exec)\s*\|\s*([\w-]{20,})$/);
  if(!x){toast(/\/dev/.test(code)?'To adres testowy (/dev). Skopiuj ten z końcówką /exec.':'Kod powinien wyglądać tak: https://script.google.com/…/exec|klucz');return}
  const c={url:x[1],key:x[2]},b=$('#po');b.disabled=true;b.textContent='Łączę…';const r=await call('info',{},c);
  if(!r.ok){b.disabled=false;b.textContent='Połącz';toast(errTxt(r));return}
  sy=c;took(r);sy.dirty=0;
  if(r.n>0&&!nDays(db)){saveSy();await pull();render();return}
  if(r.n>0){sy.rev='';sy.konf={kiedy:r.kiedy,n:r.n};saveSy();render();return}
  sy.dirty=1;saveSy();render();await push();render();toast(sy.err?'Połączono, ale wystąpił błąd':'Połączono')}
const when=t=>t?new Date(t).toLocaleString('pl-PL',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'}):'brak';
const link=(u,t)=>/^https:\/\/(drive|docs)\.google\.com\//.test(u||'')?`<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`:esc(t||'');
function konfHtml(){return`<div class="note"><b>Dane na Dysku i w telefonie się różnią.</b><br>Na Dysku: ${sy.konf.n} dni, zapis ${when(sy.konf.kiedy)}. W telefonie: ${nDays(db)} dni.<br>Automatyczny zapis czeka na wybór. Zastąpiona wersja z Dysku zostanie w folderze.<div class="row" style="margin-top:8px"><button class="btn g" id="kd">Weź z Dysku</button><button class="btn g" id="kt">Zostaw z telefonu</button></div></div>`}
function konfBind(){if($('#kd'))$('#kd').onclick=()=>{if(confirm('Dane w telefonie zostaną zastąpione danymi z Dysku. Kontynuować?'))pull()};if($('#kt'))$('#kt').onclick=()=>push(true)}
function syncBanner(){if(!sy.url)return nDays(db)?'<p class="mut">Dane są tylko w tym telefonie. Włącz automatyczną kopię w zakładce Kopia.</p>':'<p class="note">Masz już kopię na Dysku? Wejdź w zakładkę Kopia i wklej kod połączenia, żeby odzyskać dane.</p>';
  if(sy.konf)return konfHtml();if(sy.err||(sy.dirty&&Date.now()-(sy.last||0)>1728e5))return`<p class="note">Kopia na Dysku: ${esc((sy.err||'zmiany nie są jeszcze zapisane').replace(/[^.]$/,'$&.'))} Ostatni zapis: ${when(sy.last)}.</p>`;return''}
function syncCard(){
  if(!sy.url)return`<h2>Automatyczna kopia na Dysku Google</h2><div class="card"><p style="margin-top:0">Po każdej zmianie aplikacja zapisze kopię i uzupełni arkusz na Twoim Dysku. Wyczyszczenie przeglądarki lub utrata telefonu nie usunie danych.</p>
  <label class="f"><span>Kod połączenia</span><textarea id="kp" style="min-height:90px" autocapitalize="off" autocomplete="off" spellcheck="false" placeholder="https://script.google.com/…/exec|klucz"></textarea></label><button class="btn p w" id="po">Połącz</button>
  <details><summary>Pierwsza konfiguracja (raz, najlepiej na komputerze)</summary><ol style="padding-left:20px;margin-top:0"><li>Naciśnij „Skopiuj skrypt”.</li><li>Otwórz <a href="https://script.google.com/home/projects/create" target="_blank" rel="noopener">script.google.com</a> na swoim prywatnym koncie, kliknij w kod, <b>usuń wszystko</b> (Ctrl+A, Delete), wklej skrypt i zapisz. Linia „function myFunction()” nie może zostać.</li><li>Wybierz u góry funkcję <b>start</b> i naciśnij <b>Uruchom</b>. Zezwól na dostęp. Przy ostrzeżeniu o niezweryfikowanej aplikacji wybierz Zaawansowane i przejdź dalej: to Twój własny skrypt.</li><li><b>Wdróż &gt; Nowe wdrożenie &gt; Aplikacja internetowa</b>. Wykonuj jako: <b>Ja</b>. Kto ma dostęp: <b>Każdy</b>. Skopiuj adres z końcówką /exec.</li><li>Na Dysku w folderze „Czas pracy” otwórz plik „POLACZENIE” i wklej adres w komórkę B2.</li><li>Na telefonie otwórz ten plik, skopiuj komórkę B4 i wklej ją wyżej.</li></ol><button class="btn w" id="cp">Skopiuj skrypt</button></details></div>`;
  return`<h2>Automatyczna kopia na Dysku Google</h2>${sy.konf?konfHtml():''}<div class="card"><table><tr><td>Ostatni zapis</td><td>${when(sy.last)}</td></tr><tr><td>Niezapisane zmiany</td><td>${sy.dirty?'tak':'nie'}</td></tr></table>${sy.err?`<p class="note">${esc(sy.err)}</p>${/skrypt innej/.test(sy.err)?'<button class="btn w" id="cp" style="margin-bottom:10px">Skopiuj skrypt Czas pracy</button>':''}`:''}
  <p>Folder: ${link(sy.folder,sy.folderNazwa)}<br>Arkusz: ${link(sy.arkusz,sy.arkuszNazwa)}</p><button class="btn p w" id="sn">Zapisz teraz</button>${(sy.wer||1)<2?`<div class="note"><b>Nowy wygląd arkusza wymaga nowszego skryptu.</b><ol style="padding-left:20px;margin:6px 0"><li>Na komputerze skopiuj skrypt przyciskiem poniżej.</li><li>Otwórz swój projekt na <a href="https://script.google.com/home" target="_blank" rel="noopener">script.google.com</a>, kliknij w kod, usuń wszystko (Ctrl+A, Delete), wklej i zapisz.</li><li><b>Wdróż &gt; Zarządzaj wdrożeniami</b>, ołówek, Wersja: <b>Nowa wersja</b>, <b>Wdróż</b>.</li><li>Tutaj naciśnij „Zapisz teraz”.</li></ol>Kod połączenia i kopie zostają bez zmian.<button class="btn w" id="cp" style="margin-top:8px">Skopiuj skrypt</button></div>`:''}
  <details><summary>Zmień folder lub arkusz</summary><label class="f"><span>Link do folderu na Dysku</span><input id="lf" placeholder="https://drive.google.com/drive/folders/…"></label><label class="f"><span>Link do Arkusza Google</span><input id="la" placeholder="https://docs.google.com/spreadsheets/d/…"><small>Aplikacja nadpisuje w nim tylko swoje zakładki: rok i miesiące.</small></label><button class="btn w" id="lz">Zmień miejsce</button></details>
  <details><summary>Przywróć starszą kopię</summary><div id="ls"><button class="btn w" id="lp">Pokaż kopie</button></div></details>
  <details><summary>Odłącz ten telefon</summary><p>Dane w telefonie i na Dysku zostaną. Ustanie tylko automatyczny zapis.</p><button class="btn d w" id="od">Odłącz</button></details></div>`}
function syncBind(){
  konfBind();const on=(i,f)=>{const e=$(i);if(e)e.onclick=f};
  on('#po',()=>connect($('#kp').value));
  if($('#cp')){if(!skrypt)fetch('skrypt-google.txt').then(r=>r.ok?r.text():'').then(t=>skrypt=t).catch(()=>{});on('#cp',async()=>{try{if(!skrypt)throw 0;await navigator.clipboard.writeText(skrypt);toast('Skrypt skopiowany')}catch(e){open('skrypt-google.txt','_blank')}})}
  on('#sn',async()=>{$('#sn').textContent='Zapisuję…';const i=await call('info');if(i.ok&&i.rev===sy.rev)took(i);const r=await push(false,true);render();toast(r&&r.ok?'Zapisano na Dysku':sy.konf?'Najpierw wybierz, które dane zostają':sy.err||'Brak danych do zapisania')});
  on('#lz',async()=>{const f=$('#lf').value.trim(),a=$('#la').value.trim();if(!f&&!a){toast('Wklej link do folderu lub arkusza');return}$('#lz').textContent='Sprawdzam…';const r=await call('miejsca',{folder:f,arkusz:a});if(!r.ok){$('#lz').textContent='Zmień miejsce';toast(errTxt(r));return}const rv=sy.rev;took(r);sy.rev=rv;sy.dirty=(sy.dirty||0)+1;saveSy();await push();render();toast(sy.err||'Zmieniono miejsce zapisu')});
  on('#lp',async()=>{$('#lp').textContent='Szukam…';const r=await call('lista');if(!r.ok){toast(errTxt(r));render();return}$('#ls').innerHTML=r.kopie.length?r.kopie.map(k=>`<button class="btn w" style="margin-bottom:6px" data-kp="${esc(k.id)}">${esc(k.nazwa.replace(/^kopia-|\.json$/g,'').replace('-przed-zmiana',' (przed zmianą)'))}</button>`).join(''):'<p>Brak kopii.</p>';$$('[data-kp]').forEach(b=>b.onclick=()=>{if(confirm('Zastąpić obecne dane kopią '+b.textContent+'?'))pull(b.dataset.kp)})});
  on('#od',()=>{if(confirm('Odłączyć ten telefon od kopii na Dysku?')){sy={};saveSy();render()}})}
/* kilka otwartych kart: każda pracuje na aktualnym zapisie z telefonu */
function odswiez(){let z=false;try{const a=JSON.parse(localStorage.getItem(KEY));if(a&&a.days&&JSON.stringify(a)!==JSON.stringify(db)){db=clean(a);z=true}const b=JSON.parse(localStorage.getItem(SK));if(b)sy=b}catch(e){}return z}
addEventListener('storage',e=>{if((e.key===KEY||e.key===SK)&&odswiez())redraw()});
addEventListener('online',()=>auto());document.addEventListener('visibilitychange',()=>{if(document.hidden){if(sy.dirty){clearTimeout(syT);push()}}else{if(odswiez())redraw();auto()}});
