// Utility to get form values
function getInputValue(id) {
    const el = document.getElementById(id);
    return el ? el.value : '';
}

// Add Education Row
function addEducationRow() {
    const table = document.getElementById('educationTable');
    const row = table.insertRow(-1);

    row.insertCell(0).innerHTML = getInputValue('degree');
    row.insertCell(1).innerHTML = getInputValue('institution');
    row.insertCell(2).innerHTML = getInputValue('eduYear');
    row.insertCell(3).innerHTML = `<button onclick="editRow(this, 'education')">Edit</button>
                                   <button onclick="deleteRow(this)">Delete</button>`;

    document.getElementById('degree').value = '';
    document.getElementById('institution').value = '';
    document.getElementById('eduYear').value = '';
}

// Add Experience Row
function addExperienceRow() {
    const table = document.getElementById('experienceTable');
    const row = table.insertRow(-1);

    row.insertCell(0).innerHTML = getInputValue('jobTitle');
    row.insertCell(1).innerHTML = getInputValue('company');
    row.insertCell(2).innerHTML = getInputValue('expYear');
    row.insertCell(3).innerHTML = `<button onclick="editRow(this, 'experience')">Edit</button>
                                   <button onclick="deleteRow(this)">Delete</button>`;

    document.getElementById('jobTitle').value = '';
    document.getElementById('company').value = '';
    document.getElementById('expYear').value = '';
}

// Add Certificate Row
function addCertificateRow() {
    const table = document.getElementById('certificateTable');
    const row = table.insertRow(-1);

    row.insertCell(0).innerHTML = getInputValue('certificateName');
    row.insertCell(1).innerHTML = getInputValue('certificateYear');
    row.insertCell(2).innerHTML = `<button onclick="editRow(this, 'certificate')">Edit</button>
                                   <button onclick="deleteRow(this)">Delete</button>`;

    document.getElementById('certificateName').value = '';
    document.getElementById('certificateYear').value = '';
}

// Edit Row
function editRow(btn, type) {
    const row = btn.parentNode.parentNode;
    if (type === 'education') {
        document.getElementById('degree').value = row.cells[0].innerHTML;
        document.getElementById('institution').value = row.cells[1].innerHTML;
        document.getElementById('eduYear').value = row.cells[2].innerHTML;
    } else if (type === 'experience') {
        document.getElementById('jobTitle').value = row.cells[0].innerHTML;
        document.getElementById('company').value = row.cells[1].innerHTML;
        document.getElementById('expYear').value = row.cells[2].innerHTML;
    } else if (type === 'certificate') {
        document.getElementById('certificateName').value = row.cells[0].innerHTML;
        document.getElementById('certificateYear').value = row.cells[1].innerHTML;
    }
    row.parentNode.removeChild(row);
}

// Delete Row
function deleteRow(btn) {
    const row = btn.parentNode.parentNode;
    row.parentNode.removeChild(row);
}

// Get Table Data
function getTableData(tableId) {
    const table = document.getElementById(tableId);
    const data = [];
    for (let i = 1; i < table.rows.length; i++) { // skip header
        const row = table.rows[i];
        const rowData = [];
        for (let j = 0; j < row.cells.length - 1; j++) { // skip action buttons
            rowData.push(row.cells[j].innerHTML);
        }
        data.push(rowData);
    }
    return data;
}

// Generate CV Preview
function generateCVPreview() {
    const name = getInputValue('name');
    const email = getInputValue('email');
    const phone = getInputValue('phone');
    const summary = getInputValue('summary');

    const education = getTableData('educationTable');
    const experience = getTableData('experienceTable');
    const certificates = getTableData('certificateTable');

    let preview = `<h2>${name}</h2>
                   <p>Email: ${email} | Phone: ${phone}</p>
                   <h3>Summary</h3>
                   <p>${summary}</p>
                   <h3>Education</h3>
                   <ul>`;
    education.forEach(edu => {
        preview += `<li>${edu[0]}, ${edu[1]}, ${edu[2]}</li>`;
    });
    preview += `</ul><h3>Experience</h3><ul>`;
    experience.forEach(exp => {
        preview += `<li>${exp[0]}, ${exp[1]}, ${exp[2]}</li>`;
    });
    preview += `</ul><h3>Certificates</h3><ul>`;
    certificates.forEach(cert => {
        preview += `<li>${cert[0]}, ${cert[1]}</li>`;
    });
    preview += `</ul>`;

    document.getElementById('cvPreview').innerHTML = preview;
}

// Attach event listeners if needed
document.getElementById('addEducationBtn')?.addEventListener('click', addEducationRow);
document.getElementById('addExperienceBtn')?.addEventListener('click', addExperienceRow);
document.getElementById('addCertificateBtn')?.addEventListener('click', addCertificateRow);
document.getElementById('generateCVBtn')?.addEventListener('click', generateCVPreview);
