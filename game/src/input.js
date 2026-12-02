// Keyboard + mouse input for Harvest Haven. Original code, written for this entry.
export function createInput(canvas) {
  const keys = {};
  const pressed = {}; // edge-triggered: true only on the frame the key went down
  let mouseX = -1;
  let mouseY = -1;
  let clickX = -1;
  let clickY = -1;
  let clicked = false;

  function code(e) {
    return e.code;
  }

  window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
    if (!keys[e.code]) pressed[e.code] = true;
    keys[e.code] = true;
  });
  window.addEventListener('keyup', (e) => { keys[e.code] = false; });

  function toCanvas(e) {
    const r = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - r.left) * (canvas.width / r.width),
      y: (e.clientY - r.top) * (canvas.height / r.height),
    };
  }
  canvas.addEventListener('mousemove', (e) => {
    const p = toCanvas(e);
    mouseX = p.x;
    mouseY = p.y;
  });
  canvas.addEventListener('mousedown', (e) => {
    const p = toCanvas(e);
    clickX = p.x;
    clickY = p.y;
    clicked = true;
  });

  return {
    keys,
    pressed,
    get mouse() { return { x: mouseX, y: mouseY }; },
    takeClick() {
      if (!clicked) return null;
      clicked = false;
      return { x: clickX, y: clickY };
    },
    endFrame() {
      for (const k in pressed) delete pressed[k];
    },
    axis() {
      let x = 0;
      let y = 0;
      if (keys.ArrowLeft || keys.KeyA) x -= 1;
      if (keys.ArrowRight || keys.KeyD) x += 1;
      if (keys.ArrowUp || keys.KeyW) y -= 1;
      if (keys.ArrowDown || keys.KeyS) y += 1;
      if (x && y) { x *= 0.7071; y *= 0.7071; }
      return { x, y };
    },
  };
}
