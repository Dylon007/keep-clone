class Note {
  constructor(id, title, text, color, pinned = false, label = "") {
    this.id = id;
    this.title = title;
    this.text = text;
    this.color = color;
    this.pinned = pinned;
    this.label = label;
  }
}

class App {
  constructor() {
    this.notes = JSON.parse(localStorage.getItem("notes")) || [];
    this.trash = JSON.parse(localStorage.getItem("trash")) || [];
    this.archive = JSON.parse(localStorage.getItem("archive")) || [];
    this.view = "notes";
    this.selectedColor = "#fff";
    this.searchTerm = "";

    this.inactiveForm = document.querySelector(".inactive-form");
    this.activeForm = document.querySelector(".active-form");
    this.titleInput = document.querySelector("#note-title");
    this.textInput = document.querySelector("#note-text-active");
    this.labelInput = document.querySelector("#note-label");
    this.inactiveInput = document.querySelector("#note-text-inactive");
    this.notesContainer = document.querySelector(".notes");

    this.addListeners();
    this.render();
  }

  addListeners() {
    this.inactiveInput.onclick = () => {
      this.inactiveForm.style.display = "none";
      this.activeForm.style.display = "block";
    };

    document.querySelectorAll(".color").forEach(c =>
      c.onclick = () => this.selectedColor = c.dataset.color
    );

    document.querySelector("#close-btn").onclick = () => {
      if (this.textInput.value.trim()) this.addNote();
      this.resetForm();
    };

    document.querySelector("#dark-mode-toggle")
      .onclick = () => document.body.classList.toggle("dark");

    document.querySelectorAll(".sidebar-item").forEach(item => {
      item.onclick = () => {
        document.querySelectorAll(".sidebar-item").forEach(i => i.classList.remove("active"));
        item.classList.add("active");
        this.view = item.dataset.view;
        this.render();
      };
    });

    document.querySelector("#search-bar").addEventListener("input", e => {
      this.searchTerm = e.target.value.toLowerCase();
      this.render();
    });

    this.notesContainer.onclick = e => {
      const noteEl = e.target.closest(".note");
      if (!noteEl) return;
      const id = noteEl.getAttribute("id");

      if (e.target.classList.contains("delete")) this.moveToTrash(id);
      if (e.target.classList.contains("restore")) this.restoreNote(id);
      if (e.target.classList.contains("permanent")) this.deleteForever(id);
      if (e.target.classList.contains("pin")) this.togglePin(id);
      if (e.target.classList.contains("archive")) this.archiveNote(id);
      if (e.target.classList.contains("restoreArchive")) this.restoreFromArchive(id);
    };
  }

  addNote() {
    this.notes.push(
      new Note(
        Date.now().toString(),
        this.titleInput.value,
        this.textInput.value,
        this.selectedColor,
        false,
        this.labelInput.value
      )
    );
    this.save();
  }

  togglePin(id) {
    this.notes = this.notes.map(n =>
      n.id === id ? { ...n, pinned: !n.pinned } : n
    );
    this.save();
  }

  moveToTrash(id) {
    const note = this.notes.find(n => n.id === id);
    this.trash.push(note);
    this.notes = this.notes.filter(n => n.id !== id);
    this.save();
  }

  restoreNote(id) {
    const note = this.trash.find(n => n.id === id);
    this.notes.push(note);
    this.trash = this.trash.filter(n => n.id !== id);
    this.save();
  }

  deleteForever(id) {
    this.trash = this.trash.filter(n => n.id !== id);
    this.save();
  }

  archiveNote(id) {
    const note = this.notes.find(n => n.id === id);
    this.archive.push(note);
    this.notes = this.notes.filter(n => n.id !== id);
    this.save();
  }

  restoreFromArchive(id) {
    const note = this.archive.find(n => n.id === id);
    this.notes.push(note);
    this.archive = this.archive.filter(n => n.id !== id);
    this.save();
  }

  save() {
    localStorage.setItem("notes", JSON.stringify(this.notes));
    localStorage.setItem("trash", JSON.stringify(this.trash));
    localStorage.setItem("archive", JSON.stringify(this.archive));
    this.render();
  }

  resetForm() {
    this.titleInput.value = "";
    this.textInput.value = "";
    this.labelInput.value = "";
    this.selectedColor = "#fff";
    this.activeForm.style.display = "none";
    this.inactiveForm.style.display = "block";
  }

  render() {
    let data;
    if (this.view === "notes") {
      data = [...this.notes.filter(n => n.pinned), ...this.notes.filter(n => !n.pinned)];
    } else if (this.view === "trash") {
      data = this.trash;
    } else if (this.view === "archive") {
      data = this.archive;
    }

    if (this.searchTerm) {
      data = data.filter(n => (n.title + n.text + n.label).toLowerCase().includes(this.searchTerm));
    }

    this.notesContainer.innerHTML = data.map(n => `
      <div class="note ${n.pinned ? "pinned" : ""}" id="${n.id}" style="background:${n.color}">
        ${this.view === "notes" ? `<span class="material-symbols-outlined pin">push_pin</span>` : ""}
        <strong>${n.title}</strong>
        <p>${n.text}</p>
        ${n.label ? `<span class="label">${n.label}</span>` : ""}
        <div class="note-footer">
          ${this.view === "notes"
            ? `<span class="material-symbols-outlined delete">delete</span>
               <span class="material-symbols-outlined archive">archive</span>`
            : this.view === "trash"
            ? `<span class="material-symbols-outlined restore">restore</span>
               <span class="material-symbols-outlined permanent">delete_forever</span>`
            : `<span class="material-symbols-outlined restoreArchive">restore</span>`
          }
        </div>
      </div>
    `).join("");
  }
}

new App();
