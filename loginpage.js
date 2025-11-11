/*
co☺nst fileuploader = document.getElementById("fileuploader");
const showfile = document.getElementById("showfile");
const imageholder = document.getElementById("imageholder");

showfile.addEventListener("click", () => {
  if (fileuploader.files.length === 0) {
    // More reliable check
    console.log("Please choose a file");
  } else {
    const selectedFile = fileuploader.files[0];
    console.log("Selected File:", selectedFile);
    console.log(
      `filename: ${selectedFile.name} \n filesize in KB: ${Math.floor(
        selectedFile.size / 1024
      )} \n filetype: ${selectedFile.type}`
    );

    const reader = new FileReader();

    // **Set up the onload handler FIRST**
    reader.onload = function (event) {
      const filecontent = event.target.result;
      console.log();
      imageholder.src = filecontent; // Set the src of the image element
    };

    reader.onerror = function (event) {
      console.error("Error reading file:", event);
    };

    // **Then, start reading the file**
    reader.readAsDataURL(selectedFile);
  }
});

console.log(window.opener, window.origin);
*/

const betterRe = /^[a-zA-Z0-9.]+@gmail\.com$/;

const username = document.getElementById("username");
const email = document.getElementById("email");
const password = document.getElementById("password"); // Corrected typo
const loginbtn = document.getElementById("login-Btn");
const loginform = document.getElementById("loginform");
const emailregexp = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const hasUpperCase = /[A-Z0-9]/;
const errormassage = document.getElementById("errormassage");
console.log("ohio");

function checkvalidmail(mailstr) {
  let validmail = mailstr.length > 0 && emailregexp.test(mailstr);
  return validmail;
}

function checkpass(passstr) {
  let validpassowrd = passstr.length > 0 && hasUpperCase.test(passstr);
  return validpassowrd;
}

function checkvalidusername(usernamestr) {
  let validname = usernamestr.length > 0;
  return validname;
}

username.addEventListener("change", (event) => {
  let usernameinput = username.value;
  if (checkvalidusername(usernameinput)) {
    console.log(checkvalidusername(usernameinput), usernameinput);
    username.classList.remove("invaildform");
    username.classList.add("vaildform");
  } else {
    errormassage.innerHTML = `the username has to not empty`;
    username.classList.add("invaildform");
  }
});

email.addEventListener("change", (event) => {
  let emailinput = email.value;
  if (checkvalidmail(emailinput)) {
    email.classList.remove("invaildform");
    email.classList.add("vaildform");
  } else {
    errormassage.innerHTML = `the email is wrong, it has to be a vaild email`;
    email.classList.add("invaildform");
  }
});

password.addEventListener("change", (event) => {
  let passwordinput = password.value;
  if (checkpass(passwordinput)) {
    password.classList.remove("invaildform");
    password.classList.add("vaildform");
  } else {
    errormassage.innerHTML = `the password is wrong, it must at least be 8 chars long and has one or more digits or Upper Case letters`;
    password.classList.add("invaildform");
  }
});

async function sendPosttoserver(password, email, username) {
  const URl = "/APIs/loginendpoint.js";

  const data = {
    pass: password,
    mail: email,
    userstr: username,
  };

  try {
    const res = await fetch(URl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });
    return res;
  } catch (error) {
    console.error(error);
    throw error;
  }
}

loginbtn.addEventListener("click", async (event) => {
  // IMPORTANT: Prevent the default form submission immediately.
  event.preventDefault();

  let pass = password.value;
  let mail = email.value;
  let userstr = username.value;

  if (checkpass(pass) && checkvalidmail(mail) && checkvalidusername(userstr)) {
    try {
      const response = await sendPosttoserver(pass, mail, userstr);

      // The code inside this block will only execute after the fetch call completes.
      if (response.ok) {
        console.log("Login successful! Redirecting...");
        window.location.href = "../main-page/mainpage.html"; // Now this is safe
      } else {
        const errorMessage = await response.text();
        errormassage.innerHTML = `Login failed: ${errorMessage}`;
        console.error("Login failed:", errorMessage);
      }
    } catch (error) {
      errormassage.innerHTML = `An unexpected error occurred. Please try again.`;
      console.error("Fetch or parsing error:", error);
    }
  } else {
    // This is for client-side validation failures
    errormassage.innerHTML = `Please check your input fields.`;
  }
});
