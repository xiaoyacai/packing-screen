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
            <div class="legend-total">
              <span class="legend-label">全部报修</span>
              <span class="legend-value">58</span>
            </div>
          </div>
          <div class="legend-item">
            <div class="legend-color pending"></div>
            <span class="legend-label">待派单</span>
            <span class="legend-value">0</span>
          </div>
          <div class="legend-item">
            <div class="legend-color in-progress"></div>
            <span class="legend-label">处理中</span>
            <span class="legend-value">21</span>
          </div>
          <div class="legend-item">
            <div class="legend-color completed"></div>
            <span class="legend-label">已完成</span>
            <span class="legend-value">10</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import * as echarts from "echarts";

export default {
  name: "ParkingUsageChart",
  data() {
    return {
      chart: null,
      chartOption: {
        tooltip: {
          trigger: "item",
          formatter: "{a} <br/>{b}: {c} ({d}%)",
          position: function (point, params, dom, rect, size) {
            // 让 tooltip 始终显示在鼠标右侧，避免被左侧 sidebar 遮挡
            return [point[0] + 20, point[1]];
          },
        },
        series: [
          {
            name: "报修状态",
            type: "pie",
            radius: ["40%", "70%"],
            center: ["50%", "50%"],
            avoidLabelOverlap: false,
            itemStyle: {
              borderRadius: 10,
              borderColor: "#fff",
              borderWidth: 2,
            },
            label: {
              show: false,
              position: "center",
            },
            emphasis: {
              label: {
                show: true,
                fontSize: "18",
                fontWeight: "bold",
              },
            },
            labelLine: {
              show: false,
            },
            data: [
              { value: 10, name: "待派单", itemStyle: { color: "#3b82f6" } },
              { value: 21, name: "处理中", itemStyle: { color: "#f59e0b" } },
              { value: 10, name: "已完成", itemStyle: { color: "#10b981" } },
            ],
          },
        ],
      },
    };
  },
  mounted() {
    this.$nextTick(() => {
      this.initChart();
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
      this.chart = echarts.init(this.$refs.chartRef);
      this.chart.setOption(this.chartOption);
    },
  },
};
</script>

<style scoped>
.parking-usage-chart {
  background: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  height: 100%;
  display: flex;
  flex-direction: column;
  height: 260px;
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
  margin-bottom: 20px;
  flex-shrink: 0;
}

.chart-content {
  display: flex;
  align-items: center;
  gap: 30px;
  flex: 1;
}

.chart-left {
  flex-shrink: 0;
  min-width: 200px;
}

.chart-wrapper {
  width: 200px;
  height: 200px;
  position: relative;
}

.chart-right {
  flex: 1;
}

.legend-item {
  display: flex;
  align-items: center;
  margin-bottom: 15px;
  gap: 10px;
}

.legend-total {
  display: flex;
  justify-content: space-between;
  width: 100%;
  font-weight: 600;
  color: #1f2937;
}

.legend-color {
  width: 12px;
  height: 12px;
  border-radius: 2px;
}

.legend-color.pending {
  background-color: #3b82f6;
}

.legend-color.in-progress {
  background-color: #f59e0b;
}

.legend-color.completed {
  background-color: #10b981;
}

.legend-label {
  color: #6b7280;
  font-size: 14px;
}

.legend-value {
  color: #1f2937;
  font-weight: 600;
  font-size: 14px;
}
</style>
