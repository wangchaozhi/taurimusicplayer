<template>
  <div class="debug-panel" v-if="showDebug">
    <div class="debug-header">
      <h3>调试信息</h3>
      <button @click="showDebug = false" class="close-btn">×</button>
    </div>
    
    <div class="debug-content">
      <div class="debug-section">
        <h4>当前状态</h4>
        <div class="debug-item">
          <span>播放状态:</span>
          <span :class="{ 'status-playing': isPlaying, 'status-stopped': !isPlaying }">
            {{ isPlaying ? '播放中' : '已停止' }}
          </span>
        </div>
        <div class="debug-item">
          <span>当前曲目:</span>
          <span>{{ currentTrack?.title || '无' }}</span>
        </div>
        <div class="debug-item">
          <span>文件路径:</span>
          <span class="file-path">{{ currentTrackPath || '无' }}</span>
        </div>
        <div class="debug-item">
          <span>音量:</span>
          <span>{{ volume }}%</span>
        </div>
      </div>
      
      <div class="debug-section">
        <h4>音频信息</h4>
        <div class="debug-item">
          <span>当前时间:</span>
          <span>{{ formatTime(currentTime) }}</span>
        </div>
        <div class="debug-item">
          <span>总时长:</span>
          <span>{{ formatTime(duration) }}</span>
        </div>
        <div class="debug-item">
          <span>加载状态:</span>
          <span :class="{ 'status-loaded': isLoaded, 'status-loading': !isLoaded }">
            {{ isLoaded ? '已加载' : '加载中' }}
          </span>
        </div>
      </div>
      
      <div class="debug-section">
        <h4>错误日志</h4>
        <div class="error-log">
          <div v-for="(error, index) in errorLog" :key="index" class="error-item">
            <span class="error-time">{{ error.time }}</span>
            <span class="error-message">{{ error.message }}</span>
          </div>
          <div v-if="errorLog.length === 0" class="no-errors">
            暂无错误
          </div>
        </div>
        <button @click="clearErrorLog" class="clear-btn">清除日志</button>
      </div>
      
      <div class="debug-section">
        <h4>测试功能</h4>
        <div class="test-buttons">
          <button @click="testAudio" class="test-btn">测试音频播放</button>
          <button @click="testFileAccess" class="test-btn">测试文件访问</button>
          <button @click="exportDebugInfo" class="test-btn">导出调试信息</button>
        </div>
      </div>
    </div>
  </div>
  
  <button v-else @click="showDebug = true" class="debug-toggle">
    调试
  </button>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { webAudioService } from '../services/webAudioService.js';
import { convertFileSrc } from '@tauri-apps/api/core';

const props = defineProps({
  isPlaying: Boolean,
  currentTrack: Object,
  volume: Number
});

const showDebug = ref(false);
const currentTime = ref(0);
const duration = ref(0);
const isLoaded = ref(false);
const errorLog = ref([]);

