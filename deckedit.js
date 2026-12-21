(async()=>{ if(window.__r)return; window.__r=1; __PRE__
const ERR=[]; const STEP=t=>call('testlog',{t:'STEP '+t}); window.addEventListener('error',e=>ERR.push('app: '+e.message));
const hit=(x,y)=>call('hitAt',{x:Math.round(x),y:Math.round(y)});
const mid=el=>{ const r=el.getBoundingClientRect(); return [r.left+r.width/2, r.top+r.height/2]; };
const bring=async el=>{ el.scrollIntoView({block:'center',behavior:'instant'}); await sleep(250); };
const press=async(el,label)=>{ if(typeof el==='string') el=q(el); if(!el){ ok(label+': the button is there', false); return false; } await bring(el); const [x,y]=mid(el); await sleep(150); const top=document.elementFromPoint(x,y);
  const mine=!!top && (top===el || el.contains(top)); const h=await hit(x,y); ok(label+': a real click reaches it', mine && h.ok && !h.strip, JSON.stringify(h)+' top='+(top?.outerHTML||'').slice(0,90)); (mine ? el : (top||el)).dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,clientX:x,clientY:y})); await sleep(300); return true; };
const K='__K__', K2='__K2__';
const OV=()=>document.querySelector('#carov iframe'), E=()=>OV()?.contentDocument, FRI=()=>[...(E()?.querySelectorAll('iframe')||[])].find(f=>f.contentDocument?.getElementById('canvas')), FD=()=>FRI()?.contentDocument;
const pressIn=async(el,label)=>{ if(!el){ ok(label+': the button is there', false); return false; } const o=OV().getBoundingClientRect(), r=el.getBoundingClientRect(), x=o.left+r.left+r.width/2, y=o.top+r.top+r.height/2;
  const h=await hit(x,y), at=E().elementFromPoint(x-o.left,y-o.top), mine=!!at && (at===el || el.contains(at)); ok(label+': a real click reaches it', h.ok && !h.strip && mine, JSON.stringify(h)+' at='+(at?.outerHTML||'').slice(0,90));
  (mine?at:el).click(); await sleep(400); return true; };
