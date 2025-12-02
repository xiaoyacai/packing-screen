import Cookies from 'js-cookie'

const TokenKey = 'Admin-Token'

// 统一从 Cookie 和 localStorage 中读取 token，兼容嵌入父系统时第三方 Cookie 受限的情况
export function getToken() {
  // 1. 优先从 Cookie 取（顶层访问或未被浏览器限制时）
  const cookieToken = Cookies.get(TokenKey)
  if (cookieToken) return cookieToken

  // 2. 其次从 localStorage 取（SSO 预登录已写入）
  try {
    const lsToken = localStorage.getItem(TokenKey) || localStorage.getItem('SSO_BACK_TOKEN')
    if (lsToken) return lsToken
  } catch (e) {
    // localStorage 不可用时静默忽略
  }

  return undefined
}

// 同时写入 Cookie 和 localStorage，尽量兼容不同运行环境
export function setToken(token) {
  try {
    Cookies.set(TokenKey, token)
  } catch (e) { /* ignore */ }
  try {
    localStorage.setItem(TokenKey, token)
  } catch (e) { /* ignore */ }
}

export function removeToken() {
  try {
    Cookies.remove(TokenKey)
  } catch (e) { /* ignore */ }
  try {
    localStorage.removeItem(TokenKey)
    localStorage.removeItem('SSO_BACK_TOKEN')
  } catch (e) { /* ignore */ }
}
