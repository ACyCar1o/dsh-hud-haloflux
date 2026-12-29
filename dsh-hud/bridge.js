/* DSH ? HALOFLUX ??live bridge (injected after HALOFLUX's own script).
   - replaces every simulated panel with real DeepSeek Harness data
   - drives the beat clock / beams / ring / camera from actual activity
   - idle = completely still (no drift, no camera push-in, no fake loops)
   Runs in the same classic-script scope: C, setParam, onBeat, ringRot, rot,
   cAdv/cDiff/cVal/cIdx, drawAdv/drawDiff/drawVal/drawIdx are all reachable.
   HALOFLUX is PolyForm Noncommercial ??personal, noncommercial use only. */
(() => {
  /* ---------- 1. stop the demo's fake content timers ---------- */
  for (let i = 1; i < 20000; i++) clearInterval(i);

  const HF_VER = 'resonance-1.31.2';
  const $ = (id) => document.getElementById(id);
  // Cache only markup owned by this renderer. Keep animation transforms live.
  const markup = new WeakMap();
  function writeHTML(el, value) {
    if (!el || markup.get(el) === value) return;
    el.innerHTML = value;
    markup.set(el, value);
  }
  function writeText(el, value) {
    if (el && el.textContent !== String(value)) el.textContent = value;
  }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const F = '"JetBrains Mono",Consolas,monospace';
  const PROBE = new URLSearchParams(location.search).has('probe');   // capture mode: ignore the observer tool itself
  const WALL = new URLSearchParams(location.search).has('wall') || location.pathname.startsWith('/wall');
  const ZOOM_MAX = 0.12;                 // camera push-in multiplier (1.7 max shot ????.08?)
  const SHOT_CAP = 1.7;
  // 路径脱敏：C:\Users\xxx\a\b\c.js -> …\b\c.js（截图分享不泄露本机结构）
const maskText = (s) => String(s || '').replace(/[A-Za-z]:\\[^\s"']+/g, (m) => shortenPath(m));
const shortenPath = (s) => {
  const v = String(s || '');
  if (!/[\\/]/.test(v)) return v;
  const parts = v.split(/[\\/]+/).filter(Boolean);
  if (parts.length <= 2) return v;
  return '…\\' + parts.slice(-2).join('\\');
};

const fmt = (n) => (n ?? 0).toLocaleString();
  const short = (s, n = 26) => (String(s || '').length > n ? String(s).slice(0, n - 1) + '...' : String(s || ''));

  /* ---------- 2. relabel ---------- */
  ['DS 今日 TOKENS', '今日花费', '余额', '缓存命中', '峰谷剩余'].forEach((v, i) => {
    const el = document.querySelectorAll('.kpi .k')[i]; if (el) el.textContent = v;
  });
  // ---- replace the demo branding with personal labels (license credit moved to the footer line) ----
  const brandH = document.querySelector('.brand h1');
  document.title='共振 RESONANCE';
  if (brandH) brandH.textContent = '共振 RESONANCE';
  const brandP = document.querySelector('.brand p');
  if (brandP) brandP.textContent = '左 DS · 右 Codex';
  // 署名/许可：仓库的 README.md / NOTICE.md / LICENSE 已完整保留；
  // 壁纸上默认不显示（个人本地使用），需要时把 SHOW_CREDIT 改成 true。
  const SHOW_CREDIT = false;
  if (SHOW_CREDIT) {
    const creditEl = document.createElement('div');
    creditEl.id = 'hf-credit';
    creditEl.textContent = 'HALOFLUX by Ryder191 \u00b7 PolyForm Noncommercial \u00b7 \u4e2a\u4eba\u975e\u5546\u4e1a\u4f7f\u7528';
    const statusBox = document.querySelector('.ov.status');
    (statusBox || document.body).appendChild(creditEl);
    const creditCss = document.createElement('style');
    creditCss.textContent = '#hf-credit{font:9px/1.6 ui-monospace,Consolas,monospace;letter-spacing:.08em;color:#6b6f78;text-align:right;margin-top:10px;pointer-events:none;white-space:nowrap}';
    document.head.appendChild(creditCss);
  }

  // ---- typeface: MiSans for CJK, JetBrains Mono for latin/numbers ----
  const fontCss = document.createElement('style');
  fontCss.textContent = [
    'body,.app,.p,.p h3,.kpi .k,.kpi .v,.feed div,.code div,.ag,.routes,.chip,.ov,.ov.status .sm,.brand p,button,input{',
    "  font-family:'JetBrains Mono','MiSans','HarmonyOS Sans SC','Alibaba PuHuiTi 3.0',Consolas,monospace !important;",
    '}',
    ".brand h1{font-family:'JetBrains Mono','MiSans',Consolas,monospace !important;letter-spacing:.10em !important}",
    '.p h3,.kpi .k,#dsh-media .lbl{letter-spacing:.12em !important}',
  ].join('\n');
  document.head.appendChild(fontCss);

  const kpiCss = document.createElement('style');
  kpiCss.textContent = '.kpi .k{font-size:10.5px !important;letter-spacing:.05em !important;color:#aab2bd !important}';
  document.head.appendChild(kpiCss);

  const brandSub = document.querySelector('.brand p');

  const TITLES = ['工具调用流', '事件速率 / 3 分钟', '会话工作台', '会话活跃图',
    '工作区 / 路由', '工具耗时', '会话 / 调度', '工具分布 / 热力图'];
  document.querySelectorAll('.p h3').forEach((el, i) => { if (TITLES[i]) el.textContent = TITLES[i]; });

  const caps = document.querySelectorAll('.p .cap');
  if (caps[0]) caps[0].textContent = '一行一个会话 · 越亮说明该时段事件越多';
  if (caps[1]) caps[1].textContent = '工作区 → 会话数 → 每分钟事件';
  if (caps[2]) caps[2].textContent = '最近调用耗时 · 粉色 = 失败';
  if (caps[3]) caps[3].textContent = '一行一个活跃会话';
  if (caps[4]) caps[4].textContent = '工具 × 时间 · 越亮调用越多';
  const advBtns = $('advBtns'); if (advBtns) advBtns.style.display = 'none';
  const hideConsole = document.createElement('style');
  hideConsole.textContent = '.ov.console{display:none !important}';
  document.head.appendChild(hideConsole);

  /* ---------- 2a. start in standby: kill the first-seconds zoom/brightness flash ---------- */
  try {
    const STANDBY = {
      tempo: 0.4, ringSpeed: 0, ringPause: 3, dataFlicker: 0, webSpin: 0, webPulseAmp: 0,
      runnerCount: 0, runnerSpeed: 0, cometPerBeat: 0, cometBurst: 0, cometTrickle: 0,
      beamBright: 0, beamGlow: 0, beamLen: 0.2, beamBounce: 0, dashBright: 0,
      hazeCount: 0, hazeBright: 0, burstRate: 0, burstSize: 0, burstBright: 0,
      flareRate: 0, flareBright: 0, rimBright: 0.12, camZoom: ZOOM_MAX, camera: 0,
    };
    for (const k in STANDBY) setParam(k, STANDBY[k], true);
    if (typeof shots !== 'undefined') for (const sh of shots) if (sh.z > SHOT_CAP) sh.z = SHOT_CAP;
  } catch (e) {}

  /* ---------- 2b. wallpaper mode: halo only, no console chrome ---------- */
  if (WALL) { /* full console stays visible; only perf tuning applies */ }

  /* ---------- 3. history ---------- */
  const H = { samples: [], sess: new Map(), tools: [], axis: 0, lastEvents: 0 };
  const WINDOW = 180000;   // 3 min of history on the x axis

  let lastHookAt = 0;
let HF_CARD_NODES = null;
let HF_CARD_ITEMS = [];
let HF_CARD_FRAMES = 0;
let HF_CARD_FPS_AT = 0;
let HF_CARD_FPS_CUR = 0;
let HF_EXT_LAST_BUSY = 0;
const HF_FADE_START = 30 * 60 * 1000;  // 未对话 30 分钟后开始淡出
const HF_LIFE_MS = 40 * 60 * 1000;     // 淡出 10 分钟后消失（总 40 分钟）
let HF_EXT_LAST_TITLE = '';
let HF_EXT_FIRST_SEEN = 0;
let HF_AGENT_ACTIVE_LAST = false;

function ingest(st) {
    if (!st) return;
    const at = st.at || Date.now();
    H.samples.push({ t: at, v: jointRate() });
    while (H.samples.length && H.samples[0].t < at - WINDOW) H.samples.shift();

    for (const s of st.sessions || []) {
      let a = H.sess.get(s.id);
      if (!a) { a = []; H.sess.set(s.id, a); }
      a.push({ t: at, v: s.rate || 0, title: s.title, ws: s.ws });
      while (a.length && a[0].t < at - WINDOW) a.shift();
      // keep insertion order fresh
      H.sess.delete(s.id); H.sess.set(s.id, a);
    }

    if (st.toolLog) H.tools = st.toolLog;

    // freeze the time axis while nothing happens ??the picture stops moving
    const ev = st.totals?.events || 0;
    if (ev > H.lastEvents || !H.axis) { H.lastEvents = ev; H.axis = at; }
  }

  /* ---------- 4. real canvas panels ---------- */
  const t0 = () => (H.axis || Date.now()) - WINDOW;
  const xOf = (t, w) => ((t - t0()) / WINDOW) * w;

  drawAdv = function () {                    // EVENT RATE
    const x = cAdv.x, w = cAdv.w, h = cAdv.h;
    x.clearRect(0, 0, w, h);
    x.strokeStyle = 'rgba(120,125,135,.14)'; x.lineWidth = 1;
    for (let i = 0; i <= 6; i++) { const px = Math.round(i * w / 6) + .5; x.beginPath(); x.moveTo(px, 0); x.lineTo(px, h); x.stroke(); }
    const pts = H.samples.filter(p => p.t >= t0() && p.t <= (H.axis || Infinity));
    x.font = `800 8px ${F}`; x.textBaseline = 'top'; x.fillStyle = '#9a9ea7';
    if (!pts.length) { x.fillText('standby / 0 次 / 分', 4, 4); return; }
    const mx = Math.max(10, ...pts.map(p => p.v));
    const bw = Math.max(1, (w / (WINDOW / 500)) * 0.7);
    pts.forEach(p => {
      const px = xOf(p.t, w), bh = Math.max(0, (p.v / mx) * (h - 12));
      x.fillStyle = p.v > 0 ? 'rgba(235,238,244,.86)' : 'rgba(120,125,135,.25)';
      x.fillRect(px - bw / 2, h - bh - 1, bw, bh);
    });
    x.fillStyle = '#e6e8ec'; x.fillText(`${pts[pts.length - 1].v}/min`, 4, 3);
    x.fillStyle = '#4a4e56'; x.fillText('3 MIN', w - 32, 3);
  };

  drawDiff = function () {                   // SESSION ACTIVITY MAP
    const x = cDiff.x, w = cDiff.w, h = cDiff.h;
    x.clearRect(0, 0, w, h);
    const rows = [...H.sess.entries()].slice(0, 8);
    if (!rows.length) { x.font = `600 8px ${F}`; x.fillStyle = '#6b6f78'; x.fillText('no sessions', 4, 4); return; }
    const cols = 30, cw = w / cols, rh = Math.max(3, Math.min(9, h / Math.max(rows.length, 1)));
    let mx = 1;
    for (const [, a] of rows) for (const p of a) mx = Math.max(mx, p.v);
    rows.forEach(([, a], r) => {
      for (let c = 0; c < cols; c++) {
        const b0 = t0() + c * (WINDOW / cols), b1 = b0 + WINDOW / cols;
        let v = 0;
        for (const p of a) if (p.t >= b0 && p.t < b1 && p.v > v) v = p.v;
        const k = Math.min(1, v / mx);
        x.fillStyle = k > 0.7 ? `rgba(240,166,198,${0.35 + k * 0.5})`
          : `rgba(${20 + k * 200 | 0},${23 + k * 200 | 0},${30 + k * 205 | 0},${0.12 + k * 0.8})`;
        x.fillRect(c * cw + 0.5, r * rh + 0.5, cw - 1, rh - 1);
      }
    });
  };

  drawVal = function () {                    // TOOL LATENCY
    const x = cVal.x, w = cVal.w, h = cVal.h;
    x.clearRect(0, 0, w, h);
    x.font = `600 7px ${F}`; x.textBaseline = 'top';
    const log = (H.tools || []).filter(t => t.t <= (H.axis || Infinity)).slice(-30);
    if (!log.length) { x.fillStyle = '#6b6f78'; x.fillText('no tool calls yet', 4, 4); return; }
    const mx = Math.max(1, ...log.map(t => t.ms || 0));
    const bw = w / log.length;
    log.forEach((t, i) => {
      const bh = Math.max(1, ((t.ms || 0) / mx) * (h - 14));
      x.fillStyle = t.ok ? 'rgba(235,238,244,.8)' : '#f0a6c6';
      x.fillRect(i * bw, h - bh - 1, Math.max(1, bw - 1), bh);
    });
    const last = log[log.length - 1];
    x.fillStyle = '#9a9ea7'; x.fillText(`${last.ms}ms / ${short(last.name, 10)}`, 4, 2);
    x.fillStyle = '#4a4e56'; x.fillText('ms', w - 12, 2);
  };

  drawIdx = function () {                    // TOOL MIX / HEATMAP
    const x = cIdx.x, w = cIdx.w, h = cIdx.h;
    x.clearRect(0, 0, w, h);
    const log = (H.tools || []).filter(t => t.t <= (H.axis || Infinity));
    if (!log.length) { x.font = `600 8px ${F}`; x.fillStyle = '#6b6f78'; x.fillText('no data', 4, 4); return; }
    const counts = new Map();
    for (const t of log) counts.set(t.name, (counts.get(t.name) || 0) + 1);
    const names = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(e => e[0]);
    const cols = 24, rh = h / names.length, cw = w / cols;
    names.forEach((n, r) => {
      for (let c = 0; c < cols; c++) {
        const b0 = t0() + c * (WINDOW / cols), b1 = b0 + WINDOW / cols;
        let cnt = 0;
        for (const t of log) if (t.name === n && t.t >= b0 && t.t < b1) cnt++;
        const k = Math.min(1, cnt / 3);
        x.fillStyle = `rgba(${30 + k * 210 | 0},${30 + k * 170 | 0},${40 + k * 195 | 0},${0.2 + k * 0.8})`;
        x.fillRect(c * cw + 0.5, r * rh + 0.5, cw - 1, rh - 1);
      }
    });
  };

  /* ---------- 5. freeze the ring + beat clock when idle ---------- */
  let AC = 0;                      // smoothed activity: 0 = standby, 1 = working
  let AC_TARGET = 0;               // raw activity straight from the data stream
  updateBeat = function (dt) {
    sinceBeat += dt;
    if (AC < 0.12) { env = Math.exp(-sinceBeat * 4.5); return; }   // no beats at all while idle
    beatT -= dt;
    if (beatT <= 0) { beatT += PATTERN[beatI++ % PATTERN.length] * 0.92 / C.tempo; sinceBeat = 0; beatN++; onBeat(); }
    env = Math.exp(-sinceBeat * 4.5);
  };

  updateRing = function (dt) {
    if (rot.t < rot.dur) {
      rot.t += dt;
      ringRot = rot.from + (rot.to - rot.from) * rot.ease(Math.min(1, rot.t / rot.dur));
    } else {
      rot.hold -= dt;
      // drift with velocity smoothing, so leaving a tween does not snap from 0 to full speed
      const active = clamp((C.ringSpeed || 0) / 3, 0, 1);
      const targetVel = 0.02 * active;   // 待命时圆环完全停住（不再缓慢转动）
      ringVel += (targetVel - ringVel) * (1 - Math.exp(-dt / 0.5));
      ringRot += ringVel * dt;
    }
  };

  // gentler rotation presets: longer, always ease-in-out, activity scales them softly
  if (typeof ringMove === 'function') {
    ringMove = function () {
      const r = Math.random();
      let d, dur;
      if (r < 0.22) { d = rr(0.45, 0.85); dur = rr(1.6, 2.4); }        // long, calm sweep
      else if (r < 0.64) { d = rr(0.10, 0.26); dur = rr(0.9, 1.5); }   // small nudge
      else { d = rr(0.04, 0.12); dur = rr(0.8, 1.3); }                  // tiny drift
      if (Math.random() < 0.08) d = -d * 0.5;
      d *= Math.min(1.5, 0.6 + 0.4 * ((C.ringSpeed || 0) / 3));
      Object.assign(rot, {
        from: ringRot, to: ringRot + d, t: 0, dur,
        ease: easeIO,
        hold: rr(0.25, 0.9) * Math.max(0.6, C.ringPause || 1)
      });
    };
  }


  /* 构图：整体往左一点（镜头略偏右看），给右边的光束留空间；
     同时加大镜头的浮动感（轻微平移 + 呼吸缩放） */
  if (typeof updateCam === 'function') {
    const origUpdateCam = updateCam;
    let camT0 = performance.now();
    updateCam = function (dt) {
      origUpdateCam(dt);
      try {
        const tt = (performance.now() - camT0) / 1000;
        const shift = W * 0.07;                        // 画面整体左移
        const floatX = Math.sin(tt * 0.33) * 7;        // 缓慢左右漂
        const floatY = Math.sin(tt * 0.26 + 1.2) * 5;  // 缓慢上下漂
        cam.x += shift + floatX;
        cam.y += floatY;
        cam.z *= 1 + 0.015 * Math.sin(tt * 0.21 + 0.4); // 呼吸感
        clampCam();
      } catch (e) {}
    };
  }

  /* ---------- 5b. ring data cards: real content instead of decorative blocks ---------- */
  let HF_CARDS = [{ k: 'STANDBY', v: 'no session activity' }];
  let slotSeq = 0;
  renderSlot = function (s) {
    const band = RO - R, h = s.hpx;
    const c = document.createElement('canvas');
    const SC = RING_SC * 1.9;
    c.width = Math.ceil(band * SC); c.height = Math.ceil((h + 2) * SC);
    const x = c.getContext('2d'); x.scale(SC, SC); x.textBaseline = 'top';
    const card = HF_CARDS[slotSeq % HF_CARDS.length]; slotSeq++;
    const tint = card.c || [232, 234, 240];
    const cw = Math.max(10, band - 4), ch = Math.max(8, h);
    const kind = slotSeq % 4;

    // B: status tint — success is white, failed calls are pink
    x.fillStyle = rgba(tint, 0.05);
    x.fillRect(0, 0, cw, ch);

    if (kind === 1) {
      // C1: real latency bars (last 8 calls), pink when failed
      const log = (H.tools || []).slice(-24);
      const mx = Math.max(1, ...log.map(t2 => t2.ms || 0));
      log.forEach((t2, i) => {
        const rh = ch / Math.max(1, log.length);
        const w = (cw - 2) * ((t2.ms || 0) / mx);
        x.fillStyle = t2.ok ? rgba(tint, 0.42) : 'rgba(240,166,198,.7)';
        x.fillRect(1, 0.5 + i * rh, Math.max(0.8, w), Math.max(0.8, rh - 0.4));
      });
    } else if (kind === 2) {
      // C2: tool-mix heat grid from real call counts
      const cnt = {};
      for (const t2 of (H.tools || [])) { const k = humanVerb(t2.name); cnt[k] = (cnt[k] || 0) + 1; }
      const vals = Object.entries(cnt).sort((a2, b2) => b2[1] - a2[1]).slice(0, 6);
      const mx = Math.max(1, ...vals.map(v => v[1]));
      const cols = 6, rows = 4, cellW = cw / cols, cellH = ch / rows;
      for (let i = 0; i < cols * rows; i++) {
        const v = vals[i % Math.max(1, vals.length)];
        const q = v ? v[1] / mx : 0;
        x.fillStyle = (i < vals.length) ? rgba(tint, 0.10 + q * 0.55) : 'rgba(120,125,135,.08)';
        x.fillRect((i % cols) * cellW + 0.4, Math.floor(i / cols) * cellH + 0.4, cellW - 0.8, cellH - 0.8);
      }
    } else if (kind === 3) {
      // C3: big readout (today's tokens / cost)
      const u = window.__USAGE;
      let num = '—', lab = 'TOKENS';
      if (u && u.today) { num = u.today.tokens >= 1e6 ? (u.today.tokens / 1e6).toFixed(0) + 'M' : fmtTok(u.today.tokens); }
      x.font = `800 9px ${FONT}`; x.fillStyle = rgba(tint, 1); if(fresh()?.cx?.total?.samples && u?.today){num=jn(u.today.tokens+fresh().cx.total.tokens);lab='ALL TOKENS'} x.fillText(num, 1, 1);
      if (ch > 22) { x.font = `500 5.5px ${FONT}`; x.fillStyle = rgba(tint, .85); x.fillText(lab, 1, 12); }
    } else {
      // A: action card, wider band + bigger type
      x.font = `800 9px ${FONT}`; x.fillStyle = rgba(tint, 1);
      x.fillText(String(card.k).slice(0, Math.max(2, Math.floor(cw / 13))), 1, 1);
      if (ch > 20) {
        x.font = `500 6px ${FONT}`; x.fillStyle = rgba(tint, .9);
        x.fillText(String(card.v).slice(0, Math.max(4, Math.floor(cw / 10))), 1, 12);
      }
      x.fillStyle = rgba(tint, .9); x.fillRect(cw - 3, 1.2, 2, 2);
    }
    s.c = c;
  };

  /* ---------- 6. panels (DOM) ---------- */
  const VERB = (name) => {
    const n = String(name || '').toLowerCase();
    if (/^(read|grep|glob|find|ls|cat)$/.test(n)) return 'read';
    if (/^(write|edit|apply_patch|create_file)$/.test(n)) return 'build';
    if (/web|fetch|search/.test(n)) return 'qa';
    return 'check';
  };

  let LAST_STATE = null;

  let PANELS_READY = false;

  function humanVerb(name) {
    const n = String(name || '').toLowerCase();
    if (/pwsh|bash|shell|terminal|cmd|node|python|npm|npx|pnpm|git|docker/.test(n)) return '运行命令';
    if (n === 'read') return '读取文件';
    if (n === 'write' || n === 'create_file') return '新建文件';
    if (n === 'edit' || n === 'apply_patch') return '修改文件';
    if (/grep|glob|find|^ls$/.test(n)) return '查找内容';
    if (/web_search|web_fetch|search/.test(n)) return '联网查询';
    if (/read_image|image/.test(n)) return '看图';
    if (/ask_user_question/.test(n)) return '等你确认';
    if (/job_|schedule/.test(n)) return '后台任务';
    if (/subagent/.test(n)) return '派子任务';
    return '调用工具';
  }

  function humanObj(name, args) {
    if (!args) return '';
    let a2 = args;
    if (typeof a2 === 'string') { try { a2 = JSON.parse(a2); } catch (e) { return short(maskText(String(a2).replace(/\s+/g, ' ')), 56); } }
    const pick = a2.description || a2.path || a2.file_path || a2.command || a2.pattern || a2.query || a2.url || a2.prompt || a2.title;
    if (!pick) return '';
    let val = String(pick).replace(/\s+/g, ' ');
    // 字符串里嵌的绝对路径也脱敏（命令串里常见）
    val = val.replace(/[A-Za-z]:\\[^\s"']+/g, (m) => shortenPath(m));
    if (/^([A-Za-z]:[\\/]|\\\\)/.test(val)) val = shortenPath(val);
    return short(val, 56);
  }

  function buildPanels() {
    const sec = document.querySelector('.panels');
    if (!sec) return;
    const wrap = document.createElement('div');
    wrap.id = 'hf-bottom';
    wrap.innerHTML = [
      '<section class="panels" id="hf-main">',
      '<div class="p"><h3>当前任务</h3><div class="hf-now" id="hfNowIcon">○</div>',
      '<div class="hf-nowtxt" id="hfNowVerb">空闲</div><div class="cap" id="hfNowWhat">等你安排任务</div>',
      '<div class="cap" id="hfNowDur"></div><div class="cap" id="hfSys"></div></div>',
      '<div class="p"><h3>最近调用</h3><div class="feed" id="hfActs"></div></div>',
      '<div class="p"><h3>调用速率</h3><div class="rate-head"><b id="mRateVal">0</b><span>次 / 分</span></div><canvas id="mRate"></canvas></div>',
      '<div class="p"><h3>今日工具分布</h3><div class="feed" id="mMix"></div></div>',
      '</section>',
      '<section class="panels hf-mini" id="hf-mini">',
      '<div class="p"><h3>今日进度</h3><div class="hf-big" id="hfProg">第 0 轮</div>',
      '<div class="cap" id="hfProgSub">—</div><div class="cap" id="hfProgSub2">—</div></div>',
      '<div class="p"><h3>DeepSeek · 账本</h3><div class="hf-use" id="hfUse"></div></div>',
      '<div class="p"><h3>会话工作台</h3><div class="feed" id="hfWork"></div></div>',
      '<div class="p"><h3>Codex · 额度</h3><div class="hf-use" id="hfFun"></div></div>',
      '<div class="p"><h3>缓存与费用</h3><div class="feed" id="hfAgents"></div></div>',
      '</section>'
    ].join('');
    sec.replaceWith(wrap);

    const css = document.createElement('style');
    css.textContent = [
      '#dsh-ext,#dsh-usage{display:none !important}',
      '#hf-bottom{display:block;padding:8px 12px 12px}',
      '#hf-main{display:grid;grid-template-columns:1.4fr 1.9fr 1.2fr 1.3fr !important;gap:8px;padding:0 !important}',
      '#hf-mini{display:grid;grid-template-columns:1.1fr 1.45fr 1.05fr 1.05fr 1.2fr !important;gap:8px;padding:0 !important;margin-top:8px}',
      '#hf-bottom .p{background:var(--panel,#0e0f12);border:1px solid var(--line,#25282e);height:clamp(100px,11vh,136px);padding:7px 10px 6px;overflow:hidden;display:flex;flex-direction:column}',
      '#hf-mini .p{height:clamp(100px,11vh,136px) !important;padding:7px 10px 6px !important}',
      '#hf-bottom .p h3{font-size:10px !important;letter-spacing:.08em !important;margin:0 0 4px !important;color:#e8eaee !important}',
      '#hf-mini .p h3{font-size:8.5px !important;margin-bottom:2px !important;color:#9aa0aa !important}',
      '.panels .cap{font-size:9.5px !important;white-space:normal !important;line-height:1.4;color:#8d939c !important;margin-top:2px !important}',
      '.hf-now{position:absolute;top:6px;right:9px;font-size:14px;line-height:1;color:#8fe3ff;margin:0}',
      '#hf-main .p:first-child{position:relative}',
      '.hf-nowtxt{font-size:16px;font-weight:800;color:#fff;margin:0 0 1px}',
      '.hf-big{font-size:16px;font-weight:800;color:#fff;margin:2px 0}',
      '#hfActs div,#hfWork div,#mChatBody div{font-size:9.5px;line-height:1.45;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#b9bec7}',
      '#hfActs i{color:#8d939c;font-style:normal;margin-right:4px}',
      '#mChatBody b{color:#fff}',
      '#hfActs b{color:#e8eaee;font-weight:700;margin:0 4px}',
      '#hfActs .bad{color:#ff7d8a}',
      '.hf-use div{font-size:9.5px;line-height:1.45;color:#b9bec7;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.hf-use b{color:#fff;font-weight:700}',
      '#hf-main .feed,#hf-mini .feed{justify-content:flex-start !important}',
      '.ov.status .sm{display:none !important}',
      '#chk{opacity:0!important;pointer-events:none!important}',
      '#chkStack{position:fixed;left:0;top:0;width:0;height:0;z-index:55;pointer-events:none}',
      '#chkStack{position:fixed;left:0;top:0;width:0;height:0;z-index:55;pointer-events:none;will-change:transform;transition:transform .2s linear}',
      '.hcard{position:absolute;left:0;top:0;width:286px;padding:8px 11px 9px;background:rgba(9,11,15,.97);border:1px solid rgba(255,255,255,.10);border-left:2px solid #9AA0AA;border-radius:2px;box-shadow:0 8px 30px rgba(0,0,0,.45);transition:transform .5s cubic-bezier(.22,.61,.36,1),opacity 1.1s linear;transform-origin:0 0}',
      '.hcard .hk{display:block;font-size:8px;letter-spacing:1.7px;font-weight:700;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.hcard .hv{display:block;font-size:11.5px;font-weight:800;color:#f4f5f7;margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.hcard .hbadge{font-size:9px;margin-left:6px;font-weight:600}',
      '#hfAgents div{display:flex;align-items:center;gap:5px;font-size:9.5px;line-height:1.7;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#8d939c}',
      '#hfAgents i{width:6px;height:6px;border-radius:50%;display:inline-block;flex:none;opacity:.4}',
      '#hfAgents div.on i{opacity:1}',
      '#hfAgents b{color:#8d939c;font-weight:700;flex:none}',
      '#hfAgents div.on b{color:#fff}',
      '.rate-head{display:flex;align-items:baseline;gap:5px;margin-bottom:2px}',
      '.rate-head b{font:800 11px/1 \"JetBrains Mono\",Consolas,monospace;color:#fff}',
      '.rate-head span{font:600 9px/1 \"JetBrains Mono\",Consolas,monospace;color:#9aa0aa}',
      '#mMix{gap:2px}',
      '#mMix .arow{display:flex;align-items:center;gap:6px;font-size:9.5px;line-height:1.5}',
      '#mMix .arow b{font-weight:400;color:#8d939c;width:4.1em;flex:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '#mMix .arow i{flex:1;height:5px;background:rgba(255,255,255,.08);display:block;min-width:0}',
      '#mMix .arow i span{display:block;height:100%;background:rgba(235,238,244,.85)}',
      '#mMix .arow em{font-style:normal;font-family:\"JetBrains Mono\",Consolas,monospace;font-weight:700;color:#b9bec7;width:2.6em;text-align:right;flex:none}',
      '#hf-mini canvas{display:block;width:100%;flex:1;min-height:0}',
      '#mChatBody{justify-content:flex-start !important}'
    ].join('\n');
    document.head.appendChild(css);
    PANELS_READY = true;
    setTimeout(() => { try { setParam('ringWidth', 1.72, true); } catch (e) {} }, 800);
    try { drawAdv = () => {}; drawDiff = () => {}; drawVal = () => {}; drawIdx = () => {}; } catch (e) {}
    setInterval(drawMini, 700);
  }

  function canvasCtx(id) {
    const c = document.getElementById(id);
    if (!c) return null;
    const dpr = 2.5;   // fixed supersampling: the wallpaper forces devicePixelRatio 0.65
    const w = Math.max(10, c.clientWidth), h = Math.max(10, c.clientHeight);
    if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) {
      c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
    }
    const x = c.getContext('2d');
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    x.textBaseline = 'top';
    x.clearRect(0, 0, w, h);
    return { x, w, h };
  }

  function drawMini() {
    const r = canvasCtx('mRate');
    if (r) {
      const pts = H.samples.slice(-300);
      const mx = Math.max(10, ...pts.map(p => p.v));
      const bw = r.w / Math.max(1, pts.length);
      pts.forEach((p, i) => {
        const bh = (p.v / mx) * (r.h - 2);
        r.x.fillStyle = 'rgba(235,238,244,.88)';
        r.x.fillRect(i * bw, r.h - bh, Math.max(1, bw * 0.8), bh);
      });
    }
  }

  function renderPanels(st) {
    LAST_STATE = st;
  // Codex Hook：事件到了立即打光束/脉冲，不等 500ms 轮询
  try {
    const hk = st.hook;
    if (hk && hk.at && hk.at !== lastHookAt) {
      lastHookAt = hk.at;
      if (hk.event === 'PreToolUse') { try { onBeat(); } catch (e) {} }
      else if (hk.event === 'Stop' || hk.event === 'Interrupt' || hk.event === 'UserPromptSubmit') {
        for (let i = 0; i < 2; i++) setTimeout(() => { try { onBeat(); } catch (e) {} }, i * 130);
      }
    }
  } catch (e) {}
    if (!PANELS_READY) buildPanels();
    const tot = st.totals || {}, sess = st.sessions || [], top = sess[0] || {};

    jointView();
    try {
      const now = Date.now();
      const label = m => String(m||'').replace(/[-_.]/g,' ').toUpperCase();
      const items = [];
      for (const s of (st.sessions || [])) {
        if (!s) continue;
        const age = now - (s.lastTime || 0);
        if (age > HF_LIFE_MS) continue;
        items.push({
          key: 'dsh:' + s.id,
          label: label(s.model) || 'DEEPSEEK',
          title: s.title || '',
          badge: s.status === 'tool' ? '执行中' : s.status === 'thinking' ? '思考中' : '空闲',
          color: '#E8EAEE',
          lastAt: s.lastTime || 0
        });
      }
      const hkState = st.hook;
      const hkHot = hkState && hkState.at && (now - hkState.at) < 15000;
      let hasGpt = false;
      for (const a of (st.agents || [])) {
        if (!a) continue;
        // 统一规则：最近 10 分钟内有活动就存在（不要求当前 active）
        const age = now - (a.at || 0);
        if (!a.at || age > HF_LIFE_MS) continue;
        if (a.state === '未安装') continue;
        if (a.id === 'codex') hasGpt = true;
        items.push({
          key: 'ag:' + a.id,
          label: label(a.model) || (a.id === 'workbuddy' ? 'WORKBUDDY' : a.id === 'codex' ? 'CODEX' : 'CLAUDE CODE'),
          title: (a.id === 'codex' && st.codexThread && st.codexThread.title) || a.title || a.detail || '',
          badge: (a.id === 'codex' && hkHot) ? '执行中' : (a.state === '未运行' || !a.state ? '空闲' : a.state),
          color: a.color || '#8d939c',
          lastAt: a.at || 0
        });
      }
      const ext = window.__EXT;
      const g0 = (ext && ext.apps && ext.apps[0]) || {};
      if (ext && ext.busy) HF_EXT_LAST_BUSY = now;
      if (g0 && g0.running && !HF_EXT_FIRST_SEEN) HF_EXT_FIRST_SEEN = now;
      if (g0 && g0.chatTitle) HF_EXT_LAST_TITLE = g0.chatTitle;
      // 窗口出现或对话过就存在；按“最后活动 = max(最后忙碌, 首次出现)”统一计时
      const extLastAt = Math.max(HF_EXT_LAST_BUSY || 0, HF_EXT_FIRST_SEEN || 0);
      const extAlive = extLastAt && (now - extLastAt < HF_LIFE_MS);
      if (extAlive && !hasGpt) {
        const mm2 = String(g0.snippet || '').match(/GPT-[\d.]+\s*[A-Za-z]*/);
        items.push({
          key: 'ext:chatgpt',
          label: mm2 ? mm2[0].replace(/\s+/g, ' ').toUpperCase() : 'CHATGPT',
          title: (ext.busy && g0.chatTitle) || HF_EXT_LAST_TITLE || (st.codexThread && st.codexThread.title) || '',
          badge: ext.busy ? (g0.state === '执行中' ? '执行中' : '思考中') : '空闲',
          color: '#98E0CF',
          lastAt: extLastAt
        });
      }
      // 去重：同标签+同标题只留最新的（避免 GPT 卡片出现两张）
      const seen = new Set();
      const uniq = [];
      for (const it of items.sort((x, y) => y.lastAt - x.lastAt)) {
        const gptLike = /^GPT|CHATGPT/.test(it.label);
        const sig = gptLike ? it.label : it.label + '|' + it.title;
        if (seen.has(sig)) continue;
        seen.add(sig);
        uniq.push(it);
      }
      HF_CARD_ITEMS = uniq.slice(0, 3);
      // 任何 agent 从闲转忙：补三拍，光环立刻有反应
      const busyNow = (st.agents || []).some(a => a && a.active);
      if (busyNow && !HF_AGENT_ACTIVE_LAST) {
        for (let bi = 0; bi < 3; bi++) setTimeout(() => { try { onBeat(); } catch (e) {} }, bi * 110);
      }
      HF_AGENT_ACTIVE_LAST = busyNow;
      HF_DBG = (HF_DBG || 0) + 1;
      if (HF_DBG % 2 === 1) {
        try {
          fetch('/debug/state?err=' + encodeURIComponent('CARDS:' + JSON.stringify(HF_CARD_ITEMS.map(x => x.label + '|' + x.title))), { cache: 'no-store' }).catch(() => {});
        } catch (e) {}
      }
    } catch (e) {}

    // 卡片渲染循环：每帧锚定光环、平滑跟随、淡出、连线
    if (!window.__hfCardRAF) {
      window.__hfCardRAF = true;
      // 接管原生 callout 的连线：圆点画在环边缘，细线连到卡片左上角
      try {
        const origDrawCallout = drawCallout;
        const canAnchor = () => (typeof toScreen === 'function' && typeof cx === 'number' &&
          typeof cy === 'number' && typeof RO === 'number' && typeof thS === 'number' && S);
        drawCallout = function () {
          if (!canAnchor()) { try { origDrawCallout(); } catch (e) {} return; }
          try {
            const a = -0.14;
            const A = toScreen(cx + Math.cos(a) * (RO + 12), cy + Math.sin(a) * (RO + 12));
            S.fillStyle = '#fff';
            S.fillRect(A.x - 1.5, A.y - 1.5, 3, 3);
          } catch (e) { try { origDrawCallout(); } catch (e2) {} }
        };
      } catch (e) {}
      const tickCard = () => {
        try {
          let stack = $('chkStack');
          if (!stack) { stack = document.createElement('div'); stack.id = 'chkStack'; document.body.appendChild(stack); }
          // 锚点：跟随相机投影（每帧重算，无抖动）
          const a = -0.14;
          const A = toScreen(cx + Math.cos(a) * (RO + 12), cy + Math.sin(a) * (RO + 12));
          const vw = window.innerWidth || 1600, vh = window.innerHeight || 900;
          const bx = Math.max(12, Math.min(A.x + 16, vw - 320));
          const by = Math.max(64, Math.min(A.y - 12, vh - 230));
          stack.style.transform = 'translate(' + bx.toFixed(1) + 'px,' + by.toFixed(1) + 'px)';
          // 圆点 → 卡片左侧的连线（DOM 画，坐标与卡片同坐标系，绝对对位）
          let ln = $('hfLine');
          if (!ln) {
            ln = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
            ln.id = 'hfLine';
            ln.setAttribute('style', 'position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:54');
            ln.innerHTML = '<line id="hfLineA" x1="0" y1="0" x2="0" y2="0" stroke="rgba(236,238,243,.72)" stroke-width="0.9"/>' +
              '<circle id="hfLineDot" cx="0" cy="0" r="1.8" fill="#ffffff"/>';
            document.body.appendChild(ln);
          }
          const cardEl = stack.querySelector('.hcard');
          if (cardEl) {
            const cr = cardEl.getBoundingClientRect();
            const lineEl = $('hfLineA'), dotEl = $('hfLineDot');
            const show = (HF_CARD_ITEMS || []).length > 0 && parseFloat(cardEl.style.opacity || '1') > 0.05;
            lineEl.style.display = dotEl.style.display = show ? '' : 'none';
            if (show) {
              lineEl.setAttribute('x1', A.x.toFixed(1));
              lineEl.setAttribute('y1', A.y.toFixed(1));
              lineEl.setAttribute('x2', cr.left.toFixed(1));
              lineEl.setAttribute('y2', (cr.top + 13).toFixed(1));
              dotEl.setAttribute('cx', A.x.toFixed(1));
              dotEl.setAttribute('cy', A.y.toFixed(1));
            }
          }
          const list = HF_CARD_ITEMS || [];
          const now = Date.now();
          HF_CARD_FRAMES += 1;
          if (!HF_CARD_FPS_AT) HF_CARD_FPS_AT = now;
          if (now - HF_CARD_FPS_AT >= 1000) {
            HF_CARD_FPS_CUR = (HF_CARD_FRAMES * 1000) / (now - HF_CARD_FPS_AT);
            HF_CARD_FRAMES = 0; HF_CARD_FPS_AT = now;
          }
          const alive = new Set();
          list.forEach((it, i) => {
            alive.add(it.key);
            let el = stack.querySelector('[data-key="' + it.key + '"]');
            if (!el) {
              el = document.createElement('div');
              el.className = 'hcard';
              el.dataset.key = it.key;
              el.innerHTML = '<span class="hk"></span><span class="hv"></span>';
              stack.appendChild(el);
              el.style.opacity = '0';
            }
            const hk = el.children[0], hv = el.children[1];
            writeText(hk, it.label);
            hk.style.color = '#E8EAEE';
            writeHTML(hv, esc(it.title || '(无标题)') + '<span class="hbadge" style="color:#A9AEB7">' + esc(it.badge || '') + '</span>');
            const dx = i * 34, dy = i * 64, sc = i === 0 ? 1 : i === 1 ? 0.84 : 0.72;
            el.style.zIndex = String(9 - i);
            el.style.transform = 'translate(' + dx + 'px,' + dy + 'px) scale(' + sc + ')';
            // 不活跃 -> 逐渐变淡（60 秒后开始，10 分钟归零）
            const age = now - ((it.key === 'ext:chatgpt' && HF_EXT_LAST_BUSY) ? HF_EXT_LAST_BUSY : (it.lastAt || now));
            const fade = age < HF_FADE_START ? 1 : Math.max(0, 1 - (age - HF_FADE_START) / (HF_LIFE_MS - HF_FADE_START));
            el.style.opacity = String(i === 0 ? Math.max(0.08, fade) : Math.max(0.06, fade * 0.85));
          });
          for (const el of [...stack.children]) if (!alive.has(el.dataset.key)) el.remove();
          const cardAlpha = list.length ? parseFloat((stack.querySelector('.hcard') || {}).style.opacity || '0') : 0;
          stack.style.display = cardAlpha > 0.02 ? 'block' : 'none';
        } catch (e) {
          try { fetch('/debug/state?err=' + encodeURIComponent('CARD:' + String(e && e.stack || e).slice(0, 240)), { cache: 'no-store' }).catch(() => {}); } catch (e2) {}
        }
        const hasCards = (HF_CARD_ITEMS || []).length > 0;
        setTimeout(tickCard, hasCards ? 33 : 200);   // 有卡 30fps；没卡 5fps 省电
      };
      setTimeout(tickCard, 33);
    }

    // bottom status + callout
    const big = $('stBig');
    writeText(big, (AC >= 0.12 ? '工作中' : '待命') + ' · ' + jointRate() + ' 次工具调用/分');
    writeText($('chkK'), top.ws ? String(top.ws).toUpperCase() : 'NO ACTIVE SESSION');
    writeText($('chkV'), top.title ? short(top.title, 34) : 'idle — waiting for work');
    // 圆环数据卡：最近工具调用 + 会话 + 总计
    const ringCards = (fresh()?.cx?.recent||[]).slice(0,4).map(a=>({k:'CODEX',v:a.name,w:.5,c:[107,227,188]}));
    for (const f of (st.feed || []).slice(-10).reverse()) {
      const dur = f.ms != null ? (f.ms >= 1000 ? (f.ms / 1000).toFixed(1) + 's' : f.ms + 'ms') : '';
      ringCards.push({
        k: humanVerb(f.name),
        v: dur + ' ' + short(humanObj(f.name, f.args), 18),
        w: Math.min(1, (f.ms || 0) / 3000),
        c: f.ok === false ? [240, 166, 198] : null
      });
    }
    for (const s2 of sess.slice(0, 3)) {
      ringCards.push({ k: short(s2.ws || 'SESSION', 12).toUpperCase(), v: short(s2.title, 22), w: Math.min(1, (s2.rate || 0) / 40) });
    }
    ringCards.push({ k: 'DS EVENTS', v: fmt(tot.events), w: Math.min(1, (st.rate || 0) / 60) });
    ringCards.push({ k: 'DS TOOLS', v: fmt(tot.tools), w: Math.min(1, (tot.activeTools || 0) / 3) });
    HF_CARDS = ringCards.length ? ringCards : HF_CARDS;

  }

  /* ---------- 7. drive the visuals (idle ??zero) ---------- */
  let target = null, cameraOn = null;

  function driveParams(st) {
    const tot = st.totals || {};
    // instantaneous load: events in the last 4s (?? events ??full) or a running tool
    const short = clamp(st.rateShort || 0, 0, 999);
    const running = PROBE ? 0 : clamp(tot.activeTools || 0, 0, 9);
    const hkNow = LAST_STATE && LAST_STATE.hook;
    const hookFloor = (hkNow && hkNow.at && (Date.now() - hkNow.at) < (hkNow.event === 'PreToolUse' ? 5000 : 3000)) ? 0.85 : 0;
    const agNow = LAST_STATE && (LAST_STATE.agents || []).some(a =>
      a && a.active && /干活|思考|执行中|输出/.test(String(a.state || '')) &&
      (Date.now() - (a.at || 0)) < 45 * 1000) ? 0.7 : 0;
    const ext = Math.max(Date.now() < extBusyUntil ? 0.85 : 0, hookFloor, agNow);
    const t = clamp(Math.max(short / 2, running, ext), 0, 1);
    const errs = clamp(tot.errors || 0, 0, 40);
    AC_TARGET = t;
    target = {
      tempo: 0.40 + 2.10 * t,
      ringSpeed: 3.0 * t,
      ringPause: 3.0 - 2.8 * t,
      dataFlicker: 4.0 * t,
      webSpin: 1.5 * t,
      webPulseAmp: 0.9 * t,
      runnerCount: 620 * t,
      runnerSpeed: 0.85 * t,
      cometPerBeat: 2.6 * t,
      cometBurst: 8 * t,
      cometTrickle: 2.5 * t,
      beamBright: 2.4 * t,
      beamGlow: 3.5 * t,
      beamLen: 0.2 + 1.6 * t,
      beamBounce: 2 * t,
      dashBright: 2 * t,
      hazeCount: 18 * t,
      hazeBright: 2.4 * t,
      burstRate: 3.5 * t,
      burstSize: 3 * t,
      burstBright: 2.4 * t,
      flareRate: 3.5 * t + Math.min(1.2, errs * 0.25),
      flareBright: 2 * t,
      rimBright: 0.12 + 1.8 * t,
      // camera: shots already push in; multiplier stays small (default ceiling 0.18 ????.12?)
      camZoom: ZOOM_MAX * 0.6 + ZOOM_MAX * 0.4 * t,
    };
    // cap the built-in shots too, so no close-up can exceed SHOT_CAP before the multiplier
    try { if (typeof shots !== 'undefined' && shots.length) for (const sh of shots) if (sh.z > SHOT_CAP) sh.z = SHOT_CAP; } catch (e) {}
    const cam = t > 0.08 ? 1 : 0;
    if (cam !== cameraOn) { cameraOn = cam; try { setParam('camera', cam, true); } catch (e) {} }
  }

  function pulse(b) {
    if (!b) return;
    const n = Math.min(5, (b.tools || 0) + (b.turns || 0) * 2);
    for (let i = 0; i < n; i++) setTimeout(() => { try { onBeat(); } catch (e) {} }, i * 70);
  }

  const HEAVY = new Set(['runnerCount', 'hazeCount', 'beamGlow', 'flareRate', 'burstRate', 'cometBurst', 'cometTrickle']);
  const LOAD = WALL ? 0.45 : 1;          // wallpaper mode runs lighter: it is on screen all day
  let quality = 1;                       // auto-drops when the frame rate sags

  setInterval(() => {
    if (!target) return;
    try {
      for (const k in target) {
        const cur = C[k];
        const slow = k === 'tempo' || k === 'ringSpeed' || k === 'ringPause';
        const tgt = HEAVY.has(k) ? target[k] * quality * LOAD : target[k];
        const tau = slow ? 0.42 : 0.20;                    // seconds to reach ~63% of the gap
        const kk = 1 - Math.exp(-0.12 / tau);              // the loop runs every 120 ms
        const next = cur + (tgt - cur) * kk;
        if (Math.abs(next - cur) > 0.003) setParam(k, next, true);
      }
    } catch (e) {}
  }, 120);

  /* ---------- 8. live feed ---------- */
  function connect() {
    try {
      const es = new EventSource('/stream');
      es.addEventListener('state', (ev) => {
        try {
          const st = JSON.parse(ev.data);
          ingest(st);
          lastStateAt = Date.now();
          driveParams(st);
          renderPanels(st);
          pulse(st.bursts);
        } catch (e) {}
      });
      // EventSource already retries transient failures. Replace only a closed stream.
      es.onerror = () => {
        if (es.readyState !== EventSource.CLOSED) return;
        es.onerror = null;
        setTimeout(connect, 1500);
      };
    } catch (e) { setTimeout(connect, 1500); }
  }
  connect();

  /* 诊断：把页面 hidden 状态与 JS 错误报给服务端（/stats 里可见） */
  try {
    setInterval(() => {
      fetch('/debug/state?h=' + (document.hidden ? 1 : 0) + '&w=' + window.innerWidth + '&h2=' + window.innerHeight + '&dpr=' + (window.devicePixelRatio || 1) + '&fps=' + drawRate().toFixed(1) + '&cardFps=' + HF_CARD_FPS_CUR.toFixed(1) + '&wall=' + (WALL ? 1 : 0) + '&ver=' + HF_VER, { cache: 'no-store' }).catch(() => {});
    }, 5000);
    window.addEventListener('error', (e) => {
      try { fetch('/debug/state?err=' + encodeURIComponent((e.message || 'err') + ' @ ' + (e.filename || '') + ':' + (e.lineno || 0)), { cache: 'no-store' }).catch(() => {}); } catch (e2) {}
    });
    window.addEventListener('unhandledrejection', (e) => {
      try { fetch('/debug/state?err=' + encodeURIComponent('reject: ' + (e.reason && e.reason.message || e.reason)), { cache: 'no-store' }).catch(() => {}); } catch (e2) {}
    });
  } catch (e) {}

  /* 锁屏/切后台回来：WebView 可能被挂起，数据陈旧就强制重载页面 */
  let lastStateAt = Date.now();
  const recoverIfStale = () => {
    if (document.visibilityState !== 'visible') return;
    if (Date.now() - lastStateAt > 60000) location.reload();
  };
  document.addEventListener('visibilitychange', recoverIfStale);
  window.addEventListener('pageshow', (e) => { if (e.persisted) location.reload(); });
  setInterval(() => { if (document.visibilityState === 'visible' && Date.now() - lastStateAt > 90000) location.reload(); }, 15000);

  /* ---------- 9. standby = slow motion, not a freeze ----------
     The whole simulation advances through dt inside frame(). In standby we feed it
     a clock that runs at 10% speed: the disc keeps its slow idle drift, the "breathing"
     layers settle, and everything still fades out because dt stays > 0.
     At full activity the clock runs at real time again. */
  /* wallpaper mode: force DPR 1 ??a 4K screen at DPR2 allocates 7680?4320 buffers (??30 MB each) */
  if (WALL) {
    try {
      Object.defineProperty(window, 'devicePixelRatio', { get: () => 0.95, configurable: true });
      setTimeout(() => { try { resizeAll(); } catch (e) {} }, 400);
    } catch (e) {}
  }
  if (WALL) {
    const origRAF = window.requestAnimationFrame.bind(window);
    let nextSlot = 0;
    window.requestAnimationFrame = (cb) => {
      const now = performance.now();
      const ms = document.hidden ? 500 : Math.round(32 + 40 * Math.pow(1 - AC, 1.6));
      const wait = Math.max(0, nextSlot - now);
      nextSlot = Math.max(now, nextSlot) + ms;
      return setTimeout(() => origRAF(cb), wait);
    };
  }


  /* ---------- 9b. 宿主数据（系统状态 / 暂停）---------- */
  let HF_SYS = null, HF_PAUSED = false;
  window.addEventListener('message', (e) => {
    const d = e.data;
    if (!d || typeof d !== 'object') return;
    if (d.type === 'sysinfo') {
      HF_SYS = d;
      const el = document.getElementById('hfSys');
      if (el) {
        const ram = d.ramTotal ? Math.round((d.ramTotal - d.ramAvail) / d.ramTotal * 100) : 0;
        el.textContent = 'CPU ' + Math.round(d.cpu || 0) + '% · GPU ' + Math.round(d.gpu || 0) + '% · 内存 ' + ram + '%';
      }
    } else if (d.type === 'pause') {
      HF_PAUSED = !!d.paused;
    }
  });

  // Measure completed Canvas draws against wall time, not the slowed simulation clock.
  let drawCount = 0, drawStart = 0, lastDraw = 0, canvasFps = 0;
  function recordDraw(now) {
    if (!lastDraw || now - lastDraw > 1500) {
      drawStart = now;
      drawCount = canvasFps = 0;
    } else {
      drawCount++;
      if (now - drawStart >= 1000) {
        canvasFps = drawCount * 1000 / (now - drawStart);
        drawStart = now;
        drawCount = 0;
      }
    }
    lastDraw = now;
  }
  function drawRate() {
    return HF_PAUSED || idleSleep || performance.now() - lastDraw > 1500 ? 0 : canvasFps;
  }
  const prevFrame = frame;
  let realLast = performance.now();
  let fakeT = last;                       // `last` is HALOFLUX's own frame clock
  let fpsEMA = 60, qFrames = 0;
  let idleSleep = false;
  frame = function (now) {
    // 空闲休眠：60 秒没有任何状态推送就停渲染（壁纸省电），有数据自动恢复
    if (!idleSleep && Date.now() - lastStateAt > 60000) {
      idleSleep = true;
      try { console.log('[hud] idle sleep'); } catch (e) {}
    } else if (idleSleep && Date.now() - lastStateAt < 5000) {
      idleSleep = false;
      realLast = now;
      try { console.log('[hud] idle wake'); } catch (e) {}
    }
    if (idleSleep || HF_PAUSED) { setTimeout(() => frame(performance.now()), HF_PAUSED ? 2000 : 1000); return; }
    const dt = Math.min(0.05, (now - realLast) / 1000);
    realLast = now;
    // adaptive quality: heavy particles/beams back off before the frame rate sags
    if (dt > 0) fpsEMA = fpsEMA * 0.92 + (1 / dt) * 0.08;
    if (++qFrames >= 40) {
      qFrames = 0;
      if (fpsEMA < 46 && quality > 0.35) quality = Math.max(0.35, quality - 0.1);
      else if (fpsEMA > 56 && quality < 1) quality = Math.min(1, quality + 0.05);
    }
    if (WALL) quality = Math.min(quality, 0.6);
    // activity envelope: fast attack (~0.12 s), gentle release (~0.85 s) -> no hard on/off
    const kUp = 1 - Math.exp(-dt / 0.12);
    const kDn = 1 - Math.exp(-dt / 0.85);
    AC += (AC_TARGET - AC) * (AC_TARGET > AC ? kUp : kDn);
    const ease = AC * AC * (3 - 2 * AC);                    // smoothstep 0..1
    const speed = 0.10 + 0.90 * ease;                       // was: 0.10 -> 1.00 in one frame
    fakeT += dt * 1000 * speed;
    prevFrame(fakeT);
    if (ready) recordDraw(performance.now());
  };

  /* ---------- 10. local player (QQ Music / Spotify / any SMTC app) ---------- */
  const styleEl = document.createElement('style');
  styleEl.textContent = `
  #dsh-media{position:fixed;top:58px;left:0;z-index:60;min-width:250px;max-width:340px;
    background:#0b0c0f;border:1px solid var(--line2,#3a3e46);border-left:0;padding:9px 12px 9px 14px;
    font-family:${F};color:var(--text,#cfd2d8);pointer-events:auto}
  #dsh-media .lbl{font-size:8px;letter-spacing:1.6px;color:#6b6f78}
  #dsh-media .tt{font-size:12px;font-weight:800;color:#f4f5f7;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:3px}
  #dsh-media .ar{font-size:9px;color:#9a9ea7;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px}
  #dsh-media .ctl{display:flex;gap:6px;margin-top:7px;align-items:center}
  #dsh-media button{background:#15171b;color:var(--text,#cfd2d8);border:1px solid var(--line2,#3a3e46);
    font:inherit;font-size:10px;padding:3px 8px;cursor:pointer;line-height:1.2}
  #dsh-media button:hover{border-color:#cfd2d8;color:#fff}
  #dsh-media .st{margin-left:auto;font-size:8px;letter-spacing:1px;color:#98e0cf}
  `;
  document.head.appendChild(styleEl);

  const mediaEl = document.createElement('div');
  mediaEl.id = 'dsh-media';
  mediaEl.innerHTML = `<div class="lbl">正在播放 · 本地播放器</div>
    <div class="tt" id="mTitle">--</div>
    <div class="ar" id="mArtist">--</div>
    <div class="ctl">
      <button data-act="prev">上一首</button>
      <button data-act="toggle">播放 / 暂停</button>
      <button data-act="next">下一首</button>
      <span class="st" id="mState">--</span>
    </div>`;
  document.body.appendChild(mediaEl);

  // player is collapsible: hidden by default, toggled by the top-right button
  mediaEl.style.display = 'none';
  const mediaToggle = document.createElement('div');
  mediaToggle.id = 'dsh-media-toggle';
  mediaToggle.textContent = '♪ 播放器';
  document.body.appendChild(mediaToggle);
  const toggleCss = document.createElement('style');
  toggleCss.textContent = '#dsh-media-toggle{position:fixed;top:66px;right:14px;z-index:61;' +
    'background:#0b0c0f;border:1px solid var(--line2,#3a3e46);color:#b9bec7;padding:4px 10px;' +
    'font:10px/1.3 ui-monospace,Consolas,monospace;letter-spacing:.08em;cursor:pointer;pointer-events:auto;user-select:none}' +
    '#dsh-media-toggle:hover{color:#fff;border-color:#cfd2d8}';
  document.head.appendChild(toggleCss);
  mediaToggle.addEventListener('click', () => {
    const open = mediaEl.style.display === 'none';
    mediaEl.style.display = open ? 'block' : 'none';
    if (open) pollMedia();
    mediaToggle.textContent = open ? '♪ 收起' : '♪ 播放器';
  });

  const bgmWidget = $('bgm'); if (bgmWidget) bgmWidget.style.display = 'none';
  const mTitle = mediaEl.querySelector('#mTitle');
  const mArtist = mediaEl.querySelector('#mArtist');
  const mState = mediaEl.querySelector('#mState');

  function paintMedia(m) {
    const ok = m && m.ok && m.title;
    mTitle.textContent = ok ? m.title : '未检测到播放器';
    mArtist.textContent = ok ? [m.artist, m.album, (m.app || '').replace('.exe', '')].filter(Boolean).join(' · ') : '打开 QQ 音乐 / Spotify 后自动显示';
    mState.textContent = ok ? (m.status === 'Playing' ? '播放中' : m.status === 'Paused' ? '已暂停' : String(m.status || '').toUpperCase()) : '';
    mState.style.color = ok && m.status === 'Playing' ? '#98e0cf' : '#6b6f78';
  }

  let mediaPending = false;
  async function pollMedia() {
    if (mediaPending || mediaEl.style.display === 'none' || document.hidden) return;
    mediaPending = true;
    try { paintMedia(await (await fetch('/media', { cache: 'no-store', signal: AbortSignal.timeout(6000) })).json()); } catch (e) {}
    finally { mediaPending = false; }
  }
  mediaEl.addEventListener('click', async (e) => {
    const b = e.target.closest('button[data-act]');
    if (!b) return;
    try { await fetch('/media/action?do=' + b.dataset.act, { method: 'POST' }); } catch (e) {}
    setTimeout(pollMedia, 700);
  });
  document.addEventListener('visibilitychange', pollMedia);
  setInterval(pollMedia, 2500);


  /* ---------- 11. external AI apps (ChatGPT / WorkBuddy) ---------- */
  const extStyle = document.createElement('style');
  extStyle.textContent = '#dsh-ext{position:fixed;top:58px;left:14px;z-index:60;width:330px;background:#0b0c0f;' +
    'border:1px solid var(--line2,#3a3e46);padding:9px 11px;color:#cfd2d8}' +
    '#dsh-ext .lbl{font-size:9px;letter-spacing:.16em;color:#6b6f78;margin-bottom:5px}' +
    '#dsh-ext .row{display:flex;align-items:center;gap:6px;margin-top:5px}' +
    '#dsh-ext .dot{width:6px;height:6px;border-radius:50%;background:#4a4e56;flex:0 0 auto}' +
    '#dsh-ext .nm{font-weight:800;font-size:11px;color:#e8eaee;min-width:88px}' +
    '#dsh-ext .st{font-size:9px;color:#9aa0aa;margin-left:auto}' +
    '#dsh-ext .wk{color:#f0a6c6}' +
    '#dsh-ext .sn{font-size:9.5px;color:#8d939c;line-height:1.5;margin:2px 0 0 12px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}';
  document.head.appendChild(extStyle);
  const extEl = document.createElement('div');
  extEl.id = 'dsh-ext';
  extEl.innerHTML = '<div class="lbl">外部 AI</div><div id="extRows"></div>';
  document.body.appendChild(extEl);

  let extBusyUntil = 0;

  function paintChatGptMini(data) {
    const el = document.getElementById('mChatBody');
    if (!el) return;
    const a = data && data.apps ? data.apps[0] : null;
    if (!a) { el.innerHTML = '<div>未运行</div>'; return; }
    const st = data.busy ? (a.state === '思考中' || a.state === '执行中' ? a.state : '生成中') : a.state;
    const sn = a.snippet ? short(a.snippet, 46) : (a.work ? '上次用时 ' + a.work : '');
    el.innerHTML = '<div><b>' + esc(st) + '</b></div>' +
      (sn ? '<div>' + esc(sn) + '</div>' : '');
  }

  function paintExt(data) {
    window.__EXT = data || null;
    paintChatGptMini(data);
    const rows = (data && data.apps) || [];
    if (data && data.busy) extBusyUntil = Date.now() + 4000;   // keep the ring alive between probes
    const color = (st) => st === '使用中' ? '#8ff0b0' : st === '已打开' ? '#8fe3ff' : st === '后台' ? '#5a6b7a' : '#3f434a';
    const html = rows.map(a => {
      const sn = a.snippet ? '<div class="sn">' + esc(a.snippet) + '</div>' : '';
      const wk = a.work ? ' <span class="wk">· ' + esc(a.work) + '</span>' : '';
      return '<div class="row"><span class="dot" style="background:' + color(a.state) + '"></span>' +
        '<span class="nm">' + esc(a.name) + '</span><span class="st">' + (data.busy ? '生成中' : esc(a.state)) + wk + '</span></div>' + sn;
    }).join('');
    document.getElementById('extRows').innerHTML = html || '<div class="row"><span class="st">无数据</span></div>';
  }
  async function pollExt() {
    try { paintExt(await (await fetch('/external', { cache: 'no-store' })).json()); } catch (e) {}
  }
  pollExt();
  setInterval(pollExt, 2000);

  /* external AI heartbeat: beats while ChatGPT/other app is generating */
  setInterval(() => {
    const agentOn = LAST_STATE && (LAST_STATE.agents || []).some(a =>
      a && a.active && /干活|思考|执行中/.test(String(a.state || '')) &&
      (Date.now() - (a.at || 0)) < 45 * 1000);
    if (Date.now() < extBusyUntil || agentOn) { try { onBeat(); } catch (e) {} }
  }, 700);

  /* ---------- 12. HARD MUTE: never let HALOFLUX's built-in mp3 play ----------
     Lively/WebView2 grants autoplay, so the demo BGM can start on its own.
     Kill the element and intercept play() so nothing can resume it. */
  try {
    const bgmAudio = document.getElementById('bgmAudio');
    if (bgmAudio) {
      bgmAudio.pause();
      bgmAudio.muted = true;
      bgmAudio.volume = 0;
      bgmAudio.removeAttribute('src');
      bgmAudio.removeAttribute('data-src');
      try { bgmAudio.load(); } catch (e) {}
      bgmAudio.remove();
    }
    const bgmWidget = document.getElementById('bgm');
    if (bgmWidget) bgmWidget.remove();
    const nativePlay = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      if (this.id === 'bgmAudio' || this.tagName === 'AUDIO') return Promise.resolve();
      return nativePlay.apply(this, arguments);
    };
  } catch (e) {}


  /* ---------- 13. usage / cost panel (from dsh-cost-meter ledger) ---------- */
  const useCss = document.createElement('style');
  useCss.textContent = '#dsh-usage{position:fixed;right:14px;top:190px;z-index:60;width:350px;background:#0b0c0f;' +
    'border:1px solid var(--line2,#3a3e46);padding:9px 11px;color:#cfd2d8}' +
    '#dsh-usage .lbl{font-size:9px;letter-spacing:.16em;color:#6b6f78;margin-bottom:5px}' +
    '#dsh-usage .r{display:flex;gap:8px;align-items:baseline;margin-top:4px;font-size:9.5px;line-height:1.5}' +
    '#dsh-usage .k{color:#6b6f78;min-width:52px}' +
    '#dsh-usage .v{color:#e8eaee;font-weight:700}' +
    '#dsh-usage .s{color:#8d939c}' +
    '#dsh-usage .hi{color:#f0a6c6}';
  document.head.appendChild(useCss);
  const useEl = document.createElement('div');
  useEl.id = 'dsh-usage';
  useEl.innerHTML = '<div class="lbl">用量 · 费用</div><div id="useRows"></div>';
  document.body.appendChild(useEl);

  const fmtTok = (n) => n >= 1e9 ? (n / 1e9).toFixed(2) + 'B' : n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 1e3 ? (n / 1e3).toFixed(1) + 'K' : String(n || 0);
  const fmtCny = (n) => '¥' + (n || 0).toFixed(4);
  const fmtDur = (ms) => { const m = Math.max(0, Math.round(ms / 60000)); return Math.floor(m / 60) + '时' + String(m % 60).padStart(2, '0') + '分'; };

let joint=null,dsUsage=null,dsTime=0;
const jointStyle=document.createElement('style');
jointStyle.textContent='.brand h1{color:#fff!important;-webkit-text-fill-color:#fff!important;letter-spacing:.08em!important;font-size:clamp(15px,1.6vw,29px)!important;white-space:nowrap}.brand p{letter-spacing:.06em!important}.jds{color:#91baff!important}.jcx{color:#6be3bc!important}.kpi .jv{display:flex;align-items:baseline;gap:9px;white-space:nowrap;font-family:Consolas,monospace;font-size:clamp(12px,1.07vw,21px)!important;letter-spacing:0!important}.jv i{color:#53636a;font:normal 11px monospace}.kpi .seg i{background:#91baff!important}.kpi .k{white-space:nowrap}#hf-main h3,#hf-mini h3{color:#b5c3cf!important}#hf-main .feed,#hf-mini .feed,.hf-use,#hfProgSub,#hfProgSub2,#hfNowWhat,#hfNowDur{font-size:clamp(10px,.76vw,15px)!important;line-height:1.48!important}.jrow{display:flex;gap:.6em;align-items:baseline;white-space:nowrap;overflow:hidden}.jrow span{overflow:hidden;text-overflow:ellipsis;flex:1}.jrow small{color:#a0acba;font:inherit}.jrow strong{font:600 .93em Consolas,monospace}.jrow b{color:#e9edf1;font-weight:600}#hfProg{font-size:clamp(12px,1.12vw,20px)!important}#hfNowVerb{font-size:clamp(12px,1.1vw,20px)!important}#hfWork,#hfActs,#hfAgents,#mMix{gap:1px!important}.jbar{height:5px;align-self:center;flex:1;background:#283237}.jbar i{display:block;height:100%;background:#9db9de}';
jointStyle.textContent+='#hf-mini{grid-template-columns:1fr 1.1fr 1.54fr 1.1fr 1.08fr!important}#hf-mini .p h3,#hf-main .p h3{font-size:clamp(10px,.78vw,14px)!important}#hfActs div,#hfWork div,#hfUse .jrow,#hfFun .jrow,#hfAgents .jrow,#mMix .jrow{font-size:clamp(10px,.78vw,14px)!important}#hf-mini .jrow,#hf-main .jrow{min-height:1.38em}.jrow .jcx~.jbar i{background:#6be3bc}';document.head.appendChild(jointStyle);
const tag=s=>'<strong class="'+(s==='DS'?'jds':'jcx')+'">'+s+'</strong>';
const jsTime=t=>new Date(t).toTimeString().slice(0,5);
const jn=n=>n==null?'—':n>=1e6?(n/1e6).toFixed(2)+'M':n>=10000?(n/1000).toFixed(1)+'K':n.toLocaleString();
const jq=(a,b)=>b?(100*a/b).toFixed(1)+'%':'—';
const jmoney=v=>v==null?'—':'¥'+v.toFixed(2);
const spanLine=(s,k,v)=>'<div class="jrow">'+tag(s)+'<span>'+esc(k)+'</span><small>'+esc(v)+'</small></div>';
const fresh=()=>joint&&Date.now()-joint.at<16000?joint:null;
function jointRate(){
 const j=fresh();return [j?.ds,j?.cx].flatMap(x=>x?.minute||[]).filter(t=>t>Date.now()-60000).length
}
function jointView(){
 const j=fresh(),ds=j?.ds,cx=j?.cx,u=Date.now()-dsTime<16000?dsUsage:null,d=u?.today,c=cx?.total;
 const now=Date.now(),cycle=Math.floor(now/8000);
 const sessions=[...(ds?.sessions||[]).map(x=>({...x,src:'DS'})),...(cx?.sessions||[]).map(x=>({...x,src:'Codex'}))].sort((a,b)=>b.at-a.at);
 const events=[...(ds?.recent||[]).map(x=>({...x,src:'DS'})),...(cx?.recent||[]).map(x=>({...x,src:'Codex'}))].sort((a,b)=>b.time-a.time);
 const busy=sessions.filter(x=>now-x.at<90000&&x.state&&!['idle','已结束','空闲'].includes(x.state));
 const cur=busy[0]||sessions[0];
 const name=document.querySelector('.brand h1'),sub=document.querySelector('.brand p');
 if(name && name.textContent!=='共振 RESONANCE') name.textContent='共振 RESONANCE';
 writeText(sub,!j?'正在连接本机看板':!cx||cx.missed||!d?'部分数据暂缺':'HALOFLUX  ·  左 DS · 右 Codex  '+jsTime(j.at));
 const metrics=[
 ['今日 TOKENS',jn(d?.tokens),jn(c?.samples?c.tokens:null)],
 ['输入（含缓存）',jn(d?.input),jn(c?.samples?c.input:null)],
 ['输出 TOKENS',jn(d?.output),jn(c?.samples?c.output:null)],
 ['缓存命中',jq(d?.cached,d?.input),jq(c?.cached,c?.input)],
 ['工具调用',jn(ds?.tools),jn(c?.tools)]];
 document.querySelectorAll('.kpi').forEach((k,i)=>{
  const v=$('k'+i),a=metrics[i];if(!v||!a)return;
  writeText(k.querySelector('.k'), a[0]);if(!v.classList.contains('jv'))v.classList.add('jv');
  writeHTML(v, '<span class="jds">'+a[1]+'</span><i>/</i><span class="jcx">'+a[2]+'</span>');
  const bar=k.querySelector('.seg');if(bar)bar.style.visibility='hidden';
 });
 if(!$('hfNowIcon'))return;
 const set=(id,val)=>writeText($(id),val);
 const html=(id,val)=>writeHTML($(id),val);
 set('hfNowIcon',busy.length?'◆':'○');set('hfNowVerb',busy.length?cur.src+' · '+({tool:'工具调用',thinking:'思考中'}[cur.state]||cur.state):'空闲');
 set('hfNowWhat',cur?short(maskText(cur.title),21):'等待会话');
 set('hfNowDur',cur?jsTime(cur.at)+' · '+(cur.model||cur.src):'');
 set('hfProg',sessions.length+' 会话 · '+((c?.turns||0)+(ds?.sessions||[]).reduce((n,x)=>n+x.turns,0))+' 轮');
 html('hfProgSub',spanLine('DS',ds?ds.sessions.length+' 会话':'—',ds?ds.sessions.reduce((n,x)=>n+x.turns,0)+' 轮':'—'));
 html('hfProgSub2',spanLine('Codex',cx?cx.sessions.length+' 会话':'—',c?c.turns+' 轮':'—'));
 html('hfActs',events.slice(0,4).map(x=>spanLine(x.src,x.name,jsTime(x.time))).join('')||'暂无工具调用');
 set('mRateVal',j?jointRate():'—');
 const mix=[['DS',ds],['Codex',cx]].flatMap(([src,obj])=>Object.entries(obj?.counts||{}).map(([name,n])=>({src,name,n}))).sort((a,b)=>b.n-a.n);
 html('mMix',mix.slice(0,4).map(x=>'<div class="jrow">'+tag(x.src)+'<span>'+esc(short(x.name,16))+'</span><div class="jbar"><i style="width:'+100*x.n/mix[0].n+'%"></i></div>'+x.n+'</div>').join('')||'暂无调用');
 const page=cycle%Math.max(1,Math.ceil(sessions.length/3));
 html('hfWork',sessions.slice(Math.min(3*page,Math.max(0,sessions.length-3)),Math.min(3*page,Math.max(0,sessions.length-3))+3).map(x=>spanLine(x.src,maskText(x.title||x.model||'会话'),x.tools+' 次')).join('')||'暂无会话');
 const limits=cx?.limits||[],q=limits[cycle%limits.length],reset=q?.reset&&new Date(q.reset*1000);
 const period=q?.minutes===10080?'周':q?.minutes%60===0?q.minutes/60+'小时':'';
 const quota=q?.used!=null&&(!reset||reset>now)?(100-q.used).toFixed(1)+'%':'—';
 html('hfUse',spanLine('DS','今日费用',jmoney(d?.costCny))+spanLine('DS','余额'+(u?.balanceEstimated?'（估）':''),jmoney(u?.balance))+spanLine('DS',u?.peak?.inPeak?'峰时剩余':'平价剩余',u?.peak?.remainMs!=null?fmtDur(u.peak.remainMs):'—'));
 html('hfFun',spanLine('Codex',period+'额度剩余',quota)+spanLine('Codex','重置时间',reset&&reset>now?(reset.getMonth()+1)+'/'+reset.getDate()+' '+jsTime(reset):'—')+spanLine('Codex','推理 Tokens',jn(c?.samples?c.reasoning:null)));
 html('hfAgents',spanLine('DS','缓存输入',jn(d?.cached))+spanLine('Codex','缓存输入',jn(c?.samples?c.cached:null))+spanLine('Codex','费用','未提供'));
}
let jointPending=false;
async function pollJoint(){
 if(jointPending)return;
 jointPending=true;
 try{const resp=await fetch('/shared-stats',{cache:'no-store',signal:AbortSignal.timeout(6000)});if(resp.ok)joint=await resp.json()}catch{}finally{jointPending=false}
 jointView();
}
setInterval(pollJoint,3000);setTimeout(pollJoint,100);


 function paintUsage(u){
   if(u&&!u.error){dsUsage=u;dsTime=Date.now();window.__USAGE=u}
   jointView();
 }
  async function pollUsage() {
    try {
      const sid = (LAST_STATE && LAST_STATE.sessions && LAST_STATE.sessions[0]) ? LAST_STATE.sessions[0].id : '';
      const u = await (await fetch('/usage?session=' + encodeURIComponent(sid), { cache: 'no-store' })).json();
      paintUsage(u);
    } catch (e) {}
  }
  setInterval(pollUsage, 5000);
  setTimeout(pollUsage, 1500);

  window.__HF = { read: () => ({ ...C }), hist: H, get activity() { return AC; } };
})();
