// 作者：清欢 | EmbyPulse 双站签到（乐蛙 / 乐观）- Egern ctx API 版
// 一个模块管两个站，功能按站拆分：每站有自己的开启开关、签到时间（cron 准点或随机时段）
// 接口（站点前端同款）：GET /api/user/points/info 查积分与今日签到状态；POST /api/user/points/checkin 签到
// 脚本每分钟被唤醒一次，逐站自检各自的时间门闸，到点的站才执行
const storeKey = 'embypulse_accounts_v1';
const DEFAULT_CRON = '0 9 * * *';
const FALLBACK_UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
const SITES = [
  { id: 'taotu', name: '乐蛙', emoji: '🐸', host: 'ue2.taotu.ink', prefix: 'LW' },
  { id: 'yh', name: '乐观', emoji: '😊', host: 'embyyh.dijia.de', prefix: 'LG' },
];

function cronFieldMatch(field, val, min, max) {
  return field.split(',').some(seg => {
    let step = 1;
    if (seg.includes('/')) { const sp = seg.split('/'); step = parseInt(sp[1]) || 1; seg = sp[0]; }
    let lo, hi;
    if (seg === '*') { lo = min; hi = max; }
    else if (seg.includes('-')) { const ab = seg.split('-'); lo = parseInt(ab[0]); hi = parseInt(ab[1]); }
    else { lo = hi = parseInt(seg); }
    if (isNaN(lo) || isNaN(hi)) return false;
    return val >= lo && val <= hi && ((val - lo) % step === 0);
  });
}
function cronMatches(parts, d) {
  const dowOk = cronFieldMatch(parts[4], d.getDay(), 0, 7) || (d.getDay() === 0 && cronFieldMatch(parts[4], 7, 0, 7));
  return cronFieldMatch(parts[0], d.getMinutes(), 0, 59) && cronFieldMatch(parts[1], d.getHours(), 0, 23) &&
    cronFieldMatch(parts[2], d.getDate(), 1, 31) && cronFieldMatch(parts[3], d.getMonth() + 1, 1, 12) && dowOk;
}
function parseCron(expr) {
  const parts = String(expr || '').trim().split(/\s+/);
  return parts.length >= 5 ? parts.slice(-5) : null;
}
function lastCronFire(expr, from) {
  const parts = parseCron(expr);
  if (!parts) return null;
  const d = new Date(from.getTime());
  d.setSeconds(0, 0);
  for (let i = 0; i < 11520; i++) {
    if (cronMatches(parts, d)) return d;
    d.setMinutes(d.getMinutes() - 1);
  }
  return null;
}
function parseRange(expr) {
  const m = /^(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})$/.exec(String(expr || '').trim());
  if (!m) return null;
  const start = parseInt(m[1]) * 60 + parseInt(m[2]);
  const end = parseInt(m[3]) * 60 + parseInt(m[4]);
  if (start > 1439 || end > 1439) return null;
  const span = (end - start + 1440) % 1440;
  if (span <= 0) return null;
  return { start, span };
}
function dayHash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return Math.abs(h);
}
function rangeTarget(range, dayDate) {
  // 以窗口开始日为种子，每天稳定地随机出同一分钟（整天不变，不会每分钟重摇）
  const key = dayDate.getFullYear() + '-' + (dayDate.getMonth() + 1) + '-' + dayDate.getDate();
  const base = new Date(dayDate.getTime());
  base.setHours(0, 0, 0, 0);
  return new Date(base.getTime() + (range.start + dayHash(key) % range.span) * 60000);
}
function lastRangeFire(range, from) {
  let due = null;
  for (const off of [0, -1]) {
    const d = new Date(from.getTime());
    d.setDate(d.getDate() + off);
    const t = rangeTarget(range, d);
    if (t.getTime() <= from.getTime() && (!due || t.getTime() > due.getTime())) due = t;
  }
  return due;
}
function loadStore(ctx) {
  try {
    const s = ctx.storage.getJSON(storeKey);
    if (s && typeof s === 'object' && s.sites && typeof s.sites === 'object') return s;
  } catch (e) {
    try { console.log('【EmbyPulse】账号存储损坏，按空处理'); } catch (e2) {}
  }
  return { sites: {} };
}
// 某一站的时间门闸：返回到期时间（Date）或 null（未到点/已跑过）
function siteFireTime(ctx, site) {
  let cronExpr = String(ctx.env[site.prefix + '_CRON'] || DEFAULT_CRON).trim() || DEFAULT_CRON;
  if (!parseCron(cronExpr)) cronExpr = DEFAULT_CRON;
  const range = parseRange(ctx.env[site.prefix + '_RANDOM_RANGE']);
  const fireTime = range ? lastRangeFire(range, new Date()) : lastCronFire(cronExpr, new Date());
  const lastDone = parseInt(ctx.storage.get('embypulse_fire_' + site.id)) || 0;
  if (!fireTime || fireTime.getTime() <= lastDone) return null;
  return fireTime;
}

