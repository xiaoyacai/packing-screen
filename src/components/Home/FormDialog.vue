<template>
  <el-dialog
    :visible.sync="visible"
    :title="dialogTitle"
    width="600px"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    @close="handleClose"
    class="form-dialog"
  >
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="auto"
      label-position="top"
      class="form-content"
    >
      <el-row :gutter="20">
        <el-col v-for="field in formFields" :key="field.prop" :span="field.span || 24">
          <!-- 输入框 -->
          <el-form-item v-if="field.type === 'input'" :label="field.label" :prop="field.prop">
            <el-input
              v-model="formData[field.prop]"
              :placeholder="field.placeholder || `请输入${field.label}`"
              :disabled="field.disabled"
              :maxlength="field.maxlength"
              :show-word-limit="field.showWordLimit"
              clearable
            />
          </el-form-item>

          <!-- 数字输入框 -->
          <el-form-item v-else-if="field.type === 'number'" :label="field.label" :prop="field.prop">
            <el-input-number
              v-model="formData[field.prop]"
              :placeholder="field.placeholder || `请输入${field.label}`"
              :disabled="field.disabled"
              :min="field.min"
              :max="field.max"
              :step="field.step"
              :precision="field.precision"
              controls-position="right"
              style="width: 100%"
            />
          </el-form-item>

          <!-- 选择器 -->
          <el-form-item v-else-if="field.type === 'select'" :label="field.label" :prop="field.prop">
            <el-select
              v-model="formData[field.prop]"
              :placeholder="field.placeholder || `请选择${field.label}`"
              :disabled="field.disabled"
              :multiple="field.multiple"
              :clearable="field.clearable !== false"
              style="width: 100%"
            >
              <el-option
                v-for="option in field.options"
                :key="option.value"
                :label="option.label"
                :value="option.value"
              />
            </el-select>
          </el-form-item>

          <!-- 日期选择器 -->
          <el-form-item v-else-if="field.type === 'date'" :label="field.label" :prop="field.prop">
            <el-date-picker
              v-model="formData[field.prop]"
              :type="field.dateType || 'date'"
              :placeholder="field.placeholder || `请选择${field.label}`"
              :disabled="field.disabled"
              :format="field.format"
              :value-format="field.valueFormat"
              style="width: 100%"
            />
          </el-form-item>

          <!-- 时间选择器 -->
          <el-form-item v-else-if="field.type === 'time'" :label="field.label" :prop="field.prop">
            <el-time-picker
              v-model="formData[field.prop]"
              :placeholder="field.placeholder || `请选择${field.label}`"
              :disabled="field.disabled"
              :format="field.format"
              :value-format="field.valueFormat"
              style="width: 100%"
            />
          </el-form-item>

          <!-- 文本域 -->
          <el-form-item
            v-else-if="field.type === 'textarea'"
            :label="field.label"
            :prop="field.prop"
          >
            <el-input
              v-model="formData[field.prop]"
              type="textarea"
              :placeholder="field.placeholder || `请输入${field.label}`"
              :disabled="field.disabled"
              :rows="field.rows || 3"
              :maxlength="field.maxlength"
              :show-word-limit="field.showWordLimit"
            />
          </el-form-item>

          <!-- 开关 -->
          <el-form-item v-else-if="field.type === 'switch'" :label="field.label" :prop="field.prop">
            <el-switch
              v-model="formData[field.prop]"
              :disabled="field.disabled"
              :active-text="field.activeText"
              :inactive-text="field.inactiveText"
            />
          </el-form-item>

          <!-- 单选框组 -->
          <el-form-item v-else-if="field.type === 'radio'" :label="field.label" :prop="field.prop">
            <el-radio-group v-model="formData[field.prop]" :disabled="field.disabled">
              <el-radio
                v-for="option in field.options"
                :key="option.value"
                :label="option.value"
              >{{ option.label }}</el-radio>
            </el-radio-group>
          </el-form-item>

          <!-- 复选框组 -->
          <el-form-item
            v-else-if="field.type === 'checkbox'"
            :label="field.label"
            :prop="field.prop"
          >
            <el-checkbox-group v-model="formData[field.prop]" :disabled="field.disabled">
              <el-checkbox
                v-for="option in field.options"
                :key="option.value"
                :label="option.value"
              >{{ option.label }}</el-checkbox>
            </el-checkbox-group>
          </el-form-item>

          <!-- 自定义插槽 -->
          <el-form-item v-else-if="field.type === 'slot'" :label="field.label" :prop="field.prop">
            <slot
              :name="field.slotName"
              :field="field"
              :formData="formData"
              :updateFormData="updateFormData"
            />
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>

    <template slot="footer">
      <div class="dialog-footer">
        <el-button @click="handleCancel" type="default">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="handleSubmit">{{ submitText }}</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script>
