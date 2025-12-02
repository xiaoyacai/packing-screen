<template>
  <el-dialog
    :title="title"
    :visible.sync="dialogVisible"
    width="800px"
    :append-to-body="appendToBody"
    :close-on-click-modal="closeOnClickModal"
    @close="handleClose"
    class="form-dialog"
  >
    <div class="dialog-content">
      <el-form :model="form" :rules="dynamicRules" ref="formRef" label-position="top">
        <el-row :gutter="20">
          <el-col
            v-for="(field, index) in formFields"
            :key="field.prop + '-' + index"
            :span="field.span || 24"
          >
            <el-form-item
              v-if="field.type === 'input'"
              :label="field.label"
              :prop="field.prop"
              :required="field.required"
            >
              <el-input
                v-model="form[field.prop]"
                :placeholder="field.placeholder"
                :disabled="field.disabled || mode === 'view'"
              />
            </el-form-item>

            <el-form-item
              v-else-if="field.type === 'select'"
              :label="field.label"
              :prop="field.prop"
              :required="field.required"
            >
              <el-select
                v-model="form[field.prop]"
                :placeholder="field.placeholder"
                :disabled="field.disabled || mode === 'view'"
                style="width: 100%"
                @input="handleSelectChange(field.prop, $event, field)"
                @visible-change="handleSelectVisibleChange(field, $event)"
                :filterable="true"
                :multiple="!!field.multiple"
                :collapse-tags="!!field.multiple"
                :collapse-tags-tooltip="!!field.multiple"
              >
                <el-option
                  v-for="(item, optIndex) in getFieldOptions(field)"
                  :key="(item.value || item.label || 'opt') + '_' + optIndex"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </el-form-item>

            <el-form-item
              v-else-if="field.type === 'phone'"
              :label="field.label"
              :prop="field.prop"
              :required="field.required"
            >
              <el-input
                v-model="form[field.prop]"
                type="tel"
                :placeholder="field.placeholder || '请输入电话号码'"
                :maxlength="field.maxlength || 11"
                :show-word-limit="field.showWordLimit"
                :disabled="field.disabled || mode === 'view'"
              />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>

    <div slot="footer" class="dialog-footer">
      <el-button v-if="mode === 'view'" type="primary" @click="handleCancel">关 闭</el-button>
      <template v-else>
        <el-button @click="handleCancel">取 消</el-button>
        <el-button type="primary" @click="handleSave">确 定</el-button>
      </template>
    </div>
  </el-dialog>
</template>

