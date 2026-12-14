import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef, useState } from "react";
import { Shape, ExtrudeGeometry, Group, MathUtils } from "three";

// Analytic studio reflections keep glass to a single pass on mobile GPUs.
const vertexShader = `
varying vec3 p, n;
varying float cap;
void main(){
 p=position;
 n=normalize(normalMatrix*normal);
 cap=normal.z;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`;
const fragmentShader = `
uniform float kind, selectedFlag, alpha;
varying vec3 p,n;
varying float cap;
void main(){
 vec3 N=normalize(n);
 float x=p.x+p.y;
 float z=p.x-p.y;
 float side=1.-smoothstep(.05,.99,cap);
 float gleam=pow(abs(sin(x*3.4+N.x*1.3)),12.);
 float strip=pow(abs(cos(8.*N.y+2.3*N.x)),6.);
 float rim=pow(1.-abs(N.z),3.);
 float soft=.5+.5*sin(1.6*x+.6*z);
 vec3 top=mix(vec3(.38,.55,.74),vec3(.92,.96,1.),soft*.7+.12);
 vec3 edge=mix(vec3(.17,.38,.61),vec3(.65,.83,.99),soft);
 if(kind==1.) {
 top=mix(vec3(.005,.11,.43),vec3(.01,.37,.95),soft*.65);
 edge=vec3(.0,.07,.49)+vec3(.01,.47,1.)*(gleam+strip*.48);
 }else if(kind==2.){
 top=vec3(.80,.89,.98);
 edge=vec3(.42,.53,.66)-.32*N.x;
 }else if(kind==3.){
 top=vec3(.41,.79,1.);
 edge=vec3(.12,.44,.94);
 }
 vec3 col=mix(top,edge,side);
 col+=side*(vec3(.75,.9,1.)*(strip*.34+rim*.28+gleam*.36));
 if(cap>.01 && cap<.995) col+=vec3(.28,.33,.39);
 col+=selectedFlag*vec3(-.07,.05,.17);
 gl_FragColor=vec4(col,mix(alpha,1.,side));
}`;

