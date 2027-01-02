const button = document.getElementById("menu-btn");
const menu = document.getElementById("side-menu");

button.addEventListener("click", function () {
    menu.classList.toggle("open");
});

// ===== SETTINGS =====
const MAX_COURSES = 8;   // the most courses the table can hold

// ===== DATA: the filing cabinet =====
// A course with several groups = several cards with the SAME code,
// each with its own group ("G1", "G2"...).
const courses = {
    "Computer Engineering": {
        "1st year": {
            "fall": [
                {
                    code: "CH101",
                    name: "General Chemistry",
                    group: "G1",
                    sessions: [
                        { day: "Tuesday", start: "14:00", hours: 3 }
                    ]
                },
                {
                    code: "CH101",
                    name: "General Chemistry",
                    group: "G2",
                    sessions: [
                        { day: "Thursday", start: "09:00", hours: 3 }
                    ]
                },
                {
                    code: "MT111",
                    name: "Calculus I",
                    group: "G1",
                    sessions: [
                        { day: "Monday", start: "12:00", hours: 2 },
                        { day: "Tuesday", start: "09:00", hours: 2 }
                    ]
                },
                {
                    code: "MT111",
                    name: "Calculus I",
                    group: "G2",
                    sessions: [
                        {day: "Thursday", start: "12:00", hours: 2},
                        {day: "Friday", start: "13:00", hours: 2}
                    ]
                },
                {
                    code: "PS111",
                    name: "General Physics",
                    group: "G1",
                    sessions: [
                        { day: "Wednesday", start: "09:00", hours: 3 }
                    ]
                },
                {
                    code: "PS111",
                    name: "General Physics",
                    group: "G2",
                    sessions: [
                        { day: "Wednesday", start: "14:00", hours: 3 }
                    ]
                },
                {
                    code: "ENG101",
                    name: "Introduction to Computer",
                    group: "G1",
                    sessions: [
                        { day: "Monday", start: "09:00", hours: 3 }
                    ]
                },
                {
                    code: "ENG101",
                    name: "Introduction to Computer",
                    group: "G2",
                    sessions: [
                        { day: "Wednesday", start: "09:00", hours: 3 }
                    ]
                },
                {
                    code: "ENG103",
                    name: "Computer Aided Design",
                    group: "G1",
                    sessions: [
                        { day: "Monday", start: "14:00", hours: 3 }
                    ]
                },
                {
                    code: "ENG103",
                    name: "Computer Aided Design",
                    group: "G2",
                    sessions: [
                        { day: "Tuesday", start: "11:00", hours: 3 }
                    ]
                }
            ],
            "spring": []
        },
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

// The names in the Department menu
const departments = [
    "Artificial Intelligence Engineering",
    "Automotive Engineering",
    "Civil Engineering",
    "Computer Engineering",
    "Electrical & Electronics Engineering",
    "Energy Systems Engineering",
    "Industrial Engineering",
    "Mechanical Engineering",
    "Quantity Surveying",
    "Software Engineering"
];

let selectedDepartment = null;   // nothing picked yet

const yearNames = ["1st year", "2nd year", "3rd year", "4th year"];
const weekDays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
const tableRows = document.querySelectorAll('.table tbody tr');
const departmentBtn = document.querySelector('.main');
const semesterBtn = document.querySelector('.main2');   // the "Filter" button
const defaultFilterText = semesterBtn ? semesterBtn.textContent : '';

// ===== COLORS: every course on the table gets its own color =====
const blockColors = [
    "#ffd6e0", "#d6f5e3", "#d9e4ff", "#fff1c1", "#e7d9ff",
    "#ffe0c7", "#c8f0f5", "#e2f3c0", "#f3d3f0"
];
const colorMap = {};   // course code -> color number (only for courses on the table)

function assignColor(code) {
    const used = Object.values(colorMap);
    let i = 0;
    while (used.includes(i) && i < blockColors.length - 1) i++;   // first free color
    colorMap[code] = i;
}

function colorFor(code) {
    return colorMap[code] ?? 0;
}

// ===== STYLES for blocks, tabs and the small notice (added by JavaScript) =====
function injectBlockStyle() {
    if (document.getElementById('block-style')) return;
    const style = document.createElement('style');
    style.id = 'block-style';
    style.textContent = `
        .table td.course-cell {
            position: relative;
            padding: 0;
        }
        .cluster {
            position: absolute;
            inset: 2px;
        }
        .course-block {
            position: absolute;
            box-sizing: border-box;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 2px;
            padding: 2px;
            overflow: hidden;
            border-radius: 16px;
            color: #222;
            text-align: center;
            box-shadow: 0 2px 6px rgba(0, 0, 0, 0.12);
            animation: blockIn 0.25s ease;
            transition: transform 0.15s, box-shadow 0.15s;
        }
        .course-block:hover {
            transform: scale(1.04);
            box-shadow: 0 6px 14px rgba(0, 0, 0, 0.2);
        }
        .course-top {
            display: flex;
            align-items: center;
            justify-content: center;
            flex-wrap: wrap;
            gap: 5px;
        }
        .course-code {
            font-weight: bold;
            font-size: 16px;
        }
        .course-group {
            font-size: 11px;
            font-weight: bold;
            padding: 1px 7px;
            border-radius: 999px;
            background: rgba(0, 0, 0, 0.12);
        }
        .course-name {
            font-size: 12px;
            line-height: 1.2;
        }
        .course-details {
            font-size: 11px;
            opacity: 0.75;
        }
        .clash-frame {
            position: absolute;
            inset: -1px;
            border: 1.5px solid #e5484d;
            border-radius: 18px;
            pointer-events: none;
            z-index: 2;
            animation: blink 1s ease-in-out infinite;
        }
        #course-tabs {
            display: flex;
            flex-wrap: wrap;
            gap: 6px;
            box-sizing: border-box;
        }
        .course-tab {
            flex: 1 1 112px;
            max-width: 140px;
            min-width: 0;
            height: 40px;
            box-sizing: border-box;
            padding: 0 6px;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 4px;
            border-radius: 16px 16px 0 0;
            font-weight: bold;
            font-size: 14px;
            color: #222;
            white-space: nowrap;
            animation: blockIn 0.25s ease;
        }
        .tab-g {
            min-width: 24px;
            height: 20px;
            padding: 0 5px;
            border: 1.5px solid transparent;
            border-radius: 999px;
            background: rgba(255, 255, 255, 0.7);
            color: #222;
            font-size: 12px;
            font-weight: bold;
            cursor: pointer;
            transition: background-color 0.2s;
        }
        .tab-g:hover {
            background: white;
        }
        .tab-g.needs-group {
            border-color: #e5484d;   /* thin red frame: a group must be chosen */
        }
        .tab-x {
            width: 20px;
            height: 20px;
            padding: 0;
            border: none;
            border-radius: 50%;
            background: rgba(0, 0, 0, 0.12);
            color: #222;
            font-size: 14px;
            line-height: 1;
            cursor: pointer;
            transition: background-color 0.2s, color 0.2s;
        }
        .tab-x:hover {
            background: #e5484d;
            color: white;
        }
        .notice {
            position: fixed;
            bottom: 24px;
            left: 50%;
            transform: translateX(-50%);
            z-index: 30;
            padding: 12px 22px;
            border-radius: 999px;
            background: #333;
            color: white;
            box-shadow: 0 6px 18px rgba(0, 0, 0, 0.25);
            animation: fadeIn 0.2s ease;
        }
        @keyframes blockIn {
            from { opacity: 0; transform: scale(0.9); }
            to   { opacity: 1; transform: scale(1); }
        }
        @keyframes fadeIn {
            from { opacity: 0; }
            to   { opacity: 1; }
        }
        @keyframes blink {
            0%, 100% { opacity: 1; }
            50%      { opacity: 0.15; }
        }
    `;
    document.head.appendChild(style);
}

function showNotice(text) {
    injectBlockStyle();
    const old = document.getElementById('notice');
    if (old) old.remove();

    const n = document.createElement('div');
    n.id = 'notice';
    n.className = 'notice';
    n.textContent = text;
    document.body.appendChild(n);
    setTimeout(() => n.remove(), 3500);
}

// ===== WHAT IS ON THE TABLE RIGHT NOW =====
// Each entry is one course:  { code, options: [its cards], chosen: the card in use or null }
let shownCourses = [];

function addCourses(list) {
    const skipped = [];
    const pending = [];

    // put the cards of the same course together (they are its groups)
    const byCode = {};
    list.forEach(card => {
        if (!byCode[card.code]) byCode[card.code] = [];
        byCode[card.code].push(card);
    });

    Object.keys(byCode).forEach(code => {
        if (shownCourses.some(e => e.code === code)) return;   // already here
        if (shownCourses.length >= MAX_COURSES) {
            skipped.push(code);
            return;
        }

        const options = byCode[code];
        // one card = nothing to choose. Several cards = the user must pick a group
        const entry = { code, options, chosen: options.length === 1 ? options[0] : null };
        shownCourses.push(entry);
        assignColor(code);
        if (!entry.chosen) pending.push(code);
    });

    refresh();
    if (skipped.length > 0) {
        showNotice("Limit is " + MAX_COURSES + " courses. Not added: " + skipped.join(", "));
    } else if (pending.length > 0) {
        showNotice("Choose a group (press G) for: " + pending.join(", "));
    }
}

function removeCourse(code) {
    shownCourses = shownCourses.filter(e => e.code !== code);
    delete colorMap[code];   // gives the color back
    refresh();
}

function askGroup(entry, anchor) {
    const labels = entry.options.map(card => String(card.group).replace('G', ''));
    showPickMenu("Group", labels, picked => {
        closePickMenu();
        entry.chosen = entry.options[labels.indexOf(picked)];
        refresh();
    }, anchor);
}

function refresh() {
    // the table only draws courses that have a chosen card
    const onTable = shownCourses.filter(e => e.chosen).map(e => e.chosen);
    drawTable(onTable);
    drawTabs();
    updateFilterLock();
}

// ===== THE TABS: sit right on top of the table, same width =====
function getTabsContainer() {
    let box = document.getElementById('course-tabs');
    if (!box) {
        box = document.createElement('div');
        box.id = 'course-tabs';
        const table = document.querySelector('.table table');
        table.parentNode.insertBefore(box, table);   // right on top of the table

        // hide the old static tabs area, if it is still in the HTML
        const old = document.querySelector('.tages');
        if (old) old.style.display = 'none';
    }
    return box;
}

function alignTabs() {
    const box = document.getElementById('course-tabs');
    const table = document.querySelector('.table table');
    if (!box || !table) return;

    box.style.width = table.offsetWidth + 'px';                      // same width as the table
    const gap = parseFloat(getComputedStyle(table).marginTop) || 0;  // the table's top space
    box.style.margin = '0 auto -' + gap + 'px';                      // cancel it, so they touch
}

function drawTabs() {
    injectBlockStyle();
    const box = getTabsContainer();
    box.innerHTML = '';
    box.style.display = shownCourses.length > 0 ? 'flex' : 'none';

    shownCourses.forEach(entry => {
        const tab = document.createElement('div');
        tab.className = 'course-tab';
        tab.style.backgroundColor = blockColors[colorFor(entry.code)];

        const label = document.createElement('span');
        label.textContent = entry.code;
        tab.appendChild(label);

        // a course with several groups gets a G button
        if (entry.options.length > 1) {
            const g = document.createElement('button');
            g.className = 'tab-g' + (entry.chosen ? '' : ' needs-group');
            g.textContent = entry.chosen ? entry.chosen.group : 'G';
            g.title = 'Choose a group';
            g.addEventListener('click', (e) => {
                e.stopPropagation();
                askGroup(entry, g);
            });
            tab.appendChild(g);
        }

        const x = document.createElement('button');
        x.className = 'tab-x';
        x.textContent = '×';
        x.title = 'Remove ' + entry.code;
        x.addEventListener('click', () => removeCourse(entry.code));
        tab.appendChild(x);

        box.appendChild(tab);
    });

    alignTabs();
}

// ===== TABLE: draws the curvy blocks, and the red frame for clashes =====

// Extra details shown under the course name.
// To show a new kind of information: add its field name here,
// then add that field to the course data.
const detailFields = ["lecturer", "room"];

function makeBlock(item, cl) {
    const total = cl.end - cl.start;
    const hours = item.end - item.start;
    const course = item.course;
    const roomy = hours >= 2 && cl.laneCount === 1;   // is there space for more text?

    const block = document.createElement('div');
    block.className = 'course-block';
    block.style.backgroundColor = blockColors[colorFor(course.code)];

    // position inside the cluster, as percentages (minus a small gap)
    block.style.top = 'calc(' + ((item.start - cl.start) / total * 100) + '% + 2px)';
    block.style.height = 'calc(' + (hours / total * 100) + '% - 4px)';
    block.style.left = 'calc(' + (item.lane / cl.laneCount * 100) + '% + 2px)';
    block.style.width = 'calc(' + (100 / cl.laneCount) + '% - 4px)';

    // hovering shows everything, even in small blocks
    const details = detailFields.map(f => course[f]).filter(Boolean).join(' · ');
    block.title = [course.code, course.name, course.group, details].filter(Boolean).join(' · ');

    // line 1: the code and the group badge
    const top = document.createElement('div');
    top.className = 'course-top';

    const code = document.createElement('div');
    code.className = 'course-code';
    code.textContent = course.code;
    top.appendChild(code);

    if (course.group) {
        const group = document.createElement('span');
        group.className = 'course-group';
        group.textContent = course.group;
        top.appendChild(group);
    }
    block.appendChild(top);

    // lines 2 and 3: only when the block is big enough
    if (roomy) {
        if (course.name) {
            const name = document.createElement('div');
            name.className = 'course-name';
            name.textContent = course.name;
            block.appendChild(name);
        }
        if (details) {
            const extra = document.createElement('div');
            extra.className = 'course-details';
            extra.textContent = details;
            block.appendChild(extra);
        }
    }
    return block;
}

function makeCluster(cl) {
    const wrap = document.createElement('div');
    wrap.className = 'cluster';

    cl.items.forEach(item => wrap.appendChild(makeBlock(item, cl)));

    if (cl.items.length > 1) {          // more than one course = a clash
        const frame = document.createElement('div');
        frame.className = 'clash-frame';
        wrap.appendChild(frame);
    }
    return wrap;
}

function drawTable(list) {
    injectBlockStyle();
    const rows = Array.from(tableRows);
    const firstHour = parseInt(rows[0].cells[0].textContent);   // 9 from "09:00-10:00"
    const lastHour = firstHour + rows.length;                    // 17

    // 1. one "item" for every session
    const itemsByDay = weekDays.map(() => []);
    list.forEach(course => {
        course.sessions.forEach(session => {
            const col = weekDays.indexOf(session.day);
            const start = parseInt(session.start);
            if (col < 0 || start < firstHour || start >= lastHour) return;
            const end = Math.min(start + session.hours, lastHour);
            itemsByDay[col].push({ course, start, end });
        });
    });

    // 2. for each day: sessions that overlap in time join the same "cluster"
    const grid = rows.map(() => weekDays.map(() => null));

    itemsByDay.forEach((items, col) => {
        items.sort((a, b) => a.start - b.start);

        const clusters = [];
        let cluster = null;
        items.forEach(item => {
            if (cluster && item.start < cluster.end) {
                cluster.items.push(item);
                cluster.end = Math.max(cluster.end, item.end);
            } else {
                cluster = { start: item.start, end: item.end, items: [item] };
                clusters.push(cluster);
            }
        });

        clusters.forEach(cl => {
            // 3. overlapping items get their own lane, side by side
            const laneEnds = [];
            cl.items.forEach(item => {
                let lane = laneEnds.findIndex(end => end <= item.start);
                if (lane === -1) {
                    lane = laneEnds.length;
                    laneEnds.push(0);
                }
                laneEnds[lane] = item.end;
                item.lane = lane;
            });
            cl.laneCount = laneEnds.length;

            const firstRow = cl.start - firstHour;
            const span = cl.end - cl.start;
            for (let h = 0; h < span; h++) {
                grid[firstRow + h][col] = { cluster: cl, first: h === 0, span };
            }
        });
    });

    // 4. rebuild every row from the grid
    rows.forEach((row, r) => {
        while (row.cells.length > 1) row.deleteCell(1);   // keep only the time cell

        weekDays.forEach((day, c) => {
            const spot = grid[r][c];
            if (spot && !spot.first) return;   // already covered by the cell above

            const td = row.insertCell();
            if (spot) {
                td.rowSpan = spot.span;
                td.className = 'course-cell';
                td.appendChild(makeCluster(spot.cluster));
            }
        });
    });
}

// ===== PICK MENUS (built by JavaScript) =====
function closePickMenu() {
    const old = document.getElementById('pick-menu');
    if (old) old.remove();
}

function injectPickStyle() {
    if (document.getElementById('pick-style')) return;
    const style = document.createElement('style');
    style.id = 'pick-style';
    style.textContent = `
        .pick-menu {
            position: absolute;
            z-index: 20;
            display: flex;
            flex-direction: column;
            gap: 10px;
            width: max-content;
            min-width: 190px;
            max-width: 300px;
            padding: 14px;
            background: white;
            border-radius: 22px;
            box-shadow: 0 8px 24px rgba(0, 0, 0, 0.18);
            animation: pickIn 0.2s ease;
        }
        .pick-title {
            text-align: center;
            font-weight: bold;
            font-size: 18px;
            padding-bottom: 10px;
            border-bottom: 1px solid #e3e3e3;
        }
        .pick-list {
            display: flex;
            flex-direction: column;
            gap: 8px;
            max-height: 320px;
            overflow-y: auto;
            padding: 2px 4px 2px 2px;
        }
        .pick-option {
            border: none;
            border-radius: 999px;
            padding: 12px 16px;
            font-size: 16px;
            cursor: pointer;
            background: #f1f3f5;
            transition: background-color 0.2s, transform 0.15s, color 0.2s;
        }
        .pick-option:hover {
            background: #0dd6e4;
            color: white;
            transform: scale(1.03);
        }
        @keyframes pickIn {
            from { opacity: 0; transform: translateY(-8px); }
            to   { opacity: 1; transform: translateY(0); }
        }
    `;
    document.head.appendChild(style);
}

function showPickMenu(titleText, options, onPick, anchor) {
    closePickMenu();
    injectPickStyle();

    const box = document.createElement('div');
    box.id = 'pick-menu';
    box.className = 'pick-menu';
    box.addEventListener('click', e => e.stopPropagation());

    const title = document.createElement('div');
    title.className = 'pick-title';
    title.textContent = titleText;
    box.appendChild(title);

    const list = document.createElement('div');
    list.className = 'pick-list';
    options.forEach(option => {
        const b = document.createElement('button');
        b.className = 'pick-option';
        b.textContent = option;
        b.addEventListener('click', () => onPick(option));
        list.appendChild(b);
    });
    box.appendChild(list);

    // float right under the button we were given
    const r = anchor.getBoundingClientRect();
    box.style.top = (window.scrollY + r.bottom + 8) + 'px';
    box.style.left = (window.scrollX + r.left) + 'px';
    document.body.appendChild(box);
}

// ===== FILTER BUTTON: faded when it can't be used =====
function lockFilter(reason) {
    semesterBtn.disabled = true;
    semesterBtn.style.opacity = '0.4';
    semesterBtn.style.cursor = 'not-allowed';
    semesterBtn.title = reason;          // shows when you hover over it
}

function unlockFilter() {
    semesterBtn.disabled = false;
    semesterBtn.style.opacity = '1';
    semesterBtn.style.cursor = 'pointer';
    semesterBtn.title = '';
}

function updateFilterLock() {
    if (!selectedDepartment) {
        lockFilter("Pick a department first");
    } else if (shownCourses.length >= MAX_COURSES) {
        lockFilter("The table is full (" + MAX_COURSES + " courses). Remove a course to add more.");
    } else {
        unlockFilter();
    }
}

// ===== THE FLOW: Department, then Year, then Semester, then add to the table =====
function askDepartment() {
    showPickMenu("Department", departments, name => {
        closePickMenu();
        selectedDepartment = name;
        departmentBtn.textContent = name;
        semesterBtn.textContent = defaultFilterText;
        updateFilterLock();
    }, departmentBtn);
}

function askYear() {
    showPickMenu("Year", ["1", "2", "3", "4"], year => askSemester(year), semesterBtn);
}

function askSemester(year) {
    showPickMenu("Semester", ["Fall", "Spring"], semester => {
        closePickMenu();
        showTimetable(year, semester);
    }, semesterBtn);
}

function showTimetable(year, semester) {
    const yearKey = yearNames[Number(year) - 1];
    const list = courses[selectedDepartment]?.[yearKey]?.[semester.toLowerCase()] || [];

    addCourses(list);
    semesterBtn.textContent = defaultFilterText;
}

// ===== START (only on the page that has these buttons) =====
if (departmentBtn && semesterBtn) {
    semesterBtn.style.transition = 'opacity 0.3s';   // smooth fade
    refresh();                                       // draws the empty table and locks Filter

    departmentBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        askDepartment();
    });

    semesterBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        askYear();
    });

    document.addEventListener('click', closePickMenu);   // click outside = close
    window.addEventListener('resize', alignTabs);        // keep the tabs matched to the table
}
