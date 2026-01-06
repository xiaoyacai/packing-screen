<template>
  <div class="app-container parking-real">
    <el-row :gutter="20">
      <!-- 左侧：树形区域选择（片区 / 街区 / 小区） -->
      <el-col :span="4" class="sidebar">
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

      <!-- 右侧：视频播放网格（可滚动） -->
      <el-col :span="20">
        <div class="video-scroll-container" ref="scrollContainer">
          <div class="video-grid">
            <div
              v-for="(camera, index) in cameraList"
              :key="camera.mCode"
              :ref="'item_' + index"
              :data-index="index"
              class="video-grid-item"
            >
              <div class="video-wrapper" @click="toggleFullscreen(index)">
                <video
                  :id="'video_' + index"
                  :ref="'video_' + index"
                  width="100%"
                  height="280"
                  autoplay="autoplay"
                  class="video-player"
                ></video>
                <div class="video-label">
                  <span class="video-name">{{ camera.mName }}</span>
                  <i class="el-icon-full-screen fullscreen-icon"></i>
                </div>
                <!-- 未播放时显示加载提示 -->
                <div
                  v-if="!playingIndexes.has(index)"
                  class="video-placeholder"
                >
                  <i class="el-icon-video-camera"></i>
                  <span>正在加载</span>
                </div>
              </div>
            </div>
          </div>
          <div v-if="cameraList.length === 0" class="no-camera-tip">
            <el-empty description="请从左侧选择小区查看监控"></el-empty>
          </div>
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script>
import { listMonitor, getPianquList } from "@/api/parking/parking_lot";

// 视频服务器配置
const VIDEO_SERVER = "http://10.224.15.246:80";
const API_KEY = "6qbbgt1q";

