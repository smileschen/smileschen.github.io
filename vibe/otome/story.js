/* ============================================================
   📖 STORY DATA — "Crown of Starlight" (an otome visual novel — Elise is simply the heroine; told straight, in-world)
   vibe-coded by Alati & Hermes 🤖💜

   This file is ONLY the story. The engine (game.js) reads it.
   - CAST: every character (name, emoji "portrait", color)
   - GIFTS: what each love interest gives you on a GOOD ending
   - STORY.chapter1: meet the whole cast — your hearts choose your route
   - STORY.routes: each route's Chapter 2 & 3, plus endings

   Beat types:
     {bg, text}                 -> narration
     {bg, who, face, text}      -> dialogue (who = a CAST key)
     {bg, prompt, choice:[...]} -> a choice point
     {bg, quiz:'adrian'}        -> class quiz: ONE question from QUIZ, picked at random;
                                    correct = that question's collectible + 1 trust
   A choice option:
     {text, hearts:{adrian:1}, reply:[beats]} -> Chapter 1: earn hearts (most hearts = your route)
     {text, points, reply:[beats]}         -> route chapters: trust (good/bad ending)
     {text, setRoute:'prince'}             -> jumps to that route (the tie-break uses this)
     {text, flag:'decoded'}                 -> sets a story flag when chosen (state.flags)
     {text, requiresFlag:'decoded', lockText} -> option stays locked until that flag is set
     {text, forceEnding:'bad'}              -> jumps straight to that ending (reply beats are skipped)
   A beat flag:
     secret:true -> shown only once all three main routes are cleared (the Demon Lord)
   QUIZ / COLLECTIBLES / QUIZ_TITLES -> the class question pools + gallery collectibles
   (a different prize per question — the engine picks one at random per playthrough)
   `{name}` in any text is replaced with the player's name.
   ============================================================ */

const CAST = {
  elise:     { name: 'Elise',        emoji: '🌸', grad: 'linear-gradient(135deg,#ffb6c1,#ff7e9d)' },
  pip:       { name: 'Pip',          emoji: '🐥', grad: 'linear-gradient(135deg,#ffe259,#ffa751)' },
  cordelia:  { name: 'Cordelia',     emoji: '🥀', grad: 'linear-gradient(135deg,#b24592,#6a0572)' },
  adrian:    { name: 'Prince Adrian',emoji: '👑', grad: 'linear-gradient(135deg,#f6d365,#fda085)' },
  caelen:    { name: 'Sir Caelen',   emoji: '🛡️', grad: 'linear-gradient(135deg,#c9d6ff,#8b9dc3)' },
  lucan:     { name: 'Brother Lucan',emoji: '📿', grad: 'linear-gradient(135deg,#5f72df,#43b1df)' },
  nox:       { name: 'Nox',          emoji: '🖤', grad: 'linear-gradient(135deg,#41295a,#2f0743)' },
  headmaster:{ name: 'Headmaster Aldric', emoji: '🎩', grad: 'linear-gradient(135deg,#8e9eab,#eef2f3)' },
};

const GIFTS = {
  adrian: { emoji: '💍', name: "Adrian's Signet Ring",
            note: 'The court will talk. Wear it anyway.' },
  caelen: { emoji: '🛡️', name: 'The Ashford Oath-Medal',
            note: 'His oath was always going to be to {name}.' },
  lucan:  { emoji: '📿', name: 'A Blessed Silver Amulet',
            note: 'Lucan wears a matching one beneath his collar.' },
  nox:    { emoji: '🥀', name: 'An Ever-Blooming Black Rose',
            note: "It doesn't wilt. Neither does he." },
};

