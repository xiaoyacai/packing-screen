<template>
  <div :class="classObj" class="app-wrapper" :style="{ '--current-color': theme }">
    <div v-if="device === 'mobile' && sidebar.opened" class="drawer-bg" @click="handleClickOutside" />
    <sidebar v-if="!sidebar.hide" class="sidebar-container" />
    <div :class="{ hasTagsView: needTagsView, sidebarHide: sidebar.hide }" class="main-container">
      <div ref="fixedHeader" :class="{ 'fixed-header': fixedHeader }">
        <navbar :show-login-bar="!ssoUrlHasToken" @setLayout="setLayout" />
        <!-- <tags-view v-if="needTagsView" /> -->
      </div>
      <app-main />
      <settings ref="settingRef" />
    </div>
  </div>
</template>

<script>
import { AppMain, Navbar, Settings, Sidebar, TagsView } from './components';
import ResizeMixin from './mixin/ResizeHandler';
import { mapState } from 'vuex';
import variables from '@/assets/styles/variables.scss';

export default {
  name: 'Layout',
  components: {
    AppMain,
    Navbar,
    Settings,
    Sidebar,
    TagsView,
  },
  mixins: [ResizeMixin],
  data() {
    return {
      __ssoDebugLastHeaderDomVisible: null,
    };
  },
  computed: {
    ...mapState({
      theme: state => state.settings.theme,
      sideTheme: state => state.settings.sideTheme,
      sidebar: state => state.app.sidebar,
      device: state => state.app.device,
      needTagsView: state => state.settings.tagsView,
      fixedHeader: state => state.settings.fixedHeader,
      ssoUrlHasToken: state => state.app.ssoUrlHasToken,
    }),
    classObj() {
      // PC 端：侧边栏始终处于展开状态，禁止收缩
      // 移动端：仍然按照原有 sidebar.opened 控制开关
      const opened = this.device === 'mobile' ? this.sidebar.opened : true;
      return {
        hideSidebar: !opened,
        openSidebar: opened,
        withoutAnimation: this.sidebar.withoutAnimation,
        mobile: this.device === 'mobile',
      };
    },
    variables() {
      return variables;
    },
  },
  watch: {
    ssoUrlHasToken: {
      immediate: true,
      handler(val) {
        try {
          const route =
            this.$route && (this.$route.fullPath || this.$route.path || '');
          console.log(
            '[SSO-DEBUG] layout: ssoUrlHasToken =',
            val,
            '=> showLoginBar =',
            !val,
            ', route =',
            route
          );
          this.$nextTick(() => {
            const domVisible = !!this.$refs.fixedHeader;
            console.log(
              '[SSO-DEBUG] layout: fixedHeader DOM exists =',
              domVisible
            );
            this.__ssoDebugLastHeaderDomVisible = domVisible;
          });
        } catch (e) { }
      },
    },
  },
  updated() {
    try {
      const domVisible = !!this.$refs.fixedHeader;
      if (domVisible !== this.__ssoDebugLastHeaderDomVisible) {
        console.log(
          '[SSO-DEBUG] layout(updated): fixedHeader DOM changed =>',
          domVisible
        );
        this.__ssoDebugLastHeaderDomVisible = domVisible;
      }
    } catch (e) { }
  },
  methods: {
    handleClickOutside() {
      this.$store.dispatch('app/closeSideBar', { withoutAnimation: false });
    },
    setLayout() {
      this.$refs.settingRef.openSetting();
    },
  },
};
</script>

<style lang="scss" scoped>
@import '~@/assets/styles/mixin.scss';
@import '~@/assets/styles/variables.scss';

.app-wrapper {
  @include clearfix;
  position: relative;
  height: 100%;
  width: 100%;

  &.mobile.openSidebar {
    position: fixed;
    top: 0;
  }
}

.main-container:has(.fixed-header) {
  height: 100vh;
  overflow: hidden;
}

.drawer-bg {
  background: #000;
  opacity: 0.3;
  width: 100%;
  top: 0;
  height: 100%;
  position: absolute;
  z-index: 999;
}

.fixed-header {
  position: fixed;
  top: 0;
  right: 0;
  z-index: 9;
  width: calc(100% - #{$base-sidebar-width});
  transition: width 0.28s;
}

.hideSidebar .fixed-header {
  width: calc(100% - 54px);
}

.sidebarHide .fixed-header {
  width: 100%;
}

.mobile .fixed-header {
  width: 100%;
}
</style>
