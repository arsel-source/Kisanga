/**
 * Course catalogue. C = 16 course entries [title, industry, format, level, gear tier,
 * techniques, gear]. COURSES holds the written lesson content, keyed by catalogue index (0, 1, 4, 5 and 15 are written drafts; 15 is the beginner entry point).
 *
 * NOTE: classic script (no modules). Top-level names are shared globals; load order is set in index.html.
 */

var C = [
  ["Restaurant menu photography", "Food & restaurants", "Photography", "Beginner", "Minimal", "One-light setups,Studio lighting,Composition", "Camera, lens, one soft light, white card"],
  ["Food and drink hero video", "Food & restaurants", "Videography", "Beginner", "Minimal", "One-light setups,Camera movements", "Camera, lens, one light, slider"],
  ["Studio fashion photography", "Clothing & fashion", "Photography", "Beginner", "Intermediate", "Studio lighting,Composition", "Camera, lens, key light, fill light, backdrop"],
  ["Fashion lookbook video, one light", "Clothing & fashion", "Videography", "Intermediate", "Minimal", "One-light setups,Camera movements", "Camera, lens, one light, reflector"],
  ["Clean clothing product photography", "Products", "Photography", "Beginner", "Minimal", "One-light setups,Studio lighting,Composition", "Camera, lens, one softbox, flat surface"],
  ["Automotive exterior photography", "Automotive detailing", "Photography", "Beginner", "Minimal", "Natural light,Outdoor shooting,Composition,Reflections", "Camera, lens, natural light, polarizer"],
  ["Automotive commercial angles", "Automotive detailing", "Videography", "Beginner", "Minimal", "Camera movements,Outdoor shooting", "Camera, lens, handheld or optional stabilizer"],
  ["Food truck commercial production", "Food trucks", "Videography", "Beginner", "Minimal", "Natural light,Camera movements,Low light", "Camera, lens, available light"],
  ["Food truck street photography", "Food trucks", "Photography", "Beginner", "Minimal", "Natural light,Outdoor shooting,Composition", "Camera, lens, available light"],
  ["Roofing and construction video", "Roofing & construction", "Videography", "Intermediate", "Intermediate", "Outdoor shooting,Camera movements", "Camera, lens, gimbal, optional drone"],
  ["Construction progress photography", "Roofing & construction", "Photography", "Beginner", "Minimal", "Outdoor shooting,Composition", "Camera, wide lens, tripod"],
  ["Fireworks and live event capture", "Fireworks & events", "Photography", "Intermediate", "Intermediate", "Low light,Outdoor shooting", "Camera, tripod, remote shutter, fast lens"],
  ["Haunted house atmosphere video", "Haunted houses", "Videography", "Intermediate", "Advanced", "Atmospheric lighting,Low light,Camera movements", "Camera, gimbal, LED wands, fog"],
  ["Nightclub photography", "Nightclubs", "Photography", "Intermediate", "Advanced", "Low light,Atmospheric lighting", "Camera, fast lens, flash with gel"],
  ["Nightclub video, one operator", "Nightclubs", "Videography", "Intermediate", "Advanced", "Low light,Camera movements,Atmospheric lighting", "Camera, gimbal, fast lens"],
  ["Photography basics for absolute beginners", "Foundations", "Photography", "Beginner", "Minimal", "Composition,Natural light", "A phone or any camera"],
  ["Photograph what you sell in 14 days", "Foundations", "Photography", "Beginner", "Minimal", "Natural light,Composition", "A phone, a window, a white sheet or card"]
];
/** Index of the beginner entry course, linked from the home page and Learn. */
var START_COURSE = 15;
/** Index of the guided 14-day program. */
var PROGRAM_COURSE = 16;
var IND = [...new Set(C.map(function(c) {
  return c[1];
}))];
var LS = ["Equipment and minimal alternative", "Setup and lighting diagram", "Camera settings and why", "Full shoot, start to finish", "Common mistakes and fixes"];
var L0 = [
  { t: "Equipment and a minimal alternative", b: `<p>You need less than you think: a camera or phone, one lens around 35–50 mm (equivalent), a window, and two cards.</p><ul><li><b>Light:</b> a large window, or one soft LED panel as a stand-in.</li><li><b>White card or foam board:</b> bounces light back into the shadows.</li><li><b>Black card:</b> deepens shadows and adds shape.</li><li><b>Small tripod or a stack of books:</b> keeps your framing consistent.</li></ul><p><b>Minimal alternative:</b> a phone, a window and a sheet of white paper is enough to learn every principle in this course.</p>` },
  { t: "Setup and lighting diagram", b: `<p>Put the table about 1 m from a window and turn off the room lights so the colour of the light stays consistent. Place the dish so the window is to its side or slightly behind it; this shows texture and gloss.</p>{{DIAG}}<ol><li>Start with the window at about 90° to your lens axis (pure side light).</li><li>Add a white card on the opposite side, close to the plate, until the shadows open up.</li><li>If the image looks flat, move the card further away or add a black card on the shadow side.</li></ol>` },
  { t: "Camera settings and why", b: `<p>Treat these as starting points and adjust from your screen.</p><ul><li><b>Aperture:</b> f/2.8 to f/4 for one hero dish with a soft background; f/5.6 to f/8 for flat-lays or several plates.</li><li><b>ISO:</b> base to 400. Raise it before letting handheld shutter drop below 1/125 s.</li><li><b>Shutter:</b> 1/125 s or faster handheld; slower is fine on a tripod if the food is still.</li><li><b>White balance:</b> set it manually (daylight, about 5500 K) so colour doesn’t drift between shots.</li><li><b>Exposure:</b> protect the highlights, then brighten slightly (about +0.3 to +0.7 EV) for a fresh look.</li></ul><p><b>Phone:</b> use the main or 2× lens, not ultra-wide. Tap the nearest edge of the food to focus and lower the exposure slider if highlights burn.</p>` },
  { t: "Full shoot, start to finish", b: `<ol><li>Set up with a stand-in plate and take test frames, so the real dish sits under the light for only a minute.</li><li>Plate carefully, wipe the rim, and add garnish and finishing oil or sauce last.</li><li>Shoot the hero angle first, then a 45° view, an overhead frame and a close detail.</li><li>Zoom into the nearest edge of the food to check focus.</li><li>Take a clean variation with fewer props, then one with a hand or utensil for scale.</li></ol>` },
  { t: "Common mistakes and fixes", b: `<ul><li><b>Yellow or mixed colour:</b> room lights plus window. Turn the room lights off.</li><li><b>Flat, greasy look:</b> light from the front or on-camera flash. Move the light to the side or back.</li><li><b>Distorted plates:</b> lens too wide or too close. Step back and use 35–50 mm equivalent.</li><li><b>Muddy brown food:</b> underexposed. Brighten and open the shadows with the white card.</li><li><b>Cluttered frame:</b> clear the background and check all four edges before shooting.</li></ul><p><b>Safety:</b> keep hot dishes and glassware away from table edges, and tell someone where you are when you shoot in a kitchen after hours.</p>` }
];

