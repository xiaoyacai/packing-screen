<template>
  <div class="header">
    <div class="header-left">
      <h1 class="system-title">东明路街道智慧停车系统2.0</h1>
    </div>
    <div class="header-right">
      <span class="backend-text">某某某某某某后台</span>
      <el-icon class="header-icon">
        <Search />
      </el-icon>
      <el-icon class="header-icon">
        <Bell />
      </el-icon>
      <el-icon class="header-icon">
        <Message />
      </el-icon>
      <div class="user-info">
        <el-avatar
          :size="32"
          src="https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png"
        />
        <span class="user-name">管理员</span>
      </div>
      <el-icon class="header-icon">
        <Setting />
      </el-icon>
    </div>
  </div>
</template>

<script>
export default {
  name: "Header",
};
</script>

<style scoped>
.header {
  height: 60px;
  background: white;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 30px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  position: fixed;
  top: 0;
  left: 200px;
  right: 0;
  z-index: 999;
}

.header-left .system-title {
  font-size: 20px;
  font-weight: 600;
  color: #1f2937;
  margin: 0;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 20px;
}

.backend-text {
  color: #6b7280;
  font-size: 14px;
}

.header-icon {
  font-size: 18px;
  color: #6b7280;
  cursor: pointer;
  transition: color 0.3s ease;
}

.header-icon:hover {
  color: #3b82f6;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

.user-name {
  color: #374151;
  font-size: 14px;
  font-weight: 500;
}
</style>
