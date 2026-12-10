// 録画：ゲーム画面をキャンバスに描き写して、ゲームの音＋マイクの声と一緒に動画にする
// （スマホは画面録画のAPIがないので、画面の中身を自前で毎フレーム描く）
(function () {
 const $ = id => document.getElementById(id);
 const S = { want: false, on: false, rec: null, chunks: [], canvas: null, g: null, k: 1, timer: 0, dest: null, mic: null, mime: '', blob: null, t0: 0 };
 try { S.want = localStorage.getItem('tsk_rec') === '1' } catch (e) { }

 const MIMES = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4;codecs=avc1,mp4a', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
 const canRec = !!(window.MediaRecorder && HTMLCanvasElement.prototype.captureStream);
 const pickMime = () => MIMES.find(m => { try { return MediaRecorder.isTypeSupported(m) } catch (e) { return false } }) || '';

 // ---------- 画像キャッシュ ----------
 const imgs = {};
 function img(src) { if (!imgs[src]) { const i = new Image(); i.src = src; imgs[src] = i } return imgs[src] }
 const svgs = new Map();
 function svgImg(svg) {
  const key = svg.outerHTML; if (svgs.has(key)) return svgs.get(key);
  const i = new Image(); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(svg)); svgs.set(key, i); return i;
 }

 // ---------- 描き写し ----------
 const SKIP = new Set(['SCRIPT', 'STYLE', 'BR']);
 let gRect = null;
 function rectOf(el) { const r = el.getBoundingClientRect(), k = window.__gs || 1; return { x: (r.left - gRect.left) / k, y: (r.top - gRect.top) / k, w: r.width / k, h: r.height / k } }
 const isClear = c => !c || c === 'transparent' || /rgba\([^)]*,\s*0\)$/.test(c);
 function inlineOnly(el) { for (const c of el.children) { const d = getComputedStyle(c).display; if (!d.startsWith('inline') && c.tagName !== 'BR') return false } return true }
 function textOf(el) { let s = ''; el.childNodes.forEach(n => { if (n.nodeType === 3) s += n.textContent; else if (n.tagName === 'BR') s += '\n'; else if (n.nodeType === 1 && !n.hidden) s += textOf(n) }); return s }

 function drawBg(g, st, r) {
  const dark = st.classList.contains('dark'), im = img(dark ? 'assets/alley-off.jpg' : 'assets/alley-on.jpg');
  g.fillStyle = '#0c0812'; g.fillRect(r.x, r.y, r.w, r.h);
  if (!im.complete || !im.naturalWidth) return;
  if (document.body.classList.contains('vert')) {
   const w = r.w * 1.7, h = w * im.naturalHeight / im.naturalWidth;
   g.drawImage(im, r.x + (r.w - w) / 2, r.y, w, h);
   const gr = g.createLinearGradient(0, r.y + h - 90, 0, r.y + h); gr.addColorStop(0, 'rgba(12,8,18,0)'); gr.addColorStop(1, '#0c0812');
   g.fillStyle = gr; g.fillRect(r.x, r.y + h - 90, r.w, 92);
  } else {
   const s = Math.max(r.w / im.naturalWidth, r.h / im.naturalHeight), w = im.naturalWidth * s, h = im.naturalHeight * s;
   g.drawImage(im, r.x + (r.w - w) / 2, r.y + (r.h - h) / 2, w, h);
  }
  if (st.classList.contains('freeze')) { g.fillStyle = 'rgba(40,40,50,.35)'; g.fillRect(r.x, r.y, r.w, r.h) }
 }

 function wrap(g, text, maxW) {
  const out = [];
  for (const para of text.split('\n')) {
   let line = '';
   for (const ch of para) { if (g.measureText(line + ch).width > maxW && line) { out.push(line); line = ch } else line += ch }
   out.push(line);
  }
  return out;
 }

 function drawText(g, el, cs, r, op) {
  const text = textOf(el).replace(/[ \t]+/g, ' ').trim(); if (!text) return;
  const fs = parseFloat(cs.fontSize) || 14;
  g.font = `${cs.fontStyle} ${cs.fontWeight} ${fs}px ${cs.fontFamily}`;
  const pl = parseFloat(cs.paddingLeft) || 0, pr = parseFloat(cs.paddingRight) || 0, pt = parseFloat(cs.paddingTop) || 0;
  const bw = parseFloat(cs.borderLeftWidth) || 0;
  const maxW = Math.max(fs, r.w - pl - pr - bw * 2 + 2);
  const lines = wrap(g, text, maxW);
  let lh = parseFloat(cs.lineHeight); if (!lh) lh = fs * 1.4;
  let col = cs.color; const chrome = isClear(col) || cs.webkitTextFillColor === 'rgba(0, 0, 0, 0)';
  if (chrome) col = '#ffffff';
  g.save(); g.globalAlpha = op; g.fillStyle = col; g.textBaseline = 'middle';
  const al = cs.textAlign; g.textAlign = al === 'center' ? 'center' : al === 'right' || al === 'end' ? 'right' : 'left';
  const x = g.textAlign === 'center' ? r.x + r.w / 2 : g.textAlign === 'right' ? r.x + r.w - pr - bw : r.x + pl + bw;
  const total = lines.length * lh, y0 = r.y + Math.max(pt + bw, (r.h - total) / 2) + lh / 2;
  const sh = cs.textShadow && cs.textShadow !== 'none' ? cs.textShadow.match(/(rgba?\([^)]*\)|#[0-9a-f]+)\s+(-?[\d.]+)px\s+(-?[\d.]+)px\s+([\d.]+)px/i) : null;
  const sw = parseFloat(cs.webkitTextStrokeWidth) || 0;
  lines.forEach((ln, i) => {
   const y = y0 + i * lh;
   if (sw) { g.lineWidth = sw * 2; g.strokeStyle = cs.webkitTextStrokeColor || '#000'; g.lineJoin = 'round'; g.strokeText(ln, x, y) }
   if (chrome) { g.shadowColor = '#ff2e88'; g.shadowBlur = 14 } else if (sh) { g.shadowColor = sh[1]; g.shadowBlur = parseFloat(sh[4]); g.shadowOffsetX = parseFloat(sh[2]); g.shadowOffsetY = parseFloat(sh[3]) }
   g.fillText(ln, x, y); g.shadowColor = 'transparent'; g.shadowBlur = 0; g.shadowOffsetX = g.shadowOffsetY = 0;
  });
  g.restore();
 }

 function clipTo(g, cs, r) {
  const cp = cs.clipPath; if (!cp || cp === 'none') return false;
  const num = (v, len) => v.endsWith('%') ? parseFloat(v) / 100 * len : parseFloat(v);
  let m = cp.match(/^polygon\((.*)\)$/);
  if (m) { g.beginPath(); m[1].split(',').forEach((pt, i) => { const [a, b] = pt.trim().split(/\s+/); const x = r.x + num(a, r.w), y = r.y + num(b, r.h); i ? g.lineTo(x, y) : g.moveTo(x, y) }); g.closePath(); g.clip(); return true }
  m = cp.match(/^circle\(([^ ]+)(?: at ([^ ]+) ([^ )]+))?\)$/);
  if (m) { const rad = m[1].endsWith('%') ? parseFloat(m[1]) / 100 * Math.hypot(r.w, r.h) / Math.SQRT2 : parseFloat(m[1]) || 0; g.beginPath(); g.arc(r.x + num(m[2] || '50%', r.w), r.y + num(m[3] || '50%', r.h), Math.max(0, rad), 0, Math.PI * 2); g.clip(); return true }
  return false;
 }
 // グラデーションは色を拾って上から下へ
 function gradFill(g, bgi, r) {
  const cols = bgi.match(/rgba?\([^)]*\)|#[0-9a-f]{3,8}\b/gi); if (!cols || !cols.length) return null;
  if (cols.length === 1) return cols[0];
  const gr = bgi.startsWith('radial') ? g.createRadialGradient(r.x + r.w / 2, r.y + r.h / 2, 0, r.x + r.w / 2, r.y + r.h / 2, Math.max(r.w, r.h) / 2) : g.createLinearGradient(r.x, r.y, r.x, r.y + r.h);
  cols.slice(0, 6).forEach((c, i, a) => { try { gr.addColorStop(i / (a.length - 1), c) } catch (e) { } }); return gr;
 }
 function drawEl(g, el, op) {
  if (SKIP.has(el.tagName) || el.hidden) return;
  const cs = getComputedStyle(el);
  if (cs.display === 'none' || cs.visibility === 'hidden') return;
  op *= parseFloat(cs.opacity); if (op < .02) return;
  if (!el.getClientRects().length) return;
  const r = rectOf(el);
  g.save(); const clipped = clipTo(g, cs, r);
  if (el.id === 'stage') { drawBg(g, el, r) }
  else if (r.w > 0 && r.h > 0) {
   g.save(); g.globalAlpha = op;
   const rad = Math.min(parseFloat(cs.borderTopLeftRadius) || 0, r.w / 2, r.h / 2);
   if (!isClear(cs.backgroundColor)) { g.fillStyle = cs.backgroundColor; g.beginPath(); g.roundRect ? g.roundRect(r.x, r.y, r.w, r.h, rad) : g.rect(r.x, r.y, r.w, r.h); g.fill() }
   const bgi = cs.backgroundImage;
   if (bgi && bgi.startsWith('url(')) { const im = img(bgi.slice(4, -1).replace(/["']/g, '')); if (im.complete && im.naturalWidth) g.drawImage(im, r.x, r.y, r.w, r.h) }
   else if (bgi && /gradient/.test(bgi) && !/repeating/.test(bgi) && !el.classList.contains('chrome')) { const f = gradFill(g, bgi, r); if (f) { g.fillStyle = f; g.beginPath(); g.roundRect ? g.roundRect(r.x, r.y, r.w, r.h, rad) : g.rect(r.x, r.y, r.w, r.h); g.fill() } }
   const bw = parseFloat(cs.borderTopWidth) || 0;
   if (bw && !isClear(cs.borderTopColor) && cs.borderTopStyle !== 'none') { g.lineWidth = bw; g.strokeStyle = cs.borderTopColor; g.beginPath(); g.roundRect ? g.roundRect(r.x + bw / 2, r.y + bw / 2, r.w - bw, r.h - bw, rad) : g.rect(r.x, r.y, r.w, r.h); g.stroke() }
   g.restore();
  }
  const tag = el.tagName;
  if (tag === 'IMG' || tag === 'VIDEO' || tag === 'CANVAS') {
   try { if ((tag !== 'IMG' || el.complete) && r.w > 0) { g.save(); g.globalAlpha = op; g.drawImage(el, r.x, r.y, r.w, r.h); g.restore() } } catch (e) { }
   g.restore(); return;
  }
  if (tag === 'svg') { const im = svgImg(el); if (im.complete && im.naturalWidth) { g.save(); g.globalAlpha = op; g.drawImage(im, r.x, r.y, r.w, r.h); g.restore() } g.restore(); return }
  if (el.id !== 'stage' && el.children.length === 0 || (el.children.length && inlineOnly(el) && textOf(el).trim())) { drawText(g, el, cs, r, op); g.restore(); return }
  // 子どもは重なり順（z-index）の低い順に
  const kids = [...el.children].map((c, i) => ({ c, i, z: parseInt(getComputedStyle(c).zIndex) || 0 })).sort((a, b) => a.z - b.z || a.i - b.i);
  for (const k of kids) drawEl(g, k.c, op);
  g.restore();
 }

 function frame() {
  if (!S.on) return;
  const game = $('game'), g = S.g;
  gRect = game.getBoundingClientRect();
  g.setTransform(S.k, 0, 0, S.k, 0, 0);
  g.fillStyle = '#0b0710'; g.fillRect(0, 0, S.canvas.width, S.canvas.height);
  try { drawEl(g, game, 1) } catch (e) { }
  // 右下に小さく看板
  g.save(); g.font = `400 ${document.body.classList.contains('vert') ? 13 : 16}px "Dela Gothic One",sans-serif`; g.textAlign = 'right'; g.fillStyle = 'rgba(255,255,255,.75)';
  g.shadowColor = '#ff2e88'; g.shadowBlur = 8; g.fillText('ツッコミリハーサル☆NIGHT', S.canvas.width / S.k - 10, S.canvas.height / S.k - 10); g.restore();
 }

 // ---------- 録画の開始・停止 ----------
 // 全部の録画（S.rec）と、1問ずつの名場面クリップ（S.cur）を同じ映像・音から同時に録る
 // 「考える時間」は一時停止して、動画に入れない
 const clock = () => S.paused ? S.pausedAt - S.pauseSum : performance.now() - S.pauseSum;
 function newRec(push) {
  const r = new MediaRecorder(S.stream, S.mime ? { mimeType: S.mime, videoBitsPerSecond: 3000000 } : {});
  r.ondataavailable = e => { if (e.data && e.data.size) push(e.data) };
  return r;
 }
 function start() {
  if (!canRec || S.on) return false;
  const game = $('game'), vert = document.body.classList.contains('vert');
  const W = game.offsetWidth, H = game.offsetHeight; S.k = vert ? 2 : 1.25;
  S.canvas = document.createElement('canvas'); S.canvas.width = Math.round(W * S.k / 2) * 2; S.canvas.height = Math.round(H * S.k / 2) * 2;
  S.g = S.canvas.getContext('2d');
  const vs = S.canvas.captureStream(30), tracks = [...vs.getVideoTracks()];
  const t = window.recTap && window.recTap();
  if (t && t.c) {
   S.dest = t.c.createMediaStreamDestination(); t.master.connect(S.dest);
   if (window.__micSrc) { S.mic = t.c.createGain(); S.mic.gain.value = 1.2; window.__micSrc.connect(S.mic); S.mic.connect(S.dest) }
   tracks.push(...S.dest.stream.getAudioTracks());
  }
  S.stream = new MediaStream(tracks);
  S.mime = pickMime(); S.chunks = []; S.blob = null; S.clips = []; S.cur = null; S.paused = false; S.pauseSum = 0;
  try { S.rec = newRec(d => S.chunks.push(d)) } catch (e) { return false }
  S.rec.start(1000); S.on = true; S.t0 = performance.now();
  S.timer = setInterval(frame, 1000 / 30); frame();
  $('recTag').hidden = false;
  return true;
 }
 function pause() { if (!S.on || S.paused) return; S.paused = true; S.pausedAt = performance.now(); for (const r of [S.rec, S.cur && S.cur.rec]) try { r && r.state === 'recording' && r.pause() } catch (e) { } }
 function resume() { if (!S.on || !S.paused) return; S.paused = false; S.pauseSum += performance.now() - S.pausedAt; for (const r of [S.rec, S.cur && S.cur.rec]) try { r && r.state === 'paused' && r.resume() } catch (e) { } }
 function clipStart(label) {
  if (!S.on || S.cur) return;
  const c = { label, chunks: [], t0: clock(), info: null };
  try { c.rec = newRec(d => c.chunks.push(d)); c.rec.start(1000); if (S.paused) c.rec.pause() } catch (e) { return }
  S.cur = c;
 }
 function clipEnd(info) {
  const c = S.cur; if (!c) return Promise.resolve(); S.cur = null; c.info = info || c.info; c.sec = (clock() - c.t0) / 1000;
  return new Promise(res => { c.rec.onstop = () => { c.blob = new Blob(c.chunks, { type: (S.mime || 'video/webm').split(';')[0] }); if (c.blob.size) S.clips.push(c); res() }; try { c.rec.stop() } catch (e) { res() } });
 }
 function stop() {
  return new Promise(async res => {
   if (!S.on) return res(null);
   if (S.paused) resume();
   await clipEnd();
   S.on = false; clearInterval(S.timer); $('recTag').hidden = true; S.sec = (clock() - 0 - S.t0) / 1000;
   S.rec.onstop = () => {
    try { const t = window.recTap && window.recTap(); if (t && S.dest) t.master.disconnect(S.dest); if (S.mic) { window.__micSrc && window.__micSrc.disconnect(S.mic); S.mic = null } } catch (e) { }
    S.blob = new Blob(S.chunks, { type: (S.mime || 'video/webm').split(';')[0] }); res(S.blob);
   };
   S.rec.stop();
  });
 }
 // マイクがあとから開いたら録画にも混ぜる
 function addMic(src) { if (!S.on || S.mic || !window.recTap) return; const t = window.recTap(); S.mic = t.c.createGain(); S.mic.gain.value = 1.2; src.connect(S.mic); S.mic.connect(S.dest) }

 // ---------- 保存・シェアの札（SNSごと） ----------
 const GAME_URL = 'https://tiiu-tech.github.io/tsukkomi-dojo/';
 // 長さの上限（秒）：X は無料アカウント、Reels・ショートは最大3分
 const SNS = [
  { key: 'x', name: 'X', max: 140, tags: '#ツッコミリハーサル #漫才 #ツッコミ', up: 'https://x.com/compose/post' },
  { key: 'tt', name: 'TikTok', max: 600, tags: '#ツッコミリハーサル #漫才 #ツッコミ #お笑い', up: 'https://www.tiktok.com/tiktokstudio/upload' },
  { key: 'ig', name: 'Instagram', max: 180, tags: '#ツッコミリハーサル #漫才 #ツッコミ #リール', up: 'https://www.instagram.com/' },
  { key: 'yt', name: 'YouTubeショート', max: 180, tags: '#Shorts #ツッコミリハーサル #漫才', up: 'https://www.youtube.com/upload' }
 ];
 const mmss = s => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
 function stamp() { const d = new Date(), p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}_${p(d.getHours())}${p(d.getMinutes())}` }
 function caption(sns, item) {
  const what = item.info ? `${item.label}のツッコミ「${item.info.name}」${item.info.pts}pt` : '漫才に通しでツッコんでみた';
  return `${what}\n${sns.tags}\n${sns.key === 'ig' || sns.key === 'tt' ? 'プロフのリンクから遊べるで' : '遊ぶ→ ' + GAME_URL}`;
 }
 let toastT = 0;
 function toast(msg) { const t = $('recToast'); if (!t) return; t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => t.hidden = true, 4200) }
 function showDone() {
  if (!S.blob || !S.blob.size) return;
  const box = $('recDone'), ext = S.blob.type.includes('mp4') ? 'mp4' : 'webm';
  const items = [...S.clips.map((c, i) => ({ ...c, id: 'c' + i, name: `tsukkomi-rehearsal_${stamp()}_${String(i + 1).padStart(2, '0')}.${ext}` })),
   { label: '全部', id: 'all', blob: S.blob, sec: S.sec, info: null, name: `tsukkomi-rehearsal_${stamp()}.${ext}` }];
  items.forEach(it => { it.url = URL.createObjectURL(it.blob); it.file = new File([it.blob], it.name, { type: it.blob.type }) });
  const best = S.clips.reduce((b, c, i) => c.info && (!b || c.info.pts > b.info.pts) ? { ...c, id: 'c' + i } : b, null);
  let sel = items.find(it => it.id === (best ? best.id : 'all'));
  box.innerHTML = `<p class="rt">🎬 録画できたで</p>
   <div class="clips">${items.map(it => `<button class="chip${it.id === sel.id ? ' on' : ''}" data-id="${it.id}">${it.id === 'all' ? '📼 全部' : (best && it.id === best.id ? '★ ' : '') + it.label}<small>${mmss(it.sec)}${it.info ? '・' + it.info.pts + 'pt' : ''}</small></button>`).join('')}</div>
   <video id="recVideo" controls playsinline></video>
   <p class="rh">${S.clips.length ? '1問ずつの名場面クリップは、ボケ→ツッコミ→反応だけ（考えてる時間は入らへん）' : ''}</p>
   <div class="sns">${SNS.map(s => `<button class="snsb ${s.key}" data-k="${s.key}">${s.name}<small></small></button>`).join('')}</div>
   <div class="rbtns"><button class="playsub" id="recShare">📤 その他・保存</button><button class="playsub" id="recClose">閉じる</button></div>
   <p class="rn">${ext === 'mp4' ? '' : 'この端末ではWebM形式になるで（SNSに上げるならmp4に変換してな）。'}読み上げのセリフの声は入らへん（字幕は入る）。</p>
   <p class="rtoast" id="recToast" hidden></p>`;
  const paintSel = () => {
   $('recVideo').src = sel.url;
   box.querySelectorAll('.chip').forEach(b => b.classList.toggle('on', b.dataset.id === sel.id));
   box.querySelectorAll('.snsb').forEach(b => { const s = SNS.find(x => x.key === b.dataset.k), over = sel.sec > s.max + 1; b.classList.toggle('over', over); b.querySelector('small').textContent = over ? `${mmss(s.max)}まで` : 'に上げる' });
  };
  box.querySelectorAll('.chip').forEach(b => b.onclick = () => { sel = items.find(it => it.id === b.dataset.id); paintSel() });
  const canShare = f => { try { return navigator.canShare && navigator.canShare({ files: [f] }) } catch (e) { return false } };
  const download = it => { const a = document.createElement('a'); a.href = it.url; a.download = it.name; document.body.append(a); a.click(); a.remove() };
  box.querySelectorAll('.snsb').forEach(b => b.onclick = async () => {
   const s = SNS.find(x => x.key === b.dataset.k);
   if (sel.sec > s.max + 1) { toast(`${s.name}は${mmss(s.max)}までやで。上の名場面クリップを選んでな`); return }
   const cap = caption(s, sel);
   try { await navigator.clipboard.writeText(cap) } catch (e) { }
   if (canShare(sel.file)) {
    toast(`キャプションをコピーしたで。出てきた一覧から「${s.name}」を選んで、説明欄に貼り付けてな`);
    try { await navigator.share({ files: [sel.file], text: cap }) } catch (e) { }
   } else {
    download(sel);
    toast(`動画を保存して、キャプションをコピーしたで。開いた${s.name}の画面で動画を選んで、説明欄に貼り付けてな`);
    window.open(s.up, '_blank', 'noopener');
   }
  });
  $('recShare').onclick = async () => { if (canShare(sel.file)) { try { await navigator.share({ files: [sel.file], text: '#ツッコミリハーサル で漫才にツッコんでみた' }) } catch (e) { } } else download(sel) };
  $('recClose').onclick = () => { box.hidden = true; $('recVideo').pause() };
  box.hidden = false; paintSel();
 }

 // ---------- 看板のスイッチ ----------
 function paint() { const b = $('recBtn'); if (!b) return; b.textContent = S.want ? '🎬 録画しながら遊ぶ：ON' : '🎬 録画しながら遊ぶ：OFF'; b.classList.toggle('on', S.want) }
 function init() {
  const b = $('recBtn'); if (!b) return;
  if (!canRec) { b.hidden = true; return }
  paint();
  b.onclick = () => { S.want = !S.want; try { localStorage.setItem('tsk_rec', S.want ? '1' : '0') } catch (e) { } paint() };
  $('recTag').onclick = async () => { await stop(); showDone() };
 }
 window.Rec = { get want() { return S.want && canRec }, get on() { return S.on }, start, stop, showDone, addMic, pause, resume, clipStart, clipEnd };
 if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
