<template>
  <div class="parking-space-stats">
    <div class="stats-title">停车位使用情况</div>
    <div class="stats-grid">
      <div v-for="(stat, index) in statsData" :key="index" class="stat-card">
        <img v-if="stat.icon" :src="stat.icon" :alt="stat.label" @error="handleImageError" />

        <div class="stat-content">
          <div class="stat-value">{{ stat.value }}</div>
          <div class="stat-label">{{ stat.label }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: "ParkingSpaceStats",
  data() {
    // 导入图片资源 - Vue 2 方式
    const getImageUrl = (name) => {
      try {
        // Vue 2 中使用 require
        return require(`@/assets/icon_slices/${name}`);
      } catch (error) {
        console.warn(`图片 ${name} 加载失败:`, error);
        return null;
      }
    };

    return {
      statsData: [
        {
          icon: getImageUrl("living.png"),
          fallbackIcon: null,
          iconClass: "",
          value: "1,014",
          label: "在场车辆数",
        },
        {
          icon: getImageUrl("parking.png"),
          fallbackIcon: null,
          iconClass: "",
          value: "491",
          label: "泊车位占用数",
        },
        {
          icon: getImageUrl("nervous.png"),
          fallbackIcon: null,
          iconClass: "trend-up",
          value: "206.5%",
          label: "车位紧张指数",
        },
        {
          icon: getImageUrl("Occupancy.png"),
          fallbackIcon: null,
          iconClass: "",
          value: "100%",
          label: "车位占用率",
        },
      ],
    };
  },
  methods: {
    handleImageError(event) {
      console.warn("图片加载失败:", event.target.src);
      // 可以在这里添加错误处理逻辑
    },
  },
};
</script>

<style scoped>
.parking-space-stats {
  background: white;
  border-radius: 8px;
  padding: 18px 15px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  height: 100%;
  display: flex;
  flex-direction: column;
  height: 260px;
}

.stats-title {
  font-size: 18px;
  font-weight: bold;
  color: #1f2937;
  margin-bottom: 20px;
  flex-shrink: 0;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
  flex: 1;
}

.stat-card {
  display: flex;
  align-items: center;
  padding: 15px;
  background: #f8fafc;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  transition: all 0.3s ease;
}
img {
  width: 50px;
  object-fit: contain;
  margin-right: 20px;
}
.stat-card:hover {
  background: #f1f5f9;
  border-color: #3b82f6;
  transform: translateY(-2px);
}

.stat-image {
  width: 24px;
  height: 24px;
  object-fit: contain;
}

.fallback-icon {
  font-size: 20px;
  color: white;
}

.stat-content {
  flex: 1;
}

.stat-value {
  font-weight: 400;
  font-size: 24px;
  color: #333333;
  margin-bottom: 9px;
}

.stat-label {
  font-weight: 400;
  font-size: 14px;
  color: #666666;
}
</style>
