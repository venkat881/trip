
let db;
const req = indexedDB.open("TripExpenseDB", 3);

req.onupgradeneeded = e => {
  db = e.target.result;
  if (!db.objectStoreNames.contains("projects"))
    db.createObjectStore("projects", { keyPath: "id" });
};

req.onsuccess = e => db = e.target.result;

function saveProject(p) {
  const tx = db.transaction("projects", "readwrite");
  tx.objectStore("projects").put(p);
}

function getAllProjects(cb) {
  const tx = db.transaction("projects", "readonly");
  const r = tx.objectStore("projects").getAll();
  r.onsuccess = () => cb(r.result);
}

function getProject(id, cb) {
  const tx = db.transaction("projects", "readonly");
  const r = tx.objectStore("projects").get(id);
  r.onsuccess = () => cb(r.result);
}