/* Extra lesson fields for course 0 (L0 above holds the titles and bodies). */
var META0 = [
  { min: 4, practice: "Gather the gear and set the table 1 m from a window. Take one test photo.", brief: "Show every item on the table, the window, the white card and the black card. Demonstrate the phone-only version." },
  { min: 8, studio: ["Food", 0], practice: "Shoot your dish with the window at 90°, 45° and behind it. Compare the shadows and the texture.", brief: "Overhead shot of the table layout with a tape measure. Shoot one dish at three window angles. Show the white card moving closer and further." },
  { min: 7, practice: "Shoot the same plate at f/2.8, f/4 and f/5.6 and see how much of the dish stays sharp.", brief: "Screen-record the camera or phone settings and show each setting's effect side by side." },
  { min: 10, practice: "Do a full five-frame shoot of one dish in under 10 minutes.", brief: "Real-time shoot with a timer on screen. Show the stand-in plate swap and the plating order." },
  { min: 6, practice: "Review your last shoot and find which mistake from this list you made.", brief: "Show five bad photos next to the fixed versions. Keep it under 6 minutes." }
];

/**
 * Written course drafts, keyed by catalogue index in C.
 * Lesson fields: t title, min minutes, body HTML ({{DIAG}} = lighting diagram), practice task,
 * studio [kind, presetIndex] for the Virtual Studio button, brief = owner-only recording brief.
 * Content needs expert review and original video before launch.
 */
var COURSES = {
  0: {
    outcome: "light, shoot and plate a restaurant dish with one window and two cards.",
    lessons: L0.map(function (l, k) { return Object.assign({ body: l.b }, l, META0[k]); })
  },
  4: {
    outcome: "photograph clothing cleanly and consistently with one soft light and a few cards.",
    lessons: [
      {
        t: "What you need and why", min: 4,
        body: `<p>Clean product photos come from control, not expensive gear.</p><ul><li><b>Light:</b> one large soft source, either a big window or a softbox.</li><li><b>White foam boards (two):</b> bounce light into the shadows.</li><li><b>Black card:</b> adds edge definition when a garment looks flat.</li><li><b>Surface:</b> a clean white sheet or table, plus a tripod or a stand that holds the camera over it.</li><li><b>Prep tools:</b> a steamer and a lint roller.</li></ul><p><b>Minimal alternative:</b> a phone, a window, white paper and a stack of books is enough to learn everything here.</p>`,
        practice: "Set up your surface next to a window and take one test photo of any garment.",
        brief: "Show the full kit laid out, then the phone, window and paper version. Explain what each item does in one sentence."
      },
      {
        t: "Lighting a flat-lay", min: 8, studio: ["Product", 2],
        body: `<p>Place the garment flat and put the light to one side and slightly above it, at about 45°. Put a white card on the opposite side to open the shadows. Keep the camera directly above the garment.</p><ol><li>Light from one side only, so every shadow falls the same way across the whole set.</li><li>Move the white card closer until the fabric folds still show shape but no shadow looks dark.</li><li>For hanging garments, light from the side and keep the background plain and well away from the garment.</li></ol>`,
        practice: "Shoot one garment with the light on the left, then on the right. Choose the side that shows the fabric best and use it for the whole set.",
        brief: "Overhead rig shot. Show the light and card positions with measurements, then compare two light directions on the same garment."
      },
      {
        t: "Camera settings and consistency", min: 7,
        body: `<p>Consistency matters more than any single setting, because a shop page needs matching photos.</p><ul><li><b>Lens:</b> 50 to 85 mm equivalent to avoid distortion at the edges.</li><li><b>Aperture:</b> f/5.6 to f/8 so the whole garment is sharp.</li><li><b>ISO and shutter:</b> base ISO on a tripod; use a 2-second timer or remote to avoid shake.</li><li><b>White balance:</b> set it manually from a gray card, not auto.</li><li><b>Exposure:</b> use the histogram and keep the whites from clipping.</li><li><b>Distance and height:</b> mark the tripod position so every garment is shot the same way.</li></ul>`,
        practice: "Shoot three different garments from exactly the same position and settings. Check that they look like a set.",
        brief: "Screen-record settings. Show a floor mark for the tripod and a before/after of inconsistent versus consistent photos."
      },
      {
        t: "Preparing and styling the garment", min: 9,
        body: `<ol><li>Steam out wrinkles and remove lint before you shoot. Fixing these later takes much longer.</li><li>Shape the garment: fold sleeves neatly, and use tissue paper inside to give it volume.</li><li>Use clips or tape behind the fabric to remove gaps and keep edges straight.</li><li>Shoot a set of five: front, back, close-up of the label, close-up of fabric texture and one detail such as a seam or button.</li><li>Check all four edges of the frame before every shot.</li></ol><p><b>Safety:</b> let the steamer cool before moving it, and keep cables off the floor around your tripod.</p>`,
        practice: "Prepare and shoot one garment as a full set of five frames.",
        brief: "Real-time prep of a creased garment: steam, shape, tissue, clips. Then show the five-shot set."
      },
      {
        t: "Color accuracy and common mistakes", min: 6,
        body: `<ul><li><b>Wrong color:</b> set white balance from a gray card and keep colored walls away from the garment.</li><li><b>Mixed light:</b> turn off room lights so only one light source touches the garment.</li><li><b>Wrinkles and lint:</b> steam and roll before every shoot.</li><li><b>Tilted or uneven frames:</b> use a level and the grid on your screen.</li><li><b>Clipped whites:</b> lower the exposure until white garments still show fabric detail.</li><li><b>Inconsistent size:</b> keep the garment the same size in frame across the whole set.</li></ul><p>Check your final colors on a phone and a laptop. If one looks different from the real fabric, fix the white balance first.</p>`,
        practice: "Compare your photo to the real garment in daylight. Adjust until the colors match.",
        brief: "Side-by-side of the real garment and photos with wrong and right white balance."
      }
    ]
  },
  5: {
    outcome: "photograph a car exterior with clean reflections, strong angles and a safe routine.",
    lessons: [
      {
        t: "Where to shoot and what you need", min: 5,
        body: `<p>The location matters as much as the camera.</p><ul><li><b>Place:</b> open shade or an overcast day, with a clean, uncluttered background and nothing bright behind you that will reflect in the paint.</li><li><b>Gear:</b> your camera, a lens around 35 to 85 mm equivalent, a polarizer and a microfiber cloth. A tripod helps at dusk.</li><li><b>Car:</b> wash it first. Dirt and smudges show up in every photo.</li></ul><p><b>Safety first:</b> shoot on private or closed ground, never in live traffic, and tell someone where you are. Don't shoot alone.</p>`,
        practice: "Find a safe location and walk around it. Note where the background is cleanest.",
        brief: "Scout a good and a bad location. Show the safety checks: surroundings, traffic, a second person nearby."
      },
      {
        t: "Light and reflections", min: 9, studio: ["Car", 3],
        body: `<p>A car is a mirror. You can't remove reflections, but you can control what shows in them.</p><ol><li>Choose open shade or overcast light, which gives smooth, even reflections.</li><li>Move the car, not just yourself, until the reflection on the door is a clean sky gradient or a dark neutral area.</li><li>Rotate your polarizer slowly while watching the screen until the glare drops.</li><li>At golden hour, shoot with the sun behind or to the side so the paint shows shape.</li></ol><p>Avoid hard midday sun: it creates bright spots and dark patches that are hard to fix.</p>`,
        practice: "Photograph the same car from the same spot with the polarizer at three rotations. Compare the reflections.",
        brief: "Same car, three polarizer angles on screen. Show a good and a bad reflection of the background."
      },
      {
        t: "Angles and lens choice", min: 8,
        body: `<ul><li><b>Three-quarter front:</b> stand at about 45° to the front corner, with the front wheels turned slightly toward you so the wheel face shows.</li><li><b>Low angle:</b> crouch to headlight height for a stronger look.</li><li><b>Side profile:</b> stay square to the car and keep the camera level.</li><li><b>Distance:</b> step back and zoom in. A wide lens used close distorts the car.</li><li><b>Details:</b> badge, wheel, headlight, interior and one close-up of the paint.</li></ul>`,
        practice: "Shoot the same car from five angles and pick your strongest two.",
        brief: "Walk around the car and demonstrate each angle with an on-screen example of good and distorted framing."
      },
      {
        t: "Settings and shooting routine", min: 8,
        body: `<ul><li><b>Aperture:</b> f/5.6 to f/8 for a sharp car.</li><li><b>ISO and shutter:</b> base ISO, and 1/125 s or faster handheld. Use a tripod at dusk.</li><li><b>White balance:</b> choose daylight or set it from a gray card so the paint color stays true.</li><li><b>Exposure:</b> protect the highlights on the paint, then check the histogram.</li></ul><ol><li>Check the car is clean.</li><li>Position the car for clean reflections.</li><li>Shoot wide shots first, then angles, then details, then the interior.</li><li>Walk around once more to check the horizon, distractions and wheel angle.</li></ol>`,
        practice: "Run the full routine on one car in under 30 minutes.",
        brief: "Timed full run-through with a checklist on screen."
      },
      {
        t: "Common mistakes and fixes", min: 6,
        body: `<ul><li><b>You in the reflection:</b> step back, zoom in, or change your angle.</li><li><b>Messy background reflected:</b> move the car.</li><li><b>Dirty paint:</b> wipe the car before each series.</li><li><b>Harsh midday sun:</b> move into shade or wait for better light.</li><li><b>Distortion:</b> use a longer lens and more distance.</li><li><b>Tilted horizon:</b> use the grid on the screen.</li><li><b>Wheels pointing away:</b> turn them toward the camera.</li></ul><p>Keep safety in mind: watch your footing around the car, and never step back into a roadway.</p>`,
        practice: "Review your photos and find two mistakes from this list. Re-shoot to fix them.",
        brief: "Five bad photos with fixes, and a short note on safety when stepping back."
      }
    ]
  }
};

