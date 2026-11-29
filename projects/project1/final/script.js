// Student Registration System - complete browser-side project.
const STORAGE_KEY = "studentRegistrationSystem";
let students = loadStudents();
let editingId = null;

const form = document.getElementById("studentForm");
const tableBody = document.querySelector("#studentsTable tbody");

function loadStudents() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error("Could not load saved students:", error);
    return [];
  }
}

function saveStudents() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
}

function showToast(message, type = "success") {
  const toast = document.getElementById("appToast");
  toast.className = "toast text-bg-" + type + " border-0";
  toast.querySelector(".toast-body").textContent = message;
  bootstrap.Toast.getOrCreateInstance(toast).show();
}

function setFieldError(id, message) {
  const input = document.getElementById(id);
  input.classList.toggle("is-invalid", Boolean(message));
  const feedback = input.nextElementSibling;
  if (feedback && feedback.classList.contains("invalid-feedback")) feedback.textContent = message;
  return !message;
}

function getStudentFromForm() {
  return {
    id: editingId || crypto.randomUUID(),
    fullName: document.getElementById("fullName").value.trim(),
    rollNumber: document.getElementById("rollNumber").value.trim(),
    email: document.getElementById("email").value.trim(),
    phone: document.getElementById("phone").value.trim(),
    dob: document.getElementById("dob").value,
    course: document.getElementById("course").value,
    gender: document.querySelector('input[name="gender"]:checked')?.value || "",
    hobbies: Array.from(document.querySelectorAll('input[name="hobbies"]:checked')).map(input => input.value),
    address: document.getElementById("address").value.trim()
  };
}

function validateStudent(student) {
  let valid = true;
  ["fullName", "rollNumber", "email", "phone", "dob", "course"].forEach(id => {
    valid = setFieldError(id, "") && valid;
  });

  if (!student.fullName) valid = setFieldError("fullName", "Full name is required.") && valid;
  if (!student.rollNumber) valid = setFieldError("rollNumber", "Roll number is required.") && valid;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(student.email)) valid = setFieldError("email", "Enter a valid email.") && valid;
  if (!/^\d{10}$/.test(student.phone)) valid = setFieldError("phone", "Enter exactly 10 digits.") && valid;

  const birthDate = new Date(student.dob);
  let age = Number.isNaN(birthDate.getTime()) ? -1 : new Date().getFullYear() - birthDate.getFullYear();
  if (birthDate > new Date()) age = -1;
  if (age < 5 || age > 100) valid = setFieldError("dob", "Enter a valid date of birth.") && valid;
  if (!student.course) valid = setFieldError("course", "Select a course.") && valid;
  if (!student.gender) valid = false;

  const duplicate = students.some(item => item.id !== editingId &&
    item.rollNumber.trim().toLowerCase() === student.rollNumber.toLowerCase());
  if (duplicate) valid = setFieldError("rollNumber", "This roll number already exists.") && valid;
  return valid;
}

function getVisibleStudents() {
  const query = document.getElementById("searchInput").value.trim().toLowerCase();
  const course = document.getElementById("courseFilter").value;
  const sortField = document.getElementById("sortSelect").value;
  return students
    .filter(student => {
      const matchesText = student.fullName.toLowerCase().includes(query) ||
        student.rollNumber.toLowerCase().includes(query);
      return matchesText && (!course || student.course === course);
    })
    .sort((a, b) => String(a[sortField]).localeCompare(String(b[sortField]), undefined, { numeric: true }));
}

