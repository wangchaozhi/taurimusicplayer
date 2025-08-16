<template>
  <div class="playlist-section">
    <div class="playlist-header">
      <h2>播放列表 ({{ filteredTracks.length }} / {{ tracks.length }} 首)</h2>
      <div class="search-container">
        <Search class="search-icon" />
        <input 
          v-model="searchQuery"
          type="text" 
          placeholder="搜索歌曲..." 
          class="search-input"
        />
        <button 
          v-if="searchQuery" 
          @click="clearSearch" 
          class="clear-search-btn"
        >
          <X class="clear-icon" />
        </button>
      </div>
    </div>
    <div class="track-list">
      <div v-if="tracks.length === 0" class="empty-playlist">
        <p>播放列表为空，请选择音乐文件夹</p>
      </div>
      <div v-else-if="filteredTracks.length === 0" class="empty-search">
        <p>没有找到匹配的歌曲</p>
        <p class="search-hint">尝试搜索歌曲名、歌手或专辑</p>
      </div>
      <div 
        v-else
        v-for="(track, index) in filteredTracks" 
        :key="track.id"
        @click="$emit('play-track', track, getOriginalIndex(track))"
        class="track-item"
        :class="{ 'active': currentTrack && currentTrack.id === track.id }"
      >
        <div class="track-number">
          {{ index + 1 }}
        </div>
        <div class="track-details">
          <div class="track-title">{{ track.title }}</div>
          <div class="track-artist">{{ track.artist }}</div>
        </div>
        <div class="track-duration">
          <Clock class="duration-icon" />
          {{ formatTime(track.duration) }}
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { Clock, Search, X } from "lucide-vue-next";
import { ref, computed } from 'vue';

const props = defineProps({
  tracks: {
    type: Array,
    default: () => []
  },
  currentTrack: {
    type: Object,
    default: null
  },
  formatTime: {
    type: Function,
    required: true
  }
});

const emit = defineEmits(['play-track']);

// 搜索相关
const searchQuery = ref('');

// 过滤后的曲目列表
const filteredTracks = computed(() => {
  if (!searchQuery.value.trim()) {
    return props.tracks;
  }
  
  const query = searchQuery.value.toLowerCase().trim();
  return props.tracks.filter(track => {
    return (
      track.title.toLowerCase().includes(query) ||
      track.artist.toLowerCase().includes(query) ||
      track.album.toLowerCase().includes(query)
    );
  });
});

// 获取原始索引（用于播放）
const getOriginalIndex = (track) => {
  return props.tracks.findIndex(t => t.id === track.id);
};

// 清除搜索
const clearSearch = () => {
  searchQuery.value = '';
};
</script>

<style scoped>
.playlist-section {
  background: rgba(0, 0, 0, 0.2);
  backdrop-filter: blur(10px);
  border-radius: 16px;
  padding: 2rem;
  border: 1px solid rgba(255, 255, 255, 0.1);
  flex: 1;
  display: flex;
  flex-direction: column;
}

.playlist-header {
  margin-bottom: 1.5rem;
}

.playlist-section h2 {
  margin: 0 0 1rem 0;
  font-size: 1.25rem;
  font-weight: 600;
  opacity: 0.9;
  color: white;
}

.search-container {
  position: relative;
  display: flex;
  align-items: center;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 8px;
  padding: 0.5rem;
}

.search-icon {
  width: 1rem;
  height: 1rem;
  color: rgba(255, 255, 255, 0.6);
  margin-right: 0.5rem;
}

.search-input {
  flex: 1;
  background: none;
  border: none;
  outline: none;
  color: white;
  font-size: 0.9rem;
  padding: 0.25rem 0;
}

.search-input::placeholder {
  color: rgba(255, 255, 255, 0.5);
}

.clear-search-btn {
  background: none;
  border: none;
  cursor: pointer;
  padding: 0.25rem;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-left: 0.5rem;
  transition: background-color 0.2s;
}

.clear-search-btn:hover {
  background: rgba(255, 255, 255, 0.1);
}

.clear-icon {
  width: 0.875rem;
  height: 0.875rem;
  color: rgba(255, 255, 255, 0.6);
}

.empty-search {
  text-align: center;
  padding: 2rem;
  color: white;
  opacity: 0.6;
}

.empty-search p {
  margin: 0;
}

.search-hint {
  font-size: 0.8rem;
  margin-top: 0.5rem !important;
  opacity: 0.8;
}

.track-list {
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
  max-height: calc(100vh - 200px);
  padding-right: 8px;
}

/* 自定义滚动条样式 */
.track-list::-webkit-scrollbar {
  width: 6px;
}

.track-list::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 3px;
}

.track-list::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.3);
  border-radius: 3px;
}

.track-list::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.5);
}

.empty-playlist {
  text-align: center;
  padding: 3rem;
  opacity: 0.6;
  color: white;
}

.track-item {
  display: flex;
  align-items: center;
  padding: 1rem;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 1px solid transparent;
  margin-bottom: 0.5rem;
  color: white;
}

.track-item:hover {
  background: rgba(255, 255, 255, 0.1);
  transform: translateX(4px);
}

.track-item.active {
  background: rgba(255, 215, 0, 0.2);
  border-color: rgba(255, 215, 0, 0.4);
}

.track-number {
  width: 2rem;
  text-align: center;
  opacity: 0.7;
  font-weight: 500;
}

.track-details {
  flex: 1;
  margin-left: 1rem;
}

.track-title {
  font-weight: 600;
  margin-bottom: 0.25rem;
}

.track-artist {
  opacity: 0.7;
  font-size: 0.9rem;
}

.track-duration {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  opacity: 0.7;
  font-size: 0.9rem;
}

.duration-icon {
  width: 1rem;
  height: 1rem;
}

/* 滚动条样式 */
.track-list::-webkit-scrollbar {
  width: 8px;
}

.track-list::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 4px;
}

.track-list::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.3);
  border-radius: 4px;
}

.track-list::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.5);
}
</style>
