// ======= GLOBAL STATE =======
let currentEditRow = null;
let currentStep = 1;
let selected = new Set();
const totalSteps = 6;
const COMPLETED_STORAGE_KEY = "cvCompletedSteps";

// ======= COMPLETION TRACKING HELPERS =======
function getCompletedSteps() {
  return JSON.parse(localStorage.getItem(COMPLETED_STORAGE_KEY)) || [];
}
function isStepComplete(step) {
  return getCompletedSteps().includes(step);
}
function markStepComplete(step) {
  const steps = new Set(getCompletedSteps());
  steps.add(step);
  localStorage.setItem(COMPLETED_STORAGE_KEY, JSON.stringify(Array.from(steps)));
  refreshProgressUI();
}
function unmarkStepComplete(step) {
  const arr = getCompletedSteps().filter(s => s !== step);
  localStorage.setItem(COMPLETED_STORAGE_KEY, JSON.stringify(arr));
  refreshProgressUI();
}

// Refresh progress UI based on completed steps and currentStep
function refreshProgressUI() {
  const completed = getCompletedSteps();
  for (let i = 1; i <= totalSteps; i++) {
    // use setProgress to manage classes
    if (completed.includes(i)) setProgress(i, "complete");
    else if (i === currentStep) setProgress(i, "active");
    else setProgress(i, "bp");
  }
  highlightSidebar(currentStep);
}

// ======= VALIDATION RULES =======
function validateStep(stepNumber) {
  switch (stepNumber) {
    case 1: { // Contact Info
      const name = document.getElementById("name").value.trim();
      const email = document.getElementById("email").value.trim();
      const phone = document.getElementById("phone").value.trim();
      if (!name || !email || !phone) {
        alert("Please fill Name, Email and Phone before continuing.");
        return false;
      }
      return true;
    }
    case 2: { // Education
      const table = document.querySelector("#savedTable tbody");
      if (!table || table.querySelectorAll("tr:not(.placeholder-row)").length === 0) {
        alert("Please add at least one education record before continuing.");
        return false;
      }
      return true;
    }
    case 3: { // Experience
      const table = document.querySelector("#experienceTable tbody");
      if (!table || table.querySelectorAll("tr:not(.placeholder-row)").length === 0) {
        alert("Please add at least one experience record before continuing.");
        return false;
      }
      return true;
    }
    case 4: { // Certificates (optional)
      // Optional: you can require at least one certificate here if desired
      return true;
    }
    case 5: { // Projects
      const table = document.querySelector("#projectTable tbody");
      if (!table || table.querySelectorAll("tr:not(.placeholder-row)").length === 0) {
        alert("Please add at least one project before continuing.");
        return false;
      }
      return true;
    }
    default:
      return true;
  }
}

