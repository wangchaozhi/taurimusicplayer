import { ref, onMounted, onUnmounted, watch } from 'vue';
import { AudioService } from '../services/audioService.js';
import { ConfigService } from '../services/configService.js';
import { open } from "@tauri-apps/plugin-dialog";

export function useMusicPlayer(isDragging = null) {
  // 响应式状态
  const tracks = ref([]);
  const currentTrack = ref(null);
  const isPlaying = ref(false);
  const volume = ref(70);
  const currentTrackIndex = ref(-1);
  const isLoading = ref(false);
  const currentFolder = ref('');
  const loadError = ref('');
  const playMode = ref('sequence'); // 'sequence', 'random', 'repeat-one'
  const currentTime = ref(0);
  const duration = ref(0);

  let stateUpdateInterval;
  let configSaveTimeout = null;
  let isLoadingConfig = false;

  // 加载保存的配置
  const loadSavedConfig = async () => {
    try {
      isLoadingConfig = true;
      console.log('正在加载保存的配置...');
      const config = await ConfigService.loadConfig();
      
      // 恢复基本设置
      volume.value = config.volume || 70;
      playMode.value = config.playMode || 'sequence';
      currentFolder.value = config.currentFolder || '';
      
      // 如果有文件夹路径，重新加载以确保后端音乐库同步
      if (config.currentFolder) {
        try {
          console.log('重新加载音乐文件夹以同步后端音乐库...');
          const freshTracks = await AudioService.loadMusicFolder(config.currentFolder);
          tracks.value = freshTracks;
          console.log(`重新加载了 ${freshTracks.length} 首歌曲`);
          
          // 如果有保存的播放列表，尝试恢复当前播放歌曲
          if (config.tracks && config.tracks.length > 0 && config.currentTrackIndex >= 0) {
            const savedCurrentTrack = config.tracks[config.currentTrackIndex];
            console.log(`尝试恢复歌曲 - 保存的索引: ${config.currentTrackIndex}, 歌曲: ${savedCurrentTrack?.title}, 路径: ${savedCurrentTrack?.path}`);
            
            if (savedCurrentTrack && savedCurrentTrack.path) {
              // 通过文件路径在新加载的列表中找到对应的歌曲
              const matchedTrackIndex = freshTracks.findIndex(track => track.path === savedCurrentTrack.path);
              console.log(`路径匹配结果 - 新索引: ${matchedTrackIndex}, 原路径: ${savedCurrentTrack.path}`);
              
              if (matchedTrackIndex !== -1) {
                currentTrackIndex.value = matchedTrackIndex;
                currentTrack.value = freshTracks[matchedTrackIndex];
                console.log(`通过路径匹配恢复了当前歌曲: ${currentTrack.value.title}, 新索引: ${matchedTrackIndex}`);
                
                // 初始化音频服务的当前歌曲状态（但不开始播放）
                try {
                  await AudioService.loadTrack(currentTrack.value.id, currentTrack.value.path);
                  console.log('已初始化音频服务的当前歌曲状态');
                  
                  // 恢复播放进度（但不自动播放）
                  if (config.currentTime > 0) {
                    await AudioService.setCurrentTime(config.currentTime);
                    currentTime.value = config.currentTime;
                    console.log(`恢复播放进度到 ${config.currentTime} 秒`);
                  }
                } catch (error) {
                  console.error('初始化音频服务状态失败:', error);
                }
              } else {
                console.warn('无法通过路径匹配找到保存的当前歌曲');
                console.warn('保存的路径:', savedCurrentTrack.path);
                console.warn('可用的路径:', freshTracks.map(t => t.path).slice(0, 5));
              }
            }
          }
        } catch (error) {
          console.warn('重新加载音乐文件夹失败:', error);
          // 如果重新加载失败，使用保存的播放列表
          if (config.tracks && config.tracks.length > 0) {
            tracks.value = config.tracks;
            console.log(`使用保存的播放列表: ${config.tracks.length} 首歌曲`);
          }
        }
      } else if (config.tracks && config.tracks.length > 0) {
        // 没有文件夹路径，直接使用保存的播放列表
        tracks.value = config.tracks;
        console.log(`恢复了 ${config.tracks.length} 首歌曲`);
        
        // 恢复当前播放歌曲
        if (config.currentTrackIndex >= 0 && config.currentTrackIndex < config.tracks.length) {
          currentTrackIndex.value = config.currentTrackIndex;
          currentTrack.value = config.tracks[config.currentTrackIndex];
          
          // 恢复播放进度（但不自动播放）
          if (config.currentTime > 0) {
            currentTime.value = config.currentTime;
            console.log(`恢复播放进度到 ${config.currentTime} 秒`);
          }
        }
      }
      
      console.log('配置加载完成:', config);
    } catch (error) {
      console.error('加载配置失败:', error);
    } finally {
      isLoadingConfig = false;
    }
  };

  // 保存当前配置（防抖）- 不包括播放进度
  const saveCurrentConfig = async () => {
    // 清除之前的定时器
    if (configSaveTimeout) {
      clearTimeout(configSaveTimeout);
    }
    
    // 设置新的定时器，1秒后保存（防抖）
    configSaveTimeout = setTimeout(async () => {
      try {
        const config = {
          volume: volume.value,
          playMode: playMode.value,
          currentFolder: currentFolder.value,
          tracks: tracks.value,
          currentTrackIndex: currentTrackIndex.value,
          currentTime: 0 // 不自动保存播放进度
        };
        
        await ConfigService.saveConfig(config);
        console.log('配置已保存（不包括播放进度）');
      } catch (error) {
        console.error('保存配置失败:', error);
      }
    }, 1000);
  };

  // 保存完整配置（包括播放进度）- 只在程序关闭时调用
  const saveFullConfig = async () => {
    try {
      // 获取实时的播放时间
      const realCurrentTime = await AudioService.getPlaybackState().then(state => state.position || 0).catch(() => 0);
      
      const config = {
        volume: volume.value,
        playMode: playMode.value,
        currentFolder: currentFolder.value,
        tracks: tracks.value,
        currentTrackIndex: currentTrackIndex.value,
        currentTime: realCurrentTime || currentTime.value
      };
      
      await ConfigService.saveConfig(config);
      console.log('完整配置已保存, 当前时间:', config.currentTime);
    } catch (error) {
      console.error('保存完整配置失败:', error);
    }
  };

  // 格式化时间函数
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // 加载音乐文件夹
  const loadMusicFolder = async () => {
    try {
      isLoading.value = true;
      loadError.value = '';
      
      console.log('开始选择文件夹...');
      
      const selected = await open({
        directory: true,
        title: "选择音乐文件夹",
        multiple: false
      });
      
      console.log('文件夹选择结果:', selected);
      
      if (selected) {
        console.log('选择的文件夹:', selected);
        currentFolder.value = selected;
        
        console.log('开始加载音乐文件...');
        const loadedTracks = await AudioService.loadMusicFolder(selected);
        tracks.value = loadedTracks;
        
        if (loadedTracks.length === 0) {
          loadError.value = '该文件夹中没有找到支持的音频文件（MP3, FLAC, WAV, OGG）';
        } else {
          console.log(`成功加载了 ${loadedTracks.length} 首音乐`);
          loadError.value = '';
        }
      } else {
        console.log('用户取消了文件夹选择');
      }
    } catch (error) {
      console.error("加载音乐文件夹失败:", error);
      
      // 更详细的错误信息
      let errorMessage = '加载音乐文件夹时发生错误';
      if (error.message) {
        errorMessage = error.message;
      } else if (error.toString) {
        errorMessage = error.toString();
      }
      
      loadError.value = errorMessage;
      tracks.value = [];
      currentFolder.value = '';
      
      // 在控制台显示详细错误
      console.error('详细错误信息:', {
        error,
        message: error.message,
        stack: error.stack,
        name: error.name
      });
      
      throw error;
    } finally {
      isLoading.value = false;
    }
  };

  // 播放指定曲目
  const playTrack = async (track, index, seekTime = null) => {
    try {
      console.log('=== useMusicPlayer.playTrack ===');
      console.log('track对象:', track);
      console.log('track.id:', track.id);
      console.log('track.path:', track.path);
      console.log('index:', index);
      console.log('seekTime:', seekTime);
      
      await AudioService.playTrack(track.id, track.path);
      currentTrack.value = track;
      currentTrackIndex.value = index;
      isPlaying.value = true;
      
      // 如果指定了跳转时间，等待音频加载后跳转
      if (seekTime && seekTime > 0) {
        console.log(`跳转到播放进度: ${seekTime} 秒`);
        // 延迟一点时间等待音频加载
        setTimeout(async () => {
          try {
            await setProgress(seekTime);
          } catch (error) {
            console.warn('设置播放进度失败:', error);
          }
        }, 1000);
      }
    } catch (error) {
      console.error("播放失败:", error);
      throw error;
    }
  };

  // 播放/暂停切换
  const togglePlayback = async () => {
    try {
      if (isPlaying.value) {
        await AudioService.pausePlayback();
        isPlaying.value = false;
      } else {
        if (currentTrack.value) {
          await AudioService.resumePlayback();
          isPlaying.value = true;
        } else if (tracks.value.length > 0) {
          // 如果没有当前曲目，播放第一首
          await playTrack(tracks.value[0], 0);
        }
      }
    } catch (error) {
      console.error("播放控制失败:", error);
      throw error;
    }
  };

  // 停止播放
  const stopPlayback = async () => {
    try {
      await AudioService.stopPlayback();
      isPlaying.value = false;
      currentTrack.value = null;
      currentTrackIndex.value = -1;
    } catch (error) {
      console.error("停止播放失败:", error);
      throw error;
    }
  };

  // 上一首
  const previousTrack = async () => {
    const prevIndex = getPreviousTrackIndex();
    if (prevIndex !== -1) {
      await playTrack(tracks.value[prevIndex], prevIndex);
    }
  };

  // 下一首
  const nextTrack = async () => {
    const nextIndex = getNextTrackIndex();
    if (nextIndex !== -1) {
      await playTrack(tracks.value[nextIndex], nextIndex);
    }
  };

  // 设置音量
  const setVolume = async (newVolume) => {
    try {
      volume.value = newVolume;
      await AudioService.setVolume(newVolume / 100);
    } catch (error) {
      console.error("设置音量失败:", error);
      throw error;
    }
  };

  // 设置播放进度
  const setProgress = async (time) => {
    try {
      await AudioService.setCurrentTime(time);
      currentTime.value = time;
    } catch (error) {
      console.error("设置播放进度失败:", error);
      throw error;
    }
  };

  // 切换播放模式
  const togglePlayMode = () => {
    const modes = ['sequence', 'random', 'repeat-one'];
    const currentIndex = modes.indexOf(playMode.value);
    const nextIndex = (currentIndex + 1) % modes.length;
    playMode.value = modes[nextIndex];
  };

  // 获取播放模式显示文本
  const getPlayModeText = () => {
    switch (playMode.value) {
      case 'sequence':
        return '顺序播放';
      case 'random':
        return '随机播放';
      case 'repeat-one':
        return '单曲循环';
      default:
        return '顺序播放';
    }
  };

  // 从保存的进度继续播放
  const resumeFromSavedProgress = async () => {
    if (currentTrack.value && currentTime.value > 0) {
      try {
        console.log('从保存的进度继续播放:', currentTime.value);
        await playTrack(currentTrack.value, currentTrackIndex.value, currentTime.value);
      } catch (error) {
        console.error('从保存进度播放失败:', error);
        // 如果从进度播放失败，尝试从头播放
        await playTrack(currentTrack.value, currentTrackIndex.value);
      }
    } else if (currentTrack.value) {
      // 没有保存的进度，从头播放
      await playTrack(currentTrack.value, currentTrackIndex.value);
    }
  };

  // 获取下一首歌曲索引（根据播放模式）
  const getNextTrackIndex = () => {
    if (tracks.value.length === 0) return -1;
    
    switch (playMode.value) {
      case 'sequence':
        return currentTrackIndex.value < tracks.value.length - 1 
          ? currentTrackIndex.value + 1 
          : 0; // 循环到第一首
      
      case 'random':
        let randomIndex;
        do {
          randomIndex = Math.floor(Math.random() * tracks.value.length);
        } while (randomIndex === currentTrackIndex.value && tracks.value.length > 1);
        return randomIndex;
      
      case 'repeat-one':
        // 单曲循环模式下，手动点击下一首应该跳到下一首歌曲
        return currentTrackIndex.value < tracks.value.length - 1 
          ? currentTrackIndex.value + 1 
          : 0;
      
      default:
        return currentTrackIndex.value < tracks.value.length - 1 
          ? currentTrackIndex.value + 1 
          : 0;
    }
  };

  // 获取上一首歌曲索引（根据播放模式）
  const getPreviousTrackIndex = () => {
    if (tracks.value.length === 0) return -1;
    
    switch (playMode.value) {
      case 'sequence':
        return currentTrackIndex.value > 0 
          ? currentTrackIndex.value - 1 
          : tracks.value.length - 1; // 循环到最后一首
      
      case 'random':
        let randomIndex;
        do {
          randomIndex = Math.floor(Math.random() * tracks.value.length);
        } while (randomIndex === currentTrackIndex.value && tracks.value.length > 1);
        return randomIndex;
      
      case 'repeat-one':
        // 单曲循环模式下，手动点击上一首应该跳到上一首歌曲
        return currentTrackIndex.value > 0 
          ? currentTrackIndex.value - 1 
          : tracks.value.length - 1;
      
      default:
        return currentTrackIndex.value > 0 
          ? currentTrackIndex.value - 1 
          : tracks.value.length - 1;
    }
  };

  // 更新播放状态
  const updatePlaybackState = async () => {
    try {
      const state = await AudioService.getPlaybackState();
      isPlaying.value = state.is_playing;
      // 如果正在拖动进度条，不更新currentTime
      if (!isDragging || !isDragging.value) {
        currentTime.value = state.position || 0;
      }
      duration.value = state.duration || 0;
      
      // 只有在不是配置加载期间才更新当前歌曲信息
      if (!isLoadingConfig && state.current_track) {
        currentTrack.value = state.current_track;
        // 找到当前曲目在列表中的索引
        const index = tracks.value.findIndex(t => t.id === state.current_track.id);
        if (index !== -1) {
          currentTrackIndex.value = index;
        }
      }
      volume.value = Math.round(state.volume * 100);
    } catch (error) {
      console.error("获取播放状态失败:", error);
    }
  };

  // 自动播放下一首
  const handleAudioEnded = () => {
    console.log('音频播放结束，准备播放下一首');
    
    // 根据播放模式决定是否自动播放下一首
    if (playMode.value === 'repeat-one') {
      // 单曲循环：重新播放当前歌曲
      if (currentTrack.value) {
        playTrack(currentTrack.value, currentTrackIndex.value);
      }
    } else {
      // 顺序播放或随机播放：播放下一首
      nextTrack();
    }
  };

  // 监听配置变更并自动保存（不包括播放进度）
  watch([volume, playMode, currentFolder, tracks, currentTrackIndex], () => {
    saveCurrentConfig();
  }, { deep: true });

  // 页面关闭前保存配置
  const handleBeforeUnload = () => {
    // 同步保存完整配置
    saveFullConfig();
  };

  // 生命周期管理
  onMounted(async () => {
    // 首先加载保存的配置
    await loadSavedConfig();
    
    // 然后开始更新播放状态
    updatePlaybackState();
    stateUpdateInterval = setInterval(updatePlaybackState, 1000);
    
    // 监听音频播放结束事件
    document.addEventListener('audioEnded', handleAudioEnded);
    
    // 监听页面关闭事件
    window.addEventListener('beforeunload', handleBeforeUnload);
  });

  onUnmounted(() => {
    if (stateUpdateInterval) {
      clearInterval(stateUpdateInterval);
    }
    
    if (configSaveTimeout) {
      clearTimeout(configSaveTimeout);
    }
    
    // 程序关闭时保存完整配置（包括播放进度）
    saveFullConfig();
    
    // 移除事件监听器
    document.removeEventListener('audioEnded', handleAudioEnded);
    window.removeEventListener('beforeunload', handleBeforeUnload);
  });

  return {
    // 状态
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
    
    // 方法
    formatTime,
    loadMusicFolder,
    playTrack,
    togglePlayback,
    stopPlayback,
    previousTrack,
    nextTrack,
    setVolume,
    setProgress,
    updatePlaybackState,
    togglePlayMode,
    getPlayModeText,
    resumeFromSavedProgress
  };
}
