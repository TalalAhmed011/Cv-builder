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

    // table script for experience form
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
