import path from "path";
import fs from "fs/promises";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const PUBLIC_DIR = path.dirname(__filename);
let pathfile = path.join(PUBLIC_DIR, "globailthreadID.txt");
async function fileReadfunc() {
  try {
    let threadIDfilecon = await fs.readFile(pathfile, "utf-8");
    return threadIDfilecon;
  } catch (error) {
    throw error;
  }
}
fileReadfunc();

async function getNextThreadID() {
  let threadID = await fileReadfunc(); // Await the Promise here
  let numberID = parseFloat(threadID);
  numberID++;
  const dataToWrite = numberID.toString();
  try {
    await fs.writeFile(pathfile, dataToWrite);
    return numberID;
  } catch (error) {
    console.error("Error reading file:", error);
    throw error; // Re-throw the error to be handled by the caller
  }
}

async function getcurrentIDNUmber() {
  try {
    let threadID = await fileReadfunc(); // Await the Promise here
    let numberID = parseFloat(threadID);
    console.log(numberID);
    return numberID;
  } catch (error) {
    console.error("Error reading file:", error);
    throw error; // Re-throw the error to be handled by the caller
  }
}

export const NextthreadID = getNextThreadID;
export const CurrentIDNumber = getcurrentIDNUmber;
