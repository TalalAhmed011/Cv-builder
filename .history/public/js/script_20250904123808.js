let currentEditRow = null;
let currentStep = 1;
let selected = new Set();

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
    : `<span style="color:#888;font-style:italic;">No file</span>`;

  const [startDate, endDate] = Array.from(document.querySelectorAll("input[type='date']")).map(el => el.value);

  if (!title || !company || !startDate) {
    alert("⚠️ Job Title, Company, and Start Date are required.");
    return;
  }

  const rowContent = `
    <td>${title}</td>
    <td>${company}</td>
    <td>${location || "-"}</td>
    <td>${country || "-"}</td>
    <td>${department || "-"}</td>
    <td>${startDate}</td>
    <td>${endDate || "-"}</td>
    <td>${isCurrent ? "Yes" : "No"}</td>
    <td>${description || "-"}</td>
    <td>${fileLinkHTML}</td>
    <td>
      <button type="button" class="edit-btn" onclick="editExperience(this)">✏️</button>
      <button type="button" class="remove-entry" onclick="removeExperience(this)">🗑️</button>
    </td>
  `;

  const table = document.querySelector("#experienceTable tbody");
  if (editingExperienceRow) {
    editingExperienceRow.innerHTML = rowContent;
    editingExperienceRow = null;
  } else {
    table.querySelector(".placeholder-row")?.remove();
    const row = document.createElement("tr");
    row.innerHTML = rowContent;
    table.appendChild(row);
  }

  // Clear form fields
  document.querySelectorAll("#experience-form-fields input, #experience-form-fields textarea").forEach(el => {
    if (el.type === "checkbox") el.checked = false;
    else el.value = "";
  });
  document.getElementById("fileNameLabel").textContent = "";
}
