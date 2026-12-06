const projectCardTemplate = document.querySelector("#project-card-template");

if (!projectCardTemplate) {
  throw new Error("Le modèle project-card est introuvable.");
}

class ProjectCard extends HTMLElement {
  connectedCallback() {
    if (this.dataset.rendered === "true") {
      return;
    }

    const title = this.dataset.title;
    const description = this.dataset.description;
    const imagePaths = (this.dataset.images || "")
      .split("|")
      .map((path) => path.trim())
      .filter(Boolean);
    const githubUrl = this.dataset.github;
    const websiteUrl = this.dataset.website;
    const category = this.dataset.category;
    const languages = (this.dataset.languages || "")
      .split("|")
      .map((language) => language.trim())
      .filter(Boolean);

    if (!title || !description || !githubUrl || !category || imagePaths.length === 0) {
      console.error("Données manquantes pour la carte de projet :", this);
      return;
    }

    this.classList.add(
      category === "Personnel" ? "project-card--personal" : "project-card--university",
    );

    const card = projectCardTemplate.content.cloneNode(true);
    const gallery = card.querySelector(".project-gallery");
    const viewer = card.querySelector(".gallery-viewer");
    const image = card.querySelector(".project-image");
    const counter = card.querySelector(".gallery-counter");
    const links = card.querySelector(".project-links");
    const languageSection = card.querySelector(".project-languages");
    const languageList = card.querySelector(".project-language-list");
    const label = card.querySelector(".project-label");

    gallery.dataset.images = imagePaths.join("|");
    gallery.dataset.project = title;
    viewer.setAttribute("aria-label", `Ouvrir les images de ${title}`);
    image.src = imagePaths[0];
    image.alt = `Image 1 de ${title}`;
    counter.textContent = `1 / ${imagePaths.length}`;
    card.querySelector(".project-title").textContent = title;
    card.querySelector(".project-description").textContent = description;
    label.textContent = category;
    label.classList.add(
      category === "Personnel" ? "project-label--personal" : "project-label--university",
    );

    languages.forEach((language) => {
      const item = document.createElement("li");
      item.textContent = language;
      languageList.append(item);
    });
    languageSection.hidden = languages.length === 0;

    const addLink = (url, label) => {
      const link = document.createElement("a");
      link.className = "project-link";
      link.href = url;
      link.target = "_blank";
      link.rel = "noreferrer";
      link.textContent = label;

      const icon = document.createElement("span");
      icon.setAttribute("aria-hidden", "true");
      icon.textContent = " ↗";
      link.append(icon);
      links.append(link);
    };

    addLink(githubUrl, "Voir sur GitHub");
    if (websiteUrl) {
      addLink(websiteUrl, "Voir le site");
    }

    this.append(card);
    this.dataset.rendered = "true";
  }
}

customElements.define("project-card", ProjectCard);
