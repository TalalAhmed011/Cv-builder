<script>
let currentStep = 1;
let currentEditRow = null;
let editingExperienceRow = null;

// ---------------- Step Navigation ----------------
function goToNextStep() {
  const currentDiv = document.getElementById(`step-${currentStep}`);
  if (currentDiv) currentDiv.style.display = 'none';
  const currentBar = document.getElementById(`progress-${currentStep}`);
  if (currentBar) {
    currentBar.classList.remove("bg-active");
    currentBar.classList.add("bg-complete");
  }
  currentStep++;
  const nextDiv = document.getElementById(`step-${currentStep}`);
  if (nextDiv) nextDiv.style.display = 'block';
  const nextBar = document.getElementById(`progress-${currentStep}`);
  if (nextBar) {
    nextBar.classList.remove("bg-bp","bg-complete");
    nextBar.classList.add("bg-active");
  }
  localStorage.setItem("cvCurrentStep", currentStep);

  if(currentStep === 6) generateCVPreview();
}

function goToPreviousStep() {
  const currentDiv = document.getElementById(`step-${currentStep}`);
  if (currentDiv) currentDiv.style.display = 'none';
  const currentBar = document.getElementById(`progress-${currentStep}`);
  if(currentBar){
    currentBar.classList.remove("bg-active","bg-complete");
    currentBar.classList.add("bg-bp");
  }
  currentStep--;
  const prevDiv = document.getElementById(`step-${currentStep}`);
  if(prevDiv) prevDiv.style.display = 'block';
  const prevBar = document.getElementById(`progress-${currentStep}`);
  if(prevBar){
    prevBar.classList.remove("bg-bp","bg-complete");
    prevBar.classList.add("bg-active");
  }
  localStorage.setItem("cvCurrentStep", currentStep);

  if(currentStep===6) generateCVPreview();
}

// ---------------- Contact Info ----------------
function saveContactInfo(){
  ["name","lastname","email","phone","zip","city"].forEach(id=>{
    localStorage.setItem(id, document.getElementById(id).value.trim());
  });
}

