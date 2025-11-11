const boardElemnet = document.getElementById("board");

let urlpath = window.location.pathname.split("/");
let threadtemplateURL = window.location.pathname;
let threadnumberID = Number(urlpath.filter(Boolean).pop());

async function renderPost(post, ThreadTemplateHTML) {
  try {
    console.log(post, "posting");
    if (!post) {
      return "<h1>404 error page not found</h1>";
    }
    let dynamicHtml = ThreadTemplateHTML.replace(
      /{THREAD_ID}/g,
      post.threadIDNumber || ""
    )

      .replace(/{THREAD_IMAGE}/g, post.urlPath || "")
      .replace(/{THREAD_COMMENT}/g, post.Comment || "")
      .replace(/{THREAD_USERNAME}/g, post.username || "Anonymous")
      .replace(/{THREADIMAGE_SIZE}/g, post.size || "")
      .replace(/{THREAD_UTCTIME}/g, post.postDateTimeUTC || "")
      .replace(/{THREAD_FILENAME}/g, post.filelastname || "")
      .replace(/{THREAD_DATETIME}/g, post.postDateTime || "");
    document.body.innerHTML = dynamicHtml;
    const replybtn = document.getElementById("startnewreply");
    const togglePostFormLink = document.getElementById("togglePostFormLink");
    const replyform = document.getElementById("replyform");
    const textarea = document.getElementById("textarea");
    const postbtn = document.getElementById("postbtn");
    const clasnameregexp = /^replytoT(\d+)/;
    let classnamestr = replybtn.className;
    let matchedstr = classnamestr.match(clasnameregexp);
    const update = document.getElementById("update");
    update.addEventListener("click", (event) => {
      event.preventDefault();
      window.location.reload();
    });

    if (replybtn && replyform && togglePostFormLink) {
      replybtn.addEventListener("click", () => {
        console.log(replybtn);
        togglePostFormLink.style.display = "none";

        replyform.style.display = "block";
        console.log(matchedstr, classnamestr);
        textarea.value = `>>>${matchedstr[1]}` + `\n`;
        textarea.focus();
      });
      replyform.addEventListener("submit", async (event) => {
        event.preventDefault();
        try {
          const URL = `/API/reply`;
          console.log(replyform);
          let replydata = new FormData(replyform);
          let replyJSOBJ = Object.fromEntries(replydata.entries());
          let combainedobj = {
            ...replyJSOBJ,
            OPID: matchedstr[1],
          };

          const res = await fetch(URL, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(combainedobj),
          });
          return res;
        } catch (error) {
          console.error(error);
          throw error;
        }
      });
    } else {
      console.error("renderpost not working ");
    }
    console.log(`DEBUG FRONT END FOR REPLIES FUNCTION`, post.replies);
    repliesPage(post.replies);
    return dynamicHtml;
  } catch (error) {
    console.error(error);
    throw error;
  }
}

function repliesPage(repliesarray) {
  console.log(`DEBUG FRONT END FOR REPLIES FUNCTION`, repliesarray);
  const postContaineropContainer = document.querySelector(
    `.postContainer.opContainer`
  );
  repliesarray.forEach((post) => {
    const postContainerreplyContainer = document.createElement("div");
    postContainerreplyContainer.className = `postContainer replyContainer`;

    const sideArrows = document.createElement("div");
    sideArrows.className = `sideArrows`;

    const postreply = document.createElement("div");
    postreply.className = `post reply`;
    let postInfodesktop = document.createElement("div");
    postInfodesktop.className = "postInfo desktop";
    postInfodesktop.id = `pi${post.threadIDNumber}`;

    // Append the checkbox first.
    let inputcheckboxpostInfo = document.createElement("input");
    inputcheckboxpostInfo.type = "checkbox";
    inputcheckboxpostInfo.name = `${post.threadIDNumber}`;
    inputcheckboxpostInfo.value = "delete";
    postInfodesktop.appendChild(inputcheckboxpostInfo);

    // Add the empty subject span.
    const subjectSpan = document.createElement("span");
    subjectSpan.className = "subject";
    postInfodesktop.appendChild(subjectSpan);

    // Create and append the name block.
    let spannameBlock = document.createElement("span");
    spannameBlock.className = "nameBlock";
    let spanname = document.createElement("span");
    spanname.className = "name";
    spanname.textContent = post.username || "Anonymous";
    spannameBlock.appendChild(spanname);

    // Create and append the ID span.
    let userID = document.createElement("span");
    userID.className = "posteruid id_8qzA7Lz7";
    userID.innerHTML = ` (ID: <span class="hand" title="Highlight posts by this ID" style="background-color: rgb(230, 191, 88); color: black">random</span>) </span>`;
    spannameBlock.appendChild(userID);

    postInfodesktop.appendChild(spannameBlock);

    // Create and append the date/time span (using your example from the original HTML).
    const dateTimeSpan = document.createElement("span");
    dateTimeSpan.setAttribute("data-utc", post.postDateTimeUTC);
    dateTimeSpan.textContent = `${post.postDateTime} `;
    postInfodesktop.appendChild(dateTimeSpan);

    // Create and append the post number/reply links.
    const postNumSpan = document.createElement("span");
    postNumSpan.className = "postNum desktop";
    postNumSpan.innerHTML = `<a href="#" title="Link to this post">No.</a><a href="#" title="Reply to this post">${post.threadIDNumber}</a> &nbsp;<span>[<a href="#" class="replylink">Reply</a>]</span>`;
    postInfodesktop.appendChild(postNumSpan);

    // Create and append the post menu button.
    const postMenuBtn = document.createElement("a");
    postMenuBtn.className = "postMenuBtn";
    postMenuBtn.href = "#";
    postMenuBtn.title = "Post menu";
    postMenuBtn.setAttribute("data-cmd", "post-menu");
    postMenuBtn.textContent = "▶";
    postInfodesktop.appendChild(postMenuBtn);

    // Create the blockquote for the post message.
    let postMessagequote = document.createElement("blockquote");
    postMessagequote.className = "postMessage";
    postMessagequote.id = `m${post.threadIDNumber}`;
    postMessagequote.textContent = post.Comment;

    let breaker = document.createElement("br");

    postreply.appendChild(postInfodesktop);
    postreply.appendChild(postMessagequote);

    postContaineropContainer.appendChild(breaker);
    postContaineropContainer.appendChild(sideArrows);
    postContaineropContainer.appendChild(postreply);
  });
}

async function getpostdata() {
  let currentURL = window.location.pathname;
  let URLAPIreq = currentURL + `$content`;
  console.log(`currentURL: ${currentURL}, URLAPIreq: ${URLAPIreq} `);
  try {
    const req = await fetch(URLAPIreq);
    if (!req) {
      throw new Error(`Response status: ${response.status}`);
    }
    const result = await req.json();
    console.log(result, "result");
    return result;
  } catch (error) {
    console.error(error.message);
  }
}
async function startthepage() {
  try {
    let thread = await getpostdata();
    let template = await fetchTemplate(threadtemplateURL);
    console.log(thread, "thread to renderpost");
    await renderPost(thread, template);
  } catch (error) {
    console.error(error);
    throw error;
  }
}

async function fetchTemplate(threadtemplateURL) {
  console.log("threadtemplateURL", threadtemplateURL);
  // Fetches the raw HTML template string
  const response = await fetch(threadtemplateURL);
  if (!response.ok) {
    throw new Error("Failed to load thread template.");
  }
  return response.text();
}
startthepage();
