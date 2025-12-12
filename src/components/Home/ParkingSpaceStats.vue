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
  name: 'ParkingSpaceStats',
  props: {
    stats: {
      type: Object,
      default: () => ({
        inFieldCarCount: 0,
        occupiedSpaceCount: 0,
        tightIndex: 0,
        occupyRate: 0,
      }),
    },
  },
  data() {
    const getImageUrl = name => {
      try {
        return require(`@/assets/icon_slices/${name}`);
      } catch (error) {
        console.warn(`图片 ${name} 加载失败:`, error);
        return null;
      }
    };

    return {
      cardMeta: [
        {
          icon: getImageUrl('living.png'),
          fallbackIcon: null,
          iconClass: '',
          key: 'inFieldCarCount',
          label: '在场车辆数',
          format: 'number',
        },
        {
          icon: getImageUrl('parking.png'),
          fallbackIcon: null,
          iconClass: '',
          key: 'occupiedSpaceCount',
          label: '泊车位占用数',
          format: 'number',
        },
        {
          icon: getImageUrl('nervous.png'),
          fallbackIcon: null,
          iconClass: 'trend-up',
          key: 'tightIndex',
          label: '车位紧张指数',
          format: 'percent',
        },
        {
          icon: getImageUrl('Occupancy.png'),
          fallbackIcon: null,
          iconClass: '',
          key: 'occupyRate',
          label: '车位占用率',
          format: 'percent',
        },
      ],
    };
  },
  computed: {
    statsData() {
      const source = this.stats || {};
      return this.cardMeta.map(item => {
        const raw = source[item.key];
        const value =
          item.format === 'percent'
            ? this.formatPercent(raw)
            : item.format === 'number'
            ? this.formatNumber(raw)
            : raw != null
            ? raw
            : '--';
        return {
          icon: item.icon,
          fallbackIcon: item.fallbackIcon,
          iconClass: item.iconClass,
          label: item.label,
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
    formatNumber(value) {
      if (value == null || value === '') return '--';
      const number = Number(value);
      if (Number.isNaN(number)) return String(value);
      return number.toLocaleString('zh-CN');
    },
    formatPercent(value) {
      if (value == null || value === '') return '--';
      const number = Number(value);
      if (Number.isNaN(number)) return String(value);
      // 如果已经是百分比（大于 1 被认为是百分率，0-1 认为是比例）
      if (number > 1) {
        return `${number.toFixed(1)}%`;
      }
      return `${(number * 100).toFixed(1)}%`;
    },
  },
};
</script>

<style scoped>
.parking-space-stats {
  background: white;
  border-radius: 12px;
  padding: 18px 20px;
  box-shadow: 0 8px 18px rgba(15, 34, 58, 0.06);
  min-height: 240px;
  display: flex;
  flex-direction: column;
}

.stats-title {
  font-size: 18px;
  font-weight: bold;
  color: #1f2937;
  margin-bottom: 18px;
  flex-shrink: 0;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  flex: 1;
}

.stat-card {
  display: flex;
  align-items: center;
  padding: 12px 14px;
  background: #f9fbff;
  border-radius: 10px;
  border: 1px solid #e5ecfb;
  transition: all 0.3s ease;
}
img {
  width: 36px;
  object-fit: contain;
  margin-right: 18px;
}
.stat-card:hover {
  background: #f1f6ff;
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
  font-weight: 500;
  font-size: 22px;
  color: #111827;
  margin-bottom: 8px;
}

.stat-label {
  font-weight: 400;
  font-size: 12px;
  color: #6b7280;
}
@media (max-width: 1440px) {
  .parking-space-stats {
    height: 220px;
  }

  .stat-card {
    height: 70px;
  }
}
</style>
