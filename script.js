/* =========================================
   NAEVAN.ZIP — A LITTLE UNIVERSE
   INTERACTION & NAVIGATION
========================================= */


/* 01. ELEMENTS */

const loader = document.querySelector("#loader");
const app = document.querySelector("#app");
const cover = document.querySelector("#cover");
const archive = document.querySelector("#archive");

const pages = [...document.querySelectorAll(".page")];

const lightbox = document.querySelector("#lightbox");
const lightboxImage = document.querySelector("#lightbox-img");

const bootText = document.querySelector("#boot");

let currentPage = 0;
let lastFocusedElement = null;
let indexMenu = null;


/* 02. LOADING SEQUENCE */

const bootMessages = [
  "[ initializing birthday.exe ]",
  "[ locating the birthday human... ]",
  "[ collecting scattered stardust... ]",
  "[ universe successfully generated ]"
];

const LOADING_DURATION = 2800;
const MESSAGE_INTERVAL = 650;

let messageIndex = 0;

function startLoading() {
  let elapsed = 0;

  const bootTimer = setInterval(() => {
    messageIndex++;

    if (messageIndex < bootMessages.length) {
      bootText.textContent = bootMessages[messageIndex];
    } else {
      clearInterval(bootTimer);
    }
  }, MESSAGE_INTERVAL);

  setTimeout(() => {
    clearInterval(bootTimer);

    loader.hidden = true;
    app.hidden = false;

    showCover();
  }, LOADING_DURATION);
}


/* 03. COVER & ARCHIVE */

function showCover() {
  closeIndex();

  archive.hidden = true;
  cover.hidden = false;

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
}


function showArchive() {
  cover.hidden = true;
  archive.hidden = false;

  showPage(0);

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
}


/* 04. PAGE NAVIGATION */

function showPage(index) {
  const nextIndex = Math.max(
    0,
    Math.min(index, pages.length - 1)
  );

  currentPage = nextIndex;

  pages.forEach((page, pageIndex) => {
    const isActive = pageIndex === currentPage;

    page.classList.toggle("active", isActive);
    page.setAttribute("aria-hidden", String(!isActive));
  });

  updateNavigation();

  closeIndex();

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
}


function nextPage() {
  if (currentPage < pages.length - 1) {
    showPage(currentPage + 1);
  }
}


function previousPage() {
  if (currentPage > 0) {
    showPage(currentPage - 1);
  }
}


/* 05. NAVIGATION STATE */

function updateNavigation() {
  const previousButton = document.querySelector(
    '[data-action="prev"]'
  );

  const nextButton = document.querySelector(
    '[data-action="next"]'
  );

  if (previousButton) {
    previousButton.disabled = currentPage === 0;
    previousButton.setAttribute(
      "aria-disabled",
      String(currentPage === 0)
    );
  }

  if (nextButton) {
    nextButton.disabled = currentPage === pages.length - 1;
    nextButton.setAttribute(
      "aria-disabled",
      String(currentPage === pages.length - 1)
    );
  }
}


/* 06. PAGE INDEX */

function createIndexMenu() {
  if (indexMenu) return indexMenu;

  indexMenu = document.createElement("div");

  indexMenu.id = "page-index";
  indexMenu.className = "page-index";
  indexMenu.hidden = true;

  const heading = document.createElement("p");

  heading.textContent = "JUMP TO PAGE";
  heading.className = "page-index-heading";

  indexMenu.appendChild(heading);

  const pageNames = [
    "Birthday Patch",
    "Subject File",
    "Multiplayer Log",
    "Memory Fragments",
    "Star Map",
    "From Earth"
  ];

  pageNames.forEach((name, index) => {
    const button = document.createElement("button");

    button.type = "button";
    button.className = "page-index-item";
    button.dataset.page = index;

    const number = document.createElement("span");
    number.textContent = `0${index + 1}`;

    const title = document.createElement("span");
    title.textContent = name;

    button.append(number, title);

    button.addEventListener("click", () => {
      showPage(index);
    });

    indexMenu.appendChild(button);
  });

  archive.querySelector(".topbar").appendChild(indexMenu);

  return indexMenu;
}


