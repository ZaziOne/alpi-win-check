#!/usr/bin/env node
// A stand-in for Cloudflare's wrangler (sites.sh, `ALPI cli site publish`, 18.12): plays an account that signs in once, a project that is
// created once, a deploy. It writes what it was asked into $FAKE_CF/calls.log, so the test can check the order and the arguments.
import fs from 'node:fs'; import path from 'node:path';
const D = process.env.FAKE_CF, a = process.argv.slice(2), log = s => fs.appendFileSync(path.join(D, 'calls.log'), s + '\n');
// the real wrangler 4.17x turns a new Pages project into a Worker when it sees an AI agent in its environment (18.12): log it, so the test can say so
const agent = ['CLAUDECODE', 'AI_AGENT', 'AGENT', 'CURSOR_TRACE_ID', 'GEMINI_CLI', 'CODEX_THREAD_ID'].filter(k => process.env[k]);
fs.mkdirSync(D, { recursive: true }); log(a.join(' ') + (process.env.CLOUDFLARE_ACCOUNT_ID ? ` [acc ${process.env.CLOUDFLARE_ACCOUNT_ID}]` : '') + (agent.length ? ` [agent ${agent.join(',')}]` : ''));
const logged = () => fs.existsSync(path.join(D, 'logged')), projs = () => { try { return JSON.parse(fs.readFileSync(path.join(D, 'projects.json'), 'utf8')); } catch { return []; } };
if (a[0] === 'whoami') { if (!logged()) { console.log('{"loggedIn":false}'); process.exit(1); }
  console.log(JSON.stringify({ loggedIn: true, authType: 'OAuth Token', email: 'test@example.com', accounts: [{ id: 'acc0123456789abcdef0123456789ab', name: 'Test' }] })); }
else if (a[0] === 'login') { console.log('Attempting to login via OAuth...\nSuccessfully logged in.'); fs.writeFileSync(path.join(D, 'logged'), '1'); }
else if (a[0] === 'pages' && a[1] === 'project' && a[2] === 'create') { const n = a[3], p = projs();
  if (p.includes(n) || n === (process.env.FAKE_CF_TAKEN || '')) { console.error(`✘ [ERROR] A request to the Cloudflare API failed. A project with this name already exists. [code: 8000002]`); process.exit(1); }
  fs.writeFileSync(path.join(D, 'projects.json'), JSON.stringify([...p, n]));
  console.log(`✨ Successfully created the '${n}' project. It will be available at https://${n}.pages.dev/ once you create your first deployment.`); }
else if (a[0] === 'pages' && a[1] === 'deploy') { const dir = a[2], n = a[a.indexOf('--project-name') + 1];
  if (!fs.existsSync(path.join(dir, 'index.html'))) { console.error('no index.html'); process.exit(1); }
  fs.cpSync(dir, path.join(D, 'deployed', n), { recursive: true });
  console.log(`Uploading... (1/1)\n✨ Success! Uploaded 1 files\n✨ Deployment complete! Take a peek over at https://a1b2c3d4.${n}.pages.dev`); }
else { console.error('fake wrangler: unknown ' + a.join(' ')); process.exit(1); }
