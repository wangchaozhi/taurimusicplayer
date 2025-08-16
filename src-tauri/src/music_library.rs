use crate::audio_player::Track;
use std::collections::HashMap;
use walkdir::WalkDir;
use lofty::file::{AudioFile, TaggedFileExt};
use lofty::tag::Accessor;

pub struct MusicLibrary {
    tracks: HashMap<String, Track>,
}

impl MusicLibrary {
    pub fn new() -> Self {
        Self {
            tracks: HashMap::new(),
        }
    }

    pub fn load_from_folder(&mut self, folder_path: &str) -> Result<Vec<Track>, String> {
        self.tracks.clear();
        let mut loaded_tracks = Vec::new();
        
        println!("开始扫描文件夹: {}", folder_path);
        
        for entry in WalkDir::new(folder_path).into_iter().filter_map(|e| e.ok()) {
            if entry.file_type().is_file() {
                let path = entry.path();
                if let Some(extension) = path.extension() {
                    if matches!(extension.to_str(), Some("mp3") | Some("flac") | Some("wav") | Some("ogg")) {
                        println!("找到音频文件: {}", path.display());
                        if let Ok(track) = self.extract_metadata(path) {
                            println!("成功加载曲目: {} - {}", track.artist, track.title);
                            self.tracks.insert(track.id.clone(), track.clone());
                            loaded_tracks.push(track);
                        } else {
                            println!("加载曲目失败: {}", path.display());
                        }
                    }
                }
            }
        }
        
        println!("总共加载了 {} 首曲目", loaded_tracks.len());
        Ok(loaded_tracks)
    }

    pub fn get_track(&self, track_id: &str) -> Option<&Track> {
        self.tracks.get(track_id)
    }

    pub fn get_all_tracks(&self) -> Vec<Track> {
        self.tracks.values().cloned().collect()
    }

    fn extract_metadata(&self, path: &std::path::Path) -> Result<Track, Box<dyn std::error::Error>> {
        let id = uuid::Uuid::new_v4().to_string();
        let mut title = path.file_stem()
            .unwrap_or_default()
            .to_string_lossy()
            .to_string();
        let mut artist = "Unknown Artist".to_string();
        let mut album = "Unknown Album".to_string();
        let mut duration = 0u64;

        println!("正在提取元数据: {}", path.display());

        // Try to read metadata using lofty
        match lofty::read_from_path(path) {
            Ok(tagged_file) => {
                let properties = tagged_file.properties();
                duration = properties.duration().as_secs();
                
                if let Some(tag) = tagged_file.primary_tag() {
                    if let Some(t) = tag.title() {
                        title = t.to_string();
                    }
                    if let Some(a) = tag.artist() {
                        artist = a.to_string();
                    }
                    if let Some(alb) = tag.album() {
                        album = alb.to_string();
                    }
                }
                
                println!("元数据提取成功: {} - {} ({}秒)", artist, title, duration);
            }
            Err(e) => {
                println!("元数据提取失败: {} - 错误: {}", path.display(), e);
            }
        }

        let track = Track {
            id,
            title,
            artist,
            album,
            duration,
            path: path.to_string_lossy().to_string(),
        };
        
        println!("最终路径: {}", track.path);
        Ok(track)
    }
}
