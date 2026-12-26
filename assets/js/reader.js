(async function () {
  const container = document.getElementById("reader-pages");
  const status = document.getElementById("reader-status");
  if (!container || !window.pdfjsLib) {
    if (status) status.textContent = "לא ניתן לטעון את קורא הספרים.";
    return;
  }

  pdfjsLib.GlobalWorkerOptions.workerSrc = "../../assets/vendor/pdfjs/pdf.worker.min.js";

  try {
    const pdf = await pdfjsLib.getDocument(container.dataset.pdf).promise;
    status.textContent = pdf.numPages + " עמודים";

    const renderPage = async (pageNumber, canvas) => {
      if (canvas.dataset.rendered === "yes") return;
      canvas.dataset.rendered = "yes";
      const page = await pdf.getPage(pageNumber);
      const viewport = page.getViewport({ scale: 1.4 });
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      await page.render({ canvasContext: canvas.getContext("2d"), viewport }).promise;
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const canvas = entry.target;
          renderPage(Number(canvas.dataset.page), canvas).catch(() => {
            canvas.dataset.rendered = "no";
          });
        });
      },
      { rootMargin: "800px 0px" }
    );

    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
      const canvas = document.createElement("canvas");
      canvas.dataset.page = String(pageNumber);
      canvas.setAttribute("aria-label", "עמוד " + pageNumber);
      canvas.style.aspectRatio = "724 / 1024";
      container.appendChild(canvas);
      observer.observe(canvas);
    }
  } catch (error) {
    status.textContent = "הספר לא נטען. אפשר לפתוח את קובץ ה-PDF ישירות.";
  }
})();
