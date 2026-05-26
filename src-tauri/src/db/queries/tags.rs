use sqlx::SqlitePool;
use uuid::Uuid;
use chrono::Utc;
use crate::core::models::{Tag, CreateTagPayload};
use crate::error::AppError;

pub async fn list_tags(pool: &SqlitePool) -> Result<Vec<Tag>, AppError> {
    let rows: Vec<(String, String, String, Option<i64>, String)> =
        sqlx::query_as(
            "SELECT id, name, color, shortcut, created_at FROM tags ORDER BY name ASC"
        )
        .fetch_all(pool)
        .await?;

    Ok(rows
        .into_iter()
        .map(|(id, name, color, shortcut, created_at)| Tag { id, name, color, shortcut, created_at })
        .collect())
}

pub async fn create_tag(pool: &SqlitePool, payload: &CreateTagPayload) -> Result<Tag, AppError> {
    let tag = Tag {
        id:         Uuid::new_v4().to_string(),
        name:       payload.name.clone(),
        color:      payload.color.clone().unwrap_or_else(|| "#6366f1".to_string()),
        shortcut:   payload.shortcut,
        created_at: Utc::now().to_rfc3339(),
    };
    sqlx::query(
        "INSERT INTO tags (id, name, color, shortcut, created_at) VALUES (?,?,?,?,?)"
    )
    .bind(&tag.id)
    .bind(&tag.name)
    .bind(&tag.color)
    .bind(tag.shortcut)
    .bind(&tag.created_at)
    .execute(pool)
    .await?;
    Ok(tag)
}

pub async fn update_tag(
    pool: &SqlitePool,
    tag_id: &str,
    payload: &CreateTagPayload,
) -> Result<(), AppError> {
    sqlx::query(
        "UPDATE tags SET name = ?, color = ?, shortcut = ? WHERE id = ?"
    )
    .bind(&payload.name)
    .bind(payload.color.as_deref().unwrap_or("#6366f1"))
    .bind(payload.shortcut)
    .bind(tag_id)
    .execute(pool)
    .await?;
    Ok(())
}

pub async fn delete_tag(pool: &SqlitePool, tag_id: &str) -> Result<(), AppError> {
    sqlx::query("DELETE FROM tags WHERE id = ?")
        .bind(tag_id)
        .execute(pool)
        .await?;
    Ok(())
}

pub async fn apply_tag(
    pool: &SqlitePool,
    photo_id: &str,
    tag_id: &str,
) -> Result<(), AppError> {
    sqlx::query(
        "INSERT OR IGNORE INTO photo_tags (photo_id, tag_id, applied_at) VALUES (?,?,?)"
    )
    .bind(photo_id)
    .bind(tag_id)
    .bind(Utc::now().to_rfc3339())
    .execute(pool)
    .await?;
    Ok(())
}

pub async fn remove_tag(
    pool: &SqlitePool,
    photo_id: &str,
    tag_id: &str,
) -> Result<(), AppError> {
    sqlx::query("DELETE FROM photo_tags WHERE photo_id = ? AND tag_id = ?")
        .bind(photo_id)
        .bind(tag_id)
        .execute(pool)
        .await?;
    Ok(())
}

pub async fn get_tags_for_photo(
    pool: &SqlitePool,
    photo_id: &str,
) -> Result<Vec<Tag>, AppError> {
    let rows: Vec<(String, String, String, Option<i64>, String)> =
        sqlx::query_as(
            "SELECT t.id, t.name, t.color, t.shortcut, t.created_at
             FROM tags t
             JOIN photo_tags pt ON pt.tag_id = t.id
             WHERE pt.photo_id = ?
             ORDER BY t.name"
        )
        .bind(photo_id)
        .fetch_all(pool)
        .await?;

    Ok(rows
        .into_iter()
        .map(|(id, name, color, shortcut, created_at)| Tag { id, name, color, shortcut, created_at })
        .collect())
}
