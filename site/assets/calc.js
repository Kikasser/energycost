(function(root){'use strict';
const metric=(key,value,type='money')=>({key,value,type});
function calculate(id,v){
const m=metric, d=365; let k=0,c=0,extra=[],bars=[];const pay=(cost,saving)=>saving>0?cost/saving:null;
const compare=(a,b)=>{bars=[m('current',a),m('alternative',b)];extra.push(m('saving',a-b));};
switch(id){
case 'electricity-cost': k=v.watts/1000*v.hours*v.days;c=k*v.rate;break;
case 'appliance-comparison':{const a=v.w1*v.h1*v.days/1000,b=v.w2*v.h2*v.days/1000,f=v.w3*v.h3*v.days/1000;k=a+b+f;c=k*v.rate;bars=[m('a',a*v.rate),m('b',b*v.rate),m('c',f*v.rate)];break;}
case 'electricity-bill':{const energy=v.kwh*v.rate,fixed=v.period*v.fixed,tax=(energy+fixed)*v.tax/100,total=energy+fixed+tax;k=v.kwh*d/v.period;c=total*d/v.period;extra=[m('bill',total),m('energyCharge',energy),m('fixedCharge',fixed),m('tax',tax)];bars=[m('energyCharge',energy),m('fixedCharge',fixed),m('tax',tax)];break;}
case 'tariff-comparison':{k=v.kwh*12;const a=(v.kwh*v.flat+v.fa)*12,b=(v.kwh*(v.peak*(1-v.share/100)+v.off*v.share/100)+v.fb)*12;c=b;compare(a,b);extra.push(m('breakEven',v.kwh>0&&v.peak>v.off?(v.kwh*(v.peak-v.flat)+v.fb-v.fa)/(v.kwh*(v.peak-v.off))*100:null,'percent'));break;}
case 'heating-cost':k=v.watts/1000*v.hours*v.duty/100*v.days;c=k*v.rate;extra=[m('activeDay',v.watts/1000*v.hours*v.duty/100*v.rate)];break;
case 'heat-pump':{k=v.heat/v.cop;c=k*v.rate;const a=v.heat*v.rate;compare(a,c);extra.push(m('payback',pay(v.investment,a-c),'years'));break;}
case 'refrigerator-cost':{k=v.new;c=k*v.rate;const a=v.old*v.rate;compare(a,c);extra.push(m('payback',pay(v.investment,a-c),'years'));break;}
case 'laundry-cost':{const energy=v.energy*v.rate,water=v.water/1000*v.waterRate,per=energy+water+v.other,n=v.cycles*52;k=v.energy*n;c=per*n;extra=[m('cycle',per),m('waterVolume',v.water*n/1000,'volume')];bars=[m('energyCharge',energy*n),m('waterCharge',water*n),m('otherCharge',v.other*n)];break;}
case 'led-savings':{k=v.new*v.count*v.hours*d/1000;c=k*v.rate;const a=v.old*v.count*v.hours*d/1000*v.rate;compare(a,c);extra.push(m('payback',pay(v.investment*v.count,a-c),'years'));break;}
case 'standby-cost':{if(v.removed>v.hours)throw Error('standby');k=v.watts*v.count*v.hours*d/1000;c=k*v.rate;compare(c,v.watts*v.count*(v.hours-v.removed)*d/1000*v.rate);break;}
case 'solar-savings':{k=v.generation;const self=k*v.share/100,exp=k-self,avoided=self*v.rate,credit=exp*v.export;c=avoided+credit-v.maintenance;extra=[m('selfUse',self,'energy'),m('exported',exp,'energy'),m('payback',pay(v.investment,c),'years')];bars=[m('avoided',avoided),m('credit',credit),m('maintenance',v.maintenance)];break;}
case 'pc-power-cost':{const h=v.gamingHours+v.workHours+v.idleHours;if(h>24+1e-9)throw Error('hours');const a=v.gaming*v.gamingHours*v.days/1000,b=v.work*v.workHours*v.days/1000,f=v.idle*v.idleHours*v.days/1000,o=v.monitor*(v.gamingHours+v.workHours)*v.days/1000;k=a+b+f+o;c=k*v.rate;bars=[m('heavy',a*v.rate),m('light',b*v.rate),m('idle',f*v.rate),m('monitor',o*v.rate)];break;}
case 'dehumidifier-cost':{const a=v.watts*v.hours*v.days*v.duty/100/1000,b=v.fan*v.hours*v.days*(1-v.duty/100)/1000;k=a+b;c=k*v.rate;bars=[m('active',a*v.rate),m('inactive',b*v.rate)];break;}
default:throw Error('unknown tool');}
const result={annual:k,cost:c,extra,bars};if(!Number.isFinite(k)||!Number.isFinite(c)||[...extra,...bars].some(x=>x.value!==null&&!Number.isFinite(x.value)))throw Error('range');return result;}
if(typeof module!=='undefined')module.exports={calculate};else root.EnergyMath={calculate};
})(typeof globalThis!=='undefined'?globalThis:this);
