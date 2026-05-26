use tauri::State;
use crate::AppState;
use crate::core::models::{PhotoRecord, PhotoThumb};
use crate::db::queries::photos;

#[tauri::command]
pub async fn list_photos(
    directory: Option<String>,
    tag_id: Option<String>,
    limit: Option<i64>,
    offset: Option<i64>,
    state: State<'_, AppState>,
) -> Result<Vec<PhotoThumb>, String> {
    photos::list_photos(
        &state.db,
        directory.as_deref(),
        tag_id.as_deref(),
        limit.unwrap_or(200),
        offset.unwrap_or(0),
    )
    .await
    .map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn get_photo(
    id: String,
    state: State<'_, AppState>,
) -> Result<PhotoRecord, String> {
    photos::get_photo_by_id(&state.db, &id)
        .await
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn get_photo_count(
    directory: Option<String>,
    tag_id: Option<String>,
    state: State<'_, AppState>,
) -> Result<i64, String> {
    photos::count_photos(&state.db, directory.as_deref(), tag_id.as_deref())
        .await
        .map_err(|e| e.to_string())
}
