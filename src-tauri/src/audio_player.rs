use serde::{Deserialize, Serialize};
use std::sync::{Arc, Mutex};

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct Track {
    pub id: String,
    pub title: String,
    pub artist: String,
    pub album: String,
    pub duration: u64,
    pub path: String,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct PlaybackState {
    pub is_playing: bool,
    pub current_track: Option<Track>,
    pub position: u64,
    pub volume: f32,
}

// 使用更简单的状态管理，避免线程安全问题
pub struct AudioPlayer {
    current_track: Arc<Mutex<Option<Track>>>,
    is_playing: Arc<Mutex<bool>>,
    volume: Arc<Mutex<f32>>,
}

impl AudioPlayer {
    pub fn new() -> Result<Self, Box<dyn std::error::Error>> {
        Ok(AudioPlayer {
            current_track: Arc::new(Mutex::new(None)),
            is_playing: Arc::new(Mutex::new(false)),
            volume: Arc::new(Mutex::new(0.7)),
        })
    }

    pub fn set_current_track(&self, track: Track) -> Result<(), String> {
        // 只设置当前歌曲，不开始播放
        *self.current_track.lock().map_err(|e| e.to_string())? = Some(track);
        Ok(())
    }

    pub fn play_track(&self, track: Track) -> Result<(), String> {
        // 简单的状态更新，实际的音频播放将在前端处理
        *self.current_track.lock().map_err(|e| e.to_string())? = Some(track);
        *self.is_playing.lock().map_err(|e| e.to_string())? = true;
        Ok(())
    }

    pub fn pause(&self) -> Result<(), String> {
        *self.is_playing.lock().map_err(|e| e.to_string())? = false;
        Ok(())
    }

    pub fn resume(&self) -> Result<(), String> {
        *self.is_playing.lock().map_err(|e| e.to_string())? = true;
        Ok(())
    }

    pub fn stop(&self) -> Result<(), String> {
        *self.current_track.lock().map_err(|e| e.to_string())? = None;
        *self.is_playing.lock().map_err(|e| e.to_string())? = false;
        Ok(())
    }

    pub fn set_volume(&self, volume: f32) -> Result<(), String> {
        let clamped_volume = volume.clamp(0.0, 1.0);
        *self.volume.lock().map_err(|e| e.to_string())? = clamped_volume;
        Ok(())
    }

    pub fn get_playback_state(&self) -> Result<PlaybackState, String> {
        let is_playing = *self.is_playing.lock().map_err(|e| e.to_string())?;
        let current_track = self.current_track.lock().map_err(|e| e.to_string())?.clone();
        let volume = *self.volume.lock().map_err(|e| e.to_string())?;
        
        Ok(PlaybackState {
            is_playing,
            current_track,
            position: 0, // TODO: Implement position tracking
            volume,
        })
    }
}
