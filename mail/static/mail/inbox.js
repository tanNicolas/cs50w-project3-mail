document.addEventListener("DOMContentLoaded", function () {
  // Use buttons to toggle between views
  document
    .querySelector("#inbox")
    .addEventListener("click", () => load_mailbox("inbox"));
  document
    .querySelector("#sent")
    .addEventListener("click", () => load_mailbox("sent"));
  document
    .querySelector("#archived")
    .addEventListener("click", () => load_mailbox("archive"));
  document.querySelector("#compose").addEventListener("click", compose_email);

  // By default, load the inbox
  load_mailbox("inbox");

  // Add event listener to send mail
  document.querySelector("#compose-form").addEventListener("submit", send_mail);
});

function compose_email() {
  // Show compose view and hide other views
  document.querySelector("#emails-view").style.display = "none";
  document.querySelector("#compose-view").style.display = "block";
  document.querySelector("#mail-view").style.display = "none";

  // Clear out composition fields
  document.querySelector("#compose-recipients").value = "";
  document.querySelector("#compose-subject").value = "";
  document.querySelector("#compose-body").value = "";
}

function load_mailbox(mailbox) {
  // Show the mailbox and hide other views
  document.querySelector("#emails-view").style.display = "block";
  document.querySelector("#compose-view").style.display = "none";
  document.querySelector("#mail-view").style.display = "none";

  // Show the mailbox name
  document.querySelector("#emails-view").innerHTML =
    `<h3>${mailbox.charAt(0).toUpperCase() + mailbox.slice(1)}</h3>`;

  // Display mails
  display_mailbox(mailbox);
}

// Since the distribution code uses snake case i'm keeping it for consistency sake
// Tried to use promises chaining but I find them really hard to read :'(
async function send_mail(event) {
  // To prevent reload when submiting the compose form
  event.preventDefault();

  // Get the values the values of the form
  const recipients = document.querySelector("#compose-recipients").value;
  const subject = document.querySelector("#compose-subject").value;
  const body = document.querySelector("#compose-body").value;

  // Post to send the mail
  const request = await fetch("/emails", {
    method: "POST",
    body: JSON.stringify({
      recipients: recipients,
      subject: subject,
      body: body,
    }),
  });

  // Check and alert if any errors, go to inbox otherwise
  const response = await request.json();
  if (response.error) {
    alert(response.error);
  } else {
    load_mailbox("inbox");
    show_toast("Message sent");
  }
}

function display_mailbox(mailbox) {
  const emails_view = document.querySelector("#emails-view");

  // Used a table just like Gmail does
  mails_table = document.createElement("table");
  mails_table.id = "mails-table";
  emails_view.append(mails_table);

  // Get the mails in that mailbox
  fetch(`/emails/${mailbox}`)
    .then((response) => response.json())
    .then((emails) => {
      emails.forEach((mail) => {
        // Go on and append each mail as a new row to that mails_table
        append_mail_preview(mail, mailbox);
      });
    });
}

function append_mail_preview(mail, mailbox) {
  const mails_table = document.querySelector("#mails-table");

  // Create a new row for mail preview
  const mail_preview = document.createElement("tr");

  // The whole row should be a link to open the mail
  mail_preview.style = "cursor:pointer";
  mail_preview.onclick = () => open_mail(mail.id, mailbox);

  // Style read or unread
  if (mail.read) {
    mail_preview.className = "mail-preview read";
  } else {
    mail_preview.className = "mail-preview";
  }

  // Sender info
  const sender = document.createElement("td");
  sender.textContent = mail.sender;
  sender.className = "sender-preview";
  mail_preview.appendChild(sender);

  // Subject info
  const subject = document.createElement("td");
  subject.textContent = mail.subject;
  subject.className = "subject-preview";
  mail_preview.appendChild(subject);

  // Timestamp info
  const timestamp = document.createElement("td");
  timestamp.textContent = mail.timestamp;
  timestamp.className = "timestamp-preview";
  mail_preview.appendChild(timestamp);

  mails_table.append(mail_preview);
}

async function mark_mail(mailId, mark) {
  const response = await fetch(`/emails/${mailId}`, {
    method: "PUT",
    body: JSON.stringify(mark),
  });
  return response.ok;
}

