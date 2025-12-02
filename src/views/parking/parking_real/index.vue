<template>
  <div class="app-container parking-real">
    <el-row :gutter="20">
      <!-- 左侧：树形区域选择（片区 / 街区 / 小区） -->
      <el-col :span="6" class="sidebar">
        <el-card shadow="never" class="full-height">
          <div slot="header" class="card-header">
            <span>区域选择</span>
          </div>
          <el-tree
            class="region-tree"
            node-key="value"
            :data="regionTree"
            :props="regionTreeProps"
            :load="loadRegionChildren"
            lazy
            highlight-current
            @node-click="handleRegionNodeClick"
          />
        </el-card>
      </el-col>

      <!-- 右侧：瀑布流/宫格预览 -->
      <el-col :span="18">
        <div class="grid">
          <div v-for="card in feedCards" :key="card.id" class="grid-item">
            <el-card shadow="hover" class="feed-card">
              <div class="feed-card__wrap" @click="openPreview(card)">
                <img class="feed-card__img" :src="card.imgUrl" :alt="card.title" />
                <div class="feed-card__note">
                  <div class="feed-card__note-title">{{ card.id }}</div>
                  <div class="feed-card__note-text">{{ card.title }}</div>
                </div>
              </div>
            </el-card>
          </div>
        </div>
      </el-col>
    </el-row>

    <!-- 大图预览 -->
    <el-dialog :visible.sync="preview.visible" :title="preview.title" width="70%">
      <img v-if="preview.src" :src="preview.src" class="preview-image" />
      <span slot="footer" class="dialog-footer">
        <el-button @click="preview.visible = false">关 闭</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import { listMonitor, getPianquList } from '@/api/parking/parking_lot';
export default {
  name: 'parking_real',
  data() {
    return {
      // 区域树
      regionTree: [],
      regionTreeProps: {
        label: 'label',
        children: 'children',
        isLeaf: 'isLeaf',
      },
      // 当前选中的小区 id
      activeXiaoquId: null,
      // 摄像头与卡片
      cameraList: [],
      activeCameraId: null,
      // 全量卡片数据，按 cameraId 归属
      allCards: [],
      preview: {
        visible: false,
        src: '',
        title: '',
      },
    };
  },
  created() {
    this.loadRegionRoot();
  },
  computed: {
    // 右侧卡片：根据选中的摄像头过滤
    feedCards() {
      if (!this.activeCameraId) return this.allCards;
      return this.allCards.filter(card => card.cameraId === this.activeCameraId);
    },
  },
  methods: {
    // 加载根节点（片区列表）
    loadRegionRoot() {
      // 这里按既有约定，根传 100；如需改动，可外部传入
      getPianquList(100)
        .then(res => {
          const list = Array.isArray(res && res.data) ? res.data : [];
          this.regionTree = list.map(item => ({
            label: item.deptName,
            value: item.deptId != null ? item.deptId : item.id != null ? item.id : item.deptName,
            tier: 'pianqu',
            isLeaf: false,
          }));
        })
        .catch(() => { 
          this.$message.error('获取片区失败');
        });
    },
    // 懒加载子节点（街区/小区）
    loadRegionChildren(node, resolve) {
      // 根节点的 children 已在 loadRegionRoot 里直接设置，禁止在根节点触发懒加载
      if (!node || node.level === 0) {
        return resolve([]);
      }
      const data = (node && node.data) || {};
      if (!data.value) return resolve([]);
      const tier = data.tier || 'pianqu';
      getPianquList(data.value)
        .then(res => {
          const list = Array.isArray(res && res.data) ? res.data : [];
          // 下一层级：pianqu -> jiequ -> xiaoqu
          const nextTier = tier === 'pianqu' ? 'jiequ' : tier === 'jiequ' ? 'xiaoqu' : 'leaf';
          const children = list.map(item => {
            const value =
              item.deptId != null ? item.deptId : item.id != null ? item.id : item.deptName;
            return {
              label: item.deptName,
              value,
              tier: nextTier,
              isLeaf: nextTier === 'xiaoqu',
            };
          });
          resolve(children);
        })
        .catch(() => resolve([]));
    },
    // 点击节点：当点击到小区时加载摄像头列表
    handleRegionNodeClick(data) {
      if (data && data.tier === 'xiaoqu') {
        this.activeXiaoquId = data.value;
        this.fetchCamerasByXiaoqu(this.activeXiaoquId);
      }
    },
    // 按小区加载摄像头列表（pageSize 等于接口返回 total）
    async fetchCamerasByXiaoqu(xiaoquId) {
      try {
        const firstRes = await listMonitor({ pageNum: 1, pageSize: 1, xiaoquId });
        const total =
          (firstRes && typeof firstRes.total === 'number' && firstRes.total) ||
          (firstRes &&
            firstRes.data &&
            typeof firstRes.data.total === 'number' &&
            firstRes.data.total) ||
          (Array.isArray(firstRes && firstRes.rows) ? firstRes.rows.length : 0);
        const pageSize = total > 0 ? total : 1000;
        const res = await listMonitor({ pageNum: 1, pageSize, xiaoquId });
        const rows = Array.isArray(res && res.rows) ? res.rows : [];
        this.cameraList = rows.map(item => ({
          id: item.id,
          name: item.mName || item.mCode || `监控-${item.id}`,
          desc: item.lotName || item.pianquName || '',
          raw: item,
        }));
        this.allCards = rows.map(item => ({
          id: item.id,
          title: `${item.mName || item.mCode || '监控'}（${item.lotName || ''}）`,
          imgUrl: `https://picsum.photos/seed/monitor_${item.id}/900/520`,
          cameraId: item.id,
        }));
        if (!this.activeCameraId && this.cameraList.length > 0) {
          this.activeCameraId = this.cameraList[0].id;
        }
      } catch (e) {
        this.$message.error('获取监控列表失败');
      }
    },
    handleCameraClick(camera) {
      // 设置当前选中摄像头，右侧依据计算属性进行切换
      this.activeCameraId = camera && camera.id ? camera.id : null;
    },
    openPreview(card) {
      this.preview = {
        visible: true,
        src: card.imgUrl,
        title: card.title,
      };
    },
  },
};
</script>

