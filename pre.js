const R=[]; const ok=(n,c,x='')=>R.push((c?'ok ':'FAIL ')+n+(c?'':' ('+String(x).slice(0,260)+')')); const sleep=ms=>call('sleep',{ms});
const q=s=>document.querySelector(s), qa=s=>[...document.querySelectorAll(s)], D='';
const until=async(f,ms=12000)=>{ const t=Date.now(); while(Date.now()-t<ms){ if(f()) return true; await sleep(200); } return false; };
const type=(el,v)=>{ el.focus(); el.value=v; el.dispatchEvent(new Event('input',{bubbles:true})); };
const vis=el=>!!el && el.offsetParent!==null && el.getBoundingClientRect().width>4;
const done=async tag=>{ await sleep(300); await call('testlog',{t:'RESULT '+tag+' '+R.filter(x=>x.startsWith('ok')).length+' ok, '+R.filter(x=>x.startsWith('FAIL')).length+' bad ;; '+R.filter(x=>!x.startsWith('ok')).join(' ;; ')}); };
const toMail=async()=>{ await until(()=>!!ST && !!KEYS); await sleep(500); if(UI.mode!=='mail') await act('mode',{dataset:{v:'mail'}}); if(UI.tab!=='mail') await act('tab',{dataset:{tab:'mail'}}); await until(()=>UI.tab==='mail' && !!TG && !!MLSP.books); };
