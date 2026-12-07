
const projectCardTemplate = document.querySelector("#project-card-template");
const imageExtensions = ["png", "jpg", "jpeg", "webp", "gif", "svg", "avif"];

if (!projectCardTemplate) {
  	throw new Error("Le modèle project-card est introuvable.");
}

const imageExists = (path) =>
	new Promise((resolve) => {
		const image = new Image();
		image.onload = () => resolve(true);
		image.onerror = () => resolve(false);
		image.src = path;
	});

const findImagesInFolder = async (folder) => {
	const folderPath = folder.trim().replace(/\/+$/, "");
	const folderName = folderPath.split("/").pop();
	const prefixes = [...new Set([`${folderName}-`, "image-"])];
	const imagePaths = [];

	for (let index = 1; ; index += 1) {
		let imagePath;
		for (const prefix of prefixes) {
			for (const extension of imageExtensions) {
				const candidate = `${folderPath}/${prefix}${index}.${extension}`;
				if (await imageExists(candidate)) {
					imagePath = candidate;
					break;
				}
			}
			if (imagePath) break;
		}
		if (!imagePath) return imagePaths;
		imagePaths.push(imagePath);
	}
};

class ProjectCard extends HTMLElement {
	async connectedCallback() {
		if (this.dataset.rendered === "true" || this.dataset.loading === "true") {
			return;
		}
		this.dataset.loading = "true";

		const title = this.dataset.title;
		const description = this.dataset.description;
		const imageFolder = this.dataset.imageFolder;
		const imagePaths = imageFolder
			? await findImagesInFolder(imageFolder)
			: (this.dataset.images || "")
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

		if (!title || !description || !category || imagePaths.length === 0) {
			delete this.dataset.loading;
			console.error(
				imageFolder
					? `Aucune image trouvée dans ${imageFolder}. Utilise le format ${imageFolder}/image-1.png ou ${imageFolder}/${imageFolder.split("/").pop()}-1.png.`
					: "Données manquantes pour la carte de projet :",
				this,
			);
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

		if (githubUrl) {
			addLink(githubUrl, "Voir sur GitHub");
		}
		if (websiteUrl) {
			addLink(websiteUrl, "Voir le site");
		}
		if (this.dataset.demo === "dirsim") {
			const testButton = document.createElement("button");
			testButton.className = "project-link project-test-button";
			testButton.type = "button";
			testButton.dataset.openTerminal = "";
			testButton.textContent = "Tester en ligne";
			links.append(testButton);
		}

		this.append(card);
		delete this.dataset.loading;
		this.dataset.rendered = "true";
		this.dispatchEvent(new CustomEvent("project-card:ready", { bubbles: true }));
	}
}

customElements.define("project-card", ProjectCard);
