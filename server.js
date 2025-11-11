import http from "node:http";
import path, { join } from "node:path";
import { createWriteStream } from "fs";
import { readFileSync } from "fs";
import * as fsp from "fs/promises";
import * as sec from "./SEC.js";
import * as save from "./save.js";
import * as threadID from "./global.js";
import Busboy from "busboy";
const HOST = `192.168.1.9`;
const PORT = 3000;
// it appers that my upload file function runs before my text content thread function which makes the threadIDs for images and text content difrrent -SOLVED
// NEEDS to fix asap by making if else to check if there were a file or not and when to increase the globail threadID number -SOLVED
// now after finishing off the posting with a semi-working posting database func -SOLVED
// now i should do an algo that servers that content to poeple dynamicily meaning i should redo all the html and not just static posts
// its should convert the text database to JSON for easy client side display -SOLVED
// needs to work with file images made in dynamic pages and thier names and how to inject thier file path to the html -SOLVED
// then we need reply/thread servering functionality -SOLVED
// last touch with making the replies dynamic and how to request them in JS or should i inject them (ugly) -SOLVED
//fix the final thing with thradjs and add more UI feutuers and such ## now working on it -SOLVED
// after that the site is working just clean up stuff and try it on other meachiens !LAST STEP
import { fileURLToPath } from "node:url";
import { replyfunc } from "./reply.js";

const __filename = fileURLToPath(import.meta.url);
const PUBLIC_DIR = path.dirname(__filename);
const threadRegex = /^\/main-page\/thread\/(\d+)/;
const pathdatabase = path.join(PUBLIC_DIR, "database", "database.json");
const template_thread = path.join(PUBLIC_DIR, "threadview", "threadview.html");
const cachedThreadTemplate = readFileSync(template_thread, "UTF-8");
console.log(PUBLIC_DIR);
// Define MIME types based on file extensions
const mimeTypes = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg", // Explicitly add .jpeg
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
};

