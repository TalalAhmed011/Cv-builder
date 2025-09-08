<script>
let currentEditRow = null;
let editingExperienceRow = null;
let currentStep = 1;
const selected = new Set();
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

// ---------------------- Step Navigation ----------------------
function goToNextStep() {
  showStep(currentStep + 1);
}

function goToPreviousStep() {
  showStep(currentStep - 1);
}

function showStep(step) {
  const currentDiv = document.getElementById(`step-${currentStep}`);
  const nextDiv = document.getElementById(`step-${step}`);
  if (currentDiv) currentDiv.style.display = "none";
  if (nextDiv) nextDiv.style.display = "block";

  updateProgressBar(currentStep, step);
  currentStep = step;
  localStorage.setItem("cvCurrentStep", currentStep);

  if (currentStep === 6) generateCVPreview();
}

function updateProgressBar(oldStep, newStep) {
  const oldBar = document.getElementById(`progress-${oldStep}`);
  if (oldBar) {
    oldBar.classList.remove("bg-active");
    oldBar.classList.add("bg-complete");
  }
  const newBar = document.getElementById(`progress-${newStep}`);
  if (newBar) {
    newBar.classList.remove("bg-bp", "bg-complete");
    newBar.classList.add("bg-active");
  }
}

// ---------------------- Experience Form ----------------------
function showExperienceForm() {
  const placeholder = document.getElementById("experience-placeholder");
  const formFields = document.getElementById("experience-form-fields");
  if (placeholder && formFields) {
    placeholder.style.display = "none";
    formFields.style.display = "block";
    localStorage.setItem("experienceFormVisible", "true");
  }
}

function saveExperience() {
  const table = document.querySelector("#experienceTable tbody");
  const title = document.getElementById("jobtitle").value.trim();
  const company = document.getElementById("Company").value.trim();
  const country = document.getElementById("country").value.trim();
  const location = document.getElementById("location").value.trim();
  const department = document.getElementById("Department").value.trim();
  const isCurrent = document.getElementById("checkbox").checked;
  const description = document.getElementById("message").value.trim();
  const fileInput = document.getElementById("experienceFile");
  const file = fileInput?.files[0];
  const fileLinkHTML = file ? `<a href="${URL.createObjectURL(file)}" target="_blank">${file.name}</a>` : "No file uploaded";

  const dateInputs = document.querySelectorAll("input[type='date']");
  const startDate = dateInputs[0]?.value || "";
  const endDate = dateInputs[1]?.value || "";

  if (!title || !company || !startDate) {
    alert("Please fill required fields: Job Title, Company, Start Date");
    return;
  }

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
  const dateInputs = document.querySelectorAll("input[type='date']");
  dateInputs[0].value = cells[5].textContent || "";
  dateInputs[1].value = cells[6].textContent !== "-" ? cells[6].textContent : "";
  document.getElementById("checkbox").checked = cells[7].textContent === "Yes";
  document.getElementById("message").value = cells[8].textContent;

  document.getElementById("experience-form-fields").scrollIntoView({ behavior: "smooth" });
}

function removeExperience(btn) {
  const row = btn.closest("tr");
  row.remove();
  const tbody = document.querySelector("#experienceTable tbody");
  const remainingRows = tbody.querySelectorAll("tr:not(.placeholder-row)");
  if (remainingRows.length === 0) {
    const placeholderRow = document.createElement("tr");
    placeholderRow.classList.add("placeholder-row");
    placeholderRow.innerHTML = `<td colspan="11" style="text-align: center; color: #888; font-style: italic;">No experience records added yet.</td>`;
    tbody.appendChild(placeholderRow);
  }
}

// ---------------------- Certificate Form ----------------------
function saveCertificate() {
  const title = document.getElementById("title").value.trim();
  const org = document.getElementById("Organization Name").value.trim();
  const location = document.getElementById("Location").value.trim();
  const date = document.getElementById("certificateDate").value;
  const description = document.getElementById("certificateDescription").value.trim();
  const fileInput = document.getElementById("certificateFile");
  const file = fileInput?.files[0];

  if (!title || !org || !date) {
    alert("Title, Organization, and Date are required.");
    return;
  }

  const table = document.querySelector("#certificateTable tbody");
  const placeholder = table.querySelector(".placeholder-row");
  if (placeholder) placeholder.remove();

  const fileCell = file ? `<a href="${URL.createObjectURL(file)}" target="_blank">${file.name}</a>` : `<span style="color:#888;font-style:italic;">No file</span>`;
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

  document.querySelectorAll("#step-4 input, #step-4 textarea").forEach(el => el.value = "");
}

function editCertificate(btn) {
  const row = btn.closest("tr");
  const cells = row.querySelectorAll("td");

  document.getElementById("title").value = cells[0].textContent;
  document.getElementById("Organization Name").value = cells[1].textContent;
  document.getElementById("Location").value = cells[2].textContent;
  document.getElementById("certificateDate").value = cells[3].textContent;
  document.getElementById("certificateDescription").value = cells[4].textContent;

  currentEditRow = row;
  row.scrollIntoView({ behavior: "smooth" });
}

function removeCertificate(btn) {
  const row = btn.closest("tr");
  row.remove();

  const tbody = document.querySelector("#certificateTable tbody");
  if (tbody.querySelectorAll("tr").length === 0) {
    const placeholderRow = document.createElement("tr");
    placeholderRow.classList.add("placeholder-row");
    placeholderRow.innerHTML = `<td colspan="7" style="text-align: center; color:#888;font-style:italic;">No certificate records added yet.</td>`;
    tbody.appendChild(placeholderRow);
  }
}

// ---------------------- CV Preview ----------------------
function generateCVPreview() {
  const name = localStorage.getItem("name") || "";
  const lastname = localStorage.getItem("lastname") || "";
  const email = localStorage.getItem("email") || "";
  const phone = localStorage.getItem("phone") || "";
  const zip = localStorage.getItem("zip") || "";
  const city = localStorage.getItem("city") || "";

  const previewDiv = document.getElementById("cv-preview");
  if (!previewDiv) return;

  previewDiv.innerHTML = `
    <h2>${name} ${lastname}</h2>
    <p>Email: ${email} | Phone: ${phone} | ${city}, ${zip}</p>
    <!-- Other sections can be appended similarly -->
  `;
}
</script>
