document.addEventListener('DOMContentLoaded', function () {

  // Use buttons to toggle between views
  document.querySelector('#inbox').addEventListener('click', () => load_mailbox('inbox'));
  document.querySelector('#sent').addEventListener('click', () => load_mailbox('sent'));
  document.querySelector('#archived').addEventListener('click', () => load_mailbox('archive'));
  document.querySelector('#compose').addEventListener('click', compose_email);

  // By default, load the inbox
  load_mailbox('inbox');

  // Send email
  document.querySelector('#compose-form').addEventListener('submit', send_mail);
});

function compose_email() {
  // Remove mails previews
  // remove_mails_preview();

  // Show compose view and hide other views
  document.querySelector('#emails-view').style.display = 'none';
  document.querySelector('#compose-view').style.display = 'block';
  document.querySelector('#mail-view').style.display = 'none';

  // Clear out composition fields
  document.querySelector('#compose-recipients').value = '';
  document.querySelector('#compose-subject').value = '';
  document.querySelector('#compose-body').value = '';
}

function load_mailbox(mailbox) {

  // Show the mailbox and hide other views
  document.querySelector('#emails-view').style.display = 'block';
  document.querySelector('#compose-view').style.display = 'none';
  document.querySelector('#mail-view').style.display = 'none';


  // Show the mailbox name
  document.querySelector('#emails-view').innerHTML = `<h3>${mailbox.charAt(0).toUpperCase() + mailbox.slice(1)}</h3>`;

  // Display mails
  display_mails(mailbox);
}

function send_mail(event) {
  event.preventDefault();
  const recipients = document.querySelector('#compose-recipients').value;
  const subject = document.querySelector('#compose-subject').value;
  const body = document.querySelector('#compose-body').value;
  fetch('/emails', {
    method: 'POST',
    body: JSON.stringify({
      recipients: recipients,
      subject: subject,
      body: body
    })
  })
    .then(response => {
      // console.log(response.status);
      return response.json();
    })
    .then(result => {
      // console.log(result);
      if (result.error) {
        alert(result.error);
      }
      else {
        load_mailbox("inbox");
      }
    })
    .catch(error => alert(error))
}

function remove_mails_preview() {
  const mailsTable = document.querySelector("#mails-table");
  if (mailsTable) {
    mailsTable.remove();
  }
}

function display_mails(mailbox) {
  // remove_mails_preview();
  const emailsView = document.querySelector("#emails-view");
  mailsTable = document.createElement("table");
  mailsTable.id = "mails-table";
  emailsView.append(mailsTable);
  fetch(`/emails/${mailbox}`)
    .then(response => response.json())
    .then(emails => {
      console.log("Printing emails");
      console.log(emails);
      emails.forEach((mail) => {
        append_mail(mail, mailbox);
      })
    });
}

function append_mail(mail, mailbox) {
  const mailsTable = document.querySelector("#mails-table");
  const mailPreview = document.createElement("tr");
  mailPreview.style = "cursor:pointer";
  mailPreview.onclick = () => openMail(mail.id, mailbox)
  if (mail.read) {
    mailPreview.className = "mail-preview read"
  }
  else {
    mailPreview.className = "mail-preview";
  }

  const sender = document.createElement("td");
  sender.textContent = mail.sender;
  sender.className = "sender-preview";
  mailPreview.appendChild(sender);

  const subject = document.createElement("td");
  subject.textContent = mail.subject;
  subject.className = "subject-preview";
  mailPreview.appendChild(subject);

  const timestamp = document.createElement("td");
  timestamp.textContent = mail.timestamp;
  timestamp.className = "timestamp-preview";
  mailPreview.appendChild(timestamp);

  mailsTable.append(mailPreview);
}

async function markMail(mailId, mark) {
  const response = await fetch(`/emails/${mailId}`, {
    method: 'PUT',
    body: JSON.stringify(mark)
  })
  return response.ok;
}

async function openMail(mailId, mailbox) {
  const response = await fetch(`/emails/${mailId}`)
  const email = await response.json();
  console.log(email);
  // remove_mails_preview();
  document.querySelector('#emails-view').style.display = 'none';
  document.querySelector("#mail-view").style.display = "block";
  const mailView = document.querySelector("#mail-view");
  mailView.innerHTML = "";
  const mailInfo = document.createElement("div");

  const info = [
    `<b>From:</b> ${email.sender}`,
    `<b>To:</b> ${email.recipients.join(", ")}`,
    `<b>Subject:</b> ${email.subject}`,
    `<b>Timestamp:</b> ${email.timestamp}`,
  ]
  mailInfo.innerHTML = info.join("<br>");
  mailView.append(mailInfo);

  const replyButton = document.createElement("button");
  replyButton.textContent = "Reply";
  replyButton.className = "btn btn-sm btn-outline-primary";
  replyButton.onclick = () => reply(mailId);
  mailView.append(replyButton);

  if (mailbox == "inbox") {
    const archiveButton = document.createElement("button");
    archiveButton.textContent = "Archive Mail";
    archiveButton.className = "btn btn-sm btn-outline-primary";
    mailView.append(" ");
    archiveButton.addEventListener("click", async function () {
      await markMail(mailId, { archived: true });
      load_mailbox("inbox");
    })
    mailView.append(archiveButton);
  }
  else if (mailbox == "archive") {
    const unarchiveButton = document.createElement("button");
    unarchiveButton.textContent = "Unarchive Mail";
    unarchiveButton.className = "btn btn-sm btn-outline-primary";
    mailView.append(" ");
    unarchiveButton.addEventListener("click", async function () {
      await markMail(mailId, { archived: false });
      load_mailbox("inbox");
    })
    mailView.append(unarchiveButton);
  }

  mailView.append(document.createElement("hr"));

  const bodyMail = document.createElement("div");
  bodyMail.textContent = email.body;

  mailView.append(bodyMail);

  if (!email.read) {
    await markMail(email.id, {
      read: true
    });
  }
}

async function reply(mailId) {
  const response = await fetch(`/emails/${mailId}`)
  const email = await response.json();
  compose_email();
  document.querySelector('#compose-recipients').value = email.sender;
  const prefix = "Re: ";
  if (email.subject.slice(0, 4) != prefix) {
    document.querySelector('#compose-subject').value = prefix + email.subject;
  }
  else {
    document.querySelector('#compose-subject').value = email.subject;
  }
  document.querySelector('#compose-body').value = `On ${email.timestamp} ${email.sender} wrote: ${email.body}\n`;
}