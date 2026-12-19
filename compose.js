// Assemble une séance à partir des blocs de content.json. Partagé navigateur + node (test.js).
// Cœur de séance par pratique et durée ; arrivée et retour encadrent toujours.
const PLANS = {
  corps: { 3: ['corps'], 10: ['respiration', 'corps', 'attention'], 20: ['respiration', 'corps', 'attention', 'silence'] },
  respiration: { 3: ['respiration'], 10: ['respiration', 'attention', 'respiration'], 20: ['respiration', 'attention', 'respiration', 'corps', 'silence'] },
  visualisation: { 3: ['visualisation'], 10: ['respiration', 'corps', 'visualisation'], 20: ['respiration', 'corps', 'visualisation', 'silence'] },
  bienveillance: { 3: ['bienveillance'], 10: ['respiration', 'corps', 'bienveillance'], 20: ['respiration', 'corps', 'bienveillance', 'silence'] },
  attention: { 3: ['attention'], 10: ['respiration', 'attention', 'attention'], 20: ['respiration', 'attention', 'corps', 'attention', 'silence'] },
  reflexion: { 3: ['theme'], 10: ['respiration', 'corps', 'theme'], 20: ['respiration', 'corps', 'theme', 'silence'] },
};
const TYPES = Object.keys(PLANS);

// Voix posée de méditation ≈ 2 mots/s ; corrigé en direct par le lecteur.
const estSpeech = (text) => (text ? text.split(/\s+/).length / 2 + 0.5 : 0);

function pick(variants, moment, minutes, recent, rand) {
  const ok = variants.filter((v) => (v.moment === 'tous' || v.moment === moment) && (!v.durees || v.durees.includes(minutes)));
  const fresh = ok.filter((v) => !recent.includes(v.id));
  const pool = fresh.length ? fresh : ok;
  return pool[Math.floor(rand() * pool.length)];
}

function compose(content, moment, minutes, recent = [], rand = Math.random, type = 'hasard') {
  if (!PLANS[type]) {  // au hasard : une autre pratique que la dernière
    const others = TYPES.filter((t) => !recent.includes(`type:${t}`));
    type = others[Math.floor(rand() * others.length)];
  }
  const steps = [];
  const used = [`type:${type}`];
  for (const blockName of ['arrivee', ...PLANS[type][minutes], 'cloture']) {
    const b = pick(content.blocks[blockName], moment, minutes, [...recent, ...used], rand);
    used.push(b.id);
    const label = b.nom || { arrivee: 'Arrivée', silence: 'Silence', cloture: 'Retour' }[blockName];
    const add = (lines, prefix) => lines.forEach(([text, pause], i) =>
      steps.push({ id: `${prefix}-${i}`, text, pause, fixed: false, label }));
    add(b.lines, b.id);
    if (b.breath) {
      for (let c = 0; c < b.cycles[minutes]; c++)
        for (const [cue, sec] of b.breath)
          steps.push({ id: `cue-${cue}`, text: '', pause: sec, fixed: true, breath: cue, label });
      add(b.after, `${b.id}-after`);
    }
  }
  return { steps, used, type, target: minutes * 60 };
}

// Facteur à appliquer aux pauses étirables restantes pour finir pile à l'heure.
function pauseFactor(steps, from, elapsed, target, speechOf = (s) => estSpeech(s.text)) {
  let speech = 0, fixed = 0, scalable = 0;
  for (let i = from; i < steps.length; i++) {
    if (i > from) speech += speechOf(steps[i]);
    if (steps[i].fixed) fixed += steps[i].pause; else scalable += steps[i].pause;
  }
  if (!scalable) return 1;
  return Math.min(4, Math.max(0.3, (target - elapsed - speech - fixed) / scalable));
}

if (typeof module !== 'undefined') module.exports = { PLANS, TYPES, compose, pauseFactor, estSpeech };
