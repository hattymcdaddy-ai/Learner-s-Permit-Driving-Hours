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
};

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
    document.getElementById("date").value = "";
    document.getElementById("hours").value = 0;
    document.getElementById("minutes").value = 0;
    document.getElementById("location").selectedIndex = 0;
    document.getElementById("instructor").selectedIndex = 0;
    document.getElementById("night").checked = false;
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

    const newDate = prompt(
        "Date (YYYY-MM-DD)",
        entry.rawDate
    );

    if (newDate === null) return;

    const newHours = prompt(
        "Hours",
        entry.hours
    );

    if (newHours === null) return;

    const newMinutes = prompt(
        "Minutes",
        entry.minutes
    );

    if (newMinutes === null) return;

    const newLocation = prompt(
        "Location (Residential, City, Highway, Rural)",
        entry.location
    );

    if (newLocation === null) return;

    const night = confirm(
        "Is this night driving?\n\nOK = Yes\nCancel = No"
    );

    entry.rawDate = newDate;
    entry.date = formatDate(newDate);
    entry.hours = parseInt(newHours);
    entry.minutes = parseInt(newMinutes);
    entry.location = newLocation;
    entry.night = night;

    saveData();

    renderHistory();
    updateTotals();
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

    document.getElementById("totals").innerHTML = `
        <p><strong>Total Hours:</strong> ${totalHours.toFixed(2)}</p>

        <p><strong>Night Hours:</strong> ${nightHours.toFixed(2)}</p>

        <p><strong>City Hours:</strong> ${cityHours.toFixed(2)}</p>

        <p><strong>Highway Hours:</strong> ${highwayHours.toFixed(2)}</p>

        <p><strong>Residential Hours:</strong> ${residentialHours.toFixed(2)}</p>

        <p><strong>Rural Hours:</strong> ${ruralHours.toFixed(2)}</p>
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
    const date = new Date(dateString);

    const month = String(
        date.getMonth() + 1
    ).padStart(2, "0");

    const day = String(
        date.getDate()
    ).padStart(2, "0");

    const year = date.getFullYear();

    return `${month}/${day}/${year}`;
}

function saveData() {
    localStorage.setItem(
        "drivingLogData",
        JSON.stringify(data)
    );
}