function renderStudents() {
  const visible = getVisibleStudents();
  tableBody.replaceChildren();
  visible.forEach(student => {
    const row = document.createElement("tr");
    row.innerHTML = "<td>" + escapeHtml(student.fullName) + "</td>" +
      "<td>" + escapeHtml(student.rollNumber) + "</td>" +
      "<td>" + escapeHtml(student.course) + "</td>";
    const actions = document.createElement("td");
    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.className = "btn btn-sm btn-outline-primary me-1";
    editButton.innerHTML = '<i class="bi bi-pencil"></i>';
    editButton.setAttribute("aria-label", "Edit " + student.fullName);
    editButton.onclick = () => openEditModal(student);
    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "btn btn-sm btn-outline-danger";
    deleteButton.innerHTML = '<i class="bi bi-trash"></i>';
    deleteButton.setAttribute("aria-label", "Delete " + student.fullName);
    deleteButton.onclick = () => deleteStudent(student.id);
    actions.append(editButton, deleteButton);
    row.append(actions);
    tableBody.append(row);
  });
  document.getElementById("studentCount").textContent = "Total: " + visible.length;
}

function escapeHtml(value) {
  const element = document.createElement("span");
  element.textContent = String(value);
  return element.innerHTML;
}

function deleteStudent(id) {
  const student = students.find(item => item.id === id);
  if (!student || !confirm("Delete " + student.fullName + "?")) return;
  students = students.filter(item => item.id !== id);
  saveStudents();
  renderStudents();
  showToast("Student deleted.", "danger");
}

function openEditModal(student) {
  editingId = student.id;
  document.getElementById("editName").value = student.fullName;
  document.getElementById("editRoll").value = student.rollNumber;
  document.getElementById("editCourse").value = student.course;
  bootstrap.Modal.getOrCreateInstance(document.getElementById("editModal")).show();
}

form.addEventListener("submit", event => {
  event.preventDefault();
  const student = getStudentFromForm();
  if (!validateStudent(student)) return;
  const wasEditing = Boolean(editingId);
  if (editingId) {
    students = students.map(item => item.id === editingId ? { ...item, ...student } : item);
  } else {
    students.push(student);
  }
  saveStudents();
  form.reset();
  editingId = null;
  document.getElementById("submitButton").innerHTML = '<i class="bi bi-person-plus me-1"></i>Add Student';
  renderStudents();
  showToast(wasEditing ? "Student updated." : "Student added.");
});

document.getElementById("updateButton").addEventListener("click", () => {
  const student = students.find(item => item.id === editingId);
  if (!student) return;
  const fullName = document.getElementById("editName").value.trim();
  const rollNumber = document.getElementById("editRoll").value.trim();
  const course = document.getElementById("editCourse").value;
  if (!fullName || !rollNumber) {
    showToast("Name and roll number are required.", "danger");
    return;
  }
  if (students.some(item => item.id !== editingId && item.rollNumber.toLowerCase() === rollNumber.toLowerCase())) {
    showToast("This roll number already exists.", "danger");
    return;
  }
  students = students.map(item => item.id === editingId ? { ...item, fullName, rollNumber, course } : item);
  editingId = null;
  saveStudents();
  renderStudents();
  bootstrap.Modal.getInstance(document.getElementById("editModal")).hide();
  showToast("Student updated.");
});

document.getElementById("searchInput").addEventListener("input", renderStudents);
document.getElementById("courseFilter").addEventListener("change", renderStudents);
document.getElementById("sortSelect").addEventListener("change", renderStudents);

document.getElementById("clearButton").addEventListener("click", () => {
  if (!students.length || !confirm("Clear all student records?")) return;
  students = [];
  localStorage.removeItem(STORAGE_KEY);
  renderStudents();
  showToast("All student data cleared.", "danger");
});

function escapeCsv(value) {
  const text = String(value ?? "");
  return '"' + text.replace(/"/g, '""') + '"';
}

document.getElementById("exportButton").addEventListener("click", () => {
  const header = ["Full Name", "Roll Number", "Email", "Phone", "DOB", "Course", "Gender"];
  const rows = students.map(student => [
    student.fullName, student.rollNumber, student.email, student.phone,
    student.dob, student.course, student.gender
  ].map(escapeCsv).join(","));
  const csv = [header.map(escapeCsv).join(","), ...rows].join("\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  link.download = "students.csv";
  link.click();
  URL.revokeObjectURL(link.href);
  showToast("CSV export downloaded.");
});

renderStudents();