// 格式化时间
const formatTime = (seconds) => {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

// 当前文件路径
const currentTrackPath = computed(() => {
  return webAudioService.getCurrentTrackPath();
});

// 添加错误到日志
const addError = (message) => {
  const time = new Date().toLocaleTimeString();
  errorLog.value.unshift({ time, message });
  if (errorLog.value.length > 10) {
    errorLog.value = errorLog.value.slice(0, 10);
  }
};

// 清除错误日志
const clearErrorLog = () => {
  errorLog.value = [];
};

// 测试音频播放
const testAudio = async () => {
  try {
    addError('开始测试音频播放...');
    const result = await webAudioService.testAudioPlayback();
    if (result) {
      addError('音频播放测试成功 - 应该听到一个A4音符');
    } else {
      addError('音频播放测试失败');
    }
  } catch (error) {
    addError(`音频测试失败: ${error.message}`);
  }
};

// 测试文件访问
const testFileAccess = async () => {
  try {
    addError('开始测试文件访问...');
    if (currentTrackPath.value) {
      addError(`当前文件路径: ${currentTrackPath.value}`);
      
      // 测试文件是否存在
      try {
        const response = await fetch(convertFileSrc(currentTrackPath.value), { method: 'HEAD' });
        if (response.ok) {
          addError('文件访问测试成功 - 文件可以访问');
        } else {
          addError(`文件访问测试失败 - HTTP状态: ${response.status}`);
        }
      } catch (fetchError) {
        addError(`文件访问测试失败: ${fetchError.message}`);
      }
    } else {
      addError('没有当前文件路径');
    }
  } catch (error) {
    addError(`文件访问测试失败: ${error.message}`);
  }
};

// 导出调试信息
const exportDebugInfo = () => {
  const debugInfo = {
    timestamp: new Date().toISOString(),
    currentTrack: props.currentTrack,
    isPlaying: props.isPlaying,
    volume: props.volume,
    currentTime: currentTime.value,
    duration: duration.value,
    isLoaded: isLoaded.value,
    currentTrackPath: currentTrackPath.value,
    errorLog: errorLog.value
  };
  
  const blob = new Blob([JSON.stringify(debugInfo, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `debug-info-${new Date().toISOString().slice(0, 19)}.json`;
  a.click();
  URL.revokeObjectURL(url);
  
  addError('调试信息已导出');
};

// 更新状态
const updateStatus = () => {
  currentTime.value = webAudioService.getCurrentTime();
  duration.value = webAudioService.getDuration();
  isLoaded.value = duration.value > 0;
};

let statusInterval;

onMounted(() => {
  statusInterval = setInterval(updateStatus, 1000);
});

onUnmounted(() => {
  if (statusInterval) {
    clearInterval(statusInterval);
  }
});
</script>

<style scoped>
.debug-panel {
  position: fixed;
  top: 20px;
  right: 20px;
  width: 400px;
  max-height: 600px;
  background: rgba(0, 0, 0, 0.9);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 12px;
  color: white;
  font-size: 0.9rem;
  z-index: 1000;
  overflow: hidden;
}

.debug-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  background: rgba(255, 255, 255, 0.1);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.debug-header h3 {
  margin: 0;
  font-size: 1rem;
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

.debug-content {
  padding: 1rem;
  max-height: 500px;
  overflow-y: auto;
}

.debug-section {
  margin-bottom: 1.5rem;
}

.debug-section h4 {
  margin: 0 0 0.5rem 0;
  font-size: 0.9rem;
  color: #ffd700;
}

.debug-item {
  display: flex;
  justify-content: space-between;
  margin-bottom: 0.25rem;
  font-size: 0.8rem;
}

.file-path {
  max-width: 200px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.status-playing {
  color: #4ade80;
}

.status-stopped {
  color: #f87171;
}

.status-loaded {
  color: #4ade80;
}

.status-loading {
  color: #fbbf24;
}

.error-log {
  max-height: 150px;
  overflow-y: auto;
  background: rgba(0, 0, 0, 0.3);
  border-radius: 6px;
  padding: 0.5rem;
  margin-bottom: 0.5rem;
}

.error-item {
  margin-bottom: 0.25rem;
  font-size: 0.75rem;
}

.error-time {
  color: #9ca3af;
  margin-right: 0.5rem;
}

.error-message {
  color: #f87171;
}

.no-errors {
  color: #9ca3af;
  font-style: italic;
  text-align: center;
  padding: 0.5rem;
}

.clear-btn, .test-btn {
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: white;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.75rem;
  margin-right: 0.5rem;
  margin-bottom: 0.5rem;
}

.clear-btn:hover, .test-btn:hover {
  background: rgba(255, 255, 255, 0.2);
}

.test-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.debug-toggle {
  position: fixed;
  top: 20px;
  right: 20px;
  background: rgba(0, 0, 0, 0.8);
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: white;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.8rem;
  z-index: 999;
}

.debug-toggle:hover {
  background: rgba(0, 0, 0, 0.9);
}
</style>
