window.dp=(()=>{
const num=(x,d=0)=>Number(x).toLocaleString('vi-VN',{minimumFractionDigits:d,maximumFractionDigits:d}),pct=x=>x==null?'—':num(x*100,1)+'%',ratio=(a,b)=>b?a/b:null;
const bill=x=>Math.abs(x)>=1e9?num(x/1e9,2)+' tỷ':Math.abs(x)>=1e6?num(x/1e6,1)+' tr':num(x)+' đ';
const two=x=>String(x).padStart(2,'0'), year=m=>Math.floor(m/12),month=m=>m%12+1, ym=m=>two(month(m))+'/'+year(m),last=m=>new Date(year(m),month(m),0).getDate();
const parks=['Bà Nà Hills','Fansipan Legend','Hạ Long','Hòn Thơm','Núi Bà Đen','Sầm Sơn','Cát Bà','Vũng Tàu','Đà Nẵng Downtown'];
const agents=["KKday","Klook","Vietravel","Saigontourist","Altour DMC","An Bình Travel","ezCloud","Funny Life","Trip.com","Hanatour","ĐT&PT Đô thị Vũng Tàu","CMC Corp","Traveloka","Hanoitourist","Web & App Sun World","Quầy công viên"];
const channels=['B2B online','B2B offline','API','OTA','B2C Web/App','Tại quầy'];
const color=['#2867e4','#18aaa2','#8464dd','#f3b243','#ea7781','#708aa5'];
const byAgent=[2,0,2,1,1,1,2,1,0,1,1,1,0,1,4,5];
const prices=[880,741,420,694,460,350,260,389,335];
const names=[['Vé cáp treo','Combo cáp treo và buffet'],['Vé cáp treo Fansipan','Combo tàu và cáp treo'],['Vé Dragon Park','Combo công viên và cáp treo'],['Vé cáp treo Hòn Thơm','Combo cáp treo và công viên nước'],['Vé cáp treo Vân Sơn','Combo cáp treo Núi Bà Đen'],['Vé công viên nước','Combo công viên và buffet'],['Vé cáp treo Cát Hải','Vé cáp treo khứ hồi'],['Vé công viên nước','Combo ngày gia đình'],['Vé vui chơi trong ngày','Vé xem biểu diễn buổi tối']];
const products=names.flatMap((x,p)=>[x[0]+' – người lớn',x[0]+' – trẻ em',x[1]]);
const all=a=>a.map((v,i)=>i);
const roles=[{name:'Lãnh đạo SHE',short:'LĐ',title:'Lãnh đạo SHE',p:all(parks),a:[0,1,2,3,4,5,6,7,8,9,10,12,14,15]},
{name:'Quản lý miền Bắc',short:'MB',title:'Quản lý miền Bắc',p:[1,2,5,6],a:[0,1,2,3,4,5,6,7,8,9,10,12,14,15]},
{name:'Nhân viên kinh doanh',short:'KD',title:'Nhân viên kinh doanh',p:[0,1,2,3],a:[0,4,5]}];
const end=2026*12+11, first=2024*12, refDay=14;
const ids=['p','a','c'],lists={p:parks,a:agents,c:channels},labels={p:'Công viên',a:'Đối tác',c:'Kênh bán'};
let state={view:'unit',role:0,time:'year',s:end-11,e:end,p:[],a:[],c:[],metric:'rev',mix:'rev',bad:false};
function allowed(k){
 const r=roles[state.role],profiles=JSON.parse(localStorage.getItem('after-sale-sunCRM-sales-v2')||'null')?.partners||[];
 const a=r.a.filter(i=>(state.view==='unit'||i!==15)&&(i>=14||!profiles.some(p=>p.id===i&&['Nháp','Lưu trữ','Chờ duyệt','Cần bổ sung'].includes(p.status))));
 return k==='p'?r.p:k==='a'?a:all(channels).filter(c=>a.some(i=>byAgent[i]===c));
}
function picked(k){let a=allowed(k);return state[k].length?a.filter(i=>state[k].includes(i)):a}
// The source fixture is a monthly cube. Allocate it once into daily facts.
// Cumulative integer splits keep every additive field equal to its monthly total.
const daily=()=>state.time==='day';
const dayKey=(m,d)=>year(m)+'-'+two(month(m))+'-'+two(d);
const dateMonth=s=>Number(s.slice(0,4))*12+Number(s.slice(5,7))-1;
const displayDay=s=>s.split('-').reverse().join('/');
const lastDate=dayKey(end,refDay),firstDate=dayKey(first,1);
function offsetDay(iso,days){
 const t=new Date(iso+'T00:00:00Z');t.setUTCDate(t.getUTCDate()+days);return t.toISOString().slice(0,10)
}
function priorDate(s){
 const m=dateMonth(s)-12;
 return dayKey(m,Math.min(last(m),Number(s.slice(-2))));
}
function bounds(){
 return daily()?[state.from,state.to]:[dayKey(state.s,1),dayKey(state.e,state.e===end?refDay:last(state.e))];
}
const daysInData=m=>m===end?refDay:last(m);
function dailyParts(q,m,seed){
 if(!q.sold)return [];
 const rows=[],start=q.first%100,finish=q.last%100;
 let w=0,weights=[];
 for(let day=start;day<=finish;day++){
  const weekday=new Date(Date.UTC(year(m),month(m)-1,day)).getUTCDay();
  w+=(weekday===0||weekday===6?1.36:1)*(.71+.54*random(m*123+day*47)+.35*random(seed+day*61));
  weights[day]=w;
 }
 let sold=0,used=0,drop=0,guests=0,rev=0,matched=0;
 for(let day=start;day<=finish;day++){
  const n=Math.round(q.sold*weights[day]/w);if(n===sold)continue;
  const frac=n/q.sold,u=Math.round(q.used*frac),d=q.sold===q.used?0:Math.round(q.drop*(n-u)/(q.sold-q.used));
  const g=q.used?Math.round(q.guests*u/q.used):0,amount=q.base*frac+Math.round((q.rev-q.base)/74000*frac)*74000;
  const r=blank();r.first=r.last=m*100+day;
  r.sold=n-sold;r.guests=g-guests;r.used=u-used;r.drop=d-drop;r.agentSold=q.agentSold?r.sold:0;
  r.base=q.base/q.sold*r.sold;r.rev=Math.round(amount)-rev;r.swh=q.swh?r.rev:0;
  const booked=Math.round(q.matched*frac/100)*100;
  r.matched=booked-matched;r.unit=q.swh?r.matched:r.rev;
  rows[day]=r;
  sold=n;used=u;drop=d;guests=g;rev=Math.round(amount);matched=booked;
 }
 return rows
}
function facts(x,m){
 if(x.days)return x.days;
 const parts=dailyParts(x.v,m,m*2341+x.sku*311+x.a*19);
 // Keep full-range exports bounded in memory.
 if(state.e-state.s<4)x.days=parts;
 return parts;
}
function dailyReport(){
 const p=picked('p'),c=picked('c'),a=picked('a').filter(i=>c.includes(byAgent[i]));
 const group={p:p.map(pair),a:a.map(pair),c:c.map(pair),sku:p.flatMap(i=>[0,1,2].map(j=>pair(i*3+j)))};
 const refs=Object.fromEntries(Object.entries(group).map(([k,arr])=>[k,new Map(arr.map(q=>[q.id,q]))]));
 const single=state.from===state.to,lo=single?dayKey(state.s,1):state.from,hi=single?dayKey(state.e,daysInData(state.e)):state.to;
 const trend=[],slots=new Map(),priors=new Map(),seen=new Set();
 for(let iso=lo;iso<=hi;iso=offsetDay(iso,1)){
  const slot=pair(iso);slot.selected=iso>=state.from&&iso<=state.to;
  trend.push(slot);slots.set(iso,slot);
  const old=priorDate(iso);
  // A 29 Feb lookup falls back to 28 Feb. Never count that day twice.
  if(!seen.has(old)||single&&slot.selected){priors.set(old,slot);seen.add(old)}
  else slot.noPrior=true;
  if(iso.endsWith('-02-28')&&iso<hi&&last(dateMonth(old))===29&&last(dateMonth(iso))===28)priors.set(offsetDay(old,1),slot);
 }
 for(let m=state.s;m<=state.e;m++){
  for(const key of ['v','prev']){
   const mm=key==='v'?m:m-12,lookup=key==='v'?slots:priors;
   const days=Array.from({length:daysInData(mm)+1},(_,d)=>lookup.get(dayKey(mm,d)));
   for(const row of source(mm)){
    if(!refs.p.has(row.p)||!refs.a.has(row.a)||!row.v.sold)continue;
    const slices=facts(row,mm),targets=[refs.p.get(row.p)[key],refs.a.get(row.a)[key],refs.c.get(row.c)[key],refs.sku.get(row.sku)[key]];
    for(let i=1;i<slices.length;i++){
     const t=days[i],entry=slices[i];if(!t||!entry)continue;
     add(t[key],entry);
     if(t.selected)for(const target of targets)add(target,entry)
    }
   }
  }
 }
 return applyTargets(summarize(group,trend))
}
function periodName(){
 let {s,e,time}=state;
 if(daily())return state.from===state.to?'Ngày '+displayDay(state.from):rangeStr();
 return time==='year'?'Năm '+year(e):time==='month'?'Tháng '+ym(e):time==='quarter'?'Quý '+Math.ceil(month(e)/3)+'/'+year(e):ym(s)+' – '+ym(e)
}
function rangeStr(prev=false){
 if(daily()){const [a,b]=prev?bounds().map(priorDate):bounds();return displayDay(a)+(a===b?'':' – '+displayDay(b))}
 const {s,e}=state,d=prev?12:0;
 return '01/'+ym(s-d)+' – '+two(e===end?refDay:last(e-d))+'/'+ym(e-d)
}
function random(n){let t=Math.imul(n^0x37a194ef,0x45d9f3b);t=Math.imul(t^(t>>>16),0x45d9f3b);return ((t^(t>>>16))>>>0)/4294967296}
const fs=['rev','sold','guests','used','drop','swh','unit','matched','base','agentSold','krev','ksold','kguests'];
const blank=()=>({rev:0,sold:0,guests:0,used:0,drop:0,swh:0,unit:0,matched:0,base:0,agentSold:0,krev:0,ksold:0,kguests:0,first:Infinity,last:0});
function add(x,y){for(const f of fs)x[f]+=y[f];x.first=Math.min(x.first,y.first);x.last=Math.max(x.last,y.last)}
// The fixture models a Data Platform response at month, park, seller and SKU level.
const linkedParks=[[1,0,3],[1,0,3,4],[0,3,4],[0,3,4],[1,0],[1,2],[1],[0],[0,1,3],[0,1],[7],[],[3,4,0],[1]];
function sample(m,p,a,j,cut=false){
 if(a<14&&!linkedParks[a].includes(p))return blank();
 const k=month(m)-1, yr=year(m),seed=(p+15)*7717+401*a+29*j+23*m;
 const days=cut?refDay:last(m);
 const season=[.86,1.1,1.02,1.17,1.24,1.54,1.74,1.48,.93,.89,1.1,1.27][k];
 const load=[1,0.9,.87,.81,.78,.65,.51,.49,.45][p];
 const weight=[1,.92,.81,.77,.69,.56,.51,.48,.42,.32,.27,.19,.21,.13,1.45,1.21][a];
 const rate=[1.17,.94,1.12,1.09,.89,.88,1.15,1.13,.93][p]*[1.17,1.11,.84,.92,1.13,1.22,.98,.95,.87,1.06,.88,.83,.91,.94,1.12,1.06][a];
 const q=blank(), trend=[.83,.9,1,1.10][yr-2023];
 const forecast=4100*season*load*weight*trend*[.55,.21,.24][j]*(.75+.45*random(p*21+a*31+j*3));
 const rel=rate*(.89+.26*random(m*7+21*p))*(.79+.42*random(seed));
 const active=a!==12||yr<2026||k<9;
 const price=Math.round(prices[p]*[1,.63,1.35][j]*(.95+.11*random(p+71*a+yr))*10)*100;
 q.ksold=Math.round(forecast); q.kguests=Math.round(forecast*.93); q.krev=q.ksold*price;
 if(!active)return q;
 q.sold=Math.round(forecast*rel*days/last(m));q.drop=Math.round(q.sold*(.009+.064*random(seed+110)+(a===2||a===3?.098:0)+(p===4?.06:0)));
 const pending=Math.round(q.sold*(cut?.14:.013)*random(seed+87));
 q.used=q.sold-q.drop-pending;
 q.guests=Math.round(q.used*(.97+.08*random(seed+191)));
 q.agentSold=a<14?q.sold:0;
 q.base=q.sold*price;
 q.rev=q.base+Math.round(q.sold*random(seed+112)*.09)*74000;
 q.swh=a===15?0:q.rev;
 q.matched=a===15?0:Math.round(q.rev*(.935+random(seed+35)*.055)/100)*100;
 q.unit=a===15?q.rev:q.matched;
 q.first=m*100+1+Math.floor(random(seed+111)*4);q.last=m*100+days-Math.floor(random(seed+789)*3);
 return q
}
const baseline=[{"kpim":{"lk":[7913,10043,5478,4565,3957,5174,6391,6391,5783,4870,4261,5174],"dt":[6782608696,8608695652,4695652174,3913043478,3391304348,4434782609,5478260870,5478260870,4956521739,4173913043,3652173913,4434782609]},"m26":{"lk":[7514,9462,5009,4174,3618,4731,5844,5844,2004],"dt":[6484988453,8166281755,4323325635,3602771363,3122401848,4083140878,5043879908,5043879908,1729330254]},"m25":{"lk":[5878,7461,4070,3391,2939,3843,4748,4748,4296,3617,3165,3843],"dt":[4985217391,6327391304,3451304348,2876086957,2492608696,3259565217,4026521739,4026521739,3643043478,3067826087,2684347826,3259565217]},"kpi":{"lk":70000,"dt":60000000000}},{"kpim":{"lk":[10739,13630,7435,6196,5370,7022,8674,8674,7848,6609,5783,7022],"dt":[9608695652,12195652174,6652173913,5543478261,4804347826,6282608696,7760869565,7760869565,7021739130,5913043478,5173913043,6282608696]},"m26":{"lk":[9572,12053,6381,5318,4609,6027,7445,7445,2552],"dt":[8230946882,10364896074,5487297921,4572748268,3963048499,5182448037,6401847575,6401847575,2194919169]},"m25":{"lk":[8196,10402,5674,4728,4098,5359,6620,6620,5989,5043,4413,5359],"dt":[6737391304,8551304348,4664347826,3886956522,3368695652,4405217391,5441739130,5441739130,4923478261,4146086957,3627826087,4405217391]},"kpi":{"lk":95000,"dt":85000000000}},{"kpim":{"lk":[5426,6887,3757,3130,2713,3548,4383,4383,3965,3339,2922,3548],"dt":[4973913043,6313043478,3443478261,2869565217,2486956522,3252173913,4017391304,4017391304,3634782609,3060869565,2678260870,3252173913]},"m26":{"lk":[4256,5359,2837,2364,2049,2680,3310,3310,1135],"dt":[3756928406,4730946882,2504618938,2087182448,1808891455,2365473441,2922055427,2922055427,1001847575]},"m25":{"lk":[3832,4864,2653,2211,1916,2506,3095,3095,2800,2358,2063,2506],"dt":[3278260870,4160869565,2269565217,1891304348,1639130435,2143478261,2647826087,2647826087,2395652174,2017391304,1765217391,2143478261]},"kpi":{"lk":48000,"dt":44000000000}},{"kpim":{"lk":[3843,4878,2661,2217,1922,2513,3104,3104,2809,2365,2070,2513],"dt":[3391304348,4304347826,2347826087,1956521739,1695652174,2217391304,2739130435,2739130435,2478260870,2086956522,1826086957,2217391304]},"m26":{"lk":[2946,3710,1964,1637,1419,1855,2292,2292,786],"dt":[2447459584,3081986143,1631639723,1359699769,1178406467,1540993072,1903579677,1903579677,652655889]},"m25":{"lk":[3177,4032,2199,1833,1588,2077,2566,2566,2321,1955,1710,2077],"dt":[2656521739,3371739130,1839130435,1532608696,1328260870,1736956522,2145652174,2145652174,1941304348,1634782609,1430434783,1736956522]},"kpi":{"lk":34000,"dt":30000000000}},{"kpim":{"lk":[1357,1722,939,783,678,887,1096,1096,991,835,730,887],"dt":[1243478261,1578260870,860869565,717391304,621739130,813043478,1004347826,1004347826,908695652,765217391,669565217,813043478]},"m26":{"lk":[1528,1924,1018,849,736,962,1188,1188,407],"dt":[1387413395,1747113164,924942263,770785219,668013857,873556582,1079099307,1079099307,369976905]},"m25":{"lk":[916,1162,634,528,458,599,740,740,669,563,493,599],"dt":[802608696,1018695652,555652174,463043478,401304348,524782609,648260870,648260870,586521739,493913043,432173913,524782609]},"kpi":{"lk":12000,"dt":11000000000}},{"kpim":{"lk":[2035,2583,1409,1174,1017,1330,1643,1643,1487,1252,1096,1330],"dt":[1582608696,2008695652,1095652174,913043478,791304348,1034782609,1278260870,1278260870,1156521739,973913043,852173913,1034782609]},"m26":{"lk":[2276,2866,1517,1264,1096,1433,1770,1770,607],"dt":[1745958430,2198614319,1163972286,969976905,840646651,1099307159,1357967667,1357967667,465588915]},"m25":{"lk":[1899,2410,1315,1096,950,1242,1534,1534,1388,1169,1023,1242],"dt":[1435652174,1822173913,993913043,828260870,717826087,938695652,1159565217,1159565217,1049130435,883478261,773043478,938695652]},"kpi":{"lk":18000,"dt":14000000000}},{"kpim":{"lk":[1130,1435,783,652,565,739,913,913,826,696,609,739],"dt":[904347826,1147826087,626086957,521739130,452173913,591304348,730434783,730434783,660869565,556521739,486956522,591304348]},"m26":{"lk":[982,1237,655,546,473,618,764,764,262],"dt":[795034642,1001154734,530023095,441685912,382794457,500577367,618360277,618360277,212009238]},"m25":{"lk":[610,775,423,352,305,399,493,493,446,376,329,399],"dt":[474782609,602608696,328695652,273913043,237391304,310434783,383478261,383478261,346956522,292173913,255652174,310434783]},"kpi":{"lk":10000,"dt":8000000000}},{"kpim":{"lk":[678,861,470,391,339,443,548,548,496,417,365,443],"dt":[508695652,645652174,352173913,293478261,254347826,332608696,410869565,410869565,371739130,313043478,273913043,332608696]},"m26":{"lk":[608,766,405,338,293,383,473,473,162],"dt":[436489607,549653580,290993072,242494226,210161663,274826790,339491917,339491917,116397229]},"m25":{"lk":[543,689,376,313,271,355,438,438,397,334,292,355],"dt":[384347826,487826087,266086957,221739130,192173913,251304348,310434783,310434783,280869565,236521739,206956522,251304348]},"kpi":{"lk":6000,"dt":4500000000}},{"kpim":{"lk":[5087,6457,3522,2935,2543,3326,4109,4109,3717,3130,2739,3326],"dt":[4521739130,5739130435,3130434783,2608695652,2260869565,2956521739,3652173913,3652173913,3304347826,2782608696,2434782609,2956521739]},"m26":{"lk":[5253,6615,3502,2919,2529,3308,4086,4086,1401],"dt":[4583140878,5771362587,3055427252,2546189376,2206697460,2885681293,3564665127,3564665127,1222170901]},"m25":{"lk":[3414,4333,2363,1970,1707,2232,2757,2757,2495,2101,1838,2232],"dt":[2916521739,3701739130,2019130435,1682608696,1458260870,1906956522,2355652174,2355652174,2131304348,1794782609,1570434783,1906956522]},"kpi":{"lk":45000,"dt":40000000000}},{"kpim":{"lk":[3843,4878,2661,2217,1922,2513,3104,3104,2809,2365,2070,2513],"dt":[3617391304,4591304348,2504347826,2086956522,1808695652,2365217391,2921739130,2921739130,2643478261,2226086957,1947826087,2365217391]},"m26":{"lk":[3305,4162,2203,1836,1591,2081,2570,2570,881],"dt":[3086605081,3886836028,2057736721,1714780600,1486143187,1943418014,2400692841,2400692841,823094688]},"m25":{"lk":[3685,4677,2551,2126,1843,2410,2977,2977,2693,2268,1984,2410],"dt":[3357391304,4261304348,2324347826,1936956522,1678695652,2195217391,2711739130,2711739130,2453478261,2066086957,1807826087,2195217391]},"kpi":{"lk":34000,"dt":32000000000}},{"kpim":{"lk":[170,215,117,98,85,111,137,137,124,104,91,111],"dt":[395652174,502173913,273913043,228260870,197826087,258695652,319565217,319565217,289130435,243478261,213043478,258695652]},"m26":{"lk":[193,243,129,107,93,122,150,150,52],"dt":[452078522,569284065,301385681,251154734,217667436,284642032,351616628,351616628,120554273]},"m25":{"lk":[124,158,86,72,62,81,100,100,91,77,67,81],"dt":[282608696,358695652,195652174,163043478,141304348,184782609,228260870,228260870,206521739,173913043,152173913,184782609]},"kpi":{"lk":1500,"dt":3500000000}},{"kpim":{"lk":[68,86,47,39,34,44,55,55,50,42,37,44],"dt":[180869565,229565217,125217391,104347826,90434783,118260870,146086957,146086957,132173913,111304348,97391304,118260870]},"m26":{"lk":[59,75,39,33,29,37,46,46,16],"dt":[171478060,215935335,114318707,95265589,82563510,107967667,133371824,133371824,45727483]},"m25":{"lk":[0,0,0,0,0,0,0,0,0,0,0,0],"dt":[0,0,0,0,0,0,0,0,0,0,0,0]},"kpi":{"lk":600,"dt":1600000000}},{"kpim":{"lk":[2261,2870,1565,1304,1130,1478,1826,1826,1652,1391,1217,1478],"dt":[1921739130,2439130435,1330434783,1108695652,960869565,1256521739,1552173913,1552173913,1404347826,1182608696,1034782609,1256521739]},"m26":{"lk":[1309,1649,873,727,630,824,1018,1018,349],"dt":[1122401848,1413394919,748267898,623556582,540415704,706697460,872979215,872979215,299307159]},"m25":{"lk":[2238,2841,1550,1291,1119,1463,1808,1808,1636,1377,1205,1463],"dt":[1910434783,2424782609,1322608696,1102173913,955217391,1249130435,1543043478,1543043478,1396086957,1175652174,1028695652,1249130435]},"kpi":{"lk":20000,"dt":17000000000}},{"kpim":{"lk":[0,0,0,0,0,0,0,0,0,0,0,0],"dt":[0,0,0,0,0,0,0,0,0,0,0,0]},"m26":{"lk":[0,0,0,0,0,0,0,0,0],"dt":[0,0,0,0,0,0,0,0,0]},"m25":{"lk":[0,0,0,0,0,0,0,0,0,0,0,0],"dt":[0,0,0,0,0,0,0,0,0,0,0,0]},"kpi":{"lk":0,"dt":0}}];
const mp=new Map();
function source(m){
 const key=m===end?'2026-12':m;
 if(!mp.has(key)){
 const rows=[];
 for(const p of all(parks))for(const a of all(agents))for(let j=0;j<3;j++)
 {
  let prev=m===first-12?blank():sample(m-12,p,a,j);
  if(m===end){
   const sub=blank();
   for(const entry of dailyParts(prev,m-12,(m-12)*2341+(p*3+j)*311+a*19).slice(1,refDay+1))if(entry)add(sub,entry);
   prev={...sub,krev:prev.krev,ksold:prev.ksold,kguests:prev.kguests};
  }
  rows.push({p,a,c:byAgent[a],sku:p*3+j,v:sample(m,p,a,j,m===end),prev});
 }
 // Historical partner metrics from the September sample. Complete the remaining months in demo only.
 for(let a=0;a<13;a++){
  if(a===11)continue
  const list=rows.filter(x=>x.a===a&&linkedParks[a].includes(x.p))
  function distribute(slot,yearNo){
   if(yearNo!==2026&&yearNo!==2025)return
   const b=baseline[a], index=month(m)-1
   const parts=yearNo===2025?b.m25:b.m26
   function setField(k,total){
     const w=list.reduce((v,r)=>v+r[slot][k],0)
     if(!w||total==null)return
     let accum=0,prev=0
     for(const r of list){
       const cell=r[slot],old=cell[k];accum+=old
       const val=Math.round(total*accum/w)
       cell[k]=val-prev;prev=val
     }
   }
   if(yearNo===2026){
     const goal=k=>index===11 && b.kpi[k]!=null ? b.kpi[k]-b.kpim[k].slice(0,11).reduce((a,b)=>a+b,0) : b.kpim[k][index]
     setField('krev',goal('dt'));setField('kguests',goal('lk'))
   }
   const actualWeight=yearNo===2025?(m===end&&slot==='prev'?14/31:1):index===11?.47:1
   const money=parts.dt[index]??b.kpim.dt[index]*.84
   const visitors=parts.lk[index]??b.kpim.lk[index]*.86
   if(a===12&&yearNo===2026&&index>=9)return
   setField('rev',money*actualWeight);setField('guests',visitors*actualWeight)
   for(const r of list){
     const q=r[slot]
     if(!q.sold)continue
     const drop=q.drop/q.sold
     q.used=q.guests;q.drop=Math.round(q.guests*drop);q.sold=q.guests+q.drop;q.agentSold=q.sold
     q.base=q.rev;q.swh=q.rev;q.unit=q.matched=Math.round(q.rev*.972)
   }
  }
  distribute('v',year(m));distribute('prev',year(m)-1)
 }

 mp.set(key,rows)
 }
 return mp.get(key)
}
function pair(id){return {id,v:blank(),prev:blank()}}
function append(to,from){add(to.v,from.v);add(to.prev,from.prev)}
const sumrows=rows=>{const r=pair('all');for(const x of rows)append(r,x);return r};
function report(){
 if(daily())return dailyReport();
 const {s,e,view}=state,p=picked('p'),a=picked('a'),c=picked('c'),aa=a.filter(i=>c.includes(byAgent[i]));
 const group={p:p.map(pair),a:aa.map(pair),c:c.map(pair),sku:p.flatMap(i=>[0,1,2].map(j=>pair(i*3+j)))};
 const ref=Object.fromEntries(Object.keys(group).map(f=>[f,new Map(group[f].map(x=>[x.id,x]))]));
 const trend=[];
 const low=year(s)===year(e)?year(s)*12:s,high=year(s)===year(e)?year(e)*12+11:e;
 for(let m=low;m<=high;m++){
  const slot=pair(m),sel=m>=s&&m<=e;
  for(let x of source(m)){
    if(!ref.p.has(x.p)||!ref.a.has(x.a))continue;
    append(slot,x);
    if(sel)for(const key of ['p','a','c','sku'])append(ref[key].get(x[key]),x);
  }
  trend.push(slot)
 }
 return applyTargets(summarize(group,trend))
}
function summarize(group,trend){
 const sort=(x,y)=>y.v.rev-x.v.rev||x.id-y.id;
 const tot=sumrows(group.p);
 const agentsActive=group.a.filter(x=>x.v.rev>0).sort(sort);
 const agentBase=group.a.filter(x=>x.id<14);
 const hasKpi=group.a.filter(x=>x.v.krev>0),hit=hasKpi.filter(x=>x.v.rev>=x.v.krev);
 const mix=group.c.filter(x=>x.v.rev||x.prev.rev).sort(sort);
 const details=group.p.sort(sort),prods=group.sku.filter(x=>x.v.sold).sort(sort);
 return {tot,trend,details,ag:agentsActive,agentBase,group,hasKpi,hit,mix,prods};
}

function applyTargets(result) {
 if(daily())return result;
 const rows=JSON.parse(localStorage.getItem('after-sale-sun-bkd-she-target-v2')||'[]');
 const ps=picked('p'), cs=picked('c'), aa=picked('a').filter(a=>cs.includes(byAgent[a]));
 const atUnit=state.view==='unit';
 const subjects=atUnit?result.group.p:result.group.a;
 for (const q of rows) {
   if(q.level!==state.view || q.role!==state.role || q.m<state.s || q.m>state.e)continue;
   const entry=subjects.find(x=>x.id===q.id);
   if(!entry || (atUnit?(q.c===-1?cs.length!==allowed('c').length:cs.length!==1||cs[0]!==q.c):(q.park===-1?ps.length!==allowed('p').length:ps.length!==1||ps[0]!==q.park))) continue;
   const monthdata=source(q.m).filter(x=>ps.includes(x.p)&&aa.includes(x.a)&&(atUnit?x.p===q.id:x.a===q.id));
   const slot=result.trend.find(t=>t.id===q.m);
   for (const k of ['krev','kguests','ksold']) {
     if(q[k]===null || q[k]===undefined)continue;
     const diff=q[k]-monthdata.reduce((v,x)=>v+x.v[k],0);
     entry.v[k]+=diff;result.tot.v[k]+=diff;if(slot)slot.v[k]+=diff;
   }
 }
 result.hasKpi=result.group.a.filter(x=>x.v.krev>0);
 result.hit=result.hasKpi.filter(x=>x.v.rev>=x.v.krev);return result;
}

return {parks,agents,roles,channels,byAgent,end,ym,first,query:(options={})=>{
 Object.assign(state,{role:localStorage.getItem('after-sale-sun-bkd-she-role')==='manager'?0:2,view:'partner',a:[],p:[],c:[],s:end-11,e:end},options);return report()
}};
})();