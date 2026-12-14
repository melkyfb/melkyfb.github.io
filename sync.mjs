import { writeFileSync } from "node:fs";
let data = {};
try {
  const res = await fetch(
    "https://api.github.com/users/melkyfb/repos?per_page=100",
    {
      signal: AbortSignal.timeout(9000),
      headers: process.env.GITHUB_TOKEN
        ? { Authorization: "Bearer " + process.env.GITHUB_TOKEN }
        : {},
    },
  );
  if (!res.ok) throw Error(res.statusText);
  for (const {
    name,
    language,
    stargazers_count,
    forks_count,
    pushed_at,
    license,
  } of await res.json())
    data[name] = {
      language,
      stars: stargazers_count,
      forks: forks_count,
      date: pushed_at.slice(0, 10),
      license: license?.spdx_id,
    };
} catch (e) {
  console.warn(e.message);
}
writeFileSync("src/repos.json", JSON.stringify(data));
