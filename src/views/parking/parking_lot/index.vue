<template>
  <div class="app-container">
    <Option :options="options" @search="handleSearch" @rest="handleRest" @select-open="handleSelectOpen"
      @field-change="handleFieldChange" :permission="permission" />
    <DataTable :table-data="parking_lotList" :loading="loading" :columns="tableColumns" :total="total"
      :current-page="queryParams.pageNum" :page-size="queryParams.pageSize" @selection-change="handleSelectionChange"
      @edit="handleUpdate" :dialog-form="form" @delete="handleDelete" @pagination="handlePagination"
      @button-click="handleButtonClick" :buttons="buttons" :form-fields="formFields" :form-rules="rules"
      :options="options" @dialog-save="handleDialogSave" @dialog-cancel="handleDialogCancel"
      :form-dialog-data="formDialogData" :permission="permission" @select-open="handleSelectOpen"
      @field-change="handleFieldChange">
      <!-- 序号列：使用内置索引（scope.$index 从 0 开始，+1 显示） -->
      <template slot="column-_index" slot-scope="{ index }">{{ index + 1 }}</template>
      <template slot="operations" slot-scope="{ row }">
        <el-button size="mini" type="text" @click="handleCheck(row)"
          v-hasPermi="['parking:parking_lot:check']">查看</el-button>
      </template>
    </DataTable>
  </div>
</template>

<script>
import {
  listParking_lot,
  getParking_lot,
  delParking_lot,
  addParking_lot,
  updateParking_lot,
  getPianquList,
  getParking_lotList,
} from '@/api/parking/parking_lot';
import Option from '../components/option.vue';
import DataTable from '../components/dataTable.vue';

