const courses = {
    "Computer Engineering": {
        "3rd year": {
            "fall": [
                {
                    code: "CEN 307",
                    sessions: [
                        { day: "Wednesday", start: "09:00", hours: 3 },
                        { day: "Friday", start: "14:00", hours: 2 }
                    ]
                }
            ],
            "spring": []
        },
        "4th year": {
            "fall": [
                {
                    code: "CEN 403",
                    sessions: [
                        { day: "Monday", start: "12:00", hours: 2 },
                        { day: "Tuesday", start: "12:00", hours: 2 }
                    ]
                }
            ],
            "spring": []
        }
    }
};

const weekDays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
const dropdowns = document.querySelectorAll('.dropdown');
const tableRows = document.querySelectorAll('.table tbody tr');
const defaultNames = [];
const chosen = [];   // remembers what the user picked at each step

// ===== 2. TABLE =====
function prepareTable() {
    // the HTML rows only have the time cell, so we add the 5 day cells
    tableRows.forEach(row => {
        while (row.cells.length < weekDays.length + 1) {
            row.insertCell();
        }
    });
}

function clearTable() {
    tableRows.forEach(row => {
        for (let i = 1; i < row.cells.length; i++) {
            row.cells[i].textContent = '';
        }
    });
}

function addCourseToTable(course) {
    course.sessions.forEach(session => {
        const column = weekDays.indexOf(session.day) + 1;
        const startHour = parseInt(session.start);
        for (let h = 0; h < session.hours; h++) {
            const label = String(startHour + h).padStart(2, '0') + ':00';
            tableRows.forEach(row => {
                if (row.cells[0].textContent.trim() === label) {
                    row.cells[column].textContent = course.code;
                }
            });
        }
    });
}

// ===== 3. BUTTONS =====
function lockButton(i) {
    const btn = dropdowns[i].querySelector('button');
    btn.textContent = defaultNames[i];
    btn.disabled = true;
    btn.style.opacity = '0.4';
    btn.style.cursor = 'not-allowed';
}

function unlockButton(i) {
    const btn = dropdowns[i].querySelector('button');
    btn.disabled = false;
    btn.style.opacity = '1';
    btn.style.cursor = 'pointer';
}

function fillCourses() {
    const menu = dropdowns[3].querySelector('.dropdown-menu');
    menu.innerHTML = '';
    const [dept, year, semester] = chosen;
    const list = courses[dept]?.[year]?.[semester] || [];

    if (list.length === 0) {
        const li = document.createElement('li');
        li.textContent = 'No courses yet';
        menu.appendChild(li);
        return;
    }
    list.forEach(course => {
        const li = document.createElement('li');
        li.textContent = course.code;
        li.addEventListener('click', () => onSelect(3, course.code, course));
        menu.appendChild(li);
    });
}

// ===== 4. THE TRAFFIC OFFICER: runs whenever an item is picked =====
function onSelect(index, text, course) {
    dropdowns[index].querySelector('button').textContent = text;
    dropdowns[index].querySelector('.dropdown-menu').classList.remove('show');
    chosen[index] = text;

    if (index < 3) {
        for (let i = index + 1; i < dropdowns.length; i++) {
            lockButton(i);
        }
        clearTable();
        unlockButton(index + 1);
    }
    if (index === 2) fillCourses();
    if (index === 3 && course) addCourseToTable(course);
}

// ===== 5. SET UP EVERY DROPDOWN =====
dropdowns.forEach((dropdown, index) => {
    const btn = dropdown.querySelector('button');
    const menu = dropdown.querySelector('.dropdown-menu');
    defaultNames.push(btn.textContent.trim());

    btn.addEventListener('click', (e) => {
        e.stopPropagation();
        dropdowns.forEach(other => {
            if (other !== dropdown) {
                other.querySelector('.dropdown-menu').classList.remove('show');
            }
        });
        menu.classList.toggle('show');
    });

    menu.querySelectorAll('li').forEach(item => {
        item.addEventListener('click', () => onSelect(index, item.textContent));
    });
});

window.addEventListener('click', () => {
    document.querySelectorAll('.dropdown-menu').forEach(menu => {
        menu.classList.remove('show');
    });
});

// ===== 6. START =====
prepareTable();
for (let i = 1; i < dropdowns.length; i++) {
    lockButton(i);
}
