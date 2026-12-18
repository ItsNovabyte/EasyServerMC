// EasyServerMC (ESMC) v6 - core server manager (no Electron dependency, headless-testable)
const fs = require('fs');
const path = require('path');
const os = require('os');
const https = require('https');
const http = require('http');
const zlib = require('zlib');
const crypto = require('crypto');
const { spawn, execFile } = require('child_process');
const { StringDecoder } = require('string_decoder');

const FALLBACK_VERSIONS = ['1.21.4','1.21.3','1.21.1','1.21','1.20.6','1.20.4','1.20.1','1.19.4'];
const isWin = process.platform === 'win32';

async function httpGetJson(url, tries = 3) {
  let lastErr;
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': 'EasyServerMC/6.0' }, signal: AbortSignal.timeout(60000) });
      if (!res.ok) throw new Error('HTTP ' + res.status + ' for ' + url);
      return await res.json();
    } catch (e) { lastErr = e; await new Promise(r => setTimeout(r, 1500 * (i + 1))); }
  }
  throw lastErr;
}

async function downloadFile(url, dest, onProgress, tries = 3, opts = {}) {
  let lastErr;
  for (let i = 0; i < tries; i++) {
    const tmp = dest + '.part';
    let out = null, reader = null, outErr = null;
    try {
      const res = await fetch(url, { headers: { 'User-Agent': 'EasyServerMC/6.0' }, redirect: 'follow',
        signal: AbortSignal.timeout(30 * 60 * 1000) });
      if (!res.ok || !res.body) throw new Error('Download HTTP ' + res.status + ': ' + url);
      const total = parseInt(res.headers.get('content-length') || '0', 10);
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      out = fs.createWriteStream(tmp);
      out.on('error', e => { outErr = e; });
      const hash = opts.sha256 ? crypto.createHash('sha256') : (opts.sha1 ? crypto.createHash('sha1') : null);
      let done = 0; reader = res.body.getReader();
      for (;;) {
        if (outErr) throw outErr;
        let timer;
        const chunk = await Promise.race([reader.read(),
          new Promise((_, rej) => { timer = setTimeout(() => rej(new Error('Download haengt (60s keine Daten) / stalled: ' + url)), 60000); })])
          .finally(() => clearTimeout(timer));
        if (chunk.done) break;
        done += chunk.value.length;
        if (hash) hash.update(chunk.value);
        if (onProgress && total) onProgress(Math.min(100, Math.round(done / total * 100)));
        if (!out.write(Buffer.from(chunk.value))) await new Promise(r => out.once('drain', r));
      }
      await new Promise((res2, rej) => out.end(err => err || outErr ? rej(err || outErr) : res2()));
      out = null;
      if (total && done !== total) throw new Error(`Download unvollstaendig / incomplete: ${done}/${total} Bytes`);
      if (opts.minBytes && done < opts.minBytes) throw new Error(`Download zu klein / too small: ${done} Bytes`);
      if (hash) {
        const got = hash.digest('hex').toLowerCase();
        const want = String(opts.sha256 || opts.sha1).toLowerCase();
        if (got !== want) throw new Error('Download-Pruefsumme falsch / checksum mismatch');
      }
      if (opts.zipMagic && !isValidJar(tmp, 1)) throw new Error('Download ist keine gueltige JAR/ZIP-Datei / not a valid jar');
      fs.renameSync(tmp, dest);
      return dest;
    } catch (e) {
      lastErr = e;
      try { if (reader) await reader.cancel(); } catch {}
      try { if (out) out.destroy(); } catch {}
      await new Promise(r => setTimeout(r, 150));
      try { fs.rmSync(tmp, { force: true }); } catch {}
      if (i < tries - 1) await new Promise(r => setTimeout(r, 2000 * (i + 1)));
    }
  }
  throw lastErr;
}
function isValidJar(file, minBytes = 100000) {
  try {
    const st = fs.statSync(file);
    if (st.size < minBytes) return false;
    const fd = fs.openSync(file, 'r'); const head = Buffer.alloc(2);
    fs.readSync(fd, head, 0, 2, 0);
    if (head[0] !== 0x50 || head[1] !== 0x4b) { fs.closeSync(fd); return false; }
    const tailLen = Math.min(st.size, 65558);
    const tail = Buffer.alloc(tailLen);
    fs.readSync(fd, tail, 0, tailLen, st.size - tailLen); fs.closeSync(fd);
    for (let i = tailLen - 22; i >= 0; i--) if (tail.readUInt32LE(i) === 0x06054b50) return true;
    return false;
  } catch { return false; }
}

