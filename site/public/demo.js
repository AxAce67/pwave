// Plays the four stages once, unless the visitor chooses one or prefers less motion.
const inputs = [...document.querySelectorAll('input[name="stage"]')];
const demo = document.querySelector(".demo");
if (demo && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  let next = 1;
  const timer = setInterval(() => {
    if (inputs[next]) inputs[next++].checked = true;
    else clearInterval(timer);
  }, 3500);
  for (const type of ["pointerdown", "keydown", "focusin"]) demo.addEventListener(type, () => clearInterval(timer), { once: true });
}
