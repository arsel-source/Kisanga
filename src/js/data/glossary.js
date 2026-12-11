/**
 * Plain-language glossary for beginners: [term, meaning]. Shown on the Glossary page (#glossary).
 * Keep each meaning to one or two short sentences with no other jargon.
 *
 * NOTE: classic script (no modules). Top-level names are shared globals; load order is set in index.html.
 */
var GLOSSARY = [
  ["Aperture (f-stop)", "How wide the lens opens. A smaller f-number, such as f/1.8, means a wider opening: more light and a blurrier background."],
  ["Shutter speed", "How long the camera collects light, such as 1/125 of a second. Fast freezes movement; slow blurs it and lets in more light."],
  ["ISO", "How sensitive the camera is to light. Higher ISO brightens dark scenes but adds grainy specks called noise."],
  ["Exposure", "How bright or dark a photo is. Aperture, shutter speed and ISO all affect it."],
  ["Noise", "Grainy specks that show up in dark photos, especially at high ISO."],
  ["White balance", "A setting that makes white things look white under different lights, so colors look natural."],
  ["Focal length", "How zoomed in a lens is, in millimeters. A bigger number looks closer, like 85 mm; a smaller one looks wider, like 24 mm."],
  ["Depth of field", "How much of the scene, front to back, looks sharp. A wide aperture gives a shallow depth of field with a blurry background."],
  ["Composition", "How you arrange things inside the frame."],
  ["Rule of thirds", "Imagine the frame divided into a 3 by 3 grid. Placing your subject near a line or crossing often looks balanced."],
  ["Soft light", "Light from a large source, such as a window or cloudy sky. It makes gentle shadows."],
  ["Hard light", "Light from a small, bright source, such as direct midday sun. It makes sharp, dark shadows."],
  ["Golden hour", "The hour or so after sunrise and before sunset, when sunlight is warm and soft."],
  ["Key light", "The main light on your subject."],
  ["Fill light", "A softer light, or a reflector, that brightens the shadows left by the key light."],
  ["Reflector", "Anything that bounces light back, such as a white card or foam board."],
  ["Softbox", "A light with a fabric front that spreads the light out to make it soft."],
  ["Histogram", "A small graph showing how bright the different parts of a photo are. It helps you check exposure."],
  ["RAW", "A file type that keeps extra detail for editing. JPEG is a smaller, ready-to-use file."],
  ["Frame rate (fps)", "How many pictures per second a video records. 24 fps is the traditional movie look."],
  ["Picture profile", "A built-in look in your camera, such as standard or neutral, that sets contrast and color."],
  ["Log profile (S-Log3)", "A very flat, gray video look made to be color graded afterwards. Most beginners don’t need it."],
  ["Polarizer", "A filter that cuts glare and reflections, for example on car paint, glass and water."],
  ["ND filter", "Like sunglasses for your lens. It lets you use a wide aperture or slow shutter in bright light."],
  ["Tripod", "A three-legged stand that holds the camera still."],
  ["Gimbal", "A motorized handheld stabilizer that keeps video smooth while you move."],
  ["Vertical video (9:16)", "Video that is taller than it is wide, the shape used by phone-first apps."]
];

/** Glossary page: searchable list of plain-language terms. */
function glossaryView() {
  return '<section class="page"><h2>Glossary</h2><p class="mut">Plain-language meanings. No question is too basic.</p>'
      + '<input id="gq" placeholder="Search a word"><div id="gl" style="margin-top:14px">' + glossaryList("") + "</div></section>";
}
function glossaryList(q) {
  q = (q || "").toLowerCase();
  var r = GLOSSARY.filter(function(g) { return !q || (g[0] + " " + g[1]).toLowerCase().indexOf(q) >= 0; });
  return r.length ? r.map(function(g) {
    return '<div class="box soft" style="margin-bottom:10px"><b>' + esc(g[0]) + "</b><p style=\"margin:6px 0 0\">" + esc(g[1]) + "</p></div>";
  }).join("") : '<div class="box soft">No match. Try another word.</div>';
}
