(function(){
'use strict';
// Year
document.querySelectorAll('[data-year]').forEach(function(e){e.textContent=new Date().getFullYear();});
// Mobile menu
var burger=document.querySelector('.burger'),nav=document.getElementById('nav');
if(burger&&nav){
 burger.addEventListener('click',function(){var o=nav.classList.toggle('open');burger.setAttribute('aria-expanded',o);});
 document.addEventListener('keydown',function(e){if(e.key==='Escape'&&nav.classList.contains('open')){nav.classList.remove('open');burger.setAttribute('aria-expanded','false');burger.focus();}});
 nav.addEventListener('click',function(e){if(e.target.tagName==='A'){nav.classList.remove('open');burger.setAttribute('aria-expanded','false');}});
}
// Subtle scroll reveal (single, restrained effect)
if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
 var els=document.querySelectorAll('.loc,.service,.why li,.values li,.formbox');
 var io=new IntersectionObserver(function(en){en.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target);}});},{threshold:.12});
 els.forEach(function(el){el.classList.add('reveal');io.observe(el);});
}
// Enquiry form
var form=document.getElementById('enquiry-form');
if(!form)return;
var q=new URLSearchParams(location.search).get('service');
if(q){var sel=form.service;for(var i=0;i<sel.options.length;i++){if(sel.options[i].value===q)sel.selectedIndex=i;}}
var status=document.getElementById('form-status'),btn=document.getElementById('submit-btn');
var msgs={name:'Enter your full name.',email:'Enter a valid email address.',phone:'Enter a valid telephone number.',office:'Choose a preferred office.',contactMethod:'Choose how you would like to be contacted.',service:'Choose the legal service you need.',message:'Describe your enquiry in at least 10 characters.',consent:'You must give consent before submitting.'};
function check(f){
 var v=f.type==='checkbox'?f.checked:f.value.trim(),ok=!!v;
 if(ok&&f.name==='email')ok=/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
 if(ok&&f.name==='phone')ok=/^[+\d][\d\s()\-]{6,24}$/.test(v);
 if(ok&&f.name==='message')ok=v.length>=10;
 var e=form.querySelector('[data-for="'+f.name+'"]');
 if(e)e.textContent=ok?'':msgs[f.name];
 f.setAttribute('aria-invalid',ok?'false':'true');
 return ok;
}
var fields=Array.prototype.slice.call(form.querySelectorAll('[required]'));
fields.forEach(function(f){f.addEventListener('blur',function(){check(f);});});
function show(type,text){status.className='status '+type;status.textContent=text;status.focus&&status.setAttribute('tabindex','-1');status.focus();}
form.addEventListener('submit',function(ev){
 ev.preventDefault();status.className='status';status.textContent='';
 var bad=fields.filter(function(f){return !check(f);});
 if(bad.length){bad[0].focus();return;}
 var tsEl=form.querySelector('[name="cf-turnstile-response"]');
 var data={};new FormData(form).forEach(function(v,k){data[k]=v;});
 data.consent=form.consent.checked;
 data.turnstileToken=tsEl?tsEl.value:'';
 btn.disabled=true;btn.classList.add('loading');btn.querySelector('.lbl').textContent='Sending';
 var ctrl=new AbortController(),t=setTimeout(function(){ctrl.abort();},20000);
 fetch('/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:ctrl.signal})
 .then(function(r){return r.json().catch(function(){return {};}).then(function(j){return {ok:r.ok&&j.success===true,j:j};});})
 .then(function(res){
   if(res.ok){form.reset();if(window.turnstile)try{turnstile.reset();}catch(e){}
     show('ok','Thank you. Your enquiry has been received. A member of Solomons Attorneys will contact you using your preferred method. For urgent matters, call +267 72 900 599.');}
   else{show('bad',(res.j&&res.j.error)||'Your enquiry could not be sent. Please try again, or call +267 72 900 599 or message us on WhatsApp.');if(window.turnstile)try{turnstile.reset();}catch(e){}}
 })
 .catch(function(){show('bad','We could not reach the server. Check your connection and try again, or call +267 72 900 599 or message us on WhatsApp.');})
 .finally(function(){clearTimeout(t);btn.disabled=false;btn.classList.remove('loading');btn.querySelector('.lbl').textContent='Submit Enquiry';});
});
})();
