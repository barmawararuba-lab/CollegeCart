const LOGIN_TABS = {
  admin: 'admin-login',
  vendor: 'vendor-login',
  student: 'login',
}

let handledToken = null

export function resetSessionExpiry() {
  handledToken = null
}

export function expireSessionForResponse(status, token, currentToken, role, dispatch) {
  if (status !== 401 || !token || token !== currentToken || handledToken === token) {
    return false
  }
  handledToken = token
  dispatch({ token, role, loginTab: LOGIN_TABS[role] || 'login' })
  return true
}
