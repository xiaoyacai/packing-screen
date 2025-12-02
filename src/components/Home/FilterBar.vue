<template>
  <el-form
    :model="queryParams"
    ref="queryForm"
    size="small"
    :inline="true"
    v-show="showSearch"
    class="filter-inline-row"
  >
    <el-form-item
      v-for="(filter, index) in filterConfig"
      :key="'filter-' + index"
      :label="filter.label"
      :prop="filter.key"
    >
      <!-- 输入框 -->
      <el-input
        v-if="filter.type === 'input'"
        v-model="queryParams[filter.key]"
        :placeholder="filter.placeholder"
        clearable
        @keyup.enter.native="handleQuery"
      />
      <!-- 下拉选择 -->
      <el-select
        v-else-if="filter.type === 'select'"
        :value="queryParams[filter.key]"
        @input="handleSelectChange(filter.key, $event)"
        :placeholder="filter.placeholder"
        @visible-change="(visible) => handleSelectVisibleChange(filter, visible)"
        clearable
        filterable
        allow-create
        default-first-option
        :filter-method="(query) => handleSelectFilter(filter.key, query)"
      >
        <!-- 支持字典数据 -->
        <template v-if="filter.dictType">
          <el-option
            v-for="(dict, dictIndex) in getFilteredDictOptions(filter.key, filter.dictType)"
            :key="`${filter.key}-${dict.value}-${dictIndex}`"
            :label="dict.label"
            :value="dict.value"
          />
        </template>
        <!-- 支持普通选项 -->
        <template v-else>
          <el-option
            v-for="(option, optionIndex) in getFilteredOptions(filter.key, filter.options)"
            :key="`${filter.key}-${option.value}-${optionIndex}`"
            :label="option.label"
            :value="option.value"
          />
        </template>
      </el-select>
      <!-- 日期范围选择器 -->
      <el-date-picker
        v-else-if="filter.type === 'daterange'"
        :value="dateRange[filter.key]"
        @input="handleDateRangeInput(filter.key, $event)"
        value-format="yyyy-MM-dd"
        type="daterange"
        range-separator="-"
        start-placeholder="开始日期"
        end-placeholder="结束日期"
      />
    </el-form-item>
    <el-form-item>
      <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
      <el-button icon="el-icon-refresh" size="mini" @click="handleReset">重置</el-button>
    </el-form-item>
  </el-form>
</template>

