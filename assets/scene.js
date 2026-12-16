// A user-driven preview only. Keep the two replays and all labels stationary.
(() => {
  const scene = document.querySelector(".backdrop");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const pointer = matchMedia("(hover: hover) and (pointer: fine)");
  let x = 0, y = 0, frame = 0;
  function draw() {
    frame = 0;
    const travel = Math.min(1, Math.max(0, scrollY / Math.min(420, innerHeight * .6)));
    scene.style.setProperty("--strength", (.56 - .46 * travel).toFixed(3));
    if (reduce.matches) return;
    scene.style.setProperty("--dx", (x * 15 + travel * 34) + "px");
    scene.style.setProperty("--dy", (y * 9 - travel * 68) + "px");
    scene.style.setProperty("--turn", (x * 5) + "deg");
    scene.style.setProperty("--zoom", 1 + travel * .13);
  }
  function queue() {
    if (!frame) frame = requestAnimationFrame(draw);
  }
  function move(event) {
    if (reduce.matches || !pointer.matches || event.pointerType !== "mouse") return;
    x = 2 * event.clientX / innerWidth - 1;
    y = 2 * event.clientY / innerHeight - 1;
    queue();
  }
  window.addEventListener("scroll", queue, { passive: true });
  window.addEventListener("resize", queue);
  window.addEventListener("pointermove", move, { passive: true });
  document.documentElement.addEventListener("pointerleave", () => { x = y = 0; queue(); });
  reduce.addEventListener("change", queue);
  draw();
})();
