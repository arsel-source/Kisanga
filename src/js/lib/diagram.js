/**
 * Small illustrative lighting diagram (SVG) used in course lessons.
 *
 * NOTE: classic script (no modules). Top-level names are shared globals; load order is set in index.html.
 */

function diagram(c) {
  var d = '<svg viewBox="0 0 300 200" width="100%" style="max-width:420px;color:var(--fg)" role="img" aria-label="Illustrative lighting diagram"><rect x="1" y="1" width="298" height="198" rx="12" fill="none" stroke="var(--line)"/><circle cx="150" cy="80" r="15" fill="var(--soft)" stroke="currentColor"/><text x="130" y="112">Subject</text><path d="M138 168l12-20 12 20z" fill="currentColor"/><text x="128" y="188">Camera</text>';
  if (c == "motion") d += '<path d="M50 150Q150 120 250 150" fill="none" stroke="currentColor" stroke-dasharray="5 4"/><path d="M250 150l-9-6m9 6l-9 7" stroke="currentColor" fill="none"/><text x="92" y="136">Planned move</text>';
  else if (c == "low") d += '<circle cx="55" cy="45" r="9" fill="none" stroke="currentColor"/><circle cx="245" cy="50" r="9" fill="none" stroke="currentColor"/><path d="M62 52L138 76M238 56L162 76" stroke="currentColor" stroke-dasharray="4 4"/><text x="28" y="30">Practical light</text><text x="205" y="35">Practical light</text>';
  else if (c == "light" && F.fu == 0) d += '<rect x="12" y="30" width="10" height="60" fill="var(--soft)" stroke="currentColor"/><text x="10" y="22">Window</text><path d="M24 55L134 76" stroke="currentColor" stroke-dasharray="4 4"/><rect x="236" y="62" width="8" height="42" fill="var(--soft)" stroke="currentColor"/><text x="208" y="122">White card</text>';
  else d += '<rect x="38" y="38" width="30" height="14" rx="3" transform="rotate(-35 53 45)" fill="currentColor"/><path d="M66 56L136 74" stroke="currentColor" stroke-dasharray="4 4"/><text x="20" y="28">Key light ~45°</text><rect x="236" y="62" width="8" height="42" fill="var(--soft)" stroke="currentColor"/><text x="208" y="122">White card</text>';
  return d + '</svg><p class="mut sm" style="margin:4px 0 0">Illustrative, not to scale.</p>';
}