function Tile({
  w,
  d,
  h = 0.035,
  r = 0.06,
  x = 0,
  z = 0,
  y = 0,
  kind = 0,
  alpha = 1,
  selectedFlag = false,
  order = 0,
  angle = 0,
}) {
  const geometry = useMemo(() => {
    const a = w / 2,
      b = d / 2,
      R = Math.min(r, a, b),
      bevel = Math.min(0.022, h * 0.28, R * 0.42);
    const s = new Shape();
    s.moveTo(-a + R, -b);
    s.lineTo(a - R, -b);
    s.absarc(a - R, -b + R, R, -Math.PI / 2, 0, false);
    s.lineTo(a, b - R);
    s.absarc(a - R, b - R, R, 0, Math.PI / 2, false);
    s.lineTo(-a + R, b);
    s.absarc(-a + R, b - R, R, Math.PI / 2, Math.PI, false);
    s.lineTo(-a, -b + R);
    s.absarc(-a + R, -b + R, R, Math.PI, Math.PI * 1.5, false);
    return new ExtrudeGeometry(s, {
      depth: h,
      bevelSize: bevel,
      bevelThickness: bevel,
      bevelSegments: 3,
      curveSegments: 8,
    });
  }, [w, d, h, r]);
  return (
    <mesh
      geometry={geometry}
      rotation={[-Math.PI / 2, angle, 0, "YXZ"]}
      position={[x, y, z]}
      renderOrder={order}
    >
      <shaderMaterial
        transparent
        uniforms={{
          kind: { value: kind },
          selectedFlag: { value: +selectedFlag },
          alpha: { value: alpha },
        }}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
      />
    </mesh>
  );
}
function Trace({ a, b, circuit = false }) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1];
  return (
    <Tile
      w={Math.hypot(dx, dz)}
      d={0.018}
      h={0.012}
      x={(a[0] + b[0]) / 2}
      z={(a[1] + b[1]) / 2}
      angle={-Math.atan2(dz, dx)}
      kind={circuit ? 3 : 0}
    />
  );
}
function Detail({ i }: { i: number }) {
  if (i === 0)
    return (
      <>
        <Tile w={2.94} d={0.31} x={0} z={-1.13} />
        {[-1.25, -1.09, -0.93].map((x) => (
          <Tile key={x} w={0.065} d={0.065} x={x} z={-1.13} y={0.05} kind={2} />
        ))}
        <Tile w={1.48} d={1.1} x={-0.73} z={-0.14} r={0.11} />
        {[1.27, 1.07, 0.78].map((w, k) => (
          <Tile key={k} w={w} d={0.04} x={0.22 + w / 2} z={-0.56 + 0.32 * k} />
        ))}
        {[-1, 0, 1].map((x) => (
          <Tile key={x} w={0.8} d={0.65} x={x} z={1} r={0.1} />
        ))}
      </>
    );
  if (i === 1)
    return (
      <>
        {[
          [-1.2, -0.32],
          [1.2, -0.32],
          [-0.86, 1.09],
          [0.86, 1.09],
          [0, 0.35],
        ].map(([x, z], k) => (
          <group key={k}>
            {k < 4 && <Trace a={[0, 0.35]} b={[x, z]} />}
            <Tile
              x={x}
              z={z}
              w={k === 4 ? 0.72 : 0.42}
              d={k === 4 ? 0.72 : 0.42}
              y={0.015}
              r={0.4}
              h={0.055}
            />
          </group>
        ))}
      </>
    );
  if (i === 2)
    return (
      <>
        {[
          [-0.65, 0.96],
          [0.72, 0.74],
          [0.96, -0.65],
        ].map(([x, z], k) => (
          <group key={k} position={[x, 0, z]}>
            {[0, 0.232].map((y) => (
              <group key={y} position={[0, y, 0]}>
                <Tile w={0.64} d={0.68} h={0.19} kind={2} r={0.035} />
                {[0.08, 0.19].map((v) => (
                  <mesh key={v} position={[0.35, 0.09, v]}>
                    <sphereGeometry args={[0.034, 10, 8]} />
                    <meshBasicMaterial color="#a2f2ff" />
                  </mesh>
                ))}
              </group>
            ))}
          </group>
        ))}
      </>
    );
  return (
    <>
      {Array.from({ length: 11 }, (_, k) => {
        const x = (k - 5) * 0.265;
        const bend = 0.32 * Math.sin(k * 1.65);
        const points = [
          [x, -1.32 + 0.18 * (k % 3)],
          [x, bend],
          [x + 0.18, bend + 0.18],
          [x + 0.18, 1.42 - 0.16 * (k % 3)],
        ];
        return (
          <group key={k}>
            {points.slice(1).map((b, j) => (
              <Trace key={j} a={points[j]} b={b} circuit />
            ))}
            {[points[0], points[3]].map(([x, z], j) => (
              <Tile key={j} w={0.115} d={0.115} x={x} z={z} kind={3} h={0.02} />
            ))}
          </group>
        );
      })}
    </>
  );
}
function Layer({ i, index, toggle, reduced }) {
  const group = useRef<Group>(null);
  const [hover, setHover] = useState(false);
  const target = index === i ? 0.32 : hover ? 0.13 : 0;
  useFrame(({ invalidate }, dt) => {
    const pos = group.current.position;
    pos.x = reduced ? target : MathUtils.damp(pos.x, target, 13, Math.min(dt, 0.05));
    pos.z = pos.x;
    pos.y = pos.x * 1.55;
    if (Math.abs(pos.x - target) > 0.001) invalidate();
  });
  return (
    <group position={[0, 1.66 - i * 1.13, 0]}>
      <group
        ref={group}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHover(true);
        }}
        onPointerOut={() => setHover(false)}
        onClick={(e) => {
          e.stopPropagation();
          toggle(i);
        }}
      >
        <Tile
          w={3.35}
          d={3.35}
          h={0.067}
          r={0.21}
          kind={i === 3 ? 1 : 0}
          selectedFlag={index === i || hover}
          alpha={i === 3 ? 1 : 0.75}
          order={4 - i}
        />
        <group
          position={[0, 0.135, 0]}
          rotation={[0, i === 2 ? 0 : i === 1 ? Math.PI / 4 : Math.PI / 2, 0]}
        >
          <Detail i={i} />
        </group>
      </group>
    </group>
  );
}
function Scene(props) {
  const { width, height } = useThree((s) => s.viewport);
  return (
    <group scale={Math.min(width / 5.18, height / 5.56)}>
      {[0, 1, 2, 3].map((i) => (
        <Layer key={i} i={i} {...props} />
      ))}
    </group>
  );
}
export default function Glass(props) {
  return (
    <Canvas
      orthographic
      frameloop="demand"
      dpr={navigator.hardwareConcurrency <= 4 ? 1 : [1, 1.6]}
      camera={{ position: [6, 3.37, 6], zoom: 80 }}
      gl={{ powerPreference: "low-power", antialias: true }}
    >
      <Scene {...props} />
    </Canvas>
  );
}
