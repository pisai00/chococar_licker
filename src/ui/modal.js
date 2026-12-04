// Generic modal: open from `opener`, close via close buttons, backdrop
// click, or Esc; focus returns to the opener on close.
export function setupModal({ modal, opener, initialFocus, closeButtons = [], onOpen }) {
  const open = () => {
    modal.hidden = false;
    if (onOpen) onOpen();
    initialFocus.focus();
  };
  const close = () => {
    if (modal.hidden) return;
    modal.hidden = true;
    opener.focus();
  };

  opener.addEventListener("click", open);
  closeButtons.forEach((btn) => btn.addEventListener("click", close));
  modal.addEventListener("click", (e) => {
    if (e.target === modal) close();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") close();
  });

  return { open, close, isOpen: () => !modal.hidden };
}
