// Texas Driving Log
// script.js

let data = JSON.parse(localStorage.getItem("drivingLogData")) || {};
let currentDriver = null;

// Initialize App
window.onload = function () {

    if (Object.keys(data).length === 0) {
        data["Driver 1"] = [];
    }

    populateDrivers();

    // Build hour dropdowns

    const hoursSelect =
        document.getElementById("editHours");

    for (let i = 0; i <= 12; i++) {
        const option =
            document.createElement("option");

        option.value = i;
        option.textContent = i;

        hoursSelect.appendChild(option);
    }

    clearForm();

};

function formatDuration(hours) {

  const totalMinutes =
    Math.round(hours * 60);

  const hrs =
    Math.floor(totalMinutes / 60);

  const mins =
    totalMinutes % 60;

  return `${hrs}h ${mins}m`;
}

// ---------- DRIVER FUNCTIONS ----------

function populateDrivers() {
    const select = document.getElementById("driverSelect");

    select.innerHTML = "";

    Object.keys(data).forEach(driver => {
        const option = document.createElement("option");
        option.value = driver;
        option.textContent = driver;
        select.appendChild(option);
    });

    currentDriver = select.value;

    renderHistory();
    updateTotals();

    select.addEventListener("change", function () {
        currentDriver = this.value;
        renderHistory();
        updateTotals();
    });
}

function addDriver() {
    const input = document.getElementById("newDriver");

    const name = input.value.trim();

    if (!name) {
        alert("Enter a driver name.");
        return;
    }

    if (data[name]) {
        alert("Driver already exists.");
        return;
    }

    data[name] = [];

    saveData();

    input.value = "";

    populateDrivers();

    document.getElementById("driverSelect").value = name;
    currentDriver = name;

    renderHistory();
    updateTotals();
}

// ---------- ENTRY FUNCTIONS ----------

function addEntry() {
    const dateInput = document.getElementById("date").value;

    if (!dateInput) {
        alert("Please select a date.");
        return;
    }

    const formattedDate = formatDate(dateInput);

    const entry = {
        id: Date.now(),
        date: formattedDate,
        rawDate: dateInput,
        hours: parseInt(document.getElementById("hours").value),
        minutes: parseInt(document.getElementById("minutes").value),
        location: document.getElementById("location").value,
        instructor: document.getElementById("instructor").value,
        night: document.getElementById("night").checked
    };

    data[currentDriver].push(entry);

    saveData();

    renderHistory();
    updateTotals();

    clearForm();
}

function clearForm() {
    document.getElementById("date").value =
    new Date().toISOString().split("T")[0];
    document.getElementById("hours").value = 0;
    document.getElementById("minutes").value = 20;
    document.getElementById("location").value = "City";
    document.getElementById("instructor").value = "Dad";
    document.getElementById("night").checked = false;
}

function saveEdit() {

    const id =
        Number(
            document.getElementById("editId").value
        );

    const entry =
        data[currentDriver].find(
            item => item.id === id
        );

    if (!entry) return;

    entry.rawDate =
        document.getElementById("editDate").value;

    entry.date =
        formatDate(entry.rawDate);

    entry.hours =
        parseInt(
            document.getElementById("editHours").value
        );

    entry.minutes =
        parseInt(
            document.getElementById("editMinutes").value
        );

    entry.location =
        document.getElementById("editLocation").value;

    entry.instructor =
        document.getElementById("editInstructor").value;

    entry.night =
        document.getElementById("editNight").checked;

    saveData();

    renderHistory();
    updateTotals();

    closeModal();
}

function closeModal() {
    document.getElementById("editModal").style.display = "none";
}

function deleteEntry(id) {
    const confirmed = confirm("Delete this driving session?");

    if (!confirmed) return;

    data[currentDriver] = data[currentDriver].filter(
        entry => entry.id !== id
    );

    saveData();

    renderHistory();
    updateTotals();
}

function editEntry(id) {

    const entry = data[currentDriver].find(
        item => item.id === id
    );

    if (!entry) return;

    document.getElementById("editId").value =
        entry.id;

    document.getElementById("editDate").value =
        entry.rawDate;

    document.getElementById("editHours").value =
        entry.hours;

    document.getElementById("editMinutes").value =
        entry.minutes;

    document.getElementById("editLocation").value =
        entry.location;

    document.getElementById("editInstructor").value =
        entry.instructor;

    document.getElementById("editNight").checked =
        entry.night;

    document.getElementById("editModal")
        .style.display = "flex";
}


// ---------- HISTORY ----------

