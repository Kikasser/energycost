'use strict';
/* Portfolio usage events: only trusted actions and affirmative consent; no inputs or result values. */
const portfolioEvent = (() => {
  const sent = new Set();
  return (name) => {
    try {
      if (!['calculator_used','result_generated','download_requested','comparison_completed','file_processed'].includes(name) || sent.has(name) || location.hostname !== 'energycost.pages.dev' || navigator.globalPrivacyControl === true  || !Array.isArray(window.dataLayer)) return;
      const fc = window.googlefc, statuses = fc?.ConsentModePurposeStatusEnum;
      if (!statuses || typeof statuses.CONSENT_MODE_PURPOSE_STATUS_GRANTED !== 'number' || fc.getGoogleConsentModeValues?.()?.analyticsStoragePurposeConsentStatus !== statuses.CONSENT_MODE_PURPOSE_STATUS_GRANTED) return;
      if (!window.google_tag_manager?.['GTM-K2ZHS7DB']) return;
      window.dataLayer.push({event:name}); sent.add(name);
    } catch (_) { /* Measurement must never interrupt a tool. */ }
  };
})();

/* Shared Google Tag Manager via first-party gateway: load only after affirmative analytics consent. */
(function () {
  if (location.hostname !== 'energycost.pages.dev' || !window.gtag || !window.dataLayer ||
      !document.querySelector('script[src*="pagead2.googlesyndication.com/pagead/js/adsbygoogle.js"]')) return;
  window.googlefc = window.googlefc || {};
  window.googlefc.callbackQueue = window.googlefc.callbackQueue || [];
  window.googlefc.callbackQueue.push({CONSENT_MODE_DATA_READY: function () {
    var fc = window.googlefc;
    var statuses = fc.ConsentModePurposeStatusEnum;
    var consent = fc.getGoogleConsentModeValues && fc.getGoogleConsentModeValues();
    if (!statuses || !consent || consent.analyticsStoragePurposeConsentStatus !== statuses.CONSENT_MODE_PURPOSE_STATUS_GRANTED) return;
    if (document.getElementById('google-tag-manager') || document.querySelector('script[src*="googletagmanager.com/gtm.js?id=GTM-K2ZHS7DB"]')) return;
    window.gtag('consent', 'update', {analytics_storage: 'granted'});
    window.dataLayer.push({'gtm.start': Date.now(), event: 'gtm.js'});
    var tag = document.createElement('script');
    tag.id = 'google-tag-manager'; tag.async = true;
    // First-party Google Tag Gateway. Fall back once if the script cannot load.
    tag.src = '/qjwk/';
    tag.onerror = function () {
      tag.onerror = null;
      var currentConsent = fc.getGoogleConsentModeValues && fc.getGoogleConsentModeValues();
      if (!currentConsent || currentConsent.analyticsStoragePurposeConsentStatus !== statuses.CONSENT_MODE_PURPOSE_STATUS_GRANTED) return;
      tag.src = 'https://www.googletagmanager.com/gtm.js?id=GTM-K2ZHS7DB';
    };
    document.head.appendChild(tag);
  }});
})();

