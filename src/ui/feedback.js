// Toast notifications and Chococar's speech bubble.
import { dom } from "./dom.js";

export function showToast(text) {
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = text;
  dom.toastContainer.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

export function setSpeech(text) {
  dom.speech.textContent = text;
  dom.speech.classList.remove("pop");
  void dom.speech.offsetWidth; // restart the pop animation
  dom.speech.classList.add("pop");
}