function renderHistory() {
    const tbody = document.getElementById("history");

    tbody.innerHTML = "";

    const entries = [...data[currentDriver]];

    entries.sort((a, b) =>
        new Date(b.rawDate) - new Date(a.rawDate)
    );

    entries.forEach(entry => {
        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${entry.date}</td>
            <td>${entry.hours}h ${entry.minutes}m</td>
            <td>${entry.location}</td>
            <td>${entry.instructor}</td>
            <td>${entry.night ? "Yes" : "No"}</td>
            <td>
                <button onclick="editEntry(${entry.id})">
                    Edit
                </button>

                <button onclick="deleteEntry(${entry.id})">
                    Delete
                </button>
            </td>
        `;

        tbody.appendChild(row);
    });
}

// ---------- TOTALS ----------

function updateTotals() {
    const entries = data[currentDriver];

    let totalHours = 0;
    let nightHours = 0;
    let cityHours = 0;
    let highwayHours = 0;
    let residentialHours = 0;
    let ruralHours = 0;

    entries.forEach(entry => {
        const hours =
            entry.hours +
            entry.minutes / 60;

        totalHours += hours;

        if (entry.night)
            nightHours += hours;

        switch (entry.location) {
            case "City":
                cityHours += hours;
                break;

            case "Highway":
                highwayHours += hours;
                break;

            case "Residential":
                residentialHours += hours;
                break;

            case "Rural":
                ruralHours += hours;
                break;
        }
    });

    document.getElementById(
    "totalProgress"
).value = totalHours;

document.getElementById(
    "nightProgress"
).value = nightHours;

    document.getElementById(
    "totalProgressText"
).innerHTML =
    `${formatDuration(totalHours)} / 50h 0m`;

document.getElementById(
    "nightProgressText"
).innerHTML =
    `${formatDuration(nightHours)} / 10h 0m`;

    const totalPercent =
    Math.min(
        (totalHours / 50) * 100,
        100
    );

const nightPercent =
    Math.min(
        (nightHours / 10) * 100,
        100
    );

    document.getElementById(
    "totalPercent"
).innerHTML =
    `${totalPercent.toFixed(0)}% Complete`;

document.getElementById(
    "nightPercent"
).innerHTML =
    `${nightPercent.toFixed(0)}% Complete`;

    document.getElementById("totalStatus").innerHTML =
    totalHours >= 50
        ? '<span class="complete">✅ Permit Requirement Complete</span>'
        : '';

document.getElementById("nightStatus").innerHTML =
    nightHours >= 10
        ? '<span class="complete">✅ Night Requirement Complete</span>'
        : '';

    document.getElementById("totals").innerHTML = `
        <p><strong>Total Hours:</strong> ${formatDuration(totalHours)}</p>

        <p><strong>Night Hours:</strong> ${formatDuration(nightHours)}</p>

        <p><strong>City Hours:</strong> ${formatDuration(cityHours)}</p>

        <p><strong>Highway Hours:</strong> ${formatDuration(highwayHours)}</p>

        <p><strong>Residential Hours:</strong> ${formatDuration(residentialHours)}</p>

        <p><strong>Rural Hours:</strong> ${formatDuration(ruralHours)}</p>
    `;
}

// ---------- PDF EXPORT ----------

function exportPDF() {
    if (!window.jspdf) {
        alert("jsPDF library not loaded.");
        return;
    }

    const { jsPDF } = window.jspdf;

    const doc = new jsPDF();

    const entries = [...data[currentDriver]];

    entries.sort((a, b) =>
        new Date(a.rawDate) - new Date(b.rawDate)
    );

    let y = 20;

    doc.setFontSize(18);
    doc.text("Texas Learner Driving Log", 10, y);

    y += 10;

    doc.setFontSize(12);
    doc.text(`Driver: ${currentDriver}`, 10, y);

    y += 12;

    doc.text(
        "Date | Duration | Location | Instructor | Night",
        10,
        y
    );

    y += 5;

    doc.line(10, y, 200, y);

    y += 10;

    let total = 0;
    let night = 0;

    entries.forEach(entry => {
        const duration =
            entry.hours +
            entry.minutes / 60;

        total += duration;

        if (entry.night)
            night += duration;

        doc.text(
            `${entry.date} | ${entry.hours}h ${entry.minutes}m | ${entry.location} | ${entry.instructor} | ${
                entry.night ? "Yes" : "No"
            }`,
            10,
            y
        );

        y += 8;

        if (y > 270) {
            doc.addPage();
            y = 20;
        }
    });

    y += 10;

    doc.line(10, y, 200, y);

    y += 10;

    doc.text(
        `Total Hours: ${total.toFixed(2)}`,
        10,
        y
    );

    y += 8;

    doc.text(
        `Night Hours: ${night.toFixed(2)}`,
        10,
        y
    );

    doc.save(
        `${currentDriver.replace(/\s+/g, "_")}_Driving_Log.pdf`
    );
}

// ---------- HELPERS ----------

function formatDate(dateString) {

    const parts =
        dateString.split("-");

    const year =
        parts[0];

    const month =
        parts[1];

    const day =
        parts[2];

    return `${month}/${day}/${year}`;
}

function saveData() {
    localStorage.setItem(
        "drivingLogData",
        JSON.stringify(data)
    );
}
