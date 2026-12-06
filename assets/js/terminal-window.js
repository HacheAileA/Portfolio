import createDirSim from "../dirsim/dirsim.js";

const terminalDialog = document.querySelector(".terminal-dialog");
const terminalClose = terminalDialog.querySelector(".terminal-close");
const terminalForm = terminalDialog.querySelector(".terminal-form");
const terminalInput = terminalDialog.querySelector(".terminal-input");
const terminalSubmit = terminalDialog.querySelector(".terminal-submit");
const terminalOutput = terminalDialog.querySelector(".terminal-output");
const terminalStatus = terminalDialog.querySelector(".terminal-status");
const terminalReset = terminalDialog.querySelector(".terminal-reset");
const ansiEscapeCodes = /\u001b\[[0-?]*[ -/]*[@-~]/g;
let modulePromise;
let dirsimModule;
let sessionEnded = false;

const appendOutput = (text, className = "") => {
	const line = document.createElement("p");
	line.className = className;
	line.textContent = text.replace(ansiEscapeCodes, "");
	terminalOutput.append(line);
	terminalOutput.scrollTop = terminalOutput.scrollHeight;
};

const loadModule = () => {
	if (!modulePromise) {
		modulePromise = createDirSim({
			noInitialRun: true,
			noExitRuntime: true,
			print: (text) => appendOutput(text),
			printErr: (text) => appendOutput(text, "terminal-error"),
		}).catch((error) => {
			modulePromise = undefined;
			throw error;
		});
	}
	return modulePromise;
};

const startSession = () => {
	dirsimModule.ccall("dirs_init", null, [], []);
	terminalOutput.replaceChildren();
	terminalStatus.textContent = "DirSim (code C) prêt. Tape help pour afficher les commandes.";
	terminalInput.disabled = false;
	terminalSubmit.disabled = false;
	terminalReset.hidden = true;
	sessionEnded = false;
	appendOutput("Bienvenue ! Tape help pour afficher la liste des commandes.", "terminal-welcome");
	terminalInput.focus();
};

const openTerminal = async () => {
	if (!terminalDialog.open) {
		terminalDialog.showModal();
	}
	if (dirsimModule) {
		if (!sessionEnded) terminalInput.focus();
		return;
	}

	terminalStatus.textContent = "Chargement du programme WebAssembly…";
	terminalInput.disabled = true;
	terminalSubmit.disabled = true;

	try {
		dirsimModule = await loadModule();
		startSession();
	} catch (error) {
		console.error("Impossible de charger DirSim WebAssembly :", error);
		terminalStatus.textContent = "Échec du chargement de DirSim. Vérifie que dirsim.js et dirsim.wasm sont servis ensemble.";
		appendOutput(error instanceof Error ? error.message : String(error), "terminal-error");
	}
};

document.addEventListener("click", (event) => {
	if (event.target instanceof Element && event.target.closest("[data-open-terminal]")) {
		openTerminal();
	}
});

terminalClose.addEventListener("click", () => terminalDialog.close());

terminalDialog.addEventListener("click", (event) => {
	if (event.target === terminalDialog) {
		terminalDialog.close();
	}
});

terminalForm.addEventListener("submit", (event) => {
	event.preventDefault();
	const command = terminalInput.value.trim();
	if (!command || !dirsimModule || sessionEnded) return;

	appendOutput(`~ $ ${command}`, "terminal-command");

	try {
		const result = dirsimModule.ccall("dirs_execute", "number", ["string"], [command]);
		if (result === -1) {
			sessionEnded = true;
			terminalInput.disabled = true;
			terminalSubmit.disabled = true;
			terminalReset.hidden = false;
			terminalStatus.textContent = "Session terminée. Démarre une nouvelle session pour continuer.";
		}
	} catch (error) {
		console.error("Erreur pendant l’exécution d’une commande DirSim :", error);
		appendOutput(error instanceof Error ? error.message : String(error), "terminal-error");
	}

	terminalInput.value = "";
	terminalOutput.scrollTop = terminalOutput.scrollHeight;
});

terminalReset.addEventListener("click", startSession);
