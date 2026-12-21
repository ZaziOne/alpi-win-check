# the real exe on a real Windows, a home with Cyrillic and a space; no person's data, no Cloudflare account
export ALPI_TEST_HOME="$(cygpath -m "$RUNNER_TEMP")/Тест Оля" ALPI_TEST_OWN_NODE=1; H="$ALPI_TEST_HOME"; O=out; mkdir -p "$H" $O; X="app/ALPI Autopilot.exe"; A=app/alpi.exe; N=0; M=0
ok() { if [ "$2" = 1 ]; then N=$((N+1)); echo "ok   $1"; else M=$((M+1)); echo "FAIL $1"; fi; }
C() { "$A" cli --brand es-1a2b "$@" --snapshot x $GATE 2>&1; }
node prep.mjs "$H"; "$A" cli selftest | tee $O/selftest.txt
node paths.mjs && ok "every shell reaches the app, wait ends with Claude" 1 || ok "every shell reaches the app, wait ends with Claude" 0
C site templates > $O/tpl.txt; echo "exit $?"; head -5 $O/tpl.txt; grep -q "Шаблонів" $O/tpl.txt; [ $? = 0 ] && ok "own node installs, templates, Ukrainian text through alpi.exe" 1 || ok "own node installs, templates, Ukrainian text through alpi.exe" 0
C wait 0.01 > $O/wait.txt; grep -q "ad-site-publish: site s1" $O/wait.txt && ok "publish task line" 1 || ok "publish task line" 0
s=$SECONDS; C site build s1 $(cat templates.txt) > $O/build.txt; E=$?; echo "build exit $E, $((SECONDS-s)) s"; tail -4 $O/build.txt
[ $E = 0 ] && ok "20 styles build, exit 0" 1 || ok "20 styles build, exit 0" 0
B="$H/.alpi/brands/es-1a2b/target"; n=$(ls "$B/sites" | wc -l); t=$(ls "$B/files" | grep -c thumb); echo "sites $n thumbs $t"; [ $n = 20 ] && ok "20 versions in the brand" 1 || ok "20 versions in the brand ($n)" 0; [ $t = 20 ] && ok "20 pictures" 1 || ok "20 pictures ($t)" 0
cp "$B/files/"*nabir-thumb* "$B/files/"*efir-thumb* $O/ 2>/dev/null
for f in tpl build; do iconv -f UTF-8 -t UTF-8 $O/$f.txt >/dev/null 2>&1 && ! grep -q "???" $O/$f.txt && ok "$f is clean UTF-8" 1 || ok "$f is clean UTF-8" 0; done
C carousel templates > $O/cars.txt; echo "cars exit $?"; head -4 $O/cars.txt; grep -q "[а-яії]" $O/cars.txt && iconv -f UTF-8 -t UTF-8 $O/cars.txt >/dev/null 2>&1 && ok "carousel templates in Ukrainian" 1 || ok "carousel templates in Ukrainian" 0
# the stand-in Cloudflare
( export ALPI_TEST_WRANGLER="$(cygpath -m "$PWD")/fake-wrangler.mjs" FAKE_CF="$H/cf" CLAUDECODE=1 AI_AGENT=claude; mkdir -p "$FAKE_CF"; C site publish s1 --done h1 > $O/publish.txt ); cat $O/publish.txt | head -20
grep -q "Опубліковано: https://" $O/publish.txt && ok "publish path" 1 || ok "publish path" 0
# the window: Sites, Templates, the site's page
shot() { "$X" --snapshot "$(cygpath -w "$PWD/$O/$1.png")" $GATE --size 1360x860 --wait $3 --eval "$2"; [ -s $O/$1.png ] && ok "window $1" 1 || ok "window $1" 0; }
shot sites "document.querySelector('[data-act=mode][data-v=sites]').click(); setTimeout(()=>{location.hash='#sdirs'},800)" 9
shot templates "document.querySelector('[data-act=mode][data-v=sites]').click(); setTimeout(()=>{[...document.querySelectorAll('button,a,[data-act=tab]')].filter(b=>b.textContent.trim()==='Шаблони'&&b.offsetParent)[0].click()},900)" 12
# the real wrangler: installs and starts its sign-in (port 8976 waits for the browser's «Allow»); nobody signs in here
C site publish s1 > $O/login.txt & P=$!; got=0; for i in $(seq 1 100); do netstat -an | grep -q ":8976 .*LISTEN" && { got=1; break; }; kill -0 $P 2>/dev/null || break; sleep 3; done
cat $O/login.txt | head -20; [ $got = 1 ] && ok "the real wrangler installs and waits for the Cloudflare sign-in" 1 || ok "the real wrangler installs and waits for the Cloudflare sign-in" 0
tasklist | grep -iE "msedge|chrome|firefox" | head -3; taskkill //F //IM node.exe >/dev/null 2>&1
echo "RESULT real-windows $N ok, $M bad"; [ $M = 0 ]
