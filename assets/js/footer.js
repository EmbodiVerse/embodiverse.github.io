"use strict";
(() => {
  const backToTop = document.querySelector("#site-footer .back-top");
  backToTop.addEventListener("click", event => {
    event.preventDefault();
    window.scrollTo({
      top: 0,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"
    });
  });
})();