async function checkSite(ctx, site, saved) {
  const base = 'https://' + site.host;
  const headers = {
    'Cookie': saved.cookie,
    'User-Agent': saved.ua || FALLBACK_UA,
    'Origin': base,
    'Referer': base + '/',
  };
  let resp = await ctx.http.get(base + '/api/user/points/info', { headers });
  let text = await resp.text();
  if (resp.status === 403 || /just a moment|challenge-platform|cf-chl/i.test(text || '')) return { kind: 'blocked' };
  let data = null;
  try { data = JSON.parse(text); } catch (e) {}
  if (!data || data.status !== 'success' || !data.data) {
    const msg = (data && data.message) || '';
    if (resp.status === 401 || /登录|未登录|login|unauthor/i.test(msg)) return { kind: 'invalid', msg };
    return { kind: 'fail', msg: msg || ('HTTP ' + resp.status) };
  }
  const points = data.data.points;
  if (data.data.has_checked_in) return { kind: 'already', points };
  resp = await ctx.http.post(base + '/api/user/points/checkin', { headers, body: {} });
  text = await resp.text();
  let d2 = null;
  try { d2 = JSON.parse(text); } catch (e) {}
  if (d2 && d2.status === 'success') {
    return { kind: 'success', reward: d2.reward, balance: (d2.balance != null ? d2.balance : points) };
  }
  const msg2 = (d2 && d2.message) || '';
  if (/已签到|已经签到|今日已/.test(msg2)) return { kind: 'already', points };
  if (resp.status === 401) return { kind: 'invalid', msg: msg2 };
  return { kind: 'fail', msg: msg2 || ('HTTP ' + resp.status) };
}

export default async function (ctx) {
  const store = loadStore(ctx);
  for (const site of SITES) {
    if (ctx.env[site.prefix + '_ENABLE'] === 'false') continue; // 本站开关关了，跳过
    const fireTime = siteFireTime(ctx, site);
    if (!fireTime) continue; // 本站还没到点
    const consumeFire = () => ctx.storage.set('embypulse_fire_' + site.id, String(fireTime.getTime()));
    const saved = store.sites[site.id];
    if (!saved || !saved.cookie) {
      consumeFire();
      try { console.log('【EmbyPulse】「' + site.name + '」还没有抓到 Cookie，静默跳过'); } catch (e) {}
      continue;
    }
    const notify = (title, body) => ctx.notify({ title, subtitle: 'EmbyPulse 签到', body });
    const problemKey = 'embypulse_problem_' + site.id;
    const notifyProblem = (r) => {
      const fp = r.kind + ':' + (saved.updatedAt || '');
      if (ctx.storage.get(problemKey) === fp) return;
      ctx.storage.set(problemKey, fp);
      let body;
      if (r.kind === 'invalid') body = 'Cookie 已失效。请打开「开启 Cookie 抓取」，在 Safari 里重新登录 ' + site.host + ' 后再关掉抓取';
      else if (r.kind === 'blocked') body = '被站点拦截（验证挑战），Cookie 可能已失效。重新打开抓取开关，在 Safari 里打开一次 ' + site.host;
      else body = '签到失败：' + (r.msg || '未知错误');
      notify(site.emoji + ' ' + site.name + '签到异常', body);
    };
    const notifyResult = (body) => {
      const resultKey = 'embypulse_result_' + site.id;
      const d = new Date();
      const today = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
      if (ctx.storage.get(resultKey) === today) return;
      ctx.storage.set(resultKey, today);
      notify(site.emoji + ' ' + site.name + '签到', body);
    };
    let r;
    try { r = await checkSite(ctx, site, saved); }
    catch (e) { r = { kind: 'fail', msg: '网络请求出错：' + (e && e.message ? e.message : String(e)) }; }
    consumeFire();
    if (r.kind === 'success') {
      ctx.storage.set(problemKey, '');
      notifyResult('🎉 签到成功 +' + r.reward + ' 积分 · 余额 ' + r.balance);
    } else if (r.kind === 'already') {
      ctx.storage.set(problemKey, '');
      notifyResult('✅ 今日已签到 · 积分 ' + r.points);
    } else {
      notifyProblem(r);
    }
  }
}