export default {
  name: "parking_real",
  data() {
    return {
      // 区域树
      regionTree: [],
      regionTreeProps: {
        label: "label",
        children: "children",
        isLeaf: "isLeaf",
      },
      // 当前选中的小区 id
      activeXiaoquId: null,
      // 摄像头列表
      cameraList: [],
      // 播放器实例 Map: index -> player
      playerMap: new Map(),
      // 正在播放的索引集合
      playingIndexes: new Set(),
      // 播放器脚本是否加载完成
      playerScriptLoaded: false,
      // Intersection Observer 实例
      observer: null,
    };
  },
  created() {
    this.loadRegionRoot();
    this.loadPlayerScript();
  },
  mounted() {
    this.setupIntersectionObserver();
  },
  beforeDestroy() {
    this.stopAllPlayers();
    if (this.observer) {
      this.observer.disconnect();
    }
  },
  methods: {
    // 设置 Intersection Observer 监听视频元素进入/离开视口
    setupIntersectionObserver() {
      this.observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            const index = Number(entry.target.dataset.index);
            if (Number.isNaN(index)) return;

            if (entry.isIntersecting) {
              this.startVideo(index);
            } else {
              this.stopVideo(index);
            }
          });
        },
        {
          root: this.$refs.scrollContainer,
          rootMargin: "0px",
          threshold: 0.2, // 推荐 20%，防止抖动
        }
      );
    },

    // 观察所有视频元素
    observeVideoElements() {
      if (!this.observer) return;

      this.observer.disconnect();

      this.$nextTick(() => {
        this.cameraList.forEach((_, index) => {
          const el = this.$refs["item_" + index]?.[0];
          if (el) {
            this.observer.observe(el);
          }
        });
      });
    },

    // 视频离开视口
    handleVideoLeaveViewport(index) {
      this.stopVideo(index);
    },
    // 开始播放单个视频
    startVideo(index) {
      if (this.playerMap.has(index)) return;
      if (!this.playerScriptLoaded || !window.AZPlayerV2i) return;

      const camera = this.cameraList[index];
      if (!camera) return;

      const videoId = "video_" + index;

      const player = new window.AZPlayerV2i({
        video: videoId,
        cameraId: camera.mCode,
        accessKey: API_KEY,
        url: VIDEO_SERVER,
        displayInfo: true,
        restartOnError: false,
      });

      player.play();
      player.toggleMuted(true);

      this.playerMap.set(index, player);
      this.playingIndexes.add(index);
    },
    // 停止播放单个视频
    stopVideo(index) {
      const player = this.playerMap.get(index);
      if (player) {
        try {
          if (typeof player.stop === "function") player.stop();
          if (typeof player.close === "function") player.close();
          if (typeof player.destroy === "function") player.destroy();
        } catch (e) {
          console.error("停止播放器失败:", e);
        }
        this.playerMap.delete(index);
      }
      const newSet = new Set(this.playingIndexes);
      newSet.delete(index);
      this.playingIndexes = newSet;
      console.log(
        `停止播放视频 ${index}，当前播放数: ${this.playingIndexes.size}`
      );
    },
    // 动态加载播放器脚本
    loadPlayerScript() {
      if (window.AZPlayerV2i) {
        this.playerScriptLoaded = true;
        return;
      }
      const script = document.createElement("script");
      script.src = "/azplayer/azplayer_v2i_20250725.min.js";
      script.onload = () => {
        this.playerScriptLoaded = true;
        console.log("AZPlayerV2i 脚本加载成功");
      };
      script.onerror = () => {
        console.error("AZPlayerV2i 脚本加载失败");
      };
      document.head.appendChild(script);
    },
    // 加载根节点（片区列表）
    loadRegionRoot() {
      getPianquList(100)
        .then((res) => {
          const list = Array.isArray(res && res.data) ? res.data : [];
          this.regionTree = list.map((item) => ({
            label: item.deptName,
            value:
              item.deptId != null
                ? item.deptId
                : item.id != null
                ? item.id
                : item.deptName,
            tier: "pianqu",
            isLeaf: false,
          }));
        })
        .catch(() => {
          this.$message.error("获取片区失败");
        });
    },
    // 懒加载子节点（街区/小区）
    loadRegionChildren(node, resolve) {
      if (!node || node.level === 0) {
        return resolve([]);
      }
      const data = (node && node.data) || {};
      if (!data.value) return resolve([]);
      const tier = data.tier || "pianqu";
      getPianquList(data.value)
        .then((res) => {
          const list = Array.isArray(res && res.data) ? res.data : [];
          const nextTier =
            tier === "pianqu" ? "jiequ" : tier === "jiequ" ? "xiaoqu" : "leaf";
          const children = list.map((item) => {
            const value =
              item.deptId != null
                ? item.deptId
                : item.id != null
                ? item.id
                : item.deptName;
            return {
              label: item.deptName,
              value,
              tier: nextTier,
              isLeaf: nextTier === "xiaoqu",
            };
          });
          resolve(children);
        })
        .catch(() => resolve([]));
    },
    // 点击节点：当点击到小区时加载摄像头列表
    handleRegionNodeClick(data) {
      if (data && data.tier === "xiaoqu") {
        this.activeXiaoquId = data.value;
        this.fetchCamerasByXiaoqu(this.activeXiaoquId);
      }
    },
    // 按小区加载摄像头列表
    async fetchCamerasByXiaoqu(xiaoquId) {
      try {
        // 先停止所有播放器并断开观察
        this.stopAllPlayers();

        // 等待播放器实例完全释放
        await new Promise((resolve) => setTimeout(resolve, 500));

        const firstRes = await listMonitor({
          pageNum: 1,
          pageSize: 1,
          xiaoquId,
        });
        const total =
          (firstRes && typeof firstRes.total === "number" && firstRes.total) ||
          (firstRes &&
            firstRes.data &&
            typeof firstRes.data.total === "number" &&
            firstRes.data.total) ||
          (Array.isArray(firstRes && firstRes.rows) ? firstRes.rows.length : 0);
        const pageSize = total > 0 ? total : 1000;
        const res = await listMonitor({ pageNum: 1, pageSize, xiaoquId });
        const rows = Array.isArray(res && res.rows) ? res.rows : [];

        this.cameraList = rows;

        // 等待 DOM 更新后开始观察
        this.$nextTick(() => {
          this.observeVideoElements();
        });
      } catch (e) {
        this.$message.error("获取监控列表失败");
      }
    },
    // 停止所有播放器
    stopAllPlayers() {
      // 断开所有观察
      if (this.observer) {
        this.observer.disconnect();
      }
      // 停止所有播放器
      this.playerMap.forEach((player, index) => {
        try {
          if (player) {
            if (typeof player.stop === "function") player.stop();
            if (typeof player.close === "function") player.close();
            if (typeof player.destroy === "function") player.destroy();
          }
        } catch (e) {
          console.error("停止播放器失败:", e);
        }
      });
      this.playerMap.clear();
      this.playingIndexes = new Set();
    },
    // 切换全屏播放
    toggleFullscreen(index) {
      const videoId = "video_" + index;
      const videoEl = document.getElementById(videoId);
      if (!videoEl) return;

      if (document.fullscreenElement) {
        document.exitFullscreen().catch((err) => {
          console.error("退出全屏失败:", err);
        });
      } else {
        if (videoEl.requestFullscreen) {
          videoEl.requestFullscreen();
        } else if (videoEl.webkitRequestFullscreen) {
          videoEl.webkitRequestFullscreen();
        } else if (videoEl.msRequestFullscreen) {
          videoEl.msRequestFullscreen();
        } else if (videoEl.mozRequestFullScreen) {
          videoEl.mozRequestFullScreen();
        }
      }
    },
  },
};
</script>

<style scoped>
.parking-real .full-height {
  height: calc(100vh - 120px);
}

.video-scroll-container {
  height: calc(100vh - 120px);
  overflow-y: auto;
  padding-right: 8px;
}

.video-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

.video-grid-item {
  width: 100%;
}

.video-wrapper {
  position: relative;
  width: 100%;
  background: #000;
  border-radius: 4px;
  overflow: hidden;
  cursor: pointer;
}

.video-wrapper:hover .fullscreen-icon {
  opacity: 1;
}

.video-player {
  width: 100%;
  height: 220px;
  object-fit: contain;
  background: #000;
}

.video-label {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: linear-gradient(transparent, rgba(0, 0, 0, 0.7));
  padding: 8px 12px;
  color: #fff;
  display: flex;
  justify-content: space-between;
  align-items: center;
  z-index: 2;
}

.video-name {
  font-size: 13px;
  font-weight: 500;
}

.fullscreen-icon {
  font-size: 16px;
  opacity: 0.6;
  transition: opacity 0.3s;
}

.video-placeholder {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  color: #999;
  z-index: 1;
}

.video-placeholder i {
  font-size: 40px;
  margin-bottom: 10px;
}

.video-placeholder span {
  font-size: 12px;
}

.no-camera-tip {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 400px;
}

@media (max-width: 1600px) {
  .video-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .video-player {
    height: 260px;
  }
}

@media (max-width: 1000px) {
  .video-grid {
    grid-template-columns: 1fr;
  }
  .video-player {
    height: 300px;
  }
}
</style>
