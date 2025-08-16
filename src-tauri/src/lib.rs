mod audio_player;
mod music_library;
mod commands;

use audio_player::AudioPlayer;
use music_library::MusicLibrary;
use std::sync::{Arc, Mutex};
use tauri::Manager;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let audio_player = Arc::new(Mutex::new(AudioPlayer::new().expect("Failed to initialize audio player")));
    let music_library = Arc::new(Mutex::new(MusicLibrary::new()));

    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .manage(audio_player)
        .manage(music_library)
        .invoke_handler(tauri::generate_handler![
            commands::load_music_folder,
            commands::set_current_track,
            commands::play_track,
            commands::pause_playback,
            commands::resume_playback,
            commands::stop_playback,
            commands::set_volume,
            commands::get_playback_state,
            commands::save_config,
            commands::load_config,
            commands::clear_config
        ])
        .setup(|app| {
            #[cfg(debug_assertions)]
            {
                let window = app.get_webview_window("main").unwrap();
                window.open_devtools();
            }
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
