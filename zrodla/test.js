const C=require('./core.js'),A=require('assert');let n=0;const eq=(a,b,m)=>{A.deepStrictEqual(a,b,m);n++};
const S={...C.DEF,zaokr:0,pensje:[{od:'2026-01',netto:6000}]},Z={soc:0,inc:0},g=(x,y)=>C.uop({soc:x,chor:0,zas:0},S,y,Z).netto;
eq(g(4950,2027),3703.93);eq(g(4806,2026),3605.85);
// roczny wymiar 2026 / 2027
const yr=y=>{let s=0;const a=[];for(let m=1;m<=12;m++){a.push(C.nominal(y,m));s+=C.nominal(y,m)}return[s,a.join()]};console.log(yr(2026),yr(2027));
const H=C.holidays(2026);A(H['2026-04-05']&&H['2026-06-04']&&H['2026-05-24']&&H['2026-12-24']);A(C.holidays(2027)['2027-03-28']);A(!C.holidays(2024)['2024-12-24']);
for(const x of[3700,6000,8000,12345.67]){const b=C.grossUop(x,S,2026);const v=C.uop({soc:b,chor:0,zas:0},S,2026,Z).netto;A(Math.abs(v-x)<1,x+' '+v);const z=C.grossZl(x,'zdr');A(Math.abs(C.zlec(z,'zdr').netto-x)<1)}
// dni
let d=C.day('2026-12-01',{in:[['06:00','16:30']]},S);eq([d.worked,d.wd,d.s50,d.s100],[630,150,150,0]);
d=C.day('2026-12-01',{in:[['14:00','00:00']]},S);eq([d.worked,d.wd,d.s50,d.s100],[600,120,0,120]);
d=C.day('2026-12-05',{in:[['06:00','16:00']]},S);eq([d.sat,d.s100,d.s50],[600,480,120]);
d=C.day('2026-12-05',{in:[['06:00','14:00']],off:true},S);eq([d.sat,d.comp],[0,480]);
d=C.day('2026-12-06',{in:[['06:00','16:00']]},S);eq([d.sun,d.s100,d.s50],[600,600,0]);
d=C.day('2026-12-01',{in:[['05:48','14:09']]},S);eq([d.worked,d.wd],[501,21]);
d=C.day('2026-12-01',{in:[['06:00','']]},S);eq([d.open,d.worked],[true,0]);
// płaca: 10 h nadgodzin w dni robocze, grudzień 2026
const D={};for(let i=1;i<=5;i++)D['2026-11-0'+(i+1)]={in:[['06:00','16:00']]};
let p=C.pay(2026,11,D,S);console.log(p.t.nom,p.g,p.base,p.sn,p.otNet,p.zl,p.razem,p.otG,p.law.netto);
eq(p.otNet,C.r2(6000/p.t.nom*10*1.5));eq(p.otG,C.r2(p.g/p.t.nom*15));
// L4 cały tydzień
p=C.pay(2026,3,Object.fromEntries([2,3,4,5,6,7,8].map(i=>['2026-03-0'+i,{abs:'L4'}])),S);console.log('L4',p.base,p.own);eq(p.own,7);
for(const net of[6000,10000,12000,20000])for(let mm=1;mm<=12;mm++){const q=C.pay(2026,mm,{},{...S,pensje:[{od:'2026-01',netto:net}]});A(Math.abs(q.base.netto-net)<1,net+' '+mm+' '+q.base.netto)}
{const V={...S,pensje:[{od:'2026-01',netto:10000}]},q=C.pay(2026,12,{},V),tot=q.rok.reduce((a,b)=>a+b.inc,0);eq(q.dopRok,Math.round((tot-120000)*.2));A(q.rok[11].dop>0&&q.rok[0].dop===0);A(q.base.pit===C.pay(2026,1,{},V).base.pit)}
eq(C.pay(2026,12,{},S).dopRok,0);eq(C.pay(2026,1,{},S,130000).dop,C.pay(2026,1,{},S,130000).rok[0].inc*.2>0?Math.round(C.pay(2026,1,{},S).rok[0].inc*.2):0);
{const M={...S,zaokr:'m30'},mm=(o)=>C.month(2026,12,o,M);let t=mm({'2026-12-01':{in:[['06:00','15:10']]},'2026-12-02':{in:[['06:00','15:10']]}});eq([t.ot,t.otDok,t.wd,t.s50,t.worked],[150,140,150,150,1100]);
t=mm({'2026-12-05':{in:[['06:00','07:14']]}});eq([t.ot,t.sat,t.s100],[60,60,60]);t=mm({'2026-12-01':{in:[['06:00','14:14']]}});eq([t.ot,t.wd,t.s50],[0,0,0]);t=mm({'2026-12-01':{in:[['06:00','14:15']]}});eq(t.ot,30);
t=mm({'2026-12-01':{in:[['06:00','14:04']]},'2026-12-05':{in:[['06:00','08:06']]}});eq([t.ot,t.wd,t.sat],[120,4,116]);}
{const q=C.pay(2026,11,D,{...S,dodatek:15}),w=C.pay(2026,11,D,S);eq(C.r2(q.razem-w.razem),15);eq(q.otNet,w.otNet);eq(q.base,w.base)}
console.log('OK',n);
