const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = 5000;

if (!fs.existsSync("./uploads")) fs.mkdirSync("./uploads");
if (!fs.existsSync("./users.json")) fs.writeFileSync("./users.json", "[]");
if (!fs.existsSync("./papers.json")) fs.writeFileSync("./papers.json", "[]");

const server = http.createServer((req, res) => {
    if (req.url === "/" || req.url === "/index.html") {
        res.writeHead(200, { "Content-Type": "text/html" });
        res.end(fs.readFileSync("./public/index.html"));
    }
    else if (req.url.endsWith(".css")) {
        res.writeHead(200, { "Content-Type": "text/css" });
        res.end(fs.readFileSync("./public" + req.url));
    }
    else if (req.url.endsWith(".js")) {
        res.writeHead(200, { "Content-Type": "application/javascript" });
        res.end(fs.readFileSync("./public" + req.url));
    }
    else if (req.url.startsWith("/uploads/")) {
        const filePath = "." + req.url;
        fs.readFile(filePath, (err, data) => {
            if (err) {
                res.writeHead(404);
                res.end("File not found");
            } else {
                res.writeHead(200, { "Content-Type": "application/pdf" });
                res.end(data);
            }
        });
    }
    else if (req.url === "/api/getPapers" && req.method === "GET") {
        let papers = JSON.parse(fs.readFileSync("./papers.json", "utf8"));
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify(papers));
    }
    else if (req.url === "/api/register" && req.method === "POST") {
        let body = "";
        req.on("data", chunk => { body += chunk; });
        req.on("end", () => {
            const { username, password } = JSON.parse(body);
            let users = JSON.parse(fs.readFileSync("./users.json"));
            if (users.find(u => u.username === username)) {
                res.writeHead(400);
                res.end("User already exists");
            } else {
                users.push({ username, password });
                fs.writeFileSync("./users.json", JSON.stringify(users, null, 2));
                res.writeHead(200);
                res.end("Registration successful");
            }
        });
    }
    else if (req.url === "/api/login" && req.method === "POST") {
        let body = "";
        req.on("data", chunk => { body += chunk; });
        req.on("end", () => {
            const { username, password } = JSON.parse(body);
            let users = JSON.parse(fs.readFileSync("./users.json"));
            let user = users.find(u => u.username === username && u.password === password);
            if (user) {
                res.writeHead(200);
                res.end("Login successful");
            } else {
                res.writeHead(401);
                res.end("Invalid credentials");
            }
        });
    }
    else if (req.url === "/api/upload" && req.method === "POST") {
        const boundary = req.headers["content-type"].split("boundary=")[1];
        let data = Buffer.alloc(0);

        req.on("data", chunk => { data = Buffer.concat([data, chunk]); });
        req.on("end", () => {
            const parts = data.toString().split(`--${boundary}`);
            const filePart = parts.find(p => p.includes("filename="));

            if (filePart) {
                const match = filePart.match(/filename="(.+)"/);
                const filename = match ? match[1] : "file.pdf";
                const fileContent = filePart.split("\r\n\r\n")[1].split("\r\n------")[0];
                const buffer = Buffer.from(fileContent, "binary");

                fs.writeFileSync(`./uploads/${filename}`, buffer);

                let papers = JSON.parse(fs.readFileSync("./papers.json", "utf8"));
                papers.push({ title: filename, subject: "General", fileUrl: `/uploads/${filename}` });
                fs.writeFileSync("./papers.json", JSON.stringify(papers, null, 2));

                res.writeHead(200, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ message: "Upload successful!" }));
            } else {
                res.writeHead(400);
                res.end("No file found");
            }
        });
    }
    else {
        res.writeHead(404);
        res.end("404 Not Found");
    }
});

server.listen(PORT, () => {
    console.log(`🚀 Server running at http://localhost:${PORT}`);
});