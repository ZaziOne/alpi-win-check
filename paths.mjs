// how Claude Code starts a command on Windows: node → Git Bash -c -l "<command>"; the same through PowerShell and cmd. Old launcher beside the new one.
import { spawn, spawnSync, execSync } from 'node:child_process'; import path from 'node:path';
const BASH = 'C:\\Program Files\\Git\\bin\\bash.exe', d = path.resolve('app').replace(/\\/g, '/'); let bad = 0;
const say = (n, ok, x = '') => { if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${n} ${x}`); };
const via = { bash: c => spawnSync(BASH, ['-c', '-l', c], { encoding: 'utf8' }), 'bash+pipe': c => spawnSync(BASH, ['-c', '-l', c + ' | cat'], { encoding: 'utf8' }), powershell: c => spawnSync('powershell', ['-NoProfile', '-Command', '& ' + c], { encoding: 'utf8' }), cmd: c => spawnSync('cmd', ['/d', '/s', '/c', `"${c}"`], { encoding: 'utf8', windowsVerbatimArguments: true }) };
for (const exe of ['alpi-old', 'alpi']) for (const [k, f] of Object.entries(via)) { let n = 0; let codes = []; for (let i = 0; i < 5; i++) { const r = f(`"${d}/${exe}.exe" cli selftest`); if (/ALPI Autopilot 3/.test(r.stdout || '')) n++; codes.push(r.status); }
  if (exe === 'alpi') say(`${k}: 5 of 5 answered`, n === 5, `${n} [${codes}]`); else console.log(`info old launcher, ${k}: ${n} of 5 answered [${codes}]`); }
// Claude's process ends → a waiting `alpi cli wait` must end too
const count = () => (execSync('tasklist /fi "imagename eq alpi.exe" /nh').toString().match(/alpi\.exe/g) || []).length;
const nap = ms => new Promise(r => setTimeout(r, ms)), gate = process.env.GATE || '';
console.log('info wait says: ' + JSON.stringify((spawnSync(BASH, ['-c', '-l', `"${d}/alpi.exe" cli --brand main wait 0.05 --snapshot x ${gate}`], { encoding: 'utf8' }).stdout || '').slice(0, 160)));
const names = () => execSync('tasklist /nh').toString();
for (const exe of ['alpi-old', 'alpi']) {
  const kid = spawn(process.execPath, ['-e', `require('child_process').spawn(${JSON.stringify(BASH)},['-c','-l',${JSON.stringify(`"${d}/${exe}.exe" cli --brand main wait 5 --snapshot x ${gate}`)}]);setTimeout(()=>{},60000)`], { stdio: 'ignore' });
  const n = () => (names().match(new RegExp(`^${exe}\\.exe`, 'gm')) || []).length, ap = () => (names().match(/^ALPI Autopilot/gm) || []).length;
  await nap(9000); const a = n(), a2 = ap(); process.kill(kid.pid, 'SIGKILL'); await nap(4000); const b = n(), b2 = ap();
  const ok = a >= 1 && b === 0 && b2 === 0, x = `launcher ${a} → ${b}, app ${a2} → ${b2}`; if (exe === 'alpi') say('wait keeps running while Claude lives, ends with it', ok, x); else { console.log('info old launcher, wait: ' + x); execSync('taskkill /f /im alpi-old.exe 2>nul & exit 0'); }
}
process.exit(bad ? 1 : 0);