function toggleIndex() {
  const menu = createIndexMenu();

  menu.hidden = !menu.hidden;

  if (!menu.hidden) {
    const activeButton = menu.querySelector(
      `[data-page="${currentPage}"]`
    );

    if (activeButton) {
      activeButton.focus();
    }
  }
}


function closeIndex() {
  if (!indexMenu) return;

  indexMenu.hidden = true;
}


/* 07. LIGHTBOX */

function openLightbox(image) {
  if (!image || !image.src) return;

  lastFocusedElement = image;

  lightboxImage.src = image.src;
  lightboxImage.alt = image.alt || "Photo preview";

  lightbox.hidden = false;

  const closeButton = lightbox.querySelector(
    '[data-action="close"]'
  );

  closeButton.focus();
}


function closeLightbox() {
  if (lightbox.hidden) return;

  lightbox.hidden = true;

  lightboxImage.removeAttribute("src");

  if (
    lastFocusedElement &&
    document.contains(lastFocusedElement)
  ) {
    lastFocusedElement.focus();
  }

  lastFocusedElement = null;
}


/* 08. STAR MAP */

function selectStar(button) {
  const note = document.querySelector("#star-note");

  if (!note) return;

  const message = button.dataset.note;

  if (!message) return;

  note.textContent = message;

  const stars = document.querySelectorAll(
    ".stars-map button"
  );

  stars.forEach(star => {
    star.classList.remove("selected");
    star.setAttribute("aria-pressed", "false");
  });

  button.classList.add("selected");
  button.setAttribute("aria-pressed", "true");
}


/* 09. IMAGE ERROR HANDLING */

function handleImageErrors() {
  const images = document.querySelectorAll(".polaroid img");

  images.forEach(image => {
    image.addEventListener("error", () => {
      image.classList.add("image-error");

      image.alt = "Image unavailable";
    }, { once: true });
  });
}


/* 10. MAIN CLICK HANDLER */

document.addEventListener("click", event => {

  const button = event.target.closest("button");

  if (button) {
    const action = button.dataset.action;

    switch (action) {

      case "start":
        showArchive();
        return;

      case "cover":
        showCover();
        return;

      case "next":
        nextPage();
        return;

      case "prev":
        previousPage();
        return;

      case "index":
        toggleIndex();
        return;

      case "close":
        closeLightbox();
        return;

    }
  }


  /* Click on scrapbook photos */

  const image = event.target.closest(".polaroid img");

  if (image && !lightbox.hidden) return;

  if (image) {
    openLightbox(image);
    return;
  }


  /* Click on constellation stars */

  const star = event.target.closest(".stars-map button");

  if (star) {
    selectStar(star);
    return;
  }


  /* Close lightbox by clicking outside image */

  if (
    event.target === lightbox &&
    !lightbox.hidden
  ) {
    closeLightbox();
  }


  /* Close index when clicking outside */

  if (
    indexMenu &&
    !indexMenu.hidden &&
    !event.target.closest("#page-index") &&
    !event.target.closest('[data-action="index"]')
  ) {
    closeIndex();
  }

});


/* 11. KEYBOARD SHORTCUTS */

document.addEventListener("keydown", event => {

  /* Lightbox */

  if (!lightbox.hidden) {

    if (event.key === "Escape") {
      closeLightbox();
    }

    return;
  }


  /* Index menu */

  if (indexMenu && !indexMenu.hidden) {

    if (event.key === "Escape") {
      closeIndex();
    }

    return;
  }


  /* Archive navigation */

  if (!archive.hidden) {

    if (event.key === "ArrowRight") {
      event.preventDefault();
      nextPage();
    }

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      previousPage();
    }

    if (event.key === "Escape") {
      showCover();
    }

  }

});


/* 12. INITIALIZATION */

function initializeArchive() {
  updateNavigation();

  handleImageErrors();

  document.querySelectorAll(".stars-map button").forEach(
    star => {
      star.setAttribute("aria-pressed", "false");
    }
  );

  startLoading();
}


initializeArchive();


/* =========================================
   END OF BIRTHDAY.EXE
========================================= */