// ================= CLASS QUIZZES — the "sit beside your love interest" mechanic =================
// Each pool holds questions; the engine picks ONE at random per playthrough. A correct
// answer earns that question's prize (a different collectible per question) plus +1 trust.
// Wrong answers get a kind correction — no prize, no penalty. Edit freely, Alati.
const QUIZ = {
  adrian: [
    { q: `Professor Vane turns from the blackboard. "The founding of Valois. According to the oldest charter — what was the First Crown forged from?" The hall goes quiet. Adrian's eyes find her, steady, like he has read the footnote too.`,
      options: [`"Iron — taken from a conquered king's sword."`, `"Gold — melted from the coins of a grateful city."`, `"A promise — spoken aloud, before any metal existed."`, `"Oak — from the first tree of the royal garden."`],
      answer: 2, prize: 'adrian_quill',
      yes: `"Correct." Professor Vane writes nothing down. Adrian does, somewhere behind his eyes.`,
      no: `"It was a promise," Adrian says quietly, when the professor's back is turned. "Spoken before any metal existed. Not an embarrassing answer — the founding one."` },
    { q: `"Diplomacy." Professor Vane uncaps a bottle of ink. "The Treaty of Three Crowns ended the hundred-year war. What did it actually seal — land, gold, or something else?"`,
      options: [`"Land — borders drawn in ink and grief."`, `"Gold — reparations that bought a generation of peace."`, `"Marriages — two houses bound, one war ended."`, `"Something else: a promise each crown was afraid to keep aloud."`],
      answer: 3, prize: 'adrian_treaty',
      yes: `Professor Vane almost smiles. "Correct — the treaty sealed what the crowns would not name." Adrian's pen keeps moving: he is writing it down twice.`,
      no: `"Marriages," Professor Vane says, not unkindly. "Plausible. Wrong. The treaty sealed a promise each crown feared to keep." Adrian writes it in her margin later, in silver pen.` },
    { q: `Professor Vane writes one word on the board — TREASON — and asks the hall: "What does every crown fear most?"`,
      options: [`"A rival crown."`, `"A broken promise."`, `"The people, remembering what they are."`, `"Silence — a crown no one applauds."`],
      answer: 2, prize: 'adrian_seal',
      yes: `"Correct." The word lands in the hall like a dropped gavel. Adrian looks at her the way one looks at a door opening.`,
      no: `"The people, remembering what they are," Adrian says after class, quietly, like he is handing her something heavy. "Every crown forgets. That is the treason it fears."` },
  ],
  caelen: [
    { q: `Instructor Bram slaps the training post and does not smile: "Combat theory. A longer reach wins the exchange — until what?"`,
      options: [`"Until the reach is taken for granted."`, `"Until footing — not reach — decides it."`, `"It never does. Reach always wins."`, `"Until the taller fighter blinks."`],
      answer: 1, prize: 'caelen_blade',
      yes: `Instructor Bram grunts — his version of applause. Caelen's pen moves once, small and satisfied. {name} did not need the answer. She knew it in her feet.`,
      no: `"Footing," Instructor Bram says, flatly. "Not reach." Caelen shows her with his hands afterward — and does not let her leave until her stance is right.` },
    { q: `Instructor Bram holds up a rusted blade. "This blade failed its bearer. Why do knights re-forge, instead of replacing?"`,
      options: [`"Because steel remembers — and so should the hand that holds it."`, `"Because replacement steel is cheaper."`, `"Because old steel is heavier, and heavier is better."`, `"Because instructors enjoy rust."`],
      answer: 0, prize: 'caelen_sash',
      yes: `"Steel remembers." Instructor Bram says it like a creed. Caelen does not look at her. His ears do.`,
      no: `"Steel remembers — and so should the hand that holds it," Instructor Bram says. Caelen writes the line down. He underlines it twice.` },
    { q: `"The first strike in any duel," Instructor Bram says, "is —"`,
      options: [`"the feint."`, `"the footwork."`, `"the breath — whoever controls it, controls the duel."`, `"the insult — whoever gives it, controls the room."`],
      answer: 2, prize: 'caelen_stone',
      yes: `"The breath." Instructor Bram nods, once. Caelen exhales — like a sword being sheathed.`,
      no: `"The breath," Instructor Bram says. "Whoever controls it, controls the duel." Caelen demonstrates on her, gently, until her breathing matches his.` },
  ],
  lucan: [
    { q: `"The difference," the professor says, tapping the orrery, "between a prophecy and a pattern."`,
      options: [`"A pattern is read. A prophecy is read aloud."`, `"A pattern repeats. A prophecy arrives."`, `"There is no difference — prophecy is slow astronomy."`, `"Prophecy is fiction that forgot its manners."`],
      answer: 1, prize: 'lucan_chart',
      yes: `"A pattern repeats," Lucan murmurs beside her — and for one moment the two of them are answering as one person. The professor pretends not to notice. He notices.`,
      no: `"A prophecy arrives," Lucan says quietly — not correcting her; completing her, the way he does. The professor writes it on the board. The two of them pretend not to share the smile.` },
    { q: `"Binding theory," the professor says. "A circle of binding holds only when —"`,
      options: [`"one voice is loud enough."`, `"the circle is drawn in silver."`, `"two voices agree."`, `"the strongest blood spills first."`],
      answer: 2, prize: 'lucan_crystal',
      yes: `"Two voices agree." Lucan's hand stills on the page. He looks at her like a door left unlocked, on purpose. "That is the binding," he says. "The one the ritual will need."`,
      no: `"One voice is never enough," Lucan says. "Two, agreeing — that is the binding. The circle holds." He does not look at her. She thinks he might, later.` },
    { q: `The professor points to a comet scratched into the observatory floor — unnamed, uncatalogued. "Why chart what has no name?"`,
      options: [`"They would not. Uncharted things do not matter."`, `"Because the uncharted things are the ones that change everything."`, `"Because professors enjoy a mystery."`, `"So the sky does not notice you watching."`],
      answer: 1, prize: 'lucan_lens',
      yes: `"Because the uncharted things change everything." Lucan says it without looking up from the orrery — but his hand has found hers under the desk, once, briefly. He does not let go this time.`,
      no: `"The uncharted things are the ones that change everything," Lucan says — and the professor, unreasonably, applauds alone. Lucan does not correct him. The two of them know who the answer was for.` },
  ],
  nox: [
    { q: `The Hollow Parliament is in session. Two demon lords contest a border territory — one offers gold, the other fire. Every eye in the chamber turns to the mortal guest. What insight does {name} offer?`,
      options: [`"Gold — it is the language both lords speak."`, `"Fire — strength decides what survives the border."`, `"Divide the loyalty, not the land: let both lords crown the same people."`, `"Wait for the Demon Lord. It is his throne."`],
      answer: 2, prize: 'nox_seal',
      yes: `"Divide the loyalty, not the land." The chamber does not applaud — demon lords do not applaud. But every eye in the Hollow Parliament changes shape. Nox does not look at her. He does not need to.`,
      no: `"Gold buys peace until it runs out," Nox says later, walking her out. "Fire buys obedience until it burns. Loyalty — divided, shared — is the only thing that lasts." He says it to the window. She thinks he said it for her.` },
    { q: `An elder rises with a petition: the mortal realms fear the Demon Lord. "Shall we give them more reason, my lord?" The chamber dims. A thousand years of waiting. {name} waits.`,
      options: [`"Fear kept you safe for a thousand years. Keep it."`, `"No. Fear was the lie that emptied this throne — fill it with a name instead."`, `"Fear is a tool. Wield it."`, `"Abdicate, and fear no one."`],
      answer: 1, prize: 'nox_candle',
      yes: `"Fill it with a name instead." The chamber goes very still — the stillness of a thousand years remembering its name. Nox closes his eyes. When he opens them, he looks, for the first time in a very long time, like he is being seen.`,
      no: `Nox does not answer the elder — but later, walking her out, he says, "Fear was the lie that emptied this throne." He walks the long way, slowly, like a man inside a sentence.` },
    { q: `A young demon asks the question no one dares: "If the Demon Lord is not our monster — what is a throne for?"`,
      options: [`"For punishment. That is what thrones are for."`, `"For whoever is strongest."`, `"For seating someone who has never been seated."`, `"Thrones are for stories, not people."`],
      answer: 2, prize: 'nox_seat',
      yes: `"For seating someone who has never been seated." The young demon blinks — no one has ever answered a question like that. The chamber remembers, all at once, that it is a parliament and not a tomb. Nox finally looks at her. Fully. For the first time.`,
      no: `"For punishment," the elder says — and the chamber agrees, the way crowds do. Nox waits until the session ends, then, quietly: "They practiced that answer for a thousand years. You did not have to."` },
  ],
};

