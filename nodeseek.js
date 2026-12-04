// 作者：清欢 | NodeSeek 每日签到 - Egern ctx API 版
// 接口：POST https://www.nodeseek.com/api/attendance?random=true|false（社区脚本通用的公开接口）
// 必须带 x-csrf-challenge: simple-token 请求头，否则站点返回 high risk action
// 签到时间：设置里的 NS_CRON 手写 cron；本脚本每分钟被唤醒一次，自检 cron 到点才执行
const storeKey = 'nodeseek_cookie_v1';
const fireKey = 'nodeseek_last_fire';
const problemKey = 'nodeseek_problem_notified';
const resultKey = 'nodeseek_result_date';
const DEFAULT_CRON = '0 8 * * *';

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

export default async function (ctx) {
  const notify = (title, body) => ctx.notify({ title, subtitle: 'NodeSeek 签到', body });
  if (ctx.env.NS_ENABLE === 'false') {
    return;
  }
  // cron 门闸：每分钟唤醒，自检手写的 cron，没到点直接跳过；错过的时间点只补跑一次
  let cronExpr = String(ctx.env.NS_CRON || DEFAULT_CRON).trim() || DEFAULT_CRON;
  if (!parseCron(cronExpr)) cronExpr = DEFAULT_CRON;
  const fireTime = lastCronFire(cronExpr, new Date());
  const lastFireDone = parseInt(ctx.storage.get(fireKey)) || 0;
  if (!fireTime || fireTime.getTime() <= lastFireDone) {
    return;
  }
  const consumeFire = () => ctx.storage.set(fireKey, String(fireTime.getTime()));

  const saved = ctx.storage.getJSON(storeKey);
  if (!saved || !saved.cookie) {
    consumeFire();
    try { console.log('【NodeSeek】还没有抓到 Cookie，静默跳过'); } catch (e) {}
    return;
  }
  // 问题类通知（失效/被拦截/失败）同一个 Cookie 只通知一次；重新抓过 Cookie 后可再通知
  const notifyProblem = (type, title, body) => {
    const fp = type + ':' + (saved.updatedAt || '');
    if (ctx.storage.get(problemKey) === fp) {
      try { console.log('【NodeSeek】该问题已通知过一次，跳过：' + type); } catch (e) {}
      return;
    }
    ctx.storage.set(problemKey, fp);
    notify(title, body);
  };
  // 结果通知（成功 / 今日已签到）每天只通知一次；当天后续触发只执行、不再发通知
  const notifyResult = (title, body) => {
    const d = new Date();
    const today = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
    if (ctx.storage.get(resultKey) === today) {
      try { console.log('【NodeSeek】今日结果已通知过，跳过'); } catch (e) {}
      return;
    }
    ctx.storage.set(resultKey, today);
    notify(title, body);
  };
  const random = ctx.env.RANDOM_MODE !== 'false';
  const url = 'https://www.nodeseek.com/api/attendance?random=' + random;
  let resp, text;
  try {
    resp = await ctx.http.post(url, {
      headers: {
        'Cookie': saved.cookie,
        'User-Agent': saved.ua || 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1',
        'Content-Type': 'application/json',
        'Origin': 'https://www.nodeseek.com',
        'Referer': 'https://www.nodeseek.com/board',
        'x-csrf-challenge': 'simple-token',
      },
      body: {},
    });
    text = await resp.text();
  } catch (e) {
    consumeFire();
    notifyProblem('fail', '🍗 NodeSeek 签到失败', '网络请求出错：' + (e && e.message ? e.message : String(e)));
    return;
  }
  consumeFire();
  if (resp.status === 403 || /just a moment|challenge-platform|cf-chl/i.test(text)) {
    notifyProblem('blocked', '🍗 NodeSeek 签到被拦截', '收到 Cloudflare 挑战，Cookie 可能已失效。重新打开「开启 Cookie 抓取」，在 Safari 里打开一次 nodeseek.com 刷新登录态');
    return;
  }
  let data = null;
  try { data = JSON.parse(text); } catch (e) {}
  const msg = (data && data.message) || '';
  if (data && (data.success === true || msg.includes('鸡腿'))) {
    ctx.storage.set(problemKey, '');
    notifyResult('🍗 NodeSeek 签到成功', msg || '签到成功');
  } else if (msg.includes('已完成签到') || msg.includes('已经签到') || msg.includes('已签到')) {
    ctx.storage.set(problemKey, '');
    notifyResult('🍗 NodeSeek 今日已签到', msg);
  } else if (resp.status === 404 || msg.includes('USER NOT FOUND')) {
    notifyProblem('invalid', '🍗 NodeSeek Cookie 已失效', '请重新打开「开启 Cookie 抓取」，在 Safari 里重新登录 nodeseek.com');
  } else {
    notifyProblem('fail', '🍗 NodeSeek 签到失败', msg || ('HTTP ' + resp.status + '：' + text.slice(0, 100)));
  }
}
