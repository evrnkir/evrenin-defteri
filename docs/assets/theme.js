try {
  if (localStorage.getItem("evren-tema") === "gece") document.documentElement.dataset.theme = "dark";
} catch { /* Depolama izni olmadan da açık tema kullanılabilir. */ }