<style scoped>
.parking-real .full-height {
  height: calc(100vh - 120px);
}
.parking-real .mb10 {
  margin-bottom: 10px;
}
.camera-scroll {
  height: calc(100vh - 180px);
  padding-right: 6px;
}
.camera-note {
  display: flex;
  align-items: flex-start;
  background: #fffae6;
  border: 1px solid #f5e6a7;
  border-radius: 4px;
  padding: 10px 12px;
  margin-bottom: 10px;
  cursor: pointer;
  transition: box-shadow 0.2s ease;
}
.camera-note:hover {
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.12);
}
.camera-note.is-active {
  border-color: #1b5bae;
  box-shadow: 0 0 0 2px rgba(27, 91, 174, 0.15);
}
.camera-note__index {
  font-weight: 600;
  color: #c59d00;
  margin-right: 10px;
  min-width: 18px;
}
.camera-note__title {
  font-weight: 600;
  margin-bottom: 2px;
}
.camera-note__desc {
  font-size: 12px;
  color: #888;
}

.grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  grid-auto-rows: 1fr;
  gap: 20px;
}
.grid-item {
  width: 100%;
}
.feed-card {
  position: relative;
  overflow: hidden;
}
.feed-card__wrap {
  position: relative;
  width: 100%;
  padding-top: 60%;
  cursor: pointer;
}
.feed-card__img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 4px;
}
.feed-card__note {
  position: absolute;
  top: 8px;
  right: 8px;
  background: #fffae6;
  border: 1px solid #f5e6a7;
  padding: 8px 10px;
  border-radius: 4px;
  max-width: 70%;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.12);
}
.feed-card__note-title {
  font-weight: 700;
  color: #c59d00;
  margin-bottom: 4px;
}
.feed-card__note-text {
  font-size: 12px;
  color: #333;
}
.preview-image {
  width: 100%;
  display: block;
  border-radius: 4px;
}

@media (max-width: 1200px) {
  .grid {
    grid-template-columns: 1fr;
  }
}
</style>

