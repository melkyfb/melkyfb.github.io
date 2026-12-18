import { useEffect, useState, lazy, Suspense } from "react";
const Glass = lazy(() => import("./Glass"));
export default function Stack({ pt }: { pt: boolean }) {
  const [index, set] = useState(-1),
    [ready, enable] = useState(false);
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => setReduced(preference.matches);
    syncMotion();
    preference.addEventListener("change", syncMotion);
    const gl = document.createElement("canvas").getContext("webgl2");
    if (gl) {
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      enable(true);
    }
    return () => preference.removeEventListener("change", syncMotion);
  }, []);
  const layers = [
    ["Frontend", "React · TypeScript · JavaScript", "awesome-download-manager"],
    ["Backend", "Java · REST · Python", "colabora"],
    ["Cloud", "AWS · Terraform · Docker", "robot-fleet-telemetry"],
    ["DevOps", "Git · GitHub Actions · CDK", "hermes-cloud-infra"],
  ];
  const toggle = (i: number) => set(i === index ? -1 : i);
  const fallback = (
    <img
      loading="lazy"
      src="/stack.webp"
      width="588"
      height="688"
      alt=""
      onClick={(e) => {
        const bounds = e.currentTarget.getBoundingClientRect();
        const y = (e.clientY - bounds.top) / bounds.height;
        const x = Math.abs((e.clientX - bounds.left) / bounds.width - 0.5);
        if (x > 0.37) return;
        toggle(
          [0.35, 0.53, 0.71].filter((limit) => y > limit - x * 0.34).length,
        );
      }}
    />
  );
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
          <Suspense fallback={fallback}>
            <Glass index={index} toggle={toggle} reduced={reduced} />
          </Suspense>
        ) : (
          fallback
        )}
      </div>
    </div>
  );
}
