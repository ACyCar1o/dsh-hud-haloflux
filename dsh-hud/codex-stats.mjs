import fs from 'node:fs';
import {join} from 'node:path';
import { codexHome } from './data-paths.mjs';
const root=codexHome, cache=new Map();
let last, stamp=0, refresh, day='';
function list(dir,out=[],depth=0){
 if(depth>4)return out;
 for(const f of fs.readdirSync(dir,{withFileTypes:true})){
  const path=join(dir,f.name);
  if(f.isDirectory())list(path,out,depth+1);
  else if(/^rollout-.*\.jsonl$/.test(f.name)&&f.isFile())out.push(path);
 }return out;
}
// Keep the file catalogue between polls. Still stat known files so resumed
// sessions in older directories are picked up, even after a missed event.
const sessionDir=join(root,'sessions');
let catalogue=[], scanAt=0, dirty=true, watcher;
function sessionFiles(){
 if(!watcher){
  try{
   watcher=fs.watch(sessionDir,{recursive:true,persistent:false},(kind,file)=>{
    if(kind==='rename'||!file)dirty=true;
   });
   watcher.on('error',()=>{watcher?.close();watcher=null;dirty=true});
  }catch{} // No recursive watch support: fall back to the original scan.
 }
 if(dirty||!watcher||Date.now()-scanAt>=30000){
  catalogue=list(sessionDir);
  const active=new Set(catalogue);
  for(const path of cache.keys())if(!active.has(path))cache.delete(path);
  dirty=false; scanAt=Date.now();
 }
 return catalogue;
}
let indexKey='', indexTitles=new Map();
function getTitles(){
 const path=join(root,'session_index.jsonl');
 try{
  const stat=fs.statSync(path);
  const key=[stat.ino,stat.size,stat.mtimeMs].join(':');
  if(indexKey!==key){
   const next=new Map();
   for(const line of fs.readFileSync(path,'utf8').split('\n')){
    try{const x=JSON.parse(line);if(x.thread_name)next.set(x.id,x.thread_name)}catch{}
   }
   indexTitles=next;indexKey=key;
  }
  return indexTitles;
 }catch{return new Map()}
}
async function read(path,size,start){
 let x=cache.get(path);
 if(!x||x.pos>size)x={pos:0,id:path.split('rollout-').pop().slice(20,56),events:[],model:'',modelTime:0};
 if(x.pos===size)return;
 let tail='',skip=false;
 const stream=fs.createReadStream(path,{start:x.pos,end:size-1,encoding:'utf8',highWaterMark:262144});
 for await(const data of stream){
  const parts=(tail+data).split('\n');tail=parts.pop();
  for(const line of parts){
   if(skip){skip=false;continue}
   if(!/session_meta|token_count|task_started|task_complete|turn_aborted|function_call|custom_tool_call|thread_settings|turn_context|agent_message/.test(line))continue;
   let e;try{e=JSON.parse(line)}catch{continue}
   const p=e.payload||{},t=Date.parse(e.timestamp);
   if(e.type==='session_meta'&&p.id)x.id=p.id;
   if(p.model&&t>=x.modelTime){x.model=p.model;x.modelTime=t}
   if(!(t>=start))continue;
   if(e.type==='event_msg'&&p.type==='token_count'&&p.info?.last_token_usage){
    const lim=p.rate_limits;
    x.events.push({t,k:'usage',u:p.info.last_token_usage,sum:p.info.total_token_usage?.total_tokens,win:p.info.model_context_window,limits:lim?.limit_id==='codex'?[lim.primary,lim.secondary].filter(Boolean).map(a=>({used:a.used_percent,minutes:a.window_minutes,reset:a.resets_at})):[]});
   }else if(e.type==='response_item'&&['function_call','custom_tool_call','tool_call'].includes(p.type)){
    x.events.push({t,k:'tool',name:String(p.name||'tool').slice(0,45),id:p.call_id});
   }else if(e.type==='event_msg'&&['task_started','task_complete','turn_aborted','agent_message'].includes(p.type))x.events.push({t,k:p.type});
  }
  if(tail.length>2000000){tail='';skip=true}
 }
 x.pos=skip?size:size-Buffer.byteLength(tail);cache.set(path,x);
}
async function update(){
 const start=new Date().setHours(0,0,0,0);
 if(day!==start){cache.clear();day=start}
 const groups=new Map();
 let missed=0;
 for(const path of sessionFiles()){
  try{
   const st=fs.statSync(path);if(st.mtimeMs<start||!st.size)continue;
   await read(path,st.size,start);
   const x=cache.get(path);if(!x?.events.length)continue;
   let g=groups.get(x.id)||{events:[],modelTime:0};
   if(x.modelTime>g.modelTime){g.model=x.model;g.modelTime=x.modelTime}
   g.events=g.events.concat(x.events);groups.set(x.id,g);
  }catch{missed++}
 }
 const titles=getTitles();
 let db;
 try{const {DatabaseSync}=await import('node:sqlite');db=new DatabaseSync(join(root,'state_5.sqlite'),{readOnly:true})}catch{}
 const total={tokens:0,input:0,cached:0,output:0,reasoning:0,tools:0,turns:0,samples:0},sessions=[],recent=[],seen=new Set();
 let limits=[],quotaAt=0;
 for(const [id,g] of groups){
  let title=titles.get(id);
  if(!title&&db)try{title=db.prepare('SELECT title FROM threads WHERE id=?').get(id)?.title}catch{}
  const row={id,title:String(title||'会话 '+id.slice(0,8)).split('## My request:').pop().trim().split('\n')[0].slice(0,55),model:g.model||'Codex',tokens:0,tools:0,turns:0,at:0};
  for(const e of g.events.sort((a,b)=>a.t-b.t)){
   row.at=e.t;
   if(e.k==='usage'){
    if(e.limits.length&&e.t>quotaAt){limits=e.limits;quotaAt=e.t}
    const k=id+':'+(e.sum??e.t);if(seen.has(k))continue;seen.add(k);
    const u=e.u;
    total.samples++;total.tokens+=u.total_tokens||0;row.tokens+=u.total_tokens||0;
    total.input+=u.input_tokens||0;total.cached+=u.cached_input_tokens||0;total.output+=u.output_tokens||0;total.reasoning+=u.reasoning_output_tokens||0;
    row.context=e.win?Math.round(100*u.total_tokens/e.win):null;
   }else if(e.k==='tool'){
    if(e.id&&seen.has(e.id))continue;if(e.id)seen.add(e.id);
    row.tools++;total.tools++;row.tool=e.name;recent.push({time:e.t,name:e.name});row.state='工具调用';
   }else if(e.k==='task_started'){row.turns++;total.turns++;row.state='处理中'}
   else if(e.k==='agent_message')row.state='输出中';
   else row.state='已结束';
  }
  sessions.push(row);
 }
 db?.close();
 const counts=new Map();
 for(const a of recent)counts.set(a.name,(counts.get(a.name)||0)+1);
 last={counts:Object.fromEntries(counts),minute:recent.filter(a=>a.time>Date.now()-60000).map(a=>a.time),at:Date.now(),total,sessions:sessions.sort((a,b)=>b.at-a.at),limits,quotaAt,missed,recent:recent.sort((a,b)=>b.time-a.time).slice(0,10)};
 stamp=Date.now();return last;
}
export function codexStats(){
 if(last&&Date.now()-stamp<2400)return last;
 return refresh??=update().finally(()=>refresh=null);
}

