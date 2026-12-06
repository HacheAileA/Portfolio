const lightbox = document.querySelector(".image-lightbox");
const lightboxImage = lightbox.querySelector(".lightbox-image");
const lightboxCounter = lightbox.querySelector(".lightbox-counter");
const lightboxClose = lightbox.querySelector(".lightbox-close");
const lightboxPrevious = lightbox.querySelector(".lightbox-previous");
const lightboxNext = lightbox.querySelector(".lightbox-next");
let activeGallery = null;

const initializeGallery = (gallery) => {
	if (gallery.dataset.initialized === "true") {
		return;
	}

	const imagePaths = gallery.dataset.images
		.split("|")
		.map((path) => path.trim())
		.filter(Boolean);
	const projectName = gallery.dataset.project;
	const viewer = gallery.querySelector(".gallery-viewer");
	const image = gallery.querySelector(".project-image");
	const counter = gallery.querySelector(".gallery-counter");

	if (!imagePaths.length || !projectName || !viewer || !image || !counter) {
		console.error("Galerie de projet invalide :", gallery);
		return;
	}
	gallery.dataset.initialized = "true";

	const controller = {
		currentIndex: 0,
		showImage(index) {
			this.currentIndex = (index + imagePaths.length) % imagePaths.length;
			const imagePath = imagePaths[this.currentIndex];
			const imageDescription = `Image ${this.currentIndex + 1} de ${projectName}`;
			const position = `${this.currentIndex + 1} / ${imagePaths.length}`;

			image.src = imagePath;
			image.alt = imageDescription;
			counter.textContent = position;

			if (activeGallery === this) {
				lightboxImage.src = imagePath;
				lightboxImage.alt = imageDescription;
				lightboxCounter.textContent = position;
			}
		},
	};

	viewer.addEventListener("click", () => {
		activeGallery = controller;
		controller.showImage(controller.currentIndex);
		lightbox.showModal();
	});

  	controller.showImage(0);
};

document.querySelectorAll(".project-gallery").forEach(initializeGallery);

document.addEventListener("project-card:ready", (event) => {
  	if (!(event.target instanceof Element)) {
  		return;
  	}
  	const gallery = event.target.querySelector(".project-gallery");
  	if (gallery) {
  		initializeGallery(gallery);
  	}
});

lightboxImage.addEventListener("click", () => {
	if (activeGallery) {
		activeGallery.showImage(activeGallery.currentIndex + 1);
	}
});

lightboxPrevious.addEventListener("click", () => {
	if (activeGallery) {
		activeGallery.showImage(activeGallery.currentIndex - 1);
	}
});

lightboxNext.addEventListener("click", () => {
	if (activeGallery) {
		activeGallery.showImage(activeGallery.currentIndex + 1);
	}
});

document.addEventListener("keydown", (event) => {
	if (!lightbox.open || !activeGallery) {
		return;
	}

	if (event.key === "ArrowRight") {
		event.preventDefault();
		activeGallery.showImage(activeGallery.currentIndex + 1);
	} else if (event.key === "ArrowLeft") {
		event.preventDefault();
		activeGallery.showImage(activeGallery.currentIndex - 1);
	}
});

lightboxClose.addEventListener("click", () => lightbox.close());

lightbox.addEventListener("click", (event) => {
	if (event.target === lightbox) {
		lightbox.close();
	}
});

lightbox.addEventListener("close", () => {
  	activeGallery = null;
});
