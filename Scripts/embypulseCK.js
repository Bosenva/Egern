// 作者：清欢 | EmbyPulse（淘淘 / 影音汇）Cookie 抓取 - Egern ctx API 版
// 开关：模块设置里的「开启 Cookie 抓取」(env CAPTURE_COOKIE)，为 "true" 时才抓取
// 两个站是同一套 EmbyPulse 系统，本脚本按域名分别保存各自的登录态。
// 去重：只认登录态 Cookie 的身份值（session 等），同一身份时静默刷新完整 Cookie，不重复通知。
const storeKey = 'embypulse_accounts_v1';
const SITES = [
  { id: 'taotu', name: '乐蛙', emoji: '🐸', host: 'ue2.taotu.ink' },
  { id: 'yh', name: '乐观', emoji: '😊', host: 'embyyh.dijia.de' },
];

function headersToObj(headers) {
  const obj = {};
  if (!headers) return obj;
  if (typeof headers.forEach === 'function') {
    headers.forEach((value, key) => { obj[String(key).toLowerCase()] = value; });
  } else {
    for (const k of Object.keys(headers)) obj[k.toLowerCase()] = headers[k];
  }
  return obj;
}
function loadStore(ctx) {
  try {
    const s = ctx.storage.getJSON(storeKey);
    if (s && typeof s === 'object' && s.sites && typeof s.sites === 'object') return s;
  } catch (e) {}
  return { sites: {} };
}
function getIdentity(cookie) {
  const m = /(?:^|;\s*)(session|session_id|connect\.sid|PHPSESSID|token|auth|jwt)=([^;]+)/.exec(cookie || '');
  return m ? m[1] + '=' + m[2] : '';
}

export default async function (ctx) {
  if (!ctx.request) return;
  if (ctx.env.CAPTURE_COOKIE !== 'true') return;
  const url = String(ctx.request.url || '');
  const site = SITES.find(s => url.indexOf('://' + s.host) >= 0);
  if (!site) return;
  const headers = headersToObj(ctx.request.headers);
  const cookie = headers['cookie'] || '';
  const identity = getIdentity(cookie);
  if (!identity) return; // 没有登录态的请求不保存
  const store = loadStore(ctx);
  const prev = store.sites[site.id];
  if (prev && prev.identity === identity) {
    if (prev.cookie !== cookie) {
      prev.cookie = cookie;
      prev.ua = headers['user-agent'] || prev.ua || '';
      ctx.storage.setJSON(storeKey, store);
    }
    return;
  }
  store.sites[site.id] = {
    cookie,
    ua: headers['user-agent'] || '',
    identity,
    updatedAt: Date.now(),
  };
  ctx.storage.setJSON(storeKey, store);
  ctx.notify({
    title: site.emoji + ' ' + site.name + ' Cookie 已保存',
    subtitle: 'EmbyPulse 签到',
    body: '「' + site.name + '」（' + site.host + '）登录态已保存，之后会按它自己的签到时间自动签到。另一个站也用的话，同样打开一次即可',
  });
}