/**
 * Course 1: Food and drink hero video. The first lesson explains why a flat log profile such as
 * S-Log3 is not needed for a cinematic, ready-to-post look. Written draft; needs expert review.
 */
COURSES[1] = {
  outcome: "shoot a cinematic vertical food or drink clip in-camera, with no log profile and no grading.",
  lessons: [
    {
      t: "You don’t always need S-Log3", min: 5,
      body: `<p>Many beginners hear that a cinematic look needs S-Log3. It doesn’t. For clips you plan to post on Instagram, you can get a rich, cinematic look in-camera, with no log profile and no color grading.</p><ul><li><b>What S-Log3 is:</b> a very flat profile built to be color graded afterwards. Straight out of the camera it looks gray and washed out.</li><li><b>What it costs you:</b> it usually needs a higher ISO than normal profiles, careful exposure, and a grade before it looks right. Underexposed log footage gets noisy fast.</li><li><b>What does the work:</b> the cinematic look comes mostly from light, contrast, depth of field, motion and framing. All of those happen before the camera profile.</li><li><b>Social apps recompress video,</b> so a clean, well-lit, well-exposed clip tends to hold up better than flat footage you have to rescue.</li></ul><p><b>Use S-Log3 when</b> you will definitely grade the footage, you need to match several cameras, or the scene is extremely contrasty. Otherwise, choose your camera’s standard or neutral profile and build the look with light.</p>`,
      practice: "Shoot a 10-second clip of a drink in your camera’s standard or neutral profile, using the light setup in lesson 2. Watch it on your phone.",
      brief: "Open by comparing the same drink in a flat log profile straight out of camera and in a standard profile with good light. Say plainly that log is optional."
    },
    {
      t: "Build the look with light", min: 8, studio: ["Food", 1],
      body: `<p>Contrast is what makes food look cinematic, and you create it with light, not the profile.</p><ol><li>Use one large soft source and put it behind or beside the drink, not in front. Backlight makes liquid glow and shows steam and condensation.</li><li>Add a white card in front to lift the shadows just enough to show the food.</li><li>Add a black card on the shadow side to keep the contrast deep.</li><li>Turn off room lights and set white balance manually (daylight, about 5500 K) so the color stays steady.</li></ol>`,
      practice: "Shoot the same drink with the light in front, beside and behind. Pick the version that feels most cinematic.",
      brief: "Overhead rig shot, then three light positions on the same drink, side by side, with a black card added at the end."
    },
    {
      t: "Camera settings for a cinematic look", min: 8,
      body: `<ul><li><b>Frame rate:</b> 24 fps (or 25 if that is your standard).</li><li><b>Shutter:</b> about double the frame rate, so 1/48 or 1/50. Faster shutters look jittery.</li><li><b>Aperture:</b> f/2.8 to f/4 for a softer background. Use an ND filter outdoors to keep that aperture.</li><li><b>ISO:</b> base ISO, raised only if you must.</li><li><b>Picture profile:</b> your camera’s standard or neutral profile, with sharpening and saturation near default.</li><li><b>White balance:</b> manual, never auto.</li><li><b>Shape:</b> shoot vertical (9:16) for Instagram and keep the main action in the middle, because apps put buttons and text near the edges.</li></ul>`,
      practice: "Set the camera exactly as listed, then shoot the same clip once with auto white balance and once with manual. Compare the color.",
      brief: "Screen-record the camera menu while setting each value. Show the jittery fast shutter next to the correct one."
    },
    {
      t: "Movement and framing for vertical", min: 8,
      body: `<ul><li><b>Slow push-in:</b> move a slider or your whole body forward over five seconds.</li><li><b>Pour shot:</b> keep the camera still and let the pour and steam do the movement.</li><li><b>Reveal:</b> start behind a prop and slide to show the drink.</li><li><b>Braced handheld:</b> elbows tucked, camera close to your chest, short moves only.</li></ul><p>Plan the first and last frame of every move. Keep each shot about three to five seconds and always shoot a still frame first and last, because you’ll need clean starts and ends.</p>`,
      practice: "Shoot three five-second moves: a slow push-in, a pour, and a reveal.",
      brief: "Show each move on a slider and handheld. Show the vertical frame guides on screen."
    },
    {
      t: "Full shoot and common mistakes", min: 9,
      body: `<ol><li>Hero shot: the finished drink or dish, wide and still.</li><li>Pour or action shot.</li><li>Detail: steam, ice, condensation, texture.</li><li>Hands entering the frame.</li><li>Final hero frame, held for three seconds.</li></ol><ul><li><b>Flat, gray footage:</b> a log profile with no grade. Switch to a standard profile.</li><li><b>Jittery motion:</b> shutter too fast. Use 1/48 or 1/50.</li><li><b>Color shifts:</b> auto white balance. Set it manually.</li><li><b>Blown highlights on glass and ice:</b> lower the exposure and soften the light.</li><li><b>Noise:</b> underexposed. Add light, don’t raise ISO.</li></ul><p><b>Safety:</b> keep hot liquids and glassware away from the table edge, and tell someone where you are when you shoot alone in a kitchen.</p>`,
      practice: "Shoot the full five-clip sequence in under 20 minutes.",
      brief: "Timed full shoot with the five-clip list on screen, then the mistakes with before and after."
    }
  ]
};

