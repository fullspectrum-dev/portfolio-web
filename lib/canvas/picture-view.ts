// One picture drawn with WebGL, for the grainy dissolve.
// With `progress` 1 it looks exactly like the plain element under it.

const VERTEX = `#version 300 es
out vec2 spot;
void main() {
  vec2 corner = vec2(gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0);
  spot = vec2(corner.x * 0.5 + 0.5, 0.5 - corner.y * 0.5);
  gl_Position = vec4(corner, 0.0, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
in vec2 spot;
out vec4 result;
uniform sampler2D picture;
uniform vec2 size;      // CSS pixels
uniform vec2 crop;      // part of the picture that is visible, like object-fit: cover
uniform vec3 hot;
uniform vec3 warm;
uniform float progress;
uniform float seed;

// For whole numbers. Mixes the bits of both, because simple sine or fract formulas show a pattern.
float hash(vec2 p) {
  uvec2 v = uvec2(p) * 1664525u + 1013904223u;
  v.x += v.y * 1664525u;
  v.y += v.x * 1664525u;
  v ^= v >> 16u;
  v.x += v.y * 1664525u;
  v.y += v.x * 1664525u;
  v ^= v >> 16u;
  return float(v.x >> 8u) / 16777216.0;
}

float noise(vec2 p) {
  vec2 cell = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(cell), hash(cell + vec2(1.0, 0.0)), f.x),
    mix(hash(cell + vec2(0.0, 1.0)), hash(cell + vec2(1.0, 1.0)), f.x),
    f.y);
}

float clouds(vec2 p) {
  float sum = 0.0;
  float part = 0.5;
  for (int i = 0; i < 4; i++) {
    sum += part * noise(p);
    p = p * 2.07 + 17.3;
    part *= 0.5;
  }
  return clamp((sum / 0.9375 - 0.2) / 0.6, 0.0, 1.0);
}

void main() {
  // A picture can have see-through parts, so all colours are already multiplied by alpha here.
  vec4 pixel = texture(picture, (spot - 0.5) * crop + 0.5);
  vec2 even = spot * size / max(size.x, size.y);
  float grain = hash(floor(spot * size / 2.0) + seed);
  float front = mix(-0.14, 1.34, progress) - clouds(even * 4.5 + seed) + (grain - 0.5) * 0.2;
  float shown = smoothstep(0.0, 0.02, front);
  float glow = (1.0 - smoothstep(0.02, 0.2, front)) * (0.45 + 0.55 * step(0.35, grain));
  pixel.rgb = mix(pixel.rgb, mix(hot, warm, grain * grain) * pixel.a, glow);
  result = pixel * shown;
}`;

const MAX_RATIO = 1.5;

export type PictureView = {
  canvas: HTMLCanvasElement;
  /** Copies the element again, after it got a new size or file. */
  copy: () => void;
  draw: (progress: number) => void;
  lost: () => boolean;
  destroy: () => void;
};

/** Compiles beside the page work where the browser can do that, so scrolling does not stutter. */
async function compile(gl: WebGL2RenderingContext): Promise<WebGLProgram | null> {
  const parallel = gl.getExtension("KHR_parallel_shader_compile");
  const program = gl.createProgram();
  const parts = [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const;
  for (const [type, code] of parts) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, code);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  while (parallel && !gl.isContextLost() && !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)) {
    await new Promise((resolve) => setTimeout(resolve, 30));
  }
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}

/** "#ff4f1f" to three numbers from 0 to 1. */
function rgb(hex: string): [number, number, number] {
  const value = Number.parseInt(hex.trim().slice(1), 16);
  return [((value >> 16) & 255) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255];
}

/** Null when this browser cannot run the effect. The source element is not touched here. */
export async function createPictureView(source: HTMLImageElement | HTMLCanvasElement): Promise<PictureView | null> {
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", {
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: "low-power",
    failIfMajorPerformanceCaveat: true,
  });
  if (!gl) return null;
  const destroy = () => {
    canvas.remove();
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  };

  const program = await compile(gl);
  if (!program) {
    destroy();
    return null;
  }

  const styles = getComputedStyle(source);
  const at = (name: string) => gl.getUniformLocation(program, name);
  const places = { crop: at("crop"), size: at("size"), progress: at("progress") };
  gl.useProgram(program);
  gl.uniform3f(at("hot"), ...rgb(styles.getPropertyValue("--color-orange")));
  gl.uniform3f(at("warm"), ...rgb(styles.getPropertyValue("--color-orange-subtle")));
  gl.uniform1f(at("seed"), Math.floor(Math.random() * 1000));
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);

  canvas.setAttribute("aria-hidden", "true");
  canvas.dataset.pictureView = "";
  Object.assign(canvas.style, {
    position: "absolute",
    inset: "0",
    width: "100%",
    height: "100%",
    pointerEvents: "none",
  });

  const copy = () => {
    const width = source.clientWidth;
    const height = source.clientHeight;
    if (!width || !height || gl.isContextLost()) return;
    const ratio = Math.min(window.devicePixelRatio || 1, MAX_RATIO);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    gl.viewport(0, 0, canvas.width, canvas.height);

    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.generateMipmap(gl.TEXTURE_2D);

    let crop: [number, number] = [1, 1];
    if (source instanceof HTMLImageElement && styles.objectFit === "cover") {
      const wider = source.naturalWidth / source.naturalHeight / (width / height);
      crop = wider > 1 ? [1 / wider, 1] : [1, wider];
    }
    gl.uniform2f(places.crop, ...crop);
    gl.uniform2f(places.size, width, height);
  };

  const draw = (progress: number) => {
    gl.uniform1f(places.progress, progress);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  copy();
  // The first drawing is slow. Reading one pixel makes the browser finish it now, before the motion starts.
  draw(0.5);
  gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
  if (gl.getError() !== gl.NO_ERROR) {
    destroy();
    return null;
  }
  return { canvas, copy, draw, lost: () => gl.isContextLost(), destroy };
}