const lang=document.documentElement.lang==='es'?1:0,L=(en,es)=>lang?es:en;
const form=document.querySelector('#calculator');
if(form){
 const config=JSON.parse(document.querySelector('#tool-data').textContent), result=document.querySelector('#results'), error=document.querySelector('#calc-error'), currency=form.elements.currency;
 const keys={heavy:['Gaming / heavy load','Juegos / carga alta'],light:['Light load','Carga ligera'],idle:['Idle','Reposo'],monitor:['Monitor','Monitor'],active:['Dehumidifying','Deshumidificando'],inactive:['Compressor off','Compresor apagado'],current:['Current / flat','Actual / plana'],alternative:['Alternative / time-of-use','Alternativa / por tramos'],saving:['Annual savings','Ahorro anual'],payback:['Simple payback','Retorno simple'],a:['Appliance A','Aparato A'],b:['Appliance B','Aparato B'],c:['Appliance C','Aparato C'],bill:['Bill for entered period','Factura del periodo'],energyCharge:['Energy charge','Cargo de energía'],fixedCharge:['Fixed charge','Cargo fijo'],tax:['Tax','Impuesto'],breakEven:['Break-even off-peak share','Porcentaje valle de equilibrio'],activeDay:['Cost per heating day','Coste por día de calefacción'],cycle:['Cost per cycle','Coste por ciclo'],waterVolume:['Annual water use','Agua anual'],waterCharge:['Water cost','Coste de agua'],otherCharge:['Other costs','Otros costes'],selfUse:['Self-consumed generation','Generación autoconsumida'],exported:['Exported generation','Generación exportada'],avoided:['Avoided imports','Compras evitadas'],credit:['Export credit','Compensación'],maintenance:['Maintenance','Mantenimiento']};
 let latest=null;
 if(config.id==='electricity-cost'){const q=new URLSearchParams(location.hash.slice(1));for(const f of config.fields){if(!q.has(f[0])||q.get(f[0]).trim()==='')continue;const x=Number(q.get(f[0]));if(Number.isFinite(x)&&x>=f[4]&&x<=f[5]){const field=form.elements[f[0]];field.value=String(x);if(!field.validity.valid)field.value=String(f[3]);}}if([...currency.options].some(o=>o.value===q.get('currency')))currency.value=q.get('currency');}
 const label=k=>keys[k]?.[lang]||k;
 function fmt(v,type='money'){if(v===null)return L('Not applicable','No aplicable');const f=new Intl.NumberFormat(lang?'es-ES':'en-US',{maximumFractionDigits:2});if(type==='money')return new Intl.NumberFormat(lang?'es-ES':'en-US',{style:'currency',currency:currency.value,maximumFractionDigits:2}).format(v);return f.format(v)+(type==='energy'?' kWh':type==='years'?L(' years',' años'):type==='percent'?' %':type==='volume'?' m³':'');}
 function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;}
 function update(event){if(event?.isTrusted)portfolioEvent('calculator_used');try{const v={};for(const f of config.fields){const inp=form.elements[f[0]];const x=inp.valueAsNumber;if(inp.value===''||!Number.isFinite(x)||x<f[4]||x>f[5]||!inp.validity.valid)throw Error('input');v[f[0]]=x;}const r=EnergyMath.calculate(config.id,v);latest={v,r};error.hidden=true;result.replaceChildren();const isSolar=config.id==='solar-savings';const hero=el('div','result-hero');hero.append(el('span','eyebrow',isSolar?L('NET ANNUAL BENEFIT','BENEFICIO NETO ANUAL'):L('ESTIMATED ANNUAL COST','COSTE ANUAL ESTIMADO')),el('strong','big-number',fmt(r.cost)),el('span','muted',L('Illustrative estimate · no live tariffs','Estimación ilustrativa · sin tarifas en directo')));result.append(hero);
 const grid=el('div','result-grid');const values=[[isSolar?L('Average daily benefit','Beneficio diario medio'):L('Average daily cost','Coste diario medio'),r.cost/365,'money'],[isSolar?L('Average monthly benefit','Beneficio mensual medio'):L('Average monthly cost','Coste mensual medio'),r.cost/12,'money'],[isSolar?L('Annual generation','Generación anual'):L('Annual electricity','Electricidad anual'),r.annual,'energy'],...r.extra.map(x=>[label(x.key),x.value,x.type])];for(const [name,value,type] of values){const card=el('div','stat');card.append(el('span','muted',name),el('strong','',fmt(value,type)));grid.append(card);}result.append(grid);
 if(r.bars.length){const chart=el('div','bars');chart.append(el('h3','',L('Cost breakdown','Desglose de costes')));const max=Math.max(1,...r.bars.map(x=>Math.abs(x.value)));for(const b of r.bars){const row=el('div','bar-row');const top=el('div','bar-label');top.append(el('span','',label(b.key)),el('strong','',fmt(b.value)));const track=el('div','track');const fill=el('div','fill');fill.style.width=`${Math.abs(b.value)/max*100}%`;track.append(fill);row.append(top,track);chart.append(row);}result.append(chart);}
 if(config.id==='tariff-comparison'&&r.extra[1].value!==null&&(r.extra[1].value<0||r.extra[1].value>100))result.append(el('p','muted',L('Break-even is outside the possible 0–100% range.','El equilibrio queda fuera del intervalo posible 0–100 %.')));
 document.querySelector('#export').disabled=false;
 if(event?.isTrusted)portfolioEvent('result_generated');
 }catch(e){latest=null;error.textContent=e.message==='hours'?L('Total mode hours must not exceed 24 per day.','Las horas de todos los modos no pueden superar 24 al día.'):e.message==='standby'?L('Avoided hours cannot exceed standby hours.','Las horas evitadas no pueden superar las horas en espera.'):L('Check every input. Use numbers within the indicated limits.','Revisa todos los campos. Usa números dentro de los límites indicados.');error.hidden=false;result.replaceChildren(el('p','muted',L('Correct the inputs to see your estimate.','Corrige los campos para ver la estimación.')));document.querySelector('#export').disabled=true;}}
 form.addEventListener('submit',e=>{e.preventDefault();update(e)});form.addEventListener('input',update);form.addEventListener('change',update);document.querySelector('#reset').addEventListener('click',()=>{HTMLFormElement.prototype.reset.call(form);update()});
 document.querySelector('#export').addEventListener('click',()=>{if(!latest)return;const {v,r}=latest;const rows=[[L('Metric','Métrica'),L('Value','Valor'),L('Unit','Unidad')],...config.fields.map(f=>[f[lang?2:1],v[f[0]],'']),['Currency',currency.value,''],[L('Annual energy','Energía anual'),r.annual,'kWh'],[L('Annual cost / benefit','Coste / beneficio anual'),r.cost,currency.value],...r.extra.map(x=>[label(x.key),x.value??'',x.type==='money'?currency.value:x.type]),...r.bars.map(x=>[label(x.key),x.value,currency.value])];const csv=rows.map(row=>row.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(',')).join('\r\n');const url=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download=config.id+'.csv';a.click();portfolioEvent('download_requested');setTimeout(()=>URL.revokeObjectURL(url),1000)});update();
}
const filter=document.querySelector('#tool-search');if(filter){const cards=[...document.querySelectorAll('.tool-card')];const cats=[...document.querySelectorAll('[data-filter]')];let category='all';function apply(){const q=filter.value.trim().toLocaleLowerCase();let shown=0;for(const c of cards){const visible=(category==='all'||category===c.dataset.category)&&c.textContent.toLocaleLowerCase().includes(q);c.hidden=!visible;if(visible)shown++;}document.querySelector('#no-results').hidden=shown>0;document.querySelector('#tool-count').textContent=shown+' '+L('tools','herramientas');}filter.addEventListener('input',apply);cats.forEach(b=>b.addEventListener('click',()=>{category=b.dataset.filter;cats.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));apply()}));apply();}
const quickForm=document.querySelector('#quick-calc');
if(quickForm){
 const watts=document.querySelector('#quick-watts'),hours=document.querySelector('#quick-hours'),rate=document.querySelector('#quick-rate'),currency=document.querySelector('#quick-currency'),year=document.querySelector('#quick-year'),month=document.querySelector('#quick-month'),energy=document.querySelector('#quick-energy'),err=document.querySelector('#quick-error'),open=document.querySelector('#quick-open');const baseHref=open.getAttribute('href');
 function quickUpdate(){const fields=[watts,hours,rate];const valid=fields.every(x=>x.value!==''&&Number.isFinite(x.valueAsNumber)&&x.validity.valid);err.hidden=valid;if(!valid){year.textContent='—';month.textContent='—';energy.textContent='—';open.href=baseHref;return;}const kwh=watts.valueAsNumber/1000*hours.valueAsNumber*365;const cost=kwh*rate.valueAsNumber;const money=new Intl.NumberFormat(lang?'es-ES':'en-US',{style:'currency',currency:currency.value,maximumFractionDigits:2});year.textContent=money.format(cost);month.textContent=money.format(cost/12);energy.textContent=new Intl.NumberFormat(lang?'es-ES':'en-US',{maximumFractionDigits:2}).format(kwh)+' kWh';open.href=baseHref+'#'+new URLSearchParams({watts:watts.value,hours:hours.value,rate:rate.value,currency:currency.value});}
 quickForm.addEventListener('input',quickUpdate);quickForm.addEventListener('change',quickUpdate);quickForm.addEventListener('submit',e=>{e.preventDefault();quickUpdate()});quickUpdate();
}
const toolNav=document.querySelector('.tool-nav');if(toolNav&&window.innerWidth<1111)toolNav.open=false;

