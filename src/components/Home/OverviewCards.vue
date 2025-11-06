<template>
  <div class="overview-cards">
    <div v-for="(card, index) in cardsData" :key="index" class="card">
      <img v-if="card.icon" :src="card.icon" :alt="card.title" @error="handleImageError" />

      <div class="card-content">
        <div class="card-title">{{ card.title }}</div>
        <div class="card-value">{{ card.value }}</div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: "OverviewCards",
  data() {
    // 动态获取图片URL - Vue 2 方式
    const getImageUrl = (name) => {
      try {
        // Vue 2 中使用 require
        return require(`../../assets/icon_slices/${name}`);
      } catch (error) {
        console.warn(`图片 ${name} 加载失败:`, error);
        return null;
      }
    };

    return {
      cardsData: [
        {
          icon: getImageUrl("park.png"),
          fallbackIcon: null,
          iconClass: "parking-lot",
          title: "停车场总数",
          value: "91个",
        },
        {
          icon: getImageUrl("icon.png"),
          fallbackIcon: null,
          iconClass: "parking-space",
          title: "停车位总数",
          value: "1,642个",
        },
        {
          icon: getImageUrl("ground.png"),
          fallbackIcon: null,
          iconClass: "device",
          title: "地磁设备总数",
          value: "1,642个",
        },
        {
          icon: getImageUrl("notice.png"),
          fallbackIcon: null,
          iconClass: "alarm",
          title: "告警工单总数",
          value: "1,642个",
        },
        {
          icon: getImageUrl("ticket.png"),
          fallbackIcon: null,
          iconClass: "processed",
          title: "已处置工单总数",
          value: "1,642个",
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
.overview-cards {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 11px;
  margin-bottom: 10px;
}

.card {
  background: white;
  border-radius: 8px;
  padding: 20px;
  display: flex;
  align-items: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

img {
  width: 55px;

  object-fit: contain;
  margin-right: 15px;
}
.card-image {
  width: 30px;
  height: 30px;
  object-fit: contain;
}

.fallback-icon {
  font-size: 24px;
  color: white;
}

.card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
}

.card-icon {
  width: 50px;
  height: 50px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 15px;
}

.card-icon .el-icon {
  font-size: 24px;
  color: white;
}

.card-icon.parking-lot {
  background: linear-gradient(135deg, #3b82f6, #1d4ed8);
}

.card-icon.parking-space {
  background: linear-gradient(135deg, #10b981, #059669);
}

.card-icon.device {
  background: linear-gradient(135deg, #8b5cf6, #7c3aed);
}

.card-icon.alarm {
  background: linear-gradient(135deg, #f59e0b, #d97706);
}

.card-icon.processed {
  background: linear-gradient(135deg, #06b6d4, #0891b2);
}

.card-content {
  flex: 1;
}

.card-title {
  font-size: 18px;
  font-weight: 400;
  color: #333333;
  margin-bottom: 5px;
}

.card-value {
  font-size: 24px;
  font-weight: 400;
  color: #333333;
}
</style>
