<template>
  <div class="parking-data-table">
    <div style="margin-bottom: 10px;" v-if="buttons && buttons.length > 0">
      <el-button
        v-for="button in buttons"
        :key="button.value"
        :icon="button.icon"
        :plain="button.plain"
        :type="button.type || 'primary'"
        @click="handleButtonClick(button)"
        v-hasPermi="button.permission"
        :disabled="button.disabled"
      >{{ button.label }}</el-button>
    </div>
    <el-table v-loading="loading" :data="tableData" @selection-change="handleSelectionChange">
      <!-- 多选列 -->

      <!-- <el-table-column v-if="showSelection" type="selection" width="55" align="center" /> -->

      <!-- 动态列 -->
      <el-table-column
        v-for="(column, colIndex) in columns"
        :key="(column.prop || column.label || 'col') + '_' + colIndex"
        :label="column.label"
        :prop="column.prop"
        :align="column.align || 'center'"
        :width="column.width"
        :min-width="column.minWidth"
        :fixed="column.fixed"
        :formatter="column.formatter"
      >
        <template slot-scope="scope">
          <!-- 允许父组件通过具名插槽自定义单元格：slot 名称为 column-<prop> -->
          <slot
            :name="'column-' + (column.prop || '')"
            :row="scope.row"
            :index="scope.$index"
            :column="column"
          >
            {{
            column.formatter
            ? column.formatter(
            scope.row,
            column,
            scope.row[column.prop],
            scope.$index
            )
            : scope.row[column.prop]
            }}
          </slot>
        </template>
      </el-table-column>

      <!-- 操作列 -->
      <el-table-column
        v-if="showOperations"
        label="操作"
        align="center"
        class-name="small-padding fixed-width"
        :width="operationWidth"
      >
        <template slot-scope="scope">
          <slot name="operations" :row="scope.row" :index="scope.$index"></slot>
          <el-button
            v-if="permission.edit !== true"
            size="mini"
            type="text"
            @click="handleClick(scope.row, 'edit')"
            v-hasPermi="[permission.edit]"
          >修改</el-button>
          <el-button
            v-if="permission.edit !== true"
            size="mini"
            type="text"
            @click="handleClick(scope.row, 'delete')"
            v-hasPermi="[permission.delete]"
            style="color: #f56c6c;"
          >删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页组件 -->
    <pagination
      v-if="showPagination && total > 0"
      :total="total"
      :page.sync="currentPage"
      :limit.sync="pageSize"
      @pagination="handlePagination"
    />
    <!-- 添加或修改对话框 -->
    <FormDialog
      v-if="formFields && formFields.length > 0"
      :title="formDialogData.dialogTitle || '表单'"
      :visible.sync="formDialogData.dialogVisible"
      :form-fields="formFields"
      :value="dialogForm"
      :rules="formRules"
      :mode="formDialogData.dialogMode || 'edit'"
      @save="handleDialogSave"
      :options="options"
      @cancel="handleDialogCancel"
      @close="handleDialogCancel"
      @input="handleFormInput"
      @select-open="handleSelectOpen"
      @field-change="handleFieldChange"
    />
  </div>
</template>

<script>
import Pagination from '@/components/Pagination';
import FormDialog from '../components/formDialog.vue';
export default {
  name: 'ParkingDataTable',
  components: {
    Pagination,
    FormDialog,
  },
  props: {
    permission: {
      type: Object,
      default: () => {},
    },
    options: {
      type: Array,
      default: () => [],
    },
    formDialogData: {
      type: Object,
      default: () => ({}),
    },
    // 表单字段配置（用于对话框）
    formFields: {
      type: Array,
      default: () => [],
    },
    // 表单验证规则（用于对话框）
    formRules: {
      type: Object,
      default: () => ({}),
    },
    // 对话框表单数据
    dialogForm: {
      type: Object,
      default: () => ({}),
    },
    buttons: {
      type: Array,
      default: () => [],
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
    // 表格列配置
    columns: {
      type: Array,
      required: true,
      default: () => [],
    },
    // 是否显示多选列
    showSelection: {
      type: Boolean,
      default: true,
    },
    // 是否显示操作列
    showOperations: {
      type: Boolean,
      default: true,
    },
    // 操作列宽度
    operationWidth: {
      type: [String, Number],
      default: 150,
    },

    // 是否显示分页
    showPagination: {
      type: Boolean,
      default: true,
    },
    // 总条数
    total: {
      type: Number,
      default: 0,
    },
    // 当前页码
    currentPage: {
      type: Number,
      default: 1,
    },
    // 每页显示数量
    pageSize: {
      type: Number,
      default: 10,
    },
  },
  data() {
    return {};
  },

  methods: {
    handleSelectOpen(field) {
      console.log('datatable', field);

      this.$emit('select-open', field);
    },
    handleFieldChange(field) {
      console.log(field);

      this.$emit('field-change', field);
    },
    // 处理选择变化
    handleSelectionChange(selection) {
      this.$emit('selection-change', selection);
    },

    // 处理分页
    handlePagination(data) {
      this.$emit('pagination', data);
    },
    // 处理按钮点击
    handleButtonClick(button) {
      // 触发事件通知父组件（对于不需要弹窗的按钮，如导入、导出等）
      this.$emit('button-click', button);
    },

    // 处理删除
    handleDelete(row) {
      this.$emit('delete', row);
    },
    // 处理编辑
    handleEdit(row) {
      // 触发事件通知父组件
      this.$emit('edit', row);
    },
    // 处理点击
    handleClick(row, type) {
      this.$emit(type, row);
    },
    // 处理表单输入变化
    handleFormInput(formData) {
      this.$emit('update:dialogForm', formData);
    },
    // 处理对话框保存
    handleDialogSave(formData) {
      // 接收 FormDialog 传递的表单数据，并传递给父组件
      // 如果 FormDialog 传递了数据，使用它；否则使用 dialogForm
      const data = formData || this.dialogForm;
      this.$emit('dialog-save', data);
    },
    // 处理对话框取消
    handleDialogCancel() {
      // 关闭对话框
      if (this.formDialogData) {
        this.formDialogData.dialogVisible = false;
      }
      this.$emit('dialog-cancel');
    },
  },
};
</script>

<style scoped>
.parking-data-table {
  width: 100%;
}
</style>
