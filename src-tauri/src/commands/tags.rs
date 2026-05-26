use tauri::State;
use crate::AppState;
use crate::core::models::{Tag, CreateTagPayload};
use crate::db::queries::tags;

#[tauri::command]
pub async fn list_tags(state: State<'_, AppState>) -> Result<Vec<Tag>, String> {
    tags::list_tags(&state.db).await.map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn create_tag(
    payload: CreateTagPayload,
    state: State<'_, AppState>,
) -> Result<Tag, String> {
    tags::create_tag(&state.db, &payload).await.map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn update_tag(
    tag_id: String,
    payload: CreateTagPayload,
    state: State<'_, AppState>,
) -> Result<(), String> {
    tags::update_tag(&state.db, &tag_id, &payload).await.map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn delete_tag(
    tag_id: String,
    state: State<'_, AppState>,
) -> Result<(), String> {
    tags::delete_tag(&state.db, &tag_id).await.map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn apply_tag(
    photo_id: String,
    tag_id: String,
    state: State<'_, AppState>,
) -> Result<(), String> {
    tags::apply_tag(&state.db, &photo_id, &tag_id).await.map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn remove_tag(
    photo_id: String,
    tag_id: String,
    state: State<'_, AppState>,
) -> Result<(), String> {
    tags::remove_tag(&state.db, &photo_id, &tag_id).await.map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn get_tags_for_photo(
    photo_id: String,
    state: State<'_, AppState>,
) -> Result<Vec<Tag>, String> {
    tags::get_tags_for_photo(&state.db, &photo_id).await.map_err(|e| e.to_string())
}
