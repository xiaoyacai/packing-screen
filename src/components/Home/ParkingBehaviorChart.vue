<template>
  <div class="parking-behavior-chart">
    <div class="chart-title">停车场行为分析</div>
    <div class="chart-content">
      <div class="chart-left">
        <div ref="chartRef" class="chart-container"></div>
      </div>
      <div class="chart-right">
        <div v-for="item in legendStats" :key="item.label" class="legend-item">
          <div class="legend-left">
            <span class="legend-label">{{ item.label }}</span>
            <div class="legend-color" :class="item.className"></div>
          </div>
          <!-- <span class="legend-value">{{ item.percent }}</span> -->
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import * as echarts from 'echarts';

export default {
  name: 'ParkingBehaviorChart',
  props: {
    stats: {
      type: Object,
      default: () => ({
        '0-1h': 0,
        '1-2h': 0,
        '2-3h': 0,
        '3-6h': 0,
        '6-12h': 0,
        '12h+': 0,
      }),
    },
  },
  data() {
    return {
      chart: null,
      bucketConfig: [
        { key: '0-1h', label: '1小时以内', className: 'within-1h', color: '#3b82f6' },
        { key: '1-2h', label: '1-2小时', className: 'one-to-two', color: '#06b6d4' },
        { key: '2-3h', label: '2-3小时', className: 'two-to-three', color: '#0ea5e9' },
        { key: '3-6h', label: '3-6小时', className: 'three-to-six', color: '#10b981' },
        { key: '6-12h', label: '6-12小时', className: 'six-to-twelve', color: '#f59e0b' },
        { key: '12h+', label: '12小时以上', className: 'over-twelve', color: '#ef4444' },
      ],
      chartOption: {
        tooltip: {
          trigger: 'item',
          formatter(params) {
            return (
              '<div style="font-size: 16px; font-weight: bold; margin-bottom: 5px;">' +
              params.seriesName +
              '</div>' +
              '<div style="font-size: 14px;">' +
              params.name +
              ': ' +
              params.value +
              ' (' +
              params.percent +
              '%)' +
              '</div>'
            );
          },
          position(point) {
            return [point[0] + 20, point[1]];
          },
          confine: false,
        },
        series: [
          {
            name: '停车时长分布',
            type: 'pie',
            radius: ['0%', '72%'],
            center: ['50%', '52%'],
            avoidLabelOverlap: false,
            itemStyle: {
              borderRadius: 8,
              borderColor: '#fff',
              borderWidth: 2,
            },
            label: {
              show: true,
              position: 'outside',
              formatter(params) {
                const name = params.name;
                const percent = params.percent + '%';
                return name + '\n' + percent;
              },
              fontSize: 12, // 略微放大饼图标签文字，兼顾笔记本可读性
              lineHeight: 16,
              align: 'left',
            },
            emphasis: {
              label: {
                show: true,
                fontSize: '14',
                fontWeight: 'bold',
              },
            },
            labelLine: {
              show: true,
              // 缩短标签引导线长度，适配较小图表尺寸
              length: 10,
              length2: 6,
              lineStyle: {
                width: 1,
              },
            },
            data: [],
          },
        ],
      },
    };
  },
  computed: {
    legendStats() {
      const total = this.bucketConfig.reduce((sum, item) => {
        const value = Number(this.stats[item.key]) || 0;
        return sum + value;
      }, 0);
      return this.bucketConfig.map(item => {
        const value = Number(this.stats[item.key]) || 0;
        const percent = total > 0 ? `${Math.round((value / total) * 100)}%` : '0%';
        return {
          label: item.label,
          value,
          percent,
          className: item.className,
          color: item.color,
        };
      });
    },
  },
  watch: {
    legendStats: {
      handler(newStats) {
        this.updateChart(newStats);
      },
      deep: true,
      immediate: true,
    },
  },
  mounted() {
    this.$nextTick(() => {
      this.initChart();
      this.updateChart(this.legendStats);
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
      if (this.chart) return;
      this.chart = echarts.init(this.$refs.chartRef);
      this.chart.setOption(this.chartOption, { notMerge: true });
    },
    updateChart(stats) {
      if (!this.$refs.chartRef) return;
      if (!this.chart) {
        this.initChart();
      }
      if (!this.chart) return;
      // 根据屏幕宽度动态缩小饼状图的半径（笔记本等中等屏幕下面积更小）
      let outerRadius = '72%';
      // 同时根据屏幕宽度调整饼图标签字体大小
      let labelFontSize = 12;
      if (typeof window !== 'undefined' && window.innerWidth <= 1440) {
        outerRadius = '64%';
        labelFontSize = 10;
        if (window.innerWidth <= 1024) {
          labelFontSize = 10;
        }
      }
      const seriesData = stats.map(item => ({
        value: item.value,
        name: item.label,
        itemStyle: { color: item.color },
      }));
      this.chart.setOption(
        {
          series: [
            {
              ...this.chartOption.series[0],
              radius: ['0%', outerRadius],
              label: {
                ...this.chartOption.series[0].label,
                fontSize: labelFontSize,
                lineHeight: labelFontSize + 3,
              },
              data: seriesData,
            },
          ],
        },
        { notMerge: false }
      );
    },
  },
};
</script>

<style scoped>
.parking-behavior-chart {
  background: white;
  border-radius: 12px;
  padding: 18px 20px;
  box-shadow: 0 8px 18px rgba(15, 34, 58, 0.06);
  min-height: 240px;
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
  flex: 1;
  width: 100%;
}

.chart-left {
  width: 80%;
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
  overflow: visible; /* 允许外部标签显示 */
}

.chart-container {
  width: 100%; /* 填满父容器 */
  height: 180px;
}

.chart-right {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 10px;
  width: 20%;
}

.legend-item {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 14px;
  width: 100%;
}

.legend-color {
  width: 12px;
  height: 12px;
  border-radius: 2px;
}

.legend-left {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 5px;
}

.legend-color.within-1h {
  background-color: #3b82f6;
}

.legend-color.one-to-two {
  background-color: #06b6d4;
}

.legend-color.two-to-three {
  background-color: #0ea5e9;
}

.legend-color.three-to-six {
  background-color: #10b981;
}

.legend-color.six-to-twelve {
  background-color: #f59e0b;
}

.legend-color.over-twelve {
  background-color: #ef4444;
}

.legend-label {
  color: #374151;
  font-size: 14px;
}

.legend-value {
  color: #6b7280;
  font-weight: 500;
  font-size: 14px;
}

/* 笔记本等中等尺寸屏幕下，进一步缩小饼图尺寸，避免占用过多高度 */
@media (max-width: 1440px) {
  .parking-behavior-chart {
    height: 220px;
  }
  .chart-container {
    width: 100%;
  }
  .chart-content {
    height: 140px;
  }
  /* 笔记本尺寸下，缩小图例文字和颜色标签旁的文字 */
  .legend-label {
    font-size: 11px;
  }
  .legend-item {
    gap: 8px;
  }
  .chart-right {
    gap: 5px;
  }
}
</style>
