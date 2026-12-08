const dropdowns = document.querySelectorAll('.dropdown');
const defaultNames = [];

function lockButton(i) {
    const btn = dropdowns[i].querySelector('button');
    btn.textContent = defaultNames[i];   // back to "year", "semester"...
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

dropdowns.forEach((dropdown, index) => {
    const btn = dropdown.querySelector('button');
    const menu = dropdown.querySelector('.dropdown-menu');
    defaultNames.push(btn.textContent.trim());

    // Open this menu and close the others
    btn.addEventListener('click', (e) => {
        e.stopPropagation();
        dropdowns.forEach(other => {
            if (other !== dropdown) {
                other.querySelector('.dropdown-menu').classList.remove('show');
            }
        });
        menu.classList.toggle('show');
    });

    // When an item is picked
    menu.querySelectorAll('li').forEach(item => {
        item.addEventListener('click', () => {
            btn.textContent = item.textContent;
            menu.classList.remove('show');

            // reset every step after this one
            for (let i = index + 1; i < dropdowns.length; i++) {
                lockButton(i);
            }
            // unlock only the next step
            if (index + 1 < dropdowns.length) {
                unlockButton(index + 1);
            }
        });
    });
});

// Close menus when clicking outside
window.addEventListener('click', () => {
    document.querySelectorAll('.dropdown-menu').forEach(menu => {
        menu.classList.remove('show');
    });
});

// Start: only the first button is usable
for (let i = 1; i < dropdowns.length; i++) {
    lockButton(i);
}
