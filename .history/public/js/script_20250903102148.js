let currentEditProjectRow = null;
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
      for (let i = 1; i <= 5; i++) {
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

  const fileHTML = file
    ? `<a href="${URL.createObjectURL(file)}" target="_blank">${file.name}</a>`
    : `<span style="color:#888;font-style:italic;">No file</span>`;

  const duration = `${startDate} to ${endDate}`;

  // 1️⃣ Append to DOM
  const table = document.querySelector("#projectTable tbody");
  const placeholder = table.querySelector(".placeholder-row");
  if (placeholder) placeholder.remove();

  const row = document.createElement("tr");
  row.innerHTML = `
    <td>${title}</td>
    <td>${role}</td>
    <td>${tech}</td>
    <td><a href="${url}" target="_blank">${url}</a></td>
    <td>${duration}</td>
    <td>${description}</td>
    <td>${fileHTML}</td>
    <td>
      <button type="button" onclick="editProject(this)">✏️</button>
      <button type="button" onclick="removeProject(this)">🗑️</button>
    </td>
  `;

  if (currentEditProjectRow) {
    currentEditProjectRow.replaceWith(row);
    currentEditProjectRow = null;
  } else {
    table.appendChild(row);
  }

  // 2️⃣ Save to localStorage
  const existingProjects = JSON.parse(localStorage.getItem("projects")) || [];
  const newProject = {
    title, role, tech, url, startDate, endDate, description, file: fileHTML
  };

  if (currentEditProjectRow) {
    const index = [...table.children].indexOf(row);
    existingProjects[index] = newProject;
  } else {
    existingProjects.push(newProject);
  }

  localStorage.setItem("projects", JSON.stringify(existingProjects));

  // 3️⃣ Clear form
  document.querySelectorAll("#step-5 input, #step-5 textarea").forEach(el => {
    el.value = "";
  });
}
function loadProjectsToTable() {
  const projectData = JSON.parse(localStorage.getItem("projects")) || [];
  const table = document.querySelector("#projectTable tbody");
  table.innerHTML = ""; // Clear current rows

  if (projectData.length === 0) {
    table.innerHTML = `
      <tr class="placeholder-row">
        <td colspan="8" style="text-align: center; color: #888; font-style: italic;">
          No project records added yet.
        </td>
      </tr>`;
    return;
  }

  projectData.forEach(project => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${project.title}</td>
      <td>${project.role}</td>
      <td>${project.tech}</td>
      <td><a href="${project.url}" target="_blank">${project.url}</a></td>
      <td>${project.startDate} to ${project.endDate}</td>
      <td>${project.description}</td>
      <td>${project.file}</td>
      <td>
        <button type="button" onclick="editProject(this)">✏️</button>
        <button type="button" onclick="removeProject(this)">🗑️</button>
      </td>
    `;
    table.appendChild(row);
  });
}

// Call this when DOM is ready
document.addEventListener("DOMContentLoaded", loadProjectsToTable);








// -------------------------------------------------------------------------------------------------
function generateCVPreview() {
    // ✅ Retrieve the contact information
    const name = localStorage.getItem("name") || "";
    const lastname = localStorage.getItem("lastname") || "";
    const email = localStorage.getItem("email") || "";
    const phone = localStorage.getItem("phone") || "";
    const zip = localStorage.getItem("zip") || "";
    const city = localStorage.getItem("city") || "";

    // ✅ Start CV HTML with Contact Info
    let cvHTML = `
        <h2><span>${name} ${lastname}</span></h2>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Phone:</strong> ${phone}</p>
        <p><strong>Zip:</strong> ${zip}</p>
        <p><strong>City:</strong> ${city}</p>
    `;

    // ✅ Retrieve Education Information
    const educationSectionHTML = generateEducationPreview();
cvHTML += educationSectionHTML;
    // -------exp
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
// ----certfifcate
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
// skills
// ✅ Retrieve Skills from sessionStorage
// ✅ Retrieve and display skills
const skillsData = JSON.parse(sessionStorage.getItem("skills")) || [];
if (skillsData.length > 0) {
  cvHTML += `<h3>Skills</h3><ul class="skills-list">`;
  skillsData.forEach(skill => {
    cvHTML += `<li>${skill}</li>`;
  });
  cvHTML += `</ul>`;
}


    // ✅ Show CV Preview
    document.getElementById("cv-preview").innerHTML = cvHTML;
    document.getElementById("cv-preview").style.display = "block";
 }

 
 function saveSkills() {
  const selectedSkillsArray = Array.from(selected);
  sessionStorage.setItem("skills", JSON.stringify(selectedSkillsArray));
}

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


function getProjectsFromLocalStorage() {
  return JSON.parse(localStorage.getItem("projects")) || [];
}
// -------projects
const projectData = getProjectsFromLocalStorage();
if (projectData.length > 0) {
  cvHTML += `<h3>Projects</h3><ul>`;
  projectData.forEach(project => {
    cvHTML += `
      <li>
        <strong>${project.title}</strong> – <em>${project.role}</em><br>
        <span style="color:#666;">${project.startDate} to ${project.endDate}</span><br>
        <strong>Technologies:</strong> ${project.tech}<br>
        <strong>URL:</strong> <a href="${project.url}" target="_blank">${project.url}</a><br>
        <p>Description: ${project.description}</p>
        ${project.file}
      </li>
    `;
  });
  cvHTML += `</ul>`;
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