// ================= COLLECTIBLES — the gallery's extra section =================
// A different prize per question answered (Alati's design). Unlocked permanently,
// across every run, in progress.collectibles.
const COLLECTIBLES = {
  adrian_quill: { emoji: '🖋️', name: 'A Gilded Quill',          subject: 'adrian', note: `Professor Vane's favorite — "write your own history," she said. She watched her do it.` },
  adrian_treaty:{ emoji: '📜', name: 'The Founding Treaty',      subject: 'adrian', note: `The first promise, in ink. One margin note, in a prince's hand: "She was right."` },
  adrian_seal:  { emoji: '🔏', name: 'The Inner Court Seal',     subject: 'adrian', note: `Black wax, pressed while the court watched. Adrian approved. The court did not.` },
  caelen_blade: { emoji: '🗡️', name: 'The Sparring Blade',       subject: 'caelen', note: `Caelen's second blade — the first weapon he ever gave away. The notches are his. The grip is hers.` },
  caelen_sash:  { emoji: '🎗️', name: 'The Tournament Sash',      subject: 'caelen', note: `Caelen says the house comes first, but interestingly enough, "Caelen Ashford" is embroidered on the sash instead of "Ashford Caelen".` },
  caelen_stone: { emoji: '🪨', name: 'A Piece of the Training-Yard Stone',  subject: 'caelen', note: `A chip off the flat stone where she sat through combat theory. Caelen's name is carved in it.` },
  lucan_chart:  { emoji: '🌌', name: 'A Star Chart, Hand-Drawn', subject: 'lucan', note: `His map of the sky the night she arrived. One unnamed comet is circled twice. So, carefully, is she.` },
  lucan_crystal:{ emoji: '🔮', name: 'A Charged Crystal',         subject: 'lucan', note: `It hums when she holds it. Lucan says it remembers the ritual. She thinks it remembers her.` },
  lucan_lens:   { emoji: '🔭', name: "The Astronomer's Lens",     subject: 'lucan', note: `Lucan's spare lens — "for seeing further than is safe." He has stopped mentioning the safety part.` },
  nox_candle:   { emoji: '🕯️', name: 'The Nightbloom Candle',    subject: 'nox',   note: `Unlit for a thousand years. She offered her insight; it burned. Nox noticed. He always notices.` },
  nox_seal:     { emoji: '🖤', name: 'The Parliament Seal',       subject: 'nox',   note: `Black wax, the mark of the Hollow Throne. The lords bowed to it — and, carefully, to her.` },
  nox_seat:     { emoji: '🪑', name: 'The Seat She Offered',      subject: 'nox',   note: `Not a thing she can keep. A thing the Hollow Throne remembers — and so does he.` },
};

const QUIZ_TITLES = {
  adrian: '📖 Courtly History & Diplomacy',
  caelen: '🗡️ Arms Discipline & Combat Theory',
  lucan:  '🔮 Advanced Magic Theory',
  nox:    '🖤 The Hollow Parliament',
};

