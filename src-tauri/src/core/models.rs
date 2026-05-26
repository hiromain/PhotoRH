use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PhotoRecord {
    pub id:                 String,
    pub path:               String,
    pub filename:           String,
    pub directory:          String,
    pub file_size:          i64,
    pub created_at:         String,
    pub modified_at:        String,
    pub exif_date_taken:    Option<String>,
    pub exif_camera_make:   Option<String>,
    pub exif_camera_model:  Option<String>,
    pub exif_width:         Option<i64>,
    pub exif_height:        Option<i64>,
    pub exif_orientation:   Option<i64>,
    pub edit_settings_id:   Option<String>,
    pub indexed_at:         String,
    pub is_deleted:         i64,
}

/// Lightweight view used by the photo grid (avoids sending all EXIF fields)
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PhotoThumb {
    pub id:          String,
    pub path:        String,
    pub filename:    String,
    pub exif_width:  Option<i64>,
    pub exif_height: Option<i64>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Tag {
    pub id:         String,
    pub name:       String,
    pub color:      String,
    pub shortcut:   Option<i64>,
    pub created_at: String,
}

#[derive(Debug, Clone, Deserialize)]
pub struct CreateTagPayload {
    pub name:     String,
    pub color:    Option<String>,
    pub shortcut: Option<i64>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct IndexedDirectory {
    pub id:              String,
    pub path:            String,
    pub label:           Option<String>,
    pub last_scanned_at: Option<String>,
    pub photo_count:     i64,
    pub created_at:      String,
}

#[derive(Debug, Clone, Serialize)]
pub struct ScanProgress {
    pub current: u64,
    pub total:   u64,
    pub indexed: u64,
    pub errors:  u64,
}

#[derive(Debug, Clone, Serialize)]
pub struct ScanSummary {
    pub total_files:  u64,
    pub indexed:      u64,
    pub skipped:      u64,
    pub errors:       u64,
    pub duration_ms:  u64,
}
