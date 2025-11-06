<template>
  <div class="app-container home">
    <FilterBar
      :filter-config="filterConfig"
      v-model="queryParams"
      :show-search="showSearch"
      @query="handleQuery"
      @reset="handleReset"
      @dateRangeChange="handleDateRangeChange"
    />

    <OverviewCards />

    <div class="charts-row">
      <ParkingUsageChart />
      <ParkingSpaceStats />
      <ParkingBehaviorChart />
    </div>

    <div class="table-container">
      <AlarmTable
        title="告警工单"
        table-type="user"
        :table-data="paginatedList"
        :loading="loading"
        :columns="columns"
        :total="total"
        :page-size="queryParams.pageSize"
        :current-page-prop="queryParams.pageNum"
        @pagination="handlePagination"
        @selection-change="handleSelectionChange"
        @status-change="handleStatusChange"
        @update="handleUpdate"
        @delete="handleDelete"
        @command="handleCommand"
      />
    </div>
  </div>
</template>

<script>
import Header from "../components/Home/Header.vue";
import FilterBar from "../components/Home/FilterBar.vue";
import OverviewCards from "../components/Home/OverviewCards.vue";
import ParkingUsageChart from "../components/Home/ParkingUsageChart.vue";
import ParkingSpaceStats from "../components/Home/ParkingSpaceStats.vue";
import ParkingBehaviorChart from "../components/Home/ParkingBehaviorChart.vue";
import AlarmTable from "../components/Home/AlarmTable.vue";
export default {
  name: "Index",
  components: {
    Header,
    FilterBar,
    OverviewCards,
    ParkingUsageChart,
    ParkingSpaceStats,
    ParkingBehaviorChart,
    AlarmTable,
  },
  data() {
    return {
      // 版本号
      version: "3.9.0",
      filterConfig: [
        {
          type: "select",
          key: "userId",
          label: "停车场类型",
          placeholder: "",
        },
        {
          type: "select",
          key: "userName",
          label: "片区",
          placeholder: "",
        },
        {
          type: "select",
          key: "phonenumber",
          label: "居民区/街区",
          placeholder: "",
        },
        {
          type: "select",
          key: "status",
          label: "小区",
          placeholder: "",
          options: [
            { label: "启用", value: "0" },
            { label: "停用", value: "1" },
          ],
        },
        {
          type: "select",
          key: "createTime",
          label: "停车场名称",
        },
      ],
      loading: false,
      // 所有数据
      allDataList: [
        {
          number: 1,
          userId: "停车告警",
          userName: "车位霸占",
          nickName: "2025-01-15 14:30:25",
          dept: { deptName: "东明三林苑停车场" },
          phonenumber: "张某某",
          status: "0",
          createTime: "处置工单还剩20分钟",
        },
        {
          number: 2,
          userId: "停车告警",
          userName: "僵尸车占位",
          nickName: "2025-01-15 12:15:10",
          dept: { deptName: "东明三林苑停车场" },
          phonenumber: "王某某",
          status: "0",
          createTime: "处置工单还剩20分钟",
        },
        {
          number: 3,
          userId: "停车告警",
          userName: "车位霸占",
          nickName: "2025-01-15 10:45:30",
          dept: { deptName: "东明三林苑停车场" },
          phonenumber: "李某某",
          status: "1",
          createTime: "处置工单还剩20分钟",
        },
        {
          number: 4,
          userId: "停车告警",
          userName: "违规停车",
          nickName: "2025-01-15 09:20:15",
          dept: { deptName: "东明三林苑停车场" },
          phonenumber: "赵某某",
          status: "0",
          createTime: "处置工单还剩20分钟",
        },
        {
          number: 5,
          userId: "停车告警",
          userName: "车位占用超时",
          nickName: "2025-01-15 08:10:05",
          dept: { deptName: "东明三林苑停车场" },
          phonenumber: "陈某某",
          status: "1",
          createTime: "处置工单还剩20分钟",
        },
        {
          number: 6,
          userId: "停车告警",
          userName: "车位霸占",
          nickName: "2025-01-14 18:30:40",
          dept: { deptName: "东明三林苑停车场" },
          phonenumber: "刘某某",
          status: "0",
          createTime: "处置工单还剩20分钟",
        },
        {
          number: 7,
          userId: "停车告警",
          userName: "僵尸车占位",
          nickName: "2025-01-14 16:25:20",
          dept: { deptName: "东明三林苑停车场" },
          phonenumber: "周某某",
          status: "0",
          createTime: "2025-01-14 16:25:20",
        },
        {
          number: 8,
          userId: "停车告警",
          userName: "违规停车",
          nickName: "2025-01-14 14:15:10",
          dept: { deptName: "东明三林苑停车场" },
          phonenumber: "吴某某",
          status: "1",
          createTime: "2025-01-14 14:15:10",
        },
        {
          number: 9,
          userId: "停车告警",
          userName: "车位占用超时",
          nickName: "2025-01-14 12:05:30",
          dept: { deptName: "东明三林苑停车场" },
          phonenumber: "郑某某",
          status: "0",
          createTime: "2025-01-14 12:05:30",
        },
        {
          number: 10,
          userId: "停车告警",
          userName: "车位霸占",
          nickName: "2025-01-14 10:50:25",
          dept: { deptName: "东明三林苑停车场" },
          phonenumber: "孙某某",
          status: "1",
          createTime: "2025-01-14 10:50:25",
        },
        {
          number: 11,
          userId: "停车告警",
          userName: "僵尸车占位",
          nickName: "2025-01-14 09:30:15",
          dept: { deptName: "东明三林苑停车场" },
          phonenumber: "钱某某",
          status: "0",
          createTime: "2025-01-14 09:30:15",
        },
        {
          number: 12,
          userId: "停车告警",
          userName: "违规停车",
          nickName: "2025-01-14 08:20:30",
          dept: { deptName: "东明三林苑停车场" },
          phonenumber: "徐某某",
          status: "1",
          createTime: "2025-01-14 08:20:30",
        },
        {
          number: 13,
          userId: "停车告警",
          userName: "车位占用超时",
          nickName: "2025-01-14 07:15:45",
          dept: { deptName: "东明三林苑停车场" },
          phonenumber: "马某某",
          status: "0",
          createTime: "2025-01-14 07:15:45",
        },
        {
          number: 14,
          userId: "停车告警",
          userName: "车位霸占",
          nickName: "2025-01-14 06:10:20",
          dept: { deptName: "东明三林苑停车场" },
          phonenumber: "朱某某",
          status: "1",
          createTime: "2025-01-14 06:10:20",
        },
        {
          number: 15,
          userId: "停车告警",
          userName: "僵尸车占位",
          nickName: "2025-01-14 05:05:10",
          dept: { deptName: "东明三林苑停车场" },
          phonenumber: "胡某某",
          status: "0",
          createTime: "2025-01-14 05:05:10",
        },
        {
          number: 16,
          userId: "停车告警",
          userName: "违规停车",
          nickName: "2025-01-13 22:45:30",
          dept: { deptName: "东明三林苑停车场" },
          phonenumber: "林某某",
          status: "1",
          createTime: "2025-01-13 22:45:30",
        },
        {
          number: 17,
          userId: "停车告警",
          userName: "车位占用超时",
          nickName: "2025-01-13 21:30:15",
          dept: { deptName: "东明三林苑停车场" },
          phonenumber: "高某某",
          status: "0",
          createTime: "2025-01-13 21:30:15",
        },
        {
          number: 18,
          userId: "停车告警",
          userName: "车位霸占",
          nickName: "2025-01-13 20:15:40",
          dept: { deptName: "东明三林苑停车场" },
          phonenumber: "梁某某",
          status: "0",
          createTime: "2025-01-13 20:15:40",
        },
        {
          number: 19,
          userId: "停车告警",
          userName: "僵尸车占位",
          nickName: "2025-01-13 19:00:25",
          dept: { deptName: "东明三林苑停车场" },
          phonenumber: "韩某某",
          status: "1",
          createTime: "2025-01-13 19:00:25",
        },
        {
          number: 20,
          userId: "停车告警",
          userName: "违规停车",
          nickName: "2025-01-13 17:45:10",
          dept: { deptName: "东明三林苑停车场" },
          phonenumber: "冯某某",
          status: "0",
          createTime: "2025-01-13 17:45:10",
        },
        {
          number: 21,
          userId: "停车告警",
          userName: "车位占用超时",
          nickName: "2025-01-13 16:30:50",
          dept: { deptName: "东明三林苑停车场" },
          phonenumber: "曹某某",
          status: "1",
          createTime: "2025-01-13 16:30:50",
        },
        {
          number: 22,
          userId: "停车告警",
          userName: "车位霸占",
          nickName: "2025-01-13 15:15:35",
          dept: { deptName: "东明三林苑停车场" },
          phonenumber: "曾某某",
          status: "0",
          createTime: "2025-01-13 15:15:35",
        },
        {
          number: 23,
          userId: "停车告警",
          userName: "僵尸车占位",
          nickName: "2025-01-13 14:00:20",
          dept: { deptName: "东明三林苑停车场" },
          phonenumber: "彭某某",
          status: "0",
          createTime: "2025-01-13 14:00:20",
        },
        {
          number: 24,
          userId: "停车告警",
          userName: "违规停车",
          nickName: "2025-01-13 12:45:05",
          dept: { deptName: "东明三林苑停车场" },
          phonenumber: "萧某某",
          status: "1",
          createTime: "2025-01-13 12:45:05",
        },
        {
          number: 25,
          userId: "停车告警",
          userName: "车位占用超时",
          nickName: "2025-01-13 11:30:40",
          dept: { deptName: "东明三林苑停车场" },
          phonenumber: "谭某某",
          status: "0",
          createTime: "2025-01-13 11:30:40",
        },
        {
          number: 26,
          userId: "停车告警",
          userName: "车位霸占",
          nickName: "2025-01-13 10:15:25",
          dept: { deptName: "东明三林苑停车场" },
          phonenumber: "蒋某某",
          status: "1",
          createTime: "2025-01-13 10:15:25",
        },
        {
          number: 27,
          userId: "停车告警",
          userName: "僵尸车占位",
          nickName: "2025-01-13 09:00:10",
          dept: { deptName: "东明三林苑停车场" },
          phonenumber: "蔡某某",
          status: "0",
          createTime: "2025-01-13 09:00:10",
        },
        {
          number: 28,
          userId: "停车告警",
          userName: "违规停车",
          nickName: "2025-01-13 07:45:55",
          dept: { deptName: "东明三林苑停车场" },
          phonenumber: "贾某某",
          status: "0",
          createTime: "2025-01-13 07:45:55",
        },
        {
          number: 29,
          userId: "停车告警",
          userName: "车位占用超时",
          nickName: "2025-01-13 06:30:40",
          dept: { deptName: "东明三林苑停车场" },
          phonenumber: "丁某某",
          status: "1",
          createTime: "2025-01-13 06:30:40",
        },
        {
          number: 30,
          userId: "停车告警",
          userName: "车位霸占",
          nickName: "2025-01-13 05:15:25",
          dept: { deptName: "东明三林苑停车场" },
          phonenumber: "魏某某",
          status: "0",
          createTime: "2025-01-13 05:15:25",
        },
        {
          number: 31,
          userId: "停车告警",
          userName: "僵尸车占位",
          nickName: "2025-01-13 04:00:10",
          dept: { deptName: "东明三林苑停车场" },
          phonenumber: "薛某某",
          status: "1",
          createTime: "2025-01-13 04:00:10",
        },
        {
          number: 32,
          userId: "停车告警",
          userName: "违规停车",
          nickName: "2025-01-13 02:45:55",
          dept: { deptName: "东明三林苑停车场" },
          phonenumber: "叶某某",
          status: "0",
          createTime: "2025-01-13 02:45:55",
        },
        {
          number: 33,
          userId: "停车告警",
          userName: "车位占用超时",
          nickName: "2025-01-13 01:30:40",
          dept: { deptName: "东明三林苑停车场" },
          phonenumber: "阎某某",
          status: "0",
          createTime: "2025-01-13 01:30:40",
        },
        {
          number: 34,
          userId: "停车告警",
          userName: "车位霸占",
          nickName: "2025-01-13 00:15:25",
          dept: { deptName: "东明三林苑停车场" },
          phonenumber: "余某某",
          status: "1",
          createTime: "2025-01-13 00:15:25",
        },
        {
          number: 35,
          userId: "停车告警",
          userName: "僵尸车占位",
          nickName: "2025-01-12 23:00:10",
          dept: { deptName: "东明三林苑停车场" },
          phonenumber: "潘某某",
          status: "0",
          createTime: "2025-01-12 23:00:10",
        },
        {
          number: 36,
          userId: "停车告警",
          userName: "违规停车",
          nickName: "2025-01-12 21:45:55",
          dept: { deptName: "东明三林苑停车场" },
          phonenumber: "杜某某",
          status: "1",
          createTime: "2025-01-12 21:45:55",
        },
        {
          number: 37,
          userId: "停车告警",
          userName: "车位占用超时",
          nickName: "2025-01-12 20:30:40",
          dept: { deptName: "东明三林苑停车场" },
          phonenumber: "戴某某",
          status: "0",
          createTime: "2025-01-12 20:30:40",
        },
        {
          number: 38,
          userId: "停车告警",
          userName: "车位霸占",
          nickName: "2025-01-12 19:15:25",
          dept: { deptName: "东明三林苑停车场" },
          phonenumber: "夏某某",
          status: "0",
          createTime: "2025-01-12 19:15:25",
        },
        {
          number: 39,
          userId: "停车告警",
          userName: "僵尸车占位",
          nickName: "2025-01-12 18:00:10",
          dept: { deptName: "东明三林苑停车场" },
          phonenumber: "钟某某",
          status: "1",
          createTime: "2025-01-12 18:00:10",
        },
        {
          number: 40,
          userId: "停车告警",
          userName: "违规停车",
          nickName: "2025-01-12 16:45:55",
          dept: { deptName: "东明三林苑停车场" },
          phonenumber: "汪某某",
          status: "0",
          createTime: "2025-01-12 16:45:55",
        },
        {
          number: 41,
          userId: "停车告警",
          userName: "车位占用超时",
          nickName: "2025-01-12 15:30:40",
          dept: { deptName: "东明三林苑停车场" },
          phonenumber: "田某某",
          status: "1",
          createTime: "2025-01-12 15:30:40",
        },
        {
          number: 42,
          userId: "停车告警",
          userName: "车位霸占",
          nickName: "2025-01-12 14:15:25",
          dept: { deptName: "东明三林苑停车场" },
          phonenumber: "任某某",
          status: "0",
          createTime: "2025-01-12 14:15:25",
        },
        {
          number: 43,
          userId: "停车告警",
          userName: "僵尸车占位",
          nickName: "2025-01-12 13:00:10",
          dept: { deptName: "东明三林苑停车场" },
          phonenumber: "姜某某",
          status: "0",
          createTime: "2025-01-12 13:00:10",
        },
        {
          number: 44,
          userId: "停车告警",
          userName: "违规停车",
          nickName: "2025-01-12 11:45:55",
          dept: { deptName: "东明三林苑停车场" },
          phonenumber: "范某某",
          status: "1",
          createTime: "2025-01-12 11:45:55",
        },
        {
          number: 45,
          userId: "停车告警",
          userName: "车位占用超时",
          nickName: "2025-01-12 10:30:40",
          dept: { deptName: "东明三林苑停车场" },
          phonenumber: "方某某",
          status: "0",
          createTime: "2025-01-12 10:30:40",
        },
        {
          number: 46,
          userId: "停车告警",
          userName: "车位霸占",
          nickName: "2025-01-12 09:15:25",
          dept: { deptName: "东明三林苑停车场" },
          phonenumber: "石某某",
          status: "1",
          createTime: "2025-01-12 09:15:25",
        },
        {
          number: 47,
          userId: "停车告警",
          userName: "僵尸车占位",
          nickName: "2025-01-12 08:00:10",
          dept: { deptName: "东明三林苑停车场" },
          phonenumber: "姚某某",
          status: "0",
          createTime: "2025-01-12 08:00:10",
        },
        {
          number: 48,
          userId: "停车告警",
          userName: "违规停车",
          nickName: "2025-01-12 06:45:55",
          dept: { deptName: "东明三林苑停车场" },
          phonenumber: "廖某某",
          status: "0",
          createTime: "2025-01-12 06:45:55",
        },
        {
          number: 49,
          userId: "停车告警",
          userName: "车位占用超时",
          nickName: "2025-01-12 05:30:40",
          dept: { deptName: "东明三林苑停车场" },
          phonenumber: "邹某某",
          status: "1",
          createTime: "2025-01-12 05:30:40",
        },
        {
          number: 50,
          userId: "停车告警",
          userName: "车位霸占",
          nickName: "2025-01-12 04:15:25",
          dept: { deptName: "东明三林苑停车场" },
          phonenumber: "熊某某",
          status: "0",
          createTime: "2025-01-12 04:15:25",
        },
      ],
      // 是否显示搜索条件
      showSearch: true,
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 5,
        userId: undefined,
        userName: undefined,
        phonenumber: undefined,
        status: undefined,
      },
      // 日期范围
      dateRange: {},
      // 总数
      total: 0,
      // 筛选后的分页数据
      paginatedDataList: [],
      columns: {
        number: { visible: true },
        userId: { visible: true },
        userName: { visible: true },
        nickName: { visible: true },
        deptName: { visible: true },
        phonenumber: { visible: true },
        status: { visible: true },
        createTime: { visible: true },
      },
    };
  },
  computed: {
    // 根据分页参数计算当前页显示的数据
    paginatedList() {
      if (this.paginatedDataList && this.paginatedDataList.length > 0) {
        return this.paginatedDataList;
      }
      const start = (this.queryParams.pageNum - 1) * this.queryParams.pageSize;
      const end = start + this.queryParams.pageSize;
      return this.allDataList.slice(start, end);
    },
  },
  mounted() {
    // 初始化总数
    this.total = this.allDataList.length;
    // 初始化筛选后的数据
    this.getFilteredList();
  },
  methods: {
    goTarget(href) {
      window.open(href, "_blank");
    },
    handleSelectionChange(selection) {
      // 处理选择变化
      console.log("选中项:", selection);
    },
    handleStatusChange(row) {
      // 处理状态变化
      console.log("状态变化:", row);
    },
    handleUpdate(row) {
      // 处理修改
      console.log("修改:", row);
    },
    handleDelete(row) {
      // 处理删除
      console.log("删除:", row);
    },
    handleCommand(command, row) {
      // 处理下拉菜单命令
      if (command === "handleResetPwd") {
        console.log("重置密码:", row);
      } else if (command === "handleAuthRole") {
        console.log("分配角色:", row);
      }
    },
    handlePagination({ page, limit }) {
      this.queryParams.pageNum = page;
      this.queryParams.pageSize = limit;
      // 重新计算筛选后的数据
      this.getFilteredList();
    },
    // 处理查询
    handleQuery(queryParams) {
      this.queryParams.pageNum = 1;
      // 合并查询参数
      Object.assign(this.queryParams, queryParams);
      // 这里可以添加实际的查询逻辑
      this.getFilteredList();
    },
    // 处理重置
    handleReset() {
      // 重置查询参数
      this.queryParams = {
        pageNum: 1,
        pageSize: 10,
        userId: undefined,
        userName: undefined,
        phonenumber: undefined,
        status: undefined,
      };
      this.dateRange = {};
      this.getFilteredList();
    },
    // 处理日期范围变化
    handleDateRangeChange(dateRange) {
      this.dateRange = dateRange;
    },
    // 根据筛选条件过滤数据
    getFilteredList() {
      let filtered = [...this.allDataList];

      // 根据告警名称筛选
      if (this.queryParams.userId) {
        filtered = filtered.filter(
          (item) => item.userId && item.userId.includes(this.queryParams.userId)
        );
      }

      // 根据内容筛选
      if (this.queryParams.userName) {
        filtered = filtered.filter(
          (item) =>
            item.userName && item.userName.includes(this.queryParams.userName)
        );
      }

      // 根据责任人筛选
      if (this.queryParams.phonenumber) {
        filtered = filtered.filter(
          (item) =>
            item.phonenumber &&
            item.phonenumber.includes(this.queryParams.phonenumber)
        );
      }

      // 根据状态筛选
      if (
        this.queryParams.status !== undefined &&
        this.queryParams.status !== null &&
        this.queryParams.status !== ""
      ) {
        filtered = filtered.filter(
          (item) => item.status === this.queryParams.status
        );
      }

      // 根据日期范围筛选
      if (this.dateRange.createTime && this.dateRange.createTime.length === 2) {
        const startDate = new Date(this.dateRange.createTime[0]);
        const endDate = new Date(this.dateRange.createTime[1]);
        filtered = filtered.filter((item) => {
          const itemDate = new Date(item.createTime);
          return itemDate >= startDate && itemDate <= endDate;
        });
      }

      // 更新总数
      this.total = filtered.length;

      // 更新分页后的数据
      const start = (this.queryParams.pageNum - 1) * this.queryParams.pageSize;
      const end = start + this.queryParams.pageSize;
      this.paginatedDataList = filtered.slice(start, end);
    },
  },
};
</script>

