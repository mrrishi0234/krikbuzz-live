import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';
const dir=path.resolve('data'); fs.mkdirSync(dir,{recursive:true});
export const db=new Database(path.join(dir,'krikbuzz.sqlite'));
db.pragma('journal_mode = WAL'); db.pragma('foreign_keys = ON');
db.exec(`
CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY AUTOINCREMENT,email TEXT UNIQUE NOT NULL,password TEXT NOT NULL,name TEXT NOT NULL,role TEXT NOT NULL DEFAULT 'fan',created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS matches(id TEXT PRIMARY KEY,team_a TEXT NOT NULL,team_b TEXT NOT NULL,status TEXT NOT NULL DEFAULT 'live',innings INTEGER NOT NULL DEFAULT 1,created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS balls(id INTEGER PRIMARY KEY AUTOINCREMENT,match_id TEXT NOT NULL,seq INTEGER NOT NULL,innings INTEGER NOT NULL,over_number INTEGER NOT NULL,ball_number INTEGER NOT NULL,batter TEXT NOT NULL,bowler TEXT NOT NULL,runs INTEGER NOT NULL,extras INTEGER NOT NULL DEFAULT 0,extra_type TEXT, wicket INTEGER NOT NULL DEFAULT 0,legal INTEGER NOT NULL DEFAULT 1,commentary TEXT,created_at TEXT DEFAULT CURRENT_TIMESTAMP,UNIQUE(match_id,seq),FOREIGN KEY(match_id) REFERENCES matches(id));
CREATE TABLE IF NOT EXISTS predictions(id INTEGER PRIMARY KEY AUTOINCREMENT,user_id INTEGER NOT NULL,match_id TEXT NOT NULL,innings INTEGER NOT NULL,over INTEGER NOT NULL,bucket TEXT NOT NULL,points INTEGER NOT NULL DEFAULT 0,scored INTEGER NOT NULL DEFAULT 0,UNIQUE(user_id,match_id,innings,over),FOREIGN KEY(user_id) REFERENCES users(id));
CREATE TABLE IF NOT EXISTS chat(id INTEGER PRIMARY KEY AUTOINCREMENT,user_id INTEGER NOT NULL,match_id TEXT NOT NULL,text TEXT NOT NULL,created_at TEXT DEFAULT CURRENT_TIMESTAMP,FOREIGN KEY(user_id) REFERENCES users(id));
`);
const count=db.prepare('SELECT COUNT(*) n FROM matches WHERE id=?').get('demo').n;
if(!count) db.prepare('INSERT INTO matches(id,team_a,team_b,status) VALUES(?,?,?,?)').run('demo','IND','AUS','live');
