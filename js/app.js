let currentProject = null;
let editId = null;

// ---- PIN (kept simple as you asked) ----
const savedPin = localStorage.getItem("pin") || "1234";

function unlock() {
  if (pinInput.value === savedPin) {
    lockScreen.classList.add("hidden");
    app.classList.remove("hidden");
    show(homeScreen);
    loadHome();   // ✅ go to HOME, not old dropdown logic
  } else {
    alert("Wrong PIN");
  }
}

// ---- THEME ----
function toggleTheme() {
  document.body.classList.toggle("dark");
}

// ---- UI HELPERS ----
function show(el) { el.classList.remove("hidden"); }
function hide(el) { el.classList.add("hidden"); }

// ---- NAVIGATION ----
function goHome() {
  hide(projectScreen);
  hide(createProjectScreen);
  show(homeScreen);
  loadHome();
}

function showCreateProject() {
  hide(homeScreen);
  show(createProjectScreen);
}

// ---- PROJECT CREATION ----
function createProject() {
  const p = {
    id: Date.now(),
    name: pname.value.trim(),
    budget: Number(budget.value),
    expenses: []
  };

  if (!p.name || !p.budget) {
    alert("Enter project name and budget");
    return;
  }

  saveProject(p);

  pname.value = "";
  budget.value = "";

  goHome();
}

// ---- HOME SCREEN LOGIC (CARDS) ----
function loadHome() {
  getAllProjects(projects => {
    projectList.innerHTML = "";

    if (!projects || projects.length === 0) {
      show(firstTimeCard);
      hide(projectList);
      hide(newProjectCard);
      return;
    }

    hide(firstTimeCard);
    show(projectList);
    show(newProjectCard);

    projects.forEach(p => {
      const spent = p.expenses.reduce((s, e) => s + e.amount, 0);

      const card = document.createElement("div");
      card.className = "project-card";
      card.innerHTML = `
        <h4>${p.name}</h4>
        <p>Budget: ₹${p.budget}</p>
        <p>Remaining: ₹${p.budget - spent}</p>
      `;
      card.onclick = () => openProject(p.id);

      projectList.appendChild(card);
    });
  });
}

// ---- OPEN PROJECT DASHBOARD ----
function openProject(id) {
  getProject(id, p => {
    currentProject = p;
    projectTitle.innerText = p.name;

    hide(homeScreen);
    hide(createProjectScreen);
    show(projectScreen);

    render();
  });
}

// ---- EXPENSE LOGIC ----
function addOrUpdateExpense() {
  if (!currentProject) return;

  const name = ename.value.trim();
  const amt = Number(amount.value);

  if (!name || !amt) {
    alert("Enter expense name and amount");
    return;
  }

  if (editId) {
    const e = currentProject.expenses.find(x => x.id === editId);
    e.name = name;
    e.amount = amt;
    editId = null;
  } else {
    currentProject.expenses.push({
      id: Date.now(),
      name,
      amount: amt,
      date: new Date().toISOString().slice(0, 10)
    });
  }

  ename.value = "";
  amount.value = "";

  saveProject(currentProject);
  render();
}

function editExpense(id) {
  const e = currentProject.expenses.find(x => x.id === id);
  ename.value = e.name;
  amount.value = e.amount;
  editId = id;
}

function deleteExpense(id) {
  currentProject.expenses =
    currentProject.expenses.filter(e => e.id !== id);

  saveProject(currentProject);
  render();
}

// ---- RENDER PROJECT DASHBOARD ----
function render() {
  if (!currentProject) return;

  list.innerHTML = "";
  daily.innerHTML = "";

  let spent = 0;
  let dailyMap = {};

  currentProject.expenses.forEach(e => {
    spent += e.amount;
    dailyMap[e.date] = (dailyMap[e.date] || 0) + e.amount;

    list.innerHTML += `
      <li>
        ${e.name} - ₹${e.amount}
        <button onclick="editExpense(${e.id})">Edit</button>
        <button onclick="deleteExpense(${e.id})">Delete</button>
      </li>
    `;
  });

  remaining.innerText =
    "Remaining: ₹" + (currentProject.budget - spent);

  Object.keys(dailyMap).forEach(d => {
    daily.innerHTML += `<li>${d} : ₹${dailyMap[d]}</li>`;
  });
}

// ---- BACKUP & RESTORE ----
function exportBackup() {
  getAllProjects(projects => {
    const data = {
      version: 1,
      createdAt: new Date().toISOString(),
      projects
    };

    const blob = new Blob(
      [JSON.stringify(data, null, 2)],
      { type: "application/json" }
    );

    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "trip-expense-backup.json";
    a.click();
  });
}

function importBackup(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(reader.result);

      if (!data.projects || !Array.isArray(data.projects)) {
        alert("Invalid backup file");
        return;
      }

      data.projects.forEach(p => saveProject(p));
      alert("Backup restored successfully");

      goHome();
    } catch (e) {
      alert("Failed to restore backup");
    }
  };

  reader.readAsText(file);
}
