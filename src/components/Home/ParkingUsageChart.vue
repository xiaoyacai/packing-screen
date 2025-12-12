<template>
  <div class="parking-usage-chart">
    <div class="chart-container">
      <div class="chart-title">停车场使用情况</div>
      <div class="chart-content">
        <div class="chart-left">
          <div ref="chartRef" class="chart-wrapper"></div>
        </div>
        <div class="chart-right">
          <div class="legend-item">
            <span class="legend-label">全部报修</span>
            <span class="legend-value">{{ totalCount }}</span>
          </div>
          <div v-for="item in legendStats" :key="item.label" class="legend-item">
            <div class="legend-color" :class="item.className"></div>
            <span class="legend-label">{{ item.label }}</span>
            <span class="legend-value">{{ item.value }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import * as echarts from 'echarts';

export default {
  name: 'ParkingUsageChart',
  props: {
    stats: {
      type: Object,
      default: () => ({
        total: 0,
        pending: 0,
        inProgress: 0,
        done: 0,
      }),
    },
  },
  data() {
    return {
      chart: null,
      chartOption: {
        tooltip: {
          trigger: 'item',
          formatter: '{a} <br/>{b}: {c} ({d}%)',
          position: function (point) {
            // 让 tooltip 始终显示在鼠标右侧，避免被左侧 sidebar 遮挡
            return [point[0] + 20, point[1]];
          },
        },
        series: [
          {
            name: '报修状态',
            type: 'pie',
            radius: ['55%', '80%'],
            center: ['50%', '52%'],
            avoidLabelOverlap: false,
            itemStyle: {
              borderRadius: 10,
              borderColor: '#fff',
              borderWidth: 2,
            },
            label: {
              show: false,
              position: 'center',
            },
            emphasis: {
              label: {
                show: true,
                fontSize: '18',
                fontWeight: 'bold',
              },
            },
            labelLine: {
              show: false,
            },
            data: [],
          },
        ],
        graphic: [
          {
            type: 'text',
            left: 'center',
            top: '48%',
            style: {
              text: '处理中\n0单',
              textAlign: 'center',
              fill: '#1f2937',
              fontSize: 16,
              fontWeight: 600,
              lineHeight: 20,
            },
          },
        ],
      },
    };
  },
  computed: {
    normalizedStats() {
      const raw = this.stats || {};
      const toNumber = value => {
        if (value === null || value === undefined || value === '') {
          return null;
        }
        const num = Number(value);
        return Number.isFinite(num) ? num : null;
      };
      const pendingRaw = toNumber(raw.pending);
      const doneRaw = toNumber(raw.done ?? raw.completed);
      const inProgressRaw = toNumber(
        raw.inProgress ??
          raw.dealing ??
          raw.dealIng ??
          raw.processing ??
          raw.processingCount ??
          raw.processingNum ??
          raw.doing
      );
      const totalRaw = toNumber(raw.total);
      const pending = pendingRaw != null ? pendingRaw : 0;
      const done = doneRaw != null ? doneRaw : 0;
      let inProgress = inProgressRaw != null ? inProgressRaw : null;
      let total =
        totalRaw != null ? totalRaw : pending + (inProgress != null ? inProgress : 0) + done;
      if (inProgress == null) {
        inProgress = total != null ? total - pending - done : 0;
      }
      if (!Number.isFinite(inProgress) || inProgress < 0) {
        inProgress = 0;
      }
      if (!Number.isFinite(total) || total < 0) {
        total = pending + inProgress + done;
      }
      return {
        total,
        pending,
        inProgress,
        done,
      };
    },
    totalCount() {
      return this.normalizedStats.total;
    },
    legendStats() {
      const { pending, inProgress, done } = this.normalizedStats;
      return [
        { label: '待派单', value: pending, className: 'pending' },
        { label: '处理中', value: inProgress, className: 'in-progress' },
        { label: '已完成', value: done, className: 'completed' },
      ];
    },
  },
  watch: {
    stats: {
      deep: true,
      immediate: true,
      handler() {
        this.$nextTick(() => {
          this.updateChart();
        });
      },
    },
  },
  mounted() {
    this.$nextTick(() => {
      this.initChart();
      this.updateChart();
    });
  },
  beforeDestroy() {
    if (this.chart) {
      this.chart.dispose();
      this.chart = null;
    }
  },
  methods: {
    initChart() {
      if (!this.$refs.chartRef) return;
      if (this.chart) {
        this.chart.dispose();
      }
      this.chart = echarts.init(this.$refs.chartRef);
    },
    updateChart() {
      if (!this.$refs.chartRef) return;
      if (!this.chart) {
        this.initChart();
      }
      if (!this.chart) return;
      const seriesData = this.legendStats.map(item => ({
        value: item.value,
        name: item.label,
        itemStyle: { color: this.getColor(item.className) },
      }));
      const option = {
        tooltip: this.chartOption.tooltip,
        series: [
          {
            ...this.chartOption.series[0],
            data: seriesData,
          },
        ],
        graphic: [
          {
            ...this.chartOption.graphic[0],
            style: {
              ...this.chartOption.graphic[0].style,
              text: `处理中\n${this.normalizedStats.inProgress}单`,
            },
          },
        ],
      };
      this.chart.setOption(option, true);
    },
    getColor(className) {
      const colorMap = {
        pending: '#a2aef2',
        'in-progress': '#fdbf3f',
        completed: '#46d16c',
      };
      return colorMap[className] || '#a2aef2';
    },
  },
};
</script>

<style scoped>
.parking-usage-chart {
  background: white;
  border-radius: 12px;
  padding: 22px 24px;
  box-shadow: 0 10px 24px rgba(15, 34, 58, 0.08);

  display: flex;
  flex-direction: column;
}

.chart-container {
  width: 100%;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.chart-title {
  font-size: 18px;
  font-weight: bold;
  color: #1f2937;
  margin-bottom: 18px;
  flex-shrink: 0;
}

.chart-content {
  display: flex;
  align-items: center;
  justify-content: space-around;
  flex: 1;
}

.chart-left {
  flex-shrink: 0;
}

.chart-wrapper {
  width: 190px;
  height: 190px;
  position: relative;
}

.chart-right {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  gap: 18px;
}

.legend-item {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 10px;
}

.legend-total {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  font-weight: 600;
  color: #1f2937;
  gap: 12px;
}

.legend-color {
  width: 12px;
  height: 12px;
  border-radius: 2px;
}

.legend-color.pending {
  background-color: #a2aef2;
}

.legend-color.in-progress {
  background-color: #fdbf3f;
}

.legend-color.completed {
  background-color: #46d16c;
}

.legend-label {
  color: #6b7280;
  font-size: 14px;
}

.legend-value {
  color: #1f2937;
  font-size: 26px;
  font-weight: 600;
}

.legend-total .legend-value {
}

/* 笔记本等中等尺寸屏幕下，缩小环状图尺寸 */
@media (max-width: 1440px) {
  .chart-wrapper {
    width: 160px;
    height: 160px;
  }
  .chart-right {
    gap: 10px;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    justify-content: center;
  }
  .legend-value {
    font-size: 20px;
  }
  .chart-title {
    margin-bottom: 0;
  }
}
</style>
