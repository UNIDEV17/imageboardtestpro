import fs from "fs/promises";
import { join } from "node:path";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as reply from "./reply.js";
const __filename = fileURLToPath(import.meta.url);
const dir = path.dirname(__filename);

let regexp = />>>(\d+)/;

const pathdatabase = join(dir, "database", "database.json");
const uploadthread = async function name(
  threadID,
  threaddata,
  size,
  urlPath,
  filelastname,
  MIMEtypeoffile,
  postDateTime,
  postDateTimems
) {
  console.log(`threadID: ${threadID},threaddata: ${threaddata} `);
  try {
    threaddata.threadIDNumber = threadID;
    let jsonfileobj = await fs.readFile(pathdatabase, "utf-8");
    let posts = JSON.parse(jsonfileobj);
    threaddata.replies = [];
    threaddata.MIMEtype = MIMEtypeoffile;
    threaddata.postDateTime = postDateTime;
    threaddata.postDateTimeUTC = postDateTimems;
    threaddata.urlPath = urlPath;
    threaddata.filelastname = filelastname;
    threaddata.size = size;

    let matchstr = threaddata.Comment;
    let match = matchstr.match(regexp);
    let postcontentsendtoreply = threaddata;
    if (match) {
      console.log("calling reply func...");
      console.log(threaddata, match[1]);
      await reply.replyfunc(postcontentsendtoreply, match[1]);
    } else {
      posts.push(threaddata);
      const updatedJSOnFileposts = JSON.stringify(posts, null, 2);
      await fs.writeFile(pathdatabase, updatedJSOnFileposts, "utf-8");
      console.log(typeof threaddata, "save mudule ");
    }
  } catch (error) {
    console.error(error);
    throw error;
  }
};

export const upload = uploadthread;
