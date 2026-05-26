use std::path::Path;

pub struct ExifData {
    pub date_taken:   Option<String>,
    pub camera_make:  Option<String>,
    pub camera_model: Option<String>,
    pub width:        Option<u32>,
    pub height:       Option<u32>,
    pub orientation:  Option<u16>,
}

/// Reads EXIF metadata without decoding pixel data.
/// Returns empty ExifData (all None) if the file has no EXIF.
pub fn read_exif(path: &Path) -> ExifData {
    let file = match std::fs::File::open(path) {
        Ok(f) => f,
        Err(_) => return ExifData::empty(),
    };
    let mut reader = std::io::BufReader::new(file);

    let exif = match exif::Reader::new().read_from_container(&mut reader) {
        Ok(e) => e,
        Err(_) => return ExifData::empty(),
    };

    let date_taken = exif
        .get_field(exif::Tag::DateTimeOriginal, exif::In::PRIMARY)
        .or_else(|| exif.get_field(exif::Tag::DateTime, exif::In::PRIMARY))
        .map(|f| f.display_value().to_string());

    let camera_make = exif
        .get_field(exif::Tag::Make, exif::In::PRIMARY)
        .map(|f| f.display_value().to_string());

    let camera_model = exif
        .get_field(exif::Tag::Model, exif::In::PRIMARY)
        .map(|f| f.display_value().to_string());

    let width = exif
        .get_field(exif::Tag::PixelXDimension, exif::In::PRIMARY)
        .and_then(|f| match &f.value {
            exif::Value::Long(v)  => v.first().map(|&x| x),
            exif::Value::Short(v) => v.first().map(|&x| x as u32),
            _ => None,
        });

    let height = exif
        .get_field(exif::Tag::PixelYDimension, exif::In::PRIMARY)
        .and_then(|f| match &f.value {
            exif::Value::Long(v)  => v.first().map(|&x| x),
            exif::Value::Short(v) => v.first().map(|&x| x as u32),
            _ => None,
        });

    let orientation = exif
        .get_field(exif::Tag::Orientation, exif::In::PRIMARY)
        .and_then(|f| match &f.value {
            exif::Value::Short(v) => v.first().copied(),
            _ => None,
        });

    ExifData { date_taken, camera_make, camera_model, width, height, orientation }
}

impl ExifData {
    fn empty() -> Self {
        ExifData {
            date_taken:   None,
            camera_make:  None,
            camera_model: None,
            width:        None,
            height:       None,
            orientation:  None,
        }
    }
}
