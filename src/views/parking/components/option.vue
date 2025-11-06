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
              placeholder=" "
              filterable
              clearable
              :style="{width: '100%'}"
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
              placeholder=" "
              clearable
              :style="{width: '100%'}"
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
            v-hasPermi="['parking:parking_lot:export']"
          >查询</el-button>
        </el-col>
        <el-col :span="1.5">
          <el-button
            plain
            type="primary"
            icon="el-icon-refresh"
            @click="handleRest"
            v-hasPermi="['parking:parking_lot:export']"
          >重置</el-button>
        </el-col>
        <el-col :span="1.5" v-for="item in buttons" :key="item.value">
          <el-button
            type="primary"
            :icon="item.icon"
            @click="handleButtonClick(item)"
            v-hasPermi="['parking:parking_lot:export']"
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
          newOptions.forEach((option) => {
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
        this.options.forEach((option) => {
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
        this.options.forEach((option) => {
          const value = this.formData[option.value];
          // 只添加非空值
          if (value !== undefined && value !== null && value !== "") {
            searchData[option.value] = value;
          }
        });
      }
      // 发送搜索事件
      this.$emit("search", searchData);
    },
    handleRest() {
      // 重置表单数据，但保持键的结构
      if (this.options && this.options.length > 0) {
        this.options.forEach((option) => {
          if (option.value) {
            this.$set(this.formData, option.value, undefined);
          }
        });
      }
      // 重置表单验证状态
      if (this.$refs.elForm) {
        this.$refs.elForm.resetFields();
      }
      this.$emit("rest");
    },
    handleButtonClick(item) {
      this.$emit("button-click", item);
    },
    // 处理下拉框选择变化
    handleSelectChange(key, value) {
      // 使用 Vue.set 确保响应式更新
      this.$set(this.formData, key, value);
    },
    // 处理输入框变化
    handleInputChange(key, value) {
      // 使用 Vue.set 确保响应式更新
      this.$set(this.formData, key, value);
    },
  },
};
</script>
<style>
</style>