COURSES[15] = {
  free: true, // every lesson is free
  outcome: "take sharp, well-lit, well-framed photos with a phone or any camera, and understand what the controls do.",
  lessons: [
    { t: "You already have what you need", min: 4,
      body: `<p>Welcome. You don’t need to know anything yet, and you don’t need to buy anything yet.</p><ul><li><b>Your phone is enough.</b> Modern phone cameras are very good, and everything here works with one.</li><li><b>A camera is optional.</b> It gives you more control, but it won’t fix bad light or a messy background.</li><li><b>What matters most:</b> light, what you put in the frame, and keeping the camera steady.</li></ul><p>Start with one habit: <b>wipe your lens</b> with a soft, clean cloth. A smudged lens is the most common reason a phone photo looks hazy.</p><p>Hear a word you don’t know? Open the <a href="#glossary">glossary</a>. Every term is explained in plain language.</p>`,
      practice: "Wipe your lens, then take 10 photos of one object near a window. Don’t worry about quality yet.",
      brief: "Warm, friendly opener. Show a phone, a basic camera and a cloth. Say clearly that no gear purchase is needed." },
    { t: "How a camera sees: three controls in plain words", min: 8, studio: ["Portrait", 0],
      body: `<p>A photo is light landing on a sensor. <b>Exposure</b> means how bright or dark the photo ends up. Three things control it.</p><ul><li><b>Aperture:</b> how wide the lens opens. Wider means more light and a blurrier background. It is written f/1.8, f/4, f/8, and a <i>smaller</i> number means a <i>wider</i> opening.</li><li><b>Shutter speed:</b> how long the camera collects light, such as 1/125 of a second. Fast freezes movement; slow blurs it and lets in more light.</li><li><b>ISO:</b> how sensitive the camera is. Higher ISO brightens dark scenes but adds grainy specks called noise.</li></ul><p><b>On a phone,</b> all three are automatic. You still have two powerful controls: tap the screen to choose what is in focus, then slide the brightness control up or down.</p><p><b>On a camera,</b> start in Auto or Program mode and learn one control at a time.</p>`,
      practice: "On your phone, tap a bright area and then a dark area of the same scene. Watch how the brightness changes.",
      brief: "Use a simple window analogy: how wide it opens, how long it stays open, how sensitive the film is. Screen-record tapping and sliding exposure on a phone." },
    { t: "Light is everything", min: 8,
      body: `<p>Beginners often blame the camera when the real problem is the light.</p><ul><li><b>Soft light</b> comes from a large source, like a window or a cloudy sky. Shadows are gentle and faces and food look pleasant.</li><li><b>Hard light</b> comes from a small, bright source, like direct midday sun. Shadows are sharp and harsh.</li><li><b>Direction:</b> light from the front looks flat, light from the side shows shape and texture, and light from behind makes a glow around the subject.</li><li><b>Best times outdoors:</b> early morning and late afternoon, often called <i>golden hour</i>, when sunlight is warm and soft.</li><li><b>Indoors:</b> place your subject near a window, turn off the room lights so the colors don’t mix, and let the window light come from the side.</li></ul>`,
      practice: "Place one object by a window and photograph it with the light from the front, the side and behind. Pick your favorite.",
      brief: "Same object by a window in three positions, shown side by side, then harsh midday sun next to soft window light." },
    { t: "Framing: how to make a photo look intentional", min: 8,
      body: `<ol><li><b>Choose one subject.</b> Decide what the photo is about before you press the button.</li><li><b>Check the background.</b> Look at all four edges for clutter and bright spots.</li><li><b>Get closer.</b> Walk toward your subject instead of zooming. Beginners usually stand too far away.</li><li><b>Use the grid.</b> Turn on your phone’s grid lines and place the subject near a line or crossing. This is the <i>rule of thirds</i>.</li><li><b>Change your height.</b> Try eye level, lower and higher. A small change can make a plain photo look special.</li><li><b>Keep it level.</b> Use the grid to keep horizons and table edges straight.</li></ol>`,
      practice: "Photograph one subject five ways: far, close, from above, from low down, and off-center.",
      brief: "Show five versions of the same subject and say what changed in each. Show phone grid lines turned on." },
    { t: "Sharp photos: focus and steadiness", min: 6,
      body: `<ul><li><b>Tap to focus.</b> Tap the most important part of your subject, such as the eyes or the front of the food.</li><li><b>Hold still.</b> Use two hands, tuck your elbows into your sides, breathe out slowly and press. Leaning on a wall or table helps a lot.</li><li><b>Give it light.</b> In dark scenes the camera uses a slow shutter, which causes blur. Move somewhere brighter.</li><li><b>Zoom with your feet.</b> Digital zoom lowers quality. Walk closer instead.</li><li><b>Check your result.</b> Zoom into the photo to see whether the key part is sharp before you move on.</li></ul>`,
      practice: "Take the same photo three times: holding the phone loosely, with elbows tucked, and resting on a table. Compare sharpness.",
      brief: "Show blur from loose hands versus a braced shot, at full zoom on screen." },
    { t: "Your first real shoot, step by step", min: 10,
      body: `<ol><li><b>Pick something simple:</b> a drink, a pair of shoes, a plant, or a friend who is happy to help.</li><li><b>Choose the light:</b> near a window, or outside in the shade on a bright day.</li><li><b>Clean up:</b> wipe the lens, clear the background and check the edges of the frame.</li><li><b>Shoot 20 photos:</b> change distance, height and angle as you go.</li><li><b>Choose your best 3:</b> which has the best light, the cleanest background and the sharpest subject?</li><li><b>Get feedback:</b> upload your best one in your learning path and try the suggestion on a re-shoot.</li></ol><p><b>Common beginner mistakes:</b> a dirty lens, harsh midday sun, cluttered backgrounds, standing too far away, and rushing. Fix one at a time.</p><p><b>Stay safe:</b> watch your surroundings when you shoot outside, stay away from roads and edges, and tell someone where you are. Don’t shoot alone in unfamiliar places at night.</p>`,
      practice: "Run the six steps on a subject of your choice and upload your best photo for feedback.",
      brief: "Real-time first shoot with a beginner volunteer. End with three photos and a short reflection on what improved." }
  ]
};

