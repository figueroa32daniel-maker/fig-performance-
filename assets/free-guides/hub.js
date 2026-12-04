(() => {
  const dialog = document.querySelector("dialog");
  const body = dialog?.querySelector(".dbody");
  if (!dialog || !body) return;

  let opener;

  function render(id, source) {
    const template = document.getElementById(id);
    if (!template) return;
    opener = source;
    body.replaceChildren(template.content.cloneNode(true));
    dialog.showModal();
    body.querySelector("h2")?.focus();
  }

  document.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target : null;
    const preview = target?.closest("[data-preview]");
    const select = target?.closest("[data-select]");

    if (preview) {
      event.preventDefault();
      render(`preview-${preview.dataset.preview}`, preview);
    } else if (select) {
      render(`form-${select.dataset.select}`, select);
    } else if (target?.closest("[data-close]")) {
      dialog.close();
    }
  });

  dialog.addEventListener("close", () => opener?.focus());
})();