// ======= NAVIGATION & PROGRESS =======
function showStep(stepNumber, fromSidebar = false) {
  // If asking to move forward, ensure current is valid
  if (stepNumber > currentStep && !validateStep(currentStep)) return;

  // If clicking sidebar, prevent jumping too far
  if (fromSidebar && stepNumber > currentStep + 1) {
    alert("You must complete the previous step before accessing this one.");
    return;
  }

  // Hide all step contents
  document.querySelectorAll(".step-content").forEach(s => (s.style.display = "none"));

  // Show requested
  const target = document.getElementById(`step-${stepNumber}`);
  if (target) {
    target.style.display = "block";
    currentStep = stepNumber;
    localStorage.setItem("cvCurrentStep", currentStep);
  }

  // Refresh progress UI & sidebar highlight
  refreshProgressUI();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function nextStep() {
  // Validate current step before moving
  if (!validateStep(currentStep)) return;
  // mark this step complete (user passed validation)
  markStepComplete(currentStep);
  if (currentStep < totalSteps) showStep(currentStep + 1);
}
function prevStep() {
  if (currentStep > 1) showStep(currentStep - 1);
}

// setProgress: manipulates classes on each progress element (keeps your original class scheme)
function setProgress(step, status) {
  const bar = document.getElementById(`progress-${step}`);
  if (!bar) return;
  bar.classList.remove("bg-bp", "bg-active", "bg-complete");
  if (status === "active") bar.classList.add("bg-active");
  else if (status === "complete") bar.classList.add("bg-complete");
  else bar.classList.add("bg-bp");
}

// Highlight and disable/enable sidebar links
function highlightSidebar(activeStep) {
  const links = document.querySelectorAll("#cv-sidebar a");
  links.forEach(link => {
    link.classList.remove("active");
    const href = link.getAttribute("href") || "";
    const stepId = href.replace("#step-", "");
    const stepNum = parseInt(stepId, 10);
    if (!stepNum) return;

    // Disable links more than currentStep+1 (can't jump far ahead)
    if (stepNum > currentStep + 1) {
      link.classList.add("disabled-link");
      link.style.pointerEvents = "none";
      link.style.opacity = "0.5";
    } else {
      link.classList.remove("disabled-link");
      link.style.pointerEvents = "auto";
      link.style.opacity = "1";
    }

    if (stepNum === activeStep) link.classList.add("active");
  });
}

// Intercept sidebar clicks to use our controlled navigation
function attachSidebarHandlers() {
  document.querySelectorAll("#cv-sidebar a").forEach(link => {
    link.addEventListener("click", e => {
      e.preventDefault();
      const href = link.getAttribute("href") || "";
      const stepNum = parseInt(href.replace("#step-", ""), 10);
      if (!isNaN(stepNum)) showStep(stepNum, true);
    });
  });
}

// ======= ON LOAD RESTORE =======
function restoreStepState() {
  const savedStep = parseInt(localStorage.getItem("cvCurrentStep")) || 1;
  currentStep = savedStep;
  // Ensure progress UI consistent
  refreshProgressUI();
  showStep(currentStep);
}

// ======= EDUCATION (existing functions adapted) =======
function addPlaceholder(tableBody, msg) {
  const placeholderRow = document.createElement("tr");
  placeholderRow.classList.add("placeholder-row");
  placeholderRow.innerHTML = `<td colspan="7" style="text-align:center;color:#888;font-style:italic;">${msg}</td>`;
  tableBody.appendChild(placeholderRow);
}

function saveEducation() {
  const container = document.querySelector("#educationEntries");
  if (!container) return;
  const formGroups = container.querySelectorAll(".form-container");
  const tableBody = document.querySelector("#savedTable tbody");
  let rowAdded = false;

  if (tableBody.querySelector(".placeholder-row")) tableBody.querySelector(".placeholder-row").remove();

  formGroups.forEach(group => {
    const year = group.querySelector(".year-select")?.value || "";
    const obtained = group.querySelector('input[name="obtained[]"]')?.value || "";
    const total = group.querySelector('input[name="total[]"]')?.value || "";
    const percent = group.querySelector('input[name="percent[]"]')?.value || "";
    const board = group.querySelector('select[name="board[]"]')?.value || "";
    const fileInput = group.querySelector('input[name="educationFile[]"]');
    const file = fileInput?.files[0];
    const fileLinkHTML = file ? `<span>${file.name}</span>` : "No file uploaded";

    if (!year || !obtained || !total || !percent || !board) return;
    rowAdded = true;

    if (currentEditRow) {
      const cells = currentEditRow.querySelectorAll("td");
      [year, obtained, total, percent, board].forEach((val, i) => cells[i].textContent = val);
      cells[5].innerHTML = fileLinkHTML;
      currentEditRow = null;
    } else {
      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${year}</td>
        <td>${obtained}</td>
        <td>${total}</td>
        <td>${percent}</td>
        <td>${board}</td>
        <td>${fileLinkHTML}</td>
        <td class="actions">
          <button type="button" onclick="editRow(this)">✏️</button>
          <button type="button" onclick="removeRow(this)">🗑️</button>
        </td>`;
      tableBody.appendChild(row);
    }
  });

  if (!rowAdded) addPlaceholder(tableBody, "No education records added yet.");

  // Clear forms
  formGroups.forEach(group => group.querySelectorAll("input, select").forEach(field => field.value = ""));

  // If at least one row exists now, mark step complete
  const rowsCount = tableBody.querySelectorAll("tr:not(.placeholder-row)").length;
  if (rowsCount > 0) markStepComplete(2);
  else unmarkStepComplete(2);
}

function removeRow(button) {
  const row = button.closest("tr");
  row.remove();
  const tableBody = document.querySelector("#savedTable tbody");
  if (!tableBody.querySelector("tr")) addPlaceholder(tableBody, "No education records added yet.");

  // If no rows left, unmark completion
  const rowsCount = tableBody.querySelectorAll("tr:not(.placeholder-row)").length;
  if (rowsCount === 0) unmarkStepComplete(2);
}

function editRow(btn) {
  currentEditRow = btn.closest("tr");
  const cells = currentEditRow.querySelectorAll("td");
  const firstForm = document.querySelector("#educationEntries .form-container");
  if (firstForm) {
    firstForm.querySelector(".year-select").value = cells[0].textContent;
    firstForm.querySelector('input[name="obtained[]"]').value = cells[1].textContent;
    firstForm.querySelector('input[name="total[]"]').value = cells[2].textContent;
    firstForm.querySelector('input[name="percent[]"]').value = cells[3].textContent;
    firstForm.querySelector('select[name="board[]"]').value = cells[4].textContent;
    firstForm.scrollIntoView({ behavior: "smooth" });
  }
}

// ======= GENERIC TABLE MANAGER (Experience, Certificate, Project) =======
function TableManager(config) {
  this.config = config;
  this.editingRow = null;
}
TableManager.prototype.save = function () {
  const { tableId, fields, required, fileField, placeholderCols, stepNumber } = this.config;
  const values = {};
  fields.forEach(f => {
    const el = document.getElementById(f.id);
    values[f.id] = el ? (f.type === "checkbox" ? el.checked : (el.value || "").trim()) : "";
  });

  // Required check
  for (const field of required) {
    if (!values[field]) {
      alert(`⚠️ ${field} is required.`);
      return;
    }
  }

  // file handling
  let fileCell = `<span style="color:#888;font-style:italic;">No file</span>`;
  if (fileField) {
    const fileInput = document.getElementById(fileField);
    const file = fileInput?.files[0];
    if (file) fileCell = `<a href="${URL.createObjectURL(file)}" target="_blank">${file.name}</a>`;
  }

  const rowContent = fields
    .map(f => {
      if (f.type === "link" && values[f.id]) return `<a href="${values[f.id]}" target="_blank">${values[f.id]}</a>`;
      if (f.type === "checkbox") return values[f.id] ? "Yes" : "No";
      return values[f.id] || "-";
    })
    .concat(fileField ? fileCell : null)
    .filter(Boolean)
    .map(v => `<td>${v}</td>`)
    .join("");

  const table = document.querySelector(`#${tableId} tbody`);
  const row = document.createElement("tr");
  row.innerHTML = `
    ${rowContent}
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

  // clear inputs
  fields.forEach(f => {
    const el = document.getElementById(f.id);
    if (!el) return;
    if (f.type === "checkbox") el.checked = false;
    else el.value = "";
  });
  if (fileField) document.getElementById(fileField).value = "";

  // mark step complete if table now has rows
  if (stepNumber) {
    const rowsCount = table.querySelectorAll("tr:not(.placeholder-row)").length;
    if (rowsCount > 0) markStepComplete(stepNumber);
  }
};

TableManager.prototype.edit = function (btn) {
  const row = btn.closest("tr");
  const cells = row.querySelectorAll("td");
  const { fields, fileField } = this.config;

  fields.forEach((f, i) => {
    const el = document.getElementById(f.id);
    if (!el) return;
    if (f.type === "checkbox") el.checked = cells[i].textContent === "Yes";
    else if (f.type === "link") el.value = cells[i].querySelector("a")?.getAttribute("href") || "";
    else el.value = cells[i].textContent !== "-" ? cells[i].textContent : "";
  });

  if (fileField) document.getElementById(fileField).value = "";

  this.editingRow = row;
  row.scrollIntoView({ behavior: "smooth" });
};

TableManager.prototype.remove = function (btn) {
  const row = btn.closest("tr");
  const { tableId, placeholderCols, stepNumber } = this.config;
  const tbody = document.querySelector(`#${tableId} tbody`);
  row.remove();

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

  // if no rows left, unmark completion for that step
  if (stepNumber) {
    const rowsCount = tbody.querySelectorAll("tr:not(.placeholder-row)").length;
    if (rowsCount === 0) unmarkStepComplete(stepNumber);
  }
};

// ======= SECTION CONFIG =======
const tableManagers = {
  experienceTable: new TableManager({
    tableId: "experienceTable",
    fields: [
      { id: "jobtitle" },
      { id: "Company" },
      { id: "location" },
      { id: "country" },
      { id: "Department" },
      { id: "startDate" },
      { id: "endDate" },
      { id: "checkbox", type: "checkbox" },
      { id: "message" }
    ],
    required: ["jobtitle", "Company", "startDate"],
    fileField: "experienceFile",
    placeholderCols: 11,
    stepNumber: 3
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
    placeholderCols: 7,
    stepNumber: 4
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
    placeholderCols: 8,
    stepNumber: 5
  })
};

// Save handlers for buttons
function saveExperience() { tableManagers["experienceTable"].save(); }
function saveCertificate() { tableManagers["certificateTable"].save(); }
function saveProject() { tableManagers["projectTable"].save(); }

// ======= PROJECT EDIT (helper) =======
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
  document.getElementById("projectStartDate").value = start || "";
  document.getElementById("projectEndDate").value = end || "";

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
      file: cells[6].innerHTML.trim()
    };
  });
}

