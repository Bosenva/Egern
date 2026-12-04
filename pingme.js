// 作者：清欢 | PingMe 签到 - Egern ctx API 版，逻辑与 Surge 版一致，通知为详细版
const scriptName = 'PingMe';
const storeKey = 'pingme_accounts_v1';
const SECRET = '0fOiukQq7jXZV2GRi9LGlO';
const VIDEO_DELAY = 8000;
const ACCOUNT_GAP = 3500;
const REQUEST_TIMEOUT = 30000;

const IOS_VERSIONS = ['17.5.1','17.6.1','17.4.1','17.2.1','16.7.8','17.6','17.3.1','18.0.1','17.1.2','16.6.1'];
const IOS_SCALES = ['2.00','3.00','3.00','2.00','3.00'];
const IPHONE_MODELS = ['iPhone14,3','iPhone13,3','iPhone15,3','iPhone16,1','iPhone14,7','iPhone13,2','iPhone15,2','iPhone12,1'];
const CFN_VERS = ['1410.0.3','1494.0.7','1568.100.1','1209.1','1474.0.4','1568.200.2'];
const DARWIN_VERS = ['22.6.0','23.5.0','23.6.0','24.0.0','22.4.0'];

function MD5(string) {
  function RotateLeft(lValue, iShiftBits) { return (lValue << iShiftBits) | (lValue >>> (32 - iShiftBits)); }
  function AddUnsigned(lX, lY) {
    const lX4 = lX & 0x40000000, lY4 = lY & 0x40000000, lX8 = lX & 0x80000000, lY8 = lY & 0x80000000;
    const lResult = (lX & 0x3FFFFFFF) + (lY & 0x3FFFFFFF);
    if (lX4 & lY4) return lResult ^ 0x80000000 ^ lX8 ^ lY8;
    if (lX4 | lY4) return (lResult & 0x40000000) ? (lResult ^ 0xC0000000 ^ lX8 ^ lY8) : (lResult ^ 0x40000000 ^ lX8 ^ lY8);
    return lResult ^ lX8 ^ lY8;
  }
  function F(x, y, z) { return (x & y) | ((~x) & z); }
  function G(x, y, z) { return (x & z) | (y & (~z)); }
  function H(x, y, z) { return x ^ y ^ z; }
  function I(x, y, z) { return y ^ (x | (~z)); }
  function FF(a, b, c, d, x, s, ac) { a = AddUnsigned(a, AddUnsigned(AddUnsigned(F(b, c, d), x), ac)); return AddUnsigned(RotateLeft(a, s), b); }
  function GG(a, b, c, d, x, s, ac) { a = AddUnsigned(a, AddUnsigned(AddUnsigned(G(b, c, d), x), ac)); return AddUnsigned(RotateLeft(a, s), b); }
  function HH(a, b, c, d, x, s, ac) { a = AddUnsigned(a, AddUnsigned(AddUnsigned(H(b, c, d), x), ac)); return AddUnsigned(RotateLeft(a, s), b); }
  function II(a, b, c, d, x, s, ac) { a = AddUnsigned(a, AddUnsigned(AddUnsigned(I(b, c, d), x), ac)); return AddUnsigned(RotateLeft(a, s), b); }
  function ConvertToWordArray(str) {
    const lMessageLength = str.length;
    const lNumberOfWords_temp1 = lMessageLength + 8;
    const lNumberOfWords_temp2 = (lNumberOfWords_temp1 - (lNumberOfWords_temp1 % 64)) / 64;
    const lNumberOfWords = (lNumberOfWords_temp2 + 1) * 16;
    const lWordArray = Array(lNumberOfWords - 1).fill(0);
    let lBytePosition = 0, lByteCount = 0;
    while (lByteCount < lMessageLength) {
      const lWordCount = (lByteCount - (lByteCount % 4)) / 4;
      lBytePosition = (lByteCount % 4) * 8;
      lWordArray[lWordCount] |= str.charCodeAt(lByteCount) << lBytePosition;
      lByteCount++;
    }
    const lWordCount = (lByteCount - (lByteCount % 4)) / 4;
    lBytePosition = (lByteCount % 4) * 8;
    lWordArray[lWordCount] |= 0x80 << lBytePosition;
    lWordArray[lNumberOfWords - 2] = lMessageLength << 3;
    lWordArray[lNumberOfWords - 1] = lMessageLength >>> 29;
    return lWordArray;
  }
  function WordToHex(lValue) {
    let WordToHexValue = '';
    for (let lCount = 0; lCount <= 3; lCount++) {
      const lByte = (lValue >>> (lCount * 8)) & 255;
      const WordToHexValue_temp = '0' + lByte.toString(16);
      WordToHexValue += WordToHexValue_temp.substr(WordToHexValue_temp.length - 2, 2);
    }
    return WordToHexValue;
  }
  const x = ConvertToWordArray(string);
  let a = 0x67452301, b = 0xEFCDAB89, c = 0x98BADCFE, d = 0x10325476;
  const S11 = 7, S12 = 12, S13 = 17, S14 = 22, S21 = 5, S22 = 9, S23 = 14, S24 = 20;
  const S31 = 4, S32 = 11, S33 = 16, S34 = 23, S41 = 6, S42 = 10, S43 = 15, S44 = 21;
  for (let k = 0; k < x.length; k += 16) {
    const AA = a, BB = b, CC = c, DD = d;
    a = FF(a,b,c,d,x[k+0],S11,0xD76AA478); d = FF(d,a,b,c,x[k+1],S12,0xE8C7B756); c = FF(c,d,a,b,x[k+2],S13,0x242070DB); b = FF(b,c,d,a,x[k+3],S14,0xC1BDCEEE);
    a = FF(a,b,c,d,x[k+4],S11,0xF57C0FAF); d = FF(d,a,b,c,x[k+5],S12,0x4787C62A); c = FF(c,d,a,b,x[k+6],S13,0xA8304613); b = FF(b,c,d,a,x[k+7],S14,0xFD469501);
    a = FF(a,b,c,d,x[k+8],S11,0x698098D8); d = FF(d,a,b,c,x[k+9],S12,0x8B44F7AF); c = FF(c,d,a,b,x[k+10],S13,0xFFFF5BB1); b = FF(b,c,d,a,x[k+11],S14,0x895CD7BE);
    a = FF(a,b,c,d,x[k+12],S11,0x6B901122); d = FF(d,a,b,c,x[k+13],S12,0xFD987193); c = FF(c,d,a,b,x[k+14],S13,0xA679438E); b = FF(b,c,d,a,x[k+15],S14,0x49B40821);
    a = GG(a,b,c,d,x[k+1],S21,0xF61E2562); d = GG(d,a,b,c,x[k+6],S22,0xC040B340); c = GG(c,d,a,b,x[k+11],S23,0x265E5A51); b = GG(b,c,d,a,x[k+0],S24,0xE9B6C7AA);
    a = GG(a,b,c,d,x[k+5],S21,0xD62F105D); d = GG(d,a,b,c,x[k+10],S22,0x02441453); c = GG(c,d,a,b,x[k+15],S23,0xD8A1E681); b = GG(b,c,d,a,x[k+4],S24,0xE7D3FBC8);
    a = GG(a,b,c,d,x[k+9],S21,0x21E1CDE6); d = GG(d,a,b,c,x[k+14],S22,0xC33707D6); c = GG(c,d,a,b,x[k+3],S23,0xF4D50D87); b = GG(b,c,d,a,x[k+8],S24,0x455A14ED);
    a = GG(a,b,c,d,x[k+13],S21,0xA9E3E905); d = GG(d,a,b,c,x[k+2],S22,0xFCEFA3F8); c = GG(c,d,a,b,x[k+7],S23,0x676F02D9); b = GG(b,c,d,a,x[k+12],S24,0x8D2A4C8A);
    a = HH(a,b,c,d,x[k+5],S31,0xFFFA3942); d = HH(d,a,b,c,x[k+8],S32,0x8771F681); c = HH(c,d,a,b,x[k+11],S33,0x6D9D6122); b = HH(b,c,d,a,x[k+14],S34,0xFDE5380C);
    a = HH(a,b,c,d,x[k+1],S31,0xA4BEEA44); d = HH(d,a,b,c,x[k+4],S32,0x4BDECFA9); c = HH(c,d,a,b,x[k+7],S33,0xF6BB4B60); b = HH(b,c,d,a,x[k+10],S34,0xBEBFBC70);
    a = HH(a,b,c,d,x[k+13],S31,0x289B7EC6); d = HH(d,a,b,c,x[k+0],S32,0xEAA127FA); c = HH(c,d,a,b,x[k+3],S33,0xD4EF3085); b = HH(b,c,d,a,x[k+6],S34,0x04881D05);
    a = HH(a,b,c,d,x[k+9],S31,0xD9D4D039); d = HH(d,a,b,c,x[k+12],S32,0xE6DB99E5); c = HH(c,d,a,b,x[k+15],S33,0x1FA27CF8); b = HH(b,c,d,a,x[k+2],S34,0xC4AC5665);
    a = II(a,b,c,d,x[k+0],S41,0xF4292244); d = II(d,a,b,c,x[k+7],S42,0x432AFF97); c = II(c,d,a,b,x[k+14],S43,0xAB9423A7); b = II(b,c,d,a,x[k+5],S44,0xFC93A039);
    a = II(a,b,c,d,x[k+12],S41,0x655B59C3); d = II(d,a,b,c,x[k+3],S42,0x8F0CCC92); c = II(c,d,a,b,x[k+10],S43,0xFFEFF47D); b = II(b,c,d,a,x[k+1],S44,0x85845DD1);
    a = II(a,b,c,d,x[k+8],S41,0x6FA87E4F); d = II(d,a,b,c,x[k+15],S42,0xFE2CE6E0); c = II(c,d,a,b,x[k+6],S43,0xA3014314); b = II(b,c,d,a,x[k+13],S44,0x4E0811A1);
    a = II(a,b,c,d,x[k+4],S41,0xF7537E82); d = II(d,a,b,c,x[k+11],S42,0xBD3AF235); c = II(c,d,a,b,x[k+2],S43,0x2AD7D2BB); b = II(b,c,d,a,x[k+9],S44,0xEB86D391);
    a = AddUnsigned(a,AA); b = AddUnsigned(b,BB); c = AddUnsigned(c,CC); d = AddUnsigned(d,DD);
  }
  return (WordToHex(a) + WordToHex(b) + WordToHex(c) + WordToHex(d)).toLowerCase();
}

