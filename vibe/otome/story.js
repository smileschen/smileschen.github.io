/* ============================================================
   📖 STORY DATA — "Crown of Starlight" (an otome visual novel — you are pulled INTO the game)
   vibe-coded by Alati & Hermes 🤖💜

   This file is ONLY the story. The engine (game.js) reads it.
   - CAST: every character (name, emoji "portrait", color)
   - GIFTS: what each love interest gives you on a GOOD ending
   - STORY.chapter1: the shared intro + route pick
   - STORY.routes: each route's Chapter 2 & 3, plus endings

   Beat types:
     {bg, text}                 -> narration
     {bg, who, face, text}      -> dialogue (who = a CAST key)
     {bg, prompt, choice:[...]} -> a choice point
   A choice option:
     {text, points, reply:[beats]}         -> normal choice
     {text, setRoute:'prince'}             -> jumps to that route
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
            note: '"The court will talk. Wear it anyway."' },
  caelen: { emoji: '🛡️', name: 'The Ashford Oath-Medal',
            note: '"My oath was always going to be you."' },
  lucan:  { emoji: '📿', name: 'A Blessed Silver Amulet',
            note: '"For the darkness we will face together."' },
  nox:    { emoji: '🥀', name: 'An Ever-Blooming Black Rose',
            note: '"It will not wilt. Neither will I."' },
};

const STORY = {

  // ================= CHAPTER 1 — shared intro + route pick =================
  chapter1: [
    { bg: 'void', text: `You know how this story goes. You have poured 200 hours into "Crown of Starlight" — the otome game where a princess chooses between a prince, a knight, a mage… and something far worse.` },
    { bg: 'void', text: `The screen flashed white. The controller slipped from your hands — and the world you were playing fell away around you.` },
    { bg: 'academy', text: `You wake up somewhere impossible: the Royal Academy of Valois, straight out of the game. You know these halls, and you know your role here — a scholarship noble among heirs. You are still yourself, just… inside the story now.` },
    { bg: 'academy', who: 'pip', face: '😱', text: `"{name}! There you are! You've been asleep in the courtyard all night! …Please tell me you're okay?!"` },
    { bg: 'academy', text: `Pip. Your best friend. A scholarship commoner with more energy than sense. You know Pip. You've PLAYED Pip. You know the whole plot: the villainess Cordelia Ashford, her fiancé the prince, her brother the knight… and the Demon Lord who burns the world in the "true route."` },
    { bg: 'academy', text: `You know every secret. Every twist. Every ending. The question is — which one will YOU live?` },
    {
      bg: 'academy',
      prompt: `🌀 How do you handle the fact that you're inside the game?`,
      choice: [
        { text: `"This is a dream. A very detailed, very tasty dream."`, points: 0,
          reply: [ { bg: 'academy', who: 'pip', face: '🤨', text: `"…You ate the flowers earlier, {name}. Please never change."` } ] },
        { text: `"New game plus. I know all the secrets — and I'm playing for a NEW ending."`, points: 1,
          reply: [ { bg: 'academy', text: `A slow smile spreads across your face. Pip has no idea what that means. Yet.` } ] },
        { text: `"I'm not dreaming. I'm inside the story now — and I'm not watching from the outside anymore."`, points: 1,
          reply: [ { bg: 'academy', who: 'pip', face: '😊', text: `"That's the {name} I know!"` } ] },
      ],
    },
    { bg: 'gate', text: `The academy gates open. Today is the entrance ceremony — and the day the story begins. Through the crowd you spot them: a prince in gold, a knight in silver, a mage in violet…` },
    { bg: 'gate', text: `…and somewhere in the shadows, a feeling you can't name. As if the story itself is watching you choose.` },
    {
      bg: 'gate',
      prompt: `💘 Which heart will you follow? (This chooses your route.)`,
      choice: [
        { text: `👑 Prince Adrian — duty, ballrooms, and a gilded cage.`, setRoute: 'prince' },
        { text: `🛡️ Sir Caelen — oaths, steel, and quiet devotion.`, setRoute: 'knight' },
        { text: `📿 Brother Lucan — forbidden knowledge and the Demon Lord.`, setRoute: 'mage' },
        { text: `🖤 …the one the game never tells you about. The Demon Lord.`, setRoute: 'demonlord', requiresCleared: true },
      ],
    },
  ],

  // ================= ROUTE: PRINCE ADRIAN =================
  routes: {
    prince: {
      id: 'prince', label: "👑 The Prince", char: 'adrian', threshold: 5,
      chapters: {
        2: [
          { bg: 'ball', text: `The Royal Ball approaches. Whispers fill the hall: Prince Adrian will announce his engagement before the court — to Lady Cordelia Ashford.` },
          { bg: 'ball', who: 'cordelia', face: '😏', text: `"New pet, are we? Walk your pretty little self away from the prince, scholarship girl. He's MINE."` },
          {
            bg: 'ball', prompt: `🥀 Cordelia blocks your path. How do you respond?`,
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
            bg: 'ball', prompt: `👑 Adrian looks more like a caged bird than a prince. What do you do?`,
            choice: [
              { text: `Offer to help him prepare — and reclaim the night for himself.`, points: 2,
                reply: [ { bg: 'ball', who: 'adrian', face: '😊', text: `"You… would do that? Then let's begin."` } ] },
              { text: `Suggest he sneak away and see the city, incognito.`, points: 1,
                reply: [ { bg: 'ball', text: `For one stolen hour, he's just a boy with a stolen apple. He laughs like you've never heard before.` } ] },
              { text: `Tell him to focus on Cordelia — it's what's best for the crown.`, points: -2,
                reply: [ { bg: 'ball', who: 'adrian', face: '😞', text: `"…Of course. You're right. It's what's best."` } ] },
            ],
          },
          { bg: 'ball', text: `Under the ballroom lights, Adrian looks at you — really looks — and forgets his lines for the first time in years.` },
        ],
        3: [
          { bg: 'throne', text: `Crisis. An assassination attempt on the prince — and the king demands a political marriage to seal the peace. The candidate? Cordelia Ashford.` },
          { bg: 'throne', who: 'adrian', face: '😰', text: `"{name}… they're forcing my hand. If I refuse, war. If I agree, I lose… everything that matters."` },
          {
            bg: 'throne', prompt: `⚔️ The court watches. What is your move?`,
            choice: [
              { text: `Use your knowledge of the plot to expose the assassin's ally.`, points: 2,
                reply: [ { bg: 'throne', text: `You name the traitor no one else could know. The court gasps. Adrian stares at you like you're magic.` } ] },
              { text: `Throw yourself in front of the next blade.`, points: 2,
                reply: [ { bg: 'throne', text: `Pain. Then Caelen intercepts the second strike. Adrian holds you like the world is ending.` } ] },
              { text: `Panic and say nothing.`, points: -2,
                reply: [ { bg: 'throne', text: `The moment passes without you. Adrian's shoulders lower. Something closes behind his eyes.` } ] },
            ],
          },
          { bg: 'throne', who: 'adrian', face: '🥺', text: `"Whatever happens… I want you to know. There is only one person who makes this crown feel lighter. {name}."` },
          {
            bg: 'throne', prompt: `💍 Adrian is waiting for your answer.`,
            choice: [
              { text: `"Then choose me. I choose you."`, points: 2,
                reply: [ { bg: 'throne', text: `He takes your hand — and, for the first time, defies the court on purpose.` } ] },
              { text: `"Your duty comes first, Your Highness. I understand."`, points: -2,
                reply: [ { bg: 'throne', who: 'adrian', face: '💔', text: `"…I understand too."` } ] },
            ],
          },
        ],
      },
      good: { title: '👑 TRUE LOVE — "The Crown You Chose"',
              text: `Adrian breaks with tradition and names YOU as his consort — not for politics, but for love. Cordelia, surprisingly, offers a uneasy truce. The gilded cage opens its door. (Chapter 2 of your story: The Second Court.)`,
              gift: 'adrian' },
      bad:  { title: '💔 BAD END — "The Gilded Silence"',
              text: `Duty wins. Adrian marries Cordelia for the peace, and you are quietly sent away from court. Some cages are gilded on the outside and iron on the inside. (Try again — choose YOURSELF.)`,
              gift: null },
    },

    // ================= ROUTE: KNIGHT CAELEN =================
    knight: {
      id: 'knight', label: '🛡️ The Knight', char: 'caelen', threshold: 5,
      chapters: {
        2: [
          { bg: 'training', text: `The Grand Tournament. Sir Caelen Ashford competes for House Ashford's honor — while his sister Cordelia cheers loudly for the FAMILY, not for him.` },
          { bg: 'training', who: 'caelen', face: '😐', text: `"…The tournament is duty. Nothing more." (He glances at you, then away. "…Even duty can have a witness." )` },
          {
            bg: 'training', prompt: `🛡️ Caelen fights with everything he has. How do you cheer?`,
            choice: [
              { text: `Loudly, shamelessly, for HIM — not the house.`, points: 2,
                reply: [ { bg: 'training', who: 'caelen', face: '😳', text: `He nearly drops his sword. The crowd hears. He does not correct them.` } ] },
              { text: `Quietly wish him safe — from across the field.`, points: 1,
                reply: [ { bg: 'training', text: `He wins. His eyes find yours in the crowd before anyone else's.` } ] },
              { text: `Cheer for House Ashford, like a good subject.`, points: -2,
                reply: [ { bg: 'training', who: 'caelen', face: '😞', text: `"…Of course. The house first."` } ] },
            ],
          },
          { bg: 'training', text: `That night, you find Caelen sharpening his blade alone. He doesn't hide his thoughts from you the way he hides them from everyone else.` },
          { bg: 'training', who: 'caelen', face: '😔', text: `"My sister calls the oath my whole life. Sometimes… I wonder if the oath chose me, or if I chose it."` },
          {
            bg: 'training', prompt: `🗡️ Caelen is questioning everything. What do you tell him?`,
            choice: [
              { text: `"An oath shouldn't cost you yourself. Follow YOUR path."`, points: 2,
                reply: [ { bg: 'training', who: 'caelen', face: '🥺', text: `"…No one has ever given me permission to want more."` } ] },
              { text: `"Keep the oath. It's who you are."`, points: -2,
                reply: [ { bg: 'training', who: 'caelen', face: '😞', text: `"Yes. That's… that's what I am."` } ] },
            ],
          },
        ],
        3: [
          { bg: 'night', text: `Sirens. Cultists — remnants of the Demon Lord's old faith — attack the academy during the lantern festival. The Ashfords are targets.` },
          {
            bg: 'night', prompt: `🔥 Chaos. Where do you run?`,
            choice: [
              { text: `Toward Caelen — he's the one in danger.`, points: 2,
                reply: [ { bg: 'night', text: `You find him cornered. You don't hesitate. He looks like you hung the stars.` } ] },
              { text: `Warn the Headmaster first.`, points: 1,
                reply: [ { bg: 'night', text: `The evacuation works — but you still search for him in the dark.` } ] },
              { text: `Hide. It's not your fight.`, points: -2,
                reply: [ { bg: 'night', text: `You hear the battle from a distance. It sounds like something you'll never forgive.` } ] },
            ],
          },
          { bg: 'night', who: 'caelen', face: '🩹', text: `"You shouldn't have come," he breathes, bleeding and brilliant. "…Glad you did. There's a difference."` },
          { bg: 'night', text: `Cordelia watches from the rooftops — and, for the first time, says nothing when you stand beside her brother.` },
          {
            bg: 'night', prompt: `🛡️ The battle is over. Caelen is waiting.`,
            choice: [
              { text: `"Your oath doesn't have to be without me. Let me stand WITH you."`, points: 2,
                reply: [ { bg: 'night', text: `He closes his fingers around yours like a vow he's been waiting his whole life to make.` } ] },
              { text: `"House Ashford comes first. You know that."`, points: -2,
                reply: [ { bg: 'night', who: 'caelen', face: '💔', text: `"…Yes. The house. Of course."` } ] },
            ],
          },
        ],
      },
      good: { title: '🛡️ TRUE LOVE — "The Oath Re-Forged"',
              text: `Caelen rewrites his oath — not to abandon his house, but to stand beside YOU as his equal. Cordelia, quietly, hands him your name instead of a duty. (Chapter 2 of your story: The Blade and the Banner.)`,
              gift: 'caelen' },
      bad:  { title: '💔 BAD END — "The Empty Oath"',
              text: `Caelen fulfills his duty and nothing more. You are sent from the academy — or worse. The oath you loved was never yours to keep. (Try again — love him FIRST.)`,
              gift: null },
    },

    // ================= ROUTE: MAGE LUCAN =================
    mage: {
      id: 'mage', label: '📿 The Mage', char: 'lucan', threshold: 5,
      chapters: {
        2: [
          { bg: 'library', text: `Brother Lucan — court mage and oracle — summons you to the tower library. "You see things you shouldn't, {name}. You flinch at prophecies you've never heard. You are… not from here."` },
          { bg: 'library', who: 'lucan', face: '🤔', text: `"I have studied the Demon Lord my whole life. I know what is coming. And I know you were pulled through from outside — you know how this story ends, and that makes you the only variable that matters."` },
          {
            bg: 'library', prompt: `📿 Lucan knows too much. What do you do?`,
            choice: [
              { text: `Believe him — and offer to help.`, points: 2,
                reply: [ { bg: 'library', who: 'lucan', face: '😊', text: `"Then let us begin. Time is shorter than the texts admit."` } ] },
              { text: `"You're insane. Leave me out of this."`, points: -2,
                reply: [ { bg: 'library', who: 'lucan', face: '😔', text: `"…I hoped you would understand. Apparently not."` } ] },
              { text: `Ask him — carefully — what he knows about "the true route."`, points: 1,
                reply: [ { bg: 'library', text: `He goes very still. "…You've heard that phrase too. Oh, {name}. We are in deeper than I thought."` } ] },
            ],
          },
          { bg: 'library', text: `He shows you a forbidden text: the Demon Lord Nox was not always a monster. And a ritual is coming — one that could summon him… or bind him… or break the world.` },
          {
            bg: 'library', prompt: `📖 The text is ancient and dangerous.`,
            choice: [
              { text: `Help Lucan decode it, page by page.`, points: 2,
                reply: [ { bg: 'library', text: `Night after night, you decode it together. The line between teacher and partner disappears somewhere around midnight.` } ] },
              { text: `Keep your distance — this is bigger than both of you.`, points: -2,
                reply: [ { bg: 'library', who: 'lucan', face: '😞', text: `"…Alone, then. As always."` } ] },
            ],
          },
        ],
        3: [
          { bg: 'shrine', text: `A cult moves to seize the ritual and summon a chained Demon Lord. Lucan and you race to the shrine beneath the academy as the sky cracks violet.` },
          {
            bg: 'shrine', prompt: `🌌 The ritual is beginning. What is your move?`,
            choice: [
              { text: `Help Lucan perform the counter-ritual.`, points: 2,
                reply: [ { bg: 'shrine', text: `Your voices join his. The circle holds — barely. The cult's summoning collapses.` } ] },
              { text: `Use your knowledge of the plot to find the ritual's weak point.`, points: 2,
                reply: [ { bg: 'shrine', text: `You know this scene. You shout the exact phrase that breaks the chain. Lucan stares at you like you're the prophecy.` } ] },
              { text: `Run. This is beyond saving.`, points: -2,
                reply: [ { bg: 'shrine', text: `You run. Behind you, the light gutters. Lucan does not call for you. That is somehow worse.` } ] },
            ],
          },
          { bg: 'shrine', who: 'lucan', face: '🥺', text: `"I have spent my life studying the darkness," Lucan says softly. "You are the first light it has ever been afraid of."` },
          {
            bg: 'shrine', prompt: `📿 Lucan takes your hand, palm to palm, magic to magic.`,
            choice: [
              { text: `"Then face the darkness with me. Together."`, points: 2,
                reply: [ { bg: 'shrine', text: `He laces his fingers through yours. The ritual answers with light instead of ruin.` } ] },
              { text: `"This is too dangerous. I can't ask that of you."`, points: -2,
                reply: [ { bg: 'shrine', who: 'lucan', face: '💔', text: `"…I would have faced it anyway. But I wanted you beside me."` } ] },
            ],
          },
        ],
      },
      good: { title: '📿 TRUE LOVE — "Light Against the Dark"',
              text: `The ritual is sealed, the Demon Lord stays chained — and Lucan chooses you over his tower, his vows, and his lonely scholarship. The darkness knocks. You answer it together. (Chapter 2 of your story: The Sealed Chapter.)`,
              gift: 'lucan' },
      bad:  { title: '💔 BAD END — "The Unwritten Page"',
              text: `The ritual falters, and the story reclaims its tragic shape. Lucan disappears into the archives — or something worse. The page with your name on it stays blank. (Try again — decode it WITH him.)`,
              gift: null },
    },

    // ================= SECRET ROUTE: DEMON LORD NOX =================
    demonlord: {
      id: 'demonlord', label: '🖤 The Demon Lord', char: 'nox', threshold: 5, secret: true,
      chapters: {
        2: [
          { bg: 'demonrealm', text: `You did not mean to come here. But the story pulled you — and now you stand in the Hollow Throne, before the Demon Lord himself. Nox. The final boss. The end of the world.` },
          { bg: 'demonrealm', who: 'nox', face: '😌', text: `"A mortal. In my hall. And you are not afraid of me." (He tilts his head.) "…Why is that, little star?"` },
          {
            bg: 'demonrealm', prompt: `🖤 The Demon Lord studies you like a rare bird.`,
            choice: [
              { text: `Stand tall. "I know your story. And it's wrong."`, points: 2,
                reply: [ { bg: 'demonrealm', who: 'nox', face: '😮', text: `"…Wrong." The word echoes like it's never been said to him before.` } ] },
              { text: `Fall to your knees and beg for mercy.`, points: -2,
                reply: [ { bg: 'demonrealm', who: 'nox', face: '😔', text: `"Please. They all beg. It is… tiresome."` } ] },
              { text: `Ask him about the "true route" — the ending no one talks about.`, points: 1,
                reply: [ { bg: 'demonrealm', who: 'nox', face: '🤔', text: `"…So you've heard the forbidden ending. Sit. There is much they never told you."` } ] },
            ],
          },
          { bg: 'demonrealm', text: `And he tells you. The "Demon Lord" was never a monster — he was a guardian, scapegoated by a court that feared what it couldn't control. The world's fear was manufactured. The game lied.` },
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
          { bg: 'night', text: `The human army marches on the Hollow Throne. They've come to end the Demon Lord — and they will burn everything, including you, to do it. Nox stands alone on his cracked throne.` },
          {
            bg: 'night', prompt: `⚔️ Two worlds hold their breath. Where do you stand?`,
            choice: [
              { text: `Beside Nox. Whatever comes.`, points: 2,
                reply: [ { bg: 'night', text: `You step onto the throne beside him. The army hesitates. No one has ever chosen him.` } ] },
              { text: `Try to broker peace between the two worlds.`, points: 1,
                reply: [ { bg: 'night', text: `"WAIT!" you cry, voice cracking. "His name is Nox. He was betrayed. Let us tell the truth!"` } ] },
              { text: `Side with the humans. It's safer.`, points: -2,
                reply: [ { bg: 'night', who: 'nox', face: '💔', text: `"…I should have known. Run, little star. Before I lose what's left of my mercy."` } ] },
            ],
          },
          { bg: 'night', who: 'nox', face: '🥺', text: `"In a thousand years," Nox says quietly, "you are the first person to ask my name — and mean it."` },
          {
            bg: 'night', prompt: `🖤 Nox is waiting for your answer.`,
            choice: [
              { text: `"I choose you. And both worlds can learn to love you."`, points: 2,
                reply: [ { bg: 'night', text: `He takes your hand — and for the first time in a thousand years, the Hollow Throne feels like a home.` } ] },
              { text: `"I'm sorry. My world comes first."`, points: -2,
                reply: [ { bg: 'night', who: 'nox', face: '💔', text: `"…I understand. Go, then. Before it costs you more than it costs me."` } ] },
            ],
          },
        ],
      },
      good: { title: '🖤 TRUE LOVE — "The Name You Said"',
              text: `You stand beside Nox as the truth breaks over both worlds. He does not burn it. He rebuilds it — with you at his side, teaching two worlds each other's names. The secret route was never hidden. It was just never chosen. (This is the ending the game was always waiting for.)`,
              gift: 'nox' },
      bad:  { title: '💔 BAD END — "The Hollow Throne, Empty"',
              text: `The army comes. The Demon Lord falls — and something with your name goes with him. Some doors only open once. (Try again — choose HIM, and the truth.)`,
              gift: null },
    },
  },
};