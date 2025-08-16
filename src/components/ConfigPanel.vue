<template>
  <div class="config-panel" v-if="showConfig">
    <div class="config-header">
      <h3>设置</h3>
      <button @click="showConfig = false" class="close-btn">×</button>
    </div>
    
    <div class="config-content">
      <div class="config-section">
        <h4>配置信息</h4>
        <div class="config-item">
          <span>配置文件:</span>
          <span class="config-value">{{ configStatus.exists ? '已存在' : '不存在' }}</span>
        </div>
        <div class="config-item">
          <span>上次保存:</span>
          <span class="config-value">{{ configStatus.lastSave || '从未保存' }}</span>
        </div>
        <div class="config-item">
          <span>配置大小:</span>
          <span class="config-value">{{ configStatus.size || '0' }} 字节</span>
        </div>
      </div>

      <div class="config-section">
        <h4>当前设置</h4>
        <div class="config-item">
          <span>音量:</span>
          <span class="config-value">{{ volume }}%</span>
        </div>
        <div class="config-item">
          <span>播放模式:</span>
          <span class="config-value">{{ getPlayModeText() }}</span>
        </div>
        <div class="config-item">
          <span>当前文件夹:</span>
          <span class="config-value folder-path">{{ currentFolder || '未选择' }}</span>
        </div>
        <div class="config-item">
          <span>播放列表:</span>
          <span class="config-value">{{ tracks.length }} 首歌曲</span>
        </div>
        <div class="config-item">
          <span>当前歌曲:</span>
          <span class="config-value">{{ currentTrack?.title || '无' }}</span>
        </div>
      </div>

      <div class="config-section">
        <h4>配置管理</h4>
        <div class="config-buttons">
          <button @click="saveConfig" class="config-btn save-btn">
            立即保存
          </button>
          <button @click="loadConfig" class="config-btn load-btn">
            重新加载
          </button>
          <button @click="exportConfig" class="config-btn export-btn">
            导出配置
          </button>
          <button @click="clearConfig" class="config-btn clear-btn">
            清除配置
          </button>
        </div>
      </div>

      <div class="config-section">
        <h4>自动保存</h4>
        <div class="config-item">
          <label class="checkbox-label">
            <input 
              type="checkbox" 
              v-model="autoSave" 
              @change="toggleAutoSave"
            />
            启用自动保存
          </label>
        </div>
        <div class="config-info">
          <p>自动保存会在配置发生变化时自动保存到本地文件</p>
        </div>
      </div>
    </div>
  </div>
  
  <button v-else @click="showConfig = true" class="config-toggle">
    ⚙️ 设置
  </button>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { ConfigService } from '../services/configService.js';

const props = defineProps({
  volume: Number,
  playMode: String,
  currentFolder: String,
  tracks: Array,
  currentTrack: Object,
  getPlayModeText: Function
});

const emit = defineEmits(['reload-config']);

const showConfig = ref(false);
const autoSave = ref(true);
const configStatus = ref({
  exists: false,
  lastSave: null,
  size: 0
});

// 更新配置状态
const updateConfigStatus = async () => {
  try {
    const config = await ConfigService.loadConfig();
    configStatus.value = {
      exists: true,
      lastSave: config.lastSaveTime ? new Date(config.lastSaveTime).toLocaleString() : null,
      size: JSON.stringify(config).length
    };
  } catch (error) {
    configStatus.value = {
      exists: false,
      lastSave: null,
      size: 0
    };
  }
};

// 立即保存配置
const saveConfig = async () => {
  try {
    const config = {
      volume: props.volume,
      playMode: props.playMode,
      currentFolder: props.currentFolder,
      tracks: props.tracks,
      currentTrackIndex: props.tracks.findIndex(t => t.id === props.currentTrack?.id),
      currentTime: 0 // 不保存当前播放时间
    };
    
    await ConfigService.saveConfig(config);
    await updateConfigStatus();
    alert('配置保存成功！');
  } catch (error) {
    console.error('保存配置失败:', error);
    alert('保存配置失败: ' + error.message);
  }
};

// 重新加载配置
const loadConfig = async () => {
  try {
    emit('reload-config');
    await updateConfigStatus();
    alert('配置重新加载成功！');
  } catch (error) {
    console.error('加载配置失败:', error);
    alert('加载配置失败: ' + error.message);
  }
};

