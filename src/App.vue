<script setup>
import { ref } from 'vue';
import { Volume2, FolderOpen, Music, List, Shuffle, RotateCcw } from "lucide-vue-next";

import AudioVisualizer from './components/AudioVisualizer.vue';
import PlayerControls from './components/PlayerControls.vue';
import PlayList from './components/PlayList.vue';
import DebugPanel from './components/DebugPanel.vue';
import ConfigPanel from './components/ConfigPanel.vue';
import { useMusicPlayer } from './composables/useMusicPlayer.js';

// 进度条拖动状态
const isDragging = ref(false);
const dragValue = ref(0);

// 使用组合式函数
const {
  tracks,
  currentTrack,
  isPlaying,
  volume,
  currentTrackIndex,
  isLoading,
  currentFolder,
  loadError,
  playMode,
  currentTime,
  duration,
  formatTime,
  loadMusicFolder,
  playTrack,
  togglePlayback,
  stopPlayback,
  previousTrack,
  nextTrack,
  setVolume,
  setProgress,
  togglePlayMode,
  getPlayModeText,
  resumeFromSavedProgress
} = useMusicPlayer(isDragging);

// 处理错误的辅助函数
const handleError = (error, defaultMessage) => {
  console.error('错误详情:', error);
  console.error('错误类型:', typeof error);
  console.error('错误堆栈:', error.stack);
  
  let errorMessage = '';
  
  // 安全地获取错误消息
  if (error && typeof error === 'object') {
    // 检查是否是Event对象
    if (error instanceof Event) {
      errorMessage = '音频播放事件错误';
    } else if (error.message) {
      errorMessage = error.message;
    } else if (error.toString) {
      errorMessage = error.toString();
    } else {
      errorMessage = defaultMessage;
    }
  } else if (typeof error === 'string') {
    errorMessage = error;
  } else {
    errorMessage = defaultMessage;
  }
  
  // 清理错误消息，移除重复的"播放失败:"前缀
  errorMessage = errorMessage.replace(/播放失败:\s*播放失败:\s*/g, '播放失败: ');
  
  // 提供更友好的错误信息
  if (errorMessage && errorMessage.includes('音频文件加载超时')) {
    errorMessage = '音频文件加载超时，请检查文件是否存在且可访问';
  } else if (errorMessage && errorMessage.includes('格式不支持')) {
    errorMessage = '音频格式不支持，请确保文件是有效的MP3、FLAC、WAV或OGG格式';
  } else if (errorMessage && errorMessage.includes('网络错误')) {
    errorMessage = '无法访问音频文件，请检查文件路径和权限';
  } else if (errorMessage && errorMessage.includes('权限')) {
    errorMessage = '没有访问文件的权限，请检查文件权限设置';
  } else if (errorMessage && errorMessage.includes('音频加载失败')) {
    errorMessage = '音频文件加载失败，请检查文件是否存在且格式正确';
  } else if (errorMessage && errorMessage.includes('无法加载音频文件')) {
    errorMessage = '无法加载音频文件，请检查文件路径和权限';
  }
  
  alert(errorMessage);
};

// 包装函数以处理错误
const handleLoadMusicFolder = async () => {
  try {
    await loadMusicFolder();
  } catch (error) {
    handleError(error, "加载音乐文件夹失败");
  }
};

const handlePlayTrack = async (track, index) => {
  try {
    await playTrack(track, index);
  } catch (error) {
    handleError(error, "播放失败");
  }
};

const handleTogglePlayback = async () => {
  try {
    await togglePlayback();
  } catch (error) {
    handleError(error, "播放控制失败");
  }
};

const handleStopPlayback = async () => {
  try {
    await stopPlayback();
  } catch (error) {
    handleError(error, "停止播放失败");
  }
};

const handlePreviousTrack = async () => {
  try {
    await previousTrack();
  } catch (error) {
    handleError(error, "切换上一首失败");
  }
};

const handleNextTrack = async () => {
  try {
    await nextTrack();
  } catch (error) {
    handleError(error, "切换下一首失败");
  }
};

const handleSetVolume = async (newVolume) => {
  try {
    await setVolume(newVolume);
  } catch (error) {
    handleError(error, "设置音量失败");
  }
};

const handleTogglePlayMode = () => {
  try {
    togglePlayMode();
  } catch (error) {
    handleError(error, "切换播放模式失败");
  }
};