function getUTCSignDate() {
  const now = new Date();
  const pad = n => String(n).padStart(2, '0');
  return `${now.getUTCFullYear()}-${pad(now.getUTCMonth()+1)}-${pad(now.getUTCDate())} ${pad(now.getUTCHours())}:${pad(now.getUTCMinutes())}:${pad(now.getUTCSeconds())}`;
}

function pickItem(arr, seed) {
  return arr[seed % arr.length];
}

function buildUA(baseUA, seed) {
  const iosVer = pickItem(IOS_VERSIONS, seed);
  const scale = pickItem(IOS_SCALES, seed + 1);
  const model = pickItem(IPHONE_MODELS, seed + 2);
  const cfn = pickItem(CFN_VERS, seed + 3);
  const darwin = pickItem(DARWIN_VERS, seed + 4);
  if (baseUA && typeof baseUA === 'string') {
    let ua = baseUA;
    // 替换 iOS 版本
    ua = ua.replace(/iOS \d+(\.\d+){0,2}/, `iOS ${iosVer}`);
    // 替换或注入 iPhone 机型
    if (/iPhone\d+,\d+/.test(ua))
      ua = ua.replace(/iPhone\d+,\d+/, model);
    else
      ua = ua.replace(/^([\w.\/]+) \(/, `$1 (${model}; `);
    // 替换或注入 Scale
    if (/Scale\/\d+(\.\d+)?/.test(ua))
      ua = ua.replace(/Scale\/\d+(\.\d+)?/, `Scale/${scale}`);
    else
      ua = ua.replace(/iOS \d+(\.\d+){0,2}/, `$& Scale/${scale}`);
    // 替换 CFNetwork + Darwin
    ua = ua.replace(/Alamofire\/[\d.]+/, `CFNetwork/${cfn} Darwin/${darwin}`);
    return ua;
  }
  return `PingMe/1.0.0 (${model}; iOS ${iosVer}; Scale/${scale}) CFNetwork/${cfn} Darwin/${darwin}`;
}

function randHex(n) {
  let s = '';
  for (let i = 0; i < n; i++) s += Math.floor(Math.random() * 16).toString(16);
  return s.toUpperCase();
}

function genFakeDeviceId() {
  return `${randHex(8)}-${randHex(4)}-${randHex(4)}-${randHex(4)}-${randHex(12)}PingMeIOS`;
}

function buildSignedParamsRaw(capture, overrideDeviceId) {
  const params = {};
  Object.keys(capture.paramsRaw || {}).forEach(k => {
    if (k !== 'sign' && k !== 'signDate') params[k] = capture.paramsRaw[k];
  });
  if (overrideDeviceId && params.uniquedeviceid) {
    params.uniquedeviceid = overrideDeviceId;
  }
  params.signDate = getUTCSignDate();
  const signBase = Object.keys(params).sort().map(k => `${k}=${params[k]}`).join('&');
  params.sign = MD5(signBase + SECRET);
  return params;
}

function buildUrl(path, capture, overrideDeviceId) {
  const params = buildSignedParamsRaw(capture, overrideDeviceId);
  const qs = Object.keys(params).map(k => `${k}=${encodeURIComponent(params[k])}`).join('&');
  return `https://api.pingmeapp.net/app/${path}?${qs}`;
}

function cloneHeaders(headers) {
  const out = {};
  Object.keys(headers || {}).forEach(k => out[k] = headers[k]);
  return out;
}

function buildHeaders(capture, ua) {
  const headers = cloneHeaders(capture.headers || {});
  delete headers['Content-Length']; delete headers['content-length'];
  delete headers[':authority']; delete headers[':method']; delete headers[':path']; delete headers[':scheme'];
  headers['Host'] = 'api.pingmeapp.net';
  headers['Accept'] = headers['Accept'] || 'application/json';
  Object.keys(headers).forEach(k => { if (k.toLowerCase() === 'user-agent') delete headers[k]; });
  headers['User-Agent'] = ua;
  return headers;
}


function fmtNum(n) {
  if (n === null || n === undefined || isNaN(n)) return null;
  return Math.round(n * 100) / 100;
}

function fmtBal(n) {
  // 余额显示：最多 4 位小数、去掉末尾的 0、至少保留 2 位，避免 0.016 被四舍五入成 0.02 对不上账
  if (n === null || n === undefined || isNaN(n)) return null;
  let s = (Math.round(n * 10000) / 10000).toFixed(4);
  s = s.replace(/0+$/, '').replace(/\.$/, '');
  const parts = s.split('.');
  if (!parts[1]) s += '.00';
  else if (parts[1].length === 1) s += '0';
  return s;
}
function parseBalance(body) {
  try {
    const d = JSON.parse(body);
    if (d.retcode === 0 && d.result && d.result.balance !== undefined) {
      const v = parseFloat(d.result.balance);
      return isNaN(v) ? null : v;
    }
  } catch (e) {}
  return null;
}
function checkinText(body) {
  try {
    const d = JSON.parse(body);
    if (d.retcode === 0) return '✅ 签到：成功';
    const m = d.retmsg || d.message || d.msg || '';
    if (/已|already/i.test(m)) return 'ℹ️ 签到：今日已签到';
    return `⚠️ 签到：失败${m ? '（' + m + '）' : '（retcode=' + d.retcode + '）'}`;
  } catch (e) { return '❌ 签到：响应解析失败'; }
}
function nowText() {
  const d = new Date();
  const p = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}
function fmtDateTime(d) {
  const p = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}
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
function nextCronTime(expr, from) {
  const parts = parseCron(expr);
  if (!parts) return null;
  const d = new Date(from.getTime());
  d.setSeconds(0, 0);
  d.setMinutes(d.getMinutes() + 1);
  for (let i = 0; i < 600000; i++) {
    if (cronMatches(parts, d)) return d;
    d.setMinutes(d.getMinutes() + 1);
  }
  return null;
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
function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}


function loadStore(ctx) {
  let obj = null;
  try { obj = ctx.storage.getJSON(storeKey); } catch (e) { try { console.log('【' + scriptName + '】账号存储数据损坏，已按空数据处理（需重新抓取）'); } catch (_) {} return { version: 1, accounts: {}, order: [] }; }
  if (!obj) return { version: 1, accounts: {}, order: [] };
  if (Array.isArray(obj)) {
    const newStore = { version: 1, accounts: {}, order: [] };
    obj.forEach((acc, idx) => {
      const fp = `legacy_${idx}`;
      newStore.accounts[fp] = {
        id: fp,
        alias: acc.userId || `账号${idx + 1}`,
        uaSeed: idx,
        baseUA: acc.ua || '',
        capture: { url: '', paramsRaw: {}, headers: {} },
        createdAt: acc.time || Date.now(),
        updatedAt: Date.now()
      };
      newStore.order.push(fp);
    });
    return newStore;
  }
  if (!obj.accounts) obj.accounts = {};
  if (!Array.isArray(obj.order)) obj.order = Object.keys(obj.accounts);
  return obj;
}


export default async function(ctx) {
  if (ctx.env.PM_ENABLE === '关闭') return;
  const PM_INTERVAL_RAW = parseInt(String(ctx.env.PM_INTERVAL || '3'), 10);
  const PM_INTERVAL = [3, 4, 5, 6].includes(PM_INTERVAL_RAW) ? PM_INTERVAL_RAW : 3;
  const CRON_EXPR = `0 */${PM_INTERVAL} * * *`;
  const fireTime = lastCronFire(CRON_EXPR, new Date());
  const lastFireDone = parseInt(ctx.storage.get('pingme_last_fire')) || 0;
  if (!fireTime || fireTime.getTime() <= lastFireDone) return;
  const MAX_VIDEO = parseInt(ctx.env.MAX_VIDEO) || 5;
  const log = (...a) => { try { console.log(...a); } catch (e) {} };
  const notify = (title, body) => ctx.notify({ title, subtitle: scriptName, body });

  async function fetchApi(acc, headers, path, useFakeId) {
    const url = buildUrl(path, acc.capture, useFakeId ? genFakeDeviceId() : null);
    const opts = { headers, timeout: REQUEST_TIMEOUT };
    if (ctx.env.POLICY_GROUP) opts.policy = ctx.env.POLICY_GROUP;
    const resp = await ctx.http.get(url, opts);
    return { statusCode: resp.status, body: await resp.text() };
  }

  async function doVideoLoop(acc, headers, startBalance) {
    const records = [];
    let prevBalance = (typeof startBalance === 'number' && isFinite(startBalance)) ? startBalance : null;
    for (let i = 1; i <= MAX_VIDEO; i++) {
      await sleep(i === 1 ? 1500 : VIDEO_DELAY);
      try {
        const res = await fetchApi(acc, headers, 'videoBonus', true);
        const d = JSON.parse(res.body);
        if (d.retcode === 0) {
          const r = (d.result && typeof d.result === 'object') ? d.result : {};
          let amount = null;
          for (const k of ['bonus', 'coin', 'coins', 'reward', 'amount', 'addBonus', 'addCoin', 'addCoins', 'income']) {
            if (r[k] != null && !isNaN(parseFloat(r[k]))) { amount = parseFloat(r[k]); break; }
          }
          if (amount == null && r.balance != null && !isNaN(parseFloat(r.balance))) {
            const nb = parseFloat(r.balance);
            if (prevBalance != null) amount = Math.round((nb - prevBalance) * 10000) / 10000;
            prevBalance = nb;
          }
          records.push({ ok: true, amount });
        } else {
          records.push({ ok: false, msg: d.retmsg || d.message || d.msg || '' });
        }
      } catch (e) { records.push({ ok: false, msg: '' }); }
    }
    return records;
  }

  async function runAccount(acc, index, total) {
    const tag = `[账号${index + 1}/${total} ${acc.alias || acc.id}]`;
    const ua = buildUA(acc.baseUA, acc.uaSeed);
    const headers = buildHeaders(acc.capture, ua);
    const info = { balanceBefore: null, balanceAfter: null, checkin: '❌ 签到：未执行', video: [], delta: null };
    function buildResult() {
      const lines = [tag];
      if (info.balanceBefore !== null && info.balanceAfter !== null) {
        info.delta = fmtNum(info.balanceAfter - info.balanceBefore);
        const dRaw = info.balanceAfter - info.balanceBefore;
        lines.push(`💰 余额：${fmtBal(info.balanceBefore)} → ${fmtBal(info.balanceAfter)}（${dRaw >= 0 ? '+' : ''}${fmtBal(dRaw)}）`);
      } else if (info.balanceAfter !== null) {
        lines.push(`💰 余额：${fmtBal(info.balanceAfter)}`);
      } else if (info.balanceBefore !== null) {
        lines.push(`💰 余额：${fmtBal(info.balanceBefore)}（结束后查询失败）`);
      } else {
        lines.push('💰 余额：查询失败');
      }
      lines.push(info.checkin);
      for (let vi = 0; vi < info.video.length; vi++) {
        const v = info.video[vi];
        if (v.ok) lines.push(v.amount != null ? `🎬 视频${vi + 1}：+${v.amount} Coins` : `🎬 视频${vi + 1}：✅ 已完成`);
        else lines.push(`🎬 视频${vi + 1}：❌ 失败` + (v.msg ? `（${v.msg}）` : ''));
      }
      if (MAX_VIDEO > 0 && info.video.length && info.video.every(v => !v.ok)) lines.push('（视频全部未成功，可能已达上限）');
      return { text: lines.join('\n'), delta: info.delta };
    }
    log(`【${scriptName}】开始执行 ${tag}`);
    try {
      const r1 = await fetchApi(acc, headers, 'queryBalanceAndBonus', false);
      info.balanceBefore = parseBalance(r1.body);
      const r2 = await fetchApi(acc, headers, 'checkIn', false);
      info.checkin = checkinText(r2.body);
      info.video = await doVideoLoop(acc, headers, info.balanceBefore);
      try {
        const r3 = await fetchApi(acc, headers, 'queryBalanceAndBonus', false);
        info.balanceAfter = parseBalance(r3.body);
      } catch (e) {}
      return buildResult();
    } catch (err) {
      const r = buildResult();
      r.text += `\n❌ 异常：${err.message}`;
      return r;
    }
  }

  try {
    const store = loadStore(ctx);
    const ids = store.order.filter(id => store.accounts[id]);
    log(`【${scriptName}】加载账号数据: ${ids.length} 个账号`);
    if (!ids.length) {
      const nKey = 'pingme_last_checkin_notify';
      const nLast = parseInt(ctx.storage.get(nKey)) || 0;
      if (!nLast || Date.now() - nLast >= 3 * 3600 * 1000 - 60000) {
        ctx.storage.set(nKey, String(Date.now()));
        notify('⚠️ 未抓到任何账号', '请在模块设置里打开「开启 Cookie 抓取」，再打开 PingMe 进入余额/钱包页触发一次请求，抓到后即可签到');
      }
      return;
    }
    const total = ids.length;
    let results;
    results = await Promise.all(ids.map((id, idx) => sleep(idx * ACCOUNT_GAP).then(() => runAccount(store.accounts[id], idx, total))));
    const texts = results.map(r => r.text);
    const lines = texts.slice();
    lines.push(`⏰ 本次 ${nowText()}`);
    const nx = nextCronTime(CRON_EXPR, new Date());
    if (nx) lines.push(`🕐 下次预计 ${fmtDateTime(nx)}`);
    else lines.push(`🕐 签到计划：${CRON_EXPR}`);
    log(`【${scriptName}】全部账号处理完成\n${lines.join('\n')}`);
    notify(`🎉 全部完成 (${total}个账号)`, lines.join('\n'));
    ctx.storage.set('pingme_last_fire', String(fireTime.getTime()));
    ctx.storage.set('pingme_fail_track', '');
  } catch (err) {
    // 同一轮计划失败只通知第一次；连续失败 3 次后消费本轮，避免每分钟重试刷屏
    const ftKey = 'pingme_fail_track';
    const ftParts = String(ctx.storage.get(ftKey) || '').split(':');
    const cnt = (ftParts[0] === String(fireTime.getTime())) ? (parseInt(ftParts[1]) || 0) + 1 : 1;
    ctx.storage.set(ftKey, fireTime.getTime() + ':' + cnt);
    if (cnt === 1) notify('❌ 任务异常', err.message);
    if (cnt >= 3) ctx.storage.set('pingme_last_fire', String(fireTime.getTime()));
  }
}
