// npm run pages: builds the static copy of Tick for GitHub Pages into github-pages/out.
// The app itself is not changed. A copy of it, with the few server parts swapped for browser ones,
// is built once for each sample day, because a static page can only show one of them.
import { execSync } from "node:child_process";
import { cpSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";

const here = import.meta.dirname;
const root = dirname(here);
const work = join(root, ".pages");
const out = join(here, "out");
const site = process.env.SITE_PATH ?? "/tick";
const at = (...path) => join(work, ...path);

function change(file, pairs) {
  let text = readFileSync(at(file), "utf8").replaceAll("\r\n", "\n");
  for (const [from, to] of pairs) {
    if (!text.includes(from)) throw new Error(`${file} has changed. Can't find: ${from}`);
    text = text.replaceAll(from, () => to);
  }
  writeFileSync(at(file), text);
}
function write(file, text) {
  mkdirSync(dirname(at(file)), { recursive: true });
  writeFileSync(at(file), text);
}

rmSync(work, { recursive: true, force: true });
rmSync(out, { recursive: true, force: true });
mkdirSync(work);
for (const name of ["app", "components", "lib", "package.json", "tsconfig.json"]) {
  cpSync(join(root, name), at(name), { recursive: true });
}

cpSync(join(here, "session.ts"), at("lib/session.ts"));
cpSync(join(here, "visit.ts"), at("lib/visit.ts"));
cpSync(join(here, "actions.ts"), at("app/actions.ts"));
cpSync(join(here, "Gate.tsx"), at("components/Gate.tsx"));
change("app/actions.ts", [['"./visit"', '"@/lib/visit"']]);
change("components/Gate.tsx", [['"./visit"', '"@/lib/visit"']]);
change("app/layout.tsx", [
  ['import "./globals.css";', 'import { Gate } from "@/components/Gate";\nimport "./globals.css";'],
  ["<body>{children}</body>", "<body>\n        <Gate />\n        {children}\n      </body>"],
]);

// The setup checks, run in the browser
change("app/setup/actions.ts", [
  ['"use server";', '"use client";'],
  ['import { cookies } from "next/headers";\nimport { redirect } from "next/navigation";\n', ""],
  [
    'import { SCENARIO_COOKIE, SETUP_COOKIE, cookieOptions, reachStep } from "@/lib/session";',
    'import { PERSON } from "@/lib/account";\nimport { go, readVisit, saveVisit } from "@/lib/visit";\n\nconst reachStep = async (_: number) => ({ person: PERSON, done: readVisit().done });',
  ],
  ["(await cookies()).set(SETUP_COOKIE, String(now), cookieOptions);", "saveVisit({ done: now });"],
  ['(await cookies()).set(SCENARIO_COOKIE, "fresh", cookieOptions);', 'saveVisit({ scenario: "fresh" });'],
  ["/setup/agreement?signing=", "/setup/agreement/"],
  ["  redirect(", "  return go("],
]);
write(
  "app/setup/page.tsx",
  "export default function SetupPage() {\n  return null; // Gate.tsx sends people on\n}\n",
);

// Pages that read ?something= become one page for each answer
function split(folder, name, params, imports = "") {
  renameSync(at(folder, "page.tsx"), at(folder, "view.tsx"));
  write(
    `${folder}/page.tsx`,
    `import View from "./view";

export { metadata } from "./view";

export default function Page() {
  return <View searchParams={Promise.resolve({})} />;
}
`,
  );
  write(
    `${folder}/[${name}]/page.tsx`,
    `${imports}import View from "@/${folder}/view";

export { metadata } from "@/${folder}/view";

export const generateStaticParams = async () => ${params};

export default function Page({ params }: { params: Promise<{ ${name}: string }> }) {
  return <View searchParams={params} />;
}
`,
  );
}
const months = "(await getAccount()).months.map((m) => ({ month: m.key }))";
split("app/setup/agreement", "signing", '[{ signing: "cancelled" }, { signing: "failed" }]');
split("app/dashboard/deposits", "month", months, 'import { getAccount } from "@/lib/session";\n');
change("app/dashboard/deposits/view.tsx", [["/dashboard/deposits?month=", "/dashboard/deposits/"]]);

const statement = "app/dashboard/statements/[month]";
const params = `\nexport const generateStaticParams = async () => ${months};\n`;
for (const file of [`${statement}/page.tsx`, `${statement}/invoice/page.tsx`]) {
  change(file, [["\nexport default async function", `${params}\nexport default async function`]]);
}
renameSync(at(statement, "csv"), at(statement, "deposits.csv"));
change(`${statement}/deposits.csv/route.ts`, [
  ["\nexport async function GET", `\nexport const dynamic = "force-static";\n${params}\nexport async function GET`],
  ['new Response("Statement not found", { status: 404 })', 'new Response("No statement yet")'],
]);
change(`${statement}/page.tsx`, [
  [
    "href={`/dashboard/statements/${key}/csv`} download",
    "href={`${process.env.NEXT_PUBLIC_BASE}/dashboard/statements/${key}/deposits.csv`} download={`tick-${key}.csv`}",
  ],
]);
// Pages adds a slash to the end of every address
change("components/dashboard/Tabs.tsx", [
  ["usePathname();", 'usePathname().replace(/(.)\\/$/, "$1");'],
]);

write(
  "next.config.ts",
  `import type { NextConfig } from "next";

const config: NextConfig = {
  output: "export",
  trailingSlash: true,
  basePath: process.env.NEXT_PUBLIC_BASE,
  turbopack: { root: ${JSON.stringify(root)} },
};

export default config;
`,
);

const list = readFileSync(at("lib/account.ts"), "utf8").match(/SCENARIOS = \{([\s\S]*?)\}/)[1];
const scenarios = [...list.matchAll(/^\s*(\w+):/gm)].map((match) => match[1]);
for (const scenario of scenarios) {
  const base = scenario === "usual" ? site : `${site}/${scenario}`;
  console.log(`\n${scenario}: ${base}`);
  rmSync(at("out"), { recursive: true, force: true });
  execSync("npx next build", {
    cwd: work,
    stdio: "inherit",
    env: {
      ...process.env,
      NEXT_PUBLIC_ROOT: site,
      NEXT_PUBLIC_BASE: base,
      NEXT_PUBLIC_SCENARIO: scenario,
    },
  });
  cpSync(at("out"), scenario === "usual" ? out : join(out, scenario), { recursive: true });
}
// On Windows, Next.js saves the preload file "__next.a.b.txt" as "__next.a\b.txt", where the site
// can't find it. Put the dots back.
const folders = readdirSync(out, { recursive: true, withFileTypes: true }).filter(
  (entry) => entry.isDirectory() && entry.name.startsWith("__next."),
);
for (const { parentPath, name } of folders) {
  const folder = join(parentPath, name);
  for (const file of readdirSync(folder, { recursive: true, withFileTypes: true })) {
    if (!file.isFile()) continue;
    const from = join(file.parentPath, file.name);
    renameSync(from, join(parentPath, relative(parentPath, from).split(sep).join(".")));
  }
  rmSync(folder, { recursive: true });
}
writeFileSync(join(out, ".nojekyll"), ""); // or GitHub leaves out the _next folder
rmSync(work, { recursive: true, force: true });
console.log(`\nBuilt ${scenarios.length} copies into github-pages/out`);