const STORY = {

  // ================= CHAPTER 1 — meet the whole cast; your hearts choose your route =================
  chapter1: [
    // --- opening: first day at Valois ---
    { bg: 'academy', text: `The Royal Academy of Valois — marble halls, stained glass, and a thousand whispering heirs. Today is {name}'s first day.` },
    { bg: 'academy', text: `{name} earned her place on a scholarship — a commoner's name among noble bloodlines. Every eye in the courtyard measures her. She keeps her chin up and her eyes forward.` },

    // --- Pip: your anchor — a merchant's daughter, between commoner and noble ---
    { bg: 'academy', who: 'pip', face: '😱', text: `"{name}! There you are! I've been searching the whole campus for you! …The entrance ceremony is starting — come on!"` },
    { bg: 'academy', text: `Pip — {name}'s best friend since the scholarship exams. Her family's merchant house supplies half the academy's candles and twice its gossip; she grew up counting coin at noble dinner tables and slipping between commoner streets like a second language. She belongs fully to neither world — which is exactly why she belongs to both.` },

    // --- the ceremony: meet Prince Adrian ---
    { bg: 'academy', text: `The entrance ceremony fills the great hall. On the dais stands Prince Adrian — the crown's golden boy — halfway through a speech about duty. Then his eyes find her in the crowd: the scholarship girl. Something in them is less "royal proclamation" and more "relief."` },
    { bg: 'academy', who: 'adrian', face: '🙂', text: `"Alone, already? On your first day." (He murmurs it, just for her, over the ceremony.) "Good. The ones who wander in looking lost are the ones who surprise people."` },
    {
      bg: 'academy',
      prompt: `👑 Prince Adrian speaks to {name} — quietly, like she's the only person in the hall. How does she answer?`,
      choice: [
        { text: `"Kind office — or are you just bored, Your Highness?" (tease him, gently.)`, hearts: { adrian: 2 },
          reply: [ { bg: 'academy', who: 'adrian', face: '😮', text: `He blinks — then laughs, low and surprised, and the whole dais seems to brighten. "Bored. Obviously. …Don't let it go to your head."` } ] },
        { text: `"I'm not lost. I'm exactly where I belong."`, hearts: { adrian: 1 },
          reply: [ { bg: 'academy', who: 'adrian', face: '🙂', text: `"Good," he says — and he means it. "Try to keep it that way."` } ] },
        { text: `Stiffen, and give him a perfect, proper curtsy.`, hearts: { adrian: -1 },
          reply: [ { bg: 'academy', text: `He waits her out, amused, until she flutters away. Something small in the moment closes like a book.` } ] },
      ],
    },

    // --- the training yards: meet Sir Caelen ---
    { bg: 'training', text: `After the ceremony, the training yards are open to anyone with courage. A silver-haired knight is sparring — precise, controlled, devastating. Sir Caelen Ashford hasn't looked up once. He doesn't need to.` },
    { bg: 'training', who: 'caelen', face: '😐', text: `"Staring is free," he says finally, settling into his stance. "Doing is not." (A beat. Those eyes finally find her.) "…Well. Are you going to watch, or are you going to learn something?"` },
    {
      bg: 'training',
      prompt: `🛡️ Sir Caelen offers {name} exactly one opening. What does she do?`,
      choice: [
        { text: `Step onto the practice strip. "Teach me."`, hearts: { caelen: 2 },
          reply: [ { bg: 'training', who: 'caelen', face: '😳', text: `He actually hesitates — then circles to face her, careful for the first time all day. "…Don't regret it."` } ] },
        { text: `Watch smart — his footing, his tells, the rhythm underneath the steel.`, hearts: { caelen: 1 },
          reply: [ { bg: 'training', text: `He wins the bout. But his eyes find her in the crowd before anyone else's — noticing that she noticed.` } ] },
        { text: `Leave. Knights and girls like you have nothing to discuss.`, hearts: { caelen: -1 },
          reply: [ { bg: 'training', text: `He returns to the drill without a word. The yard feels colder for having been in it.` } ] },
      ],
    },

    // --- the tower library: meet Brother Lucan ---
    { bg: 'library', text: `{name} escapes the crowds in the tower library. The moment she steps between the shelves, a voice answers a question she never asked.` },
    { bg: 'library', who: 'lucan', face: '🤔', text: `"You flinch," Brother Lucan says, not looking up from his text. "Not at the books — at the prophecies you've never heard. …Come here, scholarship girl. Let's see what the stars are so interested in."` },
    {
      bg: 'library',
      prompt: `📿 Brother Lucan sees too much. What does she do?`,
      choice: [
        { text: `"What do you see?" — sit with him and let him read you.`, hearts: { lucan: 2 },
          reply: [ { bg: 'library', who: 'lucan', face: '😊', text: `"Hmm." He turns a page she didn't see him reach for. "There. Now there are two variables instead of one."` } ] },
        { text: `"I don't believe in prophecies." (She sits down anyway.)`, hearts: { lucan: 1 },
          reply: [ { bg: 'library', text: `"No," he agrees quietly. "You don't. Yet." The corner of his mouth rises. "Sit."` } ] },
        { text: `Close the book on his face and walk out.`, hearts: { lucan: -1 },
          reply: [ { bg: 'library', text: `He doesn't argue. He doesn't have to — she can feel the prophecy follow her out like a draft under a door.` } ] },
      ],
    },

    // --- the corridor: meet Cordelia (the rival) ---
    { bg: 'academy', who: 'cordelia', face: '😏', text: `Well. *A woman with blonde hair in a long, swoopy ponytail blocks the halls like she owns them. She probably does.* "You're the scholarship girl. The one everyone's whispering about." *She peers at {name}, unhurried.* "I'm Cordelia, Cordelia Ashford. Try not to make this difficult."` },
    {
      bg: 'academy',
      prompt: ` The most popular girl at Valois has just confronted {name}. How does she respond?`,
      choice: [
        { text: `I'm not trying to be difficult. I simply have my own opinion.`,
          reply: [ { bg: 'academy', who: 'cordelia', face: '😲', text: `*For one second she just stands there, her face showing her true emotions — surprise, admiration almost, then the mask again.* …Hmph. *She walks away, her entourage behind her.*` } ] },
        { text: `Curtsy perfectly. Give her nothing she can use.`,
          reply: [ { bg: 'academy', text: `Good. You wouldn't make it without manners.` } ] },
        { text: `Apologize for "taking up space."`,
          reply: [ { bg: 'academy', who: 'cordelia', face: '😈', text: `Smart. Hah! You were nothing to worry about after all.` } ] },
      ],
    },

    // --- [SECRET] the Demon Lord — appears only once all three gifts are earned ---
    { bg: 'void', secret: true, text: `*The air goes cold. {name} shivers even though it's almost summer. She knows what this is. The presence of a demon. But she can't remember who taught her that.*` },
    { bg: 'void', secret: true, who: 'nox', face: '😌', text: `"Three keys, and a fourth door, *The voice says from everywhere and nowhere at once.* They told me to wait my turn. I find I'd rather be rude." *A human (he's not a human but he looks like one) appears out of dark mist. "Hello, princess. I am Nox. And I have been waiting a very long time to meet you."` },
    {
      bg: 'void', secret: true,
      prompt: `🖤 The Demon Lord knows {name}'s name. What does she say?`,
      choice: [
        { text: `You say you've waited a long time? Sit down and tell me what you've been through.*{name} pats the chair next to her.*`, hearts: { nox: 2 },
          reply: [ { bg: 'void', who: 'nox', face: '😮', text: `It's been ages since I sat next to someone. My mother was the only one who never feared the Demon Lord.` } ] },
        { text: `"Me? A princess? You're mistaken, sir. I'm just a commoner."`, hearts: { nox: 1 },
          reply: [ { bg: 'void', who: 'nox', face: '🙂', text: `Just a commoner? Even that noble crown prince of yours could barely look me in the eye. You have the blood of eastern royalty, {name}. After all, no one else in the academy has pink hair.` } ] },
        { text: `Run.`, hearts: { nox: -1 },
          reply: [ { bg: 'void', text: `{name} runs. She runs for her life, even though she knows he won't hurt her.` } ] },
      ],
    },

    // --- closing: the heart decides ---
    { bg: 'academy', text: `The day ends the way all first days do — aching, strange, full of faces she won't forget. As the lanterns gutter out over Valois, she feels it: the moment everything has been leaning toward.` },
    { bg: 'academy', text: `{name}'s heart has been counting all day. And tonight, at the end of the day… it decides.` },
  ],

  // ================= ROUTE: PRINCE ADRIAN =================
  routes: {
    prince: {
      id: 'prince', label: "👑 The Prince", char: 'adrian', threshold: 5,
      chapters: {
        2: [
          // --- class: Courtly History & Diplomacy (quiz lives in QUIZ.adrian) ---
          { bg: 'classroom', text: `Courtly History & Diplomacy — the lecture hall where Prince Adrian is "optional" and very much not. Professor Vane teaches like a woman who has watched three crowns fall. {name} sits beside him. Half the hall pretends not to stare.` },
          { bg: 'classroom', quiz: 'adrian' },
          { bg: 'classroom', text: `The bell rings. Adrian gathers his books very slowly — which is how he says "that was wonderful" without saying it.` },
          // --- date: the palace garden, the afternoon before the ball ---
          { bg: 'garden', text: `The afternoon before the Royal Ball, Adrian finds {name} in the palace garden — where the roses climb the old wall and no one expects a prince to be alone.` },
          { bg: 'garden', who: 'adrian', face: '🙂', text: `"A prince's life is a corridor of people," he says, falling into step beside her — the way he does everything, without asking. "Show me yours. A garden. A bakery with terrible cake. Whatever an ordinary afternoon looks like."` },
          { bg: 'garden', text: `{name} gives him the real one: the roses, the bench where she studied, the terrible cake from the bakery he insists on buying two of — "one for lady luck." For one afternoon the gilded cage forgets it has a door.` },
          { bg: 'ball', text: `The Royal Ball approaches. Whispers fill the hall: Prince Adrian will announce his engagement before the court — to Lady Cordelia Ashford.` },
          { bg: 'ball', who: 'cordelia', face: '😏', text: `"New pet, are we? Walk your pretty little self away from the prince, scholarship girl. He's MINE."` },
          {
            bg: 'ball', prompt: `🥀 Cordelia blocks {name}'s path. How does she respond?`,
            choice: [
              { text: `Stand your ground — politely, but firmly.`, points: 2,
                reply: [ { bg: 'ball', who: 'cordelia', face: '😲', text: `"…Hmph. spine. How… annoying."` } ] },
              { text: `Back down and apologize.`, points: -2,
                reply: [ { bg: 'ball', who: 'cordelia', face: '😈', text: `"Good girl. Remember your place."` } ] },
              { text: `Ask her — quietly — why SHE seems so unhappy.`, points: 1,
                reply: [ { bg: 'ball', who: 'cordelia', face: '😔', text: `…For one second, the mask slips. Then it's back on. "None of your concern."` } ] },
            ],
          },
          { bg: 'ball', who: 'adrian', face: '😮‍💨', text: `"Your Highness," Adrian murmurs, exhausted, "the ball, the court, the betrothal… it never ends. Thank you for… existing near me. It's the only quiet I get."` },
          {
            bg: 'ball', prompt: `👑 Adrian looks more like a caged bird than a prince. What does she do?`,
            choice: [
              { text: `Offer to help him prepare — and reclaim the night for himself.`, points: 2,
                reply: [ { bg: 'ball', who: 'adrian', face: '😊', text: `"You… would do that? Then let's begin."` } ] },
              { text: `Suggest he sneak away and see the city, incognito.`, points: 1,
                reply: [ { bg: 'ball', text: `For one stolen hour, he's just a boy with a stolen apple. He laughs like she has never heard before.` } ] },
              { text: `Tell him to focus on Cordelia — it's what's best for the crown.`, points: -2,
                reply: [ { bg: 'ball', who: 'adrian', face: '😞', text: `"…Of course. You're right. It's what's best."` } ] },
            ],
          },
          { bg: 'ball', text: `Under the ballroom lights, Adrian looks at her — really looks — and forgets his lines for the first time in years.` },
        ],
        3: [
          // --- a quiet morning before the crisis ---
          { bg: 'garden', text: `Before the crisis, there is a morning that smells of roses and fresh bread. Adrian meets {name} in the garden — no title, no audience, just a prince carrying two cups of tea like a boy stealing sugar.` },
          { bg: 'garden', who: 'adrian', face: '🙂', text: `"Whatever today demands," he says, handing her the tea, "remember this: I have seen how this story is supposed to go. I would prefer your version."` },
          { bg: 'throne', text: `Crisis. An assassination attempt on the prince — and the king demands a political marriage to seal the peace. The candidate? Cordelia Ashford.` },
          { bg: 'throne', who: 'adrian', face: '😰', text: `"{name}… they're forcing my hand. If I refuse, war. If I agree, I lose… everything that matters."` },
          {
            bg: 'throne', prompt: `⚔️ The court watches. What is her move?`,
            choice: [
              { text: `Use your read of the court to expose the assassin's ally.`, points: 2,
                reply: [ { bg: 'throne', text: `{name} names the traitor no one else could know. The court gasps. Adrian stares at her like she's magic.` } ] },
              { text: `Throw yourself in front of the next blade.`, points: 2,
                reply: [ { bg: 'throne', text: `Pain. Then Caelen intercepts the second strike. Adrian holds her like the world is ending.` } ] },
              { text: `Panic and say nothing.`, points: -2,
                reply: [ { bg: 'throne', text: `The moment passes without her. Adrian's shoulders lower. Something closes behind his eyes.` } ] },
            ],
          },
          { bg: 'throne', who: 'adrian', face: '🥺', text: `"Whatever happens… I want you to know. There is only one person who makes this crown feel lighter. {name}."` },
          {
            bg: 'throne', prompt: `💍 Adrian is waiting for her answer.`,
            choice: [
              { text: `"Then choose me. I choose you."`, points: 2,
                reply: [ { bg: 'throne', text: `He takes her hand — and, for the first time, defies the court on purpose.` } ] },
              { text: `"Your duty comes first, Your Highness. I understand."`, points: -2,
                reply: [ { bg: 'throne', who: 'adrian', face: '💔', text: `"…I understand too."` } ] },
            ],
          },
        ],
      },
      good: { title: '👑 TRUE LOVE — "The Crown You Chose"',
              text: `Adrian breaks with tradition and names HER as his consort — not for politics, but for love. Cordelia, surprisingly, offers a uneasy truce. The gilded cage opens its door. (Chapter 2 of her story: The Second Court.)`,
              gift: 'adrian' },
      bad:  { title: '💔 BAD END — "The Gilded Silence"',
              text: `Duty wins. Adrian marries Cordelia for the peace, and she is quietly sent away from court. Some cages are gilded on the outside and iron on the inside. (Try again — choose YOURSELF.)`,
              gift: null },
    },

    // ================= ROUTE: KNIGHT CAELEN =================
    knight: {
      id: 'knight', label: '🛡️ The Knight', char: 'caelen', threshold: 5,
      chapters: {
        2: [
          // --- class: Arms Discipline & Combat Theory (quiz lives in QUIZ.caelen) ---
          { bg: 'classroom', text: `Arms Discipline & Combat Theory — the lecture hall smells of oiled wood and chalk dust. Caelen sits in his usual seat: straight back, hands on the desk, like a sword at rest. {name} sits beside him. He does not look pleased that she is here. He moves over exactly far enough for her to sit.` },
          { bg: 'classroom', quiz: 'caelen' },
          { bg: 'classroom', text: `After class, Caelen walks her to the door the way he walks everywhere: a half-step in front, angled between her and the corridor. "That," he says, clearly unsure of the word, "was not nothing."` },
          // --- date: the garden, away from the tournament ground ---
          { bg: 'garden', text: `Tournament day begins with an afternoon off. Caelen finds {name} in the palace garden — the one place he visits without patrolling — and brings two cups of tea, which is how he says "I wanted to see you."` },
          { bg: 'garden', who: 'caelen', face: '😐', text: `"…It is not a date." (He has brought two cups every time for a month.) "…It is reconnaissance."` },
          { bg: 'garden', text: `{name} lets him say it his way. The tea is terrible — he brews it with a soldier's precision and no chef's mercy. He drinks his anyway, watching her instead of the gate — and she understands something the academy does not: Sir Caelen Ashford does not know the words for this. He knows the way there.` },
          { bg: 'training', text: `The Grand Tournament. Sir Caelen Ashford competes for House Ashford's honor — while his sister Cordelia cheers loudly for the FAMILY, not for him.` },
          { bg: 'training', who: 'caelen', face: '😐', text: `"…The tournament is duty. Nothing more." (He glances at her, then away. "…Even duty can have a witness." )` },
          {
            bg: 'training', prompt: `🛡️ Caelen fights with everything he has. How does she cheer?`,
            choice: [
              { text: `Loudly, shamelessly, for HIM — not the house.`, points: 2,
                reply: [ { bg: 'training', who: 'caelen', face: '😳', text: `He nearly drops his sword. The crowd hears. He does not correct them.` } ] },
              { text: `Quietly wish him safe — from across the field.`, points: 1,
                reply: [ { bg: 'training', text: `He wins. His eyes find her in the crowd before anyone else's.` } ] },
              { text: `Cheer for House Ashford, like a good subject.`, points: -2,
                reply: [ { bg: 'training', who: 'caelen', face: '😞', text: `"…Of course. The house first."` } ] },
            ],
          },
          { bg: 'training', text: `That night, {name} finds Caelen sharpening his blade alone. He doesn't hide his thoughts from her the way he hides them from everyone else.` },
          { bg: 'training', who: 'caelen', face: '😔', text: `"My sister calls the oath my whole life. Sometimes… I wonder if the oath chose me, or if I chose it."` },
          {
            bg: 'training', prompt: `🗡️ Caelen is questioning everything. What does she tell him?`,
            choice: [
              { text: `"An oath shouldn't cost you yourself. Follow YOUR path."`, points: 2,
                reply: [ { bg: 'training', who: 'caelen', face: '🥺', text: `"…No one has ever given me permission to want more."` } ] },
              { text: `"Keep the oath. It's who you are."`, points: -2,
                reply: [ { bg: 'training', who: 'caelen', face: '😞', text: `"Yes. That's… that's what I am."` } ] },
            ],
          },
        ],
        3: [
          // --- a date the festival interrupts ---
          { bg: 'night', text: `The lantern festival begins in peace — a river of light down the academy courts. Caelen finds {name} at the edge of the crowd and, without a word, hands her a lantern. His hands are careful with it, like it could break. Like everything he has ever been promised could break.` },
          { bg: 'night', who: 'caelen', face: '😳', text: `"The oath says I should protect House Ashford," he says, watching the lanterns rise. "It never said anything about wanting to stand in the light with someone."` },
          { bg: 'night', text: `Sirens. Cultists — remnants of the Demon Lord's old faith — attack the academy during the lantern festival. The Ashfords are targets.` },
          {
            bg: 'night', prompt: `🔥 Chaos. Where does she run?`,
            choice: [
              { text: `Toward Caelen — he's the one in danger.`, points: 2,
                reply: [ { bg: 'night', text: `{name} finds him cornered. She doesn't hesitate. He looks like she hung the stars.` } ] },
              { text: `Warn the Headmaster first.`, points: 1,
                reply: [ { bg: 'night', text: `The evacuation works — but she still searches for him in the dark.` } ] },
              { text: `Hide. It's not your fight.`, points: -2,
                reply: [ { bg: 'night', text: `She hears the battle from a distance. It sounds like something she'll never forgive.` } ] },
            ],
          },
          { bg: 'night', who: 'caelen', face: '🩹', text: `"You shouldn't have come," he breathes, bleeding and brilliant. "…Glad you did. There's a difference."` },
          { bg: 'night', text: `Cordelia watches from the rooftops — and, for the first time, says nothing when {name} stands beside her brother.` },
          {
            bg: 'night', prompt: `🛡️ The battle is over. Caelen is waiting.`,
            choice: [
              { text: `"Your oath doesn't have to be without me. Let me stand WITH you."`, points: 2,
                reply: [ { bg: 'night', text: `He closes his fingers around hers like a vow he's been waiting his whole life to make.` } ] },
              { text: `"House Ashford comes first. You know that."`, points: -2,
                reply: [ { bg: 'night', who: 'caelen', face: '💔', text: `"…Yes. The house. Of course."` } ] },
            ],
          },
        ],
      },
      good: { title: '🛡️ TRUE LOVE — "The Oath Re-Forged"',
              text: `Caelen rewrites his oath — not to abandon his house, but to stand beside HER as his equal. Cordelia, quietly, hands him her name instead of a duty. (Chapter 2 of her story: The Blade and the Banner.)`,
              gift: 'caelen' },
      bad:  { title: '💔 BAD END — "The Empty Oath"',
              text: `Caelen fulfills his duty and nothing more. She is sent from the academy — or worse. The oath she loved was never hers to keep. (Try again — love him FIRST.)`,
              gift: null },
    },

    // ================= ROUTE: MAGE LUCAN =================
    mage: {
      id: 'mage', label: '📿 The Mage', char: 'lucan', threshold: 5,
      chapters: {
        2: [
          // --- class: Advanced Magic Theory (quiz lives in QUIZ.lucan) ---
          { bg: 'classroom', text: `Advanced Magic Theory — the seminar room under the observatory, where the orrery turns and Brother Lucan is, allegedly, "only auditing." He is not auditing. He is the reason the professor asked the question.` },
          { bg: 'classroom', quiz: 'lucan' },
          { bg: 'classroom', text: `After class, Lucan walks her to the window seat. "You noticed," he says — not a question — "that the professor asked you the hardest question. He does that when he suspects two people are answering as one."` },
          // --- date: the café by the academy gate ---
          { bg: 'cafe', text: `That afternoon Lucan finds {name} at the café by the academy gate — the one place at Valois that does not feel like a corridor. He orders for both of them without asking ("tea, two sugars — the oracle can read fatigue like a chart"), and the noise of the room falls away until it is just the two of them over one small table.` },
          { bg: 'cafe', who: 'lucan', face: '🙂', text: `"Some prophecies are written in ink," he says at last, wrapping his cup around the warmth, "and the best ones are written in people. I have been reading you for years, {name}. Today I would rather just… read beside you."` },
          { bg: 'library', text: `Brother Lucan — court mage and oracle — summons her to the tower library. "You see things you shouldn't, {name}. You flinch at prophecies you've never heard. The stars have been trying to tell me about you for years."` },
          { bg: 'library', who: 'lucan', face: '🤔', text: `"I have studied the Demon Lord my whole life. I know what is coming. And every prophecy I have ever read has a gap where you stand, {name}. You are the variable that changes everything."` },
          {
            bg: 'library', prompt: `📿 Lucan knows too much. What does she do?`,
            choice: [
              { text: `Believe him — and offer to help.`, points: 2,
                reply: [ { bg: 'library', who: 'lucan', face: '😊', text: `"Then let us begin. Time is shorter than the texts admit."` } ] },
              { text: `"You're insane. Leave me out of this."`, points: -2,
                reply: [
                  { bg: 'library', who: 'lucan', face: '😔', text: `"…I hoped you would understand. Apparently not."` },
                  { bg: 'library', text: `{name} makes it three steps toward the door before his voice stops her — not loud, just certain: "The night you arrived at Valois. What were the stars doing?"` },
                  { bg: 'library', text: `She remembers before she can stop herself: a comet no catalogue has ever named, burning in the south. A phrase she has never read, aloud in a dream — the variable arrives.` },
                  { bg: 'library', who: 'lucan', face: '🤔', text: `"You see," he says softly, still watching the text, "that is what proof looks like. I cannot make you believe me, {name}. I only have to be right in front of you often enough."` },
                ] },
              { text: `Ask him — carefully — what he knows about the forbidden truth.`, points: 1,
                reply: [ { bg: 'library', who: 'lucan', face: '🤔', text: `He goes very still — then studies her the way she studies a text: for what it is hiding. "Careful questions," he says at last. "That is how people who already suspect begin. Very well — I will tell you what I dare."` } ] },
            ],
          },
          { bg: 'library', text: `He shows her a forbidden text: the Demon Lord Nox was not always a monster. And a ritual is coming — one that could summon him… or bind him… or break the world.` },
          {
            bg: 'library', prompt: `📖 The text is ancient and dangerous.`,
            choice: [
              { text: `Help Lucan decode it, page by page.`, points: 2, flag: 'decoded',
                reply: [ { bg: 'library', text: `Night after night, she decodes it with him. The line between teacher and partner disappears somewhere around midnight.` } ] },
              { text: `Keep your distance — this is bigger than both of you.`, points: -2,
                reply: [ { bg: 'library', who: 'lucan', face: '😞', text: `"…Alone, then. As always."` } ] },
            ],
          },
        ],
        3: [
          // --- a quiet moment before the sky cracks ---
          { bg: 'library', text: `Before the sky cracks, there is quiet: the tower library at dusk, Lucan teaching her one constellation too many, his shoulder a breath from hers, the page-light between them like a small held breath.` },
          { bg: 'shrine', text: `A cult moves to seize the ritual and summon a chained Demon Lord. Lucan and {name} race to the shrine beneath the academy as the sky cracks violet.` },
          {
            bg: 'shrine', prompt: `🌌 The ritual is beginning. What is her move?`,
            choice: [
              { text: `Help Lucan perform the counter-ritual.`, points: 2,
                reply: [ { bg: 'shrine', text: `Her voice joins his. The circle holds — barely. The cult's summoning collapses.` } ] },
              { text: `Use your understanding of the ritual to find its weak point.`, points: 2,
                requiresFlag: 'decoded', lockText: '🔒 She declined to decode the text — its weak point is still a blank to her.',
                reply: [ { bg: 'shrine', text: `The right words surface from memory. She shouts the phrase that breaks the chain. Lucan stares at her like she's the prophecy.` } ] },
              { text: `Run. This is beyond saving.`, points: -2, forceEnding: 'flee' },
            ],
          },
          { bg: 'shrine', who: 'lucan', face: '🥺', text: `"I have spent my life studying the darkness," Lucan says softly. "You are the first light it has ever been afraid of."` },
          {
            bg: 'shrine', prompt: `📿 Lucan takes her hand, palm to palm, magic to magic.`,
            choice: [
              { text: `"Then face the darkness with me. Together."`, points: 2,
                reply: [ { bg: 'shrine', text: `He laces his fingers through hers. The ritual answers with light instead of ruin.` } ] },
              { text: `"This is too dangerous. I can't ask that of you."`, points: -2,
                reply: [ { bg: 'shrine', who: 'lucan', face: '💔', text: `"…I would have faced it anyway. But I wanted you beside me."` } ] },
            ],
          },
        ],
      },
      good: { title: '📿 TRUE LOVE — "Light Against the Dark"',
              text: `The ritual is sealed, the Demon Lord stays chained — and Lucan chooses her over his tower, his vows, and his lonely scholarship. The darkness knocks. She answers it with him. (Chapter 2 of her story: The Sealed Chapter.)`,
              gift: 'lucan' },
      bad:  { title: '💔 BAD END — "The Unwritten Page"',
              text: `The ritual falters, and tragedy reclaims its shape. Lucan disappears into the archives — or something worse. The prophecy closes without her. (Try again — decode it WITH him.)`,
              gift: null },
      flee: { title: '💔 BAD END — "The Unopened Door"',
              text: `{name} runs — and the running is easy, and the ease of it is the ache she carries home: not fear of the darkness, but the weight of the chance she walked away from. Behind her the ritual needs two voices to hold — hers joined to his — and without her Lucan cannot stop it. He needs her. She is the first light the darkness ever feared, and she is not there when it matters. The prophecy closes without her, and the door she did not open becomes a room she will walk into, in the quiet, for the rest of her life. (Try again — the ritual needed her. So did he.)`,
              gift: null },
    },

    // ================= SECRET ROUTE: DEMON LORD NOX =================
    demonlord: {
      id: 'demonlord', label: '🖤 The Demon Lord', char: 'nox', threshold: 5, secret: true,
      chapters: {
        2: [
          { bg: 'demonrealm', text: `{name} did not mean to come here. But fate brought her here — and now she stands in the Hollow Throne, before the Demon Lord himself. Nox. The end of the world.` },
          { bg: 'demonrealm', who: 'nox', face: '😌', text: `"A mortal. In my hall. And you are not afraid of me." (He tilts his head.) "…Why is that, little star?"` },
          {
            bg: 'demonrealm', prompt: `🖤 The Demon Lord studies {name} like a rare bird.`,
            choice: [
              { text: `Stand tall. "I know your story. And it's wrong."`, points: 2,
                reply: [ { bg: 'demonrealm', who: 'nox', face: '😮', text: `"…Wrong." The word echoes like it's never been said to him before.` } ] },
              { text: `Fall to your knees and beg for mercy.`, points: -2,
                reply: [ { bg: 'demonrealm', who: 'nox', face: '😔', text: `"Please. They all beg. It is… tiresome."` } ] },
              { text: `Ask him about what really happened to him — the ending no one talks about.`, points: 1,
                reply: [ { bg: 'demonrealm', who: 'nox', face: '🤔', text: `"…So you've heard the forbidden ending. Sit. There is much they never told you."` } ] },
            ],
          },
          { bg: 'demonrealm', text: `And he tells her. The "Demon Lord" was never a monster — he was a guardian, scapegoated by a court that feared what it couldn't control. The world's fear was manufactured. The court lied.` },
          // --- the court scene: the Hollow Parliament (quiz lives in QUIZ.nox) ---
          { bg: 'court', text: `Nox takes her further — down a hall of black banners, past guards who do not look at her because they are looking through her. The parliament chamber opens like a held breath released: lords of ash and ember, a thousand years of argument, every eye turning.` },
          { bg: 'court', text: `"You offered your story," Nox says quietly, for an audience that has not decided yet whether she exists. "Offer them something else."` },
          { bg: 'court', quiz: 'nox' },
          { bg: 'court', text: `The chamber does not applaud — demon lords do not applaud. But something shifts: the posture of a hall that has remembered it is a parliament, and not a tomb.` },
          {
            bg: 'demonrealm', prompt: `🖤 The truth is heavier than any lie.`,
            choice: [
              { text: `"I'm sorry. That was done to you."`, points: 2,
                reply: [ { bg: 'demonrealm', who: 'nox', face: '😳', text: `"…No one has ever apologized to me. Not once. In a thousand years."` } ] },
              { text: `" Monsters are monsters. Stories are stories."`, points: -2,
                reply: [ { bg: 'demonrealm', who: 'nox', face: '💔', text: `"I see. You are like the rest, after all."` } ] },
            ],
          },
        ],
        3: [
          // --- a quiet night before the army comes ---
          { bg: 'throne', text: `On the throne balcony, the night before the army comes, Nox is quiet in the way that costs him nothing to fake and everything to mean. "A thousand years," he says, watching the human lights across the void, "and no one has ever asked me to stay."` },
          { bg: 'night', text: `The human army marches on the Hollow Throne. They've come to end the Demon Lord — and they will burn everything, including her, to do it. Nox stands alone on his cracked throne.` },
          {
            bg: 'night', prompt: `⚔️ Two worlds hold their breath. Where does she stand?`,
            choice: [
              { text: `Beside Nox. Whatever comes.`, points: 2,
                reply: [ { bg: 'night', text: `{name} steps onto the throne beside him. The army hesitates. No one has ever chosen him.` } ] },
              { text: `Try to broker peace between the two worlds.`, points: 1,
                reply: [ { bg: 'night', text: `"WAIT!" she cries, voice cracking. "His name is Nox. He was betrayed. Let us tell the truth!"` } ] },
              { text: `Side with the humans. It's safer.`, points: -2,
                reply: [ { bg: 'night', who: 'nox', face: '💔', text: `"…I should have known. Run, little star. Before I lose what's left of my mercy."` } ] },
            ],
          },
          { bg: 'night', who: 'nox', face: '🥺', text: `"In a thousand years," Nox says quietly, "you are the first person to ask my name — and mean it."` },
          {
            bg: 'night', prompt: `🖤 Nox is waiting for her answer.`,
            choice: [
              { text: `"I choose you. And both worlds can learn to love you."`, points: 2,
                reply: [ { bg: 'night', text: `He takes her hand — and for the first time in a thousand years, the Hollow Throne feels like a home.` } ] },
              { text: `"I'm sorry. My world comes first."`, points: -2,
                reply: [ { bg: 'night', who: 'nox', face: '💔', text: `"…I understand. Go, then. Before it costs you more than it costs me."` } ] },
            ],
          },
        ],
      },
      good: { title: '🖤 TRUE LOVE — "The Name You Said"',
              text: `{name} stands beside Nox as the truth breaks over both worlds. He does not burn it. He rebuilds it — with her at his side, teaching two worlds each other's names. The hidden path was never hidden. It was just never chosen. (This is the future both worlds were waiting for.)`,
              gift: 'nox' },
      bad:  { title: '💔 BAD END — "The Hollow Throne, Empty"',
              text: `The army comes. The Demon Lord falls — and something with her name goes with him. Some doors only open once. (Try again — choose HIM, and the truth.)`,
              gift: null },
    },
  },
};