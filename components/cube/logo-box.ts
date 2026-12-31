/** Where the browser paints the menu logo: it stretches a picture to whole pixels. */
export function logoBox() {
  const box = document.getElementById("menu-logo")?.getBoundingClientRect();
  if (!box?.width) return null;
  const [left, right, top, bottom] = [box.left, box.right, box.top, box.bottom].map(Math.round);
  return { left, top, width: right - left, height: bottom - top, seen: bottom > 0 && top < window.innerHeight };
}
