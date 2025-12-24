<template>
  <div class="app-container">
    <Option :options="options" @search="handleSearch" @rest="handleRest" @select-open="handleSelectOpen"
      @field-change="handleFieldChange" :permission="permission" />
    <DataTable :table-data="parking_lotList" @edit="handleUpdate" :loading="loading" :columns="tableColumns"
      :total="total" :current-page="queryParams.pageNum" :page-size="queryParams.pageSize"
      @selection-change="handleSelectionChange" :dialog-form="form" @pagination="handlePagination"
      @button-click="handleButtonClick" :buttons="buttons" :form-fields="formFields" :form-rules="rules"
      :options="options" @dialog-save="handleDialogSave" @dialog-cancel="handleDialogCancel"
      :form-dialog-data="formDialogData" :permission="permission" @select-open="handleSelectOpen"
      @field-change="handleFieldChange">
      <template slot="operations" slot-scope="{ row }">
        <el-button size="mini" type="text" @click="handleCheck(row)"
          v-hasPermi="['parking:parking_xiaoqu:check']">查看</el-button>
      </template>
      <!-- 序号列：使用表格自带 index（scope.$index 从 0 开始，+1 显示） -->
      <template slot="column-_index" slot-scope="{ index }">{{ index + 1 }}</template>
    </DataTable>
  </div>
</template>

<script>
import {
  getXiaoquList,
  addCommunity,
  getPianquList,
  getXiaoquById,
  listUsers, updateCommunity
} from '@/api/parking/parking_lot';
import Option from '../components/option.vue';
import DataTable from '../components/dataTable.vue';

const MOCK_COMMUNITY_ROWS = [
  {
    id: 10001,
    deptId: 10001,
    deptName: '阳光花园',
    pianquName: '东片区',
    jiequName: '幸福街区',
    address: '幸福路 88 号',
    spaceCount: 360,
    carCount: 298,
    gateCount: 4,
    monitorCount: 36,
    geomagnetismCount: 120,
  },
  {
    id: 10002,
    deptId: 10002,
    deptName: '锦绣华庭',
    pianquName: '东片区',
    jiequName: '春风街区',
    address: '春风大道 18 号',
    spaceCount: 520,
    carCount: 487,
    gateCount: 6,
    monitorCount: 48,
    geomagnetismCount: 210,
  },
  {
    id: 10003,
    deptId: 10003,
    deptName: '滨河名苑',
    pianquName: '西片区',
    jiequName: '滨河街区',
    address: '滨河路 66 号',
    spaceCount: 280,
    carCount: 243,
    gateCount: 3,
    monitorCount: 28,
    geomagnetismCount: 96,
  },
  {
    id: 10004,
    deptId: 10004,
    deptName: '紫荆雅居',
    pianquName: '南片区',
    jiequName: '紫荆街区',
    address: '紫荆路 102 号',
    spaceCount: 410,
    carCount: 355,
    gateCount: 5,
    monitorCount: 42,
    geomagnetismCount: 156,
  },
  {
    id: 10005,
    deptId: 10005,
    deptName: '云栖小镇',
    pianquName: '北片区',
    jiequName: '云栖街区',
    address: '云栖路 9 号',
    spaceCount: 190,
    carCount: 168,
    gateCount: 2,
    monitorCount: 20,
    geomagnetismCount: 72,
  },
  {
    id: 10006,
    deptId: 10006,
    deptName: '星河湾',
    pianquName: '西片区',
    jiequName: '星河街区',
    address: '星河路 1 号',
    spaceCount: 600,
    carCount: 572,
    gateCount: 7,
    monitorCount: 56,
    geomagnetismCount: 260,
  },
];

