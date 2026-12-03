
let isHorizontal = window.innerWidth >= 420;

function applyLayout() {
    const stylesheet = document.getElementById("css");
    const card = document.getElementById("card");

    stylesheet.setAttribute(
        "href",
        isHorizontal
            ? "./css/horizontal_profile.css"
            : "./css/vertical_profile.css"
    );

    if (isHorizontal) {
        const originalWidth = 1170;
        const availableWidth = window.innerWidth - 30;
        const scale = Math.min(1, availableWidth / originalWidth);

        card.style.zoom = scale;
    } else {
        card.style.zoom = 1;
    }
}

// Initial layout
window.addEventListener("load", applyLayout);

// Update layout when screen width changes
window.addEventListener("resize", () => {
    const newOrientation = window.innerWidth >= 420;

    if (newOrientation !== isHorizontal) {
        isHorizontal = newOrientation;
    }

    applyLayout();
});

// Manually toggle layout
document.getElementById("layout").addEventListener("click", () => {
    isHorizontal = !isHorizontal;
    applyLayout();
});

// Download PNG
document.getElementById("print").addEventListener("click", async () => {
    const card = document.getElementById("card");

    try {
        await document.fonts.ready;

        // Copy the card to the top-left of <body>, outside <main>
        const clone = card.cloneNode(true);
        clone.style.cssText += "; zoom: 1; position: absolute; top: 0; left: 0;";
        document.body.appendChild(clone);

        // Make sure the copy's images are ready
        await Promise.all(
            [...clone.querySelectorAll("img")].map(img =>
                img.complete ? img.decode?.().catch(() => {}) : new Promise(r => {
                    img.onload = img.onerror = r;
                })
            )
        );

        const { width, height } = clone.getBoundingClientRect();

        const canvas = await html2canvas(clone, {
            scale: 2,
            backgroundColor: null,
            useCORS: true,
            windowWidth: Math.ceil(width),
            windowHeight: Math.ceil(height)
        });

        clone.remove();

        const link = document.createElement("a");
        link.download = "card.png";
        link.href = canvas.toDataURL("image/png");
        link.click();
    } catch (error) {
        console.error("PNG generation failed:", error);
    }
});