const handleSetProgress = async (newTime) => {
  try {
    await setProgress(newTime);
  } catch (error) {
    handleError(error, "设置播放进度失败");
  }
};

// 进度条拖动开始
const handleProgressDragStart = () => {
  isDragging.value = true;
};

// 进度条拖动中 - 只更新显示值，不设置音频位置
const handleProgressDrag = (event) => {
  dragValue.value = parseFloat(event.target.value);
};

// 进度条拖动结束 - 设置音频位置
const handleProgressDragEnd = async (event) => {
  const newTime = parseFloat(event.target.value);
  await handleSetProgress(newTime);
  isDragging.value = false;
};

// 重新加载配置
const handleReloadConfig = async () => {
  // 这个函数会在ConfigPanel中调用，触发配置重新加载
  // useMusicPlayer中的loadSavedConfig会在组件挂载时自动调用
  window.location.reload();
};

// 从保存的进度恢复播放
const handleResumeFromSavedProgress = async () => {
  try {
    await resumeFromSavedProgress();
  } catch (error) {
    handleError(error, "恢复播放失败");
  }
};
</script>

<template>
  <div class="music-player">
    <!-- 头部 -->
    <header class="header">
      <div class="header-content">
        <div class="logo">
          <Music class="logo-icon" />
          <h1>音乐播放器</h1>
        </div>

      </div>
    </header>

    <div class="main-content">
      <div class="content-layout">
        <!-- 左侧播放控制区域 -->
        <div class="player-section">
          <div class="current-track-info">
            <div v-if="currentTrack" class="track-info">
              <h3>{{ currentTrack.title }}</h3>
              <p>{{ currentTrack.artist }} - {{ currentTrack.album }}</p>
              <div v-if="currentTime > 0 && !isPlaying" class="resume-section">
                <p class="resume-text">上次播放到 {{ formatTime(currentTime) }}</p>
                <button @click="handleResumeFromSavedProgress" class="resume-btn">
                  继续播放
                </button>
              </div>
            </div>
            <div v-else class="no-track">
              <p>未选择音乐</p>
            </div>
          </div>

          <!-- 音频可视化 -->
          <AudioVisualizer :is-playing="isPlaying" />

          <PlayerControls
            :is-playing="isPlaying"
            :can-go-previous="currentTrackIndex > 0"
            :can-go-next="currentTrackIndex < tracks.length - 1"
            @toggle="handleTogglePlayback"
            @stop="handleStopPlayback"
            @previous="handlePreviousTrack"
            @next="handleNextTrack"
          />

          <!-- 进度条 -->
          <div class="progress-control">
            <span class="time-text">{{ formatTime(isDragging ? dragValue : currentTime) }}</span>
            <div class="progress-bar-container">
              <input
                type="range"
                :value="isDragging ? dragValue : currentTime"
                @mousedown="handleProgressDragStart"
                @input="handleProgressDrag"
                @mouseup="handleProgressDragEnd"
                @touchstart="handleProgressDragStart"
                @touchend="handleProgressDragEnd"
                :min="0"
                :max="duration || 0"
                step="0.1"
                class="progress-bar"
              />
            </div>
            <span class="time-text">{{ formatTime(duration) }}</span>
          </div>

          <div class="volume-control">
            <Volume2 class="volume-icon" />
            <input
              type="range"
              v-model="volume"
              @input="handleSetVolume($event.target.value)"
              min="0"
              max="100"
              class="volume-slider"
            />
            <span class="volume-text">{{ volume }}%</span>
          </div>

          <!-- 播放模式控制 -->
          <div class="play-mode-control">
            <button @click="handleTogglePlayMode" class="play-mode-btn">
              <component 
                :is="playMode === 'sequence' ? 'List' : playMode === 'random' ? 'Shuffle' : 'RotateCcw'" 
                class="mode-icon" 
              />
              <span class="mode-text">{{ getPlayModeText() }}</span>
            </button>
          </div>

          <!-- 文件夹选择区域 -->
          <div class="folder-selection">
            <button 
              @click="handleLoadMusicFolder" 
              class="select-folder-btn" 
              :disabled="isLoading"
            >
              <FolderOpen class="icon" />
              {{ isLoading ? '扫描中...' : '选择音乐文件夹' }}
            </button>
            
            <!-- 加载错误信息 -->
            <div v-if="loadError" class="error-info">
              <p>{{ loadError }}</p>
            </div>
            
            <!-- 文件夹信息 -->
            <div v-else-if="currentFolder" class="folder-info">
              <div class="folder-path">
                <p><strong>当前文件夹:</strong></p>
                <p class="path-text">{{ currentFolder }}</p>
              </div>
              <div class="tracks-count">
                <p>已加载 <strong>{{ tracks.length }}</strong> 首音乐</p>
              </div>
            </div>
            
            <!-- 提示信息 -->
            <div v-else class="help-info">
              <p>请选择包含音乐文件的文件夹</p>
              <p class="supported-formats">支持格式: MP3, FLAC, WAV, OGG</p>
            </div>
          </div>
        </div>

        <!-- 右侧播放列表 -->
        <div class="playlist-container">
          <PlayList
            :tracks="tracks"
            :current-track="currentTrack"
            :format-time="formatTime"
            @play-track="handlePlayTrack"
          />
        </div>
      </div>
    </div>
    
    <!-- 配置面板 -->
    <ConfigPanel
      :volume="Number(volume)"
      :play-mode="playMode"
      :current-folder="currentFolder"
      :tracks="tracks"
      :current-track="currentTrack"
      :get-play-mode-text="getPlayModeText"
      @reload-config="handleReloadConfig"
    />
    
    <!-- 调试面板 -->
    <DebugPanel 
      :is-playing="isPlaying"
      :current-track="currentTrack"
      :volume="Number(volume)"
    />
  </div>
