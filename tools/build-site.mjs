// Netlify build: copies src/ to dist-site/. With PROTECT_CONTENT=true the text of lessons 2+ is removed from the
// public files (it is served from the database to paying users instead).
import { cpSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { loadCourses, root } from "./load-courses.mjs";

const out = join(root, "dist-site");
rmSync(out, { recursive: true, force: true });
cpSync(join(root, "src"), out, { recursive: true });

if (process.env.PROTECT_CONTENT === "true") {
  const { COURSES, head } = loadCourses();
  for (const c of Object.values(COURSES)) {
  c.lessons.forEach((l) => { delete l.b; }); // raw copy of the text carried over from the source, never needed at runtime
  if (!c.free) c.lessons.forEach((l, k) => { if (k > 0) l.body = null; });
}
  writeFileSync(join(out, "js/data/courses.js"), head + "var COURSES = " + JSON.stringify(COURSES) + ";\n");
  console.log("PROTECT_CONTENT: paid lesson text removed from the public site");
}
console.log("Built dist-site");
