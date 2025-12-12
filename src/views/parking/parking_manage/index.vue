<template>
  <div class="app-container">
    <Option
      :options="options"
      @search="handleSearch"
      @rest="handleRest"
      @select-open="handleSelectOpen"
      @field-change="handleFieldChange"
      :permission="permission"
    />
    <DataTable
      :table-data="parking_lotList"
      :loading="loading"
      :columns="tableColumns"
      :total="total"
      :current-page="queryParams.pageNum"
      :page-size="queryParams.pageSize"
      @selection-change="handleSelectionChange"
      :dialog-form="form"
      @pagination="handlePagination"
      @button-click="handleButtonClick"
      :buttons="buttons"
      :form-fields="formFields"
      :form-rules="rules"
      :options="options"
      @dialog-save="handleDialogSave"
      @dialog-cancel="handleDialogCancel"
      :form-dialog-data="formDialogData"
      :permission="permission"
      :show-operations="false"
      @select-open="handleSelectOpen"
      @field-change="handleFieldChange"
    >
      <!-- 序号列：使用表格自带 index（scope.$index 从 0 开始，+1 显示） -->
      <template slot="column-_index" slot-scope="{ index }">{{ index + 1 }}</template>
      <!-- 运行状态列：根据 mStatus 数值渲染文字 -->
    </DataTable>
  </div>
</template>

<script>
import { getPianquList, getMonitorById, listParking_manage } from '@/api/parking/parking_lot';
import Option from '../components/option.vue';
import DataTable from '../components/dataTable.vue';

