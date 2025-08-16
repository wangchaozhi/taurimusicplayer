import { invoke } from "@tauri-apps/api/core";
import { webAudioService } from "./webAudioService.js";

export class AudioService {
  static async loadMusicFolder(folderPath) {
    try {
      return await invoke("load_music_folder", { folderPath });
    } catch (error) {
      throw new Error(`加载音乐文件夹失败: ${error}`);
    }
  }

  static async loadTrack(trackId, trackPath) {
    try {
      console.log('=== AudioService.loadTrack ===');
      console.log('trackId:', trackId);
      console.log('trackPath:', trackPath);
      console.log('trackPath类型:', typeof trackPath);
      
      // 更新后端状态但不开始播放
      await invoke("set_current_track", { trackId });
      
      // 在前端加载音频但不播放
      if (trackPath) {
        console.log('开始调用webAudioService.loadTrack');
        await webAudioService.loadTrack(trackPath);
      } else {
        console.error('trackPath为空，无法加载');
        throw new Error('trackPath为空');
      }
      
      return true;
    } catch (error) {
      console.error('AudioService.loadTrack错误:', error);
      throw new Error(`加载失败: ${error}`);
    }
  }

  static async playTrack(trackId, trackPath) {
    try {
      console.log('=== AudioService.playTrack ===');
      console.log('trackId:', trackId);
      console.log('trackPath:', trackPath);
      console.log('trackPath类型:', typeof trackPath);
      
      // 更新后端状态
      await invoke("play_track", { trackId });
      
      // 在前端播放音频
      if (trackPath) {
        console.log('开始调用webAudioService.playTrack');
        await webAudioService.playTrack(trackPath);
      } else {
        console.error('trackPath为空，无法播放');
      }
      
      return true;
    } catch (error) {
      console.error('AudioService.playTrack错误:', error);
      throw new Error(`播放失败: ${error}`);
    }
  }

  static async pausePlayback() {
    try {
      await invoke("pause_playback");
      webAudioService.pause();
      return true;
    } catch (error) {
      throw new Error(`暂停失败: ${error}`);
    }
  }

  static async resumePlayback() {
    try {
      await invoke("resume_playback");
      webAudioService.resume();
      return true;
    } catch (error) {
      throw new Error(`恢复播放失败: ${error}`);
    }
  }

  static async stopPlayback() {
    try {
      await invoke("stop_playback");
      webAudioService.stop();
      return true;
    } catch (error) {
      throw new Error(`停止播放失败: ${error}`);
    }
  }

  static async setVolume(volume) {
    try {
      await invoke("set_volume", { volume });
      webAudioService.setVolume(volume);
      return true;
    } catch (error) {
      throw new Error(`设置音量失败: ${error}`);
    }
  }

  static async setCurrentTime(time) {
    try {
      webAudioService.setCurrentTime(time);
      return true;
    } catch (error) {
      throw new Error(`设置播放进度失败: ${error}`);
    }
  }

  static async getPlaybackState() {
    try {
      const backendState = await invoke("get_playback_state");
      
      // 结合前端音频状态
      return {
        ...backendState,
        is_playing: webAudioService.getIsPlaying(),
        position: Math.floor(webAudioService.getCurrentTime()),
        duration: Math.floor(webAudioService.getDuration())
      };
    } catch (error) {
      throw new Error(`获取播放状态失败: ${error}`);
    }
  }
}
