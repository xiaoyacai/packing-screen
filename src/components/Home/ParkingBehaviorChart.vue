<template>
  <div class="parking-behavior-chart">
    <div class="chart-title">停车场行为分析</div>
    <div class="chart-content">
      <div class="chart-left">
        <div ref="chartRef" class="chart-container"></div>
      </div>
      <div class="chart-right">
        <div class="legend-item">
          <span class="legend-label">1小时以内</span>
          <div class="legend-color within-1h"></div>
        </div>
        <div class="legend-item">
          <span class="legend-label">1-3小时</span>
          <div class="legend-color one-to-three"></div>
        </div>
        <div class="legend-item">
          <span class="legend-label">3-6小时</span>
          <div class="legend-color three-to-six"></div>
        </div>
        <div class="legend-item">
          <span class="legend-label">6-12小时</span>
          <div class="legend-color six-to-twelve"></div>
        </div>
        <div class="legend-item">
          <span class="legend-label">12小时以上</span>
          <div class="legend-color over-twelve"></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import * as echarts from "echarts";

export default {
  name: "ParkingBehaviorChart",
  data() {
    return {
      chart: null,
      chartOption: {
        tooltip: {
          trigger: "item",
          formatter: function (params) {
            // 鼠标悬浮时显示更大的文字
            return (
              '<div style="font-size: 16px; font-weight: bold; margin-bottom: 5px;">' +
              params.seriesName +
              "</div>" +
              '<div style="font-size: 14px;">' +
              params.name +
              ": " +
              params.value +
              " (" +
              params.percent +
              "%)" +
              "</div>"
            );
          },
          position: function (point, params, dom, rect, size) {
            // 让 tooltip 始终显示在鼠标右侧，避免被左侧 sidebar 遮挡
            return [point[0] + 20, point[1]];
          },
          confine: false, // 允许 tooltip 超出图表区域显示
        },
        series: [
          {
            name: "停车时长分布",
            type: "pie",
            radius: ["30%", "70%"],
            center: ["50%", "50%"],
            avoidLabelOverlap: false,
            itemStyle: {
              borderRadius: 8,
              borderColor: "#fff",
              borderWidth: 2,
            },
            label: {
              show: true,
              position: "outside",
              formatter: function (params) {
                // 时间单独一行，百分比单独一行显示
                const name = params.name;
                const percent = params.percent + "%";
                return name + "\n" + percent;
              },
              fontSize: 12,
              lineHeight: 16, // 设置行高，支持多行显示
              align: "left", // 左对齐，确保换行后对齐一致
            },
            emphasis: {
              label: {
                show: true,
                fontSize: "14",
                fontWeight: "bold",
              },
            },
            labelLine: {
              show: true,
              length: 15, // 标签线第一段长度
              length2: 10, // 标签线第二段长度
              lineStyle: {
                width: 1,
              },
            },
            data: [
              { value: 10, name: "1小时以内", itemStyle: { color: "#3b82f6" } },
              { value: 20, name: "1-3小时", itemStyle: { color: "#06b6d4" } },
              { value: 30, name: "3-6小时", itemStyle: { color: "#10b981" } },
              { value: 25, name: "6-12小时", itemStyle: { color: "#f59e0b" } },
              {
                value: 15,
                name: "12小时以上",
                itemStyle: { color: "#ef4444" },
              },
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
.parking-behavior-chart {
  background: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  height: 100%;
  display: flex;
  flex-direction: column;
  height: 260px;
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
  flex: 1;
}

.chart-left {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
  overflow: visible; /* 允许外部标签显示 */
}

.chart-container {
  width: 100%; /* 填满父容器 */
  max-width: 500px; /* 设置最大宽度，可以根据需要调整 */
  height: 190px;
  min-width: 350px; /* 设置最小宽度，确保图表不会太小 */
}

.chart-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  width: 20%;
}

.legend-item {
  display: flex;
  align-items: center;
  margin-bottom: 15px;
  gap: 10px;
}

.legend-color {
  width: 12px;
  height: 12px;
  border-radius: 2px;
}

.legend-color.within-1h {
  background-color: #3b82f6;
}

.legend-color.one-to-three {
  background-color: #06b6d4;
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
  color: #6b7280;
  font-size: 14px;
  flex: 1;
}

.legend-value {
  color: #1f2937;
  font-weight: 600;
  font-size: 14px;
}
</style>
