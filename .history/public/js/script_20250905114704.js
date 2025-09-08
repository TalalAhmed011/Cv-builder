// script.js - Updated for required behavior: strict validation, progress, sidebar enabling, experience toggle

let currentEditRow = null;
let currentStep = 1;
let selected = new Set();
const totalSteps = 7; // includes final preview as step 7

/* ==============================
   STEP CONFIG: define what makes a step "complete"
   - type: "fields" checks specific input ids
   - type: "table" checks that table has at least one non-placeholder row
   - type: "custom" calls a function that returns boolean
============================== */
const stepRequirements = {
  1: { type: "fields", fields: ["name", "email", "phone"] }, // Contact required
  2: { type: "table", tableSelector: "#savedTable tbody", minRows: 1 }, // Education
  3: { type: "table", tableSelector: "#experienceTable tbody", minRows: 1 }, // Experience
  4: { type: "custom", fn: () => true }, // Certificates optional
  5: { type: "table", tableSelector: "#projectTable tbody", minRows: 1 }, // Projects
  6: { type: "custom", fn: () => {
    // Skills are optional in original; treat as optional (allow proceed).
    // If you want to require at least one skill, switch to: return selected.size > 0;
    return true;
  }},
  7: { type: "custom", fn: () => true } // Preview step
};

/* ==============================
   Utilities for validation & completion
============================== */
function isTableHasData(selector, minRows = 1) {
  const tbody = document.querySelector(selector);
  if (!tbody) return false;
  const rows = Array.from(tbody.querySelectorAll("tr:not(.placeholder-row)"));
  return rows.length >= minRows;
}

function areFieldsFilled(fieldIds) {
  for (const id of fieldIds) {
    const el = document.getElementById(id);
    if (!el) return false;
    // If checkbox treat differently
    if (el.type === "checkbox") {
      // if required checkbox must be checked (not used currently)
      if (!el.checked) return false;
    } else {
      if (el.value.trim() === "") return false;
    }
  }
  return true;
}

function validateStepStrict(stepNumber) {
  const req = stepRequirements[stepNumber];
  if (!req) return true;

  if (req.type === "fields") {
    const ok = areFieldsFilled(req.fields);
    if (!ok) {
      showMessage("Please fill all required fields on this page before continuing.");
    }
    return ok;
  }

  if (req.type === "table") {
    const ok = isTableHasData(req.tableSelector, req.minRows || 1);
    if (!ok) {
      showMessage("Please add at least one record in this section before continuing.");
    }
    return ok;
  }

  if (req.type === "custom") {
    return !!req.fn();
  }

  return true;
}

function isStepComplete(stepNumber) {
  const req = stepRequirements[stepNumber];
  if (!req) return false;

  if (req.type === "fields") return areFieldsFilled(req.fields);
  if (req.type === "table") return isTableHasData(req.tableSelector, req.minRows || 1);
  if (req.type === "custom") return !!req.fn();
  return false;
}

/* ==============================
   User visible messages (centralized)
============================== */
function showMessage(msg) {
  // You can replace alert with a custom toast/modal if preferred
  alert(msg);
}

/* ==============================
   Sidebar / Progress helpers
============================== */
function updateProgressVisuals() {
  // Update progress bars and classes for each step
  for (let i = 1; i <= totalSteps; i++) {
    const bar = document.getElementById(`progress-${i}`);
    if (!bar) continue;
    bar.classList.remove("bg-active", "bg-complete", "bg-bp");
    if (isStepComplete(i)) {
      bar.classList.add("bg-complete");
      bar.style.backgroundColor = "#094da0";
    } else if (i === currentStep) {
      bar.classList.add("bg-active");
      bar.style.backgroundColor = "#094da0";
    } else {
      bar.classList.add("bg-bp");
      bar.style.backgroundColor = "#ccc";
    }
  }
  updateSidebarLinks();
}

