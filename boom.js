// ツッコミリハーサル☆NIGHT — 度肝を抜く演出（Boom）
// 押すたびに世界がひっくり返る。game.js の効果音（noise/tone/airhorn…）と画像（IMG）を使う。
const Boom = (() => {
 const stage = () => document.getElementById('stage');
 const rnd = (a, b) => a + Math.random() * (b - a);
 const pick = a => a[Math.floor(Math.random() * a.length)];
 const wait = ms => new Promise(r => setTimeout(r, ms));
 let layer = null, round = 0, deck = [], evDeck = [];

 function el(tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
 function overlay(cls, html) { const o = el('div', 'boom ' + cls, html); layer.append(o); return o; }
 function kill(o, ms) { setTimeout(() => o.remove(), ms); }
 function stageBg() {
  const cs = getComputedStyle(stage()), m = cs.backgroundImage.match(/url\(["']?([^"')]+)["']?\)/);
  return m ? m[1] : 'assets/alley-on.jpg';
 }
 function br(e) { const r = e.getBoundingClientRect(), k = window.__gs || 1; return { left: r.left / k, top: r.top / k, width: r.width / k, height: r.height / k, right: r.right / k, bottom: r.bottom / k } }
 function rectIn(e) { const s = br(stage()), r = br(e); return { x: r.left - s.left, y: r.top - s.top, w: r.width, h: r.height }; }
 function shake(power = 1, ms = 500) {
  stage().animate(Array.from({ length: 8 }, (_, i) => ({ translate: i === 7 ? '0 0' : `${rnd(-14, 14) * power}px ${rnd(-10, 10) * power}px`, rotate: i === 7 ? '0deg' : `${rnd(-1.5, 1.5) * power}deg` })), { duration: ms, easing: 'linear' });
 }
 function boomSnd(big = 1) {
  const c = ctx(); if (!c) return; const t = c.currentTime;
  tone(t, 55, .6 * big, .9, 'sine'); noise(t, .5 * big, .9, 180, .6, null, 'lowpass'); noise(t, .15, .6, 2500, 1);
 }
 function whoosh(up = true) {
  const c = ctx(); if (!c) return; const t = c.currentTime, o = c.createOscillator(), g = c.createGain();
  o.type = 'sawtooth'; o.frequency.setValueAtTime(up ? 200 : 1800, t); o.frequency.exponentialRampToValueAtTime(up ? 2200 : 120, t + .35);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.08, t + .05); g.gain.exponentialRampToValueAtTime(.0001, t + .4);
  o.connect(g); g.connect(sfxBus); o.start(t); o.stop(t + .45); noise(t, .4, .25, up ? 3000 : 900, .5);
 }

 // ---------- 当たったときの大技 ----------
 const WORDS = ['なんでやねん!!', 'どないやねん!', 'アホか!!', 'ちゃうやろ!!', 'ええかげんにせえ!', 'しばくぞ!!', 'もうええわ!!'];

 // 1) 太陽光線の上に、立体のブロック文字が落ちてくる
 function block3d(word) {
  word ||= pick(WORDS);
  const o = overlay('sunburst', `<div class="b3d">${[...word].map((ch, i) => `<span style="--i:${i}">${ch}</span>`).join('')}</div>`);
  boomSnd(1); shake(1.4, 600);
  [...o.querySelectorAll('span')].forEach((s, i) => setTimeout(() => tone(ctx().currentTime, 200 + i * 90, .08, .12, 'square'), 60 * i));
  kill(o, 1700); return wait(1500);
 }
 // 2) ポップアートの格子（同じ顔が12色で並ぶ）
 function popgrid() {
  const cols = ['#ff2e88', '#19e6ff', '#ffd23a', '#a34bff', '#3dff7a', '#ff6a00', '#ffffff', '#0047ff', '#ff0040', '#00ffd0', '#ffe600', '#ff7cc4'];
  let cells = '';
  for (let i = 0; i < 12; i++) cells += `<i style="--c:${cols[i]};--h:${i * 30}deg;--d:${(i % 4 + Math.floor(i / 4)) * 45}ms"><img src="${i % 3 === 1 ? IMG.fluffyHit : IMG.gochaHit}" alt=""></i>`;
  const o = overlay('popgrid', `<div class="cells">${cells}</div><p class="cap">ツッコミ職人, 2004</p>`);
  airhorn(); shake(.6, 400);
  for (let k = 0; k < 4; k++) setTimeout(() => noise(ctx().currentTime, .05, .5, 6000, 1), k * 180);
  kill(o, 1800); return wait(1650);
 }
 // 3) 漫画のコマ割りで、顔のどアップ
 function manga() {
  const o = overlay('manga', `
   <div class="p p1" style="background-image:url(${IMG.gochaHit})"></div>
   <div class="p p2" style="background-image:url(${IMG.fluffyHit})"></div>
   <div class="p p3"><b>バ<br>シ<br>ー<br>ン</b></div>`);
  whoosh(); setTimeout(() => boomSnd(.8), 160); shake(.8, 400);
  kill(o, 1500); return wait(1350);
 }
 // 4) 世界が割れて落ちる
 function shatter() {
  const s = stage(), W = s.clientWidth, H = s.clientHeight, bg = stageBg();
  const crack = overlay('crack', crackSvg(W * .5, H * .55, W, H)); boomSnd(1.3); shake(2, 500);
  const holder = el('div', 'boom shards'); s.prepend(holder);
  const pts = [], C = 6, R = 4;
  for (let r = 0; r <= R; r++) for (let c = 0; c <= C; c++) pts.push([c / C * 100 + (c % C ? rnd(-6, 6) : 0), r / R * 100 + (r % R ? rnd(-8, 8) : 0)]);
  setTimeout(() => {
   s.classList.add('void'); crack.remove();
   for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
    const a = pts[r * (C + 1) + c], b = pts[r * (C + 1) + c + 1], d = pts[(r + 1) * (C + 1) + c], e = pts[(r + 1) * (C + 1) + c + 1];
    for (const tri of [[a, b, e], [a, e, d]]) {
     const sh = el('i'); sh.style.backgroundImage = `url(${bg})`;
     sh.style.clipPath = `polygon(${tri.map(p => p[0] + '% ' + p[1] + '%').join(',')})`; holder.append(sh);
     const cx = (tri[0][0] + tri[1][0] + tri[2][0]) / 3 - 50;
     sh.animate([{ transform: 'translate(0,0) rotate(0)' }, { transform: `translate(${cx * rnd(3, 9)}px, ${H * rnd(.9, 1.6)}px) rotate(${rnd(-80, 80)}deg)`, opacity: .4 }],
      { duration: rnd(700, 1200), delay: rnd(0, 250), easing: 'cubic-bezier(.5,0,.9,.6)', fill: 'forwards' });
    }
   }
   noise(ctx().currentTime, .9, .5, 5000, .5);
  }, 260);
  setTimeout(() => { holder.remove(); s.classList.remove('void'); s.animate([{ opacity: 0, filter: 'brightness(3)' }, { opacity: 1, filter: 'none' }], 350) }, 1700);
  return wait(1700);
 }
 function crackSvg(x, y, W, H) {
  let p = '';
  for (let i = 0; i < 14; i++) {
   let a = i / 14 * Math.PI * 2 + rnd(-.2, .2), px = x, py = y, d = `M${x},${y}`;
   for (let k = 0; k < 6; k++) { a += rnd(-.35, .35); const L = rnd(30, 120); px += Math.cos(a) * L; py += Math.sin(a) * L; d += ` L${px.toFixed(0)},${py.toFixed(0)}`; }
   p += `<path d="${d}"/>`;
  }
  for (let r of [40, 95, 170]) p += `<circle cx="${x}" cy="${y}" r="${r + rnd(-10, 10)}" stroke-dasharray="${rnd(20, 60)} ${rnd(10, 40)}"/>`;
  return `<svg viewBox="0 0 ${W} ${H}" width="100%" height="100%">${p}</svg>`;
 }
 // 5) 画面ごと縦にぐるっと一回転
 function tumble() {
  whoosh(); const s = stage();
  s.animate([{ transform: 'perspective(900px) rotateX(0) scale(1)' }, { transform: 'perspective(900px) rotateX(180deg) scale(.8)', filter: 'blur(3px)' }, { transform: 'perspective(900px) rotateX(360deg) scale(1)' }],
   { duration: 900, easing: 'cubic-bezier(.6,0,.3,1)' });
  setTimeout(() => boomSnd(.9), 880); confetti(80);
  return wait(950);
 }
 // 6) ゴチャゴチャがカメラに激突して、レンズが割れる
 function zoomcrash() {
  const g = document.getElementById('gochaImg'), r = rectIn(g), s = stage();
  const im = el('img', 'boom flyer'); im.src = IMG.gochaHit; Object.assign(im.style, { left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px' });
  layer.append(im); g.style.visibility = 'hidden'; whoosh();
  const dx = s.clientWidth / 2 - (r.x + r.w / 2), dy = s.clientHeight / 2 - (r.y + r.h / 2);
  im.animate([{ transform: 'translate(0,0) scale(1) rotate(0)' }, { transform: `translate(${dx}px,${dy}px) scale(7) rotate(-25deg)` }], { duration: 260, easing: 'cubic-bezier(.7,0,1,.6)', fill: 'forwards' });
  let glass;
  setTimeout(() => { glass = overlay('crack glass', crackSvg(s.clientWidth * .5, s.clientHeight * .45, s.clientWidth, s.clientHeight)); boomSnd(1.4); shake(2.2, 600) }, 260);
  setTimeout(() => im.animate([{ transform: `translate(${dx}px,${dy}px) scale(7) rotate(-25deg)` }, { transform: `translate(${dx}px,${dy + s.clientHeight * 1.5}px) scale(7) rotate(-15deg)` }], { duration: 900, easing: 'cubic-bezier(.6,0,1,1)', fill: 'forwards' }), 750);
  setTimeout(() => { im.remove(); glass?.remove(); g.style.visibility = '' }, 1650);
  return wait(1650);
 }
 // 7) 解析モード（モザイク＋計測の枠）
 function pixelscan() {
  const o = overlay('scan', '<p class="hud top">OBSERVING HUMAN CULTURE: "TSUKKOMI" (2004) ▮ REC</p>');
  for (const id of ['gochaImg', 'fluffyImg']) {
   const im = document.getElementById(id), r = rectIn(im), cv = el('canvas', 'px');
   const k = 22 / r.w; cv.width = Math.max(8, Math.round(r.w * k)); cv.height = Math.max(8, Math.round(r.h * k));
   try { cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height) } catch { }
   Object.assign(cv.style, { left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px' }); o.append(cv);
   const box = el('div', 'tag', `${id === 'gochaImg' ? 'GOCHA.BOKE' : 'FLUFFY.TSUKKOMI'} <b>${(rnd(90, 999)).toFixed(1)}%</b>`);
   Object.assign(box.style, { left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px' }); o.append(box);
  }
  for (let k = 0; k < 6; k++) setTimeout(() => tone(ctx().currentTime, 1800 + k * 220, .04, .07, 'square'), k * 110);
  kill(o, 1500); return wait(1400);
 }
 // 8) めまいズーム（背景だけ伸びる）
 function dolly() {
  const o = el('div', 'boom dolly'); o.style.backgroundImage = `url(${stageBg()})`; stage().prepend(o); whoosh(false);
  o.animate([{ transform: 'scale(1)', filter: 'none' }, { transform: 'scale(1.9)', filter: 'blur(2px) saturate(2)' }, { transform: 'scale(1)', filter: 'none' }], { duration: 1100, easing: 'ease-in-out' });
  const lines = overlay('speedlines'); kill(lines, 1100); kill(o, 1100); setTimeout(() => boomSnd(.8), 520);
  return wait(1100);
 }

 // ---------- 沼田さんの素材から ----------
 const SUR = { figure: 'assets/surprise/gocha_figure.png', sticker: 'assets/surprise/gocha_sticker.png', achoo: 'assets/surprise/gocha_achoo.png',
  vids: [['assets/surprise/fluffy_subway.mp4', '地下街', '覆面の男、ラッシュの地下街で考えごと'], ['assets/surprise/fluffy_platform.mp4', '駅のホーム', '覆面の男、トランク片手にホームを闊歩'], ['assets/surprise/gocha_barber_escape.mp4', 'マイアミの床屋', '散髪中の毛むくじゃら、カメレオンと脱走'] ], denim: 'assets/surprise/fluffy_denim.png' };
 // 9) フィギュア化決定（回る台座の上でゴチャが回転）
 function figure() {
  const o = overlay('figurize', `<div class="rays"></div><div class="stand"><img src="${SUR.figure}" alt=""><i class="base"></i></div>
   <p class="t">祝 フィギュア化決定!!</p><p class="tag">1/6スケール ゴチャゴチャ<br><b>限定 500体</b></p>`);
  boomSnd(1.1); airhorn(); shake(1, 500); confetti(60);
  for (let k = 0; k < 5; k++) setTimeout(() => tone(ctx().currentTime, 1500 + k * 260, .05, .1, 'triangle'), 300 + k * 120);
  kill(o, 2000); return wait(1850);
 }
 // 10) シール爆弾（画面中にペタペタ貼られて、最後にベリッとはがれる）
 function stickerBomb() {
  const o = overlay('stickers', ''); const n = 11;
  for (let i = 0; i < n; i++) setTimeout(() => {
   const im = el('img'); im.src = i % 4 === 3 ? SUR.figure : SUR.sticker;
   im.style.left = rnd(-4, 82) + '%'; im.style.top = rnd(-8, 62) + '%'; im.style.setProperty('--r', rnd(-28, 28) + 'deg'); im.style.setProperty('--w', rnd(16, 30) + '%');
   o.append(im); tone(ctx().currentTime, 220 + rnd(0, 80), .05, .25, 'square'); noise(ctx().currentTime, .05, .5, 3000, 1);
  }, i * 85);
  setTimeout(() => { o.classList.add('peel'); scratch(); whoosh(false) }, n * 85 + 500);
  kill(o, n * 85 + 1100); return wait(n * 85 + 950);
 }
 const BIG = { block3d, popgrid, manga, shatter, tumble, zoomcrash, pixelscan, dolly, figure, stickerBomb };

 // ---------- スベったとき ----------
 function rewind() {
  const o = overlay('vhs', '<p>◀◀ 巻き戻し</p><span class="tc">00:00:0' + Math.floor(rnd(1, 9)) + ':' + String(Math.floor(rnd(10, 59))) + '</span>');
  scratch(); const c = ctx(); if (c) { const t = c.currentTime, w = c.createOscillator(), g = c.createGain(); w.frequency.setValueAtTime(900, t); w.frequency.linearRampToValueAtTime(300, t + .9);
   g.gain.setValueAtTime(.05, t); g.gain.linearRampToValueAtTime(.0001, t + .95); w.connect(g); g.connect(sfxBus); w.start(t); w.stop(t + 1) }
  stage().classList.add('vhsing'); setTimeout(() => stage().classList.remove('vhsing'), 1000);
  kill(o, 1100); return wait(1000);
 }
 function melt() {
  const o = overlay('silence', '<b>シーン…</b>');
  for (const id of ['gochaImg', 'fluffyImg']) document.getElementById(id).animate([{ scale: '1 1' }, { scale: '1.4 .25' }, { scale: '1.4 .25' }, { scale: '1 1' }], { duration: 1500, easing: 'ease-in-out' });
  const c = ctx(); if (c) for (let k = 0; k < 6; k++) { tone(c.currentTime + .3 + k * .22, 4200, .04, .05, 'sine'); tone(c.currentTime + .36 + k * .22, 4200, .04, .04, 'sine') }
  kill(o, 1600); return wait(1500);
 }

 // ---------- 問題の合間のドッキリ ----------
 async function blackout() {
  const o = overlay('blackout', '<p>停電!?</p>'); const s = stage();
  const move = e => { const r = br(s); o.style.setProperty('--x', (e.clientX / (window.__gs || 1) - r.left) + 'px'); o.style.setProperty('--y', (e.clientY / (window.__gs || 1) - r.top) + 'px') };
  s.addEventListener('pointermove', move); noise(ctx().currentTime, .25, .7, 120, .5, null, 'lowpass');
  await wait(1700);
  const jump = el('img', 'boom jumpscare'); jump.src = IMG.gochaHit; layer.append(jump);
  airhorn(); boomSnd(1.2); shake(2.5, 700); o.classList.add('flash');
  await wait(900); s.removeEventListener('pointermove', move); o.remove(); jump.remove();
 }
 async function fakeError() {
  const n = 7, ws = [];
  for (let i = 0; i < n; i++) {
   await wait(110);
   const w = overlay('errwin', `<div class="tt">ツッコミリハーサル.exe <i>×</i></div><p><b>!!</b> ツッコミ不足エラー<br><small>ボケが ${Math.floor(rnd(3, 99))} 個 たまっています</small></p><button>ゆるさん</button>`);
   w.style.left = (12 + i * 5) + '%'; w.style.top = (10 + i * 6) + '%'; ws.push(w);
   tone(ctx().currentTime, 880, .09, .12, 'square'); tone(ctx().currentTime + .1, 660, .12, .12, 'square');
  }
  await Promise.race([wait(2600), new Promise(r => ws.forEach(w => w.querySelector('button').onclick = r))]);
  boomSnd(1); shake(1.5, 400);
  ws.forEach((w, i) => w.animate([{ transform: 'none' }, { transform: `translate(${rnd(-600, 600)}px,${rnd(-400, 600)}px) rotate(${rnd(-720, 720)}deg) scale(.2)`, opacity: 0 }], { duration: 700, delay: i * 30, fill: 'forwards', easing: 'cubic-bezier(.3,.1,.6,1)' }));
  await wait(800); ws.forEach(w => w.remove());
 }
 async function patrol() {
  const o = overlay('patrol', '<i class="car"></i><p>そこの2人、止まりなさ〜い</p>');
  const c = ctx(); if (c) { const t = c.currentTime, s = c.createOscillator(), l = c.createOscillator(), lg = c.createGain(), g = c.createGain();
   s.type = 'triangle'; s.frequency.value = 900; l.frequency.value = 3; lg.gain.value = 250; l.connect(lg); lg.connect(s.frequency);
   s.frequency.setValueAtTime(950, t); s.frequency.linearRampToValueAtTime(700, t + 2.2);
   g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.12, t + .9); g.gain.exponentialRampToValueAtTime(.0001, t + 2.2);
   s.connect(g); g.connect(sfxBus); s.start(t); l.start(t); s.stop(t + 2.3); l.stop(t + 2.3) }
  await wait(2300); o.remove();
 }
 async function crowd() {
  let ppl = ''; for (let i = 0; i < 26; i++) ppl += `<i style="left:${i * 4 - 2 + rnd(-1, 1)}%;--h:${rnd(.7, 1.2)};--d:${rnd(0, 300)}ms"></i>`;
  const o = overlay('crowd', `<div class="ppl">${ppl}</div><p>ツッ・コ・ミ!! ツッ・コ・ミ!!</p>`);
  airhorn(); laugh(3);
  for (let k = 0; k < 4; k++) setTimeout(() => { noise(ctx().currentTime, .12, .6, 1500, .7); o.classList.toggle('up') }, k * 430);
  await wait(2200); o.remove();
 }
 async function purikuraTime() {
  const o = overlay('puritime', '<p class="t">プリクラタイム!</p><b class="n"></b>');
  const n = o.querySelector('.n');
  for (const k of ['3', '2', '1']) { n.textContent = k; n.animate([{ scale: 2.2, opacity: 0 }, { scale: 1, opacity: 1 }], 280); tone(ctx().currentTime, 1200, .06, .12, 'square'); await wait(450) }
  n.textContent = ''; purikura(); o.classList.add('snap');
  await wait(1100); o.remove();
 }
 async function worldJump() {
  const worlds = [['w-comic', 'コミック横丁'], ['w-pop', 'ポップアート横丁'], ['w-data', '解析横丁'], ['w-snow', '真夏の雪横丁']], [cls, name] = pick(worlds);
  await burst(); stage().classList.add(cls);
  const t = overlay('worldname', `<b>WORLD JUMP!!</b><span>${name}</span>`); kill(t, 1600);
  return () => stage().classList.remove(cls);
 }
 async function gravity() {
  const t = overlay('worldname', '<b>重力反転!!</b><span>この問題、逆さまです</span>'); kill(t, 1500);
  whoosh(); stage().classList.add('flipped'); await wait(700);
  return () => stage().classList.remove('flipped');
 }

 // カボチャから出てきたゴチャが大くしゃみ → 2人が吹き飛ばされそうになる
 async function achoo() {
  const o = overlay('achoo', `<img src="${SUR.achoo}" alt=""><b>ハックション!!</b>`);
  noise(ctx().currentTime, .3, .3, 600, .6, null, 'lowpass'); await wait(650);
  const c = ctx(); noise(c.currentTime, .5, .9, 1800, .8); tone(c.currentTime, 320, .35, .3, 'sawtooth');
  o.classList.add('blow'); shake(2, 700);
  for (const id of ['gochaImg', 'fluffyImg']) document.getElementById(id).animate([{ transform: 'none' }, { transform: 'translateX(9%) skewX(-14deg)' }, { transform: 'translateX(4%) skewX(-6deg)' }, { transform: 'none' }], { duration: 1100, easing: 'ease-out', composite: 'add' });
  for (let i = 0; i < 40; i++) { const d = el('i', 'boom drop'); d.style.left = '30%'; d.style.top = '40%'; layer.append(d);
   d.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${rnd(300, 1100)}px,${rnd(-200, 260)}px) scale(.3)`, opacity: 0 }], { duration: rnd(500, 900), easing: 'cubic-bezier(.1,.7,.3,1)', fill: 'forwards' }); kill(d, 950) }
  await wait(1300); o.remove();
 }
 // 臨時ニュース：フラッフィーの目撃映像が割り込む
 async function sighting() {
  const [src, place, cap] = pick(SUR.vids);
  const o = overlay('newsbreak', `<video class="bgv" src="${src}" muted playsinline></video><video class="fg" src="${src}" muted playsinline></video>
   <div class="bar"><b>臨時ニュース</b><span>視聴者提供映像</span></div><p class="lt"><em>【目撃】</em>${cap}<small>${place}・ゆうべ</small></p><i class="rec">● REC</i>`);
  const vs = [...o.querySelectorAll('video')]; vs.forEach(v => { v.currentTime = rnd(0, 3); v.play().catch(() => {}) });
  tone(ctx().currentTime, 880, .18, .15, 'sine'); tone(ctx().currentTime + .2, 1175, .25, .15, 'sine');
  await wait(3600);
  o.classList.add('off'); noise(ctx().currentTime, .25, .5, 4000, 1); await wait(300); vs.forEach(v => v.pause()); o.remove();
 }

 // お色直し：フラッフィーが煙の中でデニム衣装に早着替え（その問題のあいだ）
 async function kigae() {
  const f = document.getElementById('fluffyImg'), keep = { a: IMG.fluffy, b: IMG.fluffyHit };
  const r = rectIn(f), puff = overlay('puff', ''); puff.style.left = (r.x + r.w / 2) + 'px'; puff.style.top = (r.y + r.h * .55) + 'px';
  whoosh(); noise(ctx().currentTime, .5, .6, 700, .6); await wait(380);
  IMG.fluffy = IMG.fluffyHit = SUR.denim; f.src = SUR.denim; f.classList.add('denim'); f.classList.remove('hitpose');
  const t = overlay('worldname', '<b>お色直し!!</b><span>フラッフィー、勝負服で登場</span>'); kill(t, 1600);
  airhorn(); confetti(40); await wait(700); puff.remove();
  return () => { IMG.fluffy = keep.a; IMG.fluffyHit = keep.b; f.classList.remove('denim'); f.src = keep.a };
 }
 const EVENTS = { blackout, fakeError, patrol, crowd, purikuraTime, worldJump, gravity, achoo, sighting, kigae };
 if (!/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) delete EVENTS.sighting;   // ページ版は動画なし

 // ---------- 場面転換（中心からギザギザの輪が広がって塗り替える） ----------
 async function burst() {
  const star = (n, r1, r2) => { let p = ''; for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * Math.PI * 2, r = i % 2 ? r2 : r1; p += `${50 + Math.cos(a) * r}% ${50 + Math.sin(a) * r}%,` } return `polygon(${p.slice(0, -1)})` };
  const o = overlay('burst'), cols = ['#ff6a00', 'check', '#0047ff', '#ff2e88'];
  cols.forEach((c, i) => { const r = el('i'); r.style.clipPath = star(14, 50, 38); if (c === 'check') r.classList.add('check'); else r.style.background = c; o.append(r);
   r.animate([{ transform: 'scale(0) rotate(0)' }, { transform: 'scale(4) rotate(40deg)' }], { duration: 650, delay: i * 90, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' }) });
  whoosh(); await wait(560);
  o.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, delay: 120, fill: 'forwards' }); kill(o, 500); await wait(250);
 }

 // ---------- 入口 ----------
 function draw(pool, d) { if (!d.length) d.push(...Object.keys(pool).sort(() => Math.random() - .5)); return d.pop() }
 return {
  init() { layer = el('div', 'boomlayer'); stage().append(layer) },
  setRound(i) { round = i },
  async intro() {
   const o = overlay('sunburst intro', `<div class="b3d">${[...'ツッコミリハーサル'].map((ch, i) => (i === 4 ? '<b class="brk"></b>' : '') + `<span style="--i:${i}">${ch}</span>`).join('')}</div><p class="night">☆NIGHT☆</p>`);
   boomSnd(1.3); shake(1.6, 700); airhorn(); await wait(1500);
   o.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(3)', opacity: 0 }], { duration: 350, fill: 'forwards' }); kill(o, 400); await wait(300);
  },
  // ツッコミが入った瞬間
  async hit(key, picked, last) {
   const good = picked && picked !== 'suberi' && (key === 'perfect' || key === 'great');
   if (!good) return picked === 'suberi' ? melt() : (key === 'bad' ? rewind() : null);
   if (last) { await block3d('もうええわ!!'); await popgrid(); return shatter() }    // 最後は全部のせ
   const name = draw(BIG, deck);
   if (round >= 4 && Math.random() < .5) { await BIG[name](); return BIG[draw(BIG, deck)]() }   // 後半は2連発
   return BIG[name]();
  },
  miss() { return rewind() },
  // 選択肢を押したとき：カードがでっかく叩きつけられる
  choice(btn) {
   const r = br(btn), s = br(stage());
   const c = el('div', 'boom cardslam', `<span>${btn.querySelector('span').textContent}</span><b>コレ!!</b>`); layer.append(c);
   c.style.setProperty('--fx', (r.left + r.width / 2 - s.left - s.width / 2) + 'px'); c.style.setProperty('--fy', (r.top - s.top - s.height / 2) + 'px');
   tone(ctx().currentTime, 140, .2, .5, 'square'); noise(ctx().currentTime, .2, .7, 900, .7); shake(.7, 300); kill(c, 1100);
  },
  // ツッコミボタン（スペース）を押したとき：ボタンが弾け飛ぶ
  press(btn) {
   const s = br(stage()), r = btn ? br(btn) : { left: s.left + s.width / 2, top: s.bottom - 40, width: 0, height: 0 };
   const x = r.left + r.width / 2 - s.left, y = Math.min(s.height - 10, r.top + r.height / 2 - s.top);
   for (let i = 0; i < 26; i++) { const p = el('i', 'boom spark'); p.style.left = x + 'px'; p.style.top = y + 'px'; layer.append(p);
    const a = rnd(Math.PI * 1.05, Math.PI * 1.95), d = rnd(120, 420);
    p.animate([{ transform: 'translate(0,0) scale(1)' }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d}px) scale(0)` }], { duration: rnd(400, 800), easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'forwards' }); kill(p, 820) }
   const ring = el('i', 'boom ring2'); ring.style.left = x + 'px'; ring.style.top = y + 'px'; layer.append(ring); kill(ring, 600);
  },
  // 問題の合間のドッキリ（片付け関数を返すこともある）
  async between(i) {
   if (i < 1 || Math.random() > Math.min(.85, .45 + i * .08)) return null;
   const name = draw(EVENTS, evDeck); return (await EVENTS[name]()) || null;
  },
  burst,
  _fx: { ...BIG, rewind, melt }, _ev: EVENTS,   // 確認用
 };
})();
Boom.init();