</template>

<style scoped>
.music-player {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.header {
  background: rgba(0, 0, 0, 0.2);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  padding: 1rem 2rem;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  max-width: 1200px;
  margin: 0 auto;
}

.logo {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.logo-icon {
  width: 2rem;
  height: 2rem;
  color: #ffd700;
}

.logo h1 {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 600;
}

.load-folder-btn {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: white;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  font-weight: 500;
}

.load-folder-btn:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.2);
  transform: translateY(-2px);
}

.load-folder-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  max-width: 1400px;
  margin: 0 auto;
  width: 100%;
  padding: 2rem;
}

.content-layout {
  display: flex;
  gap: 2rem;
  height: 100%;
}

.player-section {
  flex: 0 0 400px;
  background: rgba(0, 0, 0, 0.2);
  backdrop-filter: blur(10px);
  border-radius: 16px;
  padding: 2rem;
  border: 1px solid rgba(255, 255, 255, 0.1);
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.playlist-container {
  flex: 1;
  min-width: 0;
}

.current-track-info {
  text-align: center;
}

.track-info h3 {
  margin: 0 0 0.5rem 0;
  font-size: 1.5rem;
  font-weight: 600;
}

.track-info p {
  margin: 0;
  opacity: 0.8;
  font-size: 1rem;
}

.no-track p {
  margin: 0;
  opacity: 0.6;
  font-style: italic;
}

.resume-section {
  margin-top: 1rem;
  padding: 0.75rem;
  background: rgba(255, 215, 0, 0.1);
  border: 1px solid rgba(255, 215, 0, 0.3);
  border-radius: 8px;
  text-align: center;
}

.resume-text {
  margin: 0 0 0.5rem 0;
  font-size: 0.9rem;
  color: #ffd700;
  opacity: 0.9;
}

.resume-btn {
  background: rgba(255, 215, 0, 0.2);
  border: 1px solid rgba(255, 215, 0, 0.5);
  color: #ffd700;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.9rem;
  font-weight: 500;
  transition: all 0.3s ease;
}

.resume-btn:hover {
  background: rgba(255, 215, 0, 0.3);
  border-color: rgba(255, 215, 0, 0.7);
  transform: translateY(-1px);
}

.icon {
  width: 1.5rem;
  height: 1.5rem;
}

.progress-control {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin: 1rem 0;
}

.progress-bar-container {
  flex: 1;
}

.progress-bar {
  width: 100%;
  height: 6px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 3px;
  outline: none;
  -webkit-appearance: none;
  appearance: none;
  cursor: pointer;
}

.progress-bar::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 16px;
  height: 16px;
  background: #ffd700;
  border-radius: 50%;
  cursor: pointer;
  border: 2px solid rgba(255, 255, 255, 0.3);
  transition: all 0.2s ease;
}

.progress-bar::-webkit-slider-thumb:hover {
  transform: scale(1.2);
  border-color: rgba(255, 255, 255, 0.5);
}

