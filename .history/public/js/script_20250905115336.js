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
window.showExperienceFormheres original one js for cv builder:  let currentEditProjectRow = null;
    let currentEditRow = null;
    let editingExperienceRow = null;
    let currentStep = 1;
    function goToNextStep() {
      const currentStepDiv = document.getElementById(`step-${currentStep}`);
      if (currentStepDiv) currentStepDiv.style.display = 'none';

      const currentBar = document.getElementById(`progress-${currentStep}`);
      if (currentBar) {
        currentBar.classList.remove("bg-active");
        currentBar.classList.add("bg-complete");
      }

      currentStep++;
      const nextStepDiv = document.getElementById(`step-${currentStep}`);
      if (nextStepDiv) nextStepDiv.style.display = 'block';

      const nextBar = document.getElementById(`progress-${currentStep}`);
      if (nextBar) {
        nextBar.classList.remove("bg-bp", "bg-complete");
        nextBar.classList.add("bg-active");
      }

      localStorage.setItem("cvCurrentStep", currentStep);

      // ✅ Call preview only when reaching step 6
      if (currentStep === 6) {
        generateCVPreview();
      }
    }
    function generateCVPreview() {
      const cvContainer = document.getElementById("cv-content");
      cvContainer.innerHTML = "";

      // Education
      const eduRows = document.querySelectorAll("#savedTable tbody tr:not(.placeholder-row)");
      if (eduRows.length) {
        const eduSection = document.createElement("div");
        eduSection.innerHTML = "<h3>Education</h3><ul></ul>";
        const ul = eduSection.querySelector("ul");
        eduRows.forEach(row => {
          const cells = row.querySelectorAll("td");
          const text = `Year: ${cells[0].textContent}, Obtained: ${cells[1].textContent}, Total: ${cells[2].textContent}, %: ${cells[3].textContent}, Board: ${cells[4].textContent}`;
          const fileCell = cells[5]?.innerHTML || "";
          ul.innerHTML += `<li>${text} - ${fileCell}</li>`;
        });
        cvContainer.appendChild(eduSection);
      }

      // Experience
      const expRows = document.querySelectorAll("#experienceTable tbody tr:not(.placeholder-row)");
      if (expRows.length) {
        const expSection = document.createElement("div");
        expSection.innerHTML = "<h3>Experience</h3><ul></ul>";
        const ul = expSection.querySelector("ul");
        expRows.forEach(row => {
          const cells = row.querySelectorAll("td");
          const text = `Job: ${cells[0].textContent}, Company: ${cells[1].textContent}, Dept: ${cells[4].textContent}, Duration: ${cells[5].textContent} - ${cells[6].textContent}, Current: ${cells[7].textContent}`;
          const fileCell = cells[9]?.innerHTML || "";
          ul.innerHTML += `<li>${text} - ${fileCell}</li>`;
        });
        cvContainer.appendChild(expSection);
      }

      // Certificates
      const certRows = document.querySelectorAll("#certificateTable tbody tr:not(.placeholder-row)");
      if (certRows.length) {
        const certSection = document.createElement("div");
        certSection.innerHTML = "<h3>Certificates</h3><ul></ul>";
        const ul = certSection.querySelector("ul");
        certRows.forEach(row => {
          const cells = row.querySelectorAll("td");
          const text = `Title: ${cells[0].textContent}, Org: ${cells[1].textContent}, Date: ${cells[2].textContent}`;
          const fileCell = cells[3]?.innerHTML || "";
          ul.innerHTML += `<li>${text} - ${fileCell}</li>`;
        });
        cvContainer.appendChild(certSection);
      }

      // Skills
      const skillTags = document.querySelectorAll("#selectedSkills .skill-tag");
      if (skillTags.length) {
        const skillSection = document.createElement("div");
        skillSection.innerHTML = "<h3>Skills</h3><p></p>";
        const p = skillSection.querySelector("p");
        p.innerHTML = Array.from(skillTags).map(tag => tag.textContent.trim().replace("×", "")).join(", ");
        cvContainer.appendChild(skillSection);
      }

      // ✅ Show CV Preview
      document.getElementById("cv-preview").style.display = "block";
    }

    function goToPreviousStep() {
      const currentStepDiv = document.getElementById(`step-${currentStep}`);
      if (currentStepDiv) currentStepDiv.style.display = 'none';
      const currentBar = document.getElementById(`progress-${currentStep}`);
      if (currentBar) {
        currentBar.classList.remove("bg-active", "bg-complete");
        currentBar.classList.add("bg-bp");
      }
      currentStep--;
      const prevStepDiv = document.getElementById(`step-${currentStep}`);
      if (prevStepDiv) prevStepDiv.style.display = 'block';
      const prevBar = document.getElementById(`progress-${currentStep}`);
      if (prevBar) {
        prevBar.classList.remove("bg-bp", "bg-complete");
        prevBar.classList.add("bg-active");
      }
      localStorage.setItem("cvCurrentStep", currentStep);
      if (currentStep === 6) {
        generateCVPreview();
      }
    }

    function showExperienceForm() {
      const placeholder = document.getElementById("experience-placeholder");
      const formFields = document.getElementById("experience-form-fields");
      if (placeholder && formFields) {
        placeholder.style.display = "none";
        formFields.style.display = "block";
        localStorage.setItem("experienceFormVisible", "true");
      }
    }
    document.addEventListener("DOMContentLoaded", function () {
      // Restore current step from localStorage
      const savedStep = parseInt(localStorage.getItem("cvCurrentStep")) || 1;
      currentStep = savedStep;
      // Setup step visibility and progress bar
      for (let i = 1; i <= 7; i++) {
        const stepDiv = document.getElementById(`step-${i}`);
        if (stepDiv) stepDiv.style.display = (i === currentStep ? 'block' : 'none');
        const progressBar = document.getElementById(`progress-${i}`);
        if (progressBar) {
          progressBar.classList.remove("bg-bp", "bg-active", "bg-complete");
          if (i < currentStep) progressBar.classList.add("bg-complete");
          else if (i === currentStep) progressBar.classList.add("bg-active");
          else progressBar.classList.add("bg-bp");
        }
      }
      // Restore experience form visibility (only if on step 3)
      if (currentStep === 3) {
        const isExperienceVisible = localStorage.getItem("experienceFormVisible") === "true";
        const placeholder = document.getElementById("experience-placeholder");
        const formFields = document.getElementById("experience-form-fields");
        if (placeholder) placeholder.style.display = isExperienceVisible ? "none" : "block";
        if (formFields) formFields.style.display = isExperienceVisible ? "block" : "none";
      }
      // Populate year dropdowns
      const currentYear = new Date().getFullYear();
      // Populate start-year and end-year by ID (Experience form)
      ['start-year', 'end-year'].forEach(id => {
        const select = document.getElementById(id);
        if (select) {
          for (let year = 2000; year <= currentYear; year++) {
            const option = document.createElement("option");
            option.value = year;
            option.textContent = year;
            select.appendChild(option);
          }
        }
      });
      // Populate all year dropdowns with class (Education form)
      document.querySelectorAll(".year-select").forEach(select => {
        for (let year = 2000; year <= currentYear; year++) {
          const option = document.createElement("option");
          option.value = year;
          option.textContent = year;
          select.appendChild(option);
        }
      });
      const endYearSelect = document.getElementById("end-year");
      if (endYearSelect) {
        for (let year = 2000; year <= currentYear; year++) {
          const option = document.createElement("option");
          option.value = year;
          option.textContent = year;
          endYearSelect.appendChild(option);
        }
      }
    });

    // for educations
    // Handle Save button
    function saveEducation() {
      const container = document.querySelector("#educationEntries");
      const formGroups = container.querySelectorAll(".form-container");
      const tableBody = document.querySelector("#savedTable tbody");
      let rowAdded = false;
      // Remove placeholder row if it exists
      const placeholder = tableBody.querySelector(".placeholder-row");
      if (placeholder) placeholder.remove();
      formGroups.forEach(group => {
        const year = group.querySelector(".year-select")?.value || "";
        const obtained = group.querySelector('input[name="obtained[]"]')?.value || "";
        const total = group.querySelector('input[name="total[]"]')?.value || "";
        const percent = group.querySelector('input[name="percent[]"]')?.value || "";
        const board = group.querySelector('select[name="board[]"]')?.value || "";
        const fileInput = group.querySelector('input[name="educationFile[]"]');
        const file = fileInput?.files[0];
        const fileLinkHTML = file
          ? `<a href="${URL.createObjectURL(file)}" target="_blank">${file.name}</a>`
          : "No file uploaded";

        if (!year || !obtained || !total || !percent || !board) return;

        rowAdded = true;

        // ✅ If editing an existing row, update it
        if (currentEditRow) {
          const cells = currentEditRow.querySelectorAll("td");
          cells[0].textContent = year;
          cells[1].textContent = obtained;
          cells[2].textContent = total;
          cells[3].textContent = percent;
          cells[4].textContent = board;
          cells[5].innerHTML = fileLinkHTML;
          currentEditRow.style.backgroundColor = ""; // remove highlight
          currentEditRow = null; // reset after updating
        } else {
          // ✅ Else, create a new row
          const row = document.createElement("tr");
          row.innerHTML = `
      <td>${year}</td>
      <td>${obtained}</td>
      <td>${total}</td>
      <td>${percent}</td>
      <td>${board}</td>
      <td>${fileLinkHTML}</td>
      <td class="actions">
        <button type="button" class="edit-btn" onclick="editRow(this)">✏️</button>

<button type="button" class="remove-entry" onclick="removeRow(this)">🗑️</button>
      </td>
    `;
          tableBody.appendChild(row);
        }
      });



      // If no valid row was added, show placeholder again
      if (!rowAdded) {
        const placeholderRow = document.createElement("tr");
        placeholderRow.classList.add("placeholder-row");
        placeholderRow.innerHTML = `
      <td colspan="7" style="text-align: center; color: #888; font-style: italic;">
        No certificate records added yet.
      </td>
    `;
        tableBody.appendChild(placeholderRow);
      }

      // ✅ Clear form inputs
      formGroups.forEach(group => {
        group.querySelectorAll('input, select').forEach(field => {
          if (field.tagName === 'SELECT') {
            field.selectedIndex = 0;
          } else {
            field.value = '';
          }
        });
      });
    }

    function removeRow(button) {
  const row = button.closest("tr");
  const tableBody = document.querySelector("#savedTable tbody");
  const rowIndex = Array.from(tableBody.querySelectorAll("tr")).indexOf(row);

  // Remove from DOM
  row.remove();

  // Update localStorage
  let savedData = JSON.parse(localStorage.getItem("certificateData")) || [];
  savedData.splice(rowIndex, 1); // remove the corresponding entry
  localStorage.setItem("certificateData", JSON.stringify(savedData));

  // If no rows left, add the placeholder row
  const remainingRows = tableBody.querySelectorAll("tr");
  if (remainingRows.length === 0) {
    const placeholderRow = document.createElement("tr");
    placeholderRow.classList.add("placeholder-row");
    placeholderRow.innerHTML = `
      <td colspan="7" style="text-align: center; color: #888; font-style: italic;">
        No certificate records added yet.
      </td>
    `;
    tableBody.appendChild(placeholderRow);
  }
}


    function editRow(btn) {
      const row = btn.closest("tr");
      currentEditRow = row; // ✅ Set once

      const cells = row.querySelectorAll("td");
      const year = cells[0].textContent;
      const obtained = cells[1].textContent;
      const total = cells[2].textContent;
      const percent = cells[3].textContent;
      const board = cells[4].textContent;

      const firstForm = document.querySelector("#educationEntries .form-container");
      if (firstForm) {
        firstForm.querySelector(".year-select").value = year;
        firstForm.querySelector('input[name="obtained[]"]').value = obtained;
        firstForm.querySelector('input[name="total[]"]').value = total;
        firstForm.querySelector('input[name="percent[]"]').value = percent;
        firstForm.querySelector('select[name="board[]"]').value = board;

        firstForm.scrollIntoView({ behavior: "smooth" });
        firstForm.style.border = "2px dashed orange";
        setTimeout(() => (firstForm.style.border = ""), 1500);
      }
      // Remove the old row so user can re-save it
      // row.remove();
      // Check if the table has no more rows, and show placeholder
      const tableBody = document.querySelector("#savedTable tbody");
      const remainingRows = tableBody.querySelectorAll("tr");
      if (remainingRows.length === 0) {
        const placeholderRow = document.createElement("tr");
        placeholderRow.classList.add("placeholder-row");
        placeholderRow.innerHTML = `
      <td colspan="7" style="text-align: center; color: #888; font-style: italic;">
        No certificate records added yet.
      </td>
    `;
        tableBody.appendChild(placeholderRow);
      }
    }

    function addEducation() {
      const container = document.getElementById("educationEntries");
      // If there is already at least one form, add a divider
      if (container.querySelectorAll(".form-container").length > 0) {
        const divider = document.createElement("div");
        divider.className = "divider";
        divider.innerHTML = `
      <span>New Form</span>
      <button class="remove-form-btn" onclick="removeForm(this)">X</button>
    `;
        container.appendChild(divider);
      }
      // Create a new form container identical to the main form
      const newForm = document.createElement("div");
      newForm.className = "form-container";
      newForm.innerHTML = `
    <div class="form-group">
      <label for="year">Year</label>
      <select name="year[]" class="year-select" style="width: 100%">
        <option value="">-Select Year-</option>
        <!-- Filled dynamically -->
      </select>
    </div>
    <div class="form-group">
      <label for="obtained">Obtained</label>
      <input type="number" name="obtained[]" placeholder="e.g. 420" min="0" step="1">
    </div>
    <div class="form-group">
      <label for="total">Total</label>
      <input type="number" name="total[]" placeholder="e.g. 500" min="0" step="1">
    </div>
    <div class="form-group">
      <label for="percent">%</label>
      <input type="number" name="percent[]" placeholder="e.g. 84%" min="0" max="100">
    </div>
    <div class="form-group">
      <label for="board">Board</label>
      <select name="board[]" style="width: 101.5%">
        <option value="" disabled selected>Select Board</option>
        <option value="CBSE">CBSE</option>
        <option value="BISE Lahore">BISE Lahore</option>
        <option value="BISE Karachi">BISE Karachi</option>
        <option value="FBISE">FBISE</option>
        <option value="Cambridge">Cambridge</option>
        <option value="Other">Other</option>
      </select>
    </div>
  `;
      container.appendChild(newForm);
      // ✅ Populate year dropdown dynamically
      const yearSelect = newForm.querySelector(".year-select");
      const currentYear = new Date().getFullYear();
      for (let year = 2000; year <= currentYear; year++) {
        const option = document.createElement("option");
        option.value = year;
        option.textContent = year;
        yearSelect.appendChild(option);
      }
    }

    // Optional: Remove dynamically added form + divider
    function removeForm(btn) {
      const divider = btn.closest(".divider");
      const nextForm = divider?.nextElementSibling;

      if (divider && nextForm && nextForm.classList.contains("form-container")) {
        divider.remove();
        nextForm.remove();
      }
    }


    // skills----------------------------------------------------------------------------
    const allSkills = [
      "JavaScript", "HTML", "CSS", "React", "Node.js", "Python", "Django", "PHP", "Laravel", "SQL",
      "MongoDB", "Express.js", "Git", "GitHub", "Teamwork", "Communication", "Problem-Solving",
      "Leadership", "TypeScript", "Bootstrap",
      // Technical/Engineering
      "Electrical Wiring", "Circuit Analysis", "Transformer Maintenance", "Power Distribution",
      "Substation Operations", "Load Calculations", "SCADA Systems", "PLC Programming",
      "Electrical Panel Design", "AutoCAD Electrical", "MATLAB/Simulink", "Electrical Safety Procedures",

      // Tools & Equipment
      "Multimeter Usage", "Oscilloscope Handling", "Cable Testing", "Relay Testing",
      "Protective Devices Installation", "HT/LT Panel Maintenance", "Energy Meter Installation",

      // Standards & Codes
      "NEC (National Electrical Code)", "IEC Standards", "IEEE Standards", "Load Flow Analysis",

      // Software Skills
      "ETAP", "PowerWorld", "AutoCAD", "Revit MEP", "Microsoft Excel", "SAP (Maintenance Module)",

      // Soft Skills & Others
      "Team Coordination", "Technical Reporting", "Field Work Experience", "Troubleshooting",
      "Customer Service", "Time Management", "On-Site Supervision", "Preventive Maintenance"
    ];
    document.addEventListener("DOMContentLoaded", () => {
  const savedSkills = JSON.parse(sessionStorage.getItem("skills")) || [];
  savedSkills.forEach(skill => selected.add(skill));
  renderSkillTags();
});


    const selected = new Set();
    function renderSkillTags() {
      const container = document.getElementById('selectedSkills');
      container.innerHTML = '';
      selected.forEach(skill => {
        const tag = document.createElement('span');
        tag.className = 'skill-tag';
        tag.innerHTML = `${skill} <i onclick="removeSkill('${skill}')">&times;</i>`;
        container.appendChild(tag);
      });
    }

    function removeSkill(skill) {
  selected.delete(skill);
  renderSkillTags();
  saveSkills(); // Save updated selection
}

    function addSkill(skill) {
  if (!selected.has(skill)) {
    selected.add(skill);
    renderSkillTags();
    saveSkills(); // Save to sessionStorage
  }
  document.getElementById('skillSearch').value = '';
  document.getElementById('skillList').style.display = 'none';
}

    function filterSkills() {
      const input = document.getElementById('skillSearch').value.toLowerCase();
      const list = document.getElementById('skillList');
      list.innerHTML = '';
      const filtered = allSkills.filter(skill => skill.toLowerCase().includes(input) && !selected.has(skill));
      if (filtered.length > 0) {
        list.style.display = 'block';
        filtered.forEach(skill => {
          const div = document.createElement('div');
          div.textContent = skill;
          div.onclick = () => addSkill(skill);
          list.appendChild(div);
        });
      } else {
        list.style.display = 'none';
      }
    }
    function showDropdown() {
      const input = document.getElementById('skillSearch');
      if (input.value.trim() !== '') filterSkills();
    }
    function focusSearch() {
      document.getElementById('skillSearch').focus();
    }










  function saveExperience() { 
  const title = document.getElementById("jobtitle").value.trim();
  const company = document.getElementById("Company").value.trim();
  const country = document.getElementById("country").value.trim();
  const description = document.getElementById("message").value.trim();
  const location = document.getElementById("location").value.trim();
  const department = document.getElementById("Department").value.trim();
  const isCurrent = document.getElementById("checkbox").checked;
  const fileInput = document.getElementById("experienceFile");
  const file = fileInput?.files[0];
  const fileLinkHTML = file
    ? `<a href="${URL.createObjectURL(file)}" target="_blank">${file.name}</a>`
    : "No file uploaded";

  const dateInputs = document.querySelectorAll("input[type='date']");
  const startDate = dateInputs[0]?.value || "";
  const endDate = dateInputs[1]?.value || "";

  if (!title || !company || !startDate) {
    alert("Please fill required fields: Job Title, Company, Start Date");
    return;
  }

  const table = document.querySelector("#experienceTable tbody");

  const rowContent = `
    <td>${title}</td>
    <td>${company}</td>
    <td>${location}</td>
    <td>${country}</td>
    <td>${department}</td>
    <td>${startDate}</td>
    <td>${endDate || "-"}</td>
    <td>${isCurrent ? "Yes" : "No"}</td>
    <td>${description}</td>
    <td>${fileLinkHTML}</td>
    <td>
      <button type="button" class="edit-btn" onclick="editExperience(this)">✏️</button>
      <button type="button" class="remove-entry" onclick="removeExperience(this)">🗑️</button>
    </td>
  `;

  if (editingExperienceRow) {
    editingExperienceRow.innerHTML = rowContent;
    editingExperienceRow = null;
  } else {
    const placeholder = table.querySelector(".placeholder-row");
    if (placeholder) placeholder.remove();

    const row = document.createElement("tr");
    row.innerHTML = rowContent;
    table.appendChild(row);
  }

  document.querySelectorAll("#experience-form-fields input, #experience-form-fields textarea").forEach(el => {
    if (el.type === "checkbox") el.checked = false;
    else el.value = "";
  });
  document.getElementById("fileNameLabel").textContent = "";
}

   function editExperience(btn) {
  const row = btn.closest("tr");
  const cells = row.querySelectorAll("td");

  editingExperienceRow = row;

  document.getElementById("jobtitle").value = cells[0].textContent;
  document.getElementById("Company").value = cells[1].textContent;
  document.getElementById("location").value = cells[2].textContent;
  document.getElementById("country").value = cells[3].textContent;
  document.getElementById("Department").value = cells[4].textContent;

  // Set start and end date input values (type="date" expects YYYY-MM-DD format)
  const startDateInput = document.querySelectorAll("input[type='date']")[0];
  const endDateInput = document.querySelectorAll("input[type='date']")[1];

  startDateInput.value = cells[5].textContent || "";
  endDateInput.value = cells[6].textContent !== "-" ? cells[6].textContent : "";

  document.getElementById("checkbox").checked = cells[7].textContent === "Yes";
  document.getElementById("message").value = cells[8].textContent;

  document.getElementById("experience-form-fields").scrollIntoView({ behavior: "smooth" });
}

    function removeExperience(btn) {
  const row = btn.closest("tr");
  const tbody = document.querySelector("#experienceTable tbody");
  row.remove();

  const remainingRows = tbody.querySelectorAll("tr:not(.placeholder-row)");
  if (remainingRows.length === 0) {
    const placeholderRow = document.createElement("tr");
    placeholderRow.classList.add("placeholder-row");
    placeholderRow.innerHTML = `
      <td colspan="11" style="text-align: center; color: #888; font-style: italic;">
        No experience records added yet.
      </td>
    `;
    tbody.appendChild(placeholderRow);
  }
}

    // certificate table code

    function saveCertificate() {
      const title = document.getElementById("title").value.trim();
      const org = document.getElementById("Organization Name").value.trim();
      const location = document.getElementById("Location").value.trim();
      const date = document.getElementById("certificateDate").value;
      const description = document.getElementById("certificateDescription").value.trim();
      const fileInput = document.getElementById("certificateFile");
      const file = fileInput.files[0];

      if (!title || !org || !date) {
        alert("Title, Organization, and Date are required.");
        return;
      }

      const table = document.querySelector("#certificateTable tbody");
      const placeholder = table.querySelector(".placeholder-row");
      if (placeholder) placeholder.remove();

      const fileCell = file
        ? `<a href="${URL.createObjectURL(file)}" target="_blank">${file.name}</a>`
        : `<span style="color:#888;font-style:italic;">No file</span>`;

      const row = document.createElement("tr");
      row.innerHTML = `
    <td>${title}</td>
    <td>${org}</td>
    <td>${location}</td>
    <td>${date}</td>
    <td>${description}</td>
    <td>${fileCell}</td>
    <td>
      <button type="button" class="edit-btn" onclick="editCertificate(this)">✏️</button>
<button type="button" class="remove-entry" onclick="removeCertificate(this)">🗑️</button>

    </td>
  `;

      if (currentEditRow) {
        currentEditRow.replaceWith(row);
        currentEditRow = null;
      } else {
        table.appendChild(row);
      }

      // Clear form
      document.querySelectorAll("#step-4 input, #step-4 textarea").forEach(el => {
        if (el.type === "file") el.value = "";
        else el.value = "";
      });
    }

    function removeCertificate(btn) {
      const row = btn.closest("tr");
      row.remove();

      const table = document.querySelector("#certificateTable tbody");
      if (!table.querySelector("tr")) {
        const placeholderRow = document.createElement("tr");
        placeholderRow.classList.add("placeholder-row");
        placeholderRow.innerHTML = `
      <td colspan="7" style="text-align: center; color: #888; font-style: italic;">
        No certificate records added yet.
      </td>
    `;
        table.appendChild(placeholderRow);
      }
    }

    function editCertificate(btn) {
      const row = btn.closest("tr");
      const cells = row.querySelectorAll("td");

      document.getElementById("title").value = cells[0].textContent;
      document.getElementById("Organization Name").value = cells[1].textContent;
      document.getElementById("Location").value = cells[2].textContent;
      document.getElementById("certificateDate").value = cells[3].textContent;
      document.getElementById("certificateDescription").value = cells[4].textContent;

      // Note: File cannot be reloaded due to browser security, so we skip editing it

      currentEditRow = row;
      row.scrollIntoView({ behavior: "smooth" });
    }


    function saveProject() {
    const title = document.getElementById("projectTitle").value.trim();
    const role = document.getElementById("projectRole").value.trim();
    const tech = document.getElementById("projectTech").value.trim();
    const url = document.getElementById("projectURL").value.trim();
    const startDate = document.getElementById("projectStartDate").value;
    const endDate = document.getElementById("projectEndDate").value;
    const description = document.getElementById("projectDescription").value.trim();
    const fileInput = document.getElementById("projectFile");
    const file = fileInput.files[0];

    if (!title || !role || !startDate || !endDate) {
      alert("Project Title, Role, and Duration are required.");
      return;
    }

    const table = document.querySelector("#projectTable tbody");
    const placeholder = table.querySelector(".placeholder-row");
    if (placeholder) placeholder.remove();

    const fileCell = file
      ? `<a href="${URL.createObjectURL(file)}" target="_blank">${file.name}</a>`
      : `<span style="color:#888;font-style:italic;">No file</span>`;

    const duration = `${startDate} to ${endDate}`;

    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${title}</td>
      <td>${role}</td>
      <td>${tech}</td>
      <td><a href="${url}" target="_blank">${url}</a></td>
      <td>${duration}</td>
      <td>${description}</td>
      <td>${fileCell}</td>
      <td>
        <button type="button" class="edit-btn" onclick="editProject(this)">✏️</button>
        <button type="button" class="remove-entry" onclick="removeProject(this)">🗑️</button>
      </td>
    `;

    if (currentEditProjectRow) {
      currentEditProjectRow.replaceWith(row);
      currentEditProjectRow = null;
    } else {
      table.appendChild(row);
    }

    // Clear form inputs
    document.querySelectorAll("#step-5 input, #step-5 textarea").forEach(el => {
      if (el.type === "file") el.value = "";
      else el.value = "";
    });
  }

  function removeProject(btn) {
    const row = btn.closest("tr");
    row.remove();

    const table = document.querySelector("#projectTable tbody");
    if (!table.querySelector("tr")) {
      const placeholderRow = document.createElement("tr");
      placeholderRow.classList.add("placeholder-row");
      placeholderRow.innerHTML = `
        <td colspan="8" style="text-align: center; color: #888; font-style: italic;">
          No project records added yet.
        </td>
      `;
      table.appendChild(placeholderRow);
    }
  }











  function editProject(btn) {
    const row = btn.closest("tr");
    const cells = row.querySelectorAll("td");

    document.getElementById("projectTitle").value = cells[0].textContent;
    document.getElementById("projectRole").value = cells[1].textContent;
    document.getElementById("projectTech").value = cells[2].textContent;
    
    // URL might be inside <a>, so extract href
    const urlLink = cells[3].querySelector("a");
    document.getElementById("projectURL").value = urlLink ? urlLink.href : '';

    const durationParts = cells[4].textContent.split(" to ");
    document.getElementById("projectStartDate").value = durationParts[0] || '';
    document.getElementById("projectEndDate").value = durationParts[1] || '';

    document.getElementById("projectDescription").value = cells[5].textContent;

    // File edit not possible for security reasons

    currentEditProjectRow = row;
    row.scrollIntoView({ behavior: "smooth" });
  }




function saveContactInfo() {
    const name = document.getElementById("name").value.trim();
    const lastname = document.getElementById("lastname").value.trim();
    const email = document.getElementById("email").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const zip = document.getElementById("zip").value.trim();
    const city = document.getElementById("city").value.trim();

    localStorage.setItem("name", name);
    localStorage.setItem("lastname", lastname);
    localStorage.setItem("email", email);
    localStorage.setItem("phone", phone);
    localStorage.setItem("zip", zip);
    localStorage.setItem("city", city);

    // Immediately generate preview after saving contact info
    generateCVPreview();  // This will refresh the preview with the latest data
}



function getProjectsFromTable() {
  const tableBody = document.querySelector("#projectTable tbody");
  const rows = tableBody.querySelectorAll("tr");
  const projects = [];

  rows.forEach(row => {
    if (row.classList.contains("placeholder-row")) return; // skip placeholder

    const cells = row.querySelectorAll("td");
    if (cells.length < 7) return; // safety check

    projects.push({
      projectName: cells[0].textContent.trim(),
      role: cells[1].textContent.trim(),
      technologies: cells[2].textContent.trim(),
      url: cells[3].innerHTML.trim(), // Keep link HTML intact
      duration: cells[4].textContent.trim(),
      description: cells[5].textContent.trim(),
      file: cells[6].innerHTML.trim() // Keep link or "No file" text
    });
  });

  return projects;
}







// -------------------------------------------------------------------------------------------------
function generateCVPreview() {
    // Retrieve the contact information
    const name = localStorage.getItem("name") || "";
    const lastname = localStorage.getItem("lastname") || "";
    const email = localStorage.getItem("email") || "";
    const phone = localStorage.getItem("phone") || "";
    const zip = localStorage.getItem("zip") || "";
    const city = localStorage.getItem("city") || "";

    // Start CV HTML with Contact Info
    let cvHTML = `
        <h2><span>${name} ${lastname}</span></h2>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Phone:</strong> ${phone}</p>
        <p><strong>Zip:</strong> ${zip}</p>
        <p><strong>City:</strong> ${city}</p>
    `;

    // Retrieve Education Information
    const educationSectionHTML = generateEducationPreview();
    cvHTML += educationSectionHTML;

    // Retrieve Experience Information
    const experienceData = getExperienceFromTable();
    if (experienceData.length > 0) {
        cvHTML += `<h3>Experience</h3><ul>`;
        experienceData.forEach(exp => {
            cvHTML += `
                <li> 
                    <strong>${exp.jobTitle}</strong>
                    <span style="color: #666;"><em>${exp.company}</em><br>
                    ${exp.department}, (${exp.startDate} - ${exp.isCurrent ? "Continue" : exp.endDate})<br>
                    ${exp.location}, ${exp.country}</span>
                    <p class="description">Description: ${exp.description}</p>
                    ${exp.file ? exp.file : ""}
                </li>
            `;
        });
        cvHTML += `</ul>`;
    }

    // Retrieve Certificates Information
    const certificateData = getCertificatesFromTable();
    if (certificateData.length > 0) {
        cvHTML += `<h3>Certificates</h3><ul>`;
        certificateData.forEach(cert => {
            cvHTML += `
                <li>
                    <strong>${cert.title}</strong> — ${cert.organization}, ${cert.location} (${cert.date})<br>
                    <em>${cert.description}</em><br>
                    ${cert.file}
                </li>
            `;
        });
        cvHTML += `</ul>`;
    }

    // Retrieve and display Skills
    const skillsData = JSON.parse(sessionStorage.getItem("skills")) || [];
    if (skillsData.length > 0) {
        cvHTML += `<h3>Skills</h3><ul class="skills-list">`;
        skillsData.forEach(skill => {
            cvHTML += `<li>${skill}</li>`;
        });
        cvHTML += `</ul>`;
    }

    // Add Projects section
    const projectData = getProjectsFromTable();
    if (projectData.length > 0) {
        cvHTML += `<h3>Projects</h3><ul>`;
        projectData.forEach(proj => {
            cvHTML += `
                <li>
                    <strong>${proj.projectName}</strong> — <em>${proj.role}</em><br>
                    <p>${proj.duration}</p>
                    <p>Technologies: ${proj.technologies}</p>
                    <p>${proj.description}</p>
                    <p>URL: ${proj.url}</p>
                    <p>File: ${proj.file}</p>
                </li>
            `;
        });
        cvHTML += `</ul>`;
    }

    // Show the updated CV Preview
    document.getElementById("cv-preview").innerHTML = cvHTML;
    document.getElementById("cv-preview").style.display = "block";
}

 
 function saveSkills() {
  const selectedSkillsArray = Array.from(selected);
  sessionStorage.setItem("skills", JSON.stringify(selectedSkillsArray));
}




// project 

// ---------education
function generateEducationPreview() {
  const tableBody = document.querySelector("#savedTable tbody");
  const rows = Array.from(tableBody.querySelectorAll("tr:not(.placeholder-row)"));

  if (rows.length === 0) {
    return ""; // No education records
  }

  let educationHTML = `<h3>Education</h3><ul style="list-style-type: disc; padding-left: 20px;">`;

  rows.forEach(row => {
    const cells = row.querySelectorAll("td");
    const year = cells[0].textContent.trim();
    const obtained = cells[1].textContent.trim();
    const total = cells[2].textContent.trim();
    const percent = cells[3].textContent.trim();
    const board = cells[4].textContent.trim();
    const fileHTML = cells[5].innerHTML.trim();

    educationHTML += `
      <li>
        <strong>${board}</strong> (${year}) – Obtained: ${obtained}/${total} (${percent}%)
        ${fileHTML !== "No file uploaded" ? `<br>${fileHTML}` : ""}
      </li>
    `;
  });

  educationHTML += `</ul>`;

  return educationHTML;
}


// -----------experience
function getExperienceFromTable() {
  const tableBody = document.querySelector("#experienceTable tbody");
  const rows = tableBody.querySelectorAll("tr");
  const experiences = [];

  rows.forEach(row => {
    // Skip placeholder row
    if (row.classList.contains("placeholder-row")) return;

    const cells = row.querySelectorAll("td");
    if (cells.length < 10) return; // skip malformed rows

    const experienceEntry = {
      jobTitle: cells[0].textContent.trim(),
      company: cells[1].textContent.trim(),
      location: cells[2].textContent.trim(),
      country: cells[3].textContent.trim(),
      department: cells[4].textContent.trim(),
      startDate: cells[5].textContent.trim(),
      endDate: cells[6].textContent.trim(),
      isCurrent: cells[7].textContent.trim().toLowerCase() === "yes",
      description: cells[8].textContent.trim(),
      file: cells[9].innerHTML.trim() // keep the HTML link as-is
    };

    experiences.push(experienceEntry);
  });

  return experiences;
}
// --------certificate
function getCertificatesFromTable() {
  const tableBody = document.querySelector("#certificateTable tbody");
  const rows = tableBody.querySelectorAll("tr");
  const certificates = [];

  rows.forEach(row => {
    // Skip placeholder row
    if (row.classList.contains("placeholder-row")) return;

    const cells = row.querySelectorAll("td");
    if (cells.length < 6) return; // Safety check

    certificates.push({
      title: cells[0].textContent.trim(),
      organization: cells[1].textContent.trim(),
      location: cells[2].textContent.trim(),
      date: cells[3].textContent.trim(),
      description: cells[4].textContent.trim(),
      file: cells[5].innerHTML.trim() // innerHTML to keep link intact
    });
  });

  return certificates;
}

// -----download button
function downloadCVAsPDF() {
  const element = document.getElementById("cv-preview");
  const opt = {
    margin:       0.5,
    filename:     'my_cv.pdf',
    image:        { type: 'jpeg', quality: 0.98 },
    html2canvas:  { scale: 2 },
    jsPDF:        { unit: 'in', format: 'letter', orientation: 'portrait' }
  };

  html2pdf().set(opt).from(element).save();
}







//sidebar js----------------------
function showStep(stepNumber) {
  // Hide all steps
  const steps = document.querySelectorAll('.step-content');
  steps.forEach(step => step.style.display = 'none');

  // Show the selected step
  const target = document.querySelector(`#step-${stepNumber}`);
  if (target) {
    target.style.display = 'block';
    currentStep = stepNumber; // Use existing variable
  }

  // Update progress bar
  updateProgressBar(stepNumber);

  // Highlight sidebar link
  highlightSidebar(stepNumber);

  // Optional: scroll to top
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function updateProgressBar(step) {
  const totalSteps = 6;
  for (let i = 1; i <= totalSteps; i++) {
    const bar = document.getElementById(`progress-${i}`);
    if (bar) {
      bar.style.backgroundColor = i <= step ? "#094da0" : "#ccc";
    }
  }
}

function highlightSidebar(activeStep) {
  const links = document.querySelectorAll("#cv-sidebar a");
  links.forEach(link => {
    link.classList.remove("active");
    const stepId = link.getAttribute("href").replace("#step-", "");
    if (parseInt(stepId) === parseInt(activeStep)) {
      link.classList.add("active");
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  highlightSidebar(currentStep); // Uses existing currentStep
});
 = showExperienceForm;
window.generateCVPreview = generateCVPreview;
window.downloadCVAsPDF = downloadCVAsPDF;
window.addSkill = addSkill;
window.filterSkills = filterSkills;
window.removeSkill = removeSkill;