// ======= CONTACT INFO SAVE =======
function saveContactInfo() {
  const fields = ["name", "lastname", "email", "phone", "zip", "city"];
  fields.forEach(id => {
    const el = document.getElementById(id);
    if (el) localStorage.setItem(id, el.value.trim());
  });

  // If contact saved and validated, mark step 1 complete
  if (validateStep(1)) markStepComplete(1);
  generateCVPreview();
}

// ======= EDUCATION/EXPERIENCE/CERTIFICATE/PROJECT PREVIEWS =======
function generateEducationPreview() {
  const rows = document.querySelectorAll("#savedTable tbody tr:not(.placeholder-row)");
  if (!rows.length) return "";
  let html = `<h3>Education</h3><ul style="list-style-type: disc; padding-left: 20px;">`;
  rows.forEach(row => {
    const cells = row.querySelectorAll("td");
    html += `
      <li>
        <strong>${cells[4].textContent.trim()}</strong> (${cells[0].textContent.trim()}) – 
        Obtained: ${cells[1].textContent.trim()}/${cells[2].textContent.trim()} 
        (${cells[3].textContent.trim()}%)
        ${cells[5].innerHTML.trim() !== "No file uploaded" ? `<br>${cells[5].innerHTML.trim()}` : ""}
      </li>`;
  });
  html += `</ul>`;
  return html;
}

