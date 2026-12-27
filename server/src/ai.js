import { db } from './db.js';
const bucketRuns={ '0-5':[0,1,2,3,4,5], '6-10':[6,7,8,9,10], '11+':[11,12,13,14,15,16,17,18,19,20] };
export async function makeCommentary(ball){
 const line=`${ball.batter} ${ball.runs===0?'keeps it out':`collects ${ball.runs} run${ball.runs===1?'':'s'}`}${ball.wicket?' — WICKET!':''}${ball.extra_type?`, ${ball.extra_type}`:''}.`;
 const key=process.env.GROQ_API_KEY; if(!key) return line;
 try { const r=await fetch('https://api.groq.com/openai/v1/chat/completions',{method:'POST',headers:{Authorization:`Bearer ${key}`,'Content-Type':'application/json'},body:JSON.stringify({model:process.env.GROQ_MODEL||'llama-3.3-70b-versatile',temperature:.35,max_tokens:55,messages:[{role:'system',content:'Write one concise, factual cricket commentary line. Use only supplied facts. Do not infer match context, emotion, records or statistics.'},{role:'user',content:JSON.stringify({batter:ball.batter,bowler:ball.bowler,runs:ball.runs,wicket:!!ball.wicket,extras:ball.extras,extra_type:ball.extra_type})}]})}); if(!r.ok) return line; const j=await r.json(); return j.choices?.[0]?.message?.content?.trim()||line; } catch{return line;}
}
export async function moderate(text){const blocked=[/\b(kill yourself|kys|n[i1]gg[ae]r|f[a@]gg[o0]t)\b/i,/\b(fuck you|motherfucker)\b/i];if(blocked.some(x=>x.test(text)))return false;const key=process.env.GROQ_API_KEY;if(!key)return true;try{const r=await fetch('https://api.groq.com/openai/v1/chat/completions',{method:'POST',headers:{Authorization:`Bearer ${key}`,'Content-Type':'application/json'},body:JSON.stringify({model:process.env.GROQ_MODEL||'llama-3.3-70b-versatile',temperature:0,max_tokens:8,messages:[{role:'system',content:'Classify whether this short public cricket fan chat message contains targeted harassment, hate, threats, sexual abuse or severe profanity. Reply with only SAFE or BLOCK.'},{role:'user',content:text}]})});if(!r.ok)return true;const j=await r.json();return !/\bBLOCK\b/i.test(j.choices?.[0]?.message?.content||'');}catch{return true;}}
export async function answerQuestion(matchId,question){
 const q=question.toLowerCase();
 const balls=db.prepare('SELECT * FROM balls WHERE match_id=? ORDER BY seq').all(matchId);
 if(!balls.length) return 'There is not enough match data yet to answer that.';
 const totals=balls.reduce((a,b)=>{a.runs+=b.runs+b.extras;a.wickets+=b.wicket;return a},{runs:0,wickets:0});
 if(/top scorer|most runs|highest scorer/.test(q)){const rows={}; for(const b of balls) rows[b.batter]=(rows[b.batter]||0)+b.runs; const [name,runs]=Object.entries(rows).sort((a,b)=>b[1]-a[1])[0]||[]; return name?`${name} is the top scorer in the stored demo data with ${runs} runs.`:'No batter score is available yet.';}
 if(/total|score|how many runs/.test(q)) return `The stored match data shows ${totals.runs} runs and ${totals.wickets} wickets.`;
 if(/wicket/.test(q)) return `The stored match data shows ${totals.wickets} wicket${totals.wickets===1?'':'s'}.`;
 if(/overs?/.test(q)){const legal=balls.filter(b=>b.legal).length;return `The stored match data contains ${Math.floor(legal/6)}.${legal%6} overs.`;}
 return 'I can answer questions about the stored score, total runs, wickets, overs and top scorer. This question is not covered by the available match data.';
}
export function scorePredictions(matchId,innings,over,runs){const actual=runs<=5?'0-5':runs<=10?'6-10':'11+'; const order=['0-5','6-10','11+']; const rows=db.prepare('SELECT id,bucket FROM predictions WHERE match_id=? AND innings=? AND over=? AND scored=0').all(matchId,innings,over); const update=db.prepare('UPDATE predictions SET points=?,scored=1 WHERE id=?'); for(const row of rows){const distance=Math.abs(order.indexOf(row.bucket)-order.indexOf(actual));update.run(distance===0?10:distance===1?3:0,row.id);}}
