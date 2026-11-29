/* Project Showcase navigation and lesson rendering. */
(() => {
  "use strict";

  const projectButtons = document.querySelectorAll("[data-project]");
  const views = {
    welcome: document.getElementById("welcomeView"),
    lesson: document.getElementById("lessonView"),
    comingSoon: document.getElementById("comingSoonView")
  };
  const projectTitles = {
    project1: "Student Registration System",
    project2: "Project 2",
    project3: "Project 3",
    project4: "Project 4",
    project5: "Project 5"
  };
  const technologyIcons = {
    Introduction: "bi-info-circle",
    HTML: "bi-filetype-html",
    CSS: "bi-filetype-css",
    Bootstrap: "bi-bootstrap",
    JavaScript: "bi-filetype-js",
    LocalStorage: "bi-database",
    "Testing & Final": "bi-check2-circle"
  };
  const storageKey = "project-showcase-last-step";
  let lessons = [];
  let activeIndex = -1;

  function showView(name) {
    Object.keys(views).forEach((key) => views[key].classList.toggle("d-none", key !== name));
  }

  function getStepId(lesson) {
    return String(lesson.id);
  }

  function renderLessonGroups() {
    const data = window.PROJECTS_DATA;
    lessons = Array.isArray(data) ? data : (data && Array.isArray(data.project1) ? data.project1 : []);
    const desktop = document.getElementById("lessonAccordion");
    const mobile = document.getElementById("mobileLessonAccordion");
    if (!lessons.length) return;

    [desktop, mobile].forEach((root, rootIndex) => {
      root.replaceChildren();
      const groups = new Map();
      lessons.forEach((lesson) => {
        const groupName = lesson.group || "Lessons";
        if (!groups.has(groupName)) groups.set(groupName, []);
        groups.get(groupName).push(lesson);
      });

      Array.from(groups.entries()).forEach(([groupName, groupLessons], groupIndex) => {
        const accordionId = rootIndex === 0 ? "desktop" : "mobile";
        const itemId = `${accordionId}-group-${groupIndex}`;
        const headingId = `${itemId}-heading`;
        const collapseId = `${itemId}-collapse`;
        const item = document.createElement("div");
        item.className = "accordion-item border-0 mb-1";
        const heading = document.createElement("h3");
        heading.className = "accordion-header";
        heading.id = headingId;
        const toggle = document.createElement("button");
        toggle.className = `accordion-button${groupIndex === 0 ? "" : " collapsed"}`;
        toggle.type = "button";
        toggle.dataset.bsToggle = "collapse";
        toggle.dataset.bsTarget = `#${collapseId}`;
        toggle.setAttribute("aria-expanded", groupIndex === 0 ? "true" : "false");
        toggle.setAttribute("aria-controls", collapseId);
        toggle.textContent = groupName;
        heading.append(toggle);
        const collapse = document.createElement("div");
        collapse.id = collapseId;
        collapse.className = `accordion-collapse collapse${groupIndex === 0 ? " show" : ""}`;
        collapse.setAttribute("aria-labelledby", headingId);
        collapse.dataset.bsParent = `#${root.id}`;
        const body = document.createElement("div");
        body.className = "accordion-body";

        groupLessons.forEach((lesson) => {
          const button = document.createElement("button");
          button.className = "lesson-item";
          button.type = "button";
          button.dataset.stepId = getStepId(lesson);
          const iconClass = lesson.icon || technologyIcons[groupName] || "bi-code-square";
          button.innerHTML = `<span class="lesson-item-number">${escapeHtml(getStepId(lesson))}</span><i class="bi ${escapeHtml(iconClass)} lesson-item-icon"></i><span class="lesson-item-title">${escapeHtml(lesson.title)}</span>`;
          button.addEventListener("click", () => selectLesson(getStepId(lesson)));
          body.append(button);
        });

        collapse.append(body);
        item.append(heading, collapse);
        root.append(item);
      });
    });

    updateProgress();
    const savedId = localStorage.getItem(storageKey);
    if (savedId && lessons.some((lesson) => getStepId(lesson) === savedId)) {
      selectLesson(savedId, false);
    }
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (character) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[character]);
  }

  function updateProgress() {
    const total = lessons.length;
    const current = activeIndex < 0 ? 0 : activeIndex + 1;
    const percentage = total ? Math.round((current / total) * 100) : 0;
    ["progressLabel", "mobileProgressLabel"].forEach((id) => {
      document.getElementById(id).textContent = `Step ${current} of ${total}`;
    });
    ["progressPercent", "mobileProgressPercent"].forEach((id) => {
      document.getElementById(id).textContent = `${percentage}%`;
    });
    ["progressBar", "mobileProgressBar"].forEach((id) => {
      const bar = document.getElementById(id);
      bar.style.width = `${percentage}%`;
      bar.parentElement.setAttribute("aria-valuenow", String(percentage));
    });
    document.getElementById("mobileStepCounter").textContent = total
      ? `Step ${current || 1} of ${total}`
      : "Choose a lesson";
  }

  function selectLesson(stepId, remember = true) {
    const index = lessons.findIndex((lesson) => getStepId(lesson) === String(stepId));
    if (index < 0) return;
    activeIndex = index;
    const lesson = lessons[index];
    showView("lesson");
    document.getElementById("lessonTechnology").textContent = lesson.group || "LESSON";
    document.getElementById("lessonNumber").textContent = `STEP ${getStepId(lesson)}`;
    document.getElementById("lessonTitle").textContent = lesson.title;
    document.getElementById("lessonExplanation").textContent = lesson.explanation || "";
    document.getElementById("lessonWhy").textContent = lesson.why || "";
    document.getElementById("newCodeLanguage").textContent = lesson.language || lesson.group || "Code";
    document.getElementById("fullCodeLanguage").textContent = lesson.language || lesson.group || "Code";
    setCode("newCodeBlock", lesson.newCode || "");
    setCode("fullCodeBlock", lesson.fullCode || "");

    const points = document.getElementById("lessonPoints");
    points.replaceChildren();
    (lesson.importantPoints || []).forEach((point) => {
      const item = document.createElement("li");
      item.textContent = point;
      points.append(item);
    });

    const preview = document.getElementById("lessonPreview");
    if (lesson.previewFile) {
      preview.removeAttribute("srcdoc");
      preview.src = lesson.previewFile;
    } else {
      preview.src = "about:blank";
    }

    document.querySelectorAll(".lesson-item").forEach((button) => {
      const isActive = button.dataset.stepId === getStepId(lesson);
      button.classList.toggle("active", isActive);
      if (isActive) button.setAttribute("aria-current", "step");
      else button.removeAttribute("aria-current");
    });
    const activeGroup = document.querySelector(`.lesson-item[data-step-id="${CSS.escape(getStepId(lesson))}"]`)?.closest(".accordion-collapse");
    if (activeGroup) bootstrap.Collapse.getOrCreateInstance(activeGroup, { toggle: false }).show();
    document.getElementById("previousStep").disabled = index === 0;
    document.getElementById("nextStep").disabled = index === lessons.length - 1;
    updateProgress();
    if (remember) localStorage.setItem(storageKey, getStepId(lesson));

    const mobileCanvas = document.getElementById("mobileSidebar");
    const offcanvas = bootstrap.Offcanvas.getInstance(mobileCanvas);
    if (offcanvas) offcanvas.hide();
    document.getElementById("mainContent").focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function setCode(elementId, source) {
    const element = document.getElementById(elementId);
    element.textContent = source;
    element.className = `language-${languageFor(elementId)}`;
    if (window.hljs) window.hljs.highlightElement(element);
  }

  function languageFor(elementId) {
    const language = document.getElementById(elementId === "newCodeBlock" ? "newCodeLanguage" : "fullCodeLanguage").textContent.toLowerCase();
    if (language.includes("html")) return "html";
    if (language.includes("css")) return "css";
    if (language.includes("javascript") || language === "js") return "javascript";
    return "plaintext";
  }

  function selectProject(projectId) {
    document.querySelectorAll(".project-link").forEach((button) => {
      const active = button.dataset.project === projectId;
      button.classList.toggle("active", active);
      if (active) button.setAttribute("aria-current", "page");
      else button.removeAttribute("aria-current");
    });
    document.getElementById("sidebarProjectTitle").textContent = projectTitles[projectId] || "Project Showcase";
    document.getElementById("mobileSidebarTitle").textContent = projectTitles[projectId] || "Project Showcase";
    if (projectId === "project1") {
      showView(activeIndex >= 0 ? "lesson" : "welcome");
      renderLessonGroups();
      if (!lessons.length) showView("welcome");
      if (window.innerWidth < 992) {
        bootstrap.Offcanvas.getOrCreateInstance(document.getElementById("mobileSidebar")).show();
      }
    } else {
      document.getElementById("comingSoonTitle").textContent = projectTitles[projectId];
      showView("comingSoon");
    }
  }

  projectButtons.forEach((button) => {
    button.addEventListener("click", () => selectProject(button.dataset.project));
  });
  document.getElementById("startProjectButton").addEventListener("click", () => selectProject("project1"));
  document.getElementById("previousStep").addEventListener("click", () => {
    if (activeIndex > 0) selectLesson(getStepId(lessons[activeIndex - 1]));
  });
  document.getElementById("nextStep").addEventListener("click", () => {
    if (activeIndex < lessons.length - 1) selectLesson(getStepId(lessons[activeIndex + 1]));
  });

  document.querySelectorAll(".copy-button").forEach((button) => {
    button.addEventListener("click", async () => {
      const code = document.getElementById(button.dataset.copyTarget).textContent;
      try {
        await navigator.clipboard.writeText(code);
        bootstrap.Toast.getOrCreateInstance(document.getElementById("copyToast")).show();
      } catch (error) {
        console.error("Could not copy code to the clipboard:", error);
        button.textContent = "Copy unavailable";
      }
    });
  });

  renderLessonGroups();
})();