function getExperienceFromTable() {
  const rows = document.querySelectorAll("#experienceTable tbody tr:not(.placeholder-row)");
  return Array.from(rows).map(row => {
    const cells = row.querySelectorAll("td");
    return {
      jobTitle: cells[0].textContent.trim(),
      company: cells[1].textContent.trim(),
      location: cells[2].textContent.trim(),
      country: cells[3].textContent.trim(),
      department: cells[4].textContent.trim(),
      startDate: cells[5].textContent.trim(),
      endDate: cells[6].textContent.trim(),
      isCurrent: cells[7].textContent.trim().toLowerCase() === "yes",
      description: cells[8].textContent.trim(),
      file: cells[9].innerHTML.trim()
    };
  });
}

function getCertificatesFromTable() {
  const rows = document.querySelectorAll("#certificateTable tbody tr:not(.placeholder-row)");
  return Array.from(rows).map(row => {
    const cells = row.querySelectorAll("td");
    return {
      title: cells[0].textContent.trim(),
      organization: cells[1].textContent.trim(),
      location: cells[2].textContent.trim(),
      date: cells[3].textContent.trim(),
      description: cells[4].textContent.trim(),
      file: cells[5].innerHTML.trim()
    };
  });
}

function saveSkills() {
  const selectedSkillsArray = Array.from(selected);
  sessionStorage.setItem("skills", JSON.stringify(selectedSkillsArray));
}

