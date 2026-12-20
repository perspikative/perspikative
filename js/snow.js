(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const canvas = document.createElement('canvas');
  canvas.id = 'snow-canvas';
  Object.assign(canvas.style, {
    position: 'fixed',
    top: '0',
    left: '0',
    width: '100%',
    height: '100%',
    pointerEvents: 'none',
    zIndex: '1',
  });
  document.body.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  let width, height;
  let flakes = [];

  const EXCLUDE_SELECTORS = ['footer'];

  const FADE_DISTANCE = 10;
  const FADE_EASING = 0.06;

  function getExcludedRects() {
    const rects = [];
    for (const selector of EXCLUDE_SELECTORS) {
      document.querySelectorAll(selector).forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) rects.push(rect);
      });
    }
    return rects;
  }

  function visibilityAt(x, y, rects) {
    let factor = 1;
    for (const rect of rects) {
      const dx = Math.max(rect.left - x, x - rect.right, 0);
      const dy = Math.max(rect.top - y, y - rect.bottom, 0);
      const outsideDist = Math.sqrt(dx * dx + dy * dy);
      let signedDist = outsideDist;
      if (outsideDist === 0) {
        const insideDist = Math.min(x - rect.left, rect.right - x, y - rect.top, rect.bottom - y);
        signedDist = -insideDist;
      }
      const local = Math.min(1, Math.max(0, (signedDist + FADE_DISTANCE / 2) / FADE_DISTANCE));
      factor = Math.min(factor, local);
    }
    return factor;
  }

  function flakeCount() {
    return Math.min(65, Math.floor((width * height) / 24000));
  }

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  }

  function createFlake() {
    const radius = Math.random() * 5 + 2.5;

    const grainCount = Math.max(8, Math.round(radius * 6.5));
    const grains = Array.from({ length: grainCount }, () => {
      const angle = Math.random() * Math.PI * 2;
      const dist = Math.sqrt(Math.random()) * radius * 0.92;
      return {
        dx: Math.cos(angle) * dist,
        dy: Math.sin(angle) * dist,
        r: Math.random() * 0.6 + 0.25,
        alpha: Math.random() * 0.3 + 0.7,
      };
    });

    return {
      x: Math.random() * width,
      y: Math.random() * height,
      radius,
      grains,
      speedY: radius * 0.08 + 0.16,  
      visibility: 1, 
      swayAmplitude: Math.random() * 0.6 + 0.3, 
      swaySpeed: Math.random() * 0.004 + 0.002, 
      drift: Math.random() * Math.PI * 2,
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 0.004,
      opacity: Math.random() * 0.2 + 0.8,
    };
  }

  function init() {
    resize();
    flakes = Array.from({ length: flakeCount() }, createFlake);
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = '#ffffff';

    const excludedRects = getExcludedRects();

    for (const flake of flakes) {
      const targetVisibility = visibilityAt(flake.x, flake.y, excludedRects);
      flake.visibility += (targetVisibility - flake.visibility) * FADE_EASING;

      if (flake.visibility > 0.01) {
        ctx.save();
        ctx.translate(flake.x, flake.y);
        ctx.rotate(flake.rotation);

        for (const grain of flake.grains) {
          ctx.globalAlpha = flake.opacity * grain.alpha * flake.visibility;
          ctx.beginPath();
          ctx.arc(grain.dx, grain.dy, grain.r, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }

      flake.y += flake.speedY;
      flake.drift += flake.swaySpeed;
      flake.x += Math.sin(flake.drift) * flake.swayAmplitude;
      flake.rotation += flake.rotationSpeed;

      if (flake.y > height + flake.radius) {
        flake.y = -flake.radius;
        flake.x = Math.random() * width;
      }
      if (flake.x > width + flake.radius) flake.x = -flake.radius;
      if (flake.x < -flake.radius) flake.x = width + flake.radius;
    }

    ctx.globalAlpha = 1;
    requestAnimationFrame(draw);
  }

  window.addEventListener('resize', () => {
    resize();
    const target = flakeCount();
    if (flakes.length < target) {
      flakes = flakes.concat(Array.from({ length: target - flakes.length }, createFlake));
    } else {
      flakes.length = target;
    }
  });

  init();
  requestAnimationFrame(draw);
})();
