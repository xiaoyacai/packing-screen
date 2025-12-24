import Cookies from 'js-cookie'

const state = {
  sidebar: {
    opened: Cookies.get('sidebarStatus') ? !!+Cookies.get('sidebarStatus') : true,
    withoutAnimation: false,
    hide: false
  },
  device: 'desktop',
  size: Cookies.get('size') || 'medium',
  // Whether the top header should be shown (SSO token present => hide).
  ssoUrlHasToken: true
}

const mutations = {
  TOGGLE_SIDEBAR: state => {
    if (state.sidebar.hide) {
      return false
    }
    state.sidebar.opened = !state.sidebar.opened
    state.sidebar.withoutAnimation = false
    if (state.sidebar.opened) {
      Cookies.set('sidebarStatus', 1)
    } else {
      Cookies.set('sidebarStatus', 0)
    }
  },
  CLOSE_SIDEBAR: (state, withoutAnimation) => {
    Cookies.set('sidebarStatus', 0)
    state.sidebar.opened = false
    state.sidebar.withoutAnimation = withoutAnimation
  },
  TOGGLE_DEVICE: (state, device) => {
    state.device = device
  },
  SET_SIZE: (state, size) => {
    state.size = size
    Cookies.set('size', size)
  },
  SET_SIDEBAR_HIDE: (state, status) => {
    state.sidebar.hide = status
  },
  SET_SSO_URL_HAS_TOKEN: (state, status) => {
    // Debug: track what value is being written and from where.
    try {
      console.log(
        "[SSO-DEBUG] vuex(app): SET_SSO_URL_HAS_TOKEN",
        "(showLoginBar)",
        "prev =",
        state.ssoUrlHasToken,
        "next =",
        !!status
      )
    } catch (e) {}
    state.ssoUrlHasToken = !!status
  }
}

const actions = {
  toggleSideBar({ commit }) {
    commit('TOGGLE_SIDEBAR')
  },
  closeSideBar({ commit }, { withoutAnimation }) {
    commit('CLOSE_SIDEBAR', withoutAnimation)
  },
  toggleDevice({ commit }, device) {
    commit('TOGGLE_DEVICE', device)
  },
  setSize({ commit }, size) {
    commit('SET_SIZE', size)
  },
  toggleSideBarHide({ commit }, status) {
    commit('SET_SIDEBAR_HIDE', status)
  },
  setSsoUrlHasToken({ commit }, status) {
    try {
      console.log("[SSO-DEBUG] vuex(app): action setSsoUrlHasToken =", status)
    } catch (e) {}
    commit('SET_SSO_URL_HAS_TOKEN', status)
  }
}

export default {
  namespaced: true,
  state,
  mutations,
  actions
}
