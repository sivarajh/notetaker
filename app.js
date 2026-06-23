const STORAGE_KEY = "notetaker.notes";

const noteListEl = document.getElementById("noteList");
const titleInput = document.getElementById("titleInput");
const bodyInput = document.getElementById("bodyInput");
const newNoteBtn = document.getElementById("newNoteBtn");
const deleteNoteBtn = document.getElementById("deleteNoteBtn");
const savedStatus = document.getElementById("savedStatus");

let notes = loadNotes();
let activeId = notes.length ? notes[0].id : null;
let saveTimeout = null;

function loadNotes() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function persist() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
}

function createNote() {
  const note = {
    id: crypto.randomUUID(),
    title: "",
    body: "",
    updatedAt: Date.now(),
  };
  notes.unshift(note);
  activeId = note.id;
  persist();
  render();
  titleInput.focus();
}

function deleteActiveNote() {
  if (!activeId) return;
  notes = notes.filter((n) => n.id !== activeId);
  activeId = notes.length ? notes[0].id : null;
  persist();
  render();
}

function getActiveNote() {
  return notes.find((n) => n.id === activeId) || null;
}

function selectNote(id) {
  activeId = id;
  render();
}

function scheduleSave() {
  const note = getActiveNote();
  if (!note) return;
  note.title = titleInput.value;
  note.body = bodyInput.value;
  note.updatedAt = Date.now();

  savedStatus.textContent = "Saving...";
  clearTimeout(saveTimeout);
  saveTimeout = setTimeout(() => {
    notes.sort((a, b) => b.updatedAt - a.updatedAt);
    persist();
    renderList();
    savedStatus.textContent = "Saved";
  }, 300);
}

function renderList() {
  noteListEl.innerHTML = "";
  if (!notes.length) {
    noteListEl.innerHTML = '<div class="empty-state">No notes yet. Click "+ New Note" to start.</div>';
    return;
  }
  for (const note of notes) {
    const item = document.createElement("div");
    item.className = "note-item" + (note.id === activeId ? " active" : "");
    item.innerHTML = `
      <div class="note-title">${escapeHtml(note.title) || "Untitled"}</div>
      <div class="note-preview">${escapeHtml(note.body.slice(0, 60))}</div>
    `;
    item.addEventListener("click", () => selectNote(note.id));
    noteListEl.appendChild(item);
  }
}

function renderEditor() {
  const note = getActiveNote();
  const hasNote = !!note;
  titleInput.disabled = !hasNote;
  bodyInput.disabled = !hasNote;
  deleteNoteBtn.disabled = !hasNote;
  titleInput.value = note ? note.title : "";
  bodyInput.value = note ? note.body : "";
  savedStatus.textContent = "";
}

function render() {
  renderList();
  renderEditor();
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str || "";
  return div.innerHTML;
}

newNoteBtn.addEventListener("click", createNote);
deleteNoteBtn.addEventListener("click", deleteActiveNote);
titleInput.addEventListener("input", scheduleSave);
bodyInput.addEventListener("input", scheduleSave);

render();