// --- ZIP writer (deflate, streamed per file) + reader (central directory) ---
const CRC_TABLE = (() => { const t = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(buf) { let c = 0xFFFFFFFF; for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
// files: [{name, full}] (read from disk) or [{name, data:Buffer}]
async function zipStore(files, dest) {
  if (files.length > 65000) throw new Error('Zu viele Dateien fuer ZIP-Backup (>65000)');
  const fd = fs.openSync(dest + '.part', 'w');
  const central = []; let offset = 0;
  try {
    for (const f of files) {
      await new Promise(r => setImmediate(r));
      const raw = f.data || fs.readFileSync(f.full);
      if (raw.length > 0xFFFFFF00) throw new Error('Datei zu gross fuer Backup: ' + f.name);
      const comp = zlib.deflateRawSync(raw, { level: 6 });
      const useComp = comp.length < raw.length;
      const body = useComp ? comp : raw;
      const nameBuf = Buffer.from(f.name.replace(/\\/g, '/'), 'utf8');
      const crc = crc32(raw);
      const local = Buffer.alloc(30);
      local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(20, 4); local.writeUInt16LE(0x800, 6);
      local.writeUInt16LE(useComp ? 8 : 0, 8); local.writeUInt32LE(crc, 14);
      local.writeUInt32LE(body.length, 18); local.writeUInt32LE(raw.length, 22);
      local.writeUInt16LE(nameBuf.length, 26);
      fs.writeSync(fd, local); fs.writeSync(fd, nameBuf); fs.writeSync(fd, body);
      const cen = Buffer.alloc(46);
      cen.writeUInt32LE(0x02014b50, 0); cen.writeUInt16LE(20, 4); cen.writeUInt16LE(20, 6);
      cen.writeUInt16LE(0x800, 8); cen.writeUInt16LE(useComp ? 8 : 0, 10);
      cen.writeUInt32LE(crc, 16); cen.writeUInt32LE(body.length, 20); cen.writeUInt32LE(raw.length, 24);
      cen.writeUInt16LE(nameBuf.length, 28); cen.writeUInt32LE(offset, 42);
      central.push(cen, nameBuf);
      offset += 30 + nameBuf.length + body.length;
      if (offset > 0xFFFFFF00) throw new Error('Backup zu gross (>4 GB) / backup too large');
    }
    const cenBuf = Buffer.concat(central);
    const end = Buffer.alloc(22);
    end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(files.length, 8); end.writeUInt16LE(files.length, 10);
    end.writeUInt32LE(cenBuf.length, 12); end.writeUInt32LE(offset, 16);
    fs.writeSync(fd, cenBuf); fs.writeSync(fd, end);
    fs.fsyncSync(fd);
  } catch (e) { try { fs.closeSync(fd); } catch {} try { fs.rmSync(dest + '.part', { force: true }); } catch {} throw e; }
  fs.closeSync(fd);
  fs.renameSync(dest + '.part', dest);
}
function readZipEntries(zipPath) {
  const fd = fs.openSync(zipPath, 'r');
  try {
    const size = fs.fstatSync(fd).size;
    if (size < 22) throw new Error('Ungueltiges Backup (kein ZIP) / invalid zip');
    const tailLen = Math.min(size, 22 + 65536);
    const tail = Buffer.alloc(tailLen);
    fs.readSync(fd, tail, 0, tailLen, size - tailLen);
    let eocd = -1;
    for (let i = tailLen - 22; i >= 0; i--) if (tail.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
    if (eocd < 0) throw new Error('Ungueltiges Backup (kein ZIP) / invalid zip');
    const count = tail.readUInt16LE(eocd + 10);
    const cdSize = tail.readUInt32LE(eocd + 12);
    let pos = tail.readUInt32LE(eocd + 16);
    if (count === 0xffff || cdSize === 0xffffffff || pos === 0xffffffff)
      throw new Error('Backup zu gross (ZIP64 wird nicht unterstuetzt) / zip64 not supported');
    const entries = [];
    for (let n = 0; n < count; n++) {
      const head = Buffer.alloc(46);
      if (fs.readSync(fd, head, 0, 46, pos) < 46 || head.readUInt32LE(0) !== 0x02014b50)
        throw new Error('Backup beschaedigt / corrupt zip');
      const method = head.readUInt16LE(10), crc = head.readUInt32LE(16);
      const compSize = head.readUInt32LE(20);
      const nameLen = head.readUInt16LE(28), extraLen = head.readUInt16LE(30), commentLen = head.readUInt16LE(32);
      const localOff = head.readUInt32LE(42);
      const nameBuf = Buffer.alloc(nameLen);
      fs.readSync(fd, nameBuf, 0, nameLen, pos + 46);
      entries.push({ name: nameBuf.toString('utf8'), method, crc, compSize, localOff });
      pos += 46 + nameLen + extraLen + commentLen;
    }
    return entries;
  } finally { fs.closeSync(fd); }
}
function readZipEntryData(fd, e) {
  const lh = Buffer.alloc(30);
  if (fs.readSync(fd, lh, 0, 30, e.localOff) < 30 || lh.readUInt32LE(0) !== 0x04034b50)
    throw new Error('Backup beschaedigt / corrupt zip');
  const dataStart = e.localOff + 30 + lh.readUInt16LE(26) + lh.readUInt16LE(28);
  const comp = Buffer.alloc(e.compSize);
  let off = 0;
  while (off < e.compSize) {
    const got = fs.readSync(fd, comp, off, e.compSize - off, dataStart + off);
    if (!got) throw new Error('Backup beschaedigt (zu kurz) / corrupt zip');
    off += got;
  }
  let data;
  if (e.method === 8) data = zlib.inflateRawSync(comp);
  else if (e.method === 0) data = comp;
  else throw new Error('Backup: unbekannte Kompression ' + e.method);
  if (crc32(data) !== e.crc) throw new Error('Backup beschaedigt (CRC): ' + e.name);
  return data;
}
async function unzipTo(zipPath, destDir) {
  const entries = readZipEntries(zipPath);
  const planned = [];
  for (const e of entries) {
    if (e.name.endsWith('/')) continue;
    const norm = e.name.replace(/\\/g, '/');
    if (!norm || norm.startsWith('/') || /^[a-zA-Z]:/.test(norm) || norm.split('/').includes('..'))
      throw new Error('Backup enthaelt unsicheren Pfad: ' + e.name);
    planned.push({ e, out: path.join(destDir, norm) });
  }
  if (!planned.length) throw new Error('Backup ist leer / backup is empty');
  const fd = fs.openSync(zipPath, 'r');
  try {
    // pass 1: validate CRC of everything before writing anything
    for (const pl of planned) { readZipEntryData(fd, pl.e); await new Promise(r => setImmediate(r)); }
    // pass 2: write file by file
    for (const pl of planned) {
      await new Promise(r => setImmediate(r));
      const data = readZipEntryData(fd, pl.e);
      fs.mkdirSync(path.dirname(pl.out), { recursive: true });
      fs.writeFileSync(pl.out, data);
    }
  } finally { fs.closeSync(fd); }
  return planned.length;
}
function walkFiles(dir, base, out, skip) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name); const rel = path.relative(base, full);
    if (skip && skip(rel, e)) continue;
    if (e.isDirectory()) walkFiles(full, base, out, skip);
    else if (e.isFile()) {
      let size = 0; try { size = fs.statSync(full).size; } catch {}
      out.push({ name: rel, full, size });
    }
  }
  return out;
}

function javaProxyArgs() {
  const proxy = process.env.HTTPS_PROXY || process.env.https_proxy || process.env.HTTP_PROXY || process.env.http_proxy;
  if (!proxy) return [];
  try {
    const u = new URL(proxy);
    const args = [`-Dhttps.proxyHost=${u.hostname}`, `-Dhttps.proxyPort=${u.port || 3128}`,
                  `-Dhttp.proxyHost=${u.hostname}`, `-Dhttp.proxyPort=${u.port || 3128}`];
    if (u.username) args.push(`-Dhttps.proxyUser=${decodeURIComponent(u.username)}`, `-Dhttp.proxyUser=${decodeURIComponent(u.username)}`);
    if (u.password) args.push(`-Dhttps.proxyPassword=${decodeURIComponent(u.password)}`, `-Dhttp.proxyPassword=${decodeURIComponent(u.password)}`);
    return args;
  } catch { return []; }
}


// ---------- validation ----------
const SERVER_TYPES = ['paper', 'purpur', 'spigot', 'fabric', 'quilt', 'forge', 'vanilla'];
const PLUGIN_TYPES = ['paper', 'purpur', 'spigot'];
const MOD_TYPES = ['fabric', 'quilt', 'forge'];
const NETWORK_TYPES = ['paper', 'purpur']; // Velocity modern forwarding (Spigot only speaks legacy BungeeCord)
const SPIGOT_VERSIONS = ['26.3','1.21.11','1.21.10','1.21.8','1.21.5','1.21.4','1.21.3','1.21.1','1.20.6','1.20.4','1.20.1','1.19.4'];
function mavenRelPath(name) {
  const parts = String(name).split(':');
  let ext = 'jar';
  for (let i = 0; i < parts.length; i++) if (parts[i].includes('@')) { const [a, b] = parts[i].split('@'); parts[i] = a; ext = b; }
  const [g, a, v, cls] = parts;
  return `${g.replace(/\./g, '/')}/${a}/${v}/${a}-${v}${cls ? '-' + cls : ''}.${ext}`;
}
// Mojang mappings (deobf -> obf) to TSRG, byte-identical to srgutils output
// (fields sorted by name, methods stable-sorted by name over Java HashMap order).
function convertMojmapsToTsrg(text) {
  const prim = { void:'V', boolean:'Z', byte:'B', char:'C', short:'S', int:'I', long:'J', float:'F', double:'D' };
  const desc = t => { let dims = 0; while (t.endsWith('[]')) { dims++; t = t.slice(0, -2); }
    return '['.repeat(dims) + (prim[t] || ('L' + t.replace(/\./g, '/') + ';')); };
  const classes = []; let cur = null;
  for (const rawLine of String(text).split(/\r?\n/)) {
    if (!rawLine || rawLine.startsWith('#')) continue;
    if (!rawLine.startsWith(' ')) {
      const m = rawLine.match(/^(.+) -> (.+):$/); if (!m) continue;
      cur = { deobf: m[1], obf: m[2], fields: [], methods: [] }; classes.push(cur);
    } else if (cur) {
      const line = rawLine.trim().replace(/^\d+:\d+:/, '');
      const idx = line.lastIndexOf(' -> '); if (idx < 0) continue;
      const left = line.slice(0, idx), right = line.slice(idx + 4);
      if (left.includes('(')) {
        const m = left.match(/^(\S+) ([^\(]+)\((.*)\)$/); if (!m) continue;
        const argDesc = m[3].trim() ? m[3].split(',').map(a => desc(a.trim())).join('') : '';
        cur.methods.push([m[2], `(${argDesc})${desc(m[1])}`, right]);
      } else {
        const m = left.match(/^(\S+) (\S+)$/); if (!m) continue;
        cur.fields.push([m[2], right]);
      }
    }
  }
  const javaHash = str => { let h = 0; for (let i = 0; i < str.length; i++) h = (Math.imul(31, h) + str.charCodeAt(i)) | 0; return h >>> 0; };
  const hashMapOrder = (items, keyFn) => {
    let cap = 16, threshold = 12, size = 0;
    let buckets = Array.from({ length: cap }, () => []);
    const idx = (k, c) => { let h = javaHash(k); h ^= h >>> 16; return h & (c - 1); };
    for (const it of items) {
      buckets[idx(keyFn(it), cap)].push(it); size++;
      if (size > threshold) {
        const old = buckets; cap *= 2; threshold = Math.floor(cap * 0.75);
        buckets = Array.from({ length: cap }, () => []);
        for (const b of old) for (const it2 of b) buckets[idx(keyFn(it2), cap)].push(it2);
      }
    }
    return buckets.flat();
  };
  const out = [];
  for (const c of classes) {
    out.push(`${c.deobf.replace(/\./g, '/')} ${c.obf.replace(/\./g, '/')}`);
    for (const [name, obf] of [...c.fields].sort((a, b) => a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0))
      out.push(`\t${name} ${obf}`);
    const methods = hashMapOrder(c.methods, m => m[0] + m[1])
      .sort((a, b) => a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0);
    for (const [name, d, obf] of methods) out.push(`\t${name} ${d} ${obf}`);
  }
  return out.join('\n') + '\n';
}
const GAMEMODES = ['survival', 'creative', 'adventure', 'spectator'];
const DIFFICULTIES = ['peaceful', 'easy', 'normal', 'hard'];
function vPort(v, label) {
  const n = Number(v);
  if (!Number.isInteger(n) || n < 1024 || n > 65535) throw new Error(`${label || 'Port'} ungueltig (1024-65535): ${v}`);
  return n;
}
function vInt(v, min, max, label) {
  const n = Number(v);
  if (!Number.isInteger(n) || n < min || n > max) throw new Error(`${label} ungueltig (${min}-${max}): ${v}`);
  return n;
}
function sanitizeServer(cfg, base) {
  const c = Object.assign({}, base || {}, cfg || {});
  const out = {};
  out.name = String(c.name || '').trim().slice(0, 60);
  if (!out.name) throw new Error('Server-Name fehlt / name required');
  out.type = SERVER_TYPES.includes(c.type) ? c.type : (() => { throw new Error('Server-Typ ungueltig: ' + c.type); })();
  out.version = String(c.version || '').trim();
  if (!/^\d+\.\d+(\.\d+)?$/.test(out.version)) throw new Error('Minecraft-Version ungueltig: ' + c.version);
  out.port = vPort(c.port == null ? 25565 : c.port);
  out.ram = vInt(c.ram == null ? 2048 : c.ram, 512, 65536, 'RAM (MB)');
  out.maxPlayers = vInt(c.maxPlayers == null ? 20 : c.maxPlayers, 1, 1000, 'Max. Spieler');
  out.motd = String(c.motd == null ? 'A EasyServerMC (ESMC) Server' : c.motd).replace(/[\r\n]+/g, ' ').slice(0, 200);
  out.gamemode = GAMEMODES.includes(c.gamemode) ? c.gamemode : 'survival';
  out.difficulty = DIFFICULTIES.includes(c.difficulty) ? c.difficulty : 'normal';
  out.whitelist = !!c.whitelist; out.onlineMode = c.onlineMode !== false;
  out.pvp = c.pvp !== false; out.network = !!c.network;
  out.viewDistance = vInt(c.viewDistance == null ? 8 : c.viewDistance, 2, 32, 'Sichtweite');
  out.levelName = /^[A-Za-z0-9_-]{1,40}$/.test(String(c.levelName || 'world')) ? String(c.levelName || 'world') : 'world';
  return out;
}
function requiredJava(version) {
  const parts = String(version || '').split('.').map(Number);
  if (parts[0] >= 26) return 25;          // Minecraft 26.x needs Java 25
  if (parts[0] === 1 && parts[1] >= 22) return 25;
  return 21;
}
const procExited = proc => !proc || proc.exitCode !== null || proc.signalCode !== null;
function portFree(port) {
  return new Promise(resolve => {
    const net = require('net');
    const srv = net.createServer();
    srv.once('error', () => resolve(false));
    srv.listen(port, '0.0.0.0', () => srv.close(() => resolve(true)));
  });
}

class EsmcCore {
  constructor(dataDir, onEvent) {
    this.dataDir = dataDir;
    this.onEvent = onEvent || (() => {});
    this.serversDir = path.join(dataDir, 'servers');
    this.velDir = path.join(dataDir, 'velocity');
    this.javaDir = path.join(dataDir, 'java');
    fs.mkdirSync(this.serversDir, { recursive: true });
    this.stateFile = path.join(dataDir, 'state.json');
    this.state = this.loadState();
    this.procs = new Map();       // id -> {proc, startedAt, status, players:Set, log:[], error, download, cpuPrev}
    this.velProc = null; this.velLog = []; this.velStatus = 'stopped';
    this.metrics = new Map();     // id -> [{t,cpu,mem}]
    this.publicIp = null;
    if (this.state.settings && typeof this.state.settings.bgImage === 'string'
        && this.state.settings.bgImage.startsWith('data:image/')) {
      const old = this.state.settings.bgImage;
      this.state.settings.bgImage = null;
      try { this.saveSettings({ bgImage: old }); } catch {}
    }
    this.schedTimer = setInterval(() => this.runSchedules(), 20000);
    this.metricTimer = setInterval(() => this.sampleMetrics(), 5000);
    this.fetchPublicIp();
  }
  loadState() {
    const defaults = () => ({ servers: [], schedules: [],
      network: { port: 25577, motd: 'EasyServerMC (ESMC) Network', secret: crypto.randomBytes(12).toString('hex') },
      settings: { lang: 'de', accent: '#a855f7', blur: 18, transparency: 0.72, bg: 'sakura', bgImage: null, fontSize: 14 } });
    for (const file of [this.stateFile, this.stateFile + '.bak']) {
      try {
        const s = JSON.parse(fs.readFileSync(file, 'utf8'));
        if (!s || typeof s !== 'object') continue;
        const d = defaults();
        const seenIds = new Set(), seenPorts = new Set();
        s.servers = (Array.isArray(s.servers) ? s.servers : []).filter(x => {
          if (!x || !/^[a-z0-9][a-z0-9-]*$/.test(x.id || '') || seenIds.has(x.id)) return false;
          try { Object.assign(x, sanitizeServer(x, x)); } catch { return false; }
          if (seenPorts.has(x.port)) return false;
          seenIds.add(x.id); seenPorts.add(x.port); return true;
        });
        s.schedules = Array.isArray(s.schedules) ? s.schedules : [];
        s.network = Object.assign(d.network, s.network || {});
        if (!s.network.secret) s.network.secret = crypto.randomBytes(12).toString('hex');
        s.settings = Object.assign(d.settings, s.settings || {});
        return s;
      } catch {}
    }
    return defaults();
  }
  save() {
    fs.mkdirSync(this.dataDir, { recursive: true });
    const tmp = this.stateFile + '.tmp';
    const fd = fs.openSync(tmp, 'w');
    try { fs.writeSync(fd, JSON.stringify(this.state, null, 2)); fs.fsyncSync(fd); } finally { fs.closeSync(fd); }
    try { if (fs.existsSync(this.stateFile)) fs.copyFileSync(this.stateFile, this.stateFile + '.bak'); } catch {}
    fs.renameSync(tmp, this.stateFile);
  }
  emitState() { this.onEvent({ type: 'state' }); }
  log(id, line) {
    const r = this.runtime(id);
    r.log.push(line); if (r.log.length > 3000) r.log.splice(0, r.log.length - 3000);
    if (id !== '__velocity__') {
      try {
        const f = path.join(this.sdir(id), 'esmc.log');
        r._logBytes = (r._logBytes || 0) + line.length + 1;
        r._logQueue = (r._logQueue || Promise.resolve()).then(async () => {
          try {
            if (r._logBytes > 5 * 1024 * 1024) {
              try { if (fs.statSync(f).size > 5 * 1024 * 1024) { fs.renameSync(f, f + '.old'); r._logBytes = 0; } } catch {}
            }
            await fs.promises.appendFile(f, line + '\n');
          } catch {}
        });
      } catch {}
    }
    this.onEvent({ type: 'log', id, line });
  }
  runtime(id) {
    if (!this.procs.has(id)) this.procs.set(id, { proc: null, startedAt: 0, status: 'stopped', players: new Set(), log: [], error: null, download: null, cpuPrev: null, stopping: false, busy: null, cancelStart: false });
    return this.procs.get(id);
  }
  sdir(id) {
    if (!/^[a-z0-9][a-z0-9-]*$/.test(String(id))) throw new Error('Ungueltige Server-ID');
    return path.join(this.serversDir, id);
  }
  getServer(id) { return this.state.servers.find(s => s.id === id); }
  lanIp() {
    let best = null, bestScore = -1;
    for (const [name, list] of Object.entries(os.networkInterfaces())) {
      for (const n of list || []) {
        if (n.family !== 'IPv4' || n.internal) continue;
        let score = 0;
        if (/^192\.168\./.test(n.address)) score += 40;
        else if (/^10\./.test(n.address)) score += 30;
        else if (/^172\.(1[6-9]|2\d|3[01])\./.test(n.address)) score += 20;
        else if (/^169\.254\./.test(n.address)) score -= 50;
        if (/virtual|vmware|vbox|hyper-v|wsl|docker|tailscale|vpn|tun|tap/i.test(name)) score -= 25;
        if (/ethernet|wi-?fi|wlan|eth|en\d/i.test(name)) score += 10;
        if (score > bestScore) { bestScore = score; best = n.address; }
      }
    }
    return best || '127.0.0.1';
  }
  async fetchPublicIp() {
    try { const d = await httpGetJson('https://api.ipify.org?format=json'); this.publicIp = d.ip; this.emitState(); } catch {}
  }
  // ---------- Java ----------
  findBundledJavas() {
    const exe = isWin ? 'java.exe' : 'java';
    const found = []; const stack = [this.javaDir];
    while (stack.length) {
      const d = stack.pop();
      let entries; try { entries = fs.readdirSync(d, { withFileTypes: true }); } catch { continue; }
      for (const e of entries) {
        const full = path.join(d, e.name);
        if (e.isDirectory()) stack.push(full);
        else if (e.name === exe && path.basename(d) === 'bin') found.push(full);
      }
    }
    return found;
  }
  findBundledJava() { return this.findBundledJavas()[0] || null; }
  checkJavaCmd(cmd) {
    return new Promise(resolve => {
      execFile(cmd, ['-version'], { timeout: 8000 }, (err, stdout, stderr) => {
        const out = String(stderr || stdout || '');
        const m = out.match(/version "(?:1\.)?(\d+)/);
        resolve(m ? { cmd, version: parseInt(m[1], 10) } : null);
      });
    });
  }
  async findJava(minMajor = 21) {
    const key = 'j' + minMajor;
    if (this._javaCache && this._javaCache[key] && Date.now() - this._javaCache[key].t < 300000)
      return this._javaCache[key].v;
    const candidates = [...this.findBundledJavas()];
    if (process.env.JAVA_HOME) candidates.push(path.join(process.env.JAVA_HOME, 'bin', isWin ? 'java.exe' : 'java'));
    candidates.push('java');
    const checked = [];
    for (const c of [...new Set(candidates)]) {
      const r = await this.checkJavaCmd(c);
      if (r && r.version >= minMajor) checked.push(r);
    }
    checked.sort((a, b) => a.version - b.version);   // smallest sufficient (21 server -> Java 21)
    const result = checked[0] || null;
    this._javaCache = this._javaCache || {};
    this._javaCache[key] = { t: Date.now(), v: result };
    return result;
  }
  async ensureJava(progressId, minMajor = 21) {
    const found = await this.findJava(minMajor);
    if (found) return found.cmd;
    const key = '_javaPromise' + minMajor;
    if (!this[key]) {
      const prev = this._javaChain || Promise.resolve();
      this[key] = prev.then(async () => {
        const again = await this.findJava(minMajor);
        if (again) return again.cmd;
        const system = isWin ? 'windows' : 'linux';
        const url = `https://api.adoptium.net/v3/binary/latest/${minMajor}/ga/${system}/x64/jre/hotspot/normal/eclipse`;
        fs.mkdirSync(this.javaDir, { recursive: true });
        const archive = path.join(this.javaDir, isWin ? `jre${minMajor}.zip` : `jre${minMajor}.tar.gz`);
        await downloadFile(url, archive,
          pct => this.onEvent({ type: 'download', id: progressId, pct, label: 'Java ' + minMajor }),
          3, { minBytes: 10 * 1024 * 1024, zipMagic: isWin });
        await this.extractArchive(archive, this.javaDir);
        try { fs.unlinkSync(archive); } catch {}
        this._javaCache = {};
        const j = await this.findJava(minMajor);
        if (!j) throw new Error(`Java ${minMajor} heruntergeladen, aber nicht gefunden / not found after download`);
        if (!isWin) try { fs.chmodSync(j.cmd, 0o755); } catch {}
        return j.cmd;
      }).finally(() => { this[key] = null; });
      this._javaChain = this[key].catch(() => {});
    }
    this.log(progressId, `[ESMC] Java ${minMajor} wird heruntergeladen / Downloading Java ${minMajor} ...`);
    return this[key];
  }
  extractArchive(archive, dest) {
    return new Promise((resolve, reject) => {
      fs.mkdirSync(dest, { recursive: true });
      const done = (err) => err ? reject(err) : resolve();
      if (isWin) {
        execFile('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command',
          `Expand-Archive -Force -LiteralPath '${archive.replace(/'/g, "''")}' -DestinationPath '${dest.replace(/'/g, "''")}'`],
          { timeout: 300000 }, done);
      } else {
        execFile('tar', ['-xzf', archive, '-C', dest], { timeout: 300000 }, done);
      }
    });
  }
  // ---------- Versions / jars ----------
  async listVersions(type) {
    try {
      if (type === 'paper') {
        const d = await httpGetJson('https://fill.papermc.io/v3/projects/paper');
        return Object.values(d.versions).flat().filter(v => !v.includes('-') && /^(1\.(19|20|21|22|23|24|25)|2[6-9]|[3-9]\d)(\.\d+){0,2}$/.test(v));
      }
      if (type === 'fabric') {
        const d = await httpGetJson('https://meta.fabricmc.net/v2/versions/game');
        return d.filter(v => v.stable && /^(1\.(19|20|21|22|23|24|25)|2[6-9]|[3-9]\d)(\.\d+){0,2}$/.test(v.version)).map(v => v.version).slice(0, 20);
      }
      if (type === 'quilt') {
        const d = await httpGetJson('https://meta.quiltmc.org/v3/versions/game');
        return d.filter(v => v.stable && /^(1\.(19|20|21|22|23|24|25)|2[6-9]|[3-9]\d)(\.\d+){0,2}$/.test(v.version)).map(v => v.version).slice(0, 20);
      }
      if (type === 'purpur') {
        const d = await httpGetJson('https://api.purpurmc.org/v2/purpur');
        return [...d.versions].reverse().filter(v => /^(1\.(19|20|21|22|23|24|25)|2[6-9]|[3-9]\d)(\.\d+){0,2}$/.test(v)).slice(0, 20);
      }
      if (type === 'spigot') return [...SPIGOT_VERSIONS];
      if (type === 'forge') {
        const d = await httpGetJson('https://files.minecraftforge.net/net/minecraftforge/forge/promotions_slim.json');
        const vers = new Set();
        for (const k of Object.keys(d.promos || {})) {
          const m = k.match(/^(.+)-(recommended|latest)$/);
          if (m && /^(1\.(19|20|21|22|23|24|25)|2[6-9]|[3-9]\d)(\.\d+){0,2}$/.test(m[1])) vers.add(m[1]);
        }
        const key = v => v.split('.').map(n => parseInt(n, 10) || 0);
        return [...vers].sort((a, b) => { const ka = key(a), kb = key(b);
          for (let i = 0; i < 3; i++) if ((kb[i]||0) !== (ka[i]||0)) return (kb[i]||0) - (ka[i]||0); return 0; }).slice(0, 20);
      }
      const d = await httpGetJson('https://piston-meta.mojang.com/mc/game/version_manifest_v2.json');
      return d.versions.filter(v => v.type === 'release' && /^(1\.(19|20|21|22|23|24|25)|2[6-9]|[3-9]\d)(\.\d+){0,2}$/.test(v.id)).map(v => v.id).slice(0, 20);
    } catch { return FALLBACK_VERSIONS; }
  }
  async jarInfo(type, version) {
    if (type === 'vanilla') {
      const d = await httpGetJson('https://piston-meta.mojang.com/mc/game/version_manifest_v2.json');
      const v = d.versions.find(x => x.id === version);
      if (!v) throw new Error('Vanilla-Version nicht gefunden: ' + version);
      const vd = await httpGetJson(v.url);
      const dl = vd.downloads && vd.downloads.server;
      if (!dl || !dl.url) throw new Error('Vanilla-Download nicht gefunden: ' + version);
      return { url: dl.url, sha1: dl.sha1 || null, build: version };
    }
    if (type === 'paper') {
      const d = await httpGetJson(`https://fill.papermc.io/v3/projects/paper/versions/${encodeURIComponent(version)}/builds/latest`);
      const dl = d.downloads && d.downloads['server:default'];
      if (!dl || !dl.url) throw new Error('Paper-Download nicht gefunden: ' + version);
      return { url: dl.url, sha256: (dl.checksums && dl.checksums.sha256) || null, build: String(d.id || '') };
    }
    if (type === 'fabric') {
      const loaders = await httpGetJson(`https://meta.fabricmc.net/v2/versions/loader/${encodeURIComponent(version)}`);
      const inst = await httpGetJson('https://meta.fabricmc.net/v2/versions/installer');
      const loader = (loaders || []).find(x => x.loader && x.loader.stable) || (loaders || [])[0];
      const installer = (inst || []).find(x => x.stable) || (inst || [])[0];
      if (!loader || !installer) throw new Error('Fabric-Download nicht gefunden: ' + version);
      return { url: `https://meta.fabricmc.net/v2/versions/loader/${version}/${loader.loader.version}/${installer.version}/server/jar`,
        build: loader.loader.version + '/' + installer.version };
    }
    if (type === 'purpur') {
      const d = await httpGetJson(`https://api.purpurmc.org/v2/purpur/${encodeURIComponent(version)}`);
      const build = d.builds && d.builds.latest;
      if (!build) throw new Error('Purpur-Download nicht gefunden: ' + version);
      return { url: `https://api.purpurmc.org/v2/purpur/${encodeURIComponent(version)}/${build}/download`, build: String(build) };
    }
    if (type === 'spigot') {
      // Spigot has no official direct download (officially BuildTools builds it
      // locally and needs Git). getbukkit.org is the long-standing mirror used
      // by many panels; the UI/LIES-MICH say so honestly.
      return { url: `https://download.getbukkit.org/spigot/spigot-${encodeURIComponent(version)}.jar`, build: version };
    }
    throw new Error('Unbekannter Server-Typ: ' + type);
  }
  async jarUrl(type, version) { return (await this.jarInfo(type, version)).url; }
  async velocityUrl() {
    const d = await httpGetJson('https://fill.papermc.io/v3/projects/velocity');
    const all = Object.values(d.versions).flat();
    const version = all.find(v => v.startsWith('3.') && !v.includes('SNAPSHOT')) || all.find(v => !v.includes('SNAPSHOT')) || all[0];
    const bd = await httpGetJson(`https://fill.papermc.io/v3/projects/velocity/versions/${version}/builds/latest`);
    const dl = bd.downloads && bd.downloads['server:default'];
    if (!dl || !dl.url) throw new Error('Velocity-Download nicht gefunden');
    this._velocityInfo = { url: dl.url, version, sha256: (dl.checksums && dl.checksums.sha256) || null };
    return dl.url;
  }
  // ---------- CRUD ----------
  createServer(cfg) {
    const clean = sanitizeServer(cfg);
    if (clean.network && !NETWORK_TYPES.includes(clean.type))
      throw new Error('Velocity-Netzwerk geht nur mit Paper/Purpur-Servern / network requires Paper or Purpur');
    const slug = clean.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30) || 'server';
    let id = slug + '-' + crypto.randomBytes(2).toString('hex');
    while (this.getServer(id)) id = slug + '-' + crypto.randomBytes(3).toString('hex');
    const s = Object.assign({ id }, clean);
    if (this.state.servers.some(x => x.port === s.port) || s.port === this.state.network.port)
      s.port = this.nextFreePort(s.port);
    fs.mkdirSync(this.sdir(id), { recursive: true });
    this.state.servers.push(s);
    try { this.writeProperties(s); this.save(); }
    catch (e) {
      this.state.servers = this.state.servers.filter(x => x.id !== id);
      try { this.save(); } catch {}
      try { fs.rmSync(this.sdir(id), { recursive: true, force: true }); } catch {}
      throw e;
    }
    this.emitState();
    return s;
  }
  nextFreePort(start) { let p = Math.max(1024, start); while (p <= 65535 && (this.state.servers.some(s => s.port === p) || p === this.state.network.port)) p++; if (p > 65535) throw new Error('Kein freier Port'); return p; }
  updateServer(id, cfg) {
    const s = this.getServer(id); if (!s) throw new Error('Server nicht gefunden');
    const clean = sanitizeServer(cfg, s);
    if (clean.network && !NETWORK_TYPES.includes(clean.type))
      throw new Error('Velocity-Netzwerk geht nur mit Paper/Purpur-Servern / network requires Paper or Purpur');
    const r = this.runtime(id);
    if (r.busy || r.backupBusy || r.restoreBusy)
      throw new Error('Server ist beschaeftigt (Start/Backup/Restore laeuft) - kurz warten');
    const structural = clean.type !== s.type || clean.version !== s.version || clean.port !== s.port || clean.ram !== s.ram;
    if (structural && this.isRunning(id))
      throw new Error('Typ/Version/Port/RAM nur bei gestopptem Server aenderbar / stop the server first');
    if (this.state.servers.some(x => x.id !== id && x.port === clean.port))
      throw new Error('Port ' + clean.port + ' wird schon von einem anderen Server benutzt');
    if (clean.port === this.state.network.port)
      throw new Error('Port ' + clean.port + ' ist der Velocity-Netzwerk-Port');
    const jarChanged = clean.type !== s.type || clean.version !== s.version;
    const before = Object.assign({}, s);
    Object.assign(s, clean, { id });
    try { this.writeProperties(s); this.save(); }
    catch (e) { Object.assign(s, before); try { this.save(); } catch {} throw e; }
    if (jarChanged) {
      // stale jar/libraries must not survive a type/version change
      for (const f of ['server.jar', 'esmc-jar.json', 'quilt-server-launch.jar', 'minecraft_server.jar',
                       'forge-installer.jar', 'libraries', '.fabric', 'cache'])
        try { fs.rmSync(path.join(this.sdir(id), f), { recursive: true, force: true }); } catch {}
      try { for (const f of fs.readdirSync(this.sdir(id)))
        if (/^forge-.*-shim\.jar$/.test(f)) fs.rmSync(path.join(this.sdir(id), f), { force: true }); } catch {}
      this.log(id, `[ESMC] Typ/Version geaendert (${s.type} ${s.version}) - neue Server-Datei wird beim Start geladen.`);
    }
    this.emitState(); return s;
  }
  async deleteServer(id) {
    const s = this.getServer(id); if (!s) throw new Error('Server nicht gefunden');
    await this.stopServer(id).catch(() => {});
    const r0 = this.runtime(id);
    if (r0.busy) { r0.cancelStart = true; await Promise.race([r0.busy.catch(() => {}),
      new Promise(res => setTimeout(res, 120000))]); }
    if (r0.busy) throw new Error('Server startet/laedt noch - gleich nochmal loeschen');
    if (this.isRunning(id)) throw new Error('Server laeuft noch - erst stoppen, dann loeschen');
    // delete files first; only forget the server when that worked
    let lastErr;
    for (let i = 0; i < 5; i++) {
      try { fs.rmSync(this.sdir(id), { recursive: true, force: true }); lastErr = null; break; }
      catch (e) { lastErr = e; await new Promise(r => setTimeout(r, 800)); }
    }
    if (lastErr) throw new Error('Dateien konnten nicht geloescht werden (evtl. noch geoeffnet): ' + lastErr.message);
    this.state.servers = this.state.servers.filter(x => x.id !== id);
    this.state.schedules = this.state.schedules.filter(x => x.serverId !== id);
    this.save();
    this.procs.delete(id); this.metrics.delete(id); this.emitState();
  }
  writeProperties(s) {
    const d = this.sdir(s.id); fs.mkdirSync(d, { recursive: true });
    const pf = path.join(d, 'server.properties');
    let lines = [];
    try { lines = fs.readFileSync(pf, 'utf8').split(/\r?\n/); } catch {}
    const managed = {
      'server-port': String(s.port), 'max-players': String(s.maxPlayers || 20),
      'motd': s.motd || 'A EasyServerMC (ESMC) Server', 'gamemode': s.gamemode || 'survival',
      'difficulty': s.difficulty || 'normal', 'white-list': String(!!s.whitelist),
      'online-mode': String(!!s.onlineMode && !s.network),
      'view-distance': String(s.viewDistance || 8),
      'level-name': s.levelName || 'world',
      'pvp': String(s.pvp !== false), 'pause-when-empty-seconds': '-1',
      // network backends must only be reachable through Velocity, never directly
      'server-ip': s.network ? '127.0.0.1' : '',
    };
    const defaultsOnly = {
      'enable-command-block': 'true', 'spawn-protection': '0',
      'simulation-distance': String(s.viewDistance || 8),
    };
    const seen = new Set();
    const out = [];
    for (const line of lines) {
      const m = line.match(/^([A-Za-z0-9._-]+)=(.*)$/);
      if (m && Object.prototype.hasOwnProperty.call(managed, m[1])) {
        if (!seen.has(m[1])) { out.push(m[1] + '=' + managed[m[1]]); seen.add(m[1]); }
      } else if (line !== '' || out.length) out.push(line);
    }
    for (const [k, v] of Object.entries(managed)) if (!seen.has(k)) out.push(k + '=' + v);
    for (const [k, v] of Object.entries(defaultsOnly))
      if (!lines.some(l => l.startsWith(k + '='))) out.push(k + '=' + v);
    fs.writeFileSync(pf, out.join('\n').replace(/\n+$/, '') + '\n');
    fs.writeFileSync(path.join(d, 'eula.txt'), 'eula=true\n');
    fs.mkdirSync(path.join(d, MOD_TYPES.includes(s.type) ? 'mods' : 'plugins'), { recursive: true });
    if (s.type === 'paper' || s.type === 'purpur') {
      const cfgDir = path.join(d, 'config'); fs.mkdirSync(cfgDir, { recursive: true });
      const pg = path.join(cfgDir, 'paper-global.yml');
      let yml = '';
      try { yml = fs.readFileSync(pg, 'utf8'); } catch {}
      const block = `proxies:\n  velocity:\n    enabled: ${!!s.network}\n    online-mode: ${this.state.network.onlineMode !== false}\n    secret: '${this.state.network.secret}'\n`;
      if (/^proxies:\s*\{\}\s*$/m.test(yml)) yml = yml.replace(/^proxies:\s*\{\}\s*$/m, block.replace(/\n$/, ''));
      else if (/^proxies:[ \t]*\n(?:(?:[ \t]+.*)?\n?)*/m.test(yml) && /^proxies:/m.test(yml)) {
        // replace proxies block incl. blank lines inside it, stop at next top-level key
        const ls = yml.split('\n'); const res = []; let i = 0;
        while (i < ls.length) {
          if (/^proxies:/.test(ls[i])) {
            res.push(block.replace(/\n$/, ''));
            i++;
            while (i < ls.length && (/^[ \t]/.test(ls[i]) || ls[i].trim() === '')) {
              // blank line followed by top-level key ends the block
              if (ls[i].trim() === '' && i + 1 < ls.length && /^[^ \t#]/.test(ls[i + 1])) break;
              i++;
            }
          } else { res.push(ls[i]); i++; }
        }
        yml = res.join('\n');
      } else yml = (yml ? yml.replace(/\n*$/, '\n') : '') + block;
      fs.writeFileSync(pg, yml.endsWith('\n') ? yml : yml + '\n');
    }
  }
  // ---------- Process control ----------
  isRunning(id) { const r = this.runtime(id); return !!(r.proc && !procExited(r.proc) && !r.proc.killed); }
  jarMetaOk(id, s, jar) {
    if (!isValidJar(jar)) return false;
    try {
      const meta = JSON.parse(fs.readFileSync(path.join(this.sdir(id), 'esmc-jar.json'), 'utf8'));
      return meta.type === s.type && meta.version === s.version;
    } catch { return false; } // unknown origin -> re-download once, then meta exists
  }
  readJarMeta(id) {
    try { return JSON.parse(fs.readFileSync(path.join(this.sdir(id), 'esmc-jar.json'), 'utf8')); } catch { return null; }
  }
  installedOk(id, s) {
    const meta = this.readJarMeta(id);
    if (!meta || meta.type !== s.type || meta.version !== s.version) return false;
    const d = this.sdir(id);
    if (s.type === 'quilt') return isValidJar(path.join(d, 'quilt-server-launch.jar'), 100) && isValidJar(path.join(d, 'server.jar'));
    if (s.type === 'forge') {
      if (!meta.build) return false;
      const args = path.join(d, 'libraries', 'net', 'minecraftforge', 'forge', `${s.version}-${meta.build}`,
        isWin ? 'win_args.txt' : 'unix_args.txt');
      return fs.existsSync(args) && fs.readdirSync(d).some(f => /^forge-.*-shim\.jar$/.test(f));
    }
    return isValidJar(path.join(d, 'server.jar'));
  }
  launchArgs(s, meta) {
    if (s.type === 'quilt') return ['-jar', 'quilt-server-launch.jar', 'nogui'];
    if (s.type === 'forge') return ['@' + path.join('libraries', 'net', 'minecraftforge', 'forge',
      `${s.version}-${meta && meta.build}`, isWin ? 'win_args.txt' : 'unix_args.txt'), 'nogui'];
    return ['-jar', 'server.jar', 'nogui'];
  }
  progress(id, r, pct, label) {
    r.download = pct;
    this.onEvent({ type: 'download', id, pct, label });
  }
  // Quilt: replicate the official installer with our own downloader, so Java
  // itself needs no network at install or first start (proxy-proof).
  async installQuilt(id, s, r) {
    const d = this.sdir(id);
    this.log(id, `[ESMC] Installiere Quilt fuer Minecraft ${s.version} / Installing Quilt ...`);
    const loaders = await httpGetJson('https://meta.quiltmc.org/v3/versions/loader');
    const loader = (loaders || []).find(x => x.version && !x.version.includes('-')) || (loaders || [])[0];
    if (!loader) throw new Error('Quilt-Loader nicht gefunden');
    const profile = await httpGetJson(
      `https://meta.quiltmc.org/v3/versions/loader/${encodeURIComponent(s.version)}/${encodeURIComponent(loader.version)}/profile/json`);
    const libs = profile.libraries || [];
    if (!libs.length) throw new Error('Quilt-Profil ohne Libraries');
    const classPath = [];
    let done = 0;
    for (const lib of libs) {
      if (r.cancelStart) throw new Error('Start abgebrochen / start cancelled');
      const rel = mavenRelPath(lib.name);
      const dest = path.join(d, 'libraries', rel);
      if (!isValidJar(dest, 100))
        await downloadFile(lib.url + rel, dest, null, 3, { minBytes: 100, zipMagic: true });
      classPath.push('libraries/' + rel.split(path.sep).join('/'));
      this.progress(id, r, Math.round(++done / (libs.length + 1) * 100), 'Quilt ' + s.version);
    }
    const vi = await this.jarInfo('vanilla', s.version);
    if (!isValidJar(path.join(d, 'server.jar')))
      await downloadFile(vi.url, path.join(d, 'server.jar'), pct =>
        this.progress(id, r, Math.round((libs.length + pct / 100) / (libs.length + 1) * 100), 'Quilt ' + s.version),
        3, { minBytes: 100000, zipMagic: true, sha1: vi.sha1 });
    // quilt-server-launch.jar = manifest-only jar, exactly like the installer makes
    const lines = ['Manifest-Version: 1.0',
      'Main-Class: org.quiltmc.loader.impl.launch.server.QuiltServerLauncher'];
    let cp = 'Class-Path: ' + classPath.join(' ');
    while (cp.length > 70) { lines.push(cp.slice(0, 70)); cp = ' ' + cp.slice(70); }
    lines.push(cp);
    await zipStore([{ name: 'META-INF/MANIFEST.MF', data: Buffer.from(lines.join('\r\n') + '\r\n\r\n') }],
      path.join(d, 'quilt-server-launch.jar'));
    fs.writeFileSync(path.join(d, 'esmc-jar.json'),
      JSON.stringify({ type: s.type, version: s.version, build: loader.version }));
    this.log(id, `[ESMC] Quilt ${loader.version} installiert / installed.`);
  }
  // Forge: pre-download every library + Mojang mappings with our downloader,
  // then run the official installer with --offline (processors run locally,
  // Java needs no network). Verified end-to-end on the VM.
  async installForge(id, s, r, java) {
    const d = this.sdir(id);
    this.log(id, `[ESMC] Installiere Forge fuer Minecraft ${s.version} / Installing Forge ...`);
    const promos = (await httpGetJson(
      'https://files.minecraftforge.net/net/minecraftforge/forge/promotions_slim.json')).promos || {};
    const forgeVersion = promos[`${s.version}-recommended`] || promos[`${s.version}-latest`];
    if (!forgeVersion) throw new Error(`Kein Forge fuer Minecraft ${s.version} verfuegbar / no Forge build for ${s.version}`);
    const installerJar = path.join(d, 'forge-installer.jar');
    await downloadFile(
      `https://maven.minecraftforge.net/net/minecraftforge/forge/${s.version}-${forgeVersion}/forge-${s.version}-${forgeVersion}-installer.jar`,
      installerJar, pct => this.progress(id, r, Math.round(pct * 0.1), 'Forge ' + s.version),
      3, { minBytes: 100000, zipMagic: true });
    const entries = readZipEntries(installerJar);
    const readJson = name => {
      const e = entries.find(x => x.name === name);
      if (!e) throw new Error('Forge-Installer beschaedigt: ' + name + ' fehlt');
      const fd = fs.openSync(installerJar, 'r');
      try { return JSON.parse(readZipEntryData(fd, e).toString('utf8')); } finally { fs.closeSync(fd); }
    };
    const profile = readJson('install_profile.json');
    const versionJson = readJson('version.json');
    const libs = new Map();
    for (const l of [...(profile.libraries || []), ...(versionJson.libraries || [])]) {
      const art = l.downloads && l.downloads.artifact;
      if (art && art.url && art.path) libs.set(art.path, art);
    }
    let done = 0;
    for (const art of libs.values()) {
      if (r.cancelStart) throw new Error('Start abgebrochen / start cancelled');
      const dest = path.join(d, 'libraries', art.path);
      let ok = false;
      if (fs.existsSync(dest) && fs.statSync(dest).size > 0) {
        ok = !art.sha1 || crypto.createHash('sha1').update(fs.readFileSync(dest)).digest('hex') === art.sha1;
      }
      if (!ok) await downloadFile(art.url, dest, null, 3,
        { minBytes: 1, zipMagic: art.path.endsWith('.jar'), sha1: art.sha1 || undefined });
      this.progress(id, r, 10 + Math.round(++done / libs.size * 60), 'Forge ' + s.version);
    }
    // vanilla server jar (bundled path the installer expects + root copy)
    const vi = await this.jarInfo('vanilla', s.version);
    const bundled = path.join(d, 'libraries', 'net', 'minecraft', 'server', s.version, `server-${s.version}-bundled.jar`);
    if (!isValidJar(bundled))
      await downloadFile(vi.url, bundled, pct =>
        this.progress(id, r, 70 + Math.round(pct * 0.2), 'Forge ' + s.version),
        3, { minBytes: 100000, zipMagic: true, sha1: vi.sha1 });
    try { fs.copyFileSync(bundled, path.join(d, 'minecraft_server.jar')); } catch {}
    // Mojang mappings -> TSRG so the DOWNLOAD_MOJMAPS processor is skipped offline
    const manifest = await httpGetJson('https://piston-meta.mojang.com/mc/game/version_manifest_v2.json');
    const vEntry = (manifest.versions || []).find(x => x.id === s.version);
    if (!vEntry) throw new Error('Minecraft-Version nicht gefunden: ' + s.version);
    const vDetail = await httpGetJson(vEntry.url);
    const mappings = vDetail.downloads && vDetail.downloads.server_mappings;
    if (!mappings || !mappings.url) throw new Error('Keine Server-Mappings fuer ' + s.version);
    const mapFile = path.join(d, 'esmc-mappings.txt');
    await downloadFile(mappings.url, mapFile, null, 3, { minBytes: 1000, sha1: mappings.sha1 || undefined });
    const tsrg = convertMojmapsToTsrg(fs.readFileSync(mapFile, 'utf8'));
    const tsrgDest = path.join(d, 'libraries', 'net', 'minecraft', 'server', s.version, `server-${s.version}-mappings.tsrg`);
    fs.mkdirSync(path.dirname(tsrgDest), { recursive: true });
    fs.writeFileSync(tsrgDest, tsrg);
    try { fs.rmSync(mapFile, { force: true }); } catch {}
    const wantSha = String(((profile.data || {}).MOJMAPS_SHA || {}).server || '').replace(/'/g, '');
    const gotSha = crypto.createHash('sha1').update(tsrg).digest('hex');
    if (wantSha && gotSha !== wantSha)
      this.log(id, '[ESMC] Hinweis: Mappings-Pruefsumme weicht ab, Forge-Installer laedt sie ggf. selbst nach.');
    this.progress(id, r, 92, 'Forge ' + s.version);
    this.log(id, '[ESMC] Forge-Installer laeuft (offline, kann 1-2 Minuten dauern) / running Forge installer ...');
    await new Promise((resolve, reject) => {
      const proc = spawn(java, ['-jar', 'forge-installer.jar', '--installServer', d, '--offline'],
        { cwd: d, stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true });
      r.installProc = proc;
      let tail = '';
      const onData = chunk => {
        const text = chunk.toString('utf8');
        tail = (tail + text).slice(-4000);
        for (const line of text.split(/\r?\n/))
          if (/successfully|error|failed|exception/i.test(line) && line.trim()) this.log(id, '[Forge] ' + line.trim());
      };
      proc.stdout.on('data', onData); proc.stderr.on('data', onData);
      const timer = setTimeout(() => { try { proc.kill('SIGKILL'); } catch {} }, 15 * 60 * 1000);
      proc.on('error', err => { clearTimeout(timer); r.installProc = null; reject(err); });
      proc.on('exit', code => {
        clearTimeout(timer); r.installProc = null;
        if (r.cancelStart) return reject(new Error('Start abgebrochen / start cancelled'));
        if (code === 0 && /installed successfully/i.test(tail)) return resolve();
        reject(new Error('Forge-Installation fehlgeschlagen (Code ' + code + '): ' +
          tail.split(/\r?\n/).filter(Boolean).slice(-3).join(' | ')));
      });
    });
    fs.writeFileSync(path.join(d, 'esmc-jar.json'),
      JSON.stringify({ type: s.type, version: s.version, build: forgeVersion }));
    this.progress(id, r, 100, 'Forge ' + s.version);
    this.log(id, `[ESMC] Forge ${forgeVersion} installiert / installed.`);
  }
  async startServer(id) {
    const s = this.getServer(id); if (!s) throw new Error('Server nicht gefunden');
    const r = this.runtime(id);
    if (this.isRunning(id)) return;
    if (r.busy) { r.cancelStart = false; return r.busy; } // re-click = start intent wins over earlier cancel
    if (r.restoreBusy) throw new Error('Restore laeuft - danach starten');
    r.cancelStart = false;
    r.busy = this._startServer(id, s, r).finally(() => { r.busy = null; });
    return r.busy;
  }
  async _startServer(id, s0, r) {
    const s = Object.assign({}, s0); // snapshot: later edits must not corrupt this start
    r.error = null; r.stopping = false;
    const d = this.sdir(id); fs.mkdirSync(d, { recursive: true });
    const jar = path.join(d, 'server.jar');
    try {
      let jarInfo = null;
      if (s.type === 'quilt' || s.type === 'forge') {
        if (!this.installedOk(id, s)) {
          r.status = 'downloading'; r.download = 0; this.emitState();
          const javaForInstall = await this.ensureJava(id, requiredJava(s.version));
          if (r.cancelStart) { r.status = 'stopped'; this.log(id, '[ESMC] Start abgebrochen / start cancelled.'); this.emitState(); return; }
          if (s.type === 'quilt') await this.installQuilt(id, s, r);
          else await this.installForge(id, s, r, javaForInstall);
          r.download = null;
        }
      } else if ((s.type === 'paper' || s.type === 'purpur') && this.jarMetaOk(id, s, jar)) {
        // Paper publishes fix builds for the same version: update when a newer build exists
        try {
          jarInfo = await this.jarInfo(s.type, s.version);
          const meta = JSON.parse(fs.readFileSync(path.join(d, 'esmc-jar.json'), 'utf8'));
          if (jarInfo.build && meta.build && String(meta.build) !== String(jarInfo.build))
            this.log(id, `[ESMC] Neues ${s.type}-Build ${jarInfo.build} verfuegbar - wird geladen / updating build ...`);
          else jarInfo = null;
        } catch { jarInfo = null; }
      }
      if (s.type !== 'quilt' && s.type !== 'forge' && (!this.jarMetaOk(id, s, jar) || jarInfo)) {
        r.status = 'downloading'; r.download = 0; this.emitState();
        this.log(id, `[ESMC] Lade ${s.type} ${s.version} herunter / Downloading ...`);
        jarInfo = jarInfo || await this.jarInfo(s.type, s.version);
        await downloadFile(jarInfo.url, jar, pct => {
          r.download = pct; this.onEvent({ type: 'download', id, pct, label: s.type + ' ' + s.version });
        }, 3, { minBytes: 100000, zipMagic: true, sha256: jarInfo.sha256, sha1: jarInfo.sha1 });
        fs.writeFileSync(path.join(d, 'esmc-jar.json'),
          JSON.stringify({ type: s.type, version: s.version, build: jarInfo.build || null }));
        r.download = null;
      }
      if (s.type === 'paper' || s.type === 'purpur') {
        // Paperclip downloads the vanilla jar itself on first start; pre-seed
        // its cache via our own downloader (robust behind proxies/firewalls).
        const cacheJar = path.join(d, 'cache', `mojang_${s.version}.jar`);
        if (!isValidJar(cacheJar)) {
          try {
            this.log(id, `[ESMC] Bereite ${s.type} vor (Vanilla-Datei) / Preparing ...`);
            const vi = await this.jarInfo('vanilla', s.version);
            await downloadFile(vi.url, cacheJar, pct => {
              r.download = pct; this.onEvent({ type: 'download', id, pct, label: s.type + ' ' + s.version });
            }, 3, { minBytes: 100000, zipMagic: true, sha1: vi.sha1 });
            r.download = null;
          } catch (e) { this.log(id, '[ESMC] Vorbereitung fehlgeschlagen, Server laedt selbst: ' + e.message); }
        }
      }
      if (r.cancelStart) { r.status = 'stopped'; this.log(id, '[ESMC] Start abgebrochen / start cancelled.'); this.emitState(); return; }
      r.status = 'downloading'; this.emitState(); // Java download must not look like "stopped"
      const java = await this.ensureJava(id, requiredJava(s.version));
      if (r.cancelStart) { r.status = 'stopped'; this.emitState(); return; }
      if (!(await portFree(s.port)))
        throw new Error(`Port ${s.port} ist schon belegt (laeuft da schon ein Server?) / port already in use`);
      if (r.cancelStart) { r.status = 'stopped'; this.log(id, '[ESMC] Start abgebrochen / start cancelled.'); this.emitState(); return; }
      this.writeProperties(this.getServer(id) || s);
      const totalMB = Math.floor(os.totalmem() / 1048576);
      let ram = Math.max(512, parseInt(s.ram, 10) || 2048);
      if (ram > totalMB - 1024) {
        ram = Math.max(512, totalMB - 1024);
        this.log(id, `[ESMC] RAM auf ${ram} MB begrenzt (PC hat ${totalMB} MB) / RAM capped to system memory.`);
      }
      r.status = 'starting'; this.emitState();
      this.log(id, `[ESMC] Starte ${s.name} (${s.type} ${s.version}, ${ram} MB RAM, Port ${s.port}) ...`);
      const proc = spawn(java, [...javaProxyArgs(), `-Xms${Math.max(256, Math.floor(ram / 2))}M`, `-Xmx${ram}M`,
        ...this.launchArgs(s, this.readJarMeta(id))],
        { cwd: d, stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true });
      r.proc = proc; r.startedAt = Date.now(); r.players = new Set(); r.cpuPrev = null; r.lastCpu = 0; r.lastMemMB = 0;
      const bufs = { out: '', err: '' };
      const decs = { out: new StringDecoder('utf8'), err: new StringDecoder('utf8') };
      const handleLine = line => {
        if (!line) return;
        this.log(id, line);
        if (/Done \([\d.]+s\)!/.test(line) && r.proc === proc && r.status === 'starting') {
          r.status = 'running';
          this.log(id, `[ESMC] Server laeuft / running: localhost:${s.port}  |  ${this.lanIp()}:${s.port}`);
          this.emitState();
        }
        let m = line.match(/\]: ([A-Za-z0-9_]{3,16}) joined the game/);
        if (m) { r.players.add(m[1]); this.emitState(); }
        m = line.match(/\]: ([A-Za-z0-9_]{3,16}) left the game/);
        if (m) { r.players.delete(m[1]); this.emitState(); }
      };
      const onData = key => chunk => {
        bufs[key] += decs[key].write(chunk);
        let idx;
        while ((idx = bufs[key].indexOf('\n')) >= 0) {
          const line = bufs[key].slice(0, idx).replace(/\r$/, '');
          bufs[key] = bufs[key].slice(idx + 1);
          handleLine(line);
        }
        if (bufs[key].length > 65536) { handleLine(bufs[key]); bufs[key] = ''; }
      };
      proc.stdout.on('data', onData('out'));
      proc.stderr.on('data', onData('err'));
      proc.stdin.on('error', () => {});   // EPIPE must never crash the app
      proc.on('error', err => {
        if (r.proc !== proc) return;
        if (proc.pid === undefined) r.proc = null; // spawn failed: no exit event will come
        r.status = 'error'; r.error = String(err.message || err);
        this.log(id, '[ESMC] FEHLER / ERROR: ' + r.error); this.emitState();
      });
      proc.on('exit', (code, signal) => {
        handleLine(bufs.out.replace(/\r$/, '')); handleLine(bufs.err.replace(/\r$/, ''));
        if (r.proc !== proc) return;      // a newer process already replaced this one
        const wasStarting = r.status === 'starting';
        r.proc = null; r.players = new Set();
        if (r.stopping || (code === 0 && !wasStarting)) { r.status = 'stopped'; r.error = null; }
        else {
          r.status = 'error';
          const tail = r.log.slice(-6).join(' ');
          let hint = 'siehe Konsole/Log';
          if (/address already in use|bind/i.test(tail)) hint = `Port ${s.port} war belegt`;
          else if (/eula/i.test(tail)) hint = 'EULA nicht akzeptiert';
          else if (/download|exception|failed/i.test(tail) && wasStarting) hint = 'Download beim ersten Start fehlgeschlagen (Internet pruefen, dann erneut starten)';
          else if (wasStarting) hint = 'Server ist beim Start abgestuerzt - siehe Konsole/Log';
          r.error = `Server beendet mit Code ${code}${signal ? ' (' + signal + ')' : ''} - ${hint}`;
        }
        r.stopping = false;
        this.log(id, `[ESMC] Server-Prozess beendet / ended (Code ${code}).`);
        this.emitState();
      });
      this.emitState();
    } catch (e) {
      r.status = 'error'; r.error = String(e.message || e); r.download = null;
      this.log(id, '[ESMC] FEHLER / ERROR: ' + r.error); this.emitState();
      throw e;
    }
  }
  killTree(proc) {
    return new Promise(resolve => {
      if (procExited(proc) || !proc.pid) return resolve();
      if (isWin) execFile('taskkill', ['/PID', String(proc.pid), '/T', '/F'], () => resolve());
      else { try { proc.kill('SIGKILL'); } catch {} resolve(); }
    });
  }
  waitExit(proc, ms) {
    if (procExited(proc)) return Promise.resolve(true);
    return Promise.race([
      new Promise(res => proc.once('exit', () => res(true))),
      new Promise(res => setTimeout(() => res(procExited(proc)), ms)),
    ]);
  }
  async stopServer(id, timeoutMs = 30000) {
    const r = this.runtime(id);
    if (r.installProc) { r.cancelStart = true; try { r.installProc.kill('SIGKILL'); } catch {} }
    if (!this.isRunning(id)) {
      if (r.busy) { r.cancelStart = true; this.log(id, '[ESMC] Start wird abgebrochen / cancelling start ...'); }
      else { r.status = r.status === 'error' ? 'error' : 'stopped'; }
      this.emitState(); return;
    }
    if (r.status === 'stopping') { await this.waitExit(r.proc, timeoutMs + 5000); return; }
    r.stopping = true; r.status = 'stopping'; this.emitState();
    this.log(id, '[ESMC] Stoppe Server / Stopping server ...');
    const proc = r.proc;
    try { proc.stdin.write('stop\n'); } catch {}
    if (!(await this.waitExit(proc, timeoutMs))) {
      this.log(id, '[ESMC] Server reagiert nicht, erzwinge Stopp / Force killing ...');
      await this.killTree(proc);
      await this.waitExit(proc, 5000);
    }
    if (!procExited(proc)) {
      r.status = 'error'; r.error = 'Server-Prozess liess sich nicht beenden / process would not die';
    } else if (r.proc === proc || !r.proc) { r.status = 'stopped'; }
    this.emitState();
  }
  async killServer(id) {
    const r = this.runtime(id);
    if (r.busy && !this.isRunning(id)) { r.cancelStart = true; return; }
    if (this.isRunning(id)) {
      r.stopping = true; r.status = 'stopping'; this.emitState();
      const proc = r.proc;
      await this.killTree(proc);
      await this.waitExit(proc, 5000);
      if (!procExited(proc)) { r.status = 'error'; r.error = 'Kill fehlgeschlagen / kill failed'; }
      else r.status = 'stopped';
    } else r.status = 'stopped';
    this.emitState();
  }
  async restartServer(id) {
    if (this.isRunning(id)) await this.stopServer(id);
    if (this.isRunning(id)) throw new Error('Server stoppt nicht - Neustart abgebrochen');
    await this.startServer(id);
  }
  sendCommand(id, cmd) {
    const r = this.runtime(id);
    if (!this.isRunning(id) || r.status !== 'running' || !r.proc.stdin.writable)
      throw new Error('Server laeuft noch nicht (erst wenn "running") / Server is not fully running yet');
    const clean = String(cmd).replace(/[\r\n]+/g, ' ').trim().slice(0, 1000);
    if (!clean) return;
    r.proc.stdin.write(clean + '\n', err => {
      if (err) this.log(id, '[ESMC] Befehl konnte nicht gesendet werden: ' + err.message);
    });
    this.log(id, '> ' + clean);
  }
  getLog(id) {
    const r = this.runtime(id);
    if (r.log.length) return r.log.slice();
    try {
      const lines = fs.readFileSync(path.join(this.sdir(id), 'esmc.log'), 'utf8').split(/\r?\n/).filter(Boolean);
      r.log = lines.slice(-3000); return r.log.slice();
    } catch { return []; }
  }
  // ---------- Stats / metrics ----------
  procStats(id) {
    const r = this.runtime(id);
    if (!this.isRunning(id)) return { cpu: 0, memMB: 0, uptime: 0 };
    let memMB = 0, cpu = 0;
    try {
      if (!isWin) {
        const status = fs.readFileSync(`/proc/${r.proc.pid}/status`, 'utf8');
        const m = status.match(/VmRSS:\s+(\d+) kB/); if (m) memMB = Math.floor(parseInt(m[1], 10) / 1024);
        const stat = fs.readFileSync(`/proc/${r.proc.pid}/stat`, 'utf8').split(' ');
        const ticks = parseInt(stat[13], 10) + parseInt(stat[14], 10);
        const now = Date.now();
        if (r.cpuPrev) {
          const dt = (now - r.cpuPrev.t) / 1000;
          if (dt > 0) cpu = Math.max(0, Math.min(100, Math.round(((ticks - r.cpuPrev.ticks) / 100 / dt) * 1000) / 10));
        }
        r.cpuPrev = { ticks, t: now }; r.lastCpu = cpu;
      } else {
        memMB = r.lastMemMB || 0; cpu = r.lastCpu || 0;
        if (!r.statBusy && Date.now() - (r.statAt || 0) > 9000) { r.statAt = Date.now();
          r.statBusy = true;
          const statProc = r.proc;
          execFile('powershell', ['-NoProfile', '-Command',
            `$p=Get-Process -Id ${statProc.pid} -ErrorAction SilentlyContinue; if($p){ [math]::Round($p.WorkingSet64/1MB); [math]::Round($p.CPU,2) }`],
            { timeout: 8000 }, (err, stdout) => {
              r.statBusy = false;
              if (r.proc !== statProc) return;
              const lines = String(stdout || '').trim().split(/\r?\n/);
              if (lines.length >= 2) {
                r.lastMemMB = parseInt(lines[0], 10) || 0;
                const cpuSec = parseFloat(lines[1].replace(',', '.')) || 0;
                const now = Date.now();
                if (r.cpuPrev) { const dt = (now - r.cpuPrev.t) / 1000; if (dt > 0) r.lastCpu = Math.max(0, Math.min(100, Math.round(((cpuSec - r.cpuPrev.ticks) / dt) * 1000) / 10)); }
                r.cpuPrev = { ticks: cpuSec, t: now };
              }
            });
        }
      }
    } catch {}
    return { cpu: r.lastCpu || cpu || 0, memMB, uptime: Math.floor((Date.now() - r.startedAt) / 1000) };
  }
  sampleMetrics() {
    let changed = false;
    for (const s of this.state.servers) {
      if (!this.isRunning(s.id)) continue;
      const st = this.procStats(s.id);
      if (!this.metrics.has(s.id)) this.metrics.set(s.id, []);
      const arr = this.metrics.get(s.id);
      arr.push({ t: Date.now(), cpu: st.cpu, mem: st.memMB });
      if (arr.length > 120) arr.splice(0, arr.length - 120);
      changed = true;
    }
    // renderer polls getState; no extra emit storm
  }
  // ---------- Files ----------
  safePath(id, rel) {
    const base = this.sdir(id);
    const full = path.normalize(path.join(base, rel || ''));
    if (full !== base && !full.startsWith(base + path.sep)) throw new Error('Ungueltiger Pfad / Invalid path');
    // symlink/junction inside the server folder must not lead outside
    try {
      const realBase = fs.realpathSync(base);
      let probe = full;
      while (!fs.existsSync(probe) && probe !== base) probe = path.dirname(probe);
      const real = fs.realpathSync(probe);
      if (real !== realBase && !real.startsWith(realBase + path.sep))
        throw new Error('Ungueltiger Pfad (Link zeigt nach aussen) / Invalid path');
    } catch (e) { if (/Ungueltiger Pfad/.test(e.message)) throw e; }
    return full;
  }
  listFiles(id, rel) {
    const dir = this.safePath(id, rel || '');
    if (!fs.existsSync(dir)) return [];
    return fs.readdirSync(dir, { withFileTypes: true }).map(e => {
      const full = path.join(dir, e.name);
      let size = 0, mtime = 0;
      try { const st = fs.statSync(full); size = st.size; mtime = st.mtimeMs; } catch {}
      return { name: e.name, dir: e.isDirectory(), size, mtime };
    }).sort((a, b) => (b.dir - a.dir) || a.name.localeCompare(b.name));
  }
  readText(id, rel) {
    const full = this.safePath(id, rel);
    const st = fs.statSync(full);
    if (st.size > 2 * 1024 * 1024) throw new Error('Datei zu gross zum Bearbeiten (>2 MB)');
    return fs.readFileSync(full, 'utf8');
  }
  writeText(id, rel, text) {
    const full = this.safePath(id, rel);
    if (full === this.sdir(id)) throw new Error('Ungueltiger Dateiname');
    fs.mkdirSync(path.dirname(full), { recursive: true });
    const tmp = full + '.esmc-tmp';
    fs.writeFileSync(tmp, String(text), 'utf8');
    fs.renameSync(tmp, full);
  }
  deleteFile(id, rel) {
    const full = this.safePath(id, rel);
    if (full === this.sdir(id)) throw new Error('Server-Ordner selbst kann hier nicht geloescht werden');
    if (path.basename(full) === 'session.lock' && this.isRunning(id))
      throw new Error('session.lock eines laufenden Servers nicht loeschen');
    if (this.isRunning(id)) {
      const relNorm = path.relative(this.sdir(id), full).split(path.sep)[0];
      const srv = this.getServer(id);
      if (['server.jar', 'server.properties', 'plugins', 'mods', 'config', 'cache', 'libraries',
           'quilt-server-launch.jar', 'minecraft_server.jar', 'forge-installer.jar', '.fabric',
           (srv && srv.levelName) || 'world', 'world', 'world_nether', 'world_the_end'].includes(relNorm)
          || /^forge-.*-shim\.jar$/.test(relNorm))
        throw new Error('Erst Server stoppen, dann loeschen / stop the server first');
    }
    fs.rmSync(full, { recursive: true, force: true });
  }
  uploadFiles(id, rel, paths) {
    const dir = this.safePath(id, rel || '');
    fs.mkdirSync(dir, { recursive: true });
    const plan = [];
    for (const pth of paths || []) {
      const name = path.basename(String(pth));
      if (!name || name.startsWith('.')) throw new Error('Ungueltiger Dateiname: ' + pth);
      const st = fs.statSync(pth);
      if (!st.isFile()) throw new Error('Keine Datei (Ordner?): ' + name);
      if (st.size > 500 * 1024 * 1024) throw new Error('Datei zu gross (>500 MB): ' + name);
      const dest = path.join(dir, name);
      if (path.resolve(pth) === path.resolve(dest)) continue; // same file: no-op, never truncate
      plan.push({ src: pth, dest, name, overwritten: fs.existsSync(dest) });
    }
    const copied = [], overwritten = [];
    for (const pl of plan) {
      const tmp = pl.dest + '.esmc-tmp';
      fs.copyFileSync(pl.src, tmp);
      fs.renameSync(tmp, pl.dest);
      copied.push(pl.name);
      if (pl.overwritten) overwritten.push(pl.name);
    }
    if (copied.length) this.log(id, `[ESMC] Dateien hinzugefuegt / Files added: ${copied.join(', ')}`);
    return { copied, overwritten };
  }
  // ---------- Backups / worlds ----------
  backupDir(id) { const d = path.join(this.sdir(id), 'esmc-backups'); fs.mkdirSync(d, { recursive: true }); return d; }
  listBackups(id) {
    return fs.readdirSync(this.backupDir(id)).filter(f => f.endsWith('.zip')).map(f => {
      const st = fs.statSync(path.join(this.backupDir(id), f));
      return { name: f, size: st.size, mtime: st.mtimeMs };
    }).sort((a, b) => b.mtime - a.mtime);
  }
  async createBackup(id, opts = {}) {
    const base = this.sdir(id);
    const r = this.runtime(id);
    if (r.backupBusy || (r.restoreBusy && !opts.internal)) throw new Error('Backup/Restore laeuft schon');
    if (r.busy && !opts.internal) throw new Error('Server startet gerade - Backup danach');
    r.backupBusy = true;
    try {
      const wasRunning = this.isRunning(id) && r.status === 'running';
      if (wasRunning) {
        try { this.sendCommand(id, 'save-off'); this.sendCommand(id, 'save-all flush'); } catch {}
        await new Promise(res => setTimeout(res, 3000));
      }
      try {
      const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
      const name = `backup-${stamp}-${crypto.randomBytes(2).toString('hex')}.zip`;
      const files = walkFiles(base, base, [], (rel) =>
        rel.startsWith('esmc-backups') || rel === 'server.jar' || rel.endsWith('.part') ||
        rel === 'esmc.log' || rel === 'esmc.log.old' || rel.endsWith('session.lock') ||
        rel === 'quilt-server-launch.jar' || rel === 'minecraft_server.jar' || rel === 'forge-installer.jar' ||
        rel === 'forge-installer.jar.log' || /^forge-.*-shim\.jar$/.test(rel) ||
        rel.startsWith('cache' + path.sep) || rel.startsWith('libraries' + path.sep) || rel.startsWith('versions' + path.sep) ||
        rel.startsWith('.fabric' + path.sep));
      if (!files.length) throw new Error('Nichts zu sichern (Server noch nie gestartet?)');
      const srv = this.getServer(id) || {};
      files.push({ name: 'esmc-backup.json', data: Buffer.from(JSON.stringify(
        { type: srv.type, version: srv.version, serverId: id, created: new Date().toISOString() })) });
      await zipStore(files, path.join(this.backupDir(id), name));
      this.log(id, `[ESMC] Backup erstellt / created: ${name} (${files.length} Dateien)`);
      return name;
      } finally {
        if (wasRunning && this.isRunning(id)) { try { this.sendCommand(id, 'save-on'); } catch {} }
      }
    } finally { r.backupBusy = false; }
  }
  async restoreBackup(id, name) {
    const r = this.runtime(id);
    if (r.busy || r.backupBusy || r.restoreBusy) throw new Error('Server ist beschaeftigt (Start/Backup laeuft)');
    r.restoreBusy = true;
    try { return await this._restoreBackup(id, name); } finally { r.restoreBusy = false; }
  }
  async _restoreBackup(id, name) {
    const zip = path.join(this.backupDir(id), path.basename(String(name)));
    if (!fs.existsSync(zip)) throw new Error('Backup nicht gefunden');
    const entries = readZipEntries(zip); // validate before touching anything
    if (!entries.some(e => !e.name.endsWith('/'))) throw new Error('Backup ist leer / backup is empty');
    // manifest check (older backups without manifest are allowed)
    const man = entries.find(e => e.name === 'esmc-backup.json');
    if (man) {
      const fd = fs.openSync(zip, 'r');
      try {
        const meta = JSON.parse(readZipEntryData(fd, man).toString('utf8'));
        const srv = this.getServer(id);
        if (srv && meta.type && meta.type !== srv.type)
          throw new Error(`Backup ist von einem ${meta.type}-Server, dieser ist ${srv.type} - Restore abgebrochen`);
        if (srv && meta.version && meta.version !== srv.version)
          this.log(id, `[ESMC] Hinweis: Backup ist Minecraft ${meta.version}, Server ist ${srv.version}.`);
      } catch (e) { if (/Restore abgebrochen/.test(e.message)) throw e; }
      finally { fs.closeSync(fd); }
    }
    if (this.isRunning(id)) await this.stopServer(id);
    if (this.isRunning(id)) throw new Error('Server laeuft noch - Restore abgebrochen');
    // safety snapshot first; if it fails, do NOT touch the current state
    const hasFiles = walkFiles(this.sdir(id), this.sdir(id), [], rel =>
      rel.startsWith('esmc-backups') || rel === 'server.jar' || rel.endsWith('.part')).length > 0;
    if (hasFiles) {
      const safety = await this.createBackup(id, { internal: true });
      this.log(id, `[ESMC] Sicherheits-Backup vor Restore: ${safety}`);
    }
    // stage, then swap: files deleted since the backup must not survive (no merge)
    const staging = path.join(this.backupDir(id), '.restore-staging-' + crypto.randomBytes(3).toString('hex'));
    fs.mkdirSync(staging, { recursive: true });
    try {
      const count = await unzipTo(zip, staging);
      try { fs.rmSync(path.join(staging, 'esmc-backup.json'), { force: true }); } catch {}
      const keep = new Set(['esmc-backups', 'server.jar', 'esmc-jar.json', 'esmc.log', 'esmc.log.old',
        'cache', 'libraries', 'versions', 'quilt-server-launch.jar', 'minecraft_server.jar',
        'forge-installer.jar', '.fabric']);
      for (const e of fs.readdirSync(this.sdir(id))) if (/^forge-.*-shim\.jar$/.test(e)) keep.add(e);
      for (const e of fs.readdirSync(this.sdir(id))) {
        if (keep.has(e)) continue;
        fs.rmSync(path.join(this.sdir(id), e), { recursive: true, force: true });
      }
      for (const e of fs.readdirSync(staging)) {
        fs.renameSync(path.join(staging, e), path.join(this.sdir(id), e));
      }
      this.log(id, `[ESMC] Backup wiederhergestellt / restored: ${name} (${count} Dateien)`);
      this.emitState();
      return count;
    } finally { try { fs.rmSync(staging, { recursive: true, force: true }); } catch {} }
  }
  deleteBackup(id, name) {
    if (!/^backup-[A-Za-z0-9._-]+\.zip$/.test(path.basename(String(name))))
      throw new Error('Ungueltiges Backup');
    const f = path.join(this.backupDir(id), path.basename(String(name)));
    fs.rmSync(f, { force: true });
  }
  listWorlds(id) {
    const base = this.sdir(id); const out = [];
    if (!fs.existsSync(base)) return out;
    for (const e of fs.readdirSync(base, { withFileTypes: true })) {
      if (!e.isDirectory()) continue;
      const full = path.join(base, e.name);
      if (fs.existsSync(path.join(full, 'level.dat'))) {
        let size = 0;
        try { size = walkFiles(full, full, [], null).reduce((a, f) => a + (f.size || 0), 0); } catch {}
        out.push({ name: e.name, size });
      }
    }
    return out;
  }
  async deleteWorld(id, name) {
    const r = this.runtime(id);
    if (r.busy || r.backupBusy || r.restoreBusy) throw new Error('Server ist beschaeftigt - kurz warten');
    const full = this.safePath(id, name);
    if (full === this.sdir(id) || path.dirname(full) !== this.sdir(id) ||
        !fs.existsSync(path.join(full, 'level.dat')))
      throw new Error('Das ist keine Welt (level.dat fehlt) - nicht geloescht');
    if (this.isRunning(id)) await this.stopServer(id);
    if (this.isRunning(id)) throw new Error('Server laeuft noch - Welt nicht geloescht');
    fs.rmSync(full, { recursive: true, force: true });
    this.log(id, `[ESMC] Welt geloescht / world deleted: ${name}`);
    this.emitState();
  }
  // ---------- Lists (whitelist/bans/ops) ----------
  readJsonFile(p, fallback) { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch { return fallback; } }
  async mojangUuid(name) {
    const res = await fetch('https://api.minecraftservices.com/minecraft/profile/lookup/name/' + encodeURIComponent(name),
      { headers: { 'User-Agent': 'EasyServerMC/6.0' }, signal: AbortSignal.timeout(10000) });
    if (res.status === 404) throw new Error('Spieler nicht gefunden (kein Minecraft-Account mit dem Namen): ' + name);
    if (!res.ok) throw new Error('Mojang-Abfrage fehlgeschlagen (HTTP ' + res.status + ') - Internet pruefen');
    const d = await res.json();
    const raw = String(d.id || '').replace(/-/g, '');
    if (!/^[0-9a-fA-F]{32}$/.test(raw)) throw new Error('Mojang-Antwort ungueltig');
    return `${raw.slice(0,8)}-${raw.slice(8,12)}-${raw.slice(12,16)}-${raw.slice(16,20)}-${raw.slice(20)}`.toLowerCase();
  }
  getLists(id) {
    const d = this.sdir(id);
    const names = arr => (Array.isArray(arr) ? arr : []).map(x => x && x.name).filter(Boolean);
    return {
      whitelist: names(this.readJsonFile(path.join(d, 'whitelist.json'), [])),
      bans: names(this.readJsonFile(path.join(d, 'banned-players.json'), [])),
      ops: names(this.readJsonFile(path.join(d, 'ops.json'), [])),
    };
  }
  async listAction(id, kind, action, name) {
    const clean = String(name || '').trim();
    if (!/^[A-Za-z0-9_]{3,16}$/.test(clean)) throw new Error('Ungueltiger Spielername / Invalid player name');
    if (!['whitelist','ban','op'].includes(kind) || !['add','remove'].includes(action))
      throw new Error('Ungueltige Listen-Aktion');
    const cmds = {
      whitelist: { add: `whitelist add ${clean}`, remove: `whitelist remove ${clean}` },
      ban: { add: `ban ${clean}`, remove: `pardon ${clean}` },
      op: { add: `op ${clean}`, remove: `deop ${clean}` },
    };
    if (this.isRunning(id)) { this.sendCommand(id, cmds[kind][action]); return 'command'; }
    // offline: edit JSON directly (whitelist/ops need UUID lookup; store name-only entries Minecraft accepts after resolve on join is unreliable -> use offline UUID)
    const file = { whitelist: 'whitelist.json', ban: 'banned-players.json', op: 'ops.json' }[kind];
    const p = path.join(this.sdir(id), file);
    let arr = [];
    if (fs.existsSync(p)) {
      try { arr = JSON.parse(fs.readFileSync(p, 'utf8')); }
      catch { throw new Error(file + ' ist beschaedigt - nicht ueberschrieben. Bitte Datei pruefen.'); }
      if (!Array.isArray(arr)) throw new Error(file + ' ist beschaedigt - nicht ueberschrieben.');
    }
    arr = arr.filter(x => x && typeof x === 'object');
    if (action === 'add') {
      if (!arr.some(x => (x.name || '').toLowerCase() === clean.toLowerCase())) {
        const srv = this.getServer(id);
        // online-mode servers match the real Mojang UUID; an offline UUID would never work
        const uuid = (srv && srv.onlineMode && !srv.network)
          ? await this.mojangUuid(clean) : this.offlineUuid(clean);
        const entry = { uuid, name: clean };
        if (kind === 'ban') Object.assign(entry, { created: new Date().toISOString(), source: 'ESMC', expires: 'forever', reason: 'Banned by ESMC' });
        if (kind === 'op') Object.assign(entry, { level: 4, bypassesPlayerLimit: false });
        arr.push(entry);
      }
    } else arr = arr.filter(x => (x.name || '').toLowerCase() !== clean.toLowerCase());
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, JSON.stringify(arr, null, 2));
    this.emitState();
    return 'file';
  }
  offlineUuid(name) {
    const hash = crypto.createHash('md5').update('OfflinePlayer:' + name).digest();
    hash[6] = (hash[6] & 0x0f) | 0x30; hash[8] = (hash[8] & 0x3f) | 0x80;
    const h = hash.toString('hex');
    return `${h.slice(0,8)}-${h.slice(8,12)}-${h.slice(12,16)}-${h.slice(16,20)}-${h.slice(20)}`;
  }
  // ---------- Schedules ----------
  getSchedules() { return this.state.schedules; }
  saveSchedule(sch) {
    sch = Object.assign({}, sch);
    if (!this.getServer(sch.serverId)) throw new Error('Zeitplan: Server nicht gefunden');
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(String(sch.time || ''))) throw new Error('Zeitplan: Uhrzeit ungueltig (HH:MM)');
    if (!['restart','backup','start','stop','command'].includes(sch.action)) throw new Error('Zeitplan: Aktion ungueltig');
    if (sch.action === 'command') {
      sch.command = String(sch.command || '').replace(/[\r\n]+/g, ' ').trim();
      if (!sch.command) throw new Error('Zeitplan: Befehl fehlt');
    }
    sch.enabled = sch.enabled !== false;
    if (!sch.id) sch.id = 'sch-' + crypto.randomBytes(3).toString('hex');
    const i = this.state.schedules.findIndex(x => x.id === sch.id);
    if (i >= 0) this.state.schedules[i] = Object.assign({}, this.state.schedules[i], sch);
    else this.state.schedules.push(sch);
    this.save(); this.emitState(); return sch;
  }
  deleteSchedule(id) { this.state.schedules = this.state.schedules.filter(x => x.id !== id); this.save(); this.emitState(); }
  async runSchedules() {
    if (this._schedBusy) return;
    this._schedBusy = true;
    try {
      const now = new Date();
      const day = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
      const nowMin = now.getHours() * 60 + now.getMinutes();
      const due = [];
      for (const sch of [...this.state.schedules]) {
        if (!sch.enabled || !this.getServer(sch.serverId)) continue;
        const [hh, mm] = String(sch.time).split(':').map(Number);
        const diff = nowMin - (hh * 60 + mm);
        if (diff < 0 || diff > 5) continue;              // 5-minute catch-up window
        const key = day + ' ' + sch.time;
        if (sch.lastRun === key) continue;
        sch.lastRun = key; due.push(sch);
      }
      if (due.length) this.save();
      // different servers in parallel, same server sequentially
      const byServer = new Map();
      for (const sch of due) {
        if (!byServer.has(sch.serverId)) byServer.set(sch.serverId, []);
        byServer.get(sch.serverId).push(sch);
      }
      await Promise.allSettled([...byServer.values()].map(async list => {
        for (const sch of list) {
          try {
            if (sch.action === 'restart') {
              if (this.isRunning(sch.serverId)) await this.restartServer(sch.serverId);
              else this.log(sch.serverId, '[ESMC] Zeitplan-Neustart uebersprungen (Server aus).');
            }
            else if (sch.action === 'start') await this.startServer(sch.serverId);
            else if (sch.action === 'stop') await this.stopServer(sch.serverId);
            else if (sch.action === 'backup') await this.createBackup(sch.serverId);
            else if (sch.action === 'command' && sch.command) {
              if (this.runtime(sch.serverId).status === 'running') this.sendCommand(sch.serverId, sch.command);
              else this.log(sch.serverId, '[ESMC] Zeitplan-Befehl uebersprungen (Server aus): ' + sch.command);
            }
          } catch (e) { this.log(sch.serverId, '[ESMC] Zeitplan-Fehler / Schedule error: ' + e.message); }
        }
      }));
    } finally { this._schedBusy = false; }
  }
  // ---------- Velocity network ----------
  writeVelocityConfig() {
    fs.mkdirSync(this.velDir, { recursive: true });
    const net = this.state.network;
    fs.writeFileSync(path.join(this.velDir, 'forwarding.secret'), net.secret);
    const members = this.state.servers.filter(s => s.network);
    const lines = ['config-version = "2.7"', `bind = "0.0.0.0:${net.port}"`,
      `motd = "${String(net.motd || 'EasyServerMC (ESMC) Network').replace(/["\\\r\n]/g, ' ').slice(0, 200)}"`, 'show-max-players = 100',
      `online-mode = ${net.onlineMode !== false}`, 'force-key-authentication = true',
      // BUGFIX v6: the Velocity key is player-info-forwarding-mode. The old
      // "forwarding-mode" key was ignored, Velocity fell back to "none" and
      // Paper rejected every proxied login ("requires you to connect with Velocity").
      'player-info-forwarding-mode = "modern"',
      'forwarding-secret-file = "forwarding.secret"', '', '[servers]'];
    for (const s of members) lines.push(`"${s.id}" = "127.0.0.1:${s.port}"`);
    if (members.length) lines.push('try = [' + members.map(s => `"${s.id}"`).join(', ') + ']');
    lines.push('', '[forced-hosts]', '', '[advanced]', 'compression-threshold = 256', '');
    fs.writeFileSync(path.join(this.velDir, 'velocity.toml'), lines.join('\n'));
    for (const s of members) this.writeProperties(s);
    return members;
  }
  velLogPush(line) {
    this.velLog.push(line); if (this.velLog.length > 1000) this.velLog.splice(0, this.velLog.length - 1000);
    this.onEvent({ type: 'log', id: '__velocity__', line });
  }
  async startNetwork() {
    if (this.velProc && !procExited(this.velProc)) return;
    if (this._velBusy) { this._velCancel = false; return this._velBusy; }
    this._velCancel = false;
    this._velBusy = this._startNetwork().finally(() => { this._velBusy = null; });
    return this._velBusy;
  }
  async _startNetwork() {
    const members = this.writeVelocityConfig();
    if (!members.length) throw new Error('Kein Server im Netzwerk. Aktiviere "Netzwerk" bei mindestens einem Server. / No network member server.');
    const jar = path.join(this.velDir, 'velocity.jar');
    this.velStatus = 'starting'; this.emitState();
    try {
      let velMeta = null;
      try { velMeta = JSON.parse(fs.readFileSync(path.join(this.velDir, 'esmc-velocity.json'), 'utf8')); } catch {}
      let needVel = !isValidJar(jar);
      if (!needVel) {
        // keep Velocity current enough for the Paper versions in the network
        try { await this.velocityUrl();
          if (this._velocityInfo && velMeta && velMeta.version !== this._velocityInfo.version) needVel = true;
          if (!velMeta) needVel = true; // unknown old jar -> refresh once
        } catch { /* offline: keep existing jar */ }
      }
      if (needVel) {
        this.velLogPush('[ESMC] Lade Velocity herunter / Downloading Velocity ...');
        const vurl = await this.velocityUrl();
        await downloadFile(vurl, jar, pct =>
          this.onEvent({ type: 'download', id: '__velocity__', pct, label: 'Velocity' }),
          3, { minBytes: 100000, zipMagic: true, sha256: this._velocityInfo && this._velocityInfo.sha256 });
        try { fs.writeFileSync(path.join(this.velDir, 'esmc-velocity.json'),
          JSON.stringify({ version: this._velocityInfo && this._velocityInfo.version })); } catch {}
        this.velLogPush('[ESMC] Velocity ' + (this._velocityInfo && this._velocityInfo.version) + ' bereit / ready.');
      }
      if (this._velCancel) { this.velStatus = 'stopped'; this.emitState(); return; }
      const java = await this.ensureJava('__velocity__');
      if (this._velCancel) { this.velStatus = 'stopped'; this.emitState(); return; }
      if (!(await portFree(this.state.network.port)))
        throw new Error(`Netzwerk-Port ${this.state.network.port} ist schon belegt / port in use`);
      const proc = spawn(java, [...javaProxyArgs(), '-Djava.net.preferIPv4Stack=true', '-Xms256M', '-Xmx512M', '-jar', 'velocity.jar'],
        { cwd: this.velDir, stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true });
      this.velProc = proc;
      const bufs = { out: '', err: '' };
      const decs = { out: new StringDecoder('utf8'), err: new StringDecoder('utf8') };
      const handle = line => {
        if (!line) return;
        this.velLogPush(line);
        if ((/Done \([\d.]+s\)!/.test(line) || /Done in [\d.]+s/.test(line) || /Listening on/.test(line))
            && this.velProc === proc && this.velStatus === 'starting') { this.velStatus = 'running'; this.emitState(); }
      };
      const onData = key => chunk => {
        bufs[key] += decs[key].write(chunk); let idx;
        while ((idx = bufs[key].indexOf('\n')) >= 0) {
          const line = bufs[key].slice(0, idx).replace(/\r$/, ''); bufs[key] = bufs[key].slice(idx + 1);
          handle(line);
        }
      };
      proc.stdout.on('data', onData('out')); proc.stderr.on('data', onData('err'));
      proc.stdin.on('error', () => {});
      proc.on('error', err => {
        if (this.velProc !== proc) return;
        if (proc.pid === undefined) this.velProc = null;
        this.velStatus = 'error'; this.velLogPush('[ESMC] FEHLER / ERROR: ' + err.message); this.emitState();
      });
      proc.on('exit', code => {
        handle(bufs.out.replace(/\r$/, '')); handle(bufs.err.replace(/\r$/, ''));
        if (this.velProc !== proc) return;
        this.velProc = null;
        this.velStatus = this.velStopping || (code === 0 && this.velStatus === 'running') ? 'stopped' : 'error';
        this.velStopping = false;
        this.velLogPush(`[ESMC] Velocity beendet / ended (Code ${code}).`);
        this.emitState();
      });
      this.emitState();
    } catch (e) { this.velStatus = 'error'; this.velLogPush('[ESMC] FEHLER / ERROR: ' + e.message); this.emitState(); throw e; }
  }
  async stopNetwork() {
    if (!this.velProc || procExited(this.velProc)) {
      if (this._velBusy) this._velCancel = true;
      this.velStatus = 'stopped'; this.emitState(); return;
    }
    this.velStopping = true; this.velStatus = 'stopping'; this.emitState();
    const proc = this.velProc;
    try { proc.stdin.write('end\n'); } catch {}
    if (!(await this.waitExit(proc, 20000))) {
      await this.killTree(proc);
      await this.waitExit(proc, 5000);
    }
    this.velStatus = !procExited(proc) ? 'error' : 'stopped';
    this.emitState();
  }
  setNetworkMember(id, member) {
    const s = this.getServer(id); if (!s) throw new Error('Server nicht gefunden');
    if (member && !NETWORK_TYPES.includes(s.type))
      throw new Error('Velocity-Netzwerk geht nur mit Paper/Purpur-Servern (dieser ist ' + s.type + ')');
    s.network = !!member; this.save(); this.writeProperties(s);
    if (this.isRunning(id)) this.log(id, '[ESMC] Netzwerk-Einstellung geaendert - wirkt nach Server-Neustart.');
    if (this.velProc) { this.writeVelocityConfig(); this.velLogPush('[ESMC] Netzwerk geaendert - Velocity-Neustart noetig, damit es wirkt.'); }
    this.emitState();
  }
  updateNetwork(cfg) {
    cfg = cfg || {};
    if (cfg.port != null) {
      const port = vPort(cfg.port, 'Netzwerk-Port');
      if (this.state.servers.some(x => x.port === port))
        throw new Error('Port ' + port + ' wird schon von einem Server benutzt');
      if (port !== this.state.network.port && this.velProc && !procExited(this.velProc))
        throw new Error('Netzwerk-Port nur bei gestopptem Velocity aenderbar');
      this.state.network.port = port;
    }
    if (cfg.motd != null) this.state.network.motd = String(cfg.motd).replace(/[\r\n]+/g, ' ').slice(0, 200);
    if (cfg.onlineMode != null) this.state.network.onlineMode = !!cfg.onlineMode;
    this.save(); this.writeVelocityConfig(); this.emitState();
  }
  // ---------- Settings / state ----------
  saveSettings(s) {
    s = s || {};
    const cur = this.state.settings;
    if (s.lang != null) cur.lang = s.lang === 'en' ? 'en' : 'de';
    if (typeof s.accent === 'string' && /^#[0-9a-fA-F]{6}$/.test(s.accent)) cur.accent = s.accent;
    if (s.blur != null) cur.blur = Math.min(40, Math.max(0, Number(s.blur) || 0));
    if (s.transparency != null) cur.transparency = Math.min(1, Math.max(0.25, Number(s.transparency) || 0.72));
    if (typeof s.bg === 'string' && /^[a-z]{1,20}$/.test(s.bg)) cur.bg = s.bg;
    if (s.bgImage === null) {
      cur.bgImage = null; cur.bgImageVersion = 0;
      try { fs.rmSync(path.join(this.dataDir, 'background.img'), { force: true }); } catch {}
    } else if (typeof s.bgImage === 'string' && s.bgImage.startsWith('data:image/') && s.bgImage.length < 12 * 1024 * 1024) {
      const m = s.bgImage.match(/^data:image\/(png|jpeg|webp|gif);base64,(.*)$/s);
      if (m) {
        fs.writeFileSync(path.join(this.dataDir, 'background.img'), Buffer.from(m[2], 'base64'));
        cur.bgImageExt = m[1]; cur.bgImage = 'file'; cur.bgImageVersion = Date.now();
      }
    }
    if (s.fontSize != null) cur.fontSize = Math.min(20, Math.max(11, Number(s.fontSize) || 14));
    this.save(); this.emitState();
  }
  getBackground() {
    const ext = (this.state.settings && this.state.settings.bgImageExt) || 'png';
    try {
      const buf = fs.readFileSync(path.join(this.dataDir, 'background.img'));
      return `data:image/${ext};base64,` + buf.toString('base64');
    } catch { return null; }
  }
  async getState() {
    const java = await this.findJava();
    return {
      servers: this.state.servers.map(s => {
        const r = this.runtime(s.id);
        return Object.assign({}, s, {
          status: r.status === 'error' && !this.isRunning(s.id) ? 'error'
            : this.isRunning(s.id) ? (['starting','stopping'].includes(r.status) ? r.status : 'running')
            : (['downloading','starting','stopping','error'].includes(r.status) ? r.status : 'stopped'),
          download: r.download, error: r.error, players: [...r.players],
          addonDir: MOD_TYPES.includes(s.type) ? 'mods' : PLUGIN_TYPES.includes(s.type) ? 'plugins' : null,
          metrics: this.metrics.get(s.id) || [],
        }, this.procStats(s.id));
      }),
      network: Object.assign({}, this.state.network, { secret: undefined,
        running: !!(this.velProc && !procExited(this.velProc)), status: this.velStatus,
        members: this.state.servers.filter(s => s.network).map(s => s.id), log: this.velLog.slice(-200),
      }),
      settings: this.state.settings, schedules: this.state.schedules,
      lanIp: this.lanIp(), publicIp: this.publicIp,
      java: java ? { found: true, version: java.version, path: java.cmd } : { found: false },
      dataDir: this.dataDir,
    };
  }
  async shutdownAll() {
    clearInterval(this.schedTimer); clearInterval(this.metricTimer);
    for (const s of this.state.servers) this.runtime(s.id).cancelStart = true;
    this._velCancel = true;
    await Promise.allSettled([...this.state.servers.map(s => this.stopServer(s.id, 15000)), this.stopNetwork()]);
    const busy = [...this.state.servers.map(s => this.runtime(s.id).busy).filter(Boolean),
      this._velBusy].filter(Boolean);
    if (busy.length) await Promise.race([Promise.allSettled(busy),
      new Promise(res => setTimeout(res, 20000))]);
    // last check: nothing may spawn after we return
    await Promise.allSettled([...this.state.servers.map(s => this.stopServer(s.id, 5000)), this.stopNetwork()]);
  }
}
module.exports = { EsmcCore, downloadFile, httpGetJson, zipStore, unzipTo, sanitizeServer, isValidJar, requiredJava, convertMojmapsToTsrg, mavenRelPath, SERVER_TYPES, PLUGIN_TYPES, MOD_TYPES, NETWORK_TYPES };
