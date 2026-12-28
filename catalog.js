/* the catalog — the library's memory. SQLite via better-sqlite3,
   cached by path + mtime so a rescan only listens to what changed. */
"use strict";
const Database = require("better-sqlite3");
const fs = require("node:fs");
const path = require("node:path");

const EXTS = new Set([".mp3", ".wav", ".flac", ".m4a", ".ogg", ".aac"]);

let db = null;

function open(userDataDir) {
  db = new Database(path.join(userDataDir, "catalog.db"));
  db.pragma("journal_mode = WAL");
  db.exec(`
    CREATE TABLE IF NOT EXISTS tracks(
      id INTEGER PRIMARY KEY,
      path TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      mtime INTEGER NOT NULL,
      size INTEGER,
      duration REAL,
      bpm REAL,
      key TEXT,
      grp TEXT NOT NULL DEFAULT 'UNS',
      error INTEGER NOT NULL DEFAULT 0,
      analyzed_at INTEGER
    );
    CREATE TABLE IF NOT EXISTS meta(k TEXT PRIMARY KEY, v TEXT);
  `);
  /* migration for catalogs created before v2.6 */
  try { db.exec("ALTER TABLE tracks ADD COLUMN size INTEGER"); } catch {}
}

function getFolder() {
  const r = db.prepare("SELECT v FROM meta WHERE k='musicFolder'").get();
  return r ? r.v : null;
}

function setFolder(folder) {
  db.prepare(
    "INSERT INTO meta(k,v) VALUES('musicFolder',?) " +
    "ON CONFLICT(k) DO UPDATE SET v=excluded.v"
  ).run(folder);
}

function walk(dir, out) {
  let entries;
  try { entries = fs.readdirSync(dir, { withFileTypes: true }); }
  catch { return out; }
  for (const e of entries) {
    if (e.name.startsWith(".")) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (e.isFile() && EXTS.has(path.extname(e.name).toLowerCase())) out.push(p);
  }
  return out;
}

function rows() {
  return db.prepare("SELECT * FROM tracks ORDER BY name COLLATE NOCASE").all();
}

/* reconcile the DB with the folder on disk. keeps analysis for unchanged
   files, queues new/modified ones, drops rows whose file is gone. a file
   that vanished while another appeared with the same (mtime,size) is a
   rename — analysis and taste tag travel with it. */
function sync() {
  const folder = getFolder();
  if (!folder) return { rows: [], toAnalyze: [] };
  /* if the folder itself is gone (moved? drive unplugged?), leave the
     catalog untouched — wiping it over a missing mount would be cruel. */
  let stat;
  try { stat = fs.statSync(folder); } catch { stat = null; }
  if (!stat || !stat.isDirectory()) {
    return { rows: rows(), toAnalyze: [], folderMissing: true };
  }
  const files = [];
  for (const p of walk(folder, [])) {
    try {
      const st = fs.statSync(p);
      files.push({
        path: p,
        name: path.basename(p).replace(/\.[^.]+$/, ""),
        mtime: Math.floor(st.mtimeMs),
        size: st.size,
      });
    } catch {}
  }
  const ins = db.prepare("INSERT INTO tracks(path,name,mtime,size) VALUES(?,?,?,?)");
  const reanalyze = db.prepare(
    "UPDATE tracks SET name=?, mtime=?, size=?, duration=NULL, bpm=NULL, key=NULL, error=0 WHERE id=?"
  );
  const move = db.prepare("UPDATE tracks SET path=?, name=? WHERE id=?");
  const backfill = db.prepare("UPDATE tracks SET size=? WHERE id=?");
  const del = db.prepare("DELETE FROM tracks WHERE id=?");
  db.transaction(() => {
    const known = new Map(db.prepare("SELECT * FROM tracks").all().map(r => [r.path, r]));
    const onDisk = new Set(files.map(f => f.path));
    /* rows whose file is gone vs files with no row — pair them by a
       unique (mtime,size) fingerprint to catch renames */
    const missing = [...known.values()].filter(r => !onDisk.has(r.path) && !fs.existsSync(r.path));
    const fresh = files.filter(f => !known.has(f.path));
    const fp = x => x.mtime + "|" + x.size;
    const uniqueBy = (arr) => {
      const m = new Map();
      for (const x of arr) m.set(fp(x), m.has(fp(x)) ? null : x);
      return m;
    };
    const missingFp = uniqueBy(missing.filter(r => r.size != null));
    const freshFp = uniqueBy(fresh);
    const renamed = new Set();
    for (const [key, row] of missingFp) {
      const file = freshFp.get(key);
      if (!row || !file) continue;
      move.run(file.path, file.name, row.id);
      renamed.add(file.path);
      missing.splice(missing.indexOf(row), 1);
    }
    for (const f of fresh) {
      if (!renamed.has(f.path)) ins.run(f.path, f.name, f.mtime, f.size);
    }
    for (const f of files) {
      const row = known.get(f.path);
      if (!row) continue;
      if (row.mtime !== f.mtime) reanalyze.run(f.name, f.mtime, f.size, row.id);
      else if (row.size == null) backfill.run(f.size, row.id);
    }
    for (const r of missing) del.run(r.id);
  })();
  const toAnalyze = db
    .prepare("SELECT id FROM tracks WHERE (bpm IS NULL OR key IS NULL) AND error=0")
    .all().map(r => r.id);
  return { rows: rows(), toAnalyze };
}

function saveAnalysis(id, res) {
  db.prepare(
    "UPDATE tracks SET duration=?, bpm=?, key=?, error=?, analyzed_at=strftime('%s','now') WHERE id=?"
  ).run(res.duration, res.bpm, res.key, res.error ? 1 : 0, id);
}

function setGroup(id, grp) {
  db.prepare("UPDATE tracks SET grp=? WHERE id=?").run(grp, id);
}

/* only serve files the catalog knows about — the renderer never
   gets arbitrary filesystem reads. */
function readTrackFile(p) {
  if (!db.prepare("SELECT 1 FROM tracks WHERE path=?").get(p)) {
    throw new Error("not a catalog track: " + p);
  }
  return fs.readFileSync(p);
}

module.exports = { open, getFolder, setFolder, sync, rows, saveAnalysis, setGroup, readTrackFile };
