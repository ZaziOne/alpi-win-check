# «Презентації» on a real Windows: the real exe makes the slides with WebView2, the PDF, another style; then the editor in the real window (deckedit.js, the Mac's own click test)
export ALPI_TEST_HOME="$(cygpath -m "$RUNNER_TEMP")/Тест Оля" ALPI_TEST_OWN_NODE=1; H="$ALPI_TEST_HOME"; O=out; mkdir -p "$H" $O; X="app/ALPI Autopilot.exe"; A=app/alpi.exe; N=0; M=0
ok() { if [ "$2" = 1 ]; then N=$((N+1)); echo "ok   $1"; else M=$((M+1)); echo "FAIL $1 :: $(printf '%s' "$3" | head -c 600)"; fi; }
C() { "$A" cli --brand es-1a2b "$@" --snapshot x $GATE 2>&1; }; W="$(cygpath -m "$PWD")"; D="$H/.alpi/brands/es-1a2b/decks"
node prep.mjs "$H"
s=$SECONDS; C deck templates > $O/tpl.txt; echo "first command $((SECONDS-s)) s (engine unpacked, node installed)"; ok "20 styles in Ukrainian" $(grep -q "Стилів: 20" $O/tpl.txt && echo 1) "$(head -5 $O/tpl.txt)"; s=$SECONDS; C deck list; echo "next command $((SECONDS-s)) s"
C deck example "$W/ex" > $O/ex.txt; ok "the example is copied (Cyrillic in the path)" $([ -f ex/deck.json ] && ls ex/photos | grep -q . && echo 1) "$(cat $O/ex.txt)"
# a clean PC has no ffmpeg: the command says how to install it, and after that very command it works, in the same terminal
if ! command -v ffmpeg >/dev/null; then C deck push "$W/ex/deck.json" --name "Тестовий вебінар" > $O/noff.txt; tail -2 $O/noff.txt; I=$(grep -o "winget install[^)]*" $O/noff.txt | head -1); ok "no ffmpeg: the command to install it" $([ -n "$I" ] && echo 1) "$(cat $O/noff.txt)"
  s=$SECONDS; $I > $O/winget.txt 2>&1; echo "winget exit $?, $((SECONDS-s)) s"; tail -2 $O/winget.txt; fi
s=$SECONDS; C deck push "$W/ex/deck.json" --name "Тестовий вебінар" > $O/push.txt; E=$?; echo "push exit $E, $((SECONDS-s)) s"; tail -5 $O/push.txt; K=$(grep -o 'd[0-9a-f]\{10\}' $O/push.txt | head -1)
P="$D/$K/r/smak"; ok "push: exit 0, 12 slides, PDF, page for the editor" $([ $E = 0 ] && [ "$(ls "$P"/slide-*.jpg | wc -l)" = 12 ] && [ -f "$P/deck.pdf" ] && [ -f "$P/page.html" ] && echo 1) "$(ls "$P" 2>&1)"
ok "Ukrainian text is clean UTF-8" $(iconv -f UTF-8 -t UTF-8 $O/push.txt >/dev/null 2>&1 && ! grep -q "???" $O/push.txt && echo 1)
cat > pdf.mjs <<'JS'
import fs from 'node:fs'; const b = fs.readFileSync(process.argv[2]), t = b.toString('latin1'), x = +t.match(/startxref\n(\d+)/)[1];
const off = t.slice(x).match(/\d{10} 00000 n/g).map(l => +l.slice(0, 10)), good = off.every((o, i) => t.startsWith(`${i + 1} 0 obj`, o));
console.log((t.match(/\/Type \/Page /g) || []).length, (t.match(/\/MediaBox \[0 0 1920 1080\]/g) || []).length, good ? 'xref-ok' : 'xref-bad');
JS
v=$(node pdf.mjs "$P/deck.pdf"); ok "PDF: 12 pages of 1920x1080" $([ "$v" = "12 12 xref-ok" ] && echo 1) "$v"; cp "$P/slide-01.jpg" "$P/slide-05.jpg" "$P/deck.pdf" $O/
C deck style "$K" perekhody > $O/style.txt; ok "another style" $([ "$(ls "$D/$K/r/perekhody"/slide-*.jpg | wc -l)" = 12 ] && echo 1) "$(cat $O/style.txt)"; cp "$D/$K/r/perekhody/slide-01.jpg" $O/perekhody-01.jpg; C deck style "$K" smak | tail -1
cp -r ex ex2; C deck push "$W/ex2/deck.json" --name "Старий вебінар" > $O/push2.txt; K2=$(grep -o 'd[0-9a-f]\{10\}' $O/push2.txt | head -1)
node -e "const fs=require('fs'),d=process.argv[1],[k,k2]=process.argv.slice(2);for(const f of ['page.html','edit.json'])fs.rmSync(d+'/'+k2+'/r/smak/'+f);const e=(k,u,g)=>{const f=d+'/'+k+'/meta.json',m=JSON.parse(fs.readFileSync(f));m.updated=u;g&&g(m);fs.writeFileSync(f,JSON.stringify(m))};e(k2,'2026-12-01T10:00:00Z',m=>{delete m.styles.smak.page});e(k,'2026-12-05T10:00:00Z')" "$D" "$K" "$K2"
node -e "const fs=require('fs'),[sp,k,k2]=process.argv.slice(1);fs.writeFileSync('ev.js',fs.readFileSync('deckedit.js','utf8').replace(/^const hit=.*/m,'const hit=async()=>({ok:true});').replace('__PRE__',()=>fs.readFileSync('pre.js','utf8')).replaceAll('__SP__',sp).replaceAll('__K__',k).replaceAll('__K2__',k2).replace(/^\s*\/\/.*$/mg,''))" "$W/$O" "$K" "$K2"
TL() { cat "$H/.alpi/test.log" "$H/.alpi/brands/es-1a2b/test.log" 2>/dev/null; }
"$X" --snapshot "$(cygpath -w "$PWD/$O/end.png")" $GATE --size 1512x900 --wait 300 --eval "$(cat ev.js)" & P1=$!; for i in $(seq 1 150); do TL | grep -q "RESULT deckedit" && break; sleep 2; done; taskkill //F //IM "ALPI Autopilot.exe" >/dev/null 2>&1; wait $P1 2>/dev/null
TL > $O/test.log; R=$(grep "RESULT deckedit" $O/test.log | tail -1); echo "$R" | cut -c1-1500; ok "the window: open, edit, save, new slides, another style, an old deck" $(echo "$R" | grep -q " 0 bad" && echo 1) "$R"
ti=$(node -p "JSON.parse(require('fs').readFileSync(process.argv[1])).slides[0].title" "$D/$K/src/deck.json"); ok "the edit went into the deck's data" $([ "$ti" = "Морозиво, яке _гріє взимку_" ] && echo 1) "$ti"
"$X" --snapshot "$(cygpath -w "$PWD/$O/styles.png")" $GATE --size 1360x860 --wait 12 --eval "document.querySelector('[data-act=mode][data-v=slides]').click(); setTimeout(()=>document.querySelector('#decks [data-act=dk-seg][data-v=tpl]').click(),1500)"; ok "window «Стилі»" $([ -s $O/styles.png ] && echo 1)
C deck pdf "$W/x.pdf" "$W/no.jpg"; ok "a missing slide is an error" $([ $? = 1 ] && echo 1)
taskkill //F //IM node.exe >/dev/null 2>&1; echo "RESULT real-windows-decks $N ok, $M bad"; [ $M = 0 ]
