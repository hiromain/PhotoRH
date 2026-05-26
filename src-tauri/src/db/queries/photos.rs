use sqlx::SqlitePool;
use crate::core::models::{PhotoRecord, PhotoThumb, IndexedDirectory};
use crate::error::AppError;

pub async fn upsert_photo(pool: &SqlitePool, p: &PhotoRecord) -> Result<(), AppError> {
    sqlx::query(
        "INSERT OR REPLACE INTO photos
         (id, path, filename, directory, file_size, created_at, modified_at,
          exif_date_taken, exif_camera_make, exif_camera_model,
          exif_width, exif_height, exif_orientation,
          edit_settings_id, indexed_at, is_deleted)
         VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)"
    )
    .bind(&p.id)
    .bind(&p.path)
    .bind(&p.filename)
    .bind(&p.directory)
    .bind(p.file_size)
    .bind(&p.created_at)
    .bind(&p.modified_at)
    .bind(&p.exif_date_taken)
    .bind(&p.exif_camera_make)
    .bind(&p.exif_camera_model)
    .bind(p.exif_width)
    .bind(p.exif_height)
    .bind(p.exif_orientation)
    .bind(&p.edit_settings_id)
    .bind(&p.indexed_at)
    .bind(p.is_deleted)
    .execute(pool)
    .await?;
    Ok(())
}

pub async fn list_photos(
    pool: &SqlitePool,
    directory: Option<&str>,
    tag_id: Option<&str>,
    limit: i64,
    offset: i64,
) -> Result<Vec<PhotoThumb>, AppError> {
    let rows: Vec<(String, String, String, Option<i64>, Option<i64>)> = if let Some(tid) = tag_id {
        sqlx::query_as(
            "SELECT p.id, p.path, p.filename, p.exif_width, p.exif_height
             FROM photos p
             JOIN photo_tags pt ON pt.photo_id = p.id
             WHERE pt.tag_id = ? AND p.is_deleted = 0
             ORDER BY COALESCE(p.exif_date_taken, p.modified_at) DESC
             LIMIT ? OFFSET ?"
        )
        .bind(tid)
        .bind(limit)
        .bind(offset)
        .fetch_all(pool)
        .await?
    } else if let Some(dir) = directory {
        sqlx::query_as(
            "SELECT id, path, filename, exif_width, exif_height
             FROM photos
             WHERE directory = ? AND is_deleted = 0
             ORDER BY COALESCE(exif_date_taken, modified_at) DESC
             LIMIT ? OFFSET ?"
        )
        .bind(dir)
        .bind(limit)
        .bind(offset)
        .fetch_all(pool)
        .await?
    } else {
        sqlx::query_as(
            "SELECT id, path, filename, exif_width, exif_height
             FROM photos
             WHERE is_deleted = 0
             ORDER BY COALESCE(exif_date_taken, modified_at) DESC
             LIMIT ? OFFSET ?"
        )
        .bind(limit)
        .bind(offset)
        .fetch_all(pool)
        .await?
    };

    Ok(rows
        .into_iter()
        .map(|(id, path, filename, w, h)| PhotoThumb { id, path, filename, exif_width: w, exif_height: h })
        .collect())
}

pub async fn get_photo_by_id(pool: &SqlitePool, id: &str) -> Result<PhotoRecord, AppError> {
    let row: Option<(String, String, String, String, i64, String, String,
                     Option<String>, Option<String>, Option<String>,
                     Option<i64>, Option<i64>, Option<i64>,
                     Option<String>, String, i64)> =
        sqlx::query_as(
            "SELECT id, path, filename, directory, file_size, created_at, modified_at,
                    exif_date_taken, exif_camera_make, exif_camera_model,
                    exif_width, exif_height, exif_orientation,
                    edit_settings_id, indexed_at, is_deleted
             FROM photos WHERE id = ?"
        )
        .bind(id)
        .fetch_optional(pool)
        .await?;

    match row {
        None => Err(AppError::NotFound(format!("Photo {id} not found"))),
        Some((id, path, filename, directory, file_size, created_at, modified_at,
              exif_date_taken, exif_camera_make, exif_camera_model,
              exif_width, exif_height, exif_orientation,
              edit_settings_id, indexed_at, is_deleted)) => {
            Ok(PhotoRecord {
                id, path, filename, directory, file_size,
                created_at, modified_at,
                exif_date_taken, exif_camera_make, exif_camera_model,
                exif_width, exif_height, exif_orientation,
                edit_settings_id, indexed_at, is_deleted,
            })
        }
    }
}

pub async fn count_photos(
    pool: &SqlitePool,
    directory: Option<&str>,
    tag_id: Option<&str>,
) -> Result<i64, AppError> {
    let count: i64 = if let Some(tid) = tag_id {
        sqlx::query_scalar(
            "SELECT COUNT(*) FROM photos p
             JOIN photo_tags pt ON pt.photo_id = p.id
             WHERE pt.tag_id = ? AND p.is_deleted = 0"
        )
        .bind(tid)
        .fetch_one(pool)
        .await?
    } else if let Some(dir) = directory {
        sqlx::query_scalar(
            "SELECT COUNT(*) FROM photos WHERE directory = ? AND is_deleted = 0"
        )
        .bind(dir)
        .fetch_one(pool)
        .await?
    } else {
        sqlx::query_scalar("SELECT COUNT(*) FROM photos WHERE is_deleted = 0")
            .fetch_one(pool)
            .await?
    };
    Ok(count)
}

pub async fn list_directories(pool: &SqlitePool) -> Result<Vec<IndexedDirectory>, AppError> {
    let rows: Vec<(String, String, Option<String>, Option<String>, i64, String)> =
        sqlx::query_as(
            "SELECT id, path, label, last_scanned_at, photo_count, created_at
             FROM indexed_directories ORDER BY created_at DESC"
        )
        .fetch_all(pool)
        .await?;

    Ok(rows
        .into_iter()
        .map(|(id, path, label, last_scanned_at, photo_count, created_at)| {
            IndexedDirectory { id, path, label, last_scanned_at, photo_count, created_at }
        })
        .collect())
}
