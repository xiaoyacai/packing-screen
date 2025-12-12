<template>
  <div :class="{'has-logo':showLogo}" :style="{ backgroundColor: '#ffffff' }">
    <!-- <logo v-if="showLogo" :collapse="isCollapse" /> -->
    <el-scrollbar :class="settings.sideTheme" wrap-class="scrollbar-wrapper">
      <el-menu
        :default-active="activeMenu"
        :collapse="isCollapse"
        :background-color="'#ffffff'"
        :text-color="'#000000'"
        :unique-opened="true"
        :active-text-color="'#58a7fc'"
        :collapse-transition="false"
        mode="vertical"
      >
        <sidebar-item
          v-for="(route, index) in sidebarRouters"
          :key="route.path  + index"
          :item="route"
          :base-path="route.path"
        />
      </el-menu>
    </el-scrollbar>
  </div>
</template>

<script>
import { mapGetters, mapState } from 'vuex';
import Logo from './Logo';
import SidebarItem from './SidebarItem';
import variables from '@/assets/styles/variables.scss';

export default {
  components: { SidebarItem, Logo },
  computed: {
    ...mapState(['settings']),
    ...mapGetters(['sidebarRouters', 'sidebar']),
    activeMenu() {
      const route = this.$route;
      const { meta, path } = route;
      // if set path, the sidebar will highlight the path you set
      if (meta.activeMenu) {
        return meta.activeMenu;
      }
      return path;
    },
    showLogo() {
      return this.$store.state.settings.sidebarLogo;
    },
    variables() {
      return variables;
    },
    // 侧边栏是否折叠：PC 端永远不折叠，保证“不能收缩进去”
    // 如果后续想在移动端继续支持收起，可以在这里根据 device 判断
    isCollapse() {
      return false;
    },
  },
};
</script>

<style lang="scss" scoped>
/* 侧边栏整体背景为白色 */
.sidebar-container {
  background-color: #ffffff;
}

/* 菜单背景为白色，去掉右侧边框 */
.sidebar-container ::v-deep .el-menu {
  background-color: #ffffff !important;
  border-right: none;
}

/* 默认状态：文字黑色，背景透明 */
.sidebar-container ::v-deep .el-menu-item,
.sidebar-container ::v-deep .el-submenu__title {
  color: #000000 !important;
  background-color: transparent !important;
}

/* 悬浮与选中状态：只改变文字颜色为 #58a7fc，背景保持透明 */
.sidebar-container ::v-deep .el-menu-item:hover,
.sidebar-container ::v-deep .el-submenu__title:hover,
.sidebar-container ::v-deep .el-menu-item.is-active,
.sidebar-container ::v-deep .el-submenu.is-active > .el-submenu__title {
  color: #58a7fc !important;
  background-color: transparent !important;
}
</style>
