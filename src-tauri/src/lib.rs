use std::path::PathBuf;
use std::sync::Mutex;
use tauri::{
    menu::{CheckMenuItem, Menu, MenuItem, PredefinedMenuItem},
    tray::TrayIconBuilder,
    AppHandle, Manager, WebviewUrl, WebviewWindowBuilder,
};
use tauri_plugin_autostart::ManagerExt;

mod store;
use store::{NoteData, NoteStore};

struct AppState {
    store: Mutex<NoteStore>,
    // Kept outside the mutex so file I/O can happen after the lock is released
    file_path: PathBuf,
}

// Serialize while holding the lock, then call this after releasing it.
// A detached thread keeps fs::write off the IPC thread entirely.
fn persist_async(json: String, path: PathBuf) {
    std::thread::spawn(move || {
        if let Some(parent) = path.parent() {
            let _ = std::fs::create_dir_all(parent);
        }
        let _ = std::fs::write(path, json);
    });
}

fn build_tray_menu(app: &AppHandle) -> tauri::Result<Menu<tauri::Wry>> {
    let is_autostart = app.autolaunch().is_enabled().unwrap_or(false);

    let new_note = MenuItem::with_id(app, "new-note", "New Note", true, None::<&str>)?;
    let show_all = MenuItem::with_id(app, "show-all", "Show All Notes", true, None::<&str>)?;
    let sep1 = PredefinedMenuItem::separator(app)?;
    let autostart = CheckMenuItem::with_id(
        app,
        "autostart",
        "Start with Windows",
        true,
        is_autostart,
        None::<&str>,
    )?;
    let sep2 = PredefinedMenuItem::separator(app)?;
    let quit = MenuItem::with_id(app, "quit", "Quit", true, None::<&str>)?;

    Menu::with_items(app, &[&new_note, &show_all, &sep1, &autostart, &sep2, &quit])
}

fn new_note_id() -> String {
    format!(
        "note-{}",
        std::time::SystemTime::now()
            .duration_since(std::time::UNIX_EPOCH)
            .unwrap_or_default()
            .as_millis()
    )
}

fn create_note_window(app: &AppHandle, note_id: &str, note: Option<&NoteData>) {
    let (x, y, w, h) = note
        .map(|n| {
            (
                n.position[0] as f64,
                n.position[1] as f64,
                n.size[0] as f64,
                n.size[1] as f64,
            )
        })
        .unwrap_or((300.0, 300.0, 320.0, 320.0));

    if let Ok(win) = WebviewWindowBuilder::new(app, note_id, WebviewUrl::App("index.html".into()))
        .title("Sticky Note")
        .decorations(false)
        .transparent(true)
        .resizable(true)
        .skip_taskbar(true)
        .inner_size(w, h)
        .position(x, y)
        .min_inner_size(160.0, 160.0)
        .build()
    {
        let _ = win.set_focus();
    }
}

#[tauri::command]
fn get_initial_data(note_id: String, state: tauri::State<AppState>) -> Option<NoteData> {
    state.store.lock().unwrap().get(&note_id).cloned()
}

#[tauri::command]
fn new_note(app: AppHandle) {
    create_note_window(&app, &new_note_id(), None);
}

#[tauri::command]
fn save_note(note_data: NoteData, state: tauri::State<AppState>) -> bool {
    // Lock only for the in-memory update + serialization (fast), then release
    let json = {
        let mut store = state.store.lock().unwrap();
        store.save(note_data);
        store.to_json()
    }; // mutex released here — file I/O happens off the IPC thread
    if let Some(json) = json {
        persist_async(json, state.file_path.clone());
    }
    true
}

#[tauri::command]
fn delete_note(id: String, window: tauri::WebviewWindow, state: tauri::State<AppState>) {
    let json = {
        let mut store = state.store.lock().unwrap();
        store.delete(&id);
        store.to_json()
    };
    if let Some(json) = json {
        persist_async(json, state.file_path.clone());
    }
    let _ = window.close();
}


pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_autostart::init(
            tauri_plugin_autostart::MacosLauncher::LaunchAgent,
            Some(vec!["--minimized"]),
        ))
        .setup(|app| {
            let data_dir = app.path().app_data_dir()?;
            let file_path = data_dir.join("notes.json");
            let store = NoteStore::load(&file_path);
            let notes = store.get_all();

            app.manage(AppState {
                store: Mutex::new(store),
                file_path,
            });

            let autolaunch = app.autolaunch();
            if !autolaunch.is_enabled().unwrap_or(false) {
                let _ = autolaunch.enable();
            }

            let menu = build_tray_menu(app.handle())?;
            TrayIconBuilder::with_id("main-tray")
                .icon(app.default_window_icon().cloned().unwrap())
                .tooltip("Sticky Notes")
                .menu(&menu)
                .show_menu_on_left_click(false)
                .on_menu_event(|app, event| match event.id().as_ref() {
                    "new-note" => {
                        create_note_window(app, &new_note_id(), None);
                    }
                    "show-all" => {
                        for (_, win) in app.webview_windows() {
                            let _ = win.show();
                            let _ = win.unminimize();
                        }
                    }
                    "autostart" => {
                        let autolaunch = app.autolaunch();
                        let is_on = autolaunch.is_enabled().unwrap_or(false);
                        if is_on {
                            let _ = autolaunch.disable();
                        } else {
                            let _ = autolaunch.enable();
                        }
                        if let Some(tray) = app.tray_by_id("main-tray") {
                            if let Ok(new_menu) = build_tray_menu(app) {
                                let _ = tray.set_menu(Some(new_menu));
                            }
                        }
                    }
                    "quit" => {
                        std::process::exit(0);
                    }
                    _ => {}
                })
                .build(app)?;

            let handle = app.handle().clone();
            if notes.is_empty() {
                create_note_window(&handle, &new_note_id(), None);
            } else {
                for note in &notes {
                    create_note_window(&handle, &note.id, Some(note));
                }
            }

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            get_initial_data,
            new_note,
            save_note,
            delete_note,
        ])
        .build(tauri::generate_context!())
        .expect("error while building tauri application")
        .run(|_app, event| {
            if let tauri::RunEvent::ExitRequested { api, .. } = event {
                api.prevent_exit();
            }
        });
}