function updateSidebarLinks() {
  const links = document.querySelectorAll("#cv-sidebar a");
  links.forEach(link => {
    const href = link.getAttribute("href") || "";
    const match = href.match(/#step-(\d+)/);
    if (!match) return;
    const stepNum = parseInt(match[1], 10);

    // Enabled if the step is complete OR if it's the current step (allow revisiting current)
    const enabled = isStepComplete(stepNum) || stepNum === currentStep;

    if (enabled) {
      link.classList.remove("disabled-link");
      link.style.pointerEvents = "auto";
      link.style.opacity = "1";
    } else {
      link.classList.add("disabled-link");
      link.style.pointerEvents = "none";
      link.style.opacity = "0.5";
    }

    // Add active class for highlight
    if (stepNum === currentStep) {
      link.classList.add("active");
    } else {
      link.classList.remove("active");
    }
  });
}

/* ==============================
   Step navigation and show/hide
============================== */
function showStep(stepNumber, fromSidebar = false) {
  // If clicked from sidebar ensure that step is allowed to be visited
  if (fromSidebar) {
    // allow if stepNumber is either current or completed
    if (!(isStepComplete(stepNumber) || stepNumber === currentStep)) {
      showMessage("You must complete previous steps before accessing this one.");
      return;
    }
  }

  // Hide all step-content blocks
  document.querySelectorAll(".step-content, #step-7").forEach(div => {
    div.style.display = "none";
  });

  // Show requested step
  const target = document.querySelector(`#step-${stepNumber}`);
  if (target) {
    target.style.display = "block";
  } else {
    // check for step-7 preview container which in your HTML is #step-7
    const target7 = document.getElementById(`step-${stepNumber}`);
    if (target7) target7.style.display = "block";
  }

  currentStep = stepNumber;
  localStorage.setItem("cvCurrentStep", currentStep);
  updateProgressVisuals();

  if (currentStep === 6 || currentStep === 7) {
    generateCVPreview();
  }
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// attach sidebar clicks (delegation)
document.addEventListener("click", (e) => {
  const a = e.target.closest && e.target.closest("#cv-sidebar a");
  if (!a) return;
  const href = a.getAttribute("href") || "";
  const match = href.match(/#step-(\d+)/);
  if (!match) return;
  e.preventDefault();
  const stepNum = parseInt(match[1], 10);
  showStep(stepNum, true);
});

/* ==============================
   Next / Previous / Save & Next behavior
============================== */
function goToNextStep() {
  // Strict validation: do not allow moving forward unless current step is valid
  if (!validateAndSaveCurrentStep()) {
    return; // validation failed and message shown
  }

  // Mark current as complete (visuals will update inside updateProgressVisuals)
  // Move to next step if exists
  const next = Math.min(totalSteps, currentStep + 1);
  currentStep = next;
  localStorage.setItem("cvCurrentStep", currentStep);
  showStep(currentStep);
}

function goToPreviousStep() {
  // Allow moving back always
  if (currentStep > 1) {
    currentStep--;
    localStorage.setItem("cvCurrentStep", currentStep);
    showStep(currentStep);
  }
}

/* ==============================
   Save current step: run any step-specific save logic and then validate
   Returns true if validation passed (and data saved), false otherwise
============================== */
function validateAndSaveCurrentStep() {
  // If the current step has a custom save handler, call it
  // e.g., step 1: saveContactInfo, 2: saveEducation (but saveEducation expects user click)
  // We'll call the appropriate save for steps that maintain tables or localStorage

  switch (currentStep) {
    case 1:
      saveContactInfo();
      break;
    case 2:
      // Education is saved via Save Record button; here we ensure at least one record exists
      // nothing automatic to save
      break;
    case 3:
      // Experience saved via Save Experience button
      break;
    case 4:
      // Certificates saved via saveCertificate()
      break;
    case 5:
      // Projects saved via saveProject()
      break;
    case 6:
      // Skills saved automatically in UI; ensure skills restored earlier
      break;
    default:
      break;
  }

  // After saving (if any), validate strictly
  const ok = validateStepStrict(currentStep);
  updateProgressVisuals();
  return ok;
}

/* ==============================
   Restore & initialization
============================== */
function restoreStepState() {
  const savedStep = parseInt(localStorage.getItem("cvCurrentStep")) || 1;
  currentStep = savedStep;
  // hide all steps, then show current
  document.querySelectorAll(".step-content, #step-7").forEach(div => (div.style.display = "none"));
  const s = document.getElementById(`step-${currentStep}`);
  if (s) s.style.display = "block";
  updateProgressVisuals();
  // restore experience form state
  restoreExperienceForm();
}

function restoreExperienceForm() {
  const isVisible = localStorage.getItem("experienceFormVisible") === "true";
  const placeholder = document.getElementById("experience-placeholder");
  const formFields = document.getElementById("experience-form-fields");
  if (placeholder && formFields) {
    placeholder.style.display = isVisible ? "none" : "block";
    formFields.style.display = isVisible ? "block" : "none";
  }
}

function showExperienceForm() {
  // Called by "Add Item" button
  const placeholder = document.getElementById("experience-placeholder");
  const formFields = document.getElementById("experience-form-fields");
  if (placeholder && formFields) {
    placeholder.style.display = "none";
    formFields.style.display = "block";
    localStorage.setItem("experienceFormVisible", "true");
    // scroll into view
    formFields.scrollIntoView({ behavior: "smooth" });
  }
}

/* ==============================
   Year dropdowns population
============================== */
function populateYearDropdowns() {
  const currentYear = new Date().getFullYear();
  document.querySelectorAll(".year-select").forEach(select => {
    // avoid duplicating options on repeated runs
    if (select.dataset.filled) return;
    for (let year = 2000; year <= currentYear; year++) {
      const option = document.createElement("option");
      option.value = year;
      option.textContent = year;
      select.appendChild(option);
    }
    select.dataset.filled = "1";
  });
}

/* ==============================
   TABLE MANAGER and existing save/edit/remove logic
   (kept mostly as-is, with small safety fixes)
============================== */
function TableManager(config) {
  this.config = config;
  this.editingRow = null;
}

TableManager.prototype.save = function () {
  const { tableId, fields, required, fileField, placeholderCols } = this.config;

  const values = {};
  fields.forEach(f => {
    const el = document.getElementById(f.id);
    values[f.id] = el ? (el.type === "checkbox" ? (el.checked ? "Yes" : "No") : el.value.trim()) : "";
  });

  // Required fields check
  for (const field of (required || [])) {
    if (!values[field]) {
      showMessage(`⚠️ ${field} is required.`);
      return false;
    }
  }

  // File handling
  let fileCell = `<span style="color:#888;font-style:italic;">No file</span>`;
  if (fileField) {
    const fileInput = document.getElementById(fileField);
    const file = fileInput?.files[0];
    if (file) fileCell = `<a href="${URL.createObjectURL(file)}" target="_blank">${file.name}</a>`;
  }

  // Build row content
  const rowContentArray = fields.map(f => {
    if (f.type === "link" && values[f.id]) {
      return `<td><a href="${escapeHtml(values[f.id])}" target="_blank">${escapeHtml(values[f.id])}</a></td>`;
    }
    return `<td>${escapeHtml(values[f.id] || "-")}</td>`;
  });
  if (fileField) rowContentArray.push(`<td>${fileCell}</td>`);

  const table = document.querySelector(`#${tableId} tbody`);
  const row = document.createElement("tr");
  row.innerHTML = `
    ${rowContentArray.join("")}
    <td>
      <button type="button" class="edit-btn" onclick="tableManagers['${tableId}'].edit(this)">✏️</button>
      <button type="button" class="remove-entry" onclick="tableManagers['${tableId}'].remove(this)">🗑️</button>
    </td>
  `;

  if (this.editingRow) {
    this.editingRow.replaceWith(row);
    this.editingRow = null;
  } else {
    table.querySelector(".placeholder-row")?.remove();
    table.appendChild(row);
  }

  // Clear form fields
  fields.forEach(f => {
    const el = document.getElementById(f.id);
    if (!el) return;
    if (el.type === "checkbox") {
      el.checked = false;
    } else {
      el.value = "";
    }
  });
  if (fileField) {
    const fileEl = document.getElementById(fileField);
    if (fileEl) fileEl.value = "";
  }

  // Update visuals and sidebar progress after adding
  updateProgressVisuals();
  return true;
};

TableManager.prototype.edit = function (btn) {
  const row = btn.closest("tr");
  const cells = row.querySelectorAll("td");
  const { fields, fileField } = this.config;

  fields.forEach((f, i) => {
    const el = document.getElementById(f.id);
    if (!el) return;
    const txt = (cells[i] && cells[i].textContent) ? cells[i].textContent.trim() : "";
    if (f.type === "checkbox") {
      el.checked = txt.toLowerCase() === "yes";
    } else if (f.type === "link") {
      el.value = cells[i].querySelector("a")?.getAttribute("href") || "";
    } else {
      el.value = txt !== "-" ? txt : "";
    }
  });

  if (fileField) {
    const fileEl = document.getElementById(fileField);
    if (fileEl) fileEl.value = "";
  }

  this.editingRow = row;
  row.scrollIntoView({ behavior: "smooth" });
};

TableManager.prototype.remove = function (btn) {
  const row = btn.closest("tr");
  const { tableId, placeholderCols } = this.config;
  const tbody = document.querySelector(`#${tableId} tbody`);
  row.remove();

  // If no rows left add placeholder
  if (!tbody.querySelector("tr")) {
    const placeholderRow = document.createElement("tr");
    placeholderRow.classList.add("placeholder-row");
    placeholderRow.innerHTML = `
      <td colspan="${placeholderCols}" style="text-align: center; color: #888; font-style: italic;">
        No records added yet.
      </td>
    `;
    tbody.appendChild(placeholderRow);
  }

  updateProgressVisuals();
};

/* ==============================
   Table manager instances
============================== */
const tableManagers = {
  experienceTable: new TableManager({
    tableId: "experienceTable",
    fields: [
      { id: "jobtitle" },
      { id: "Company" },
      { id: "location" },
      { id: "country" },
      { id: "Department" },
      { id: "experience-start-date", idAlt: "startDate" },
      { id: "experience-end-date", idAlt: "endDate" },
      { id: "checkbox", type: "checkbox" },
      { id: "message" }
    ],
    required: ["jobtitle", "Company", "experience-start-date"],
    fileField: "experienceFile",
    placeholderCols: 11
  }),

  certificateTable: new TableManager({
    tableId: "certificateTable",
    fields: [
      { id: "title" },
      { id: "Organization Name" },
      { id: "Location" },
      { id: "certificateDate" },
      { id: "certificateDescription" }
    ],
    required: ["title", "Organization Name", "certificateDate"],
    fileField: "certificateFile",
    placeholderCols: 7
  }),

  projectTable: new TableManager({
    tableId: "projectTable",
    fields: [
      { id: "projectTitle" },
      { id: "projectRole" },
      { id: "projectTech" },
      { id: "projectURL", type: "link" },
      { id: "projectStartDate" },
      { id: "projectEndDate" },
      { id: "projectDescription" }
    ],
    required: ["projectTitle", "projectRole", "projectStartDate", "projectEndDate"],
    fileField: "projectFile",
    placeholderCols: 8
  })
};

/* ==============================
   Save handlers hooking to TableManager
============================== */
function saveExperience() {
  const res = tableManagers["experienceTable"].save();
  if (res) {
    // Hide placeholder if present and show table (already done inside save)
    localStorage.setItem("experienceFormVisible", "true");
    updateProgressVisuals();
  }
}

function saveCertificate() {
  const res = tableManagers["certificateTable"].save();
  if (res) updateProgressVisuals();
}

function saveProject() {
  const res = tableManagers["projectTable"].save();
  if (res) updateProgressVisuals();
}

/* ==============================
   Project editing helpers (kept for compatibility)
============================== */
let currentEditProjectRow = null;

function editProject(btn) {
  const row = btn.closest("tr");
  const cells = row.querySelectorAll("td");

  document.getElementById("projectTitle").value = cells[0].textContent.trim();
  document.getElementById("projectRole").value = cells[1].textContent.trim();
  document.getElementById("projectTech").value = cells[2].textContent.trim();

  const urlLink = cells[3].querySelector("a");
  document.getElementById("projectURL").value = urlLink ? urlLink.href : "";

  const [start, end] = cells[4].textContent.split(" to ");
  document.getElementById("projectStartDate").value = (start || "").trim();
  document.getElementById("projectEndDate").value = (end || "").trim();

  document.getElementById("projectDescription").value = cells[5].textContent.trim();

  currentEditProjectRow = row;
  row.scrollIntoView({ behavior: "smooth" });
}

function getProjectsFromTable() {
  const rows = document.querySelectorAll("#projectTable tbody tr:not(.placeholder-row)");
  return Array.from(rows).map(row => {
    const cells = row.querySelectorAll("td");
    return {
      projectName: cells[0].textContent.trim(),
      role: cells[1].textContent.trim(),
      technologies: cells[2].textContent.trim(),
      url: cells[3].innerHTML.trim(),
      duration: cells[4].textContent.trim(),
      description: cells[5].textContent.trim(),
      file: cells[6] ? cells[6].innerHTML.trim() : ""
    };
  });
}

/* ==============================
   CONTACT saving & Education preview helper
============================== */
function saveContactInfo() {
  const fields = ["name", "lastname", "email", "phone", "zip", "city"];
  fields.forEach(id => {
    const el = document.getElementById(id);
    localStorage.setItem(id, (el && el.value.trim()) || "");
  });
  updateProgressVisuals();
  generateCVPreview();
}

function generateEducationPreview() {
  const rows = document.querySelectorAll("#savedTable tbody tr:not(.placeholder-row)");
  if (!rows.length) return "";
  let html = `<h3>Education</h3><ul style="list-style-type: disc; padding-left: 20px;">`;
  rows.forEach(row => {
    const cells = row.querySelectorAll("td");
    html += `
      <li>
        <strong>${cells[4]?.textContent.trim() || ""}</strong> (${cells[0]?.textContent.trim() || ""}) – 
        Obtained: ${cells[1]?.textContent.trim() || ""}/${cells[2]?.textContent.trim() || ""} 
        (${cells[3]?.textContent.trim() || ""}%)
        ${cells[5] && cells[5].innerHTML.trim() !== "No file uploaded" ? `<br>${cells[5].innerHTML.trim()}` : ""}
      </li>`;
  });
  html += `</ul>`;
  return html;
}

/* ==============================
   EXPERIENCE / CERT / SKILLS / PROJECT getters
============================== */
function getExperienceFromTable() {
  const rows = document.querySelectorAll("#experienceTable tbody tr:not(.placeholder-row)");
  return Array.from(rows).map(row => {
    const cells = row.querySelectorAll("td");
    return {
      jobTitle: (cells[0] && cells[0].textContent.trim()) || "",
      company: (cells[1] && cells[1].textContent.trim()) || "",
      location: (cells[2] && cells[2].textContent.trim()) || "",
      country: (cells[3] && cells[3].textContent.trim()) || "",
      department: (cells[4] && cells[4].textContent.trim()) || "",
      startDate: (cells[5] && cells[5].textContent.trim()) || "",
      endDate: (cells[6] && cells[6].textContent.trim()) || "",
      isCurrent: (cells[7] && cells[7].textContent.trim().toLowerCase() === "yes") || false,
      description: (cells[8] && cells[8].textContent.trim()) || "",
      file: (cells[9] && cells[9].innerHTML.trim()) || ""
    };
  });
}

function getCertificatesFromTable() {
  const rows = document.querySelectorAll("#certificateTable tbody tr:not(.placeholder-row)");
  return Array.from(rows).map(row => {
    const cells = row.querySelectorAll("td");
    return {
      title: (cells[0] && cells[0].textContent.trim()) || "",
      organization: (cells[1] && cells[1].textContent.trim()) || "",
      location: (cells[2] && cells[2].textContent.trim()) || "",
      date: (cells[3] && cells[3].textContent.trim()) || "",
      description: (cells[4] && cells[4].textContent.trim()) || "",
      file: (cells[5] && cells[5].innerHTML.trim()) || ""
    };
  });
}

/* ==============================
   SKILLS UI
============================== */
const allSkills = [ "JavaScript", "HTML", "CSS", "React", "Node.js", "Python", "Django", "SQL", "MongoDB", "Git", "Communication", "Leadership" ];
function renderSkillTags() {
  const container = document.getElementById("selectedSkills");
  if (!container) return;
  container.innerHTML = "";
  selected.forEach(skill => {
    const tag = document.createElement("span");
    tag.className = "skill-tag";
    tag.innerHTML = `${escapeHtml(skill)} <i onclick="removeSkill('${escapeQuotes(skill)}')">&times;</i>`;
    container.appendChild(tag);
  });
  saveSkills();
  updateProgressVisuals();
}
function addSkill(skill) {
  if (!selected.has(skill)) {
    selected.add(skill);
    renderSkillTags();
  }
  const ss = document.getElementById("skillSearch");
  if (ss) ss.value = "";
  const list = document.getElementById("skillList");
  if (list) list.style.display = "none";
}
function removeSkill(skill) {
  selected.delete(skill);
  renderSkillTags();
}
function filterSkills() {
  const input = (document.getElementById("skillSearch")?.value || "").toLowerCase();
  const list = document.getElementById("skillList");
  if (!list) return;
  list.innerHTML = "";
  const filtered = allSkills.filter(skill => skill.toLowerCase().includes(input) && !selected.has(skill));
  if (filtered.length > 0) {
    list.style.display = "block";
    filtered.forEach(skill => {
      const div = document.createElement("div");
      div.textContent = skill;
      div.onclick = () => addSkill(skill);
      list.appendChild(div);
    });
  } else list.style.display = "none";
}
function saveSkills() {
  localStorage.setItem("skills", JSON.stringify(Array.from(selected)));
}
function restoreSkills() {
  const saved = JSON.parse(localStorage.getItem("skills") || "[]");
  selected = new Set(saved);
  renderSkillTags();
}

/* ==============================
   CV PREVIEW & Download
============================== */
function generateCVPreview() {
  // Build preview html
  const name = localStorage.getItem("name") || "";
  const lastname = localStorage.getItem("lastname") || "";
  const email = localStorage.getItem("email") || "";
  const phone = localStorage.getItem("phone") || "";
  const zip = localStorage.getItem("zip") || "";
  const city = localStorage.getItem("city") || "";

  let cvHTML = `
    <h2><span>${escapeHtml(name)} ${escapeHtml(lastname)}</span></h2>
    <p><strong>Email:</strong> ${escapeHtml(email)}</p>
    <p><strong>Phone:</strong> ${escapeHtml(phone)}</p>
    <p><strong>Zip:</strong> ${escapeHtml(zip)}</p>
    <p><strong>City:</strong> ${escapeHtml(city)}</p>
  `;

  // Education
  cvHTML += generateEducationPreview();

  // Experience
  const experience = getExperienceFromTable();
  if (experience.length) {
    cvHTML += `<h3>Experience</h3><ul>`;
    experience.forEach(exp => {
      cvHTML += `
        <li>
          <strong>${escapeHtml(exp.jobTitle)}</strong>
          <span style="color: #666;">
            <em>${escapeHtml(exp.company)}</em><br>
            ${escapeHtml(exp.department)}, (${escapeHtml(exp.startDate)} - ${exp.isCurrent ? "Continue" : escapeHtml(exp.endDate)})<br>
            ${escapeHtml(exp.location)}, ${escapeHtml(exp.country)}
          </span>
          <p class="description">${escapeHtml(exp.description)}</p>
          ${exp.file || ""}
        </li>`;
    });
    cvHTML += `</ul>`;
  }

  // Certificates
  const certs = getCertificatesFromTable();
  if (certs.length) {
    cvHTML += `<h3>Certificates</h3><ul>`;
    certs.forEach(cert => {
      cvHTML += `
        <li>
          <strong>${escapeHtml(cert.title)}</strong> — ${escapeHtml(cert.organization)}, ${escapeHtml(cert.location)} (${escapeHtml(cert.date)})<br>
          <em>${escapeHtml(cert.description)}</em><br>
          ${cert.file || ""}
        </li>`;
    });
    cvHTML += `</ul>`;
  }

  // Skills
  const skills = JSON.parse(localStorage.getItem("skills") || "[]");
  if (skills.length) {
    cvHTML += `<h3>Skills</h3><ul class="skills-list">`;
    skills.forEach(skill => { cvHTML += `<li>${escapeHtml(skill)}</li>`; });
    cvHTML += `</ul>`;
  }

  // Projects
  const projects = getProjectsFromTable();
  if (projects.length) {
    cvHTML += `<h3>Projects</h3><ul>`;
    projects.forEach(proj => {
      cvHTML += `
        <li>
          <strong>${escapeHtml(proj.projectName)}</strong> — <em>${escapeHtml(proj.role)}</em><br>
          <p>${escapeHtml(proj.duration)}</p>
          <p>Technologies: ${escapeHtml(proj.technologies)}</p>
          <p>${escapeHtml(proj.description)}</p>
          <p>URL: ${proj.url}</p>
          <p>File: ${proj.file}</p>
        </li>`;
    });
    cvHTML += `</ul>`;
  }

  // Render into preview container
  const preview = document.getElementById("cv-preview");
  if (preview) {
    preview.innerHTML = cvHTML;
    preview.style.display = "block";
  }
}

function downloadCVAsPDF() {
  const element = document.getElementById("cv-preview");
  if (!element) {
    showMessage("No preview to download.");
    return;
  }
  const opt = {
    margin: 0.5,
    filename: 'my_cv.pdf',
    image: { type: 'jpeg', quality: 0.98 },
    html2canvas: { scale: 2 },
    jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' }
  };
  html2pdf().set(opt).from(element).save();
}

/* ==============================
   Helpers: escaping
============================== */
function escapeHtml(text) {
  if (text === undefined || text === null) return "";
  return text.toString()
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
function escapeQuotes(text) {
  return (text || "").replace(/'/g, "\\'").replace(/"/g, '\\"');
}

/* ==============================
   DOMContentLoaded: initial wiring
============================== */
document.addEventListener("DOMContentLoaded", () => {
  populateYearDropdowns();
  restoreSkills();

  // restore contact fields if present
  ["name","lastname","email","phone","zip","city"].forEach(id => {
    const val = localStorage.getItem(id);
    if (val !== null) {
      const el = document.getElementById(id);
      if (el) el.value = val;
    }
  });

  // Restore which step to show
  restoreStepState();

  // Initialize sidebar visuals and progress
  updateProgressVisuals();

  // attach click handlers for Save & Next buttons that call goToNextStep
  // (Your HTML uses onclick="goToNextStep()" for Save > buttons; they will now validate)
});

/* ==============================
   Expose minimal functions to global scope (for inline onclicks)
============================== */
window.showStep = showStep;
window.goToNextStep = goToNextStep;
window.goToPreviousStep = goToPreviousStep;
window.saveExperience = saveExperience;
window.saveCertificate = saveCertificate;
window.saveProject = saveProject;
window.saveContactInfo = saveContactInfo;
window.showExperienceForm = showExperienceForm;
window.generateCVPreview = generateCVPreview;
window.downloadCVAsPDF = downloadCVAsPDF;
window.addSkill = addSkill;
window.filterSkills = filterSkills;
window.removeSkill = removeSkill;
