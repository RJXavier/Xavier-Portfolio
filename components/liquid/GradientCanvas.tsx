"use client";

/*
 * The animated background: a ShaderGradient (github.com/ruucm/shadergradient) fixed behind the page.
 *
 * ShaderGradient only takes colours and motion as React props, and changing them rebuilds its
 * material. To ease between section palettes and react to scrolling without re-rendering, <Driver>
 * reaches into the mesh it renders and writes the shader uniforms directly every frame:
 *  - the three colours ease toward liquid.palette,
 *  - time runs faster while you scroll, so the gradient "flows" with the page,
 *  - the plane turns and drifts with scroll progress and the pointer.
 * The canvas keeps its drawing buffer so the glass layer can sample it as a texture.
 *
 * Without WebGL (or if the gradient fails), it draws nothing and the CSS backdrop (.bg-fallback)
 * underneath shows instead, rather than taking the page down with it.
 */

import { Component, useEffect, useRef, useState, type ReactNode } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { ShaderGradient, ShaderGradientCanvas } from "@shadergradient/react";
import { liquid, hexToRgb } from "@/lib/liquid/store";
import { damp } from "@/lib/liquid/ticker";

// Module-level so the props object never changes: a re-render would rebuild the material.
const GRADIENT = {
  control: "props",
  type: "waterPlane",
  animate: "off", // <Driver> advances uTime itself
  uTime: 0,
  uSpeed: 1, // the shader uses uTime * uSpeed, so with 1 our clock is the phase
  uStrength: 2.6,
  uDensity: 1.5,
  uFrequency: 5.5,
  uAmplitude: 1,
  positionX: 0,
  positionY: 0,
  positionZ: 0,
  rotationX: 50,
  rotationY: 0,
  rotationZ: -60,
  color1: "#ffffff",
  color2: "#eef4ef",
  color3: "#f8f5ef",
  reflection: 0.1,
  cAzimuthAngle: 180,
  cPolarAngle: 80,
  cDistance: 2.8,
  cameraZoom: 9.1,
  lightType: "3d",
  brightness: 1.25,
  envPreset: "city",
  grain: "off",
  shader: "defaults",
  enableTransition: false,
} as const;

type Uniforms = Record<string, { value: number }>;

function Driver() {
  const scene = useThree((s) => s.scene);
  const gl = useThree((s) => s.gl);
  const hooked = useRef<{ material: THREE.Material | null; uniforms: Uniforms | null }>({ material: null, uniforms: null });
  const colors = useRef<number[]>([...hexToRgb(GRADIENT.color1), ...hexToRgb(GRADIENT.color2), ...hexToRgb(GRADIENT.color3)]);
  const clock = useRef(0);
  const motion = useRef({ rz: 0, rx: 0, px: 0, py: 0, boost: 0 });

  useEffect(() => {
    liquid.gradientCanvas = gl.domElement;
    document.documentElement.classList.add("has-gradient");
    return () => {
      if (liquid.gradientCanvas === gl.domElement) liquid.gradientCanvas = null;
    };
  }, [gl]);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.064);
    const mesh = scene.getObjectByName("shadergradient-mesh") as THREE.Mesh | undefined;
    if (!mesh) return;
    const material = mesh.material as THREE.Material & { userData: Uniforms };

    // Grab the compiled shader's uniforms: the colours only live there.
    if (hooked.current.material !== material) {
      const original = material.onBeforeCompile;
      hooked.current = { material, uniforms: null };
      material.onBeforeCompile = (shader, renderer) => {
        original.call(material, shader, renderer);
        hooked.current.uniforms = shader.uniforms as Uniforms;
      };
      material.needsUpdate = true;
    }

    // Time: a calm drift, sped up by scrolling.
    const m = motion.current;
    const speedTarget = liquid.reducedMotion ? 0 : Math.min(1.8, Math.abs(liquid.velocity) / 1400);
    m.boost = damp(m.boost, speedTarget, 3, dt);
    clock.current += dt * (liquid.reducedMotion ? 0.05 : 0.22 + m.boost);
    if (material.userData.uTime) material.userData.uTime.value = clock.current;

    // Colours ease toward the current section's palette.
    const target = liquid.palette.flatMap(hexToRgb);
    const c = colors.current;
    for (let i = 0; i < 9; i++) c[i] = damp(c[i], target[i], 1.6, dt);
    const u = hooked.current.uniforms;
    if (u) {
      const names = ["uC1r", "uC1g", "uC1b", "uC2r", "uC2g", "uC2b", "uC3r", "uC3g", "uC3b"];
      names.forEach((name, i) => {
        if (u[name]) u[name].value = c[i];
      });
    }
    liquid.tint = [c[3], c[4], c[5]];

    // The plane turns as you move through the page, and leans a little toward the pointer.
    const p = liquid.entered ? liquid.progress : 0;
    const still = liquid.reducedMotion ? 0 : 1;
    m.rz = damp(m.rz, (-60 + p * 140 + (liquid.entered ? 0 : -30)) * (Math.PI / 180), 1.4, dt);
    m.rx = damp(m.rx, (50 + liquid.pointer.ny * 6 * still) * (Math.PI / 180), 2, dt);
    m.px = damp(m.px, liquid.pointer.nx * 0.25 * still, 1.5, dt);
    m.py = damp(m.py, (liquid.entered ? 0 : -0.3) + Math.sin(p * Math.PI * 2) * 0.35 * still, 1.2, dt);
    mesh.rotation.set(m.rx, 0, m.rz);
    mesh.position.set(m.px, m.py, 0);
  });

  return null;
}

/** Whether this browser can give us a WebGL context at all. */
function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl2") ?? c.getContext("webgl");
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return !!gl;
  } catch {
    return false;
  }
}

/** Swallows a failure inside the gradient so the rest of the page carries on. */
class Fallback extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export default function GradientCanvas() {
  const [ok, setOk] = useState(false);
  useEffect(() => setOk(hasWebGL()), []);
  if (!ok) return null;
  return (
    <Fallback>
      <div className="gradient-bg" aria-hidden="true">
        <ShaderGradientCanvas
          style={{ position: "absolute", inset: 0 }}
          pixelDensity={1}
          fov={45}
          lazyLoad={false}
          pointerEvents="none"
          preserveDrawingBuffer
          powerPreference="high-performance"
        >
          <ShaderGradient {...(GRADIENT as Record<string, unknown>)} />
          <Driver />
        </ShaderGradientCanvas>
      </div>
    </Fallback>
  );
}
