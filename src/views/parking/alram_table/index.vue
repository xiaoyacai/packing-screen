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
      @select-open="handleSelectOpen"
      @field-change="handleFieldChange"
    >
      <template slot="operations" slot-scope="{ row }">
        <el-button
          size="mini"
          type="text"
          @click="handleCheck(row)"
          v-hasPermi="['parking:parking_event:check']"
        >查看</el-button>
      </template>
      <!-- 序号列：使用表格自带 index（scope.$index 从 0 开始，+1 显示） -->
      <template slot="column-_index" slot-scope="{ index }">{{ index + 1 }}</template>
    </DataTable>
  </div>
</template>

<script>
import {
  getXiaoquList,
  listAlarm_order,
  getParking_lotList,
  listParking_space,
  getAlarm_orderById,
} from '@/api/parking/parking_lot';
import Option from '../components/option.vue';
import DataTable from '../components/dataTable.vue';

export default {
  name: 'alram_table',
  components: {
    Option,
    DataTable,
  },
  data() {
    return {
      permission: {
        query: 'parking:parking_event:query',
        edit: true,
        delete: 'parking:parking_event:remove',
      },
      options: [
        {
          value: 'xiaoquName',
          label: '小区',
          type: 'select',
          optionsValue: [],
        },
        {
          value: 'lotName',
          label: '停车场名称',
          type: 'select',
          optionsValue: [],
        },
        {
          value: 'spaceCode',
          label: '车位编号',
          type: 'select',
          optionsValue: [],
        },
        {
          value: 'deviceName',
          label: '设备名称',
          type: 'input',
          optionsValue: [],
        },
        {
          value: 'eventType',
          label: '告警类型',
          type: 'select',
          optionsValue: [
            { label: '设备告警', value: '设备告警' },
            { label: '视频遮挡', value: '视频遮挡' },
            { label: '车辆驶入', value: '车辆驶入' },
            { label: '车辆驶出', value: '车辆驶出' },
            { label: '车辆停留', value: '车辆停留' },
            { label: '车辆离开', value: '车辆离开' },
            { label: '车辆进入', value: '车辆进入' },
            { label: '车辆占用', value: '车辆占用' },
            { label: '车辆未占用', value: '车辆未占用' },
            { label: '车辆异常', value: '车辆异常' },
            { label: '车辆异常', value: '车辆异常' },
          ],
        },
        {
          value: 'eventId',
          label: '工单编号',
          type: 'input',
          optionsValue: [],
        },
        {
          value: 'eventReportTime',
          label: '告警时间',
          type: 'daterange',
          optionsValue: [],
        },
      ],
      // 表格列配置
      tableColumns: [
        { label: '序号', prop: '_index', align: 'center', width: 60 },
        { label: '工单编号', prop: 'eventId', align: 'center' },
        { label: '告警类型', prop: 'eventType', align: 'center' },
        { label: '告警时间', prop: 'eventReportTime', align: 'center' },
        { label: '设备名称', prop: 'deviceName', align: 'center' },
        { label: '小区名称', prop: 'xiaoquName', align: 'center' },
        { label: '停车场名称', prop: 'lotName', align: 'center' },
        { label: '车位编号', prop: 'spaceCode', align: 'center' },
        { label: '物业负责人', prop: 'fzrName', align: 'center' },
        { label: '联系方式', prop: 'fzrPhone', align: 'center' },
        { label: '处置是否超时', prop: 'timeLimit', align: 'center' },
        {
          label: '工单状态',
          prop: 'eventResults',
          align: 'center',
          formatter: row => {
            const value = row && row.eventResults;
            const map = {
              0: '未处置',
              1: '处置中',
              2: '已处置',
            };
            return map[String(value)] || value || '';
          },
        },
      ],
      buttons: [
        {
          value: 'export',
          label: '导出',
          icon: 'el-icon-download',
          plain: true,
          permission: ['parking:parking_event:export'],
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
          label: '工单编号',
          prop: 'eventId',
          type: 'input',
          placeholder: ' ',
          span: 12,
          required: true,
        },
        {
          label: '告警类型',
          prop: 'eventType',
          type: 'input',
          placeholder: ' ',
          span: 12,
          required: true,
        },
        {
          label: '告警时间',
          prop: 'eventReportTime',
          type: 'daterange',
          placeholder: ' ',
          span: 12,
          required: true,
        },
        {
          label: '设备名称',
          prop: 'deviceName',
          type: 'input',
          placeholder: ' ',
          span: 12,
          required: true,
        },
        {
          label: '小区名称',
          prop: 'xiaoquName',
          type: 'input',
          placeholder: ' ',
          span: 12,
          required: true,
        },
        {
          label: '停车场名称',
          prop: 'lotName',
          type: 'input',
          placeholder: ' ',
          span: 12,
          required: true,
        },
        {
          label: '车位编号',
          prop: 'spaceCode',
          type: 'input',
          placeholder: ' ',
          span: 12,
          required: true,
        },
        {
          label: '物业负责人',
          prop: 'fzrName',
          type: 'input',
          placeholder: ' ',
          span: 12,
          required: true,
        },
        {
          label: '联系方式',
          prop: 'fzrPhone',
          type: 'input',
          placeholder: ' ',
          span: 12,
          required: true,
        },
        {
          label: '处置是否超时',
          prop: 'timeLimit',
          type: 'input',
          placeholder: ' ',
          span: 12,
          required: true,
        },
        {
          label: '工单状态',
          prop: 'eventResults',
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
      console.log('parking', option);

      // 片区下拉：打开时动态获取
      if (option && option.value === 'xiaoquName') {
        // 可根据需要替换为实际根节点 id
        getXiaoquList()
          .then(res => {
            const list = Array.isArray(res && res.rows) ? res.rows : [];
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
            this.$modal.msgError('获取片区失败');
          });
      }
    },
    // 接收子组件下拉变更，更新查询参数（如需即选即查可在此触发 getList）
    handleFieldChange({ key, value }) {
      // 统一：对后端要求的字段进行值处理
      // 需要传“名称”的字段：xiaoquName / lotName / spaceCode / eventType
      // 需要传“值本身”的字段：eventId / eventReportTime
      if (['xiaoquName', 'lotName', 'spaceCode', 'eventType'].includes(key)) {
        // 尝试从参数中获取选中项（Option 组件已增强会传 selected），若无则回退 value
        const selectedLabel =
          arguments && arguments[0] && arguments[0].selected && arguments[0].selected.label;
        this.$set(this.queryParams, key, selectedLabel != null ? selectedLabel : value);
      } else {
        this.$set(this.queryParams, key, value);
      }

      if (key === 'xiaoquName') {
        console.log('key', key, 'value', value);
        getParking_lotList(value)
          .then(res => {
            const list = Array.isArray(res && res.lots) ? res.lots : [];
            const mapped = list.map(item => ({
              label: item.pName,
              value: item.deptId != null ? item.deptId : item.id != null ? item.id : item.deptName,
            }));
            this.options.forEach(option => {
              if (option.value === 'lotName') {
                option.optionsValue = mapped;
              }
            });
          })
          .catch(() => {
            this.$modal.msgError('获取停车场失败');
          });
      }
      if (key === 'lotName') {
        console.log('车位', 'key', key, 'value', value);
        listParking_space(value)
          .then(res => {
            const list = Array.isArray(res && res.data) ? res.data : [];
            const mapped = list.map(item => ({
              label: item.deptName,
              value: item.deptId != null ? item.deptId : item.id != null ? item.id : item.deptName,
            }));
            this.options.forEach(option => {
              if (option.value === 'spaceCode') {
                option.optionsValue = mapped;
              }
            });
          })
          .catch(() => {
            this.$modal.msgError('获取小区失败');
          });
      }
      if (key === 'pXiaoquId') {
        getParking_lotList(value)
          .then(res => {
            // 提取 lots 数组，确保是数组
            const list = Array.isArray(res && res.lots) ? res.lots : [];
            // 映射为下拉选项：label 用 pName，value 用 id（如果 id null，用 pName 备用）
            const mapped = list.map(item => ({
              label: item.pName || '', // 如果 pName null，用默认值防空
              value: item.id != null ? item.id : item.pName || '', // 简化判断
            }));
            // 更新对应选项的 optionsValue
            this.options.forEach(option => {
              if (option.value === 'pWuyeFzr') {
                // 注意：这里是停车场名称的下拉字段，根据你代码
                option.optionsValue = mapped;
              }
            });
          })
          .catch(() => {
            this.$modal.msgError('获取停车场失败');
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
      listAlarm_order(params).then(response => {
        this.parking_lotList = response.rows;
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
      // 仅向后端传递指定字段，并将 eventReportTime 拆分为 startTime / endTime
      const keys = ['xiaoquName', 'lotName', 'spaceCode', 'eventType', 'eventId'];
      const params = {};
      keys.forEach(k => {
        const v = this.queryParams[k];
        if (v !== undefined && v !== null && v !== '') {
          params[k] = v;
        }
      });
      // 处理时间范围：option.vue 已设置 value-format 为 'yyyy-MM-dd HH:mm:ss'
      const range = this.queryParams.eventReportTime || (searchData && searchData.eventReportTime);
      if (Array.isArray(range) && range.length === 2) {
        params.startTime = range[0];
        params.endTime = range[1];
      } else if (typeof range === 'string' && range) {
        // 兼容字符串形式（如 'start 至 end' 或 'start - end'）
        const parts = range
          .split(/至|-|~|,| to /)
          .map(s => s && s.trim())
          .filter(Boolean);
        if (parts.length >= 2) {
          params.startTime = parts[0];
          params.endTime = parts[1];
        }
      }
      this.getList(params);
    },
    /** 处理 Option 组件的重置事件 */
    handleRest() {
      // 清空所有搜索条件
      this.options.forEach(option => {
        this.queryParams[option.value] = undefined;
      });
      // 同时清空拆分后的时间字段
      this.queryParams.startTime = undefined;
      this.queryParams.endTime = undefined;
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
      const id = row.eventId || this.ids;
      getAlarm_orderById(id)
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
      this.download(
        'parking/parking_lot/export',
        {
          ...this.queryParams,
        },
        `停车场管理.xlsx`
      );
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
  },
};
</script>
