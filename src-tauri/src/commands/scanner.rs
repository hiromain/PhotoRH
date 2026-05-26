use tauri::State;
use crate::AppState;
use crate::core::models::ScanSummary;
use crate::db::queries::photos;

#[tauri::command]
pub async fn scan_directory(
    path: String,
    window: tauri::Window,
    state: State<'_, AppState>,
) -> Result<ScanSummary, String> {
    let root = std::path::Path::new(&path);
    if !root.exists() {
        return Err(format!("Path does not exist: {path}"));
    }
    state
        .scanner
        .scan_directory(root, &window, &state.db)
        .await
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn get_indexed_directories(
    state: State<'_, AppState>,
) -> Result<Vec<crate::core::models::IndexedDirectory>, String> {
    photos::list_directories(&state.db)
        .await
        .map_err(|e| e.to_string())
}
