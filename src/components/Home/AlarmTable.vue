<template>
  <div class="alarm-table">
    <div class="table-title">{{ title }}</div>
    <div class="table-wrapper">
      <el-table
        v-loading="loading"
        :data="tableData"
        style="width: 100%; height: 100%"
        stripe
        @selection-change="handleSelectionChange"
      >
        <!-- 用户表格列 -->
        <template v-if="tableType === 'user'">
          <el-table-column
            label="序号"
            align="center"
            key="number"
            prop="number"
            v-if="columns.number.visible"
          />
          <el-table-column
            label="告警名称"
            align="center"
            key="userId"
            prop="userId"
            v-if="columns.userId.visible"
          />
          <el-table-column
            label="内容"
            align="center"
            key="userName"
            prop="userName"
            v-if="columns.userName.visible"
            :show-overflow-tooltip="true"
          />
          <el-table-column
            label="时间"
            align="center"
            key="nickName"
            prop="nickName"
            v-if="columns.nickName.visible"
            :show-overflow-tooltip="true"
          />
          <el-table-column
            label="停车场名称"
            align="center"
            key="deptName"
            prop="dept.deptName"
            v-if="columns.deptName.visible"
            :show-overflow-tooltip="true"
          />
          <el-table-column
            label="责任人"
            align="center"
            key="phonenumber"
            prop="phonenumber"
            v-if="columns.phonenumber.visible"
            width="120"
          />
          <el-table-column label="状态" align="center" key="status" v-if="columns.status.visible">
            <template slot-scope="scope">
              <el-tag
                :type="getStatusType(scope.row.eventResults)"
              >{{ getStatusLabel(scope.row.eventResults) }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column
            label="时效状态"
            align="center"
            prop="createTime"
            v-if="columns.createTime.visible"
            width="160"
          ></el-table-column>
        </template>

        <!-- 告警工单表格列 -->
        <template v-else>
          <el-table-column prop="id" label="序号" width="80" align="center" />
          <el-table-column prop="eventType" label="告警名称" />
          <el-table-column prop="eventType" label="内容" />
          <el-table-column prop="createTime" label="时间" />
          <el-table-column prop="lotName" label="停车场名称" />
          <el-table-column prop="fzrName" label="责任人" />
          <el-table-column prop="eventResults" label="状态">
            <template slot-scope="scope">
              <el-tag
                :type="getStatusType(scope.row.eventResults)"
              >{{ getStatusLabel(scope.row.eventResults) }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="timeLimit" label="时效状态" />
        </template>
      </el-table>
    </div>

    <!-- 分页组件 -->
    <pagination
      v-if="showPagination"
      v-show="total > 0"
      :total="total"
      :page.sync="currentPage"
      :page-sizes="[5, 10, 20, 50]"
      :limit.sync="pageSize"
      :auto-scroll="false"
      @pagination="handlePagination"
    />
  </div>
</template>

<script>
import Pagination from '@/components/Pagination';

export default {
  name: 'AlarmTable',
  components: {
    Pagination,
  },
  props: {
    // 表格标题
    title: {
      type: String,
      default: '告警工单',
    },
    // 表格类型：'user' 或 'alarm'
    tableType: {
      type: String,
      default: 'alarm',
    },
    // 表格数据
    tableData: {
      type: Array,
      default: () => [],
    },
    // 加载状态
    loading: {
      type: Boolean,
      default: false,
    },
    // 列配置（用于用户表格）
    columns: {
      type: Object,
      default: () => ({}),
    },
    // 总数（用于分页）
    total: {
      type: Number,
      default: 0,
    },
    // 每页显示数量
    pageSize: {
      type: Number,
      default: 5,
    },
    // 是否显示分页
    showPagination: {
      type: Boolean,
      default: true,
    },
    // 当前页码
    currentPageProp: {
      type: Number,
      default: 1,
    },
  },
  data() {
    return {
      currentPage: 1,
    };
  },
  watch: {
    currentPageProp: {
      immediate: true,
      handler(newVal) {
        this.currentPage = newVal;
      },
    },
  },
  methods: {
    getStatusType(status) {
      const value = Number(status);
      const statusMap = {
        0: 'warning',
        1: 'primary',
        2: 'success',
      };
      if (statusMap.hasOwnProperty(value)) {
        return statusMap[value];
      }
      const textMap = {
        待处置: 'warning',
        处置中: 'primary',
        已处置: 'success',
      };
      return textMap[status] || 'info';
    },
    getStatusLabel(status) {
      const value = Number(status);
      const labelMap = {
        0: '待处置',
        1: '处置中',
        2: '已处置',
      };
      if (labelMap.hasOwnProperty(value)) {
        return labelMap[value];
      }
      return status !== undefined && status !== null && status !== '' ? status : '--';
    },
    handlePageChange(page) {
      this.currentPage = page;
      this.$emit('page-change', page);
    },
    handlePagination({ page, limit }) {
      this.currentPage = page;
      this.$emit('pagination', { page, limit });
    },
    handleSelectionChange(selection) {
      this.$emit('selection-change', selection);
    },
    handleStatusChange(row) {
      this.$emit('status-change', row);
    },
    handleUpdate(row) {
      this.$emit('update', row);
    },
    handleDelete(row) {
      this.$emit('delete', row);
    },
    handleCommand(command, row) {
      this.$emit('command', command, row);
    },
    parseTime(time) {
      // 格式化时间，使用全局方法或简单格式化
      if (this.$parseTime) {
        return this.$parseTime(time);
      }
      // 如果没有全局方法，返回原时间字符串
      return time || '';
    },
  },
};
</script>

<style scoped>
.alarm-table {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.table-title {
  font-size: 20px;
  font-weight: 600;
  color: #111827;
  margin-bottom: 18px;
  flex-shrink: 0;
}

.table-wrapper {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
  overflow: hidden;
}

.pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
  flex-shrink: 0;
}

::v-deep .el-table {
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid #edf1f7;
}

::v-deep .el-table th {
  background-color: #f3f6fb;
  color: #1f2937;
  font-weight: 600;
  border-bottom: 1px solid #e5eaf2;
}

::v-deep .el-table td {
  border-bottom: 1px solid #eef2f7;
  color: #4b5563;
  font-size: 14px;
}

::v-deep .el-table__body tr:hover > td {
  background: #f7f9fc !important;
}

::v-deep .el-table--striped .el-table__body tr.el-table__row--striped td {
  background: #fafbfd;
}
</style>