/* Author/contact navigation: direct links to a first-party page; no automatic mail client. */
;(()=>{const labels={"es": "Sobre mí y contacto", "en": "About me and contact", "fr": "À propos de moi et contact", "de": "Über mich und Kontakt", "pt": "Sobre mim e contacto", "it": "Chi sono e contatti"};const fix=()=>{const lang=document.documentElement.lang.split('-')[0],label=labels[lang]||labels.en,target=(lang==="en"?"/":"/"+lang+"/")+"contact/";if(location.pathname.replace(/\/$/,"")===target.replace(/\/$/,""))return;
const navs=[...document.querySelectorAll('header a,footer a,nav a,.nova-contact a')];for(const a of navs){const href=a.getAttribute('href')||"",txt=a.textContent.trim(),low=txt.toLowerCase();if((href.startsWith("mailto:franvidalmartinezz@gmail.com")&&!low.includes("@"))||(/\/(legal|aviso-legal)(?:\/|\.html)?$/.test(href)&&/contact|kontakt|contatt|corr[eé]o/i.test(low))||/\/contact\/$/.test(href)){a.setAttribute("href",target);a.textContent=label}}
const footer=document.querySelector("footer");if(footer&&!footer.querySelector('a[href="'+target+'"]')){const a=document.createElement("a");a.href=target;a.textContent=label;(footer.querySelector("nav:not(.locale-links):not(.language-links),.footlinks")||footer).append(a)}};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",fix);else fix();window.addEventListener("load",fix);})();
