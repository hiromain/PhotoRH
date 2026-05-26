use async_trait::async_trait;
use std::path::Path;
use crate::core::models::{PhotoRecord, ScanSummary};
use crate::error::AppError;

/// Every scanner implementation must satisfy this contract.
/// Today: NativeScanner (walkdir + kamadak-exif).
/// Future: PythonSidecarScanner — same trait, zero command changes.
#[async_trait]
pub trait FileScanner: Send + Sync {
    async fn scan_directory(
        &self,
        root: &Path,
        window: &tauri::Window,
        db: &sqlx::SqlitePool,
    ) -> Result<ScanSummary, AppError>;

    async fn extract_metadata(&self, path: &Path) -> Result<PhotoRecord, AppError>;
}

/// Placeholder trait for future heavy image processing (Python sidecar).
#[async_trait]
pub trait ImageProcessor: Send + Sync {
    async fn apply_preset(
        &self,
        photo_path: &Path,
        settings_json: &str,
    ) -> Result<Vec<u8>, AppError>;
}
