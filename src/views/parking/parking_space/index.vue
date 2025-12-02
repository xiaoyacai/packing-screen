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
      @edit="handleUpdate"
      :dialog-form="form"
      @delete="handleDelete"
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
      <template slot="column-_index" slot-scope="{ index }">{{ index + 1 }}</template>
      <template slot="operations" slot-scope="{ row }">
        <el-button
          size="mini"
          type="text"
          @click="handleCheck(row)"
          v-hasPermi="['parking:parking_lot:check']"
        >查看</el-button>
      </template>
      <!-- 自定义列：关联相机ID 渲染为可点击链接 -->
      <template slot="column-monitorList" slot-scope="{ row }">
        <el-link
          type="primary"
          @click="handleMonitorClick(row)"
          v-for="item in row.monitorList"
          :key="item.id"
        >{{ item.mName }}</el-link>
      </template>
    </DataTable>
  </div>
</template>

<script>
import {
  listParking_space,
  delParking_space,
  addParking_space,
  updateParking_space,
  getPianquList,
  getParking_lotList,
  getParking_spaceList,
  listParking_lot,
} from '@/api/parking/parking_lot';
import Option from '../components/option.vue';
import DataTable from '../components/dataTable.vue';

export default {
  name: 'Parking_space',
  components: {
    Option,
    DataTable,
  },
  data() {
    return {
      permission: {
        query: 'parking:parking_space:query',
        edit: 'parking:parking_space:edit',
        delete: 'parking:parking_space:remove',
      },
      options: [
        {
          value: 'psLotTypeName',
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
          value: 'psPianquName',
          label: '片区',
          type: 'select',
          optionsValue: [],
        },
        {
          value: 'psJiequName',
          label: '居民区/街区',
          type: 'select',
          optionsValue: [],
        },
        {
          value: 'psXiaoquName',
          label: '小区',
          type: 'select',
          optionsValue: [],
        },
        {
          value: 'psLotName',
          label: '停车场名称',
          type: 'select',
          optionsValue: [],
        },
        // {
        //   value: 'pParkingLotId',
        //   label: '车位名称',
        //   placeholder: '请输入车位名称',
        //   type: 'input',
        // },
      ],
      // 表格列配置
      tableColumns: [
        { label: '序号', prop: '_index', align: 'center' },
        { label: '车位编号', prop: 'psCode', align: 'center' },
        { label: '停车场名称', prop: 'psLotName', align: 'center' },
        { label: '停车场类型', prop: 'psLotTypeName', align: 'center' },
        { label: '片区', prop: 'psPianquName', align: 'center' },
        { label: '居民区/街区', prop: 'psJiequName', align: 'center' },
        { label: '小区', prop: 'psXiaoquName', align: 'center' },
        { label: '关联相机ID', prop: 'monitorList', align: 'center' },
        { label: '地图编号', prop: 'psMapCode', align: 'center' },
        { label: '占用状态', prop: 'Occupystatus', align: 'center' },
        { label: '产权类型', prop: 'psPropertyName', align: 'center' },
      ],
      buttons: [
        {
          value: 'add',
          label: '新增',
          icon: 'el-icon-plus',
          permission: ['parking:parking_space:add'],
        },
        {
          value: 'import',
          label: '导入',
          icon: 'el-icon-upload',
          plain: true,
          permission: ['parking:parking_space:import'],
        },
        {
          value: 'export',
          label: '导出',
          icon: 'el-icon-download',
          plain: true,
          permission: ['parking:parking_space:export'],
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
          prop: 'psLotName',
          type: 'select',
          placeholder: '请输入停车场名称',
          span: 12,
          required: true,
          optionsValue: [],
        },
        {
          label: '停车场类型',
          prop: 'psLotTypeName',
          type: 'input',
          placeholder: ' ',
          span: 12,
          disabled: true,
        },
        {
          label: '片区',
          prop: 'psPianquName',
          type: 'input',
          disabled: true,
          placeholder: ' ',
          span: 12,
        },
        {
          label: '居民区/街区',
          prop: 'psJiequName',
          type: 'input',
          disabled: true,
          placeholder: ' ',
          span: 12,
        },
        {
          label: '小区',
          prop: 'psXiaoquName',
          type: 'input',
          disabled: true,
          placeholder: ' ',
          span: 12,
        },
        {
          label: '车位编号',
          prop: 'psCode',
          type: 'input',
          placeholder: '请输入车位编号 ',
          span: 12,
          required: true,
        },
        {
          label: '经度',
          prop: 'psLongitude',
          type: 'input',
          placeholder: ' 请输入经度',
          span: 12,
          required: true,
        },
        {
          label: '纬度',
          prop: 'psLatitude',
          type: 'input',
          placeholder: ' 请输入纬度',
          span: 12,
          required: true,
        },

        {
          label: '关联监控',
          prop: 'monitorList',
          type: 'select',
          placeholder: '请选择关联监控 ',
          span: 12,
          multiple: true,
          optionsValue: [],
        },
        {
          label: '关联地磁',
          prop: 'geomagnetismList',
          type: 'select',
          placeholder: '请选择关联地磁 ',
          span: 12,
          optionsValue: [],
        },
        {
          label: '地图编号',
          prop: 'psMapCode',
          type: 'input',
          placeholder: '请输入地图编号 ',
          required: true,
          span: 12,
        },
        {
          label: '产权类型',
          prop: 'psPropertyType',
          type: 'select',
          placeholder: '请选择产权类型 ',
          span: 12,
          required: true,
          optionsValue: [
            { label: '月租', value: 1 },
            { label: '临时', value: 2 },
            { label: '永久', value: 3 },
          ],
        },
        {
          label: '占用状态',
          prop: 'Occupystatus',
          type: 'input',
          placeholder: ' ',
          disabled: true,
          span: 12,
        },
        {
          label: '占用时长',
          prop: 'psOccupyTime',
          type: 'input',
          placeholder: ' ',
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
    handleMonitorClick(row) {
      // 可替换为实际跳转或弹窗逻辑
      const text = Array.isArray(row.monitorList)
        ? row.monitorList.join(',')
        : row.monitorList || '';
      this.$message.info(`点击关联相机ID：${text}`);
    },
    // 下拉展开时按需加载远程选项
    handleSelectOpen(option) {
      if (option && option.value === 'psPianquName') {
        getPianquList(100)
          .then(res => {
            const list = Array.isArray(res && res.data) ? res.data : [];
            const mapped = list.map(item => ({
              label: item.deptName,
              value: item.deptId != null ? item.deptId : item.id != null ? item.id : item.deptName,
            }));
            this.options.forEach(option => {
              if (option.value === 'psPianquName') {
                option.optionsValue = mapped;
              }
            });
          })
          .catch(() => {
            this.$modal.msgError('获取片区失败');
          });
      }
      //停车场下拉
      if ((option && option.prop === 'psLotName') || option.value === 'psLotName') {
        listParking_lot()
          .then(res => {
            const list = Array.isArray(res && res.rows) ? res.rows : [];

            const mapped = list.map(item => ({
              label: item.pName,
              value: item.id,
              psLotId: item.id,
              psLotType:
                item.pType != null
                  ? Number(item.pType)
                  : item.psLotType != null
                  ? Number(item.psLotType)
                  : undefined,
              // 额外携带用于联动回填的字段
              psLotTypeName: item.pTypeName || item.psLotTypeName || '',
              psPianquName: item.psPianquName || item.pPianquName || item.pianquName || '',
              psJiequName: item.psJiequName || item.pJiequName || item.jiequName || '',
              psXiaoquName: item.psXiaoquName || item.pXiaoquName || item.xiaoquName || '',
            }));
            this.options.forEach(option => {
              if (option.value === 'psLotName') {
                option.optionsValue = mapped;
              }
            });
            this.formFields.forEach(option => {
              if (option.prop === 'psLotName') {
                option.optionsValue = mapped;
              }
            });
          })
          .catch(() => {
            this.$modal.msgError('获取停车场失败');
          });
      }
    },
    // 接收子组件下拉变更，更新查询参数（如需即选即查可在此触发 getList）
    handleFieldChange({ key, value, selected }) {
      this.$set(this.queryParams, key, value);
      // 对话框联动：选择了“停车场名称”（psLotTypeName）后，回填类型/片区/街区
      if (key === 'psLotName') {
        const sel = Array.isArray(selected) ? selected[0] : selected;

        if (sel) {
          // 回填到对话框表单 this.form
          if (!this.form) this.form = {};
          // 保存选中的停车场 id，便于提交给后端
          this.$set(
            this.form,
            'psLotId',
            sel.psLotId != null ? sel.psLotId : sel.value != null ? sel.value : sel.id
          );
          // 回填类型名称（优先选项自带，其次从 optionsValue 反查）
          if (sel.psLotTypeName) {
            this.$set(this.form, 'psLotTypeName', sel.psLotTypeName);
          } else {
            const lotField = (this.formFields || []).find(f => f && f.prop === 'psLotName');
            const lotOpts =
              lotField && Array.isArray(lotField.optionsValue) ? lotField.optionsValue : [];
            const match =
              lotOpts.find(o => String(o.value) === String(sel.value)) ||
              lotOpts.find(o => String(o.label) === String(sel.label || sel.pName));
            this.$set(this.form, 'psLotTypeName', (match && match.psLotTypeName) || '');
          }
          this.$set(this.form, 'psPianquName', sel.psPianquName || '');
          this.$set(this.form, 'psJiequName', sel.psJiequName || '');
          this.$set(this.form, 'psXiaoquName', sel.psXiaoquName || '');
          this.$set(this.form, 'psLotName', sel.label || sel.pName || '');
        }
      }
      if (key === 'psPianquName') {
        getPianquList(value)
          .then(res => {
            const list = Array.isArray(res && res.data) ? res.data : [];
            const mapped = list.map(item => ({
              label: item.deptName,
              value: item.deptId != null ? item.deptId : item.id != null ? item.id : item.deptName,
            }));
            this.options.forEach(option => {
              if (option.value === 'psJiequName') {
                option.optionsValue = mapped;
              }
            });
          })
          .catch(() => {
            this.$modal.msgError('获取街区失败');
          });
      }
      if (key === 'psJiequName') {
        getPianquList(value)
          .then(res => {
            const list = Array.isArray(res && res.data) ? res.data : [];
            const mapped = list.map(item => ({
              label: item.deptName,
              value: item.deptId != null ? item.deptId : item.id != null ? item.id : item.deptName,
            }));
            this.options.forEach(option => {
              if (option.value === 'psXiaoquName') {
                option.optionsValue = mapped;
              }
            });
          })
          .catch(() => {
            this.$modal.msgError('获取街区失败');
          });
      }
    },

    /** 查询车位管理列表 */
    getList(data = {}) {
      this.loading = true;
      const params = {
        pageNum: this.queryParams.pageNum,
        pageSize: this.queryParams.pageSize,
        ...data,
      };
      listParking_space(params).then(response => {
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
      // 将前端字段映射为后端期望的查询字段
      const keyMap = {
        psLotName: 'psLotId',
        psLotTypeName: 'psLotType',
        psPianquName: 'psPianquId',
        psJiequName: 'psJiequId',
        psXiaoquName: 'psXiaoquId',
      };
      const params = {
        pageNum: this.queryParams.pageNum,
        pageSize: this.queryParams.pageSize,
      };
      Object.keys(searchData || {}).forEach(k => {
        const v = searchData[k];
        if (v === undefined || v === null || v === '') return;
        const mappedKey = keyMap[k] || k;
        params[mappedKey] = v;
      });
      this.getList(params);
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
      getParking_spaceList(id)
        .then(response => {
          // 将数据绑定到 form 对象
          this.form = { ...response.data };
          // 查看模式：产权类型显示名称
          this.$set(
            this.form,
            'psPropertyType',
            this.form.psPropertyName || this.form.psPropertyName
          );
          // 打开对话框，设置为查看模式
          this.formDialogData.dialogVisible = true;
          this.formDialogData.dialogMode = 'view';
          this.formDialogData.dialogTitle = '查看停车位信息';
        })
        .catch(() => {
          // 如果获取失败，使用表格行数据
          this.form = { ...row };
          this.formDialogData.dialogVisible = true;
          this.formDialogData.dialogMode = 'view';
          this.formDialogData.dialogTitle = '查看停车位信息';
        });
    },
    /** 新增按钮操作 - 由 dataTable 内部控制，这里保留用于其他逻辑 */
    handleAdd() {
      this.form = {};
      this.formDialogData.dialogVisible = true;
      this.formDialogData.dialogMode = 'add';
      this.formDialogData.dialogTitle = '新增车位';
    },
    /** 修改按钮操作 */
    handleUpdate(row) {
      // 获取完整数据
      const id = row.id || this.ids;
      getParking_spaceList(id)
        .then(response => {
          // 将数据绑定到 form 对象
          this.form = { ...response.data };
          this.$set(
            this.form,
            'psPropertyType',
            this.form.psPropertyName || this.form.psPropertyName
          );
          // 修改模式：确保下拉能正确显示名称 —— 预映射 psPropertyType 与 psPropertyName
          try {
            const propField = (this.formFields || []).find(f => f && f.prop === 'psPropertyType');
            const propOpts =
              propField && Array.isArray(propField.optionsValue) ? propField.optionsValue : [];
            if (propOpts.length > 0) {
              if (this.form.psPropertyType != null) {
                const m = propOpts.find(o => String(o.value) === String(this.form.psPropertyType));
                if (m) this.$set(this.form, 'psPropertyName', m.label);
              } else if (this.form.psPropertyName != null) {
                const m = propOpts.find(o => String(o.label) === String(this.form.psPropertyName));
                if (m) this.$set(this.form, 'psPropertyType', m.value);
              }
            }
          } catch (e) {}
          // 打开对话框
          this.formDialogData.dialogVisible = true;
          this.formDialogData.dialogMode = 'edit';
          this.formDialogData.dialogTitle = '修改车位';
        })
        .catch(() => {
          // 如果获取失败，使用表格行数据
          this.form = { ...row };
          this.formDialogData.dialogVisible = true;
          this.formDialogData.dialogMode = 'edit';
          this.formDialogData.dialogTitle = '修改车位';
        });
    },
    /** 提交按钮 - 由 dialog-save 事件触发 */
    submitForm(formData) {
      // formData 是从 FormDialog 组件传递过来的表单数据
      const submitData = formData || this.form;
      // 补充提交字段：psLotId、psPropertyName(label)、psPropertyType(value)
      try {
        // psLotId：直接从“停车场名称”下拉的 optionsValue 反查得到 id（不依赖表单是否存在 psLotId 字段）
        const lotField = (this.formFields || []).find(f => f && f.prop === 'psLotName');
        const lotOpts =
          lotField && Array.isArray(lotField.optionsValue) ? lotField.optionsValue : [];
        if (submitData && lotOpts.length > 0) {
          const lotMatch =
            lotOpts.find(o => String(o.value) === String(submitData.psLotName)) ||
            lotOpts.find(o => String(o.label) === String(submitData.psLotName));
          if (lotMatch && lotMatch.value != null) {
            submitData.psLotId = lotMatch.value;
            // 同步补充：停车场类型（值）
            if (lotMatch.psLotType != null) {
              submitData.psLotType = Number(lotMatch.psLotType);
            }
            // 同步补充：停车场类型（名称）
            if (lotMatch.psLotTypeName && !submitData.psLotTypeName) {
              submitData.psLotTypeName = lotMatch.psLotTypeName;
            }
          } else if (submitData.psLotName != null && !isNaN(Number(submitData.psLotName))) {
            // 兜底：若 psLotName 本身就是数值 id
            submitData.psLotId = Number(submitData.psLotName);
          }
        }
        // 若上面未能得到 psLotType，但已有 psLotTypeName，则通过名称反查代码
        if (submitData && submitData.psLotType == null && submitData.psLotTypeName) {
          const lotTypeMap = {
            小区停车场: 1,
            商业停车场: 2,
            道路停车场: 3,
            单位停车场: 4,
          };
          const typeCode = lotTypeMap[submitData.psLotTypeName];
          if (typeCode != null) {
            submitData.psLotType = typeCode;
          }
        }
        // 产权类型：由下拉 value 映射 label，提交两个字段（兼容 psPropertyType 或 psPropertyName 存储 value 的情况）
        const propField = (this.formFields || []).find(f => f && f.prop === 'psPropertyType');
        const propOpts =
          propField && Array.isArray(propField.optionsValue) ? propField.optionsValue : [];
        if (propOpts.length > 0 && submitData) {
          const val =
            submitData.psPropertyType != null
              ? submitData.psPropertyType
              : submitData.psPropertyName != null
              ? submitData.psPropertyName
              : null;
          if (val != null) {
            // 先按 value 匹配；若失败再按 label 匹配，兼容 psPropertyType 传入中文名称的情况
            const propMatch =
              propOpts.find(o => String(o.value) === String(val)) ||
              propOpts.find(o => String(o.label) === String(val));
            if (propMatch) {
              submitData.psPropertyType = propMatch.value;
              submitData.psPropertyName = propMatch.label;
            }
          }
        }
      } catch (e) {
        // 安静失败，不阻断提交
        console.warn('提交前映射补充失败：', e);
      }

      console.log(submitData);

      if (submitData.id != null) {
        // 修改操作
        updateParking_space(submitData)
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
        addParking_space(submitData)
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
      const pName = row.psCode;
      this.$modal
        .confirm('是否确认删除车位"' + pName + '"的数据项？')
        .then(() => {
          return delParking_space(ids);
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
      this.download(
        'parking/parking_space/export',
        {
          ...this.queryParams,
        },
        `车位管理.xlsx`
      );
    },
    /** 处理表格顶部按钮点击 */
    handleButtonClick(button) {
      // 注意：新增(add)操作已由 dataTable 组件内部控制，这里只处理其他按钮
      switch (button.value) {
        case 'add':
          this.handleAdd();
          break;
        case 'import':
          // TODO: 实现导入功能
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
