const http = require("node:http");
const path = require("node:path");

const port = 8080;
const host = "localhost";

const dir = __dirname;

const server = http.createServer((req, res) => {
  if (req.url === "/APIs/loginendpoint.js" && req.method === "POST") {
    let body = "";
    req.addListener("data", (chunk) => {
      body += chunk.toString();
    });
    console.log(`--------------API endpoint--------------`);
    console.log(`method: ${req.method}`);
    console.log(`headers: ${req.headers}`);
    console.log(`----------------------------------------`);
    res.writeHead(200, { "content-type": "text/plain" });
    res.end("bye");
  }
});

server.listen(port, host, () => {
  console.log(`u are listing to port ${port}, host ${host}`);
});
