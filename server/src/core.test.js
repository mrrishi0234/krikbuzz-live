import test from 'node:test';
import assert from 'node:assert/strict';
import { moderate, answerQuestion } from './ai.js';
import { db } from './db.js';
test('moderation allows ordinary fan chat',async()=>assert.equal(await moderate('What a great cover drive!'),true));
test('moderation blocks explicit abuse',async()=>assert.equal(await moderate('fuck you'),false));
test('Ask the match refuses unsupported questions',async()=>{const id='test-empty';db.prepare('INSERT OR IGNORE INTO matches(id,team_a,team_b,status) VALUES(?,?,?,?)').run(id,'A','B','live');const answer=await answerQuestion(id,'What is the weather?');assert.match(answer,/not enough match data/i);});
