(() => {
  const REPO = "rabeekraja/medical-site";
  const BRANCH = "master";
  const FOLDERS = ["files/", "SecondYearPYQ/", "SecondYearQuestionBanks/"];
  const HIDDEN = ["files/Multiple-Choice-Questions-in-Biochemistry.pdf"];
  const VIEWABLE =["pdf", "png", "jpg", "jpeg", "gif", "webp", "svg", "txt", "html", "mp4", "mp3"];
  const list = document.getElementById("file-list");
  const filters = document.getElementById("resource-filters");
  const catalog = document.getElementById("secondyear-catalog");
  const subjectTabs = document.getElementById("secondyear-subject-tabs");
  const sectionTabs = document.getElementById("secondyear-section-tabs");
  const pdfDownload = document.getElementById("secondyear-pdf-download");
  const chapterList = document.getElementById("secondyear-chapter-list");
  const questionList = document.getElementById("secondyear-question-list");
  const questionCount = document.getElementById("secondyear-question-count");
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

  function renderCatalog() {
    const questions = window.SECOND_YEAR_WRITTEN || [];
    if (!catalog || !questions.length) return;
    const subjects = ["Pathology", "Microbiology", "Pharmacology", "Forensic Medicine"];
    const sections = ["All sections", "Long essay", "Short essay", "Short answer"];
    let activeSubject = subjects[0];
    let activeSection = "All sections";
    questionCount.textContent = `${questions.length.toLocaleString()} extracted questions`;

    function updatePdfLink() {
      if (!pdfDownload) return;
      const subjectFile = activeSubject.replace(/ /g, "-");
      let file;
      if (activeSection === "All sections") file = `${subjectFile}.pdf`;
      else file = `${subjectFile}-${activeSection.replace(/ /g, "-").replace(/essay$/i, "Essay").replace(/answer$/i, "Answer")}.pdf`;
      pdfDownload.href = `./SecondYearQuestionBanks/${file}`;
      pdfDownload.textContent = `Download ${activeSubject} PDF`;
    }

    function sectionMatches(question) {
      return activeSection === "All sections" || question.type === activeSection;
    }

    function renderQuestions(subject, chapter) {
      const matches = questions.filter(question => question.subject === subject && question.chapter === chapter && sectionMatches(question));
      questionList.innerHTML = matches.slice(0, 80).map((question, index) =>
        `<article class="question-bank-row"><div><span class="question-bank-type">${question.type} · ${question.year || "Earlier scheme"}</span><h3>${index + 1}. ${question.stem.replace(/[&]/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")}</h3></div><span class="question-bank-source">${question.paper}</span></article>`
      ).join("");
      questionList.classList.remove("hidden");
      questionList.scrollIntoView({behavior:"smooth", block:"nearest"});
    }

    function renderChapters() {
      const counts = {};
      questions.filter(question => question.subject === activeSubject && sectionMatches(question)).forEach(question => {
        counts[question.chapter] = (counts[question.chapter] || 0) + 1;
      });
      chapterList.innerHTML = Object.entries(counts).sort((a,b) => b[1]-a[1]).map(([chapter, count]) =>
        `<button type="button" class="chapter-card"><strong>${chapter}</strong><span>${count} questions</span></button>`
      ).join("");
      questionList.classList.add("hidden");
      chapterList.querySelectorAll(".chapter-card").forEach((button, index) => {
        button.addEventListener("click", () => renderQuestions(activeSubject, Object.entries(counts).sort((a,b) => b[1]-a[1])[index][0]));
      });
    }

    subjectTabs.innerHTML = "";
    subjects.forEach(subject => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "resource-filter" + (subject === activeSubject ? " active" : "");
      button.textContent = subject;
      button.addEventListener("click", () => {
        activeSubject = subject;
        subjectTabs.querySelectorAll("button").forEach(tab => tab.classList.toggle("active", tab === button));
        renderChapters();
        updatePdfLink();
      });
      subjectTabs.appendChild(button);
    });

    sectionTabs.innerHTML = "";
    sections.forEach(section => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "resource-filter" + (section === activeSection ? " active" : "");
      button.textContent = section;
      button.addEventListener("click", () => {
        activeSection = section;
        sectionTabs.querySelectorAll("button").forEach(tab => tab.classList.toggle("active", tab === button));
        renderChapters();
        updatePdfLink();
      });
      sectionTabs.appendChild(button);
    });
    updatePdfLink();
    renderChapters();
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
      const subject = folder === "SecondYearPYQ/" ? subjectFor(f.path) : folder === "SecondYearQuestionBanks/" ? "Question bank PDF" : "Biochemistry";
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

  renderCatalog();

  document.querySelectorAll("[data-resource-subject]").forEach(button => button.addEventListener("click", () => {
    const subject = button.dataset.resourceSubject;
    const tab = [...subjectTabs.querySelectorAll("button")].find(item => item.textContent === subject);
    if (tab) tab.click();
    document.querySelectorAll(".sidebar [data-resource-subject]").forEach(item => item.classList.toggle("active", item.dataset.resourceSubject === subject));
    document.querySelector('.sidebar .nav-item[data-view="resources"]')?.classList.remove("active");
    catalog?.scrollIntoView({behavior: "smooth", block: "start"});
  }));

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
