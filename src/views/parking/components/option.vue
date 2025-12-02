   <template>
  <div>
    <el-row :gutter="15">
      <el-form ref="elForm" :model="formData" size="medium" label-width="100px">
        <el-col :span="5" v-for="option in options" :key="option.value">
          <!-- 下拉选择框：默认类型或明确指定为 select -->
          <el-form-item
            v-if="!option.type || option.type === 'select'"
            :label="option.label"
            :prop="option.value"
          >
            <el-select
              :value="formData[option.value]"
              @input="handleSelectChange(option.value, $event)"
              @visible-change="handleSelectVisibleChange(option, $event)"
              placeholder=" "
              filterable
              clearable
              :style="{ width: '100%' }"
            >
              <el-option
                v-for="(opt, index) in (option.optionsValue || [])"
                :key="index"
                :label="opt.label"
                :value="opt.value"
                :disabled="opt.disabled"
              ></el-option>
            </el-select>
          </el-form-item>
          <!-- 输入框 -->
          <el-form-item
            v-else-if="option.type === 'input'"
            :label="option.label"
            :prop="option.value"
          >
            <el-input
              :value="formData[option.value]"
              @input="handleInputChange(option.value, $event)"
              :placeholder="`请输入${option.label}`"
              clearable
              :style="{ width: '100%' }"
            />
          </el-form-item>
          <!-- 时间范围选择器 -->
          <el-form-item
            v-else-if="option.type === 'daterange'"
            :label="option.label"
            :prop="option.value"
          >
            <el-date-picker
              type="datetimerange"
              :value="formData[option.value]"
              @input="handleDateRangeChange(option.value, $event)"
              range-separator="至"
              start-placeholder="开始时间"
              end-placeholder="结束时间"
              value-format="yyyy-MM-dd HH:mm:ss"
              :default-time="['00:00:00', '23:59:59']"
              unlink-panels
              :style="{ width: '100%' }"
            />
          </el-form-item>
        </el-col>
      </el-form>
      <el-form :gutter="10" class="mb8">
        <el-col :span="1.5">
          <el-button
            type="primary"
            icon="el-icon-search"
            @click="handleSearch"
            v-hasPermi="[permission.query]"
          >查询</el-button>
        </el-col>
        <el-col :span="1.5">
          <el-button plain type="primary" icon="el-icon-refresh" @click="handleRest">重置</el-button>
        </el-col>
        <el-col :span="1.5" v-for="item in buttons" :key="item.value">
          <el-button
            type="primary"
            :icon="item.icon"
            @click="handleButtonClick(item)"
            v-hasPermi="[item.permission]"
          >{{ item.label }}</el-button>
        </el-col>
        <!-- <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar> -->
      </el-form>
    </el-row>
  </div>
</template>
<script>
export default {
  components: {},
  props: {
    permission: {
      type: Object,
      default: () => {},
    },
    options: {
      type: Array,
      default: () => [],
    },
    buttons: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      formData: {},
    };
  },
  computed: {},
  watch: {
    // 监听 options 变化，初始化 formData
    options: {
      immediate: true,
      deep: true,
      handler(newOptions) {
        if (newOptions && newOptions.length > 0) {
          // 初始化 formData，为每个选项创建对应的键
          newOptions.forEach(option => {
            if (option.value && !this.formData.hasOwnProperty(option.value)) {
              this.$set(this.formData, option.value, undefined);
            }
          });
        }
      },
    },
  },
  created() {},
  mounted() {
    // 确保 formData 初始化
    this.initFormData();
  },
  methods: {
    // 初始化表单数据
    initFormData() {
      if (this.options && this.options.length > 0) {
        this.options.forEach(option => {
          if (option.value) {
            // 使用 Vue.set 确保响应式
            this.$set(this.formData, option.value, undefined);
          }
        });
      }
    },
    handleSearch() {
      // 构建搜索数据，只包含有效的值（使用英文键名）
      const searchData = {};
      if (this.options && this.options.length > 0) {
        this.options.forEach(option => {
          const value = this.formData[option.value];
          // 只添加非空值
          if (value !== undefined && value !== null && value !== '') {
            searchData[option.value] = value;
          }
        });
      }
      // 发送搜索事件
      this.$emit('search', searchData);
    },
    handleRest() {
      // 重置表单数据，但保持键的结构
      if (this.options && this.options.length > 0) {
        this.options.forEach(option => {
          if (option.value) {
            this.$set(this.formData, option.value, undefined);
          }
        });
      }
      // 重置表单验证状态
      if (this.$refs.elForm) {
        this.$refs.elForm.resetFields();
      }
      this.$emit('rest');
    },
    handleButtonClick(item) {
      this.$emit('button-click', item);
    },
    // 处理下拉框选择变化
    handleSelectChange(key, value) {
      // 使用 Vue.set 确保响应式更新
      this.$set(this.formData, key, value);
      // 查找当前字段定义与被选中的选项对象
      const optionDef = (this.options || []).find(o => o.value === key) || {};
      let selected = null;
      if (optionDef && Array.isArray(optionDef.optionsValue)) {
        selected = optionDef.optionsValue.find(item => item && item.value === value) || null;
      }
      // 通知父组件字段变更（附带选中项对象，便于联动）
      this.$emit('field-change', { key, value, selected, option: optionDef });
    },
    // 处理输入框变化
    handleInputChange(key, value) {
      // 使用 Vue.set 确保响应式更新
      this.$set(this.formData, key, value);
    },
    // 处理时间范围变化
    handleDateRangeChange(key, value) {
      this.$set(this.formData, key, value);
      // 回传给父组件
      this.$emit('field-change', {
        key,
        value,
        selected: null,
        option: (this.options || []).find(o => o.value === key) || {},
      });
    },
    // 下拉框展开时通知父组件（用于远程加载选项）
    handleSelectVisibleChange(option, visible) {
      if (visible) {
        console.log('option', option);
        this.$emit('select-open', option);
      }
    },
  },
};
</script>
<style></style>