COURSES[16] = {
  program: true,
  outcome: "photograph what you sell with a phone: five finished photos, a repeatable method, and a before and after to prove it.",
  lessons: [
  {
    "t": "Your phone, your window, your first 10 photos",
    "min": 6,
    "body": "<p>You will finish this program with five photos you are proud to post. Today is the easy start: no settings, no gear to buy.</p><ul><li><b>Wipe your lens.</b> Use a soft, clean cloth. A smudge is the number one reason phone photos look hazy.</li><li><b>Find a window.</b> The bigger the window, the softer the light. Turn off the room lights and the flash.</li><li><b>Pick one item</b> from what you sell, or any object you like. Put it on a table about one meter from the window.</li></ul><p>Then take 10 photos without worrying. Move a little between each one. Tomorrow you will see why some of them already look better than others.</p>",
    "practice": "Wipe the lens, set one item near a window, and take 10 photos. Save them all.",
    "brief": "Open on a smudgy phone photo of a product, wipe the lens on camera, and retake it. Show the window and table setup from above. Say clearly that nothing needs to be bought."
  },
  {
    "t": "Light is everything: three positions",
    "min": 7,
    "body": "<p>Beginners blame the camera. The real difference is almost always the light.</p><p>Soft light comes from something big, like a window or an overcast sky. It makes gentle shadows and a pleasant look. Hard light comes from something small and bright, like a lamp or midday sun. It makes sharp, dark shadows.</p><ol><li><b>Light from the front</b> (window behind you): flat, shows little shape.</li><li><b>Light from the side</b> (window to the left or right): shows texture and depth. This is your default.</li><li><b>Light from behind</b> (window behind the item): a glow around the edges, but the front can go dark.</li></ol><p>Take the same item in all three positions and compare. Most people pick the side light.</p>",
    "practice": "Photograph your item with the window in front, at the side and behind. Pick your favorite and write one sentence on why.",
    "brief": "Same item, three positions, shown side by side on screen. Then show harsh midday sun beside soft window light.",
    "studio": [
      "Product",
      0
    ]
  },
  {
    "t": "Tap, brightness and steady hands",
    "min": 6,
    "body": "<p>Your phone makes most decisions for you, but you still have three controls that matter.</p><ul><li><b>Tap to focus.</b> Tap the most important part of your item. The camera sharpens there.</li><li><b>Slide the brightness.</b> After you tap, a small slider appears. Slide up for brighter, down for darker. Make the photo a little brighter than looks right on the screen.</li><li><b>Keep it steady.</b> Hold with two hands, elbows tucked in to your sides, breathe out and press. Resting your arms on a table helps even more.</li></ul><p>Blur usually means the room is too dark or the phone moved. Fix the light first, then steady your hands.</p>",
    "practice": "Take three shots holding the phone loosely, then three with your elbows braced on a table. Compare the sharpness by zooming in.",
    "brief": "Screen recording of tapping to focus and sliding brightness. Show a blurry photo from loose hands next to a braced one at full zoom."
  },
  {
    "t": "Clean the frame",
    "min": 6,
    "body": "<p>A clean frame is what makes a photo look intentional. Before you press the button, scan the edges.</p><ol><li><b>Remove clutter.</b> Move anything you do not need out of the picture. Plain surfaces are easy to work with: a table, a cloth, a wall.</li><li><b>Check all four edges.</b> Look for things that poke into the frame: a cord, a hand, a bright spot.</li><li><b>Keep the lines straight.</b> Turn on your phone's grid and line up table edges and horizons.</li><li><b>Give the item room.</b> Leave a little empty space around it.</li></ol><p>Take your best photo from day 2 again with a clean frame and compare the two.</p>",
    "practice": "Clear the background, turn on the grid, and reshoot your best day 2 photo. Compare the old and new.",
    "brief": "A cluttered table photo, then show what you move out of the frame and the cleaned version. Show the phone grid being turned on."
  },
  {
    "t": "Get closer, change height",
    "min": 6,
    "body": "<p>Standing far away and zooming is the most common beginner mistake. Move your feet instead of using the zoom.</p><p>Take five photos of one item:</p><ol><li>Far, to show the whole scene.</li><li>Close, so the item fills the frame.</li><li>From above, looking straight down.</li><li>From low down, at the level of the item.</li><li>Off to one side, not centered.</li></ol><p>Notice which one makes the item look best. For food, from above and at a low angle usually win. For products and cars, a slightly low angle makes them look bigger and more important.</p>",
    "practice": "Shoot your item five ways (far, close, above, low, off-center). Choose the strongest one.",
    "brief": "The same item filmed five ways, with a quick comment on what each does. Show moving the feet versus zooming."
  },
  {
    "t": "Feedback day one",
    "min": 7,
    "body": "<p>Time for a second pair of eyes. Choose your best photo from days 1 to 5 and upload it for feedback.</p><p>You will get what is working and <b>one</b> thing to fix. Do only that one fix, then shoot again. One change at a time is how you actually improve, because you can see what made the difference.</p><p>Common first fixes: moving closer to the window, clearing the background, turning off room lights, and holding the phone steadier.</p>",
    "practice": "Upload your best photo, apply the one fix you are given, and reshoot. Upload the new version too.",
    "brief": "Walk through a real learner photo and the review it gets. Then film the reshoot and show the before and after.",
    "fb": true
  },
  {
    "t": "Color that looks true",
    "min": 7,
    "body": "<p>If your photos look orange, yellow or green, the cause is almost always mixed light. Your room lights and the window have different colors, and the camera cannot make both look right.</p><ul><li><b>Turn off room lights</b> when you shoot by a window.</li><li><b>Turn off the flash.</b> It makes harsh shadows and odd color.</li><li><b>Avoid colored walls near the item.</b> They reflect color onto it.</li><li><b>Check with something white.</b> If a white plate or sheet looks white in the photo, your colors are close to right.</li></ul><p>Take one photo with the room lights on and one with them off. The difference is usually obvious.</p>",
    "practice": "Shoot one photo with room lights on and one with them off. Put something white in the frame to check the color.",
    "brief": "Show an orange photo caused by mixed light, then the fix. Show a white card as a color check."
  },
  {
    "t": "Soft light on purpose",
    "min": 7,
    "body": "<p>A window alone often leaves one side of your item in dark shadow. You can fix that without buying anything.</p><ul><li><b>A white sheet or card</b> on the dark side bounces light back. Hold it just out of the frame and watch the shadow soften.</li><li><b>A sheer curtain</b> on a sunny window makes harsh light soft.</li><li><b>Move the card</b> closer for a stronger effect and farther for a gentler one.</li></ul><p>Try with and without the card, then move it. Photograph each version. You are now controlling the light, not just accepting it.</p>",
    "practice": "Take your item with no card, then with a white card on the dark side, close and far. Pick the best.",
    "brief": "A bare window shot compared with the same shot using a card. Show the card being moved closer and farther and how the shadow changes.",
    "studio": [
      "Product",
      0
    ]
  },
  {
    "t": "Your subject, part 1",
    "min": 8,
    "body": "<p>Now you use everything on your real subject: what you sell, serve, make or detail.</p><ol><li>Set up by the window with the room lights off.</li><li>Clear the background and check the edges.</li><li>Add a white card on the shadow side.</li><li>Tap to focus on the most important part and brighten slightly.</li><li>Brace your arms and take 15 photos, changing your distance and height.</li></ol><p>Do not delete anything yet. Tomorrow you will choose the best ones.</p>",
    "practice": "Photograph your real product or dish using the whole method, and take at least 15 photos.",
    "brief": "Real-time setup of a real subject in under five minutes, with a timer on screen. Do not edit out mistakes."
  },
  {
    "t": "Your subject, part 2",
    "min": 8,
    "body": "<p>Professional sets always include three kinds of photo. Take each one today.</p><ul><li><b>The whole item</b>, clean and centered or slightly off-center. This is your main photo.</li><li><b>A detail</b>, very close, showing texture or a feature people care about.</li><li><b>In context</b>, with a hand, a table setting, a counter or a street behind it, to show how it is used.</li></ul><p>Take at least five of each. Variety gives you choices when you pick your best five.</p>",
    "practice": "Shoot at least five whole-item photos, five details and five in context.",
    "brief": "Three shot types filmed on one item. Show why each one earns its place."
  },
  {
    "t": "Pick the best five",
    "min": 7,
    "body": "<p>Choosing is a skill. Strong photographers shoot a lot and keep very little.</p><ol><li>Look at all your photos from days 9 and 10 at once.</li><li>Remove any that are blurry, dark or have a distracting background.</li><li>From what is left, pick the five best.</li><li>For each, write one sentence on why it works (the light, the angle, the clean frame).</li></ol><p>If you cannot say why a photo works, it is probably not one of the five.</p>",
    "practice": "Choose your best five from at least 30. Write one sentence on why each works.",
    "brief": "Narrated pick of five from a contact sheet of 30. Show two rejects and say why."
  },
  {
    "t": "Feedback day two",
    "min": 7,
    "body": "<p>Upload your five and get notes. This time look for a pattern: if the same fix shows up twice, that is your next habit to build.</p><p>Fix the two weakest photos with a quick reshoot. Often the fix is as simple as moving the item a little closer to the window or clearing one more thing from the background.</p>",
    "practice": "Upload your five photos, then reshoot the two weakest using the feedback.",
    "brief": "Another real review with a before and after. Point out a pattern across a learner's photos.",
    "fb": true
  },
  {
    "t": "Make it repeatable",
    "min": 7,
    "body": "<p>Your result should not depend on luck. Turn your method into a checklist you can run in five minutes.</p><p>Write your own list. A starting point:</p><ol><li>Wipe the lens.</li><li>Window light, room lights off.</li><li>Clear the background and check the edges.</li><li>Card on the shadow side.</li><li>Tap, brighten slightly, brace your arms.</li><li>Shoot whole, detail and in context.</li></ol><p>Print it or save it on your phone. Next time you will not have to remember anything.</p>",
    "practice": "Write your own six-step checklist and run it on a new item in under ten minutes.",
    "brief": "Slow run-through of the checklist on a new subject, filmed from start to finish."
  },
  {
    "t": "Final project and what's next",
    "min": 8,
    "body": "<p>You now have a method, not just photos. Final project:</p><ol><li>Choose five photos you would post today.</li><li>Pick one before photo from day 1 and one after photo from this week.</li><li>Put them side by side. This is your proof of progress.</li></ol><p><b>What next:</b> choose the course for what you sell (food, products, clothing, cars) and build on this method. Keep your checklist, keep shooting, and ask the AI whenever a photo does not look right.</p>",
    "practice": "Deliver five finished photos and a before and after pair.",
    "brief": "Learner results montage, then a short guide to choosing the next course."
  }
]
};

