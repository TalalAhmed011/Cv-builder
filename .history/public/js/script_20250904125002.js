let currentEditRow = null;
let currentStep = 1;
let selected = new Set();



let currentStep = 1;
const totalSteps = 6;

// ✅ Validation rules for each step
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

    case 4: { // Certificates (optional, but example rule)
      return true; // allow skipping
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

// ✅ Show step only if validation passes
function showStep(stepNumber) {
  // If moving forward, validate current step
  if (stepNumber > currentStep && !validateStep(currentStep)) {
    return; // stop if invalid
  }

  // Hide all steps
  const steps = document.querySelectorAll(".step-content");
  steps.forEach(step => (step.style.display = "none"));

  // Show target step
  const target = document.querySelector(`#step-${stepNumber}`);
  if (target) {
    target.style.display = "block";
    currentStep = stepNumber;
  }

  // Update progress + sidebar
  updateProgressBar(stepNumber);
  highlightSidebar(stepNumber);

  window.scrollTo({ top: 0, behavior: "smooth" });
}

// ✅ Progress bar logic (your original one)
function updateProgressBar(step) {
  for (let i = 1; i <= totalSteps; i++) {
    const bar = document.getElementById(`progress-${i}`);
    if (bar) {
      bar.style.backgroundColor = i <= step ? "#094da0" : "#ccc";
    }
  }
}

// ✅ Sidebar highlight
function highlightSidebar(activeStep) {
  const links = document.querySelectorAll("#cv-sidebar a");
  links.forEach(link => {
    link.classList.remove("active");
    const stepId = link.getAttribute("href").replace("#step-", "");
    if (parseInt(stepId, 10) === activeStep) {
      link.classList.add("active");
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  highlightSidebar(currentStep);
  showStep(currentStep); // load first step
});

document.addEventListener("DOMContentLoaded", () => {
  restoreStepState();
  restoreExperienceForm();
  populateYearDropdowns();
  restoreSkills();
});

function goToNextStep() {
  toggleStep(currentStep, false);
  setProgress(currentStep, "complete");
  currentStep++;
  toggleStep(currentStep, true);
  setProgress(currentStep, "active");

  localStorage.setItem("cvCurrentStep", currentStep);

  if (currentStep === 6) generateCVPreview();
}

function goToPreviousStep() {
  toggleStep(currentStep, false);
  setProgress(currentStep, "bp");
  currentStep--;
  toggleStep(currentStep, true);
  setProgress(currentStep, "active");

  localStorage.setItem("cvCurrentStep", currentStep);

  if (currentStep === 6) generateCVPreview();
}

function toggleStep(step, show) {
  const div = document.getElementById(`step-${step}`);
  if (div) div.style.display = show ? "block" : "none";
}

function setProgress(step, status) {
  const bar = document.getElementById(`progress-${step}`);
  if (!bar) return;
  bar.classList.remove("bg-bp", "bg-active", "bg-complete");
  if (status === "active") bar.classList.add("bg-active");
  if (status === "complete") bar.classList.add("bg-complete");
  if (status === "bp") bar.classList.add("bg-bp");
}

/* ==============================
   PREVIEW
============================== */
function generateCVPreview() {
  const cvContainer = document.getElementById("cv-content");
  cvContainer.innerHTML = "";

  buildSection("Education", "#savedTable", [
    "Year", "Obtained", "Total", "%", "Board"
  ], 5);

  buildSection("Experience", "#experienceTable", [
    "Job", "Company", "Dept", "Duration", "Current"
  ], 7);

  buildSection("Certificates", "#certificateTable", [
    "Title", "Org", "Date"
  ], 3);

  if (selected.size > 0) {
    const skillSection = document.createElement("div");
    skillSection.innerHTML = `<h3>Skills</h3><p>${Array.from(selected).join(", ")}</p>`;
    cvContainer.appendChild(skillSection);
  }

  document.getElementById("cv-preview").style.display = "block";
}

function buildSection(title, tableSelector, labels, lastIndex) {
  const rows = document.querySelectorAll(`${tableSelector} tbody tr:not(.placeholder-row)`);
  if (!rows.length) return;

  const section = document.createElement("div");
  section.innerHTML = `<h3>${title}</h3><ul></ul>`;
  const ul = section.querySelector("ul");

  rows.forEach(row => {
    const cells = row.querySelectorAll("td");
    const text = labels.map((label, i) => `${label}: ${cells[i]?.textContent || ""}`).join(", ");
    const fileCell = cells[lastIndex + 1]?.innerHTML || "";
    ul.innerHTML += `<li>${text} ${fileCell}</li>`;
  });

  document.getElementById("cv-content").appendChild(section);
}

/* ==============================
   EDUCATION
============================== */
function saveEducation() {
  const container = document.querySelector("#educationEntries");
  const formGroups = container.querySelectorAll(".form-container");
  const tableBody = document.querySelector("#savedTable tbody");
  let rowAdded = false;

  if (tableBody.querySelector(".placeholder-row")) {
    tableBody.querySelector(".placeholder-row").remove();
  }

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

  formGroups.forEach(group => {
    group.querySelectorAll("input, select").forEach(field => field.value = "");
  });
}

function removeRow(button) {
  const row = button.closest("tr");
  row.remove();
  const tableBody = document.querySelector("#savedTable tbody");
  if (!tableBody.querySelector("tr")) {
    addPlaceholder(tableBody, "No education records added yet.");
  }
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

function addPlaceholder(tableBody, msg) {
  const placeholderRow = document.createElement("tr");
  placeholderRow.classList.add("placeholder-row");
  placeholderRow.innerHTML = `<td colspan="7" style="text-align:center;color:#888;font-style:italic;">${msg}</td>`;
  tableBody.appendChild(placeholderRow);
}

/* ==============================
   SKILLS
============================== */
const allSkills = [ "JavaScript", "HTML", "CSS", "React", "Node.js", "Python", "Django", "SQL", "MongoDB", "Git", "Communication", "Leadership" ];

function renderSkillTags() {
  const container = document.getElementById("selectedSkills");
  container.innerHTML = "";
  selected.forEach(skill => {
    const tag = document.createElement("span");
    tag.className = "skill-tag";
    tag.innerHTML = `${skill} <i onclick="removeSkill('${skill}')">&times;</i>`;
    container.appendChild(tag);
  });
  saveSkills();
}

function addSkill(skill) {
  if (!selected.has(skill)) {
    selected.add(skill);
    renderSkillTags();
  }
  document.getElementById("skillSearch").value = "";
  document.getElementById("skillList").style.display = "none";
}

function removeSkill(skill) {
  selected.delete(skill);
  renderSkillTags();
}

function filterSkills() {
  const input = document.getElementById("skillSearch").value.toLowerCase();
  const list = document.getElementById("skillList");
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
  const saved = JSON.parse(localStorage.getItem("skills")) || [];
  selected = new Set(saved);
  renderSkillTags();
}

/* ==============================
   HELPERS
============================== */
function restoreStepState() {
  const savedStep = parseInt(localStorage.getItem("cvCurrentStep")) || 1;
  currentStep = savedStep;
  for (let i = 1; i <= 7; i++) toggleStep(i, i === currentStep);
  setProgress(currentStep, "active");
}

function restoreExperienceForm() {
  if (currentStep !== 3) return;
  const isVisible = localStorage.getItem("experienceFormVisible") === "true";
  document.getElementById("experience-placeholder").style.display = isVisible ? "none" : "block";
  document.getElementById("experience-form-fields").style.display = isVisible ? "block" : "none";
}

function populateYearDropdowns() {
  const currentYear = new Date().getFullYear();
  document.querySelectorAll(".year-select, #start-year, #end-year").forEach(select => {
    for (let year = 2000; year <= currentYear; year++) {
      const option = document.createElement("option");
      option.value = year;
      option.textContent = year;
      select.appendChild(option);
    }
  });
}
// =========================
// Generic Table Manager
// =========================
function TableManager(config) {
  this.config = config;
  this.editingRow = null;
}

TableManager.prototype.save = function () {
  const { tableId, fields, required, fileField, placeholderCols } = this.config;

  const values = {};
  fields.forEach(f => {
    const el = document.getElementById(f.id);
    values[f.id] = el ? el.value.trim() : "";
  });

  // ✅ Required fields check
  for (const field of required) {
    if (!values[field]) {
      alert(`⚠️ ${field} is required.`);
      return;
    }
  }

  // ✅ File handling
  let fileCell = `<span style="color:#888;font-style:italic;">No file</span>`;
  if (fileField) {
    const fileInput = document.getElementById(fileField);
    const file = fileInput?.files[0];
    if (file) fileCell = `<a href="${URL.createObjectURL(file)}" target="_blank">${file.name}</a>`;
  }

  // ✅ Build row content
  const rowContent = fields
    .map(f => (f.type === "link" && values[f.id] ? `<a href="${values[f.id]}" target="_blank">${values[f.id]}</a>` : values[f.id] || "-"))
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

  // ✅ Clear form
  fields.forEach(f => {
    const el = document.getElementById(f.id);
    if (!el) return;
    el.value = f.type === "checkbox" ? "" : "";
    if (f.type === "checkbox") el.checked = false;
  });
  if (fileField) document.getElementById(fileField).value = "";
};

TableManager.prototype.edit = function (btn) {
  const row = btn.closest("tr");
  const cells = row.querySelectorAll("td");
  const { fields, fileField } = this.config;

  fields.forEach((f, i) => {
    const el = document.getElementById(f.id);
    if (!el) return;

    if (f.type === "checkbox") {
      el.checked = cells[i].textContent === "Yes";
    } else if (f.type === "link") {
      el.value = cells[i].querySelector("a")?.getAttribute("href") || "";
    } else {
      el.value = cells[i].textContent !== "-" ? cells[i].textContent : "";
    }
  });

  if (fileField) {
    document.getElementById(fileField).value = ""; // File can't be reloaded for security
  }

  this.editingRow = row;
  row.scrollIntoView({ behavior: "smooth" });
};

TableManager.prototype.remove = function (btn) {
  const row = btn.closest("tr");
  const { tableId, placeholderCols } = this.config;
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
};

// =========================
// Section Configurations
// =========================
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

// =========================
// Save Handlers
// =========================
function saveExperience() {
  tableManagers["experienceTable"].save();
}
function saveCertificate() {
  tableManagers["certificateTable"].save();
}
function saveProject() {
  tableManagers["projectTable"].save();
}
// -------------------- PROJECT FUNCTIONS -------------------- //
let currentEditProjectRow = null;

function editProject(btn) {
  const row = btn.closest("tr");
  const cells = row.querySelectorAll("td");

  document.getElementById("projectTitle").value = cells[0].textContent.trim();
  document.getElementById("projectRole").value = cells[1].textContent.trim();
  document.getElementById("projectTech").value = cells[2].textContent.trim();

  // Handle URL inside <a>
  const urlLink = cells[3].querySelector("a");
  document.getElementById("projectURL").value = urlLink ? urlLink.href : "";

  // Duration split
  const [start, end] = cells[4].textContent.split(" to ");
  document.getElementById("projectStartDate").value = start || "";
  document.getElementById("projectEndDate").value = end || "";

  document.getElementById("projectDescription").value = cells[5].textContent.trim();

  // File not editable (browser security)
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
      url: cells[3].innerHTML.trim(),     // keep link HTML
      duration: cells[4].textContent.trim(),
      description: cells[5].textContent.trim(),
      file: cells[6].innerHTML.trim()     // keep file link HTML
    };
  });
}

// -------------------- CONTACT INFO -------------------- //
function saveContactInfo() {
  const fields = ["name", "lastname", "email", "phone", "zip", "city"];
  fields.forEach(id => {
    localStorage.setItem(id, document.getElementById(id).value.trim());
  });
  generateCVPreview();
}

// -------------------- EDUCATION -------------------- //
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

// -------------------- EXPERIENCE -------------------- //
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

// -------------------- CERTIFICATES -------------------- //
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

// -------------------- SKILLS -------------------- //
function saveSkills() {
  const selectedSkillsArray = Array.from(selected);
  sessionStorage.setItem("skills", JSON.stringify(selectedSkillsArray));
}

// -------------------- CV PREVIEW -------------------- //
function generateCVPreview() {
  // Contact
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

  // Education
  cvHTML += generateEducationPreview();

  // Experience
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

  // Certificates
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

  // Skills
  const skills = JSON.parse(sessionStorage.getItem("skills")) || [];
  if (skills.length) {
    cvHTML += `<h3>Skills</h3><ul class="skills-list">`;
    skills.forEach(skill => { cvHTML += `<li>${skill}</li>`; });
    cvHTML += `</ul>`;
  }

  // Projects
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

  // Render Preview
  const preview = document.getElementById("cv-preview");
  preview.innerHTML = cvHTML;
  preview.style.display = "block";
}

// -------------------- DOWNLOAD CV -------------------- //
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
// ---------------- Sidebar Navigation & Progress ----------------

// Show specific step
function showStep(stepNumber) {
  const steps = document.querySelectorAll(".step-content");

  // Hide all steps
  steps.forEach(step => (step.style.display = "none"));

  // Show selected step
  const target = document.getElementById(`step-${stepNumber}`);
  if (target) {
    target.style.display = "block";
    currentStep = stepNumber; // assumes global variable exists
  }

  updateProgressBar(stepNumber);
  highlightSidebar(stepNumber);

  // Scroll to top for better UX
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// Update progress bar
function updateProgressBar(activeStep) {
  const totalSteps = 6; // adjust if you add/remove steps
  for (let i = 1; i <= totalSteps; i++) {
    const bar = document.getElementById(`progress-${i}`);
    if (bar) {
      bar.style.backgroundColor = i <= activeStep ? "#094da0" : "#ccc";
    }
  }
}

// Highlight active sidebar link
function highlightSidebar(activeStep) {
  const links = document.querySelectorAll("#cv-sidebar a");

  links.forEach(link => {
    const stepId = link.getAttribute("href")?.replace("#step-", "");
    if (parseInt(stepId, 10) === activeStep) {
      link.classList.add("active");
    } else {
      link.classList.remove("active");
    }
  });
}

// Initialize on page load
document.addEventListener("DOMContentLoaded", () => {
  if (typeof currentStep !== "undefined") {
    highlightSidebar(currentStep);
    updateProgressBar(currentStep);
    showStep(currentStep);
  } else {
    console.warn("⚠️ currentStep is not defined globally.");
  }
});
