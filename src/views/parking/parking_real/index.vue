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

      <!-- 右侧：视频播放网格 -->
      <el-col :span="18">
        <div class="video-grid">
          <div
            v-for="(camera, index) in cameraList"
            :key="camera.mCode"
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
            </div>
          </div>
        </div>
        <div v-if="cameraList.length === 0" class="no-camera-tip">
          <el-empty description="请从左侧选择小区查看监控"></el-empty>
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
      // 播放器实例数组
      players: [],
      // 播放器脚本是否加载完成
      playerScriptLoaded: false,
    };
  },
  created() {
    this.loadRegionRoot();
    this.loadPlayerScript();
  },
  beforeDestroy() {
    this.stopAllPlayers();
  },
  methods: {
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
        // 先停止所有播放器
        this.stopAllPlayers();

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

        // 等待 DOM 更新后开始播放
        this.$nextTick(() => {
          this.startAllPlayers();
        });
      } catch (e) {
        this.$message.error("获取监控列表失败");
      }
    },
    // 获取视频播放 token
    async getVideoToken(cameraId) {
      const getTokenUrl = `${VIDEO_SERVER}/webadmin/api/public/v1/streaming/token?unionCode=${cameraId}&accessKey=${API_KEY}`;
      try {
        const response = await fetch(getTokenUrl, {
          method: "GET",
          headers: {
            "content-type": "application/json",
          },
        });
        const result = await response.json();
        return result.token;
      } catch (error) {
        console.error("获取视频token失败:", error);
        return null;
      }
    },
    // 播放单个视频 - 使用 accessKey 方式（无需获取 token）
    playVideo(index, camera) {
      if (!this.playerScriptLoaded || !window.AZPlayerV2i) {
        console.error("播放器脚本未加载");
        return;
      }

      const videoId = "video_" + index;
      const cameraId = camera.mCode;

      try {
        // 使用 accessKey 方式配置（参照文档）
        const cfg = {
          video: videoId,
          cameraId: cameraId,
          accessKey: API_KEY,  // 使用 accessKey，无需获取一次性 token
          url: VIDEO_SERVER,
          displayInfo: true,
          restartOnError: false,
          onmessage: (player, msg) => {
            console.log("播放器消息:", cameraId, msg);
          },
          onerror: (player, code, desc) => {
            console.error("播放器错误:", cameraId, code, desc);
          },
          onstate: (player, state) => {
            const stateMap = {
              0: "CONNECTED",
              1: "DISCONNECTED",
              2: "PLAYING",
              3: "PAUSED",
              4: "STOPPED",
              5: "FINISHED",
              6: "BUFFER_FULL",
            };
            console.log("播放器状态:", cameraId, stateMap[state] || state);
          },
        };

        // 创建播放器并播放
        const player = new window.AZPlayerV2i(cfg);
        player.play();
        player.toggleMuted(true); // 静音
        this.players.push(player);
      } catch (error) {
        console.error("播放视频失败:", cameraId, error);
      }
    },
    // 开始播放所有视频
    startAllPlayers() {
      this.cameraList.forEach((camera, index) => {
        this.playVideo(index, camera);
      });
    },
    // 停止所有播放器
    stopAllPlayers() {
      this.players.forEach((player) => {
        try {
          if (player && typeof player.stop === "function") {
            player.stop();
          }
        } catch (e) {
          console.error("停止播放器失败:", e);
        }
      });
      this.players = [];
    },
    // 切换全屏播放
    toggleFullscreen(index) {
      const videoId = "video_" + index;
      const videoEl = document.getElementById(videoId);
      if (!videoEl) return;

      // 判断当前是否已经全屏
      if (document.fullscreenElement) {
        // 退出全屏
        document.exitFullscreen().catch((err) => {
          console.error("退出全屏失败:", err);
        });
      } else {
        // 进入全屏（兼容不同浏览器）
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

.video-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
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
  height: 280px;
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
}

.video-name {
  font-size: 14px;
  font-weight: 500;
}

.fullscreen-icon {
  font-size: 18px;
  opacity: 0.6;
  transition: opacity 0.3s;
}

.no-camera-tip {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 400px;
}

@media (max-width: 1400px) {
  .video-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .video-player {
    height: 240px;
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

