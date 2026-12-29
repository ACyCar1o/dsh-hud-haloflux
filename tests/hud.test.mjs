import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {createServer} from 'node:net';
import {tmpdir} from 'node:os';
import {join, resolve} from 'node:path';
import {mkdtempSync, mkdirSync, readFileSync, appendFileSync, writeFileSync, rmSync} from 'node:fs';
import {zstdCompressSync} from 'node:zlib';
import {setTimeout as wait} from 'node:timers/promises';

for (const custom of [false,true]) test((custom?'custom ':'default ')+'isolated HUD: append, partial frames, split telemetry and version', {timeout:20000}, async t=>{
  const root=resolve(import.meta.dirname,'..');
  const home=mkdtempSync(join(tmpdir(),'hud-test-'));
  const dirs={HUD_DSH_HOME:'',CODEX_HOME:'',HUD_WORKBUDDY_HOME:'',CLAUDE_CONFIG_DIR:''};
  if(custom) for(const k in dirs) dirs[k]=join(home,'自定义 '+k);
  const data=join(dirs.HUD_DSH_HOME||join(home,'.dsh'),'sessions','demo','session-test');
  mkdirSync(data,{recursive:true});
  mkdirSync(join(dirs.CODEX_HOME||join(home,'.codex'),'sessions'),{recursive:true});
  const log=join(data,'session.001.jsonl.zstd');
  const frame=zstdCompressSync(JSON.stringify({type:'turn/start',time:Date.now()})+'\n');
  writeFileSync(log,frame);
  const probe=createServer().listen(0,'127.0.0.1');
  await once(probe,'listening');
  const port=probe.address().port;
  await new Promise(done=>probe.close(done));
  const child=spawn(process.execPath,[join(root,'dsh-hud','server.mjs'),root],{
    env:{...process.env,...dirs,USERPROFILE:home,HOME:home,HUD_PORT:String(port)},windowsHide:true
  });
  t.after(async()=>{
    if(child.exitCode===null && !child.signalCode){const done=once(child,'close');child.kill();await done}
    rmSync(home,{recursive:true,force:true,maxRetries:4});
  });
  await once(child.stdout,'data');
  const get=async path=>{
    const response=await fetch('http://127.0.0.1:'+port+path,{signal:AbortSignal.timeout(3000)});
    assert.equal(response.status,200);
    return response.json();
  };
  const stats=await get('/stats');
  assert.equal(stats.pid,child.pid);
  assert.equal(stats.version,readFileSync(join(root,'VERSION'),'utf8').trim());
  const turns=async()=> (await get('/shared-stats')).ds.sessions[0].turns;
  assert.equal(await turns(),1);
  appendFileSync(log,frame.subarray(0,9));
  await wait(800);
  assert.equal(await turns(),1);
  appendFileSync(log,frame.subarray(9));
  await wait(900);
  assert.equal(await turns(),2);
  await get('/debug/state?fps=28');
  assert.equal((await get('/stats')).canvasFps,null);
  await get('/debug/state?fps=0&cardFps=27&wall=1');
  const paused=await get('/stats');
  assert.equal(paused.cardFps,27);
  assert.equal(paused.canvasFps,0);
  assert.ok(paused.wallSampleAt);
});