export default {
  name: "FormDialog",
  props: {
    // 弹窗显示状态 - Vue 2 使用 value
    value: {
      type: Boolean,
      default: false,
    },
    // 弹窗标题
    title: {
      type: String,
      default: "新增",
    },
    // 表单字段配置
    fields: {
      type: Array,
      default: () => [],
    },
    // 表单数据
    formData: {
      type: Object,
      default: () => ({}),
    },
    // 表单验证规则
    rules: {
      type: Object,
      default: () => ({}),
    },
    // 提交按钮文本
    submitText: {
      type: String,
      default: "确定",
    },
    // 是否显示提交按钮加载状态
    submitLoading: {
      type: Boolean,
      default: false,
    },
    // 是否只读模式
    readonly: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      formDataInternal: {},
      formRules: {},
    };
  },
  computed: {
    visible: {
      get() {
        return this.value;
      },
      set(val) {
        this.$emit("input", val);
      },
    },
    dialogTitle() {
      return this.title;
    },
    formFields() {
      return this.fields.filter((field) => !field.hidden);
    },
  },
  watch: {
    value(newVal) {
      if (newVal) {
        this.$nextTick(() => {
          this.initFormData();
          this.initFormRules();
        });
      }
    },
    visible(newVal) {
      this.$emit("input", newVal);
    },
  },
  methods: {
    // 初始化表单数据
    initFormData() {
      // 清空现有数据
      Object.keys(this.formDataInternal).forEach((key) => {
        this.$delete(this.formDataInternal, key);
      });

      // 根据字段配置初始化数据
      this.formFields.forEach((field) => {
        const value =
          this.formData[field.prop] !== undefined
            ? this.formData[field.prop]
            : this.getDefaultValue(field);
        this.$set(this.formDataInternal, field.prop, value);
      });
    },
    // 获取字段默认值
    getDefaultValue(field) {
      if (field.defaultValue !== undefined) {
        return field.defaultValue;
      }

      switch (field.type) {
        case "number":
          return field.min || 0;
        case "switch":
          return false;
        case "checkbox":
          return [];
        case "select":
        case "radio":
          return field.multiple ? [] : "";
        default:
          return "";
      }
    },
    // 更新表单数据
    updateFormData(key, value) {
      this.$set(this.formDataInternal, key, value);
    },
    // 初始化表单验证规则
    initFormRules() {
      // 清空现有规则
      Object.keys(this.formRules).forEach((key) => {
        this.$delete(this.formRules, key);
      });

      // 根据字段配置和传入规则初始化
      this.formFields.forEach((field) => {
        if (field.rules || this.rules[field.prop]) {
          this.$set(
            this.formRules,
            field.prop,
            field.rules || this.rules[field.prop]
          );
        }
      });
    },
    // 事件处理
    async handleSubmit() {
      if (!this.$refs.formRef) return;

      try {
        await this.$refs.formRef.validate();
        this.$emit("submit", { ...this.formDataInternal });
      } catch (error) {
        console.warn("表单验证失败:", error);
      }
    },
    handleCancel() {
      this.$emit("cancel");
      this.handleClose();
    },
    handleClose() {
      this.visible = false;
      this.$emit("close");

      // 重置表单
      if (this.$refs.formRef) {
        this.$refs.formRef.resetFields();
      }
    },
  },
};
</script>

<style scoped>
.form-dialog {
  --dialog-border-radius: 8px;
}

::v-deep .el-dialog {
  border-radius: var(--dialog-border-radius);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12);
}

::v-deep .el-dialog__header {
  padding: 20px 24px 16px;
  border-bottom: 1px solid #f0f0f0;
  background: #fafafa;
  border-radius: var(--dialog-border-radius) var(--dialog-border-radius) 0 0;
}

::v-deep .el-dialog__title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

::v-deep .el-dialog__body {
  padding: 24px;
  max-height: 60vh;
  overflow-y: auto;
}

::v-deep .el-dialog__footer {
  padding: 16px 24px 20px;
  border-top: 1px solid #f0f0f0;
  background: #fafafa;
  border-radius: 0 0 var(--dialog-border-radius) var(--dialog-border-radius);
}

.form-content {
  max-width: 100%;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

/* 表单项样式优化 */
::v-deep .el-form-item {
  margin-bottom: 24px;
}

/* 标签在上方的样式调整 */
::v-deep .el-form-item__label {
  font-weight: 500;
  color: #333;
  line-height: 1.5;
  margin-bottom: 8px;
  display: block;
  font-size: 14px;
  padding: 0;
  height: auto;
  width: auto;
}

::v-deep .el-form-item__content {
  margin-left: 0 !important;
  display: block;
}

/* 必填字段标签样式 */
::v-deep .el-form-item.is-required .el-form-item__label::before {
  content: "*";
  color: #f56c6c;
  margin-right: 4px;
}

::v-deep .el-input__wrapper {
  border-radius: 4px;
  transition: all 0.3s ease;
}

::v-deep .el-input__wrapper:hover {
  box-shadow: 0 0 0 1px #c0c4cc inset;
}

::v-deep .el-input__wrapper.is-focus {
  box-shadow: 0 0 0 1px var(--el-color-primary) inset;
}

::v-deep .el-select .el-input__wrapper {
  cursor: pointer;
}

::v-deep .el-textarea__inner {
  border-radius: 4px;
  resize: vertical;
  min-height: 80px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  ::v-deep .el-dialog {
    width: 95% !important;
    margin: 0 auto;
  }

  ::v-deep .el-dialog__body {
    padding: 16px;
    max-height: 70vh;
  }

  ::v-deep .el-form-item__label {
    width: auto !important;
    margin-bottom: 6px;
  }

  .dialog-footer {
    flex-direction: column;
    gap: 8px;
  }

  .dialog-footer .el-button {
    width: 100%;
  }
}

/* 只读模式样式 */
::v-deep .el-form-item.is-readonly .el-input__wrapper,
::v-deep .el-form-item.is-readonly .el-textarea__inner {
  background-color: #f5f7fa;
  border-color: #e4e7ed;
  cursor: not-allowed;
}

::v-deep .el-form-item.is-readonly .el-input__inner {
  color: #909399;
  cursor: not-allowed;
}
</style>
