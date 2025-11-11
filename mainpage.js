// 1 first fix fornt end look
// 2 check log-in code
// 3 connected to server nodejs backend
// 4 clean and optimize code

const startnewthread = document.getElementById("startnewthread");
const togglePostFormLink = document.getElementById("togglePostFormLink");
const postform = document.getElementById("postform");
const boardElemnet = document.getElementById("board");

/*
const newthread = function name() {
  event.preventDefault();
  const 
};
window.onload(async () => {
  event.preventDefault();
  const URL = "/API/posts?board=main";
  try {
    const boardContent = await fetch(URL, {
      method: "GET",
    });
    console.log(boardContent);
  } catch (error) {
    console.error(error);
    throw error;
  }
});
*/

// make thread making function append every elment to each other and then append it to board div elment
async function postthreads(postsarray) {
  // It's good practice to ensure the parent element exists.

  postsarray.forEach((post) => {
    // Correctly create the main thread container.
    const threadelement = document.createElement("div");
    threadelement.className = "thread";

    // Create the post container.
    const newpostelmentCon = document.createElement("div");
    newpostelmentCon.className = "postContainer opContainer";

    // Create the main post element (the "op" post).
    let threadIDpostOp = document.createElement("div");
    threadIDpostOp.id = post.threadIDNumber;
    threadIDpostOp.className = "post op";

    // Create the span for the hide button. This was in your original HTML
    // but missing from the dynamic code, so I've added it.
    const hideButtonSpan = document.createElement("span");
    hideButtonSpan.id = `sa${post.threadIDNumber}`;
    hideButtonSpan.innerHTML =
      '<img alt="H" class="extButton threadHideButton" data-cmd="hide" data-id="' +
      post.threadIDNumber +
      '" src="/images/post_expand_minus.png" title="Hide thread">';

    // Create the file element container.
    let fileelemntPost = document.createElement("div");
    fileelemntPost.className = "file";
    fileelemntPost.id = `f${post.threadIDNumber}`;

    if (post.DoesFilereal === true) {
      // The "fileText" element comes before the image link in the original HTML.
      let fileTextPost = document.createElement("div");
      fileTextPost.className = "fileText";
      fileTextPost.id = `fT${post.threadIDNumber}`;
      fileTextPost.textContent = `File: imageTID${post.threadIDNumber}${post.MIMEtype}`;
      fileelemntPost.appendChild(fileTextPost);

      // Create the anchor tag for the image link.
      let aimagepost = document.createElement("a");
      aimagepost.className = "fileThumb";
      aimagepost.href = `/database/imageTID${post.threadIDNumber}${post.MIMEtype}`;
      aimagepost.target = "_blank";

      // Create the image element.
      let imagesource = document.createElement("img");
      imagesource.src = `/database/imageTID${post.threadIDNumber}${post.MIMEtype}`;
      imagesource.style = "height: 250px; width: 250px";
      imagesource.loading = "lazy";
      aimagepost.appendChild(imagesource);

      // Append the image link and text to the file element.
      fileelemntPost.appendChild(aimagepost);
    }

    // Create the post info element.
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
    postNumSpan.innerHTML = `<a href="/main-page/thread/${post.threadIDNumber}" title="Link to this post">No.</a><a href="/main-page/thread/${post.threadIDNumber}" title="Reply to this post">${post.threadIDNumber}</a> &nbsp;<span>[<a href="/main-page/thread/${post.threadIDNumber}" class="replylink">Reply</a>]</span>`;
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

    // Create the mobile post link element.
    const mobilePostLink = document.createElement("div");
    mobilePostLink.className = "postLink mobile";
    mobilePostLink.innerHTML = `<span class="info">? Replies / ? Images (this feature is not working for now)</span><a href="/main-page/thread/${post.threadIDNumber}" class="button"> View Thread</a>`;

    const hrbreak = document.createElement("hr");
    const brbreak = document.createElement("br");

    // Append all the main elements to the post in the correct order.
    threadIDpostOp.appendChild(hideButtonSpan);
    threadIDpostOp.appendChild(fileelemntPost);
    threadIDpostOp.appendChild(postInfodesktop);
    threadIDpostOp.appendChild(postMessagequote);

    // Append the post and mobile link to their parent containers.
    newpostelmentCon.appendChild(threadIDpostOp);
    newpostelmentCon.appendChild(mobilePostLink);
    threadelement.appendChild(newpostelmentCon);
    threadelement.appendChild(hrbreak);
    threadelement.appendChild(brbreak);
    // Finally, append the entire thread to the main board element.
    boardElemnet.appendChild(threadelement);
  });
}

document.addEventListener("DOMContentLoaded", async () => {
  const URL = "/API/posts?board=main";
  try {
    const response = await fetch(URL, {
      method: "GET",
    });

    // Check if the request was successful
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const posts = await response.json();
    postthreads(posts);
    // Now you can work with the 'posts' data
    console.log(posts);
  } catch (error) {
    console.error("Could not fetch posts:", error);
  }
});

startnewthread.addEventListener("click", () => {
  togglePostFormLink.style.display = "none";

  // Show the post form
  postform.style.display = "block";
});
postform.addEventListener("submit", async (event) => {
  event.preventDefault();
  const URL = "/API/postthread.js";

  try {
    // Create a new FormData object directly from the form
    const formData = new FormData(postform);

    const res = await fetch(URL, {
      method: "POST",
      body: formData,
    });

    // Process the response from the server
    return res;
  } catch (error) {
    console.error(error);
    throw error;
  }
});

update.addEventListener("click", (event) => {
  event.preventDefault();
  window.location.reload();
});
