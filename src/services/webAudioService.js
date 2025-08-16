import { convertFileSrc } from '@tauri-apps/api/core';
import { readFile, exists } from '@tauri-apps/plugin-fs';

export class WebAudioService {
  constructor() {
    this.audio = null;
    this.isPlaying = false;
    this.volume = 0.7;
    this.currentTrackPath = null;
    this.currentBlobUrl = null;
  }

  // 测试音频播放功能
  async testAudioPlayback() {
    try {
      console.log('=== 开始测试音频播放 ===');
      
      // 创建一个简单的测试音频
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.frequency.setValueAtTime(440, audioContext.currentTime); // A4音符
      gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 1);
      
      console.log('测试音频播放成功');
      return true;
    } catch (error) {
      console.error('测试音频播放失败:', error);
      return false;
    }
  }

  // 加载音频文件但不播放
  async loadTrack(trackPath) {
    try {
      console.log('=== 加载音频文件（不播放）===');
      console.log('原始路径:', trackPath);
      console.log('路径类型:', typeof trackPath);
      console.log('路径长度:', trackPath ? trackPath.length : 0);
      
      // 停止当前播放并清理资源
      if (this.audio) {
        this.audio.pause();
        this.audio = null;
      }
      
      // 清理之前的资源
      if (this.currentBlobUrl) {
        URL.revokeObjectURL(this.currentBlobUrl);
        this.currentBlobUrl = null;
      }

      // 验证文件路径
      if (!trackPath) {
        throw new Error('音频文件路径为空');
      }

      // 检查路径格式
      if (typeof trackPath !== 'string') {
        throw new Error(`音频文件路径格式错误: ${typeof trackPath}`);
      }

      // 使用convertFileSrc转换文件路径为可访问的URL
      console.log('转换文件路径为URL:', trackPath);
      const audioUrl = convertFileSrc(trackPath);
      console.log('转换后的URL:', audioUrl);

      // 创建新的音频元素（但不播放）
      this.audio = new Audio();
      this.audio.src = audioUrl;
      this.audio.volume = this.volume;
      this.currentTrackPath = trackPath;

      // 设置事件监听器
      this.setupAudioEventListeners();

      // 等待元数据加载完成
      return new Promise((resolve, reject) => {
        const loadedMetadataHandler = () => {
          console.log('音频元数据加载完成，时长:', this.audio.duration);
          this.audio.removeEventListener('loadedmetadata', loadedMetadataHandler);
          this.audio.removeEventListener('error', errorHandler);
          resolve();
        };

        const errorHandler = (error) => {
          console.error('加载音频失败:', error);
          this.audio.removeEventListener('loadedmetadata', loadedMetadataHandler);
          this.audio.removeEventListener('error', errorHandler);
          reject(new Error('音频加载失败'));
        };

        this.audio.addEventListener('loadedmetadata', loadedMetadataHandler);
        this.audio.addEventListener('error', errorHandler);

        // 开始加载（但不播放）
        this.audio.load();
      });

    } catch (error) {
      console.error('加载音频失败:', error);
      throw new Error(`音频加载失败: ${error.message}`);
    }
  }

  async playTrack(trackPath) {
    try {
      console.log('=== 开始播放音频文件 ===');
      console.log('原始路径:', trackPath);
      console.log('路径类型:', typeof trackPath);
      console.log('路径长度:', trackPath ? trackPath.length : 0);
      
      // 停止当前播放并清理资源
      if (this.audio) {
        this.audio.pause();
        this.audio = null;
      }
      
      // 清理之前的资源
      if (this.currentBlobUrl) {
        URL.revokeObjectURL(this.currentBlobUrl);
        this.currentBlobUrl = null;
      }

      // 验证文件路径
      if (!trackPath) {
        throw new Error('音频文件路径为空');
      }

      // 检查路径格式
      if (typeof trackPath !== 'string') {
        throw new Error(`音频文件路径格式错误: ${typeof trackPath}`);
      }

      // 使用convertFileSrc转换文件路径为可访问的URL
      console.log('转换文件路径为URL:', trackPath);
      const audioUrl = convertFileSrc(trackPath);
      console.log('转换后的URL:', audioUrl);

      // 创建新的音频元素
      this.audio = new Audio();
      this.audio.src = audioUrl;
      this.audio.volume = this.volume;
      this.currentTrackPath = trackPath;

      // 设置事件监听器
      this.audio.addEventListener('loadeddata', () => {
        console.log('音频加载完成，时长:', this.audio.duration);
      });

      this.audio.addEventListener('canplay', () => {
        console.log('音频可以播放');
      });

      this.audio.addEventListener('canplaythrough', () => {
        console.log('音频可以流畅播放');
      });

      this.audio.addEventListener('loadstart', () => {
        console.log('开始加载音频');
      });

      this.audio.addEventListener('progress', () => {
        console.log('音频加载进度');
      });

      this.audio.addEventListener('error', (e) => {
        console.error('音频播放错误事件:', e);
        console.error('错误详情:', this.audio.error);
        console.error('错误代码:', this.audio.error?.code);
        console.error('错误消息:', this.audio.error?.message);
        console.error('当前音频源:', this.audio.src);
        
        let errorMessage = '音频播放失败';
        if (this.audio.error) {
          switch (this.audio.error.code) {
            case 1:
              errorMessage = '音频加载被中断';
              break;
            case 2:
              errorMessage = '网络错误，无法加载音频文件';
              break;
            case 3:
              errorMessage = '音频解码失败，文件可能损坏或格式不支持';
              break;
            case 4:
              errorMessage = '音频格式不支持';
              break;
            default:
              errorMessage = `音频播放失败: ${this.audio.error.message || '未知错误'}`;
          }
        } else {
          errorMessage = '音频播放失败: 无法加载音频文件';
        }
        
        // 创建一个新的错误对象，而不是抛出事件对象
        const audioError = new Error(errorMessage);
        audioError.originalEvent = e;
        audioError.audioError = this.audio.error;
        
        // 使用自定义事件来传递错误
        const errorEvent = new CustomEvent('audioError', { 
          detail: { error: audioError, audioElement: this.audio } 
        });
        document.dispatchEvent(errorEvent);
        
        throw audioError;
      });

      this.audio.addEventListener('ended', () => {
        console.log('音频播放结束');
        this.isPlaying = false;
        
        // 触发自定义事件，通知音频播放结束
        const endedEvent = new CustomEvent('audioEnded', {
          detail: { trackPath: this.currentTrackPath }
        });
        document.dispatchEvent(endedEvent);
      });

      // 等待音频加载
      await new Promise((resolve, reject) => {
        const timeout = setTimeout(() => {
          reject(new Error('音频加载超时'));
        }, 30000); // 30秒超时

        this.audio.addEventListener('canplaythrough', () => {
          clearTimeout(timeout);
          resolve();
        }, { once: true });
        
        this.audio.addEventListener('error', (e) => {
          clearTimeout(timeout);
          console.error('音频元素错误事件触发:', e);
          console.error('音频错误详情:', this.audio.error);
          console.error('音频错误代码:', this.audio.error?.code);
          console.error('音频错误消息:', this.audio.error?.message);
          console.error('当前音频源:', this.audio.src);
          
          // 创建一个新的错误对象而不是传递事件对象
          let errorMessage = '音频加载失败';
          if (this.audio.error) {
            switch (this.audio.error.code) {
              case 1:
                errorMessage = '音频加载被中断';
                break;
              case 2:
                errorMessage = '网络错误，无法加载音频文件';
                break;
              case 3:
                errorMessage = '音频解码失败，文件可能损坏或格式不支持';
                break;
              case 4:
                errorMessage = '音频格式不支持';
                break;
              default:
                errorMessage = `音频加载失败: ${this.audio.error.message || '未知错误'}`;
            }
          }
          
          const audioError = new Error(errorMessage);
          audioError.originalEvent = e;
          audioError.audioError = this.audio.error;
          reject(audioError);
        }, { once: true });
        
        this.audio.load();
      });

      // 播放音频
      console.log('开始播放音频');
      await this.audio.play();
      this.isPlaying = true;

      return true;
    } catch (error) {
      console.error('播放音频失败:', error);
      this.isPlaying = false;
      this.currentTrackPath = null;
      
      // 提供更友好的错误信息
      const errorMsg = error.message || error.toString() || '未知错误';
      
      if (errorMsg.includes('超时')) {
        throw new Error('音频文件加载超时，请检查文件是否存在且可访问');
      } else if (errorMsg.includes('格式不支持')) {
        throw new Error('音频格式不支持，请确保文件是有效的MP3、FLAC、WAV或OGG格式');
      } else if (errorMsg.includes('网络错误')) {
        throw new Error('无法访问音频文件，请检查文件路径和权限');
      } else {
        throw new Error(`播放失败: ${errorMsg}`);
      }
    }
  }

  pause() {
    if (this.audio && !this.audio.paused) {
      this.audio.pause();
      this.isPlaying = false;
    }
  }

  resume() {
    if (this.audio && this.audio.paused) {
      this.audio.play();
      this.isPlaying = true;
    }
  }

  stop() {
    if (this.audio) {
      this.audio.pause();
      this.audio.currentTime = 0;
      this.isPlaying = false;
    }
    
    // 清理资源
    if (this.currentBlobUrl) {
      URL.revokeObjectURL(this.currentBlobUrl);
      this.currentBlobUrl = null;
    }
  }

  setVolume(volume) {
    this.volume = Math.max(0, Math.min(1, volume));
    if (this.audio) {
      this.audio.volume = this.volume;
    }
  }

  setCurrentTime(time) {
    if (this.audio) {
      this.audio.currentTime = Math.max(0, Math.min(time, this.audio.duration || 0));
    }
  }

  getCurrentTime() {
    return this.audio ? this.audio.currentTime : 0;
  }

  getDuration() {
    return this.audio ? this.audio.duration : 0;
  }

  getIsPlaying() {
    return this.isPlaying && this.audio && !this.audio.paused;
  }

  getCurrentTrackPath() {
    return this.currentTrackPath;
  }
}

// 创建全局实例
export const webAudioService = new WebAudioService();