function generateCVPreview() {
  const name = localStorage.getItem("name") || "";
  const lastname = localStorage.getItem("lastname") || "";
  const email = localStorage.getItem("email") || "";
  const phone = localStorage.getItem("phone") || "";
  const zip = localStorage.getItem("zip") || "";
  const city = localStorage.getItem("city") || "";

  let cvHTML = `
    <h2><span>${name} ${lastname}</span></h2>
    <p><strong>Email:</strong> ${email}</p>
    <p><strong>Phone:</strong> ${phone}</p>
    <p><strong>Zip:</strong> ${zip}</p>
    <p><strong>City:</strong> ${city}</p>
  `;

  cvHTML += generateEducationPreview();

  const experience = getExperienceFromTable();
  if (experience.length) {
    cvHTML += `<h3>Experience</h3><ul>`;
    experience.forEach(exp => {
      cvHTML += `
        <li>
          <strong>${exp.jobTitle}</strong>
          <span style="color: #666;">
            <em>${exp.company}</em><br>
            ${exp.department}, (${exp.startDate} - ${exp.isCurrent ? "Continue" : exp.endDate})<br>
            ${exp.location}, ${exp.country}
          </span>
          <p class="description">${exp.description}</p>
          ${exp.file}
        </li>`;
    });
    cvHTML += `</ul>`;
  }

  const certs = getCertificatesFromTable();
  if (certs.length) {
    cvHTML += `<h3>Certificates</h3><ul>`;
    certs.forEach(cert => {
      cvHTML += `
        <li>
          <strong>${cert.title}</strong> — ${cert.organization}, ${cert.location} (${cert.date})<br>
          <em>${cert.description}</em><br>
          ${cert.file}
        </li>`;
    });
    cvHTML += `</ul>`;
  }

  const skills = JSON.parse(sessionStorage.getItem("skills")) || [];
  if (skills.length) {
    cvHTML += `<h3>Skills</h3><ul class="skills-list">`;
    skills.forEach(skill => { cvHTML += `<li>${skill}</li>`; });
    cvHTML += `</ul>`;
  }

  const projects = getProjectsFromTable();
  if (projects.length) {
    cvHTML += `<h3>Projects</h3><ul>`;
    projects.forEach(proj => {
      cvHTML += `
        <li>
          <strong>${proj.projectName}</strong> — <em>${proj.role}</em><br>
          <p>${proj.duration}</p>
          <p>Technologies: ${proj.technologies}</p>
          <p>${proj.description}</p>
          <p>URL: ${proj.url}</p>
          <p>File: ${proj.file}</p>
        </li>`;
    });
    cvHTML += `</ul>`;
  }

  const preview = document.getElementById("cv-preview");
  if (preview) {
    preview.innerHTML = cvHTML;
    preview.style.display = "block";
  }
}

function downloadCVAsPDF() {
  const element = document.getElementById("cv-preview");
  const opt = {
    margin: 0.5,
    filename: 'my_cv.pdf',
    image: { type: 'jpeg', quality: 0.98 },
    html2canvas: { scale: 2 },
    jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' }
  };
  html2pdf().set(opt).from(element).save();
}

// ======= UTILS: year dropdown & skill restore & experience form restore =======
function populateYearDropdowns() {
  const currentYear = new Date().getFullYear();
  document.querySelectorAll(".year-select, #start-year, #end-year").forEach(select => {
    if (!select) return;
    // clear existing options except placeholder
    // then append
    for (let year = 2000; year <= currentYear; year++) {
      const option = document.createElement("option");
      option.value = year;
      option.textContent = year;
      select.appendChild(option);
    }
  });
}

function restoreSkills() {
  const saved = JSON.parse(localStorage.getItem("skills")) || JSON.parse(sessionStorage.getItem("skills")) || [];
  selected = new Set(saved);
  renderSkillTags();
}

// experience form visibility restore (optional)
function restoreExperienceForm() {
  if (currentStep !== 3) return;
  const isVisible = localStorage.getItem("experienceFormVisible") === "true";
  const placeholder = document.getElementById("experience-placeholder");
  const formFields = document.getElementById("experience-form-fields");
  if (placeholder) placeholder.style.display = isVisible ? "none" : "block";
  if (formFields) formFields.style.display = isVisible ? "block" : "none";
}

// render skill tags helper (used above)
function renderSkillTags() {
  const container = document.getElementById("selectedSkills");
  if (!container) return;
  container.innerHTML = "";
  selected.forEach(skill => {
    const tag = document.createElement("span");
    tag.className = "skill-tag";
    tag.innerHTML = `${skill} <i onclick="removeSkill('${skill}')">&times;</i>`;
    container.appendChild(tag);
  });
  saveSkills(); // keep in storage
}
function saveSkills() { localStorage.setItem("skills", JSON.stringify(Array.from(selected))); }
function addSkill(skill) { if (!selected.has(skill)) { selected.add(skill); renderSkillTags(); } document.getElementById("skillSearch")?.value = ""; document.getElementById("skillList") && (document.getElementById("skillList").style.display = 'none'); }
function removeSkill(skill) { selected.delete(skill); renderSkillTags(); }

// ======= INIT ON DOM LOAD =======
document.addEventListener("DOMContentLoaded", () => {
  attachSidebarHandlers();
  populateYearDropdowns();
  restoreSkills();
  restoreStepState();
  // ensure progress UI shows correct state
  refreshProgressUI();
});
