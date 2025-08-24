let loggedIn = false;

async function register() {
  const username = document.getElementById("username").value;
  const password = document.getElementById("password").value;

  const res = await fetch("/api/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password })
  });

  const msg = await res.text();
  document.getElementById("authMsg").innerText = msg;
}

async function login() {
  const username = document.getElementById("username").value;
  const password = document.getElementById("password").value;

  const res = await fetch("/api/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password })
  });

  const msg = await res.text();
  document.getElementById("authMsg").innerText = msg;

  if (msg === "Login successful") {
    loggedIn = true;
    document.getElementById("uploadSection").style.display = "block";
  }
}

document.getElementById("uploadForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!loggedIn) return alert("Login first!");

  const fileInput = document.getElementById("fileInput");
  const formData = new FormData();
  formData.append("file", fileInput.files[0]);

  const res = await fetch("/api/upload", { method: "POST", body: formData });
  const data = await res.json();
  alert(data.message);
  getPapers();
});

async function getPapers() {
  const res = await fetch("/api/getPapers");
  const data = await res.json();
  const list = document.getElementById("papers");
  list.innerHTML = "";
  data.forEach(paper => {
    let li = document.createElement("li");
    li.innerHTML = `${paper.title} - <a href="${paper.fileUrl}" target="_blank">Download</a>`;
    list.appendChild(li);
  });
}