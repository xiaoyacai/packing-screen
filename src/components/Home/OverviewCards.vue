<template>
  <div class="overview-cards">
    <div v-for="(card, index) in cards" :key="index" class="card">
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
  name: 'OverviewCards',
  props: {
    stats: {
      type: Object,
      default: () => ({
        parkingLotTotal: 0,
        parkingSpaceTotal: 0,
        senseDeviceTotal: 0,
        workOrderTotal: 0,
        workOrderDoneTotal: 0,
      }),
    },
  },
  data() {
    // 动态获取图片URL - Vue 2 方式
    const getImageUrl = name => {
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
          icon: getImageUrl('park.png'),
          fallbackIcon: null,
          iconClass: 'parking-lot',
          title: '停车场总数',
          field: 'parkingLotTotal',
          suffix: '个',
        },
        {
          icon: getImageUrl('icon.png'),
          fallbackIcon: null,
          iconClass: 'parking-space',
          title: '停车位总数',
          field: 'parkingSpaceTotal',
          suffix: '个',
        },
        {
          icon: getImageUrl('ground.png'),
          fallbackIcon: null,
          iconClass: 'device',
          title: '地磁设备总数',
          field: 'senseDeviceTotal',
          suffix: '个',
        },
        {
          icon: getImageUrl('notice.png'),
          fallbackIcon: null,
          iconClass: 'alarm',
          title: '告警工单总数',
          field: 'workOrderTotal',
          suffix: '个',
        },
        {
          icon: getImageUrl('ticket.png'),
          fallbackIcon: null,
          iconClass: 'processed',
          title: '已处置工单总数',
          field: 'workOrderDoneTotal',
          suffix: '个',
        },
      ],
    };
  },
  computed: {
    cards() {
      const formatNumber = value => {
        const num = Number(value);
        if (Number.isNaN(num)) {
          return value !== undefined && value !== null && value !== '' ? value : '--';
        }
        return num.toLocaleString('zh-CN');
      };
      return this.cardsData.map(card => {
        const rawValue = this.stats && card.field ? this.stats[card.field] : card.value;
        const formatted = formatNumber(rawValue);
        const value = formatted === '--' ? formatted : `${formatted}${card.suffix || ''}`;
        return {
          ...card,
          value,
        };
      });
    },
  },
  methods: {
    handleImageError(event) {
      console.warn('图片加载失败:', event.target.src);
      // 可以在这里添加错误处理逻辑
    },
  },
};
</script>

<style scoped>
.overview-cards {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 16px;
  margin-bottom: 16px;
}

.card {
  background: #ffffff;
  border-radius: 12px;
  padding: 22px 18px;
  display: flex;
  align-items: center;
  box-shadow: 0 10px 24px rgba(15, 34, 58, 0.08);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

img {
  width: 48px;
  object-fit: contain;
  margin-right: 18px;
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
  box-shadow: 0 14px 28px rgba(15, 34, 58, 0.12);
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
  font-size: 16px;
  font-weight: 500;
  color: #4b5563;
  margin-bottom: 6px;
}

.card-value {
  font-size: 28px;
  font-weight: 600;
  color: #111827;
}
</style>
