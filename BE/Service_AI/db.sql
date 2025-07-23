CREATE TABLE IF NOT EXISTS face_data (
    email TEXT PRIMARY KEY,
    full_name TEXT NOT NULL,
    image_path TEXT NOT NULL,
    embedding TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


