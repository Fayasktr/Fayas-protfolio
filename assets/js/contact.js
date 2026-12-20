// Same browser service, template and field names as the previous contact form.
(() => {
  "use strict";
  const form = document.querySelector("#contact-form");
  const button = form.querySelector("button");
  const status = document.querySelector("#status");
  const fields = Array.from(form.querySelectorAll("input, textarea"));
  const messages = {
    name: "Enter your name.",
    email: "Enter a valid email address.",
    subject: "Enter a subject.",
    message: "Write a message."
  };
  function validate(field) {
    const valid = field.value.trim() !== "" && field.validity.valid;
    document.getElementById(field.id + "-error").textContent = valid ? "" : messages[field.id];
    field.setAttribute("aria-invalid", String(!valid));
    return valid;
  }
  function feedback(message, state = "") {
    status.className = state;
    status.textContent = message;
  }
  for (const field of fields) {
    field.addEventListener("input", () => {
      if (field.getAttribute("aria-invalid") === "true") validate(field);
      if (!button.disabled) feedback("");
    });
  }
  form.noValidate = true;
  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (button.disabled) return;
    feedback("");
    const invalid = fields.filter(field => !validate(field));
    if (invalid.length) {
      invalid[0].focus();
      return;
    }
    const values = Object.fromEntries(fields.map(field => [field.name, field.value.trim()]));
    const params = { from_name:values.name, from_email:values.email, subject:values.subject, message:values.message };
    button.disabled = true;
    for (const field of fields) field.readOnly = true;
    feedback("Sending…");
    try {
      await window.emailjs.send("service_dgsnjao", "template_0un4eqx", params, {publicKey:"m8J9Mh0LiRy5UESG4"});
      form.reset();
      feedback("Thanks! Your message was sent.", "success");
    } catch {
      feedback("Couldn’t send your message. Please try again or use the email link.", "error");
    } finally {
      button.disabled = false;
      for (const field of fields) field.readOnly = false;
    }
  });
  button.disabled = false;
  if (!window.emailjs) feedback("The message service is offline. You can still use the email link.", "error");
})();
