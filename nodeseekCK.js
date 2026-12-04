// 作者：清欢 | NodeSeek Cookie 抓取 - Egern ctx API 版
// 开关：模块设置里的「开启 Cookie 抓取」(env CAPTURE_COOKIE)，为 "true" 时才抓取
// 去重：只认 session 值。完整 Cookie 串里的 cf 等附加值会随请求不断变化，不能按整串比对，
// 否则每次变化都会误报一次「已保存」。同一 session 时静默刷新存储，不通知。
const storeKey = 'nodeseek_cookie_v1';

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
function getSession(cookie) {
  const m = /(?:^|;\s*)session=([^;]+)/.exec(cookie || '');
  return m ? m[1] : '';
}

export default async function (ctx) {
  if (!ctx.request) return;
  if (ctx.env.CAPTURE_COOKIE !== 'true') return;
  const headers = headersToObj(ctx.request.headers);
  const cookie = headers['cookie'] || '';
  const session = getSession(cookie);
  if (!session) return; // 未登录的请求没有 session，不保存
  const prev = ctx.storage.getJSON(storeKey);
  if (prev && prev.session === session) {
    // 同一登录态：静默刷新完整 Cookie（跟随 cf 等附加值变化），不通知、不改 updatedAt
    if (prev.cookie !== cookie) {
      ctx.storage.setJSON(storeKey, { ...prev, cookie, ua: headers['user-agent'] || prev.ua || '' });
    }
    return;
  }
  ctx.storage.setJSON(storeKey, {
    cookie,
    ua: headers['user-agent'] || '',
    session,
    updatedAt: Date.now(),
  });
  ctx.notify({
    title: '🍗 NodeSeek Cookie 已保存',
    subtitle: 'NodeSeek 签到',
    body: '登录态已更新，之后会按设定时间自动签到，可以把抓取开关关掉了',
  });
}
