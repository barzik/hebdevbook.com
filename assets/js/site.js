const toggle = document.querySelector(".nav-toggle");
const nav = document.querySelector(".site-nav");

if (toggle && nav) {
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(open));
  });
}

async function savePdf(url, filename) {
  const response = await fetch(url);
  if (!response.ok) throw new Error("download failed");
  const blob = await response.blob();
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = filename || "book.pdf";
  link.dataset.saving = "yes";
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(objectUrl), 60000);
}

document.addEventListener("click", (event) => {
  const link = event.target.closest("a[download]");
  if (!link || link.dataset.saving === "yes" || link.href.startsWith("blob:")) return;
  event.preventDefault();
  savePdf(link.href, link.getAttribute("download")).catch(() => {
    window.location.href = link.href;
  });
});

const autoDownload = document.querySelector("[data-autodownload]");
if (autoDownload) {
  savePdf(autoDownload.dataset.autodownload, autoDownload.dataset.filename).catch(() => {});
}
