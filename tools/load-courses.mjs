// Evaluates src/js/data/courses.js in a sandbox and returns { C, COURSES, head }.
// head = the part of the file before the lesson text (catalogue and helpers), used by build-site.
import { readFileSync } from "node:fs";
import { createContext, runInContext } from "node:vm";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const root = join(dirname(fileURLToPath(import.meta.url)), "..");
export function loadCourses() {
  const file = join(root, "src/js/data/courses.js");
  const text = readFileSync(file, "utf8");
  const ctx = createContext({});
  runInContext(text + "\n;this.__C = C; this.__COURSES = COURSES;", ctx);
  const cut = text.indexOf("var L0");
  if (cut < 0) throw new Error("var L0 not found in courses.js");
  return { C: ctx.__C, COURSES: JSON.parse(JSON.stringify(ctx.__COURSES)), head: text.slice(0, cut) };
}
