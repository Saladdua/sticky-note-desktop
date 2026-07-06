use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use std::fs;
use std::path::PathBuf;

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct NoteData {
    pub id: String,
    pub content: String,
    pub position: [i32; 2],
    pub size: [i32; 2],
    pub color: String,
    pub created_at: String,
    pub updated_at: String,
}

pub struct NoteStore {
    notes: HashMap<String, NoteData>,
}

impl NoteStore {
    pub fn load(file_path: &PathBuf) -> Self {
        let mut notes = HashMap::new();
        if let Ok(content) = fs::read_to_string(file_path) {
            if let Ok(loaded) = serde_json::from_str::<Vec<NoteData>>(&content) {
                for note in loaded {
                    notes.insert(note.id.clone(), note);
                }
            }
        }
        Self { notes }
    }

    pub fn save(&mut self, note: NoteData) {
        self.notes.insert(note.id.clone(), note);
    }

    pub fn delete(&mut self, id: &str) {
        self.notes.remove(id);
    }

    pub fn get(&self, id: &str) -> Option<&NoteData> {
        self.notes.get(id)
    }

    pub fn get_all(&self) -> Vec<NoteData> {
        self.notes.values().cloned().collect()
    }

    // Serialize current state — called while mutex is held, before releasing for file I/O
    pub fn to_json(&self) -> Option<String> {
        let notes: Vec<&NoteData> = self.notes.values().collect();
        serde_json::to_string_pretty(&notes).ok()
    }
}
