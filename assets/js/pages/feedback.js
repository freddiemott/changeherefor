// Feedback form. Messages go to the site's own database and show on the private stats page.
import { play } from "../core/sound.js";

const f = document.getElementById("feedback"), text = document.getElementById("fbtext"), msg = document.getElementById("fbmsg");
const page = new URLSearchParams(location.search).get("from") || "";
const count = () => document.getElementById("fbcount").textContent = 500 - text.value.length;
text.oninput = count; count();
f.onsubmit = async e => {
  e.preventDefault();
  if (!text.value.trim()) return;
  const b = f.querySelector("button");
  b.disabled = true; msg.className = "fb"; msg.textContent = "Sending…";
  try {
    const r = await fetch("/api/feedback", { method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ text: text.value, page, website: f.elements.website.value }) });
    if (!r.ok) throw r.status;
    play("operator");
    f.innerHTML = `<div class="panel fbdone"><img src="assets/img/px/badge-operator.png" alt="" width="32" height="32"><p><b>Got it, thank you.</b><br>The mouse has taken it down the tunnel.</p></div><a class="btn primary" href="index.html">Back to The Commute</a>`;
  } catch (s) {
    b.disabled = false; msg.className = "fb bad";
    msg.textContent = s === 429 ? "We've had a lot of messages today. Please try again tomorrow." : "That didn't send. Your message is still here, so try again in a minute.";
  }
};
