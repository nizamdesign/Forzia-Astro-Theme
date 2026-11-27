/* GSAP SplitText title animation for every `.title-animation` element (from the original template). */
document.addEventListener("DOMContentLoaded", function () {
  // Wait for GSAP & plugins (Webflow loads them async)
  function initTitleAnimation() {
    if (typeof gsap === "undefined" || typeof SplitText === "undefined" || typeof ScrollTrigger === "undefined") {
      setTimeout(initTitleAnimation, 100);
      return;
    }
    gsap.registerPlugin(ScrollTrigger, SplitText);
    document.fonts.ready.then(function () {
      document.querySelectorAll(".title-animation").forEach((el) => {
        // Prevent layout shift / shaking
        el.style.willChange = "transform";
        const split = new SplitText(el, {
          type: "lines, words, chars",
          linesClass: "line",
          wordsClass: "word",
          charsClass: "char"
        });
        // Lines overflow hidden to clip chars animating in
        gsap.set(split.lines, {
          overflow: "hidden",
          display: "block"
        });
        // Chars start below, invisible
        gsap.set(split.chars, {
          yPercent: 110,
          opacity: 0,
          force3D: true,
          backfaceVisibility: "hidden"
        });
        split.lines.forEach((line, index) => {
          gsap.to(line.querySelectorAll(".char"), {
            scrollTrigger: {
              trigger: el,
              start: "top 80%",
              once: true
            },
            yPercent: 0,
            opacity: 1,
            duration: 0.55,
            ease: "power3.out",
            stagger: { each: 0.04, from: "start" },
            delay: index * 0.25,
            force3D: true,
            clearProps: "willChange" // clean up after animation
          });
        });
      });
    });
  }
  initTitleAnimation();
});