export default {
  name: 'Parking_lot',
  components: {
    Option,
    DataTable,
  },
  data() {
    return {
      permission: {
        query: 'parking:parking_xiaoqu:query',
        edit: 'parking: parking_xiaoqu: edit',
        delete: true,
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
      ],
      // 表格列配置
      tableColumns: [
        { label: '序号', prop: '_index', align: 'center', width: 60 },
        { label: '小区', prop: 'deptName', align: 'center' },
        { label: '片区', prop: 'pianquName', align: 'center' },
        { label: '居民区/街区', prop: 'jiequName', align: 'center' },
        { label: '地址', prop: 'address', align: 'center' },
        { label: '车位总数', prop: 'carCount', align: 'center' },
        { label: '联网车位数', prop: 'spaceCount', align: 'center' },
        { label: '道闸数量', prop: 'gateCount', align: 'center' },
        { label: '监控数量', prop: 'monitorCount', align: 'center' },
        { label: '地磁数量', prop: 'geomagnetismCount', align: 'center' },
        { label: '登记车辆数', prop: 'carCount', align: 'center' },
      ],
      buttons: [
        {
          value: 'export',
          label: '导出',
          icon: 'el-icon-download',
          plain: true,
          permission: ['parking:parking_xiaoqu:export'],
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
      // Mock mode: set `?mock=1` to force, otherwise only used in non-production when API fails/empty
      mockMode: false,
      // 表单字段配置
      formFields: [
        {
          label: '片区',
          prop: 'pianquName',
          type: 'select',
          placeholder: ' ',
          span: 12,
          required: true,
          optionsValue: [],
        },
        {
          label: '居民区/街区',
          prop: 'jiequName',
          type: 'select',
          placeholder: ' ',
          span: 12,
          required: true,
          optionsValue: [],
        },
        {
          label: '小区',
          prop: 'deptName',
          type: 'input',
          placeholder: ' ',
          span: 12,
          required: true,
          optionsValue: [],
        },

        {
          label: '小区地址',
          prop: 'areaData',
          type: 'input',
          placeholder: '  ',
          span: 12,
          required: true,
        },
        {
          label: '车位总数',
          prop: 'carCount',
          type: 'input',
          placeholder: '  ',
          span: 12,
          required: true,
        },
        {
          label: '联网车辆数',
          prop: 'spaceCount',
          type: 'input',
          placeholder: ' ',
          span: 12,
          required: true,
        },
        {
          label: '道闸数量',
          prop: 'gateCount',
          type: 'input',
          placeholder: '0',
          disabled: true,
          span: 12,
        },
        {
          label: '登记车辆数',
          prop: ' registerCount',
          type: 'input',
          placeholder: ' 0',
          disabled: true,
          span: 12,
          required: false,
        },
        {
          label: '监控数量',
          prop: 'monitorCount',
          type: 'input',
          placeholder: '0',
          disabled: true,
          span: 12,
        },
        {
          label: '地磁数量',
          prop: 'geomagnetismCount',
          type: 'input',
          placeholder: ' 0',
          disabled: true,
          span: 12,
        },

        {
          label: '物业负责人姓名',
          prop: 'leader',
          type: 'select',
          placeholder: '  ',
          span: 12,
          required: true,
          optionsValue: [],
        },
        {
          label: '手机号',
          prop: 'phone',
          type: 'input',
          placeholder: '  ',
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
    try {
      const search = (window && window.location && window.location.search) || '';
      this.mockMode = /(?:\?|&)mock=1(?:&|$)/.test(search);
    } catch (e) {
      this.mockMode = false;
    }
    this.getList();
  },
  methods: {
    getMockList(params) {
      const pageNum = Number(params && params.pageNum) || 1;
      const pageSize = Number(params && params.pageSize) || 10;
      const start = (pageNum - 1) * pageSize;
      const end = start + pageSize;
      return {
        rows: MOCK_COMMUNITY_ROWS.slice(start, end),
        total: MOCK_COMMUNITY_ROWS.length,
      };
    },
    // 下拉展开时按需加载远程选项
    handleSelectOpen(option) {
      // 片区下拉：打开时动态获取
      if ((option && option.value === 'pianquName') || option.prop === 'pianquName') {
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
            this.formFields.forEach(field => {
              if (field.prop === 'pianquName') {
                field.optionsValue = mapped;
              }
            });
          })
          .catch(() => {
            this.$modal.msgError('获取片区失败');
          });
      }
      // 物业负责人：打开时拉取用户列表
      if ((option && option.value === 'leader') || option.prop === 'leader') {
        const params = { pageNum: 1, pageSize: 20 };
        listUsers(params)
          .then(res => {
            const list = Array.isArray(res && res.rows)
              ? res.rows
              : Array.isArray(res && res.data && res.data.rows)
                ? res.data.rows
                : [];
            const mapped = list.map(item => ({
              label: item.nickName || item.userName || String(item.userId),
              value: item.userId,
            }));
            // 写入到表单字段配置（弹窗用）
            this.formFields.forEach(field => {
              if (field.prop === 'leader') {
                field.optionsValue = mapped;
              }
            });
          })
          .catch(() => {
            this.$modal && this.$modal.msgError && this.$modal.msgError('获取负责人列表失败');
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
            this.formFields.forEach(formFields => {
              if (formFields.prop === 'jiequName') {
                formFields.optionsValue = mapped;
              }
            });
          })
          .catch(() => {
            this.$modal.msgError('获取街区失败');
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

      // Force mock via `?mock=1`
      if (this.mockMode) {
        const mock = this.getMockList(params);
        this.parking_lotList = mock.rows;
        this.total = mock.total;
        this.loading = false;
        return;
      }

      getXiaoquList(params)
        .then(response => {
          const rows = Array.isArray(response && response.rows) ? response.rows : [];
          const total = Number(response && response.total) || rows.length || 0;

          // In dev, if API returns empty, show mock data for easier UI development.
          const shouldFallbackToMock =
            process.env.NODE_ENV !== 'production' && (!rows || rows.length === 0);
          if (shouldFallbackToMock) {
            const mock = this.getMockList(params);
            this.parking_lotList = mock.rows;
            this.total = mock.total;
          } else {
            this.parking_lotList = rows;
            this.total = total;
          }
        })
        .catch(err => {
          const shouldFallbackToMock = process.env.NODE_ENV !== 'production';
          if (shouldFallbackToMock) {
            const mock = this.getMockList(params);
            this.parking_lotList = mock.rows;
            this.total = mock.total;
          } else {
            this.parking_lotList = [];
            this.total = 0;
          }
          // Keep console for debugging; avoid blocking UI
          // eslint-disable-next-line no-console
          console.error('getXiaoquList failed:', err);
        })
        .finally(() => {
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
      console.log('searchData', searchData);

      // 将字段名从 *Name 映射为 *Id 再查询（仅对本次查询生效）
      const { pianquName, jiequName, ...rest } = searchData || {};
      const mapped = {
        ...rest,
        ...(pianquName !== undefined ? { pianquId: pianquName } : {}),
        ...(jiequName !== undefined ? { jiequId: jiequName } : {}),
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
      // 获取完整数据
      const id = row.deptId || this.ids;
      getXiaoquById(id)
        .then(response => {
          // 将数据绑定到 form 对象
          this.form = { ...response.data };
          // 打开对话框，设置为查看模式
          this.formDialogData.dialogVisible = true;
          this.formDialogData.dialogMode = 'view';
          this.formDialogData.dialogTitle = '查看小区信息';
        })
        .catch(() => {
          // 如果获取失败，使用表格行数据
          this.form = { ...row };
          this.formDialogData.dialogVisible = true;
          this.formDialogData.dialogMode = 'view';
          this.formDialogData.dialogTitle = '查看小区信息';
        });
    },

    /** 导出按钮操作 */
    handleExport() {
      this.download('parking/parking_xiaoqu/export', {}, `小区管理.xlsx`);
    },
    /** 编辑按钮操作 */
    handleUpdate(row) {
      // 获取完整数据
      const id = row.deptId || this.ids;
      getXiaoquById(id)
        .then(response => {
          // 将数据绑定到 form 对象并回显到表单
          const data = response.data || {};

          // 按 formFields 字段回显数据 - 使用 ID 字段用于提交
          this.form = {
            pianquName: data.pianquId,           // 片区ID(用于提交)
            jiequName: data.jiequId,             // 居民区/街区ID(用于提交)
            deptName: data.deptName,             // 小区
            areaData: data.address,              // 小区地址
            carCount: data.carCount,             // 车位总数
            spaceCount: data.spaceCount,         // 联网车辆数
            gateCount: data.gateCount,           // 道闸数量
            registerCount: data.registerCount,   // 登记车辆数
            monitorCount: data.monitorCount,     // 监控数量
            geomagnetismCount: data.geomagnetismCount, // 地磁数量
            leader: data.fzrs && data.fzrs.length > 0 ? data.fzrs[0].userId : '', // 物业负责人
            phone: data.phone,                   // 手机号
            deptId: data.deptId,                 // 保存 ID 用于更新
          };

          // 打开对话框，设置为编辑模式
          this.formDialogData.dialogVisible = true;
          this.formDialogData.dialogMode = 'edit';
          this.formDialogData.dialogTitle = '修改小区信息';
        })
        .catch(() => {
          // 如果获取失败，使用表格行数据
          this.form = {
            pianquName: row.pianquId,
            jiequName: row.jiequId,
            deptName: row.deptName,
            areaData: row.address,
            carCount: row.carCount,
            spaceCount: row.spaceCount,
            gateCount: row.gateCount,
            registerCount: row.registerCount,
            monitorCount: row.monitorCount,
            geomagnetismCount: row.geomagnetismCount,
            leader: row.fzrs && row.fzrs.length > 0 ? row.fzrs[0].userId : '',
            phone: row.phone,
            deptId: row.deptId,
          };
          this.formDialogData.dialogVisible = true;
          this.formDialogData.dialogMode = 'edit';
          this.formDialogData.dialogTitle = '查看小区信息';
        });
    },
    /** 处理表格顶部按钮点击 */
    handleButtonClick(button) {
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
    /** 提交表单（新增/编辑） */
    async submitForm(payload) {


      try {
        // 基础校验：按 formFields 动态生成必填校验（仅校验 required 且未禁用的字段）
        const requiredFields = Array.isArray(this.formFields)
          ? this.formFields
            .filter(f => f && f.prop && f.required === true && f.disabled !== true)
            .map(f => ({ prop: f.prop, label: f.label, type: f.type }))
          : [];
        for (const field of requiredFields) {
          const value = payload[field.prop];
          const isEmpty = value === undefined || value === null || value === '';
          if (isEmpty) {
            const msg = field.type === 'select' ? `请选择${field.label}` : `请输入${field.label}`;
            this.$modal && this.$modal.msgWarning && this.$modal.msgWarning(msg);
            return;
          }
        }
        // 参数映射：将选择项名称字段映射为后端需要的 Id/Name 字段
        // 取出下拉 label（名称）
        const getLabelByValue = (propKey, value) => {
          if (value === undefined || value === null || value === '') return '';
          // 优先从 formFields 对应项的 optionsValue 里找
          const ff = Array.isArray(this.formFields)
            ? this.formFields.find(f => f && f.prop === propKey)
            : null;
          const list =
            (ff && Array.isArray(ff.optionsValue) && ff.optionsValue) ||
            // 其次从 options（顶部筛选）里找
            (Array.isArray(this.options)
              ? (this.options.find(o => o && o.value === propKey) || {}).optionsValue
              : []) ||
            [];
          const found = Array.isArray(list)
            ? list.find(item => String(item.value) === String(value))
            : null;
          return (found && found.label) || '';
        };
        const pianquIdVal = payload.pianquName;
        const jiequIdVal = payload.jiequName;
        const pianquNameLabel = getLabelByValue('pianquName', pianquIdVal);
        const jiequNameLabel = getLabelByValue('jiequName', jiequIdVal);
        const data = {
          // 选择项为级联：界面上使用的是 pianquName/jiequName/deptName 三个 select
          // 提交时映射为对应 Id 字段；若你的表单字段已经直接存的是 Id，可直接使用 payload 对应值
          parentId: payload.jiequName,
          deptName: payload.deptName,
          pianquId: pianquIdVal,
          pianquName: pianquNameLabel,
          jiequId: jiequIdVal,
          jiequName: jiequNameLabel,
          address: payload.areaData,
          carCount: payload.carCount,
          spaceCount: payload.spaceCount,
          gateCount: payload.gateCount,
          monitorCount: payload.monitorCount,
          geomagnetismCount: payload.geomagnetismCount,
          isXiaoqu: 1,
        };
        // 负责人 fzrs：使用下拉选择的 leader（单选/多选均兼容）
        const leaderValues = Array.isArray(payload.leader)
          ? payload.leader
          : payload.leader != null && payload.leader !== ''
            ? [payload.leader]
            : [];
        if (leaderValues.length > 0) {
          data.fzrs = leaderValues.map(id => ({
            userId: Number(id) || id,
          }));
        }
        if (this.formDialogData.dialogMode === 'add') {
          await addCommunity(data);
          this.$modal && this.$modal.msgSuccess && this.$modal.msgSuccess('新增成功');
        } else if (this.formDialogData.dialogMode === 'edit') {
          // 编辑模式：添加 deptId 用于更新
          data.deptId = payload.deptId;
          await updateCommunity(data);
          this.$modal && this.$modal.msgSuccess && this.$modal.msgSuccess('修改成功');
        }
        // 关闭弹窗并刷新列表
        this.formDialogData.dialogVisible = false;
        this.queryParams.pageNum = 1;
        this.getList();
      } catch (error) {
        console.error('提交失败', error);
        this.$modal && this.$modal.msgError && this.$modal.msgError('提交失败，请稍后重试');
      }
    },
  },
};
</script>
