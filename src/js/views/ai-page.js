/**
 * Standalone AI chat page (#ai). Not linked from the menu any more.
 *
 * NOTE: classic script (no modules). Top-level names are shared globals; load order is set in index.html.
 */

function aiPage() {
  return '<section class="page"><div class="eye">Live AI</div><h1 style="font-size:40px">Ask Studio Protocol AI</h1><p class="mut">Ask any shooting question. It uses your saved equipment and stays on technique: no marketing or editing. One creator, no crew, never shoot alone.</p><p id="aistat" class="mut sm" role="status">Connecting to live AI…</p><div class="box"><div id="aioff" class="mut sm">Live AI isn’t connected yet.</div><div id="aion" hidden><div id="aiout"></div><div class="chips" style="margin:8px 0"><button class="sec" data-aiq="How do I light food with one window and a white card?">One-window food</button><button class="sec" data-aiq="How do I shoot smooth handheld video without a gimbal?">Smooth handheld</button><button class="sec" data-aiq="How do I avoid reflections on a shiny car?">Shiny car</button></div><div class="field"><textarea id="aiq" placeholder="e.g. My nightclub video is dark and grainy. I have a camera, a fast lens and a gimbal."></textarea></div><button id="aisend">Ask</button></div></div></section>';
}