const server = http.createServer(async (req, res) => {
  let requestedFilePath;
  console.log(`Incoming request URL: "${req.url}", Method: "${req.method}"`);

  // Handle POST requests to API endpoints first
  if (req.method === "POST") {
    console.log(req.url, "let it be known ");
    if (req.url === "/APIs/loginendpoint.js") {
      let body = "";
      req.on("data", (chunk) => {
        body += chunk.toString();
      });
      req.on("end", () => {
        try {
          const loginData = JSON.parse(body);
          if (loginData && loginData.userstr) {
            const fixeddata = sec.sanitize(loginData.userstr);
            console.log(`--------------API endpoint--------------`);
            console.log(`method: ${req.method}`);
            console.log("Received data:", fixeddata);
            console.log(`----------------------------------------`);
            res.writeHead(200, { "content-type": "text/plain" });
            res.end("Login successful");
          } else {
            res.writeHead(400, { "content-type": "application/json" });
            res.end(JSON.stringify({ error: "Missing 'userstr' in request." }));
          }
        } catch (parseError) {
          res.writeHead(400, { "content-type": "application/json" });
          res.end(JSON.stringify({ error: "Invalid JSON format." }));
        }
      });
      return; // End the function here to prevent further execution
    } else if (req.url === "/API/postthread.js") {
      const busboy = Busboy({ headers: req.headers });
      console.log("Busboy started. Listening for data...");
      let fields = {};
      let tempfilePath = null;
      busboy.on("field", (fieldname, value) => {
        fields[fieldname] = value;
        console.log(`[DEBUG] Received field: ${fieldname} = "${value}"`);
      });

      busboy.on("file", (fieldname, file, info) => {
        const { filename, mimeType } = info;
        console.log(info, "a");
        // let sanitizedFilename = mimeType.match(/\/([^/]+)$/)[1];
        if (filename) {
          const fileExtension = info.mimeType.split("/")[1];
          const tempFileName = `temp-${Date.now()}`;
          // Use an IIFE to handle all async operations and file processing in one block
          try {
            tempfilePath = path.join(
              PUBLIC_DIR,
              "database",
              `${tempFileName}.${fileExtension}`
            );
            let writeStream = createWriteStream(tempfilePath);
            file.pipe(writeStream);

            writeStream.on("finish", () => {
              console.log(`File has been saved to: ${tempfilePath}`);
            });
            file.on("end", () => {
              console.log("File stream has finished processing.");
            });
          } catch (error) {
            console.error("Error during file processing:", error);
            throw error;
          }
        } else {
          file.resume();
          console.log("finished return ");
        }
      }); // This immediately invokes the async function

      busboy.on("finish", async () => {
        console.log("[DEBUG] Finished parsing the form.");
        console.log("All fields received:", fields);
        console.log("working o algx ");
        let threadIDNumber = await threadID.NextthreadID();
        try {
          let MIMEtypeoffile = "";
          let filemediapath = "";
          let size = "";
          let urlPath = "";
          let filelastname = "";
          if (tempfilePath) {
            const finalFileExtension = path.extname(tempfilePath);
            MIMEtypeoffile = finalFileExtension;
            let finialfilepath = path.join(
              PUBLIC_DIR,
              "database",
              "imageTID" + threadIDNumber + finalFileExtension
            );
            filemediapath = finialfilepath;
            fields.DoesFilereal = true;
            await fsp.rename(tempfilePath, finialfilepath);
            console.log("filemediapath in server one", filemediapath);
            urlPath = filemediapath;
            filelastname = filemediapath;
            if (filemediapath && filemediapath.startsWith(PUBLIC_DIR)) {
              urlPath = filemediapath.replace(PUBLIC_DIR, "");
              filelastname = path.basename(filemediapath);
              urlPath = urlPath.replace(/\\/g, "/");
              if (!urlPath.startsWith("/")) {
                urlPath = "/" + urlPath;
              }
            }

            size = await imagedatareader(filemediapath);
          } else {
            fields.DoesFilereal = false;
          }
          console.log("save func has been called ");
          let postDateTime = new Date();
          let postDateTimems = Date.now();

          await save.upload(
            threadIDNumber,
            fields,
            size,
            urlPath,
            filelastname,
            MIMEtypeoffile,
            postDateTime,
            postDateTimems
          );
          // Simulate success response
          res.writeHead(200, { "content-type": "text/plain" });
          res.end("Debug: Data received successfully.");
        } catch (error) {
          console.error("Error during finish processing:", error);
          // Handle error response to client
          res.writeHead(500, { "content-type": "text/plain" });
          res.end("Error processing data.");
        }
      });

      req.pipe(busboy);
      return;
    } else if (req.url === "/API/reply") {
      let body = "";
      req.on("data", (chunk) => {
        body += chunk.toString();
      });
      req.on("end", async () => {
        try {
          const contentType = req.headers["content-type"];
          if (!contentType || !contentType.includes("application/json")) {
            res.writeHead(415, { "Content-Type": "text/plain" });
            return res.end("Unsupported Media Type: Expected application/json");
          }

          let replyinfo = JSON.parse(body);
          replyfunc(replyinfo, replyinfo.OPID);
          console.log(replyinfo);
        } catch (error) {
          console.error(error);
          throw error;
        }
      });
      return;
    }
  }
  // --- Static file handler ---
  // Now, all non-POST requests will be handled as static file requests.

  // Handle specific URL paths

  const match = req.url.match(threadRegex);
  console.log(match, "a", threadRegex, req.url);
  if (match) {
    console.log("did match was called");
    try {
      let threadNumberss = Number(match[1]);
      let jsonfileobj = await fsp.readFile(pathdatabase, "utf-8");
      let posts = JSON.parse(jsonfileobj);
      let reqpost = posts.find((p) => p.threadIDNumber === threadNumberss);
      console.log(reqpost);
      if (!reqpost) {
        // Handle 404 if the post ID exists but the post is not in the data
        res.writeHead(404, { "Content-Type": "text/html" });
        res.end(
          "<h1>404 Not Found</h1><p>The requested thread does not exist.</p>"
        );
        return;
      }
      if (req.url.endsWith("$content")) {
        res.writeHead(200, { "Content-Type": "application/json" });
        let JSONreqbody = JSON.stringify(reqpost);
        res.end(JSONreqbody);
        console.log("$ was called ");
        return;
      }

      let finalthread = cachedThreadTemplate;

      res.writeHead(200, { "content-type": "text/html" });
      res.end(finalthread);
      console.log(`thread number is ${threadNumberss}`);
      return;
    } catch (error) {
      console.error(error);
      throw error;
    }
  } else if (req.url === "/") {
    console.log(req.url, "1");
    requestedFilePath = path.join(PUBLIC_DIR, "main-page/mainpage.html");
  } else if (req.url === "/main-page" || req.url === "/main-page/") {
    requestedFilePath = path.join(PUBLIC_DIR, "main-page/mainpage.html");
    console.log(req.url, "2");
  } else if (req.url === "/API/posts?board=main") {
    console.log(req.url, "3");
    try {
      let jsonfileobj = await fsp.readFile(pathdatabase, "utf-8");
      let posts = JSON.parse(jsonfileobj);
      res.writeHead(200, { "Content-Type": "application/json" });

      // Convert the JavaScript object back to a JSON string and send it
      res.end(JSON.stringify(posts));
    } catch (error) {
      console.error(`Error reading or parsing database file:`, error);
      res.writeHead(500, { "Content-Type": "text/html" });
      res.end(
        "<h1>500 Internal Server Error</h1><p>Could not fetch posts.</p>"
      );
      throw error;
    }
    return;
  } else {
    // This is the key fix: for any other URL, we assume it's a file path.
    // This ensures requestedFilePath is NEVER undefined.
    requestedFilePath = path.join(PUBLIC_DIR, req.url);
  }

  // --- Attempt to serve the file ---
  try {
    const extname = String(path.extname(requestedFilePath)).toLowerCase();
    const contentType = mimeTypes[extname] || "application/octet-stream";
    const data = await fsp.readFile(requestedFilePath);

    res.writeHead(200, { "Content-Type": contentType });
    res.end(data);
  } catch (error) {
    if (error.code === "ENOENT" || error.code === "EISDIR") {
      // The file was not found, or a directory was requested.
      // This is the clean way to handle 404s for any unmatched file.
      console.error(`404 Not Found: ${requestedFilePath}`);
      res.writeHead(404, { "Content-Type": "text/html" });
      res.end(
        "<h1>404 Not Found</h1><p>The requested file could not be found.</p>"
      );
    } else {
      console.error(`500 Internal Server Error: ${requestedFilePath}`, error);
      res.writeHead(500, { "Content-Type": "text/html" });
      res.end(
        "<h1>500 Internal Server Error</h1><p>An unexpected server error occurred.</p>"
      );
    }
  }
});

