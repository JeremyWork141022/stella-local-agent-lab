#!/usr/bin/env node
const fs=require('fs'); const path=require('path');
const dir='/Users/stella/.openclaw/agents/main/sessions'; const out='/Users/stella/.openclaw/workspace/logs/exec-hygiene-report.md';
if(!fs.existsSync(dir)) process.exit(0);
const file=fs.readdirSync(dir).filter(f=>f.endsWith('.jsonl')&&!f.endsWith('.lock')).map(f=>({f,t:fs.statSync(path.join(dir,f)).mtimeMs})).sort((a,b)=>b.t-a.t)[0]; if(!file) process.exit(0);
let m={tool:0,exec:0,proc:0,poll:0};
for(const l of fs.readFileSync(path.join(dir,file.f),'utf8').split('\n')){if(!l) continue; let o; try{o=JSON.parse(l)}catch{continue}; const arr=o?.message?.content; if(!Array.isArray(arr)) continue; for(const c of arr){if(c?.type!=='toolCall') continue; m.tool++; if(c.name==='exec') m.exec++; if(c.name==='process'){m.proc++; const a=c?.arguments?.action||c?.input?.action; if(a==='poll') m.poll++;}}}
const flags=[]; if(m.exec>=8) flags.push('high_exec_volume'); if(m.poll>=4) flags.push('polling_too_frequent'); if(m.proc&&m.poll/m.proc>=0.75&&m.proc>=4) flags.push('poll_dominant_process_usage');
const risk=flags.length>=3?'HIGH':flags.length?'MEDIUM':'LOW';
fs.appendFileSync(out,`## ${new Date().toISOString()}\n- Session file: ${file.f}\n- Tool calls: ${m.tool}\n- exec calls: ${m.exec}\n- process calls: ${m.proc}\n- process poll calls: ${m.poll}\n- Risk: **${risk}**\n- Flags: ${flags.join(', ')||'none'}\n\n`);
