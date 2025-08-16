use crate::audio_player::{AudioPlayer, PlaybackState, Track};
use crate::music_library::MusicLibrary;
use std::sync::{Arc, Mutex};
use tauri::State;
use serde_json::Value;
use std::fs;
use std::path::PathBuf;

pub type AudioPlayerState = Arc<Mutex<AudioPlayer>>;
pub type MusicLibraryState = Arc<Mutex<MusicLibrary>>;

#[tauri::command]
pub async fn load_music_folder(
    folder_path: String, 
    library: State<'_, MusicLibraryState>
) -> Result<Vec<Track>, String> {
    let mut lib = library.lock().map_err(|e| e.to_string())?;
    lib.load_from_folder(&folder_path)
}

#[tauri::command]
pub async fn set_current_track(
    track_id: String, 
    player: State<'_, AudioPlayerState>, 
    library: State<'_, MusicLibraryState>
) -> Result<(), String> {
    let lib = library.lock().map_err(|e| e.to_string())?;
    let track = lib.get_track(&track_id).ok_or("Track not found")?.clone();
    drop(lib);

    let audio_player = player.lock().map_err(|e| e.to_string())?;
    audio_player.set_current_track(track)
}

#[tauri::command]
pub async fn play_track(
    track_id: String, 
    player: State<'_, AudioPlayerState>, 
    library: State<'_, MusicLibraryState>
) -> Result<(), String> {
    let lib = library.lock().map_err(|e| e.to_string())?;
    let track = lib.get_track(&track_id).ok_or("Track not found")?.clone();
    drop(lib);

    let audio_player = player.lock().map_err(|e| e.to_string())?;
    audio_player.play_track(track)
}

#[tauri::command]
pub async fn pause_playback(player: State<'_, AudioPlayerState>) -> Result<(), String> {
    let audio_player = player.lock().map_err(|e| e.to_string())?;
    audio_player.pause()
}

#[tauri::command]
pub async fn resume_playback(player: State<'_, AudioPlayerState>) -> Result<(), String> {
    let audio_player = player.lock().map_err(|e| e.to_string())?;
    audio_player.resume()
}

#[tauri::command]
pub async fn stop_playback(player: State<'_, AudioPlayerState>) -> Result<(), String> {
    let audio_player = player.lock().map_err(|e| e.to_string())?;
    audio_player.stop()
}

#[tauri::command]
pub async fn set_volume(
    volume: f32, 
    player: State<'_, AudioPlayerState>
) -> Result<(), String> {
    let audio_player = player.lock().map_err(|e| e.to_string())?;
    audio_player.set_volume(volume)
}

#[tauri::command]
pub async fn get_playback_state(player: State<'_, AudioPlayerState>) -> Result<PlaybackState, String> {
    let audio_player = player.lock().map_err(|e| e.to_string())?;
    audio_player.get_playback_state()
}

// 获取配置文件路径
fn get_config_path() -> Result<PathBuf, String> {
    // 使用用户的配置目录
    let config_dir = dirs::config_dir()
        .ok_or("无法获取用户配置目录")?
        .join("musicplayer");
    
    // 确保目录存在
    if !config_dir.exists() {
        fs::create_dir_all(&config_dir).map_err(|e| format!("创建配置目录失败: {}", e))?;
    }
    
    Ok(config_dir.join("config.json"))
}

#[tauri::command]
pub async fn save_config(config: Value) -> Result<(), String> {
    let config_path = get_config_path()?;
    let config_str = serde_json::to_string_pretty(&config)
        .map_err(|e| format!("序列化配置失败: {}", e))?;
    
    fs::write(&config_path, config_str)
        .map_err(|e| format!("写入配置文件失败: {}", e))?;
    
    println!("配置已保存到: {:?}", config_path);
    Ok(())
}

#[tauri::command]
pub async fn load_config() -> Result<Value, String> {
    let config_path = get_config_path()?;
    
    if !config_path.exists() {
        return Err("配置文件不存在".to_string());
    }
    
    let config_str = fs::read_to_string(&config_path)
        .map_err(|e| format!("读取配置文件失败: {}", e))?;
    
    let config: Value = serde_json::from_str(&config_str)
        .map_err(|e| format!("解析配置文件失败: {}", e))?;
    
    println!("配置已从文件加载: {:?}", config_path);
    Ok(config)
}

#[tauri::command]
pub async fn clear_config() -> Result<(), String> {
    let config_path = get_config_path()?;
    
    if config_path.exists() {
        fs::remove_file(&config_path)
            .map_err(|e| format!("删除配置文件失败: {}", e))?;
        println!("配置文件已删除: {:?}", config_path);
    }
    
    Ok(())
}