function threadtemplatemaker(post, threadimage, size, filepathDatabase) {
  try {
    console.log("checking", threadimage);
    if (!post) {
      return "<h1>404 error page not found</h1>";
    }
    let dynamicHtml = cachedThreadTemplate
      .replace(/{THREAD_ID}/g, post.threadIDNumber || "")
      .replace(/{THREAD_IMAGE}/g, threadimage || "")
      .replace(/{THREAD_COMMENT}/g, post.Comment || "")
      .replace(/{THREAD_USERNAME}/g, post.username || "Anonymous")
      .replace(/{THREADIMAGE_SIZE}/g, size || "")
      .replace(/{THREAD_UTCTIME}/g, post.postDateTimeUTC || "")
      .replace(/{THREAD_FILENAME}/g, filepathDatabase || "")
      .replace(/{THREAD_DATETIME}/g, post.postDateTime || "");

    return dynamicHtml;
  } catch (error) {
    console.error(error);
    throw error;
  }
}

async function imagedatareader(threadimageURL) {
  try {
    let metadata = await fsp.stat(threadimageURL);
    let filesize = formatBytes(metadata.size);
    console.log(filesize, "metadata");
    return filesize || "";
  } catch (error) {
    console.error(error);
    throw error;
  }
}
function formatBytes(bytes, decimals = 2) {
  if (bytes === 0) return "0 Bytes";
  // 1024 is used for binary units (KB, MB, GB)
  const k = 1024;

  const dm = decimals < 0 ? 0 : decimals;

  const sizes = ["Bytes", "KB", "MB", "GB", "TB", "PB", "EB", "ZB", "YB"];

  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i];
}

server.listen(PORT, HOST, () => {
  console.log(`Server running at http://${HOST}:${PORT}/`);
  console.log("Press Ctrl+C to stop the server.");
});