export default {
  name: 'geomagnetic',
  components: {
    Option,
    DataTable,
  },
  data() {
    return {
      permission: {
        query: 'parking:parking_session:query',
        edit: true,
        delete: 'parking:parking_session:remove',
      },
      options: [
        {
          value: 'pianquName',
          label: '片区',
          type: 'select',
          optionsValue: [],
        },
        {
          value: 'jiequName',
          label: '居民区/街区',
          type: 'select',
          optionsValue: [],
        },
        {
          value: 'xiaoquName',
          label: '小区',
          type: 'select',
          optionsValue: [],
        },
        {
          value: 'plateNo',
          label: '车牌号',
          type: 'input',
          optionsValue: [],
        },
        {
          value: 'inTime',
          label: '进场时间',
          type: 'daterange',
          optionsValue: [],
        },
        {
          value: 'category',
          label: '类型',
          type: 'select',
          optionsValue: [
            { label: '临停', value: '临停' },
            { label: '月租', value: '月租' },
            { label: '季租', value: '季租' },
            { label: '年租', value: '年租' },
            { label: '长期', value: '长期' },
          ],
        },
      ],
      // 表格列配置
      tableColumns: [
        { label: '序号', prop: '_index', align: 'center', width: 60 },
        { label: '车牌号', prop: 'plateNo', align: 'center' },
        { label: '姓名', prop: 'ownerName', align: 'center' },
        { label: '手机号', prop: 'ownerPhone', align: 'center' },
        { label: '进场时间', prop: 'startTime', align: 'center' },
        { label: '停车时长', prop: 'parkingTime', align: 'center' },
        { label: '类型', prop: 'category', align: 'center' },
        { label: '片区', prop: 'pianquName', align: 'center' },
        { label: '居民区/街区', prop: 'jiequName', align: 'center' },
        { label: '小区', prop: 'xiaoquName', align: 'center' },
      ],
      buttons: [
        {
          value: 'export',
          label: '导出',
          icon: 'el-icon-download',
          plain: true,
          permission: ['parking:parking_session:export'],
        },
      ],

      // 遮罩层
      loading: true,
      // 选中数组
      ids: [],
      // 非单个禁用
      single: true,
      // 非多个禁用
      multiple: true,
      // 显示搜索条件
      showSearch: true,
      // 总条数
      total: 0,
      // 停车场管理表格数据
      parking_lotList: [],
      // 表单字段配置
      formFields: [
        {
          label: '设备类型',
          prop: 'mType',
          type: 'input',
          placeholder: ' ',
          span: 12,
          required: true,
        },
        {
          label: '设备名称',
          prop: 'mName',
          type: 'input',
          placeholder: ' ',
          span: 12,
          required: true,
        },
        {
          label: '设备编号',
          prop: 'mCode',
          type: 'daterange',
          placeholder: ' ',
          span: 12,
          required: true,
        },
        {
          label: '运行状态',
          prop: 'mStatus',
          type: 'select',
          placeholder: ' ',
          span: 12,
          required: true,
          optionsValue: [
            { label: '运行中', value: 1 },
            { label: '停止', value: 2 },
          ],
        },
        {
          label: '经度',
          prop: 'mLongitude',
          type: 'input',
          placeholder: ' ',
          span: 12,
          required: true,
        },
        {
          label: '纬度',
          prop: 'mLatitude',
          type: 'input',
          placeholder: ' ',
          span: 12,
          required: true,
        },

        {
          label: '停车场类型',
          prop: 'lotType',
          type: 'lotId',
          placeholder: ' ',
          span: 12,
          required: true,
        },
        {
          label: '片区',
          prop: 'pianquName',
          type: 'input',
          placeholder: ' ',
          span: 12,
          required: true,
        },
        {
          label: '居民区/街区',
          prop: 'jiequName',
          type: 'input',
          placeholder: ' ',
          span: 12,
          required: true,
        },
        {
          label: '小区',
          prop: 'xiaoquName',
          type: 'input',
          placeholder: ' ',
          span: 12,
          required: true,
        },
        {
          label: '关联车位',
          prop: 'lotName',
          type: 'input',
          placeholder: ' ',
          span: 12,
          required: true,
        },
      ],
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
      },
      // 表单参数
      form: {},
      // 表单校验
      rules: {},
      formDialogData: {
        dialogVisible: false,
        dialogMode: 'add',
        dialogTitle: '',
      },
    };
  },
  created() {
    this.getList();
  },
  methods: {
    // 下拉展开时按需加载远程选项

    handleSelectOpen(option) {
      // 片区下拉：打开时动态获取
      if (option && option.value === 'pianquName') {
        // 可根据需要替换为实际根节点 id
        getPianquList(100)
          .then(res => {
            const list = Array.isArray(res && res.data) ? res.data : [];
            const mapped = list.map(item => ({
              label: item.deptName,
              value: item.deptId != null ? item.deptId : item.id != null ? item.id : item.deptName,
            }));
            this.options.forEach(option => {
              if (option.value === 'pianquName') {
                option.optionsValue = mapped;
              }
            });
          })
          .catch(() => {
            this.$modal.msgError('获取片区失败');
          });
      }
    },
    // 接收子组件下拉变更，更新查询参数（如需即选即查可在此触发 getList）

    handleFieldChange({ key, value }) {
      this.$set(this.queryParams, key, value);
      if (key === 'pianquName') {
        getPianquList(value)
          .then(res => {
            const list = Array.isArray(res && res.data) ? res.data : [];
            const mapped = list.map(item => ({
              label: item.deptName,
              value: item.deptId != null ? item.deptId : item.id != null ? item.id : item.deptName,
            }));
            this.options.forEach(option => {
              if (option.value === 'jiequName') {
                option.optionsValue = mapped;
              }
            });
          })
          .catch(() => {
            this.$modal.msgError('获取街区失败');
          });
      }
      if (key === 'jiequName') {
        getPianquList(value)
          .then(res => {
            const list = Array.isArray(res && res.data) ? res.data : [];
            const mapped = list.map(item => ({
              label: item.deptName,
              value: item.deptId != null ? item.deptId : item.id != null ? item.id : item.deptName,
            }));
            this.options.forEach(option => {
              if (option.value === 'xiaoquName') {
                option.optionsValue = mapped;
              }
            });
          })
          .catch(() => {
            this.$modal.msgError('获取小区失败');
          });
      }
    },

    /** 查询停车场管理列表 */
    getList(data = {}) {
      this.loading = true;
      const params = {
        pageNum: this.queryParams.pageNum,
        pageSize: this.queryParams.pageSize,
        ...data,
      };
      listParking_manage(params).then(response => {
        const rows = Array.isArray(response.rows) ? response.rows : [];
        this.parking_lotList = rows.map(item => {
          const start = item.startTime;
          const end = item.endTime;
          return {
            ...item,
            parkingTime: this.computeParkingDuration(start, end),
          };
        });
        this.total = response.total;
        this.loading = false;
      });
    },
    // 处理分页
    handlePagination(data) {
      this.queryParams.pageNum = data.page;
      this.queryParams.pageSize = data.limit;
      this.getList();
    },

    /** 处理 Option 组件的搜索事件 */
    handleSearch(searchData) {
      // 合并搜索条件到查询参数
      const { lotType, inTime, pianquName, jiequName, xiaoquName, ...rest } = searchData || {};

      const mapped = {
        ...rest,
        // 进场时间：将 daterange 的数组拆分为后端需要的 startTime / endTime
        ...(Array.isArray(inTime) && inTime.length === 2
          ? { startTime: inTime[0], endTime: inTime[1] }
          : {}),
        // 片区/街区/小区：名称字段改为对应 Id 字段传给后端
        ...(pianquName !== undefined && pianquName !== '' ? { pianquId: pianquName } : {}),
        ...(jiequName !== undefined && jiequName !== '' ? { jiequId: jiequName } : {}),
        ...(xiaoquName !== undefined && xiaoquName !== '' ? { xiaoquId: xiaoquName } : {}),
        ...(lotType !== undefined && lotType !== ''
          ? { lotId: typeof lotType === 'string' ? Number(lotType) : lotType }
          : {}),
      };
      this.getList(mapped);
    },
    /** 处理 Option 组件的重置事件 */
    handleRest() {
      // 清空所有搜索条件
      this.options.forEach(option => {
        this.queryParams[option.value] = undefined;
      });
      this.getList();
    },
    // 多选框选中数据
    handleSelectionChange(selection) {
      this.ids = selection.map(item => item.id);
      this.single = selection.length !== 1;
      this.multiple = !selection.length;
    },
    /** 查看按钮操作 */
    handleCheck(row) {
      console.log('row', row);

      // 获取完整数据
      const id = row.id || this.ids;
      getMonitorById(id)
        .then(response => {
          // 将数据绑定到 form 对象
          this.form = { ...response.data };
          // 打开对话框，设置为查看模式
          this.formDialogData.dialogVisible = true;
          this.formDialogData.dialogMode = 'view';
          this.formDialogData.dialogTitle = '查看告警工单信息';
        })
        .catch(() => {
          // 如果获取失败，使用表格行数据
          this.form = { ...row };
          this.formDialogData.dialogVisible = true;
          this.formDialogData.dialogMode = 'view';
          this.formDialogData.dialogTitle = '查看告警工单信息';
        });
    },
    /** 导出按钮操作 */
    handleExport() {
      this.download('parking/parking_geomagnetism/export', {}, `地磁设备xlsx`);
    },
    /** 处理表格顶部按钮点击 */
    handleButtonClick(button) {
      console.log(button.value);
      // 注意：新增(add)操作已由 dataTable 组件内部控制，这里只处理其他按钮
      switch (button.value) {
        case 'export':
          this.handleExport();
          break;
        default:
          // 触发自定义事件，供父组件处理其他按钮
          this.$emit('custom-button-click', button);
          break;
      }
    },
    /** 处理对话框保存 */
    handleDialogSave(formData) {
      // 接收表单数据并调用提交方法
      if (formData) {
        this.submitForm(formData);
      } else {
        // 如果没有传递数据，使用 this.form
        this.submitForm(this.form);
      }
      // 注意：对话框关闭应该在接口调用成功后，由 submitForm 处理
    },
    /** 处理对话框取消 */
    handleDialogCancel() {
      // 关闭对话框
      this.formDialogData.dialogVisible = false;
    },
    // 计算停车时长：endTime - startTime，格式 X天 HH:mm:ss（小于一天不显示“天”）
    computeParkingDuration(startTime, endTime) {
      if (!startTime || !endTime) return '';
      const start = this.parseDateTime(startTime);
      const end = this.parseDateTime(endTime);
      if (!(start instanceof Date) || isNaN(start.getTime())) return '';
      if (!(end instanceof Date) || isNaN(end.getTime())) return '';
      let ms = end.getTime() - start.getTime();
      if (ms < 0) ms = 0;
      const seconds = Math.floor(ms / 1000);
      const days = Math.floor(seconds / 86400);
      const hours = Math.floor((seconds % 86400) / 3600);
      const minutes = Math.floor((seconds % 3600) / 60);
      const secs = seconds % 60;
      const hh = hours.toString().padStart(2, '0');
      const mm = minutes.toString().padStart(2, '0');
      const ss = secs.toString().padStart(2, '0');
      return days > 0 ? `${days}天 ${hh}:${mm}:${ss}` : `${hh}:${mm}:${ss}`;
    },
    // 解析后端返回的 yyyy-MM-dd HH:mm:ss 字符串为 Date
    parseDateTime(str) {
      if (!str || typeof str !== 'string') return new Date(NaN);
      return new Date(str.replace(/-/g, '/'));
    },
  },
};
</script>
