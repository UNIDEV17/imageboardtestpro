import fs from "fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as threadID from "./global.js";
const __filename = fileURLToPath(import.meta.url);
const dir = path.dirname(__filename);
// make sure to if statment check for every input for optz
const pathofdatabase = path.join(dir, "database", "database.json");

async function postreply(post, threadreply) {
  try {
    console.log(post, typeof Number(threadreply), Number(threadreply));
    let database = await fs.readFile(pathofdatabase, "utf-8");
    let postsJSON = JSON.parse(database);
    let threadIDNumber = await threadID.NextthreadID();
    let postDateTime = new Date();
    let postDateTimems = Date.now();
    post.postDateTime = postDateTime;
    post.postDateTimems = postDateTimems;
    post.threadIDNumber = threadIDNumber;
    let threadreplyedto = postsJSON.find((replythread) => {
      return replythread.threadIDNumber === Number(threadreply);
    });
    threadreplyedto.replies.push(post);
    const updatedJSOnFileposts = JSON.stringify(postsJSON, null, 2);
    await fs.writeFile(pathofdatabase, updatedJSOnFileposts, "utf-8");
    return;
  } catch (error) {
    console.error(error);
    throw error;
  }
}

export const replyfunc = postreply;
