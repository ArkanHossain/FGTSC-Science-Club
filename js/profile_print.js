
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
document.getElementById("print").addEventListener("click", async function () {

    const card = document.getElementById("card");

    const originalZoom = card.style.zoom;

    try {
        // Wait for fonts to load
        await document.fonts.ready;

        // Wait for images to load
        const images = Array.from(card.querySelectorAll("img"));

        await Promise.all(
            images.map(img => {
                if (img.complete) {
                    return img.decode?.().catch(() => {});
                }

                return new Promise(resolve => {
                    img.onload = resolve;
                    img.onerror = resolve;
                });
            })
        );

        // Temporarily remove zoom before capturing
        card.style.zoom = "1";

        // Allow browser to recalculate layout
        await new Promise(resolve => requestAnimationFrame(resolve));

        const canvas = await html2canvas(card, {
            scale: 2,
            backgroundColor: null,
            useCORS: true,
            width: card.scrollWidth,
            height: card.scrollHeight
        });

        // Download PNG
        const link = document.createElement("a");

        link.download = "card.png";
        link.href = canvas.toDataURL("image/png");

        link.click();

    } catch (error) {
        console.error("PNG generation failed:", error);

    } finally {
        // Restore original zoom
        card.style.zoom = originalZoom;
    }
});