export default {
  name: 'Parking_lot',
  components: {
    Option,
    DataTable,
  },
  data() {
    return {
      permission: {
        query: 'parking:parking_lot:query',
        edit: 'parking:parking_lot:edit',
        delete: 'parking:parking_lot:remove',
      },
      options: [
        {
          value: 'pType',
          label: '停车场类型',
          type: 'select',
          optionsValue: [
            { label: '小区停车场', value: 1 },
            { label: '商业停车场', value: 2 },
            { label: '道路停车场', value: 3 },
            { label: '单位停车场', value: 4 },
          ],
        },
        {
          value: 'pPianquId',
          label: '片区',
          type: 'select',
          optionsValue: [],
        },
        {
          value: 'pJiequId',
          label: '居民区/街区',
          type: 'select',
          optionsValue: [],
        },
        {
          value: 'pXiaoquId',
          label: '小区',
          type: 'select',
          optionsValue: [],
        },
        {
          value: 'pWuyeFzr',
          label: '停车场名称',
          type: 'select',
          optionsValue: [],
        },
      ],
      // 表格列配置
      tableColumns: [
        { label: '序号', prop: '_index', align: 'center' },
        { label: '停车场名称', prop: 'pName', align: 'center' },
        { label: '停车场类型', prop: 'pTypeName', align: 'center' },
        { label: '片区', prop: 'pPianquName', align: 'center' },
        { label: '居民区/街区', prop: 'pJiequName', align: 'center' },
        { label: '小区', prop: 'pXiaoquName', align: 'center' },
        { label: '负责人联系方式', prop: 'pFzrPhone', align: 'center' },
        { label: '联网车位数量', prop: 'pSpaceCount', align: 'center' },
        { label: '监控数量', prop: 'pMonitorCount', align: 'center' },
        { label: '地磁数量', prop: 'pGeomagnetismCount', align: 'center' },
      ],
      buttons: [
        {
          value: 'add',
          label: '新增',
          icon: 'el-icon-plus',
          permission: ['parking:parking_lot:add'],
        },
        {
          value: 'import',
          label: '导入',
          icon: 'el-icon-upload',
          plain: true,
          permission: ['parking:parking_lot:remove'],
        },
        {
          value: 'export',
          label: '导出',
          icon: 'el-icon-download',
          plain: true,
          permission: ['parking:parking_lot:export'],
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
          label: '停车场名称',
          prop: 'pName',
          type: 'input',
          placeholder: '请输入停车场名称',
          span: 12,
          required: true,
        },
        {
          label: '停车场类型',
          prop: 'pTypeName',
          type: 'select',
          placeholder: '请选择停车场类型',
          span: 12,
          required: true,
          optionsValue: [
            { label: '小区停车场', value: 1 },
            { label: '商业停车场', value: 2 },
            { label: '道路停车场', value: 3 },
            { label: '单位停车场', value: 4 },
          ],
        },
        {
          label: '片区',
          prop: 'pPianquId',
          type: 'select',
          placeholder: '请选择片区',
          span: 12,
          required: true,
        },
        {
          label: '居民区/街区',
          prop: 'pJiequId',
          type: 'select',
          placeholder: '请选择居民区/街区',
          span: 12,
          required: true,
        },
        {
          label: '小区',
          prop: 'pXiaoquId',
          type: 'select',
          placeholder: '请输入小区',
          span: 12,
          required: true,
        },
        {
          label: '经度',
          prop: 'pLongitude',
          type: 'input',
          placeholder: ' 请输入经度',
          span: 12,
          required: true,
        },
        {
          label: '纬度',
          prop: 'pLatitude',
          type: 'input',
          placeholder: ' 请输入纬度',
          span: 12,
          required: true,
        },

        {
          label: '负责人联系方式',
          prop: 'pFzrPhone',
          type: 'phone',
          placeholder: '请输入负责人联系方式',
          span: 12,
          required: true,
        },
        {
          label: '车位数量',
          prop: 'pSpaceCount',
          type: 'input',
          placeholder: '0',
          disabled: true,
          span: 12,
        },
        {
          label: '小区地址',
          prop: 'pAddress',
          type: 'input',
          placeholder: ' ',
          span: 12,
          disabled: true,
        },
        {
          label: '监控数量',
          prop: 'pMonitorCount',
          type: 'input',
          placeholder: '0',
          disabled: true,
          span: 12,
        },
        {
          label: '地磁数量',
          prop: 'pGeomagnetismCount',
          type: 'input',
          placeholder: ' 0',
          disabled: true,
          span: 12,
        },
        {
          label: '联网车位数量',
          prop: 'pSpaceCount',
          type: 'input',
          placeholder: '0',
          disabled: true,
          span: 12,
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
    // Ensure a select field can display its label even when options are not fully loaded yet.
    // This keeps `form[prop]` as id, but adds `{label, value}` into the options list for display.
    ensureFormSelectOption(prop, value, label) {
      if (value == null || value === '') return;
      const valueStr = String(value);
      const field = this.formFields.find(f => f.prop === prop);
      if (!field) return;
      const options = Array.isArray(field.optionsValue) ? field.optionsValue : [];
      const exists = options.some(opt => opt && String(opt.value) === valueStr);
      if (exists) return;
      const displayLabel = label != null && label !== '' ? String(label) : valueStr;
      this.$set(field, 'optionsValue', [{ label: displayLabel, value: valueStr }, ...options]);
    },
    // Normalize these three id fields to string so they match `<el-option :value>` types.
    normalizeRegionIdsToString() {
      if (!this.form) return;
      ['pPianquId', 'pJiequId', 'pXiaoquId'].forEach(key => {
        if (this.form[key] != null) {
          this.form[key] = String(this.form[key]);
        }
      });
    },
    // 工具方法：给表单字段设置 optionsValue
    setFormFieldOptions(prop, options) {
      const field = this.formFields.find(f => f.prop === prop);
      if (field) {
        this.$set(field, 'optionsValue', Array.isArray(options) ? options : []);
      }
    },
    // 表单弹窗 - 加载片区列表（optionsValue 的 value 统一用字符串 id）
    async loadFormPianquOptions(rootId = 100) {
      try {
        const res = await getPianquList(rootId);
        const list = Array.isArray(res && res.data) ? res.data : [];
        const mapped = list.map(item => ({
          label: item.deptName,
          value: String(
            item.deptId != null ? item.deptId : item.id != null ? item.id : item.deptName
          ),
        }));
        this.setFormFieldOptions('pPianquId', mapped);
        this.ensureFormSelectOption('pPianquId', this.form && this.form.pPianquId, this.form && this.form.pPianquName);
      } catch (e) {
        console.error('加载片区列表失败:', e);
      }
    },
    // 表单弹窗 - 加载街区列表
    async loadFormJiequOptions(parentId) {
      if (!parentId) {
        this.setFormFieldOptions('pJiequId', []);
        return;
      }
      try {
        const res = await getPianquList(parentId);
        const list = Array.isArray(res && res.data) ? res.data : [];
        console.log(list, 'list');

        const mapped = list.map(item => ({
          label: item.deptName,
          value: String(
            item.deptId != null ? item.deptId : item.id != null ? item.id : item.deptName
          ),
        }));
        this.setFormFieldOptions('pJiequId', mapped);
        this.ensureFormSelectOption('pJiequId', this.form && this.form.pJiequId, this.form && this.form.pJiequName);
      } catch (e) {
        console.error('加载居民区/街区列表失败:', e);
      }
    },
    // 表单弹窗 - 加载小区列表
    async loadFormXiaoquOptions(parentId) {
      if (!parentId) {
        this.setFormFieldOptions('pXiaoquId', []);
        return;
      }
      try {
        const res = await getPianquList(parentId);
        const list = Array.isArray(res && res.data) ? res.data : [];
        const mapped = list.map(item => ({
          label: item.deptName,
          value: String(
            item.deptId != null ? item.deptId : item.id != null ? item.id : item.deptName
          ),
        }));
        this.setFormFieldOptions('pXiaoquId', mapped);
        this.ensureFormSelectOption('pXiaoquId', this.form && this.form.pXiaoquId, this.form && this.form.pXiaoquName);
      } catch (e) {
        console.error('加载小区列表失败:', e);
      }
    },
    // 下拉展开时按需加载远程选项
    handleSelectOpen(option) {
      console.log('parking', option);

      // 片区下拉：打开时动态获取
      if ((option && option.value === 'pPianquId') || option.prop === 'pPianquId') {
        // 可根据需要替换为实际根节点 id
        getPianquList(100)
          .then(res => {
            const list = Array.isArray(res && res.data) ? res.data : [];
            const mapped = list.map(item => ({
              label: item.deptName,
              value: item.deptId != null ? item.deptId : item.id != null ? item.id : item.deptName,
            }));
            this.options.forEach(option => {
              if (option.value === 'pPianquId') {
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
      console.log('parking2', key, value);
      this.$set(this.queryParams, key, value);
      if (key === 'pPianquId') {
        getPianquList(value)
          .then(res => {
            const list = Array.isArray(res && res.data) ? res.data : [];
            console.log(list, 'list');

            const mapped = list.map(item => ({
              label: item.deptName,
              value: item.deptId != null ? item.deptId : item.id != null ? item.id : item.deptName,
            }));
            console.log(mapped, 'mapped');

            this.options.forEach(option => {
              if (option.value === 'pJiequId') {
                option.optionsValue = mapped;
              }
            });
            this.formFields.forEach(field => {
              if (field.prop === 'pJiequId') {
                field.optionsValue = mapped;
              }
            });
          })
          .catch(() => {
            this.$modal.msgError('获取街区失败');
          });
      }
      if (key === 'pJiequId') {
        getPianquList(value)
          .then(res => {
            const list = Array.isArray(res && res.data) ? res.data : [];
            const mapped = list.map(item => ({
              label: item.deptName,
              value: item.deptId != null ? item.deptId : item.id != null ? item.id : item.deptName,
            }));
            this.options.forEach(option => {
              if (option.value === 'pXiaoquId') {
                option.optionsValue = mapped;
              }
            });
            this.formFields.forEach(field => {
              if (field.prop === 'pXiaoquId') {
                field.optionsValue = mapped;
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
            this.formFields.forEach(field => {
              if (field.prop === 'pWuyeFzr') {
                field.optionsValue = mapped;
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
      listParking_lot(params).then(response => {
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
      // 合并搜索条件到查询参数

      this.getList(searchData);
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
      const id = row.id || this.ids;
      getParking_lot(id)
        .then(response => {
          // 将数据绑定到 form 对象
          this.form = { ...response.data };
          this.normalizeRegionIdsToString();
          // Pre-seed selected options so disabled selects show name immediately.
          this.ensureFormSelectOption('pPianquId', this.form.pPianquId, this.form.pPianquName);
          this.ensureFormSelectOption('pJiequId', this.form.pJiequId, this.form.pJiequName);
          this.ensureFormSelectOption('pXiaoquId', this.form.pXiaoquId, this.form.pXiaoquName);
          // 打开对话框，设置为查看模式
          this.formDialogData.dialogVisible = true;
          this.formDialogData.dialogMode = 'view';
          this.formDialogData.dialogTitle = '查看停车场信息';
          // Load cascade options to display labels (still submit ids)
          const { pPianquId, pJiequId } = this.form;
          this.setFormFieldOptions('pJiequId', []);
          this.setFormFieldOptions('pXiaoquId', []);
          this.loadFormPianquOptions(100).then(() => {
            if (pPianquId) {
              this.loadFormJiequOptions(pPianquId).then(() => {
                if (pJiequId) {
                  this.loadFormXiaoquOptions(pJiequId);
                }
              });
            }
          });
        })
        .catch(() => {
          // 如果获取失败，使用表格行数据
          this.form = { ...row };
          this.normalizeRegionIdsToString();
          this.ensureFormSelectOption('pPianquId', this.form.pPianquId, this.form.pPianquName);
          this.ensureFormSelectOption('pJiequId', this.form.pJiequId, this.form.pJiequName);
          this.ensureFormSelectOption('pXiaoquId', this.form.pXiaoquId, this.form.pXiaoquName);
          this.formDialogData.dialogVisible = true;
          this.formDialogData.dialogMode = 'view';
          this.formDialogData.dialogTitle = '查看停车场信息';
          const { pPianquId, pJiequId } = this.form;
          this.setFormFieldOptions('pJiequId', []);
          this.setFormFieldOptions('pXiaoquId', []);
          this.loadFormPianquOptions(100).then(() => {
            if (pPianquId) {
              this.loadFormJiequOptions(pPianquId).then(() => {
                if (pJiequId) {
                  this.loadFormXiaoquOptions(pJiequId);
                }
              });
            }
          });
        });
    },
    /** 新增按钮操作 - 由 dataTable 内部控制，这里保留用于其他逻辑 */
    handleAdd() {
      this.form = {};
      this.formDialogData.dialogVisible = true;
      this.formDialogData.dialogMode = 'add';
      this.formDialogData.dialogTitle = '添加停车场';
      // 初始化级联下拉：预先加载片区列表，清空下级
      this.loadFormPianquOptions(100);
      this.setFormFieldOptions('pJiequId', []);
      this.setFormFieldOptions('pXiaoquId', []);
    },
    /** 修改按钮操作 */
    handleUpdate(row) {
      // 获取完整数据
      const id = row.id || this.ids;
      getParking_lot(id)
        .then(response => {
          // 将数据绑定到 form 对象
          this.form = { ...response.data };
          // 将 id 字段统一转为字符串，保证与下拉选项 value 类型一致，匹配到正确的 label
          if (this.form.pPianquId != null) {
            this.form.pPianquId = String(this.form.pPianquId);
          }
          if (this.form.pJiequId != null) {
            this.form.pJiequId = String(this.form.pJiequId);
          }
          if (this.form.pXiaoquId != null) {
            this.form.pXiaoquId = String(this.form.pXiaoquId);
          }
          // 打开对话框
          this.formDialogData.dialogVisible = true;
          this.formDialogData.dialogMode = 'edit';
          this.formDialogData.dialogTitle = '修改停车场管理';
          // 根据已有值初始化级联下拉选项，确保下拉显示名称但提交使用 id
          const { pPianquId, pJiequId } = this.form;
          this.loadFormPianquOptions(100).then(() => {
            if (pPianquId) {
              this.loadFormJiequOptions(pPianquId).then(() => {
                if (pJiequId) {
                  this.loadFormXiaoquOptions(pJiequId);
                }
              });
            }
          });
        })
        .catch(() => {
          // 如果获取失败，使用表格行数据
          this.form = { ...row };
          this.formDialogData.dialogVisible = true;
          this.formDialogData.dialogMode = 'edit';
          this.formDialogData.dialogTitle = '修改停车场管理';
        });
    },
    /** 提交按钮 - 由 dialog-save 事件触发 */
    submitForm(formData) {
      // formData 是从 FormDialog 组件传递过来的表单数据
      const submitData = formData || this.form;
      switch (submitData.pTypeName) {
        case 1:
          submitData.pType = 1;
          submitData.pTypeName = '小区停车场';
          break;
        case 2:
          submitData.pType = 2;
          submitData.pTypeName = '商业停车场';
          break;
        case 3:
          submitData.pType = 3;
          submitData.pTypeName = '道路停车场';
          break;
        case 4:
          submitData.pType = 4;
          submitData.pTypeName = '单位停车场';
          break;
      }

      if (submitData.id != null) {
        // 修改操作
        updateParking_lot(submitData)
          .then(response => {
            this.$modal.msgSuccess('修改成功');
            this.formDialogData.dialogVisible = false;
            this.getList();
          })
          .catch(() => {
            this.$modal.msgError('修改失败');
          });
      } else {
        // 新增操作
        addParking_lot(submitData)
          .then(response => {
            this.$modal.msgSuccess('新增成功');
            this.formDialogData.dialogVisible = false;
            this.getList();
          })
          .catch(() => {
            this.$modal.msgError('新增失败');
          });
      }
    },
    /** 删除按钮操作 */
    handleDelete(row) {
      const ids = row.id;
      const pName = row.pName;
      this.$modal
        .confirm('是否确认删除停车场"' + pName + '"的数据项？')
        .then(() => {
          return delParking_lot(ids);
        })
        .then(() => {
          this.getList();
          this.$modal.msgSuccess('删除成功');
        })
        .catch(error => {
          // 如果是取消操作，不显示错误
          if (error !== 'cancel') {
            this.$modal.msgError('删除失败');
            console.error('删除失败:', error);
          }
        });
    },
    /** 导出按钮操作 */
    handleExport() {
      this.download('parking/parking_lot/export', {}, `停车场管理.xlsx`);
    },
    /** 处理表格顶部按钮点击 */
    handleButtonClick(button) {
      console.log(button.value);
      // 注意：新增(add)操作已由 dataTable 组件内部控制，这里只处理其他按钮
      switch (button.value) {
        case 'add':
          this.handleAdd();
          break;
        case 'import':
          this.$modal.msgInfo('导入功能待实现');
          break;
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