<script>
export default {
  name: 'FilterBar',
  props: {
    filterConfig: {
      type: Array,
      default: () => [],
    },
    // 查询参数对象（支持 v-model）
    value: {
      type: Object,
      default: () => ({}),
    },
    // 是否显示搜索条件
    showSearch: {
      type: Boolean,
      default: true,
    },
  },
  data() {
    return {
      queryParams: {},
      dateRange: {},
      filterQueries: {},
      filterLoading: {},
      filteredOptions: {},
      filterTimeouts: {},
    };
  },
  watch: {
    value: {
      immediate: true,
      deep: true,
      handler(newVal) {
        // 避免循环更新：只有当值真正不同时才更新
        if (JSON.stringify(this.queryParams) !== JSON.stringify(newVal)) {
          this.queryParams = { ...newVal };
        }
      },
    },
    filterConfig: {
      immediate: true,
      deep: true,
      handler() {
        this.initFilterStates();
      },
    },
  },
  mounted() {
    this.initFilterStates();
    this.initQueryParams();
  },
  methods: {
    // 初始化查询参数
    initQueryParams() {
      const params = {};
      const dateRanges = {};
      this.filterConfig.forEach(filter => {
        if (filter.type === 'daterange') {
          dateRanges[filter.key] = filter.defaultValue || [];
        } else {
          // 如果 value 中已有该字段，使用 value 中的值；否则使用默认值
          if (this.value && this.value[filter.key] !== undefined) {
            params[filter.key] = this.value[filter.key];
          } else {
            params[filter.key] = filter.defaultValue || undefined;
          }
        }
      });
      // 合并现有参数和新的参数
      this.queryParams = { ...this.value, ...params };
      this.dateRange = dateRanges;
      // 初始化时不触发 emit，避免循环
    },
    // 初始化过滤状态
    initFilterStates() {
      this.filterConfig.forEach(filter => {
        if (filter.type === 'select') {
          this.$set(this.filterQueries, filter.key, '');
          this.$set(this.filterLoading, filter.key, false);
          if (filter.dictType) {
            // 字典数据，初始化为完整的字典选项
            const dictOptions = this.getDictOptions(filter.dictType);
            this.$set(this.filteredOptions, filter.key, dictOptions);
          } else {
            // 普通选项，初始化为原始选项
            this.$set(this.filteredOptions, filter.key, filter.options || []);
          }
        }
      });
    },
    // 获取字典选项
    getDictOptions(dictType) {
      // 从全局字典中获取
      if (this.$dict && this.$dict.type && this.$dict.type[dictType]) {
        return this.$dict.type[dictType];
      }
      // 如果使用 mixin 的 dicts 属性
      if (this.dict && this.dict.type && this.dict.type[dictType]) {
        return this.dict.type[dictType];
      }
      return [];
    },
    // 防抖函数
    debounce(func, delay) {
      let timeoutId;
      return (...args) => {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => func.apply(null, args), delay);
      };
    },
    // 处理过滤输入 - 防抖处理
    handleFilter(query, key) {
      if (this.filterTimeouts && this.filterTimeouts[key]) {
        clearTimeout(this.filterTimeouts[key]);
      }
      if (!this.filterTimeouts) {
        this.$set(this, 'filterTimeouts', {});
      }

      this.filterTimeouts[key] = setTimeout(() => {
        this.$set(this.filterQueries, key, query);

        // 如果查询为空，显示所有选项
        if (!query) {
          const filter = this.filterConfig.find(f => f.key === key);
          this.$set(this.filteredOptions, key, (filter && filter.options) || []);
          this.$set(this.filterLoading, key, false);
          return;
        }

        // 显示加载状态
        this.$set(this.filterLoading, key, true);

        // 本地过滤
        const filter = this.filterConfig.find(f => f.key === key);
        if (filter && filter.options) {
          const filtered = filter.options.filter(
            option =>
              option.label.toLowerCase().includes(query.toLowerCase()) ||
              option.value.toLowerCase().includes(query.toLowerCase())
          );

          // 模拟异步搜索延迟
          setTimeout(() => {
            this.$set(this.filteredOptions, key, filtered);
            this.$set(this.filterLoading, key, false);
          }, 200);
        }
      }, 300);
    },
    // 获取过滤后的选项
    getFilteredOptions(key, options) {
      // 如果有筛选后的选项，返回筛选后的；否则返回原始选项
      if (this.filteredOptions[key] && this.filteredOptions[key].length >= 0) {
        return this.filteredOptions[key];
      }
      return options || [];
    },
    // 获取过滤后的字典选项
    getFilteredDictOptions(key, dictType) {
      // 如果有筛选后的选项，返回筛选后的；否则返回完整的字典选项
      if (this.filteredOptions[key] && this.filteredOptions[key].length >= 0) {
        return this.filteredOptions[key];
      }
      return this.getDictOptions(dictType);
    },
    // 处理输入框变化
    handleInputChange(key, value) {
      this.$set(this.queryParams, key, value);
      this.$emit('input', { ...this.queryParams });
    },
    // 处理下拉选择变化
    handleSelectChange(key, value) {
      this.$set(this.queryParams, key, value);
      this.$emit('input', { ...this.queryParams });
    },
    handleSelectVisibleChange(filter, visible) {
      if (visible) {
        this.$emit('select-open', {
          key: filter && filter.key,
          filter,
        });
      }
    },
    // 处理下拉框筛选
    handleSelectFilter(key, query) {
      // 如果查询为空，显示所有选项
      if (!query) {
        const filter = this.filterConfig.find(f => f.key === key);
        if (filter) {
          if (filter.dictType) {
            // 字典数据，保持原样
            return;
          } else {
            // 恢复原始选项
            this.$set(this.filteredOptions, key, filter.options || []);
          }
        }
        return;
      }

      const filter = this.filterConfig.find(f => f.key === key);
      if (!filter) return;

      // 如果是字典数据，从字典中筛选
      if (filter.dictType) {
        const dictOptions = this.getDictOptions(filter.dictType);
        const filtered = dictOptions.filter(
          option =>
            option.label.toLowerCase().includes(query.toLowerCase()) ||
            String(option.value).toLowerCase().includes(query.toLowerCase())
        );
        this.$set(this.filteredOptions, key, filtered);
      } else if (filter.options) {
        // 普通选项，进行本地筛选
        const filtered = filter.options.filter(
          option =>
            option.label.toLowerCase().includes(query.toLowerCase()) ||
            String(option.value).toLowerCase().includes(query.toLowerCase())
        );
        this.$set(this.filteredOptions, key, filtered);
      }
    },
    // 处理日期范围输入变化
    handleDateRangeInput(key, value) {
      this.$set(this.dateRange, key, value);
      this.$emit('dateRangeChange', { ...this.dateRange });
    },
    // 远程搜索功能（可选）
    async fetchRemoteOptions(query, key) {
      try {
        this.$set(this.filterLoading, key, true);

        // 这里可以调用实际的API
        // const response = await api.getFilterOptions(key, { query });
        // this.$set(this.filteredOptions, key, response.data);

        // 模拟API调用
        await new Promise(resolve => setTimeout(resolve, 500));

        // 模拟返回数据
        const mockData = [
          { label: `搜索结果1 - ${query}`, value: `result1_${query}` },
          { label: `搜索结果2 - ${query}`, value: `result2_${query}` },
        ];

        this.$set(this.filteredOptions, key, mockData);
      } catch (error) {
        console.error('远程搜索失败:', error);
        // 失败时显示本地过滤结果
        const filter = this.filterConfig.find(f => f.key === key);
        if (filter && filter.options) {
          this.$set(
            this.filteredOptions,
            key,
            filter.options.filter(option =>
              option.label.toLowerCase().includes(query.toLowerCase())
            )
          );
        }
      } finally {
        this.$set(this.filterLoading, key, false);
      }
    },
    handleQuery() {
      // 合并日期范围到查询参数
      const queryParams = { ...this.queryParams };
      Object.keys(this.dateRange).forEach(key => {
        if (this.dateRange[key] && this.dateRange[key].length === 2) {
          queryParams[`begin${key.charAt(0).toUpperCase() + key.slice(1)}`] =
            this.dateRange[key][0];
          queryParams[`end${key.charAt(0).toUpperCase() + key.slice(1)}`] = this.dateRange[key][1];
        }
      });
      this.$emit('query', queryParams);
      this.$emit('dateRange', this.dateRange);
    },
    handleReset() {
      // 重置查询参数
      const params = {};
      const dateRanges = {};
      this.filterConfig.forEach(filter => {
        if (filter.type === 'daterange') {
          dateRanges[filter.key] = [];
        } else {
          params[filter.key] = undefined;
        }
      });
      this.queryParams = params;
      this.dateRange = dateRanges;

      // 重置表单验证
      if (this.$refs.queryForm) {
        this.$refs.queryForm.resetFields();
      }

      // 重置过滤状态
      Object.keys(this.filterQueries).forEach(key => {
        this.$set(this.filterQueries, key, '');
        this.$set(this.filterLoading, key, false);

        // 恢复原始选项
        const filter = this.filterConfig.find(f => f.key === key);
        if (filter && !filter.dictType && filter.options) {
          this.$set(this.filteredOptions, key, filter.options);
        }
      });

      // 更新父组件
      this.$emit('input', this.queryParams);
      this.$emit('dateRangeChange', this.dateRange);
      this.$emit('reset', this.queryParams);
    },
  },
};
</script>

<style scoped>
/* 与用户页面保持一致的样式 */
/* 使用默认的 inline 表单布局，让表单项根据容器宽度自动换行 */
.filter-inline-row {
  display: flex;
  flex-wrap: wrap !important;
  align-items: center;
  justify-content: flex-start;
}

::v-deep .el-form-item {
  margin-bottom: 14px;
  margin-right: 12px;
}

::v-deep .el-form-item__label {
  color: #606266;
  font-weight: normal;
  white-space: nowrap;
  overflow: visible;
  text-overflow: clip;
}

::v-deep .el-input__inner,
::v-deep .el-select .el-input__inner {
  height: 32px;
  line-height: 32px;
}

::v-deep .el-button--mini {
  padding: 9px 15px;
  font-size: 12px;
}
</style>
