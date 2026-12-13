import { Canvas } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import { useState } from "react";
export default function Glass({ index, toggle }) {
  const [hover, H] = useState(-1);
  return (
    <Canvas
      frameloop="demand"
      dpr={[1, 1.4]}
      camera={{ position: [5, 5, 7], fov: 37 }}
      gl={{ powerPreference: "low-power" }}
    >
      <ambientLight intensity={1.6} />
      <directionalLight position={[2, 5, 4]} intensity={3} />
      {[0, 1, 2, 3].map((i) => (
        <group
          key={i}
          position={[
            i === index ? 0.42 : 0,
            1.65 - i * 1.1 + (hover === i ? 0.19 : 0),
            i === index ? 0.6 : 0,
          ]}
          onPointerOver={(e) => {
            e.stopPropagation();
            H(i);
          }}
          onPointerOut={() => H(-1)}
          onClick={(e) => {
            e.stopPropagation();
            toggle(i);
          }}
        >
          <RoundedBox args={[3.35, 0.16, 3.35]} radius={0.07} smoothness={3}>
            <meshPhysicalMaterial
              color={
                index === i || hover === i
                  ? "#227aff"
                  : i === 3
                    ? "#003ded"
                    : "#83bdff"
              }
              transparent
              opacity={index < 0 || index === i ? 0.8 : 0.38}
              roughness={0.2}
              clearcoat={1}
            />
          </RoundedBox>
          {Array.from({ length: [3, 5, 6, 9][i] }, (_, n) => (
            <RoundedBox
              key={n}
              args={
                i === 0
                  ? [2.4, 0.06, 0.35]
                  : i === 2
                    ? [0.65, 0.34, 0.7]
                    : i === 3
                      ? [0.09, 0.04, 1.9]
                      : [0.36, 0.1, 0.36]
              }
              radius={0.02}
              position={
                i === 1
                  ? [Math.sin(n * 1.257), 0.15, Math.cos(n * 1.257)]
                  : i === 0
                    ? [0, 0.12, n - 0.95]
                    : i === 2
                      ? [(n % 3) - 1, 0.24, Math.floor(n / 3) - 0.5]
                      : [n * 0.3 - 1.2, 0.12, 0]
              }
            >
              <meshStandardMaterial color="#e2f6ff" />
            </RoundedBox>
          ))}
        </group>
      ))}
    </Canvas>
  );
}
