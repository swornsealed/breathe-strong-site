// The tester form, shared by the desktop and phone layouts of the homepage.
(() => {
const $ = (s) => document.querySelector(s),
  all = (s) => [...document.querySelectorAll(s)];
const form = $("#tester form"),
  watch = $("#watch"),
  submit = form.querySelector("[type=submit]"),
  statusLine = $("#status");
function updateWatch() {
  const hidden = !watch.value || watch.value === "none";
  $("#extra").hidden = hidden;
  all("#extra input,#extra select").forEach((el) => (el.disabled = hidden));
}
function resetFallback() {
  $("#fallback").hidden = true;
  $("#mail").removeAttribute("href");
  statusLine.textContent = "";
}
watch.onchange = updateWatch;
form.oninput = () => {
  window.bsTyped = true;
  resetFallback();
};
updateWatch();
form.hidden = false;
form.onsubmit = async (event) => {
  event.preventDefault();
  if (submit.disabled) return;
  const data = Object.fromEntries(new FormData(form));
  data.consent = data.consent === "on";
  if (data.website) return;
  resetFallback();
  submit.disabled = true;
  form.inert = true;
  statusLine.textContent = "Sending your request…";
  const controller = new AbortController(),
    timeout = setTimeout(() => controller.abort(), 12000);
  try {
    const response = await fetch("/api/testers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
      signal: controller.signal,
      redirect: "error",
      credentials: "omit",
    });
    if (response.status === 429) {
      statusLine.textContent =
        "Too many attempts. Please wait a minute and try again, or send us an email below.";
      draft(data);
      return;
    }
    if (!response.ok || (await response.json()).accepted !== true)
      throw Error("Unconfirmed");
    $("#done span").textContent = data.firstName.trim();
    $("#done p").textContent =
      "We’ve received your request. When a place is available, we’ll email you an invitation through " +
      (data.platform === "iPhone" ? "Apple TestFlight." : "Google Play.");
    window.bsTyped = false;
    form.reset();
    updateWatch();
    form.hidden = true;
    $("#done").hidden = false;
    $("#done").focus();
  } catch {
    statusLine.textContent =
      "We couldn’t confirm your request. Try again or send us an email below.";
    draft(data);
  } finally {
    clearTimeout(timeout);
    form.inert = false;
    submit.disabled = false;
  }
};
function draft(data) {
  {
    const body = [
      "Hi Craig,",
      "I’d like to test Breathe Strong.",
      "Name: " + data.firstName,
      "Invitation email: " + data.email,
      "Phone: " + data.platform + " " + (data.phoneModel || ""),
      "Watch: " + data.watch + " " + (data.watchModel || ""),
      "Watch testing: " + (data.interest || "—"),
      "I agree to be contacted about testing and have read the privacy policy.",
    ].join("\n");
    $("#mail").href =
      "mailto:hello@breathestrong.com.au?subject=" +
      encodeURIComponent("Breathe Strong tester (" + data.platform + ")") +
      "&body=" +
      encodeURIComponent(body);
    $("#fallback").hidden = false;
  }
}
})();
