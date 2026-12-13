import { useEffect, useState, lazy, Suspense } from "react";
const Glass = lazy(() => import("./Glass"));
export default function Stack({ pt }: { pt: boolean }) {
  const [index, set] = useState(-1),
    [ready, enable] = useState(false);
  useEffect(() => {
    if (
      navigator.hardwareConcurrency <= 4 ||
      matchMedia("(prefers-reduced-motion:reduce)").matches
    )
      return;
    const gl = document.createElement("canvas").getContext("webgl2");
    if (gl) {
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      enable(true);
    }
  }, []);
  const layers = [
    ["Frontend", "React · TypeScript · JavaScript", "melkyfb.github.io"],
    ["Backend", "Java · REST · Python", "my-ai-scripts"],
    ["Cloud", "AWS · Terraform · Docker", "robot-fleet-telemetry"],
    ["DevOps", "Git · GitHub Actions · CDK", "hermes-cloud-infra"],
  ];
  const toggle = (i: number) => set(i === index ? -1 : i);
  return (
    <div className="duo">
      <div>
        {layers.map(([name, tech, slug], i) => (
          <div className="row" key={name}>
            <button aria-expanded={index === i} onClick={() => toggle(i)}>
              {name} {index === i ? "−" : "+"}
            </button>
            {index === i && (
              <p>
                {tech}
                <br />
                <a href={(pt ? "projetos/" : "projects/") + slug + "/"}>
                  {slug}
                </a>
              </p>
            )}
          </div>
        ))}
      </div>
      <div className="view" aria-hidden="true">
        {ready ? (
          <Suspense fallback={null}>
            <Glass index={index} toggle={toggle} />
          </Suspense>
        ) : (
          layers.map(([name], i) => (
            <button
              tabIndex={-1}
              className="plate"
              key={name}
              onClick={() => toggle(i)}
              style={{
                top: 12 + i * 17 + "%",
                zIndex: 4 - i,
                background: index === i ? "#317aff" : undefined,
              }}
            >
              {name}
            </button>
          ))
        )}
      </div>
    </div>
  );
}
