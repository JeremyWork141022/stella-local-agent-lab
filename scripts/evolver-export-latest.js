#!/usr/bin/env node
const fs=require('fs');
const stateFile='/Users/stella/.openclaw/workspace/memory/evolution/evolution_solidify_state.json';
const candFile='/Users/stella/.openclaw/workspace/skills/evolver/assets/gep/candidates.jsonl';
const suggFile='/Users/stella/.openclaw/workspace/logs/evolver-daily-suggestions.md';
const rankFile='/Users/stella/.openclaw/workspace/logs/evolver-daily-ranked.md';
if(!fs.existsSync(stateFile)||!fs.existsSync(candFile)) process.exit(0);
const state=JSON.parse(fs.readFileSync(stateFile,'utf8'));
const createdAt=state?.last_run?.created_at; if(!createdAt) process.exit(0);
const ts=new Date(createdAt).getTime();
const rows=fs.readFileSync(candFile,'utf8').split('\n').filter(Boolean).map(l=>{try{return JSON.parse(l)}catch{return null}}).filter(Boolean);
const list=rows.filter(r=>new Date(r.created_at||0).getTime()>=ts-10000);
const uniq=[...new Map(list.map(x=>[x.id,x])).values()]; if(!uniq.length) process.exit(0);
const score=(c)=>{const e=((c.shape?.evidence||'').match(/Observed\s+(\d+)/i)||[])[1]; const ec=e?Number(e):1; const rc=(c.shape?.failure_points||'').split(',').map(s=>s.trim()).filter(Boolean).length; return {ec,rc,s:ec*2+rc};};
const scored=uniq.map(c=>({c,...score(c)})).sort((a,b)=>b.s-a.s);
let s=`## ${createdAt}\n`; for(const x of scored){const c=x.c;s+=`- ${c.id}: ${c.title}\n  - input: ${c.shape?.input||'n/a'}\n  - output: ${c.shape?.output||'n/a'}\n  - invariants: ${c.shape?.invariants||'n/a'}\n  - params: ${c.shape?.params||'n/a'}\n  - failure_points: ${c.shape?.failure_points||'n/a'}\n  - evidence: ${c.shape?.evidence||'n/a'}\n\n`;}
fs.appendFileSync(suggFile,s);
let r=`## ${createdAt}\n\n### Ranked shortlist (auto)\n`; scored.forEach((x,i)=>{const p=x.s>=8?'High':x.s>=5?'Medium':'Low'; r+=`${i+1}. **${x.c.id}: ${x.c.title}**\n   - Priority: **${p}** (score ${x.s})\n   - Evidence count: ${x.ec}\n   - Risk markers: ${x.rc}\n`;}); r+='\n'; fs.appendFileSync(rankFile,r);