// 导出配置
const exportConfig = async () => {
  try {
    const config = await ConfigService.loadConfig();
    const blob = new Blob([JSON.stringify(config, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `music-player-config-${new Date().toISOString().slice(0, 19)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    alert('配置已导出！');
  } catch (error) {
    console.error('导出配置失败:', error);
    alert('导出配置失败: ' + error.message);
  }
};

// 清除配置
const clearConfig = async () => {
  if (confirm('确定要清除所有配置吗？这将删除保存的播放列表、设置等信息。')) {
    try {
      await ConfigService.clearConfig();
      await updateConfigStatus();
      alert('配置已清除！');
    } catch (error) {
      console.error('清除配置失败:', error);
      alert('清除配置失败: ' + error.message);
    }
  }
};

// 切换自动保存
const toggleAutoSave = () => {
  localStorage.setItem('music_player_auto_save', autoSave.value.toString());
};

onMounted(async () => {
  await updateConfigStatus();
  // 恢复自动保存设置
  const savedAutoSave = localStorage.getItem('music_player_auto_save');
  if (savedAutoSave !== null) {
    autoSave.value = savedAutoSave === 'true';
  }
});
</script>

<style scoped>
.config-panel {
  position: fixed;
  top: 20px;
  left: 20px;
  width: 450px;
  max-height: 70vh;
  background: rgba(0, 0, 0, 0.9);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 12px;
  color: white;
  font-size: 0.9rem;
  z-index: 1001;
  overflow: hidden;
}

.config-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  background: rgba(255, 255, 255, 0.1);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.config-header h3 {
  margin: 0;
  font-size: 1rem;
  color: #ffd700;
}

.close-btn {
  background: none;
  border: none;
  color: white;
  font-size: 1.5rem;
  cursor: pointer;
  padding: 0;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.config-content {
  padding: 1rem;
  max-height: calc(70vh - 80px);
  overflow-y: auto;
}

.config-section {
  margin-bottom: 1.5rem;
}

.config-section h4 {
  margin: 0 0 0.5rem 0;
  font-size: 0.9rem;
  color: #ffd700;
  border-bottom: 1px solid rgba(255, 215, 0, 0.3);
  padding-bottom: 0.25rem;
}

.config-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
  font-size: 0.85rem;
}

.config-value {
  color: #e5e7eb;
  max-width: 250px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.folder-path {
  font-family: 'Courier New', monospace;
  font-size: 0.75rem;
}

.config-buttons {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.5rem;
}

.config-btn {
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: white;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.8rem;
  transition: all 0.3s ease;
}

.config-btn:hover {
  background: rgba(255, 255, 255, 0.2);
  transform: translateY(-1px);
}

.save-btn {
  border-color: rgba(34, 197, 94, 0.5);
  background: rgba(34, 197, 94, 0.1);
}

.save-btn:hover {
  background: rgba(34, 197, 94, 0.2);
}

.load-btn {
  border-color: rgba(59, 130, 246, 0.5);
  background: rgba(59, 130, 246, 0.1);
}

.load-btn:hover {
  background: rgba(59, 130, 246, 0.2);
}

.export-btn {
  border-color: rgba(245, 158, 11, 0.5);
  background: rgba(245, 158, 11, 0.1);
}

.export-btn:hover {
  background: rgba(245, 158, 11, 0.2);
}

.clear-btn {
  border-color: rgba(239, 68, 68, 0.5);
  background: rgba(239, 68, 68, 0.1);
}

.clear-btn:hover {
  background: rgba(239, 68, 68, 0.2);
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
  font-size: 0.85rem;
}

.checkbox-label input[type="checkbox"] {
  width: 16px;
  height: 16px;
  accent-color: #ffd700;
}

.config-info {
  margin-top: 0.5rem;
  padding: 0.5rem;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 4px;
  font-size: 0.75rem;
  color: #9ca3af;
  line-height: 1.4;
}

.config-toggle {
  position: fixed;
  top: 20px;
  left: 20px;
  background: rgba(0, 0, 0, 0.8);
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: white;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.8rem;
  z-index: 999;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.config-toggle:hover {
  background: rgba(0, 0, 0, 0.9);
}
</style>
