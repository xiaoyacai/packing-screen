import router from "./router";
import store from "./store";
import { Message } from "element-ui";
import NProgress from "nprogress";
import "nprogress/nprogress.css";
import { getToken } from "@/utils/auth";
import { isPathMatch } from "@/utils/validate";
import { isRelogin } from "@/utils/request";
// 已将 URL/SSO 预登录前置到 public/index.html，不再在此处理

NProgress.configure({ showSpinner: false });

// 标记路由守卫文件已加载（生产/子系统中用于排查是否正确引入）
try {
  // 使用时间戳避免被缓存判断为重复日志
  console.log("[AuthGuard] permission.js loaded", new Date().toISOString());
} catch (e) {}

const whiteList = ["/login", "/register"];

const isWhiteList = (path) => {
  return whiteList.some((pattern) => isPathMatch(pattern, path));
};

router.beforeEach((to, from, next) => {
  NProgress.start();
  const hasToken = !!getToken();
  if (hasToken) {
    to.meta.title && store.dispatch("settings/setTitle", to.meta.title);
    if (to.path === "/login") {
      next({ path: "/" });
      NProgress.done();
    } else if (isWhiteList(to.path)) {
      next();
    } else {
      const hasRoles =
        ((store && store.getters && store.getters.roles) || []).length > 0;
      if (hasRoles) {
        next();
      } else {
        isRelogin.show = true;
        store
          .dispatch("GetInfo")
          .then(() => {
            isRelogin.show = false;
            store.dispatch("GenerateRoutes").then((accessRoutes) => {
              router.addRoutes(accessRoutes);
              next({ ...to, replace: true });
            });
          })
          .catch((err) => {
            store.dispatch("LogOut").then(() => {
              Message.error(err);
              next({ path: "/" });
            });
          });
      }
    }
  } else {
    if (isWhiteList(to.path)) {
      next();
    } else {
      next(`/login?redirect=${encodeURIComponent(to.fullPath)}`);
      NProgress.done();
    }
  }
});

router.afterEach(() => {
  try {
    console.log("[AuthGuard] afterEach complete");
  } catch (e) {}
  NProgress.done();
});
