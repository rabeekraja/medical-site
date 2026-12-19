(() => {
  const REPO = "rabeekraja/medical-site";
  const BRANCH = "master";
  const FOLDERS = ["files/", "SecondYearPYQ/"];
  const HIDDEN = ["files/Multiple-Choice-Questions-in-Biochemistry.pdf"];
  const VIEWABLE =["pdf", "png", "jpg", "jpeg", "gif", "webp", "svg", "txt", "html", "mp4", "mp3"];
  const list = document.getElementById("file-list");
  const filters = document.getElementById("resource-filters");
  let allFiles = [];
  let activeFilter = "All";
  let loaded = false;

  const formatSize = b => b < 1024 ? b + " B" : b < 1048576 ? (b / 1024).toFixed(1) + " KB" : (b / 1048576).toFixed(1) + " MB";
  const message = text => { list.innerHTML = ""; const li = document.createElement("li"); li.className = "file-empty"; li.textContent = text; list.appendChild(li); };

  function subjectFor(path) {
    const upper = path.toUpperCase();
    if (upper.includes("PATHOLOGY")) return "Pathology";
    if (upper.includes("MICROBIOLOGY")) return "Microbiology";
    if (upper.includes("PHARMACOLOGY")) return "Pharmacology";
    if (upper.includes("FORENSIC MEDICINE")) return "Forensic Medicine";
    return "Other";
  }

  function renderFilters() {
    if (!filters) return;
    const subjects = ["All", "Pathology", "Microbiology", "Pharmacology", "Forensic Medicine"];
    filters.innerHTML = "";
    subjects.forEach(subject => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "resource-filter" + (subject === activeFilter ? " active" : "");
      button.textContent = subject;
      button.addEventListener("click", () => {
        activeFilter = subject;
        renderFilters();
        render(subject === "All" ? allFiles : allFiles.filter(file => subjectFor(file.path) === subject));
      });
      filters.appendChild(button);
    });
  }

  function render(files) {
    if (!files.length) { message("No files yet. Add files to the files/ folder and push."); return; }
    list.innerHTML = "";
    files.sort((a, b) => a.path.localeCompare(b.path)).forEach(f => {
      const folder = FOLDERS.find(root => f.path.startsWith(root));
      const name = f.path.slice(folder.length);
      const url = f.path.split("/").map(encodeURIComponent).join("/");
      const ext = name.split(".").pop().toLowerCase();
      const li = document.createElement("li");
      li.className = "file-row";

      const icon = document.createElement("span");
      icon.className = "file-icon";
      icon.textContent = ext.slice(0, 4).toUpperCase();

      const info = document.createElement("div");
      info.className = "file-info";
      const title = document.createElement("strong");
      title.textContent = name.replace(/\.[^.]+$/, "");
      const meta = document.createElement("small");
      const subject = folder === "SecondYearPYQ/" ? subjectFor(f.path) : "Biochemistry";
      meta.textContent = subject + " · " + ext.toUpperCase() + (f.size != null ? " · " + formatSize(f.size) : "");
      info.append(title, meta);

      const actions = document.createElement("div");
      actions.className = "file-actions";
      if (VIEWABLE.includes(ext)) {
        const view = document.createElement("a");
        view.className = "button button-light";
        view.href = url; view.target = "_blank"; view.rel = "noopener";
        view.textContent = "View";
        actions.appendChild(view);
      }
      const dl = document.createElement("a");
      dl.className = "button button-primary";
      dl.href = url; dl.download = name.split("/").pop();
      dl.textContent = "Download";
      actions.appendChild(dl);

      li.append(icon, info, actions);
      list.appendChild(li);
    });
  }

  async function load() {
    if (loaded) return;
    loaded = true;
    try {
      const res = await fetch(`https://api.github.com/repos/${REPO}/git/trees/${BRANCH}?recursive=1`);
      if (!res.ok) throw new Error(res.status);
      const data = await res.json();
      allFiles = data.tree.filter(f => f.type === "blob" && FOLDERS.some(folder => f.path.startsWith(folder)) && !HIDDEN.includes(f.path));
      renderFilters();
      render(allFiles);
    } catch (e) {
      loaded = false;
      message("Could not load the file list. Check your connection and try again.");
    }
  }

  document.querySelectorAll('[data-view="resources"], [data-go="resources"]').forEach(el => el.addEventListener("click", load));
})();