COURSES[2] = {
  outcome: "photograph clothing on a person with one light, clear poses and a clean background, and choose your best frames.",
  lessons: [
  {
    "t": "Plan the shoot before the model arrives",
    "min": 7,
    "body": "<p>A calm shoot starts on paper. Spend ten minutes before anyone arrives.</p><ol><li>Write the <b>goal</b>: for example, five full-length photos and five close-ups of one outfit.</li><li>Pick a <b>plain background</b>: a white wall, a paper roll or a sheet hung flat.</li><li>Make a <b>shot list</b> of poses and crops so you never stand there wondering what is next.</li><li>Tell the model the time, the clothing to bring and what you are photographing.</li></ol><p>People relax when the person behind the camera knows what is happening next.</p>",
    "practice": "Write a shot list of 10 photos for one outfit: five full-length, three half-length, two details.",
    "brief": "Show a written shot list on a clipboard, then the same list used during a real shoot. Show the set with the background hung and the light marked on the floor.",
    "studio": [
      "Portrait",
      0
    ]
  },
  {
    "t": "One light, three positions",
    "min": 8,
    "body": "<p>One window or one lamp is enough. Where you put it changes the whole look.</p><ul><li><b>Front and slightly high:</b> clean and even. Safe for clothing because you see fabric and color clearly.</li><li><b>45 degrees to the side:</b> adds shape and shows fabric texture. Your best default.</li><li><b>Side (90 degrees):</b> dramatic, shows texture strongly but leaves half the outfit dark.</li></ul><p>Add a white card or sheet on the dark side to lift shadows. Keep the light big and close for soft light.</p>",
    "practice": "Photograph the same outfit with the light at front, 45 degrees and side. Compare the fabric and the shadows and keep the best.",
    "brief": "Same person, same pose, three light positions shown side by side. Show a white card being moved in.",
    "studio": [
      "Portrait",
      0
    ]
  },
  {
    "t": "Posing that looks natural",
    "min": 8,
    "body": "<p>Most people freeze when a camera points at them. Give simple directions instead of asking them to 'just relax'.</p><ul><li>Give one thing to do at a time: 'Step forward with your left foot.'</li><li>Use movement: walking, turning, adjusting a sleeve. Natural motion beats a stiff stance.</li><li>Angle the body slightly, not square to the camera. Shoulders and hips at an angle look more relaxed.</li><li>Show the pose yourself. A quick demo works better than words.</li></ul><p>Shoot a few frames of each pose and keep going. The best frame is often between poses.</p>",
    "practice": "Direct a friend through five simple poses with one instruction each. Shoot five frames of each.",
    "brief": "Show direction in real time: the instruction, the pose, the result. Include one awkward frame and how you fixed it."
  },
  {
    "t": "Show the clothing, not just the person",
    "min": 7,
    "body": "<p>For a clothing shoot, the clothes are the subject.</p><ul><li>Shoot <b>full-length</b> so the whole outfit and fit are clear.</li><li>Add <b>half-length</b> for the top, neckline or jacket.</li><li>Add <b>details</b>: stitching, buttons, fabric texture, a logo.</li><li>Check for creases, loose threads and lint before you start. Steam or smooth the clothes between outfits.</li><li>Keep colors true. Use one light source and avoid colored walls near the model.</li></ul><p>Do the full set for every outfit in the same order so the pictures match.</p>",
    "practice": "Shoot one outfit with full-length, half-length and three detail photos. Check color and creases.",
    "brief": "Show the steam and lint check, then the three crops from one outfit in order. Compare a creased and a smooth garment."
  },
  {
    "t": "Pick the best frames and finish the set",
    "min": 7,
    "body": "<p>A set only works if every picture belongs with the others.</p><ol><li>Delete soft focus, closed eyes and awkward poses first.</li><li>Choose the sharpest frame of each pose.</li><li>Check the set side by side: same brightness, same color, same crop style.</li><li>Choose five finished photos and write one sentence about why each works.</li></ol><p>Finally, keep a copy of the originals and name your files so you can find them.</p>",
    "practice": "Select your best 10 from the shoot, then narrow to five. Write why each one made the set.",
    "brief": "Screen-record a contact sheet of 40 frames being narrowed to 10 and then 5, with a spoken reason for each cut."
  }
]
};

