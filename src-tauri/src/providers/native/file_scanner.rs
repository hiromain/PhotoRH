use std::path::Path;
use std::time::Instant;
use async_trait::async_trait;
use tauri::Emitter;
use uuid::Uuid;
use chrono::Utc;

use crate::core::models::{PhotoRecord, ScanProgress, ScanSummary};
use crate::core::traits::FileScanner;
use crate::error::AppError;
use crate::scanner::{exif_reader, walker};

pub struct NativeScanner;

#[async_trait]
impl FileScanner for NativeScanner {
    async fn scan_directory(
        &self,
        root: &Path,
        window: &tauri::Window,
        db: &sqlx::SqlitePool,
    ) -> Result<ScanSummary, AppError> {
        let start = Instant::now();
        let paths = walker::collect_image_paths(root);
        let total = paths.len() as u64;
        let (mut indexed, mut skipped, mut errors) = (0u64, 0u64, 0u64);

        let _ = window.emit("scan:start", serde_json::json!({ "total": total }));

        for (i, file_path) in paths.iter().enumerate() {
            let path_str = file_path.to_string_lossy().to_string();

            let exists: bool = sqlx::query_scalar(
                "SELECT EXISTS(SELECT 1 FROM photos WHERE path = ? AND is_deleted = 0)"
            )
            .bind(&path_str)
            .fetch_one(db)
            .await
            .unwrap_or(false);

            if exists {
                skipped += 1;
            } else {
                match self.extract_metadata(file_path).await {
                    Ok(record) => {
                        let _ = crate::db::queries::photos::upsert_photo(db, &record).await;
                        indexed += 1;
                    }
                    Err(_) => {
                        errors += 1;
                    }
                }
            }

            // Batch progress events to avoid flooding IPC
            if i % 20 == 0 || i == paths.len().saturating_sub(1) {
                let _ = window.emit("scan:progress", ScanProgress {
                    current: i as u64 + 1,
                    total,
                    indexed,
                    errors,
                });
            }
        }

        // Upsert directory record
        let dir_path = root.to_string_lossy().to_string();
        let now = Utc::now().to_rfc3339();
        let _ = sqlx::query(
            "INSERT INTO indexed_directories (id, path, last_scanned_at, photo_count, created_at)
             VALUES (?, ?, ?, ?, ?)
             ON CONFLICT(path) DO UPDATE SET
               last_scanned_at = excluded.last_scanned_at,
               photo_count     = excluded.photo_count"
        )
        .bind(Uuid::new_v4().to_string())
        .bind(&dir_path)
        .bind(&now)
        .bind(indexed as i64)
        .bind(&now)
        .execute(db)
        .await;

        let summary = ScanSummary {
            total_files: total,
            indexed,
            skipped,
            errors,
            duration_ms: start.elapsed().as_millis() as u64,
        };
        let _ = window.emit("scan:complete", &summary);
        Ok(summary)
    }

    async fn extract_metadata(&self, path: &Path) -> Result<PhotoRecord, AppError> {
        let meta = std::fs::metadata(path)?;
        let exif = exif_reader::read_exif(path);
        let now = Utc::now().to_rfc3339();

        let to_rfc = |st: std::io::Result<std::time::SystemTime>| -> String {
            st.ok()
              .and_then(|t| t.duration_since(std::time::UNIX_EPOCH).ok())
              .and_then(|d| chrono::DateTime::<Utc>::from_timestamp(d.as_secs() as i64, 0))
              .map(|dt| dt.to_rfc3339())
              .unwrap_or_else(|| now.clone())
        };

        Ok(PhotoRecord {
            id:                Uuid::new_v4().to_string(),
            path:              path.to_string_lossy().to_string(),
            filename:          path.file_name()
                                   .unwrap_or_default()
                                   .to_string_lossy()
                                   .to_string(),
            directory:         path.parent()
                                   .unwrap_or(path)
                                   .to_string_lossy()
                                   .to_string(),
            file_size:         meta.len() as i64,
            created_at:        to_rfc(meta.created()),
            modified_at:       to_rfc(meta.modified()),
            exif_date_taken:   exif.date_taken,
            exif_camera_make:  exif.camera_make,
            exif_camera_model: exif.camera_model,
            exif_width:        exif.width.map(|v| v as i64),
            exif_height:       exif.height.map(|v| v as i64),
            exif_orientation:  exif.orientation.map(|v| v as i64),
            edit_settings_id:  None,
            indexed_at:        now,
            is_deleted:        0,
        })
    }
}
