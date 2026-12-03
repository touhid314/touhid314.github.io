// The bundled MainParticlesComponent is from https://antigravity.google/
// (_astro/MainParticlesComponent.astro_astro_type_script_index_0_lang.CYDHFUdy.js).
// It measures its container, so size it before that script runs: full viewport width,
// from the top of the intro down to just below the Research Interests / Education cards.
//
// Phones, tablets and other touch-first or narrow screens get no animation and no photo
// click effect: the particle layer is removed before the renderer script can start.
const heroEffectsOff = window.matchMedia("(hover: none), (pointer: coarse), (max-width: 700px)").matches;
if (heroEffectsOff) {
    document.querySelector(".hero-particles")?.remove();
} else {
    const heroParticles = document.querySelector(".hero-particles");
    const heroDetails = document.querySelector(".about-details");
    function sizeHeroParticles() {
        const top = heroParticles.offsetTop;
        const bottom = heroDetails.offsetTop + heroDetails.offsetHeight;
        const width = document.documentElement.clientWidth + "px";
        const height = Math.max(0, bottom - top + 32) + "px";
        if (heroParticles.style.width === width && heroParticles.style.height === height) return false;
        heroParticles.style.width = width;
        heroParticles.style.height = height;
        return true;
    }
    sizeHeroParticles();
    window.addEventListener("resize", sizeHeroParticles);
    // Fonts and images can change the layout after load; tell the renderer to re-measure.
    new ResizeObserver(() => {
        if (sizeHeroParticles()) window.dispatchEvent(new Event("resize"));
    }).observe(document.querySelector("#hero"));

    // Clicking the profile photo sends a strong shockwave out of it: the particle ring
    // bursts across the field, and the intro and card text shatters into letters that
    // are blasted away as the wave front reaches them. The text stays gone until reload.
    const heroPhoto = document.querySelector("#about .profile img");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let shockwaveFrame = 0;
    let textShattered = false;
    const SHATTER_MS = 1500;

    function burstParticles() {
        const scene = heroParticles.querySelector("[data-container]").__agScene || heroParticles.__agScene;
        if (!scene) return;
        // Centre the burst on the click instead of waiting for the ring to drift over.
        if (scene.particles) scene.particles.ringPos.copy(scene.particles.cursorPos);
        const base = scene.__shockBase || { displacement: scene.ringDisplacement, width2: scene.ringWidth2 };
        scene.__shockBase = base;
        const start = performance.now();
        cancelAnimationFrame(shockwaveFrame);
        const step = (now) => {
            const t = Math.min(1, (now - start) / 1700);
            // Violent burst out (first 15%), then settle back.
            const env = t < 0.15 ? 1 - (1 - t / 0.15) ** 4 : (1 - (t - 0.15) / 0.85) ** 2;
            scene.ringBoost = 1.1 * env;
            scene.ringDisplacement = base.displacement + 3.5 * env;
            scene.ringWidth2 = base.width2 + 0.28 * env;
            if (t < 1) shockwaveFrame = requestAnimationFrame(step);
            else {
                scene.ringBoost = 0;
                scene.ringDisplacement = base.displacement;
                scene.ringWidth2 = base.width2;
                delete scene.__shockBase;
            }
        };
        shockwaveFrame = requestAnimationFrame(step);
    }

    // Swap each text node for per-letter spans (words kept unbreakable, hyphens still break),
    // so each letter can be animated on its own.
    function splitText(roots) {
        const swaps = [], chars = [];
        for (const root of roots) {
            const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
                acceptNode: (n) => n.nodeValue.trim() && !n.parentElement.closest("figure, script, style")
                    ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT,
            });
            const nodes = [];
            while (walker.nextNode()) nodes.push(walker.currentNode);
            for (const node of nodes) {
                const wrap = document.createElement("span");
                wrap.className = "shatter-text";
                for (const part of node.nodeValue.split(/(\s+|(?<=-))/)) {
                    if (!part) continue;
                    if (/^\s+$/.test(part)) { wrap.append(part); continue; }
                    const word = document.createElement("span");
                    word.className = "shatter-word";
                    for (const ch of part) {
                        const c = document.createElement("span");
                        c.className = "shatter-char";
                        c.textContent = ch;
                        word.append(c);
                        chars.push(c);
                    }
                    wrap.append(word);
                }
                node.replaceWith(wrap);
                swaps.push([wrap, node]);
            }
        }
        for (const root of roots) {
            // Icons and list bullets get blown away with the letters.
            for (const icon of root.querySelectorAll("i[class*='fa-']")) {
                icon.classList.add("shatter-char");
                chars.push(icon);
            }
            for (const li of root.querySelectorAll("li")) {
                const bullet = document.createElement("span");
                bullet.className = "shatter-char shatter-bullet";
                bullet.textContent = "•";
                li.prepend(bullet);
                chars.push(bullet);
            }
        }
        return { swaps, chars };
    }

    function shakeHero() {
        if (reduceMotion.matches || !Element.prototype.animate) return;
        const kicks = [[-14, 9], [12, -10], [-9, 6], [7, -5], [-4, 3], [2, -1]];
        document.querySelector("#hero").animate(
            [{ transform: "none" }, ...kicks.map(([x, y]) => ({ transform: `translate(${x}px, ${y}px)` })), { transform: "none" }],
            { duration: 420, easing: "ease-out" });
    }

    function shatterText() {
        if (textShattered || reduceMotion.matches || !Element.prototype.animate) return;
        textShattered = true;
        document.body.classList.add("is-shattered");
        const photoBox = heroPhoto.getBoundingClientRect();
        const cx = photoBox.left + photoBox.width / 2, cy = photoBox.top + photoBox.height / 2;
        const { chars } = splitText([document.querySelector("#about"), heroDetails]);
        const boxes = chars.map((c) => c.getBoundingClientRect());
        let lastEnd = 0;
        const animations = chars.map((c, i) => {
            const b = boxes[i];
            let dx = b.left + b.width / 2 - cx, dy = b.top + b.height / 2 - cy;
            const dist = Math.hypot(dx, dy) || 1;
            dx /= dist; dy /= dist;
            // Closer letters get hit harder; jitter so it shatters rather than slides.
            const force = (520 * 420 / (dist + 420)) * (0.7 + Math.random() * 0.9);
            const jx = (Math.random() - 0.5) * 0.8, jy = (Math.random() - 0.5) * 0.8;
            const x = (dx + jx) * force, y = (dy + jy) * force - Math.random() * 60;
            const r = (Math.random() - 0.5) * 900;
            const s = 0.5 + Math.random() * 1.2;
            const delay = dist * 0.22, duration = SHATTER_MS * (0.8 + Math.random() * 0.4);
            lastEnd = Math.max(lastEnd, delay + duration);
            return c.animate([
                { transform: "none", opacity: 1 },
                { transform: `translate(${x * 0.55}px, ${y * 0.55}px) rotate(${r * 0.4}deg) scale(${s})`, opacity: 0.9,
                  offset: 0.18, easing: "cubic-bezier(.15,.75,.35,1)" },
                // Then drift on, falling slightly, and fade out for good.
                { transform: `translate(${x * 1.6}px, ${y * 1.6 + 140}px) rotate(${r}deg) scale(${s * 0.6})`, opacity: 0 },
            ], { duration, delay, easing: "linear", fill: "both" });
        });
        // Once everything has flown off, swap the held end states for plain hidden letters
        // so off-screen transforms don't linger (no stray scroll area). On a timer, not
        // animation events, so it can't get stuck.
        setTimeout(() => {
            document.body.classList.add("text-gone");
            for (const a of animations) a.cancel();
        }, lastEnd + 50);
    }

    heroPhoto.addEventListener("click", () => {
        heroPhoto.classList.remove("is-pulsing");
        void heroPhoto.offsetWidth;
        heroPhoto.classList.add("is-pulsing");
        burstParticles();
        shakeHero();
        shatterText();
    });

    // "Dare to click me" tag that follows the pointer while it is over the photo.
    const photoHint = document.createElement("div");
    photoHint.className = "photo-hint";
    photoHint.setAttribute("aria-hidden", "true");
    photoHint.textContent = heroPhoto.closest("[data-hover-hint]")?.dataset.hoverHint || "Dare to click me";
    document.body.append(photoHint);
    function movePhotoHint(e) {
        photoHint.style.transform = `translate(${e.clientX + 14}px, ${e.clientY + 18}px)`;
    }
    heroPhoto.addEventListener("pointerenter", (e) => {
        if (e.pointerType !== "mouse") return;
        movePhotoHint(e);
        photoHint.classList.add("is-visible");
    });
    heroPhoto.addEventListener("pointermove", movePhotoHint);
    heroPhoto.addEventListener("pointerleave", () => photoHint.classList.remove("is-visible"));
}