COURSES[3] = {
  outcome: "film a short lookbook video of an outfit with one light, steady movement and clear shots that cut together.",
  lessons: [
  {
    "t": "What a lookbook video is made of",
    "min": 7,
    "body": "<p>A lookbook video is a series of short clips that show clothes in motion. Think 5 to 8 seconds per clip.</p><ul><li>A <b>wide shot</b> of the whole outfit.</li><li>A <b>medium shot</b> of the top half.</li><li>A <b>detail shot</b> of fabric or accessories.</li><li>A <b>movement shot</b>: a turn, a walk, a sleeve adjust.</li></ul><p>Film each clip long enough to cut: hold still for two seconds at the start and end.</p>",
    "practice": "Write a list of six clips for one outfit with the shot type and how long each should run.",
    "brief": "Show a finished 20-second lookbook, then break it into its six clips on screen."
  },
  {
    "t": "One-light setup for video",
    "min": 8,
    "body": "<p>Video needs steady light. A window or a continuous lamp both work.</p><ul><li>Place the light 45 degrees from the model, slightly above eye level.</li><li>Use a white sheet or card on the other side to soften shadows.</li><li>Turn off other lights to avoid mixed color.</li><li>Check the exposure on the face and the clothing, not just the background.</li></ul><p>If you shoot near a window, shoot at the same time of day for every clip so the light matches.</p>",
    "practice": "Set one light and a white card. Film 10 seconds of a person turning and check that clothing and face are both well lit.",
    "brief": "Show the light, card and model from above, then compare a bad setup with the fixed one.",
    "studio": [
      "Portrait",
      0
    ]
  },
  {
    "t": "Steady handheld and simple movement",
    "min": 8,
    "body": "<p>Shaky video looks cheap. You can fix most of it without a gimbal.</p><ul><li>Tuck your elbows in and hold the phone or camera with two hands.</li><li>Walk with bent knees, heel to toe, like you are sneaking.</li><li>Move slowly. Slow moves look expensive.</li><li>Use a tripod or a stack of books for static shots.</li></ul><p>Before you film, decide the move: push in, pan left, or hold. One move per clip.</p>",
    "practice": "Film three clips: a held shot, a slow push-in and a slow pan. Compare the steadiness.",
    "brief": "Show shaky and steady versions of the same move. Show the bent-knee walk from the side."
  },
  {
    "t": "Directing movement and keeping clips short",
    "min": 7,
    "body": "<p>The model's movement carries the clip.</p><ul><li>Choose simple actions: turn, walk toward the camera, adjust a collar, look away.</li><li>Ask for the action three times so you have choices.</li><li>Film 8 to 10 seconds, then cut. Short clips edit more easily.</li><li>Always film a final clip of the outfit standing still. It is your safe cutaway.</li></ul><p>Check each clip on the screen before the model changes.</p>",
    "practice": "Direct a friend through four simple movements, three takes each. Keep the best take of each.",
    "brief": "Show the direction, three takes, and the chosen one. Include a bad take and why it was dropped."
  },
  {
    "t": "Plan your finished lookbook",
    "min": 7,
    "body": "<p>You do not need editing skill yet. Plan the order while you film.</p><ol><li>Start with the wide shot of the outfit.</li><li>Follow with a medium shot, then a detail.</li><li>Add the movement clip in the middle.</li><li>End on a still frame of the full outfit.</li></ol><p>Label your files with the clip number so you can put them in order later.</p>",
    "practice": "Film and label the six clips for one outfit in your planned order.",
    "brief": "Show a labeled folder of clips in order and play them back to back as a short lookbook."
  }
]
};

COURSES[6] = {
  outcome: "film a car from clear angles with steady, simple moves and safe preparation, so the clips cut into a short commercial.",
  lessons: [
  {
    "t": "Safety and setup first",
    "min": 7,
    "body": "<p>Cars mean roads, parking lots and moving metal. Safety comes before the shot.</p><ul><li>Choose a <b>quiet, legal location</b>: an empty lot with permission, or private property.</li><li>Never stand in a road or on a blind curve. Never film while driving.</li><li>Tell someone where you are filming.</li><li>Park the car so the background is clean: no signs, bins or other cars.</li></ul><p>Wash the car before you film. Dirt shows more on video than you expect.</p>",
    "practice": "Pick a location, check permission, and write down the background you want behind the car.",
    "brief": "Show a clean versus a messy background, and the walk-through before filming begins. State clearly that safety comes first."
  },
  {
    "t": "The six angles that sell a car",
    "min": 8,
    "body": "<p>Most car commercials are built from the same angles.</p><ol><li>Front three-quarter, slightly low.</li><li>Side profile, level.</li><li>Rear three-quarter.</li><li>Wheel and tire close-up.</li><li>Interior from the driver door.</li><li>Detail: badge, headlight, mirror.</li></ol><p>Film each angle for at least 8 seconds, held still, before you add movement.</p>",
    "practice": "Film all six angles, 8 seconds each, held still. Label them.",
    "brief": "Walk around a car and film each angle in turn. Show the finished set played in order.",
    "studio": [
      "Car",
      0
    ]
  },
  {
    "t": "Slow camera moves",
    "min": 8,
    "body": "<p>A slow move turns a still shot into a commercial shot.</p><ul><li><b>Push in:</b> walk slowly toward the car.</li><li><b>Slide:</b> move sideways along the car at a steady pace.</li><li><b>Orbit:</b> walk a slow half-circle around the front.</li><li><b>Tilt up:</b> from the wheel to the roof.</li></ul><p>Walk with bent knees and keep the phone close to your body. Rehearse each move once without filming.</p>",
    "practice": "Film four moves: push in, slide, orbit and tilt up. Choose the steadiest of each.",
    "brief": "Show each move and its bad version. Show the walk and body position.",
    "studio": [
      "Car",
      0
    ]
  },
  {
    "t": "Light and reflections on a moving shot",
    "min": 8,
    "body": "<p>Paint reflects everything. Control the reflections and the car looks smooth.</p><ul><li>Shoot early or late in the day for soft light.</li><li>Park so the car is not reflecting bright sky or you.</li><li>Wear dark clothes to reduce your reflection.</li><li>Film in open shade or overcast sky for the smoothest paint.</li></ul><p>A polarizing filter on a camera reduces glare, but position and timing help even without one.</p>",
    "practice": "Film the same move once in harsh midday sun and once in shade or at golden hour. Compare the reflections.",
    "brief": "Show reflections in direct sun versus shade, and the person in dark clothing. Show a polarizing filter if you have one.",
    "studio": [
      "Car",
      3
    ]
  },
  {
    "t": "Build the 30-second car commercial",
    "min": 7,
    "body": "<p>Plan the order before you film.</p><ol><li>Open with a wide establishing shot.</li><li>Add three detail and angle shots.</li><li>Add one moving shot.</li><li>Finish on the front three-quarter hero angle.</li></ol><p>Plan about 3 seconds per clip. Film a few seconds extra at the start and end of each one.</p>",
    "practice": "Film a shot list of 8 clips for one car, in the planned order.",
    "brief": "Show the shot list, the clips in order and the finished 30-second sequence."
  }
]
};

