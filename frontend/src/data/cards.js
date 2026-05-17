export const cardPool = [
  { title: "Ave Mujica - Amoris", character: "Amoris", image: "/cards/original/ave-mujica-amoris.png" },
  { title: "Ave Mujica - Doloris", character: "Doloris", image: "/cards/original/ave-mujica-doloris.png" },
  { title: "Ave Mujica - Mortis", character: "Mortis", image: "/cards/original/ave-mujica-mortis.png" },
  { title: "Ave Mujica - Oblivionis", character: "Oblivionis", image: "/cards/original/ave-mujica-oblivionis.png" },
  { title: "Ave Mujica - Timoris", character: "Timoris", image: "/cards/original/ave-mujica-timoris.png" },
  { title: "Ave Mujica Collection - Amoris", character: "Amoris", image: "/cards/original/ave-mujica-collection-amoris.png" },
  { title: "Ave Mujica Collection - Doloris", character: "Doloris", image: "/cards/original/ave-mujica-collection-doloris.png" },
  { title: "Ave Mujica Collection - Mortis", character: "Mortis", image: "/cards/original/ave-mujica-collection-mortis.png" },
  { title: "Ave Mujica Collection - Oblivionis", character: "Oblivionis", image: "/cards/original/ave-mujica-collection-oblivionis.png" },
  { title: "Ave Mujica Collection - Timoris", character: "Timoris", image: "/cards/original/ave-mujica-collection-timoris.png" },
  { title: "Threaded Finery", character: "Ave Mujica", image: "/cards/original/threaded-finery.png" },
  { title: "Velvet Feelings", character: "Ave Mujica", image: "/cards/original/velvet-feelings.png" },
  { title: "Between You and Me", character: "Ave Mujica", image: "/cards/original/between-you-and-me.png" },
  { title: "Mine Alone", character: "Ave Mujica", image: "/cards/original/mine-alone.png" },
  { title: "Breeze Afterglow", character: "Ave Mujica", image: "/cards/original/breeze-afterglow.png" },
  { title: "Star Wish Embrace", character: "Ave Mujica", image: "/cards/original/star-wish-embrace.png" },
  { title: "Starry Night Resonance", character: "Ave Mujica", image: "/cards/original/starry-night-resonance.png" },
  { title: "Dawn Flower Words", character: "Ave Mujica", image: "/cards/original/dawn-flower-words.png" },
  { title: "Sinking Poem", character: "Ave Mujica", image: "/cards/original/sinking-poem.png" },
  { title: "Pure White Elegy", character: "Ave Mujica", image: "/cards/original/pure-white-elegy.png" },
  { title: "Gentleman Rhythm", character: "Ave Mujica", image: "/cards/original/gentleman-rhythm.png" },
  { title: "Crimson Lip Night Cat", character: "Ave Mujica", image: "/cards/original/crimson-lip-night-cat.png" },
  { title: "Self on the Wrist", character: "Ave Mujica", image: "/cards/original/self-on-the-wrist.png" },
  { title: "Selfie Invitation", character: "Ave Mujica", image: "/cards/original/selfie-invitation.png" },
  { title: "Rhythm Section Taste", character: "Ave Mujica", image: "/cards/original/rhythm-section-taste.png" },
  { title: "Harpsichord Tone", character: "Ave Mujica", image: "/cards/original/harpsichord-tone.png" },
  { title: "Fractured Doll", character: "Ave Mujica", image: "/cards/original/fractured-doll.png" },
  { title: "Galaxy Whisper", character: "Ave Mujica", image: "/cards/original/galaxy-whisper.png" },
  { title: "Shining Posting", character: "Ave Mujica", image: "/cards/original/shining-posting.png" },
  { title: "Quiet Overture", character: "Ave Mujica", image: "/cards/original/quiet-overture.png" },
];

export function pickDailyCard(cards = cardPool, date = new Date()) {
  if (!cards.length) return null;
  const key = date.toISOString().slice(0, 10);
  return cards[hashText(key) % cards.length];
}

function hashText(text) {
  let hash = 0;
  for (const char of text) {
    hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  }
  return hash;
}
