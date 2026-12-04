const logoStage = document.querySelector("#logo-stage");
const logoPreview = document.querySelector("#logo-preview");
const logoDownload = document.querySelector("#logo-download");
const logoButtons = document.querySelectorAll("button[data-variant]");

function selectButton(buttons, selected) {
  buttons.forEach((button) => {
    button.setAttribute("aria-pressed", String(button === selected));
  });
}

logoButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const variant = button.dataset.variant;
    const source = `brand-assets/production/logo/lockup-${variant}.svg`;

    selectButton(logoButtons, button);
    logoStage.dataset.variant = variant;
    logoPreview.src = source;
    logoPreview.alt = `Sukimeru ${variant} horizontal logo`;
    logoDownload.href = source;
    logoDownload.textContent = `Download ${variant} SVG`;
  });
});

const copyStatus = document.querySelector("#copy-status");
document.querySelectorAll("button[data-copy]").forEach((button) => {
  button.addEventListener("click", async () => {
    const color = button.dataset.copy;
    try {
      await navigator.clipboard.writeText(color);
      copyStatus.textContent = `Copied ${color}.`;
    } catch {
      copyStatus.textContent = `Clipboard access is unavailable. Select ${color} and copy it manually.`;
    }
  });
});

const typeInput = document.querySelector("#type-input");
const typeOutput = document.querySelector("#type-output");
const defaultSpecimen = typeOutput.textContent;

typeInput.addEventListener("input", () => {
  typeOutput.textContent = typeInput.value.trim() || defaultSpecimen;
});

document.querySelector("#type-reset").addEventListener("click", () => {
  typeInput.value = "";
  typeOutput.textContent = defaultSpecimen;
  typeInput.focus();
});

const assetCount = document.querySelector("#asset-count");
const assetRows = document.querySelectorAll(".asset-list [data-category]");
const filterButtons = document.querySelectorAll("button[data-filter]");

function updateAssetCount(count) {
  assetCount.textContent = `${count} ${count === 1 ? "resource" : "resources"}`;
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;
    const visibleRows = [...assetRows].filter((row) => {
      const matches = filter === "all" || row.dataset.category === filter;
      row.hidden = !matches;
      return matches;
    });

    selectButton(filterButtons, button);
    updateAssetCount(visibleRows.length);
  });
});

updateAssetCount(assetRows.length);
document.querySelectorAll("[data-enhanced]").forEach((element) => {
  element.hidden = false;
});