COURSES[7] = {
  outcome: "film a short food truck commercial: the truck, the food, the cook and the customers, with steady shots and good natural light.",
  lessons: [
  {
    "t": "Plan a short food truck commercial",
    "min": 7,
    "body": "<p>A 30-second commercial needs only a few clips.</p><ul><li>The <b>truck</b> arriving or open for business.</li><li>The <b>cook</b> at work: hands, flame, pour.</li><li>The <b>food</b>: close-up hero shot.</li><li>A <b>customer</b> picking it up or eating.</li><li>A final shot with the name and the location.</li></ul><p>Ask the owner what makes the truck different and film that first.</p>",
    "practice": "Write a five-shot plan for a food truck: truck, cook, food, customer and name.",
    "brief": "Show a written shot plan on site, then the finished 30-second sequence."
  },
  {
    "t": "Safe, polite filming on a working truck",
    "min": 7,
    "body": "<p>A working kitchen is hot, tight and busy. Respect it.</p><ul><li>Ask permission and agree on a time. Film outside rush hour.</li><li>Stay out of the cooking zone. Ask the cook to tell you when it is safe.</li><li>Do not block customers or the serving window.</li><li>Watch for traffic, cables and hot surfaces. Keep your bag out of the way.</li></ul><p>Be quick and thankful. A good first experience gets you invited back.</p>",
    "practice": "Write five safety rules you will follow on a truck shoot and share them with the owner.",
    "brief": "Show a quick check-in with the owner and the safe spots to stand. State the safety rules."
  },
  {
    "t": "Natural light, outdoors and inside the truck",
    "min": 8,
    "body": "<p>Most food trucks are lit by the sun and a few bulbs.</p><ul><li>Shoot outdoors in the morning or late afternoon for soft, warm light.</li><li>Stand with the sun at your side or behind the food, not behind you.</li><li>Inside the truck, position yourself near the window for the best light.</li><li>Turn off the flash and avoid mixing orange bulbs with daylight.</li></ul><p>Check the screen. If the food looks dark, move closer to the light or raise exposure slightly.</p>",
    "practice": "Film the same dish outside in soft light and inside in dim light. Compare color and brightness.",
    "brief": "Show the dish in both light conditions and the window position inside the truck.",
    "studio": [
      "Food",
      0
    ]
  },
  {
    "t": "Film the food and the action",
    "min": 8,
    "body": "<p>Food video sells with motion.</p><ul><li>Steam, a pour, a flip or a drizzle.</li><li>Hands working: chopping, wrapping, plating.</li><li>Close-ups of texture: melting cheese, crisp edges.</li><li>Slow, steady movement. A slow push toward the food is enough.</li></ul><p>Ask the cook to repeat the action so you get a clean take.</p>",
    "practice": "Film six action clips of one dish: a pour, a flip, a wrap, a topping and two close-ups.",
    "brief": "Show the cook repeating an action and the best take.",
    "studio": [
      "Food",
      0
    ]
  },
  {
    "t": "Put the commercial together",
    "min": 7,
    "body": "<p>The order matters more than fancy editing.</p><ol><li>Start with the truck.</li><li>Show the cook.</li><li>Show the food close-up.</li><li>Show a customer.</li><li>End with the name and location.</li></ol><p>Each clip is about 3 to 5 seconds. Add the name on screen at the end.</p>",
    "practice": "Film a final set of five clips in order and note the length of each.",
    "brief": "Show the five clips played in order as a short commercial."
  }
]
};

COURSES[8] = {
  outcome: "photograph a food truck and its food with natural light, clean framing and a few honest street moments.",
  lessons: [
  {
    "t": "See the story of the truck",
    "min": 7,
    "body": "<p>Before you shoot, walk around the truck for five minutes.</p><ul><li>What does the truck look like from the street?</li><li>Where does the light hit the food and the window?</li><li>What is the most photogenic detail? A sign, a menu, a cook, a customer.</li><li>Where is the background cleanest?</li></ul><p>A good set tells a story: the truck, the person, the food, the customer.</p>",
    "practice": "Write down five photos you will take, one for each part of the story.",
    "brief": "Walk around a truck pointing out light, background and details."
  },
  {
    "t": "The truck itself",
    "min": 7,
    "body": "<p>Take the truck from a few angles.</p><ul><li>A full shot from across the street, straight on.</li><li>A three-quarter shot with the serving window visible.</li><li>A close-up of the sign or menu.</li><li>Check for bins, poles and parked cars behind it.</li></ul><p>Shoot when the light is soft and the street is quiet.</p>",
    "practice": "Photograph the truck from three angles and check each background.",
    "brief": "Show a messy and a clean background for the same truck."
  },
  {
    "t": "The food, up close",
    "min": 8,
    "body": "<p>Close-ups sell the food.</p><ul><li>Hold the dish near the window or in open shade.</li><li>Shoot from above or at a low angle depending on the dish.</li><li>Fill the frame with the food and remove extra clutter.</li><li>Tap to focus on the most important part.</li></ul><p>A hand holding the food adds scale and life.</p>",
    "practice": "Photograph one dish from above and from a low angle. Keep the best.",
    "brief": "Show the dish from both angles and the clutter being removed.",
    "studio": [
      "Food",
      0
    ]
  },
  {
    "t": "People and moments",
    "min": 7,
    "body": "<p>People make street photos feel alive. Respect them.</p><ul><li>Ask the owner and the cook before you photograph them.</li><li>Ask customers for permission, or photograph hands and food instead.</li><li>Be quick and friendly. Show them the result if they ask.</li><li>Never photograph someone who says no.</li></ul><p>Hands, steam and a smile are enough to show the mood.</p>",
    "practice": "Photograph the cook at work and one customer's hands taking the food, with permission.",
    "brief": "Show how to ask permission and the resulting photos."
  },
  {
    "t": "Choose and deliver the set",
    "min": 7,
    "body": "<p>Give the owner a small, strong set.</p><ol><li>Pick one truck photo, three food photos, two people photos.</li><li>Check brightness and color match.</li><li>Name files clearly, for example truck-01, food-02.</li><li>Send the set with a short note about how to use them.</li></ol><p>A set of six great photos beats forty average ones.</p>",
    "practice": "Build a six-photo set for one truck and name the files.",
    "brief": "Show the final set and the chosen order."
  }
]
};
