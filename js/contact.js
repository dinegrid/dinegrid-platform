export function contact() {
  const dialog = document.querySelector("dialog"),
    form = dialog.querySelector("form"),
    out = form.querySelector("output"),
    field = form.querySelector("#brief");
  const note = out.textContent;
  function reset() {
    out.textContent = note;
    field.hidden = true;
  }
  document.querySelectorAll("[data-talk]").forEach(
    (b) =>
      (b.onclick = () => {
        reset();
        form.elements.Plan.value = b.dataset.talk || "Help me choose";
        dialog.showModal();
      }),
  );
  dialog.querySelector(".close").onclick = () => dialog.close();
  dialog.onclick = (e) => {
    if (e.target === dialog) {
      const r = dialog.getBoundingClientRect();
      if (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      )
        dialog.close();
    }
  };
  form.oninput = reset;
  const brief = () =>
    "Hello DineGrid, I’d like a café website preview and quote.\n\n" +
    Array.from(new FormData(form), ([k, v]) => k + " — " + v.trim()).join("\n");
  form.onsubmit = (e) => {
    e.preventDefault();
    location.href =
      "mailto:dinegridsupport@gmail.com?subject=DineGrid%20website%20enquiry&body=" +
      encodeURIComponent(brief());
  };
  form.querySelector("#copy").onclick = async () => {
    if (!form.reportValidity()) return;
    try {
      await navigator.clipboard.writeText(brief());
      out.textContent = "Brief copied. Email it to dinegridsupport@gmail.com.";
    } catch {
      field.hidden = false;
      field.value = brief();
      field.select();
      out.textContent = "Copy the selected text and email dinegridsupport@gmail.com.";
    }
  };
}
