<template>
  <div class="app-container home">
    <div class="filter-bar-container">
      <FilterBar
        :filter-config="filterConfig"
        v-model="queryParams"
        :show-search="showSearch"
        @query="handleQuery"
        @reset="handleReset"
        @dateRangeChange="handleDateRangeChange"
        @select-open="handleFilterSelectOpen"
      />
    </div>
    <div class="overview-cards-container">
      <OverviewCards :stats="topCardStats" />
    </div>

    <div class="charts-row">
      <ParkingUsageChart :stats="workOrderStats" />
      <ParkingSpaceStats :stats="spaceUsageStats" />
      <ParkingBehaviorChart :stats="durationStats" />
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
import Header from '../components/Home/Header.vue';
import FilterBar from '../components/Home/FilterBar.vue';
import OverviewCards from '../components/Home/OverviewCards.vue';
import ParkingUsageChart from '../components/Home/ParkingUsageChart.vue';
import ParkingSpaceStats from '../components/Home/ParkingSpaceStats.vue';
import ParkingBehaviorChart from '../components/Home/ParkingBehaviorChart.vue';
import AlarmTable from '../components/Home/AlarmTable.vue';
import {
  getPianquList,
  getParking_lotList,
  getAppSpaceUsage,
  getAppDurationBuckets,
  getAppTopCards,
  listAlarm_order,
  getAppWorkOrders,
} from '@/api/parking/parking_lot';
export default {
  name: 'Index',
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
      version: '3.9.0',
      filterConfig: [
        {
          type: 'select',
          key: 'userId',
          label: '停车场类型',
          placeholder: '',
          options: [
            { label: '小区停车场', value: '1' },
            { label: '商业停车场', value: '2' },
            { label: '道路停车场', value: '3' },
            { label: '单位停车场', value: '4' },
          ],
        },
        {
          type: 'select',
          key: 'userName',
          label: '片区',
          placeholder: '',
          options: [],
        },
        {
          type: 'select',
          key: 'phonenumber',
          label: '居民区/街区',
          placeholder: '',
          options: [],
        },
        {
          type: 'select',
          key: 'status',
          label: '小区',
          placeholder: '',
          options: [],
        },
        {
          type: 'select',
          key: 'createTime',
          label: '停车场名称',
          placeholder: '',
          options: [],
        },
      ],
      loading: false,
      // 所有数据
      allDataList: [],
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
      // 工单统计
      workOrderStats: {
        total: 0,
        pending: 0,
        inProgress: 0,
        done: 0,
      },
      // 后端返回的总条数
      serverTotal: null,
      // 是否使用服务端分页（接口每次仅返回当前页数据）
      serverPaging: true,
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
      selectedRegionName: '',
      selectedStreetName: '',
      selectedCommunityName: '',
      spaceUsageStats: {
        inFieldCarCount: 0,
        occupiedSpaceCount: 0,
        tightIndex: 0,
        occupyRate: 0,
      },
      durationStats: {
        '0-1h': 0,
        '1-2h': 0,
        '2-3h': 0,
        '3-6h': 0,
        '6-12h': 0,
        '12h+': 0,
      },
      topCardStats: {
        parkingLotTotal: 0,
        parkingSpaceTotal: 0,
        senseDeviceTotal: 0,
        workOrderTotal: 0,
        workOrderDoneTotal: 0,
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
  watch: {
    'queryParams.userName'(newVal, oldVal) {
      this.selectedRegionName = this.getOptionLabel('userName', newVal);
      if (newVal !== oldVal) {
        if (!newVal) {
          this.selectedStreetName = '';
          this.selectedCommunityName = '';
        }
        this.queryParams.phonenumber = undefined;
        this.queryParams.status = undefined;
        this.updateFilterOptions('phonenumber', []);
        this.updateFilterOptions('status', []);
      }
    },
    'queryParams.phonenumber'(newVal, oldVal) {
      this.selectedStreetName = this.getOptionLabel('phonenumber', newVal);
      if (newVal !== oldVal) {
        if (!newVal) {
          this.selectedCommunityName = '';
        }
        this.queryParams.status = undefined;
        this.updateFilterOptions('status', []);
      }
    },
    'queryParams.status'(newVal, oldVal) {
      this.selectedCommunityName = this.getOptionLabel('status', newVal);
      if (newVal !== oldVal) {
        this.queryParams.createTime = undefined;
        this.updateFilterOptions('createTime', []);
      }
    },
  },
  mounted() {
    this.fetchAlarmOrders();
    this.fetchSpaceUsage();
    this.fetchDurationBuckets();
    this.fetchTopCards();
    this.fetchWorkOrders();
  },
  methods: {
    goTarget(href) {
      window.open(href, '_blank');
    },
    handleSelectionChange(selection) {
      // 处理选择变化
      console.log('选中项:', selection);
    },
    handleStatusChange(row) {
      // 处理状态变化
      console.log('状态变化:', row);
    },
    handleUpdate(row) {
      // 处理修改
      console.log('修改:', row);
    },
    handleDelete(row) {
      // 处理删除
      console.log('删除:', row);
    },
    handleCommand(command, row) {
      // 处理下拉菜单命令
      if (command === 'handleResetPwd') {
        console.log('重置密码:', row);
      } else if (command === 'handleAuthRole') {
        console.log('分配角色:', row);
      }
    },
    handlePagination({ page, limit }) {
      this.queryParams.pageNum = page;
      this.queryParams.pageSize = limit;
      this.fetchAlarmOrders(page, limit);
    },
    // 处理查询
    handleQuery(queryParams) {
      this.queryParams.pageNum = 1;
      // 合并查询参数
      Object.assign(this.queryParams, queryParams);
      this.fetchSpaceUsage();
      this.fetchDurationBuckets();
      this.fetchTopCards();
      this.fetchWorkOrders();
      this.fetchAlarmOrders(1, this.queryParams.pageSize);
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
      this.selectedRegionName = '';
      this.selectedStreetName = '';
      this.selectedCommunityName = '';
      this.updateFilterOptions('phonenumber', []);
      this.updateFilterOptions('status', []);
      this.updateFilterOptions('createTime', []);
      this.fetchSpaceUsage();
      this.fetchDurationBuckets();
      this.fetchTopCards();
      this.fetchWorkOrders();
      this.fetchAlarmOrders(1, this.queryParams.pageSize);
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
          item => item.userId && item.userId.includes(this.queryParams.userId)
        );
      }

      // 根据内容筛选
      if (this.selectedRegionName) {
        filtered = filtered.filter(
          item =>
            (item.regionName && item.regionName.includes(this.selectedRegionName)) ||
            (item.userName && item.userName.includes(this.selectedRegionName))
        );
      }

      // 根据居民区/街区筛选
      if (this.selectedStreetName) {
        filtered = filtered.filter(
          item =>
            (item.streetName && item.streetName.includes(this.selectedStreetName)) ||
            (item.phonenumber && String(item.phonenumber).includes(this.selectedStreetName))
        );
      }

      // 根据小区筛选
      if (this.selectedCommunityName) {
        filtered = filtered.filter(
          item =>
            (item.communityName && item.communityName.includes(this.selectedCommunityName)) ||
            (item.dept &&
              item.dept.deptName &&
              item.dept.deptName.includes(this.selectedCommunityName)) ||
            (item.status && String(item.status).includes(this.selectedCommunityName))
        );
      }

      // 根据日期范围筛选
      if (this.dateRange.createTime && this.dateRange.createTime.length === 2) {
        const startDate = new Date(this.dateRange.createTime[0]);
        const endDate = new Date(this.dateRange.createTime[1]);
        filtered = filtered.filter(item => {
          const sourceDate = item.raw?.eventReportTime || item.nickName || item.createTime;
          if (!sourceDate) return false;
          const itemDate = new Date(sourceDate);
          return itemDate >= startDate && itemDate <= endDate;
        });
      }

      // 更新总数（优先显示后端总数，无本地额外过滤时展示后端返回值）
      const hasLocalFilter = filtered.length !== this.allDataList.length;
      if (!hasLocalFilter && this.serverTotal != null && !Number.isNaN(this.serverTotal)) {
        this.total = this.serverTotal;
      } else {
        this.total = filtered.length;
      }

      // 更新分页后的数据
      if (this.serverPaging) {
        // 接口已返回当前页数据，直接使用
        this.paginatedDataList = filtered;
      } else {
        // 本地分页
        const start = (this.queryParams.pageNum - 1) * this.queryParams.pageSize;
        const end = start + this.queryParams.pageSize;
        this.paginatedDataList = filtered.slice(start, end);
      }
    },
    updateFilterOptions(key, options) {
      const index = this.filterConfig.findIndex(item => item.key === key);
      if (index !== -1) {
        this.$set(this.filterConfig[index], 'options', Array.isArray(options) ? options : []);
      }
    },
    buildDashboardParams() {
      const params = {};
      if (this.queryParams.userName) {
        params.pianquId = this.queryParams.userName;
      }
      if (this.queryParams.phonenumber) {
        params.jiequId = this.queryParams.phonenumber;
      }
      if (this.queryParams.status) {
        params.xiaoquId = this.queryParams.status;
      }
      if (this.queryParams.createTime) {
        params.lotId = this.queryParams.createTime;
      }
      return params;
    },
    buildAlarmQueryParams(page, pageSize) {
      const params = {
        pageNum: page,
        pageSize,
      };
      if (this.queryParams.userId) {
        params.eventType = this.queryParams.userId;
      }
      if (this.queryParams.userName) {
        params.pianquId = this.queryParams.userName;
      }
      if (this.queryParams.phonenumber) {
        params.jiequId = this.queryParams.phonenumber;
      }
      if (this.queryParams.status) {
        params.xiaoquId = this.queryParams.status;
      }
      if (this.queryParams.createTime) {
        params.lotId = this.queryParams.createTime;
      }
      if (this.dateRange.createTime && this.dateRange.createTime.length === 2) {
        params.beginTime = this.dateRange.createTime[0];
        params.endTime = this.dateRange.createTime[1];
      }
      return params;
    },
    mapEventType(type) {
      const map = {
        0: '停车告警',
        1: '停车告警',
      };
      return map[type] || type || '--';
    },
    mapEventStatus(result) {
      return result === 0 || result === '0' ? '0' : '1';
    },
    formatTimeliness(item) {
      if (item.timeLimit != null) {
        return Number(item.timeLimit) === 0 ? '未超时' : '已超时';
      }
      if (item.finalDeadline) {
        return `截止 ${item.finalDeadline}`;
      }
      return item.eventReportTime || '--';
    },
    async fetchAlarmOrders(page = this.queryParams.pageNum, pageSize = this.queryParams.pageSize) {
      this.loading = true;
      try {
        const params = this.buildAlarmQueryParams(page, pageSize);
        const res = await listAlarm_order(params);

        let rows = [];
        if (Array.isArray(res?.rows)) {
          rows = res.rows;
        } else if (Array.isArray(res?.data?.rows)) {
          rows = res.data.rows;
        } else if (Array.isArray(res?.data)) {
          rows = res.data;
        } else if (Array.isArray(res)) {
          rows = res;
        } else if (res?.data) {
          rows = [res.data];
        } else if (res) {
          rows = [res];
        }
        const mapped = rows.map((item, index) => ({
          number: (page - 1) * pageSize + index + 1,
          userId: this.mapEventType(item.eventType),
          userName: item.deviceName || item.content || '--',
          nickName: item.eventReportTime || item.createTime || '--',
          dept: { deptName: item.lotName || item.xiaoquName || '--' },
          phonenumber: item.fzrName || item.fzrPhone || '--',
          regionName: item.pianquName || '',
          streetName: item.jiequName || '',
          communityName: item.xiaoquName || item.lotName || '',
          status: this.mapEventStatus(item.eventResults),
          eventResults: item.eventResults != null ? Number(item.eventResults) : undefined,
          createTime: this.formatTimeliness(item),
          raw: item,
        }));
        const total =
          res?.total != null
            ? res.total
            : res?.data?.total != null
            ? res.data.total
            : mapped.length;
        this.allDataList = mapped;
        this.serverTotal = total != null ? Number(total) : null;
        this.serverPaging = true;
        this.total =
          this.serverTotal != null && !Number.isNaN(this.serverTotal)
            ? this.serverTotal
            : mapped.length;
        this.queryParams.pageNum = page;
        this.queryParams.pageSize = pageSize;
        this.getFilteredList();
      } catch (error) {
        console.error('获取告警工单失败:', error);
        this.$message && this.$message.error('告警工单数据获取失败');
        this.allDataList = [];
        this.total = 0;
        this.serverTotal = 0;
        this.paginatedDataList = [];
      } finally {
        this.loading = false;
      }
    },
    async fetchSpaceUsage() {
      try {
        const params = this.buildDashboardParams();
        const res = await getAppSpaceUsage(params);
        const data = (res && res.data) || {};
        this.spaceUsageStats = {
          inFieldCarCount: data.inFieldCarCount != null ? data.inFieldCarCount : 0,
          occupiedSpaceCount: data.occupiedSpaceCount != null ? data.occupiedSpaceCount : 0,
          tightIndex: data.tightIndex != null ? data.tightIndex : 0,
          occupyRate: data.occupyRate != null ? data.occupyRate : 0,
        };
      } catch (error) {
        console.error('获取车位使用情况失败:', error);
        this.$message && this.$message.error('车位使用数据获取失败');
        this.spaceUsageStats = {
          inFieldCarCount: 0,
          occupiedSpaceCount: 0,
          tightIndex: 0,
          occupyRate: 0,
        };
      }
    },
    async fetchDurationBuckets() {
      try {
        const params = this.buildDashboardParams();
        const res = await getAppDurationBuckets(params);
        const data = (res && res.data) || {};
        this.durationStats = {
          '0-1h': data['0-1h'] != null ? data['0-1h'] : 0,
          '1-2h': data['1-2h'] != null ? data['1-2h'] : 0,
          '2-3h': data['2-3h'] != null ? data['2-3h'] : 0,
          '3-6h': data['3-6h'] != null ? data['3-6h'] : 0,
          '6-12h': data['6-12h'] != null ? data['6-12h'] : 0,
          '12h+': data['12h+'] != null ? data['12h+'] : 0,
        };
      } catch (error) {
        console.error('获取停车时长分布失败:', error);
        this.$message && this.$message.error('停车行为数据获取失败');
        this.durationStats = {
          '0-1h': 0,
          '1-2h': 0,
          '2-3h': 0,
          '3-6h': 0,
          '6-12h': 0,
          '12h+': 0,
        };
      }
    },
    async fetchTopCards() {
      try {
        const params = this.buildDashboardParams();
        const res = await getAppTopCards(params);
        const data = (res && res.data) ||
          res || {
            parkingLotTotal: 0,
            parkingSpaceTotal: 0,
            senseDeviceTotal: 0,
            workOrderTotal: 0,
            workOrderDoneTotal: 0,
          };
        this.topCardStats = {
          parkingLotTotal: data.parkingLotTotal ?? 0,
          parkingSpaceTotal: data.parkingSpaceTotal ?? 0,
          senseDeviceTotal: data.geomagnetismTotal ?? 0,
          workOrderTotal: data.eventTotal ?? data.eventTotal ?? 0,
          workOrderDoneTotal: data.eventDoneTotal ?? data.eventDoneTotal ?? 0,
        };
      } catch (error) {
        console.error('获取顶部统计数据失败:', error);
        this.$message && this.$message.error('顶部统计数据获取失败');
        this.topCardStats = {
          parkingLotTotal: 0,
          parkingSpaceTotal: 0,
          senseDeviceTotal: 0,
          workOrderTotal: 0,
          workOrderDoneTotal: 0,
        };
      }
    },
    async fetchWorkOrders() {
      try {
        const params = this.buildDashboardParams();
        const res = await getAppWorkOrders(params);
        const data = (res && res.data) || res || {};
        const toNumber = value => {
          if (value === null || value === undefined || value === '') {
            return null;
          }
          const num = Number(value);
          return Number.isFinite(num) ? num : null;
        };
        const pending = toNumber(data.pending) ?? 0;
        const done = toNumber(data.done ?? data.completed) ?? 0;
        const providedInProgress = toNumber(
          data.inProgress ??
            data.dealing ??
            data.dealIng ??
            data.processing ??
            data.processingCount ??
            data.processingNum ??
            data.doing
        );
        const rawTotal = toNumber(data.total);
        let inProgress = providedInProgress != null ? providedInProgress : null;
        let total =
          rawTotal != null ? rawTotal : pending + (inProgress != null ? inProgress : 0) + done;
        if (inProgress == null) {
          inProgress = total != null ? total - pending - done : 0;
        }
        if (!Number.isFinite(inProgress) || inProgress < 0) {
          inProgress = 0;
        }
        if (!Number.isFinite(total) || total < 0) {
          total = pending + inProgress + done;
        }
        this.workOrderStats = {
          total,
          pending,
          inProgress,
          done,
        };
      } catch (error) {
        console.error('获取工单统计失败:', error);
        this.$message && this.$message.error('工单统计数据获取失败');
        this.workOrderStats = {
          total: 0,
          pending: 0,
          inProgress: 0,
          done: 0,
        };
      }
    },
    getOptionLabel(key, value) {
      if (value === undefined || value === null || value === '') {
        return '';
      }
      const config = this.filterConfig.find(item => item.key === key);
      if (!config || !Array.isArray(config.options)) {
        return '';
      }
      const matched = config.options.find(option => String(option.value) === String(value));
      return matched ? matched.label : '';
    },
    async fetchPianquOptions(parentId) {
      try {
        const res = await getPianquList(parentId);
        const list = Array.isArray(res && res.data) ? res.data : [];
        return list.map(item => ({
          label: item.deptName,
          value: item.deptId != null ? item.deptId : item.id != null ? item.id : item.deptName,
        }));
      } catch (error) {
        console.error('获取片区数据失败:', error);
        this.$message && this.$message.error('获取下拉选项失败');
        return [];
      }
    },
    async fetchParkingLotOptions(xiaoquId) {
      try {
        const res = await getParking_lotList(xiaoquId);
        const list =
          (res && Array.isArray(res.lots) && res.lots) ||
          (res && Array.isArray(res.data) && res.data) ||
          (res && Array.isArray(res.rows) && res.rows) ||
          [];
        return list.map(item => ({
          label: item.pName || item.name || item.lotName || item.label || '--',
          value:
            item.id != null
              ? item.id
              : item.lotId != null
              ? item.lotId
              : item.pName || item.name || item.lotName || '',
        }));
      } catch (error) {
        console.error('获取停车场列表失败:', error);
        this.$message && this.$message.error('获取停车场失败');
        return [];
      }
    },
    async handleFilterSelectOpen({ key }) {
      if (key === 'userName') {
        const options = await this.fetchPianquOptions(100);
        this.updateFilterOptions('userName', options);
      } else if (key === 'phonenumber') {
        if (!this.queryParams.userName) {
          this.$message && this.$message.warning('请先选择片区');
          return;
        }
        const options = await this.fetchPianquOptions(this.queryParams.userName);
        this.updateFilterOptions('phonenumber', options);
      } else if (key === 'status') {
        if (!this.queryParams.phonenumber) {
          this.$message && this.$message.warning('请先选择居民区/街区');
          return;
        }
        const options = await this.fetchPianquOptions(this.queryParams.phonenumber);
        this.updateFilterOptions('status', options);
      } else if (key === 'createTime') {
        if (!this.queryParams.status) {
          this.$message && this.$message.warning('请先选择小区');
          return;
        }
        const options = await this.fetchParkingLotOptions(this.queryParams.status);
        this.updateFilterOptions('createTime', options);
      }
    },
  },
};
</script>

<style scoped lang="scss">
.app-container.home {
  padding: 14px 26px 30px;
  background: #f5f7ff;
  min-height: 100vh;
}

.overview-cards-container {
  margin-bottom: 16px;
}

.charts-row {
  display: grid;
  grid-template-columns: repeat(3, minmax(260px, 1fr));
  align-items: stretch;
  gap: 16px;
  margin: 16px 0 20px;
}

@media (max-width: 1400px) {
  .charts-row {
    grid-template-columns: repeat(3, 1fr);
  }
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

  font-family: 'Open Sans', 'Helvetica Neue', Helvetica, Arial, sans-serif;
  font-size: 14px;
  color: #1f2937;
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
    border-radius: 14px;
    padding: 24px 26px 18px;
    box-shadow: 0 12px 30px rgba(15, 34, 58, 0.08);
    margin-top: 20px;
  }
}
</style>