// ---------------- Education ----------------
function saveEducation() {
  const container = document.querySelector("#educationEntries");
  const formGroups = container.querySelectorAll(".form-container");
  const tableBody = document.querySelector("#savedTable tbody");
  let rowAdded = false;
  // Remove placeholder if exists
  const placeholder = tableBody.querySelector(".placeholder-row");
  if(placeholder) placeholder.remove();

  formGroups.forEach(group=>{
    const year = group.querySelector(".year-select")?.value || "";
    const obtained = group.querySelector('input[name="obtained[]"]')?.value || "";
    const total = group.querySelector('input[name="total[]"]')?.value || "";
    const percent = group.querySelector('input[name="percent[]"]')?.value || "";
    const board = group.querySelector('select[name="board[]"]')?.value || "";
    const fileInput = group.querySelector('input[name="educationFile[]"]');
    const file = fileInput?.files[0];
    const fileHTML = file ? `<a href="${URL.createObjectURL(file)}" target="_blank">${file.name}</a>` : "No file uploaded";

    if(!year || !obtained || !total || !percent || !board) return;

    rowAdded = true;

    if(currentEditRow){
      const cells = currentEditRow.querySelectorAll("td");
      cells[0].textContent = year;
      cells[1].textContent = obtained;
      cells[2].textContent = total;
      cells[3].textContent = percent;
      cells[4].textContent = board;
      cells[5].innerHTML = fileHTML;
      currentEditRow = null;
    }else{
      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${year}</td>
        <td>${obtained}</td>
        <td>${total}</td>
        <td>${percent}</td>
        <td>${board}</td>
        <td>${fileHTML}</td>
        <td>
          <button type="button" class="edit-btn" onclick="editRow(this)">✏️</button>
          <button type="button" class="remove-entry" onclick="removeRow(this)">🗑️</button>
        </td>
      `;
      tableBody.appendChild(row);
    }
  });

  if(!rowAdded){
    const placeholderRow = document.createElement("tr");
    placeholderRow.classList.add("placeholder-row");
    placeholderRow.innerHTML = `<td colspan="7" style="text-align:center;color:#888;font-style:italic;">No education records added yet.</td>`;
    tableBody.appendChild(placeholderRow);
  }

  // Clear form
  formGroups.forEach(group=>{
    group.querySelectorAll('input,select').forEach(f=>{
      if(f.tagName==="SELECT") f.selectedIndex = 0;
      else f.value="";
    });
  });

  saveEducationToStorage();
}

function editRow(btn){
  const row = btn.closest("tr");
  currentEditRow = row;
  const cells = row.querySelectorAll("td");
  const firstForm = document.querySelector("#educationEntries .form-container");
  firstForm.querySelector(".year-select").value = cells[0].textContent;
  firstForm.querySelector('input[name="obtained[]"]').value = cells[1].textContent;
  firstForm.querySelector('input[name="total[]"]').value = cells[2].textContent;
  firstForm.querySelector('input[name="percent[]"]').value = cells[3].textContent;
  firstForm.querySelector('select[name="board[]"]').value = cells[4].textContent;
  firstForm.scrollIntoView({behavior:"smooth"});
}

function removeRow(btn){
  const row = btn.closest("tr");
  row.remove();
  const tableBody = document.querySelector("#savedTable tbody");
  if(!tableBody.querySelectorAll("tr").length){
    const placeholderRow = document.createElement("tr");
    placeholderRow.classList.add("placeholder-row");
    placeholderRow.innerHTML = `<td colspan="7" style="text-align:center;color:#888;font-style:italic;">No education records added yet.</td>`;
    tableBody.appendChild(placeholderRow);
  }
  saveEducationToStorage();
}

function saveEducationToStorage(){
  const rows = document.querySelectorAll("#savedTable tbody tr:not(.placeholder-row)");
  const data = Array.from(rows).map(row=>{
    const cells = row.querySelectorAll("td");
    return {
      year: cells[0].textContent,
      obtained: cells[1].textContent,
      total: cells[2].textContent,
      percent: cells[3].textContent,
      board: cells[4].textContent,
      fileHTML: cells[5].innerHTML
    };
  });
  localStorage.setItem("educationData", JSON.stringify(data));
}

// ---------------- Experience ----------------
function saveExperience() {
  const title = document.getElementById("jobtitle").value.trim();
  const company = document.getElementById("Company").value.trim();
  const location = document.getElementById("location").value.trim();
  const country = document.getElementById("country").value.trim();
  const department = document.getElementById("Department").value.trim();
  const description = document.getElementById("message").value.trim();
  const isCurrent = document.getElementById("checkbox").checked;
  const fileInput = document.getElementById("experienceFile");
  const file = fileInput?.files[0];
  const fileHTML = file ? `<a href="${URL.createObjectURL(file)}" target="_blank">${file.name}</a>` : "No file uploaded";

  const startDate = document.getElementById("start-date").value || "";
  const endDate = document.getElementById("end-date").value || "";

  if(!title || !company || !startDate){
    alert("Please fill required fields: Job Title, Company, Start Date");
    return;
  }

  const table = document.querySelector("#experienceTable tbody");
  const rowHTML = `
    <td>${title}</td>
    <td>${company}</td>
    <td>${location}</td>
    <td>${country}</td>
    <td>${department}</td>
    <td>${startDate}</td>
    <td>${endDate || "-"}</td>
    <td>${isCurrent?"Yes":"No"}</td>
    <td>${description}</td>
    <td>${fileHTML}</td>
    <td>
      <button type="button" onclick="editExperience(this)">✏️</button>
      <button type="button" onclick="removeExperience(this)">🗑️</button>
    </td>
  `;

  if(editingExperienceRow){
    editingExperienceRow.innerHTML = rowHTML;
    editingExperienceRow = null;
  }else{
    const placeholder = table.querySelector(".placeholder-row");
    if(placeholder) placeholder.remove();
    const row = document.createElement("tr");
    row.innerHTML = rowHTML;
    table.appendChild(row);
  }

  // Clear form
  ["jobtitle","Company","location","country","Department","message","experienceFile"].forEach(id=>{
    const el = document.getElementById(id);
    if(el) el.value="";
  });
  document.getElementById("checkbox").checked=false;
  ["start-date","end-date"].forEach(id=>document.getElementById(id).value="");

  saveExperienceToStorage();
}

function editExperience(btn){
  const row = btn.closest("tr");
  editingExperienceRow = row;
  const cells = row.querySelectorAll("td");
  document.getElementById("jobtitle").value = cells[0].textContent;
  document.getElementById("Company").value = cells[1].textContent;
  document.getElementById("location").value = cells[2].textContent;
  document.getElementById("country").value = cells[3].textContent;
  document.getElementById("Department").value = cells[4].textContent;
  document.getElementById("start-date").value = cells[5].textContent;
  document.getElementById("end-date").value = cells[6].textContent!=="-"?cells[6].textContent:"";
  document.getElementById("checkbox").checked = cells[7].textContent==="Yes";
  document.getElementById("message").value = cells[8].textContent;
  row.scrollIntoView({behavior:"smooth"});
}

function removeExperience(btn){
  const row = btn.closest("tr");
  row.remove();
  const table = document.querySelector("#experienceTable tbody");
  if(!table.querySelectorAll("tr").length){
    const placeholderRow = document.createElement("tr");
    placeholderRow.classList.add("placeholder-row");
    placeholderRow.innerHTML = `<td colspan="11" style="text-align:center;color:#888;font-style:italic;">No experience records added yet.</td>`;
    table.appendChild(placeholderRow);
  }
  saveExperienceToStorage();
}

function saveExperienceToStorage(){
  const rows = document.querySelectorAll("#experienceTable tbody tr:not(.placeholder-row)");
  const data = Array.from(rows).map(row=>{
    const cells = row.querySelectorAll("td");
    return {
      title: cells[0].textContent,
      company: cells[1].textContent,
      location: cells[2].textContent,
      country: cells[3].textContent,
      department: cells[4].textContent,
      startDate: cells[5].textContent,
      endDate: cells[6].textContent,
      current: cells[7].textContent,
      description: cells[8].textContent,
      fileHTML: cells[9].innerHTML
    };
  });
  localStorage.setItem("experienceData", JSON.stringify(data));
}

// ---------------- Skills ----------------
let selectedSkills = new Set(JSON.parse(localStorage.getItem("skills")) || []);

function renderSkillTags() {
  const container = document.getElementById("selectedSkills");
  container.innerHTML = "";
  selectedSkills.forEach(skill=>{
    const span = document.createElement("span");
    span.textContent = skill;
    span.classList.add("skill-tag");
    span.onclick = ()=>removeSkill(skill);
    container.appendChild(span);
  });
}

function addSkill(skill){
  if(!selectedSkills.has(skill)){
    selectedSkills.add(skill);
    renderSkillTags();
    saveSkills();
  }
  document.getElementById("skillSearch").value="";
  document.getElementById("skillList").style.display="none";
}

function removeSkill(skill){
  selectedSkills.delete(skill);
  renderSkillTags();
  saveSkills();
}

function saveSkills(){
  localStorage.setItem("skills", JSON.stringify(Array.from(selectedSkills)));
}

document.addEventListener("DOMContentLoaded",()=>{
  // Restore skills
  renderSkillTags();
  // Restore saved education
  const educationData = JSON.parse(localStorage.getItem("educationData")||"[]");
  const tableBody = document.querySelector("#savedTable tbody");
  if(educationData.length){
    tableBody.innerHTML="";
    educationData.forEach(entry=>{
      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${entry.year}</td>
        <td>${entry.obtained}</td>
        <td>${entry.total}</td>
        <td>${entry.percent}</td>
        <td>${entry.board}</td>
        <td>${entry.fileHTML}</td>
        <td>
          <button type="button" class="edit-btn" onclick="editRow(this)">✏️</button>
          <button type="button" class="remove-entry" onclick="removeRow(this)">🗑️</button>
        </td>
      `;
      tableBody.appendChild(row);
    });
  }
  // Restore experience
  const expData = JSON.parse(localStorage.getItem("experienceData")||"[]");
  const expTable = document.querySelector("#experienceTable tbody");
  if(expData.length){
    expTable.innerHTML="";
    expData.forEach(entry=>{
      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${entry.title}</td>
        <td>${entry.company}</td>
        <td>${entry.location}</td>
        <td>${entry.country}</td>
        <td>${entry.department}</td>
        <td>${entry.startDate}</td>
        <td>${entry.endDate||"-"}</td>
        <td>${entry.current}</td>
        <td>${entry.description}</td>
        <td>${entry.fileHTML}</td>
        <td>
          <button type="button" onclick="editExperience(this)">✏️</button>
          <button type="button" onclick="removeExperience(this)">🗑️</button>
        </td>
      `;
      expTable.appendChild(row);
    });
  }
  // Restore contact info
  ["name","lastname","email","phone","zip","city"].forEach(id=>{
    const val = localStorage.getItem(id);
    if(val) document.getElementById(id).value = val;
  });

  // Restore last step
  const lastStep = localStorage.getItem("cvCurrentStep");
  if(lastStep){
    document.querySelectorAll("[id^=step-]").forEach(div=>div.style.display="none");
    currentStep = parseInt(lastStep);
    const stepDiv = document.getElementById(`step-${currentStep}`);
    if(stepDiv) stepDiv.style.display="block";
  }
});

// ---------------- CV Preview ----------------
function generateCVPreview(){
  saveContactInfo();
  const preview = document.getElementById("cvPreview");
  preview.innerHTML = `
    <h2>${localStorage.getItem("name")||""} ${localStorage.getItem("lastname")||""}</h2>
    <p>Email: ${localStorage.getItem("email")||""} | Phone: ${localStorage.getItem("phone")||""} | City: ${localStorage.getItem("city")||""}</p>
    <h3>Education</h3>
    <ul>
      ${JSON.parse(localStorage.getItem("educationData")||"[]").map(e=>`<li>${e.year}: ${e.obtained}/${e.total} (${e.percent}%) - ${e.board}</li>`).join("")}
    </ul>
    <h3>Experience</h3>
    <ul>
      ${JSON.parse(localStorage.getItem("experienceData")||"[]").map(e=>`<li>${e.title} at ${e.company} (${e.startDate} - ${e.endDate||"-"})</li>`).join("")}
    </ul>
    <h3>Skills</h3>
    <p>${Array.from(selectedSkills).join(", ")}</p>
  `;
}

// ---------------- Download PDF ----------------
function downloadCVAsPDF(){
  const element = document.getElementById("cvPreview");
  const opt = { margin: 0.5, filename: 'MyCV.pdf', image: { type: 'jpeg', quality: 0.98 }, html2canvas: { scale: 2 }, jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' } };
  html2pdf().from(element).set(opt).save();
}
</script>
