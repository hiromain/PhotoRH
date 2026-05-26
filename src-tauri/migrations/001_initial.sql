PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;

-- Folders the user has asked PhotoRH to index
CREATE TABLE IF NOT EXISTS indexed_directories (
    id              TEXT    PRIMARY KEY,
    path            TEXT    NOT NULL UNIQUE,
    label           TEXT,
    last_scanned_at TEXT,
    photo_count     INTEGER NOT NULL DEFAULT 0,
    created_at      TEXT    NOT NULL DEFAULT (datetime('now'))
);

-- Core photo catalog
CREATE TABLE IF NOT EXISTS photos (
    id                  TEXT    PRIMARY KEY,
    path                TEXT    NOT NULL UNIQUE,
    filename            TEXT    NOT NULL,
    directory           TEXT    NOT NULL,
    file_size           INTEGER NOT NULL DEFAULT 0,
    created_at          TEXT    NOT NULL,
    modified_at         TEXT    NOT NULL,
    -- EXIF basics (nullable — not all formats have EXIF)
    exif_date_taken     TEXT,
    exif_camera_make    TEXT,
    exif_camera_model   TEXT,
    exif_width          INTEGER,
    exif_height         INTEGER,
    exif_orientation    INTEGER,
    -- Future: nullable FK to edit_settings (retouching module)
    edit_settings_id    TEXT,
    -- Soft-delete and catalog timestamps
    indexed_at          TEXT    NOT NULL DEFAULT (datetime('now')),
    is_deleted          INTEGER NOT NULL DEFAULT 0,
    FOREIGN KEY (edit_settings_id) REFERENCES edit_settings(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_photos_directory   ON photos(directory);
CREATE INDEX IF NOT EXISTS idx_photos_date_taken  ON photos(exif_date_taken);
CREATE INDEX IF NOT EXISTS idx_photos_modified    ON photos(modified_at);
CREATE INDEX IF NOT EXISTS idx_photos_is_deleted  ON photos(is_deleted);

-- Tag definitions
CREATE TABLE IF NOT EXISTS tags (
    id          TEXT    PRIMARY KEY,
    name        TEXT    NOT NULL UNIQUE,
    color       TEXT    NOT NULL DEFAULT '#6366f1',
    -- Keyboard shortcut (1-9); nullable; unique to avoid collisions
    shortcut    INTEGER UNIQUE,
    created_at  TEXT    NOT NULL DEFAULT (datetime('now'))
);

-- Many-to-many: photos ↔ tags
CREATE TABLE IF NOT EXISTS photo_tags (
    photo_id    TEXT NOT NULL,
    tag_id      TEXT NOT NULL,
    applied_at  TEXT NOT NULL DEFAULT (datetime('now')),
    PRIMARY KEY (photo_id, tag_id),
    FOREIGN KEY (photo_id) REFERENCES photos(id)  ON DELETE CASCADE,
    FOREIGN KEY (tag_id)   REFERENCES tags(id)    ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_photo_tags_photo ON photo_tags(photo_id);
CREATE INDEX IF NOT EXISTS idx_photo_tags_tag   ON photo_tags(tag_id);

-- Edit settings skeleton: empty in MVP, populated by Python sidecar later
CREATE TABLE IF NOT EXISTS edit_settings (
    id              TEXT    PRIMARY KEY,
    photo_id        TEXT    NOT NULL UNIQUE,
    preset_name     TEXT,
    -- Flexible JSON blob: exposure, contrast, curves, etc.
    settings_json   TEXT    NOT NULL DEFAULT '{}',
    created_at      TEXT    NOT NULL DEFAULT (datetime('now')),
    updated_at      TEXT    NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (photo_id) REFERENCES photos(id) ON DELETE CASCADE
);