const pe=(el,type,x,y)=>el.dispatchEvent(new (FD().defaultView.PointerEvent)(type,{bubbles:true,cancelable:true,composed:true,clientX:x,clientY:y,pointerId:7,pointerType:'mouse',button:0,buttons:type==='pointerup'?0:1,isPrimary:true}));
const deck=id=>(DK?.items||[]).find(x=>x.id===id);
try{ await until(()=>!!ST && ACAD?.me, 20000); await sleep(1200);
  await press(q('#modesw button[data-v="slides"]'),'0 «Презентації»');
  await until(()=>UI.tab==='decks' && !!q('#decks .dkc'), 8000); await sleep(500);
  await press(q(`#decks .dkc[data-act="dk-open"][data-id="${K}"]`),'1 the deck «Тестовий вебінар»');
  await until(()=>!!q('#decks .dkpg'), 5000); await sleep(400);
  const eb=q('#decks .dkpg__a [data-act="dk-edit"]');
  ok('1 the deck page has «Редагувати» first, beside the PDF', !!eb && eb===q('#decks .dkpg__a .btn') && !!q('#decks .dkpg__a [data-act="dk-pdf"]'), q('#decks .dkpg__a')?.textContent);
  await call('shot',{path:'__SP__/de-1-page.jpg'});
  STEP('2'); // ── 2 · the editor at 16:9 ──
  await press(eb,'2 «Редагувати»');
  await until(()=>!!FD()?.getElementById('canvas'), 15000); await until(()=>(E()?.getElementById('ttl-b')?.textContent||'').includes('Тестовий'), 8000); await sleep(1500);
  ok('2 the editor opens over the window on this deck', OV()?.src.includes('deck='+K) && UI.deckEd===K, OV()?.src);
  const cs=FD().defaultView.getComputedStyle(FD().documentElement);
  ok('2 its slides are 16:9 (1920 × 1080 from the page) and its pictures load from the deck', parseFloat(cs.getPropertyValue('--w'))===1920 && parseFloat(cs.getPropertyValue('--h'))===1080 && [...FD().querySelectorAll('img')].some(i=>/\/deck-src\//.test(i.src) && i.complete && i.naturalWidth>0), cs.getPropertyValue('--w')+'×'+cs.getPropertyValue('--h')+' '+[...FD().querySelectorAll('img')].slice(0,2).map(i=>i.src+':'+i.naturalWidth).join(' '));
  const sv=[...E().querySelectorAll('iframe')].map(f=>f.getBoundingClientRect()).filter(r=>r.width>100);
  const shown=[...FD().querySelectorAll('.fr-clone, #canvas')].map(c=>c.parentElement?.getBoundingClientRect?.()).filter(Boolean);
  ok('2 the title says the deck, the style and 12 slides; no PNG, no «Нова картинка» (those are for carousels)', /Тестовий вебінар/.test(E().getElementById('ttl-b').textContent) && /Смак/.test(E().getElementById('ttl-s').textContent) && /12 слайдів/.test(E().getElementById('ttl-s').textContent)
    && [...E().querySelectorAll('[data-a="png"]')].every(b=>b.offsetParent===null) && !E().querySelector('[data-a="ask"]'), E().getElementById('ttl-s').textContent);
  STEP('3'); // ── 3 · the cover title, changed ──
  const titleEl=()=>[...FD().querySelectorAll('[data-o]')].map(e=>e).find(e=>/Морозиво, яке/.test(e.textContent) && e.getBoundingClientRect().width>200 && e.getBoundingClientRect().left>=0);
  const tt=titleEl(); const r0=tt?.getBoundingClientRect();
  ok('3 the cover title is on the first slide, as a text the editor knows', !!tt, [...FD().querySelectorAll('[data-o]')].slice(0,6).map(e=>e.textContent.slice(0,30)).join(' | '));
  pe(tt,'pointerdown',r0.left+r0.width/2,r0.top+r0.height/2); pe(FD(),'pointerup',r0.left+r0.width/2,r0.top+r0.height/2); await sleep(700);
  await call('shot',{path:'__SP__/de-2-editor.jpg'});
  await pressIn(E().querySelector('[data-a="text"]'),'3 «Змінити текст»');
  const ed=FD().querySelector('[contenteditable="true"]');
  ok('3 the text is open for typing on the slide', !!ed && /Морозиво/.test(ed.textContent), ed?.outerHTML?.slice(0,120));
  ed.innerHTML='Морозиво, яке <em>гріє взимку</em>'; ed.dispatchEvent(new (FD().defaultView.InputEvent)('input',{bubbles:true}));
  const far=FD().querySelector('#canvas').getBoundingClientRect(); pe(FD().body,'pointerdown',5,5); pe(FD(),'pointerup',5,5); await sleep(700);
  ok('3 the slide shows the new title; «Зберегти» is on', /гріє взимку/.test(FD().body.textContent) && !E().getElementById('save').disabled, E().getElementById('save').textContent+' '+E().getElementById('save').disabled);
  await call('shot',{path:'__SP__/de-3-edited.jpg'});
  STEP('4'); await pressIn(E().getElementById('save'),'4 «Зберегти»');
  await until(()=>E().getElementById('save').disabled, 8000); await sleep(800);
  await until(()=>deck(K)?.busy==='edited' || deck(K)?.styles?.smak?.edited, 8000);
  ok('4 saved: version 2, and the app makes the slides again («Оновлюю…»)', /Версія 2/.test(E().getElementById('vers').textContent) && (deck(K)?.busy==='edited' || deck(K)?.styles?.smak?.edited===2), E().getElementById('vers').textContent+' busy='+deck(K)?.busy);
  await pressIn(E().getElementById('done'),'4 «Готово»');
  await until(()=>!OV() && !!q('#decks .dkpg'), 5000); await sleep(300);
  const busyNow=deck(K)?.busy==='edited', busyText=q('#decks .dkbusy')?.textContent||'';
  ok('4 back on the deck page: it says it is making the slides and the PDF from the edits', !busyNow || /з ваших правок/.test(busyText), busyText||('busy='+deck(K)?.busy));
  await call('shot',{path:'__SP__/de-4-busy.jpg'});
  await until(()=>{ const d=deck(K); return d && !d.busy && d.styles?.smak?.edited===2; }, 90000); await dkLoad(); renderDecks(); await sleep(800);
  STEP('5'); const s1=q('#decks .dkslides img');
  await until(()=>s1?.complete && s1.naturalWidth>0, 8000);
  { const n=q('#decks .dkslides img'); await call('testlog',{t:'INFO s1 '+JSON.stringify({src:(s1?.getAttribute('src')||'').slice(-80),cur:(s1?.currentSrc||'').slice(-60),complete:s1?.complete,nw:s1?.naturalWidth,conn:s1?.isConnected,same:n===s1,load:s1?.loading,nnw:n?.naturalWidth,nsrc:(n?.getAttribute('src')||'').slice(-80),rect:s1&&[...Object.values(s1.getBoundingClientRect().toJSON())].map(Math.round)})}); }
  ok('5 the slides are the new ones (the page took them again), no error under the style', !deck(K).busy && deck(K).styles.smak.edited===2 && s1?.naturalWidth===1920 && !q('#decks .dkerr'), JSON.stringify(deck(K).styles.smak).slice(0,200)+' err='+(q('#decks .dkerr')?.textContent||''));
  ok('5 «Переходи» was built before the edit: it waits to be built again from the data', deck(K).styles.perekhody?.stale===true, JSON.stringify(deck(K).styles.perekhody||{}).slice(0,120));
  await call('shot',{path:'__SP__/de-5-new.jpg'});
  STEP('6'); // ── 6 · «Переходи» from the data ──
  if(!q('#decks .dkpg__s.open')) { await press(q('#decks [data-act="dk-stopen"]'),'6 «Інший стиль»'); await sleep(200); }
  await press(q(`#decks .dkst[data-v="perekhody"]`),'6 «Переходи»');
  await until(()=>{ const d=deck(K); return d && d.busy; }, 5000);
  await until(()=>{ const d=deck(K); return d && !d.busy && d.template==='perekhody' && !d.styles.perekhody.stale; }, 150000); await dkLoad(); renderDecks(); await sleep(600);
  ok('6 «Переходи» built again (not the old slides at once)', deck(K).template==='perekhody' && !deck(K).styles.perekhody.stale && deck(K).styles.perekhody.n===12, JSON.stringify(deck(K).styles.perekhody).slice(0,160));
  STEP('7'); // ── 7 · a deck made before the editor ──
  await press(q('#decks [data-act="dk-back"]'),'7 ← «Мої презентації»');
  await press(q(`#decks .dkc[data-act="dk-open"][data-id="${K2}"]`),'7 the deck «Старий вебінар»');
  await until(()=>!!q('#decks .dkpg [data-act="dk-edit"]'), 5000);
  await press(q('#decks .dkpg [data-act="dk-edit"]'),'7 «Редагувати» on an old deck');
  await until(()=>deck(K2)?.busy, 5000); await sleep(300);
  ok('7 it is built once more first, and the page says so', /до редагування/.test(q('#decks .dkbusy')?.textContent||''), q('#decks .dkbusy')?.textContent||('busy='+deck(K2)?.busy));
  await until(()=>!!OV() && OV().src.includes('deck='+K2), 150000); await until(()=>!!FD()?.getElementById('canvas'), 15000); await sleep(1000);
  STEP('7b'); ok('7 …then the editor opens by itself', !!FD()?.getElementById('canvas') && UI.deckEd===K2, OV()?.src);
  deckEdClose(); await sleep(500);
  ok('no script errors', !ERR.length, ERR.join(' | '));
}catch(x){ ok('no exception', false, x.message+' '+(x.stack||'').slice(0,300)); }
STEP('end'); await done('deckedit'); })();