<style scoped lang="scss">
.charts-row {
  height: 20%;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 17px;
  margin-bottom: 10px;
}
.home {
  blockquote {
    padding: 10px 20px;
    margin: 0 0 20px;
    border-left: 5px solid #eee;
    height: 100%;
  }
  hr {
    margin-top: 20px;
    margin-bottom: 20px;
    border: 0;
    border-top: 1px solid #eee;
  }
  .col-item {
    margin-bottom: 20px;
  }

  ul {
    padding: 0;
    margin: 0;
  }

  font-family: "open sans", "Helvetica Neue", Helvetica, Arial, sans-serif;
  font-size: 13px;
  color: #676a6c;
  overflow-x: hidden;

  ul {
    list-style-type: none;
  }

  h4 {
    margin-top: 0px;
  }

  h2 {
    margin-top: 10px;
    font-size: 26px;
    font-weight: 100;
  }

  p {
    margin-top: 10px;

    b {
      font-weight: 700;
    }
  }

  .update-log {
    ol {
      display: block;
      list-style-type: decimal;
      margin-block-start: 1em;
      margin-block-end: 1em;
      margin-inline-start: 0;
      margin-inline-end: 0;
      padding-inline-start: 40px;
    }
  }

  .table-container {
    background: white;
    border-radius: 8px;
    padding: 16px 19px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    margin-top: 10px;
  }
}
</style>