async function open_mail(mailId, mailbox) {
  // Show the mailview and hide the emails view
  document.querySelector("#emails-view").style.display = "none";
  document.querySelector("#mail-view").style.display = "block";

  // Fetch the mail
  const response = await fetch(`/emails/${mailId}`);
  const email = await response.json();

  // Mark as read if unread
  if (!email.read) {
    await mark_mail(email.id, {
      read: true,
    });
  }

  // Clean mail_view to start over
  const mail_view = document.querySelector("#mail-view");
  mail_view.innerHTML = "";

  // Create the mail upper info and append it to the view
  const mail_info = document.createElement("div");
  const info = [
    `<b>From:</b> ${email.sender}`,
    `<b>To:</b> ${email.recipients.join(", ")}`,
    `<b>Subject:</b> ${email.subject}`,
    `<b>Timestamp:</b> ${email.timestamp}`,
  ];
  mail_info.innerHTML = info.join("<br>");
  mail_view.append(mail_info);

  // Create + add the event listener and append the reply button
  const reply_button = document.createElement("button");
  reply_button.textContent = "Reply";
  reply_button.className = "btn btn-sm btn-outline-primary";
  reply_button.onclick = () => reply(mailId);
  mail_view.append(reply_button);

  // Create the archive button in case of inbox
  if (mailbox == "inbox") {
    const archive_button = document.createElement("button");
    archive_button.textContent = "Archive Mail";
    archive_button.className = "btn btn-sm btn-outline-primary";
    mail_view.append(" ");
    archive_button.addEventListener("click", async function () {
      await mark_mail(mailId, { archived: true });
      load_mailbox("inbox");
    });
    mail_view.append(archive_button);
  }
  // Create the unarchive button in case of archive mailbox
  else if (mailbox == "archive") {
    const unarchive_button = document.createElement("button");
    unarchive_button.textContent = "Unarchive Mail";
    unarchive_button.className = "btn btn-sm btn-outline-primary";
    mail_view.append(" ");
    unarchive_button.addEventListener("click", async function () {
      await mark_mail(mailId, { archived: false });
      load_mailbox("inbox");
    });
    mail_view.append(unarchive_button);
  }

  // Add body content
  mail_view.append(document.createElement("hr"));
  const body_mail = document.createElement("div");
  body_mail.innerHTML = email.body.replace(/\n/g, "<br>");

  mail_view.append(body_mail);
}

async function reply(mailId) {
  // Fetch mail content
  const response = await fetch(`/emails/${mailId}`);
  const email = await response.json();

  compose_email(); // To clear out composition fields
  document.querySelector("#compose-recipients").value = email.sender;

  // Add subject response prefix if necessary
  const prefix = "Re: ";
  if (email.subject.slice(0, 4) != prefix) {
    document.querySelector("#compose-subject").value = prefix + email.subject;
  } else {
    document.querySelector("#compose-subject").value = email.subject;
  }

  // Body prefill
  const preface_response = `On ${email.timestamp} ${email.sender} wrote:\n${email.body}\n`;
  const separator = "_".repeat(60);
  document.querySelector("#compose-body").value =
    `\n\n\n${separator}\n${preface_response}`;

  // So the cursor goes to the start of the textarea the first time is focused
  // The original message will be at the bottom a bit like gmail ux
  let has_been_focused = false;
  document
    .querySelector("#compose-body")
    .addEventListener("click", function () {
      if (!has_been_focused) {
        this.setSelectionRange(0, 0);
        has_been_focused = true;
      }
    });
}

function show_toast(message) {
  const container = document.getElementById("notification-container");
  container.innerHTML = "";
  const toast = document.createElement("div");

  toast.classList.add("toast");
  toast.innerText = message;
  container.appendChild(toast);

  // Trigger the exit animation after 2.7 seconds
  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.maxHeight = "0px";
    toast.style.paddingTop = "0px";
    toast.style.paddingBottom = "0px";

    // Clean up DOM automatically after the 0.3s transition ends
    toast.addEventListener("transitionend", () => toast.remove());
  }, 2700);
}
