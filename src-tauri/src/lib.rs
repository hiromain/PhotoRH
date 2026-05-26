pub mod commands;
pub mod core;
pub mod db;
pub mod error;
pub mod providers;
pub mod scanner;

use std::sync::Arc;
use tauri::Manager;
use core::traits::FileScanner;
use providers::native::NativeScanner;

pub struct AppState {
    pub scanner: Arc<dyn FileScanner>,
    pub db:      db::DbPool,
    // pub image_processor: Arc<dyn ImageProcessor>,  // uncomment when Python sidecar lands
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .setup(|app| {
            let app_dir = app
                .path()
                .app_data_dir()
                .expect("failed to resolve app data dir");
            std::fs::create_dir_all(&app_dir)?;

            let db_path = app_dir.join("photorh.db");
            let db_url  = format!("sqlite:{}", db_path.to_string_lossy());

            let rt = tokio::runtime::Runtime::new().expect("tokio runtime");
            let pool = rt.block_on(async {
                let pool = db::connection::init_pool(&db_url)
                    .await
                    .expect("failed to open SQLite pool");
                db::connection::run_migrations(&pool)
                    .await
                    .expect("failed to run migrations");
                pool
            });

            app.manage(AppState {
                scanner: Arc::new(NativeScanner),
                db:      pool,
            });
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            // Scanner
            commands::scanner::scan_directory,
            commands::scanner::get_indexed_directories,
            // Photos
            commands::photos::list_photos,
            commands::photos::get_photo,
            commands::photos::get_photo_count,
            // Tags
            commands::tags::list_tags,
            commands::tags::create_tag,
            commands::tags::update_tag,
            commands::tags::delete_tag,
            commands::tags::apply_tag,
            commands::tags::remove_tag,
            commands::tags::get_tags_for_photo,
        ])
        .run(tauri::generate_context!())
        .expect("error while running PhotoRH");
}
