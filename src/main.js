import Vue from "vue";
import VueCompositionAPI from "@vue/composition-api";

// 必须在所有其他插件之前注册 Composition API
Vue.use(VueCompositionAPI);

import Cookies from "js-cookie";

import Element from "element-ui";
import "./assets/styles/element-variables.scss";

import "@/assets/styles/index.scss"; // global css
import "@/assets/styles/ruoyi.scss"; // ruoyi css
import App from "./App";
import store from "./store";
import router from "./router";
import directive from "./directive"; // directive
import plugins from "./plugins"; // plugins
import { download } from "@/utils/request";

import "./assets/icons"; // icon
import "./permission"; // permission control
import { getDicts } from "@/api/system/dict/data";
import { getConfigKey } from "@/api/system/config";
import {
  parseTime,
  resetForm,
  addDateRange,
  selectDictLabel,
  selectDictLabels,
  handleTree,
} from "@/utils/ruoyi";
// 分页组件
import Pagination from "@/components/Pagination";
// 自定义表格工具组件
import RightToolbar from "@/components/RightToolbar";
// 富文本组件
import Editor from "@/components/Editor";
// 文件上传组件
import FileUpload from "@/components/FileUpload";
// 图片上传组件
import ImageUpload from "@/components/ImageUpload";
// 图片预览组件
import ImagePreview from "@/components/ImagePreview";
// 字典标签组件
import DictTag from "@/components/DictTag";
// 字典数据组件
import DictData from "@/components/DictData";

// 全局方法挂载
Vue.prototype.getDicts = getDicts;
Vue.prototype.getConfigKey = getConfigKey;
Vue.prototype.parseTime = parseTime;
Vue.prototype.resetForm = resetForm;
Vue.prototype.addDateRange = addDateRange;
Vue.prototype.selectDictLabel = selectDictLabel;
Vue.prototype.selectDictLabels = selectDictLabels;
Vue.prototype.download = download;
Vue.prototype.handleTree = handleTree;

// 全局组件挂载
Vue.component("DictTag", DictTag);
Vue.component("Pagination", Pagination);
Vue.component("RightToolbar", RightToolbar);
Vue.component("Editor", Editor);
Vue.component("FileUpload", FileUpload);
Vue.component("ImageUpload", ImageUpload);
Vue.component("ImagePreview", ImagePreview);

Vue.use(directive);
Vue.use(plugins);
DictData.install();

/**
 * If you don't want to use mock-server
 * you want to use MockJs for mock api
 * you can execute: mockXHR()
 *
 * Currently MockJs will be used in the production environment,
 * please remove it before going online! ! !
 */

Vue.use(Element, {
  size: Cookies.get("size") || "medium", // set element-ui default size
});

Vue.config.productionTip = false;

// 在应用启动前，若存在 SSO 预登录 Promise，则等待其完成（由 public/index.html 注入）
(async function bootstrap() {
  try {
    const readSsoLoginMode = () => {
      try {
        if (window && window.__SSO_LOGIN_MODE__) return true;
      } catch (e) {}
      try {
        if (sessionStorage && sessionStorage.getItem("SSO_LOGIN_MODE") === "1")
          return true;
      } catch (e) {}
      try {
        if (localStorage && localStorage.getItem("SSO_BACK_TOKEN")) return true;
      } catch (e) {}
      return false;
    };

    // `ssoUrlHasToken` semantic: whether the entry URL had `token` (persisted for this tab session).
    const hasSsoUrlToken = () => {
      const now = !!(window && window.__SSO_URL_HAS_TOKEN__);
      let persisted = false;
      try {
        persisted = sessionStorage.getItem("SSO_URL_HAS_TOKEN") === "1";
      } catch (e) {}
      return now || persisted;
    };

    try {
      console.log("[SSO-DEBUG] main bootstrap: window.__SSO_URL_HAS_TOKEN__ =",
        window && window.__SSO_URL_HAS_TOKEN__);
      console.log("[SSO-DEBUG] main bootstrap: sessionStorage SSO_LOGIN_MODE =",
        (function () { try { return sessionStorage.getItem("SSO_LOGIN_MODE"); } catch (e) { return "(unavailable)"; } })());
      console.log("[SSO-DEBUG] main bootstrap: localStorage SSO_BACK_TOKEN exists =",
        (function () { try { return !!localStorage.getItem("SSO_BACK_TOKEN"); } catch (e) { return "(unavailable)"; } })());
      console.log("[SSO-DEBUG] main bootstrap: readSsoLoginMode() =",
        readSsoLoginMode());
      console.log("[SSO-DEBUG] main bootstrap: hasSsoUrlToken() => ssoUrlHasToken =",
        hasSsoUrlToken());
    } catch (e) {}

    // Ensure sidebar is visible (do not auto-hide sidebar).
    try {
      store.dispatch('app/toggleSideBarHide', false);
      console.log('[SSO-DEBUG] main bootstrap: force sidebar.hide = false');
    } catch (e) {}

    // Initialize Vuex flag: `true` means entry URL had token (so login/avatar bar should be hidden).
    try {
      store.dispatch("app/setSsoUrlHasToken", hasSsoUrlToken());
      console.log(
        "[SSO-DEBUG] main bootstrap: store.state.app.ssoUrlHasToken =",
        store && store.state && store.state.app && store.state.app.ssoUrlHasToken
      );
    } catch (e) {}
    if (
      window &&
      window.__SSO_AWAIT__ &&
      typeof window.__SSO_AWAIT__.then === "function"
    ) {
      console.log("[SSO] main bootstrap: wait for pre-login");
      await window.__SSO_AWAIT__;
      console.log("[SSO] main bootstrap: pre-login done");
      // In case SSO login mode was established during the pre-login flow (without hard redirect).
      try {
        store.dispatch("app/setSsoUrlHasToken", hasSsoUrlToken());
        console.log(
          "[SSO-DEBUG] main bootstrap: after await, store.state.app.ssoUrlHasToken =",
          store && store.state && store.state.app && store.state.app.ssoUrlHasToken
        );
      } catch (e) {}
    }
  } catch (e) {
    console.warn("[SSO] main bootstrap: pre-login wait failed", e);
  } finally {
    new Vue({
      el: "#app",
      router,
      store,
      render: (h) => h(App),
    });
  }
})();