.progress-bar::-moz-range-thumb {
  width: 16px;
  height: 16px;
  background: #ffd700;
  border-radius: 50%;
  cursor: pointer;
  border: 2px solid rgba(255, 255, 255, 0.3);
  transition: all 0.2s ease;
}

.progress-bar::-moz-range-thumb:hover {
  transform: scale(1.2);
  border-color: rgba(255, 255, 255, 0.5);
}

.time-text {
  min-width: 3rem;
  text-align: center;
  font-size: 0.9rem;
  opacity: 0.8;
  font-family: 'Courier New', monospace;
}

.volume-control {
  display: flex;
  align-items: center;
  gap: 1rem;
  max-width: 300px;
  margin: 0 auto;
}

.volume-icon {
  width: 1.5rem;
  height: 1.5rem;
  opacity: 0.8;
}

.volume-slider {
  flex: 1;
  height: 6px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 3px;
  outline: none;
  -webkit-appearance: none;
  appearance: none;
}

.volume-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 16px;
  height: 16px;
  background: #ffd700;
  border-radius: 50%;
  cursor: pointer;
  border: 2px solid rgba(255, 255, 255, 0.3);
}

.volume-slider::-moz-range-thumb {
  width: 16px;
  height: 16px;
  background: #ffd700;
  border-radius: 50%;
  cursor: pointer;
  border: 2px solid rgba(255, 255, 255, 0.3);
}

.volume-text {
  min-width: 3rem;
  text-align: right;
  font-size: 0.9rem;
  opacity: 0.8;
}

.play-mode-control {
  display: flex;
  justify-content: center;
  margin-top: 1rem;
}

.play-mode-btn {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: white;
  padding: 0.75rem 1rem;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 0.9rem;
}

.play-mode-btn:hover {
  background: rgba(255, 255, 255, 0.2);
  transform: translateY(-1px);
}

.mode-icon {
  width: 1.25rem;
  height: 1.25rem;
}

.mode-text {
  font-weight: 500;
}

.folder-selection {
  text-align: center;
  padding-top: 1rem;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.select-folder-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  background: rgba(255, 215, 0, 0.2);
  border: 1px solid rgba(255, 215, 0, 0.4);
  color: white;
  padding: 1rem 1.5rem;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
  font-weight: 500;
  width: 100%;
  font-size: 0.95rem;
}

.select-folder-btn:hover:not(:disabled) {
  background: rgba(255, 215, 0, 0.3);
  border-color: rgba(255, 215, 0, 0.6);
  transform: translateY(-2px);
}

.select-folder-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
}

.folder-info {
  margin-top: 1rem;
  padding: 0.75rem;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  font-size: 0.9rem;
}

.folder-info p {
  margin: 0;
  opacity: 0.9;
}

.folder-path {
  margin-bottom: 0.75rem;
}

.path-text {
  font-size: 0.8rem;
  word-break: break-all;
  opacity: 0.8;
  margin-top: 0.25rem;
}

.tracks-count {
  padding: 0.5rem;
  background: rgba(255, 215, 0, 0.1);
  border-radius: 6px;
  border: 1px solid rgba(255, 215, 0, 0.2);
}

.error-info {
  margin-top: 1rem;
  padding: 0.75rem;
  background: rgba(220, 53, 69, 0.2);
  border: 1px solid rgba(220, 53, 69, 0.4);
  border-radius: 8px;
  color: #ffcccc;
}

.error-info p {
  margin: 0;
  font-size: 0.9rem;
}

.help-info {
  margin-top: 1rem;
  padding: 0.75rem;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 8px;
  text-align: center;
}

.help-info p {
  margin: 0;
  opacity: 0.8;
  font-size: 0.9rem;
}

.help-info .supported-formats {
  margin-top: 0.5rem;
  font-size: 0.8rem;
  opacity: 0.6;
}



/* 响应式设计 */
@media (max-width: 1024px) {
  .content-layout {
    flex-direction: column;
  }
  
  .player-section {
    flex: none;
  }
  
  .playlist-container {
    flex: 1;
    min-height: 400px;
  }
}

@media (max-width: 768px) {
  .header {
    padding: 1rem;
  }
  
  .header-content {
    flex-direction: column;
    gap: 1rem;
  }
  
  .main-content {
    padding: 1rem;
  }
  
  .player-section {
    padding: 1.5rem;
  }
  
  .content-layout {
    gap: 1rem;
  }
}
</style>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  overflow: hidden;
}

#app {
  height: 100vh;
}


</style>