<script>
export default {
  name: 'FormDialog',
  props: {
    options: {
      type: Array,
      default: () => [],
    },
    // 表单字段配置
    formFields: {
      type: Array,
      default: () => [],
    },
    // 表单数据（支持 v-model）
    value: {
      type: Object,
      default: () => ({}),
    },
    // 表单验证规则
    rules: {
      type: Object,
      default: () => ({}),
    },
    // 对话框标题
    title: {
      type: String,
      default: '表单',
    },
    // 是否显示对话框（由父组件控制）
    visible: {
      type: Boolean,
      default: false,
    },

    // 是否追加到 body
    appendToBody: {
      type: Boolean,
      default: true,
    },
    // 点击遮罩是否关闭
    closeOnClickModal: {
      type: Boolean,
      default: false,
    },
    // 对话框模式：'add' 新增, 'edit' 编辑, 'view' 查看（只读）
    mode: {
      type: String,
      default: 'edit',
    },
  },
  data() {
    return {
      dialogVisible: false,
      form: {},
    };
  },
  computed: {
    // 根据 formFields 动态生成验证规则
    dynamicRules() {
      const rules = {};
      // 先复制父组件传入的规则
      Object.keys(this.rules).forEach(key => {
        rules[key] = Array.isArray(this.rules[key]) ? [...this.rules[key]] : [this.rules[key]];
      });

      // 遍历 formFields，为必填字段生成验证规则
      this.formFields.forEach(field => {
        if (field.required && field.prop) {
          // 如果该字段已有规则，添加到数组中；否则创建新数组
          if (!rules[field.prop]) {
            rules[field.prop] = [];
          }

          // 检查是否已经有必填验证规则
          const hasRequired = rules[field.prop].some(rule => rule && rule.required === true);

          if (!hasRequired) {
            // 根据字段类型设置不同的验证规则
            let message = `请输入${field.label}`;
            if (field.type === 'select') {
              message = `请选择${field.label}`;
            }

            rules[field.prop].push({
              required: true,
              message: message,
              trigger: field.trigger || (field.type === 'select' ? 'change' : ['blur', 'change']),
            });
          }
        }
        // 电话号码格式校验：对 type === 'phone' 的字段追加格式校验（允许空值，必填由上面规则控制）
        if (field && field.prop && field.type === 'phone') {
          if (!rules[field.prop]) {
            rules[field.prop] = [];
          }
          rules[field.prop].push({
            validator: this.validatePhone,
            trigger: ['blur', 'change'],
          });
        }
      });
      return rules;
    },
  },
  watch: {
    // 监听父组件传入的 value 变化，同步到内部的 form
    value: {
      immediate: true,
      deep: true,
      handler(newVal) {
        if (newVal && Object.keys(newVal).length > 0) {
          this.form = { ...newVal };
        }
      },
    },
    // 监听内部 form 变化，通知父组件（支持 v-model）
    form: {
      deep: true,
      handler(newVal) {
        this.$emit('input', newVal);
      },
    },

    // 监听父组件传入的 visible 变化
    visible: {
      immediate: true,
      handler(newVal) {
        this.dialogVisible = newVal;
        // 当对话框打开时，重新同步表单数据
        if (newVal && this.value && Object.keys(this.value).length > 0) {
          this.$nextTick(() => {
            this.form = { ...this.value };
          });
        }
      },
    },
    // 监听内部 dialogVisible 变化，通知父组件
    dialogVisible(newVal) {
      this.$emit('update:visible', newVal);
    },
  },
  methods: {
    // 获取字段对应的选项数据

    getFieldOptions(field) {
      // 如果 field 本身有 options 属性，直接使用
      if (field.options && Array.isArray(field.options)) {
        return field.options;
      }
      // 如果 field 有 optionsValue 属性，使用它
      if (field.optionsValue && Array.isArray(field.optionsValue)) {
        return field.optionsValue;
      }
      // 从传入的 options prop 中查找匹配的选项
      if (this.options && Array.isArray(this.options)) {
        const matchedOption = this.options.find(opt => opt.value === field.prop);
        if (matchedOption && matchedOption.optionsValue) {
          return matchedOption.optionsValue;
        }
      }
      // 默认返回空数组
      return [];
    },
    // 处理关闭
    handleClose() {
      this.dialogVisible = false;
      this.$emit('close');
    },
    // 处理取消
    handleCancel() {
      this.dialogVisible = false;
      this.$emit('cancel');
    },
    // 处理保存
    handleSave() {
      // 验证表单
      this.$refs.formRef.validate(valid => {
        if (valid) {
          // 验证通过，将表单数据传回父组件
          this.$emit('save', this.form);
        } else {
          // 验证失败
          this.$message.error('请填写完整的表单信息');
          return false;
        }
      });
    },
    handleSelectChange(key, value, field) {
      this.$set(this.form, key, value);
      // 查找当前字段的选项数组
      const options = this.getFieldOptions(field);
      // 查找被选中的选项对象（兼容多选：value 可能为数组）
      let selected = null;
      if (Array.isArray(value)) {
        const valueSet = new Set(value.map(v => String(v)));
        selected = options.filter(item => item && valueSet.has(String(item.value)));
      } else {
        selected = options.find(item => item && item.value === value) || null;
      }
      // 通知父组件字段变更
      this.$emit('field-change', { key, value, selected, option: field });
    },
    handleSelectVisibleChange(field, visible) {
      if (visible) {
        console.log('formDialog', field, visible);
        this.$emit('select-open', field);
      }
    },
    // 大陆手机号校验：允许空值（必填另行控制）；非空则需匹配 ^1[3-9]\\d{9}$
    validatePhone(rule, value, callback) {
      if (value == null || value === '') {
        return callback();
      }
      const trimmed = String(value).trim();
      const mobilePattern = /^1[3-9]\d{9}$/;
      if (!mobilePattern.test(trimmed)) {
        return callback(new Error('请输入有效的手机号'));
      }
      return callback();
    },
  },
};
</script>

<style scoped>
.dialog-content {
  padding: 20px 0;
}

.dialog-footer {
  text-align: right;
}

/* 确保弹窗在屏幕中居中显示 */
::v-deep .el-dialog {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  margin: 0 !important;
}

::v-deep .el-dialog__wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
}

/* 统一表单项样式：标签在上，输入框宽度占满 */
::v-deep .el-form-item {
  margin-bottom: 22px;
}

::v-deep .el-form-item__label {
  line-height: 1.5;
  padding-bottom: 8px;
  display: block;
  width: 100%;
}

/* 确保选择框宽度占满 */
::v-deep .el-select {
  width: 100%;
}

::v-deep .el-select .el-input__inner {
  width: 100%;
}

/* 确保输入框宽度占满 */
::v-deep .el-input {
  width: 100%;
}
::v-deep .el-input.is-disabled .el-input__inner {
  color: #797979;
}
</style>

