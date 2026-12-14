interface PassageHeading {
  id: string
  title: string
  author: string
}

export interface LiteraryPassage extends PassageHeading {
  type?: never
  skills: string[]
  poem?: string[][]
  plotTitle?: string
  plot: { stage: string; text: string }[]
  focus: { skill: string; intro: string[]; sections: { label: string; items: string[] }[] }
  mix: { skill: string; text: string }[]
  quotes: { quote: string; note: string }[]
  themes: string[]
  charactersTitle?: string
  characters: string[]
  model: { prompt: string; text: string; labels: string }
  mistakes: string[]
  questions: { skill: string; q: string; a: string }[]
}

export interface LiteraryToolkit extends PassageHeading {
  type: 'toolkit'
  intro: string
  table: { head: string[]; rows: [text: string, focused?: 1][][] }
  skillCards: { name: string; def: string; spot: string[]; effect: string }[]
  starters: string[]
}

// Study materials contributed by a classmate.
export const passages: (LiteraryPassage | LiteraryToolkit)[] = [

/* ======================================================= 1. RULES OF THE GAME */
{
  id:"rules",
  title:"Rules of the Game",
  author:"Amy Tan (from The Joy Luck Club, 1989)",
  skills:["Point of view","Extended metaphor","Situational irony","Diction","Syntax"],
  plot:[
    {stage:"Exposition", text:"Waverly Jong is the youngest child and only daughter of Chinese immigrants living on Waverly Place in San Francisco’s Chinatown. At six, she learns her mother’s “art of invisible strength”: when she stops crying for salted plums and stays quiet, her mother buys them for her anyway."},
    {stage:"Rising action", text:"At a church Christmas party, her brother Vincent is given a used chess set that is missing two pieces. Waverly takes over the game, demands to know the “whys” behind the rules, studies chess books from the library, and learns that chess is a game of hidden strategy."},
    {stage:"Rising action", text:"She plays Lau Po, an old man in the park, who teaches her advanced attacks and chess etiquette. Soon she is winning local tournaments, then regional and national ones, and appears in Life magazine as a child prodigy."},
    {stage:"Rising action", text:"Her mother is intensely proud. She excuses Waverly from chores, hovers over her while she practises, and tells admirers her daughter’s success is “luck.” Waverly begins to feel watched and used."},
    {stage:"Climax", text:"On a Saturday market trip, her mother introduces her to every shopper as her daughter. Waverly protests that her mother is using her to show off and tells her to learn chess herself. Her mother goes silent, and Waverly runs off through the alleys."},
    {stage:"Resolution", text:"When she comes home hours later, her mother tells the family they are not concerned with “this girl.” Alone in her room, Waverly imagines a chessboard with her mother as her opponent. Her pieces fall, she floats out the window on the wind, and then she closes her eyes to plan her next move. The conflict is left unresolved."}
  ],
  focus:{
    skill:"Point of view",
    intro:[
      "“Rules of the Game” is told in the **first-person point of view**. The narrator, Waverly Jong, is also the main character. She uses “I” and “me” and is looking back on her childhood. Everything we learn, especially about her mother, comes through Waverly’s eyes, her memory and her feelings, so we get her version of events rather than a neutral one.",
      "The narrator can tell us exactly what she sees and feels, but she **cannot tell us what anyone else is thinking**. That limit matters. The real conflict is between a mother and daughter who cannot see inside each other, and the point of view puts the reader in the same position as Waverly."
    ],
    sections:[
      {label:"How the point of view shapes the main character",
       items:[
         "**It builds sympathy for Waverly.** Because we are inside her head, we feel her pride when she wins and her embarrassment when her mother parades her through the market. Her outburst makes sense to us because we have been feeling that pressure with her.",
         "**It makes her a limited, possibly unreliable narrator.** Waverly decides her mother is showing off and taking credit. She may be right, but a proud immigrant mother might simply be celebrating her child. Since we only hear Waverly’s interpretation, we can’t check it, and that gap is the misunderstanding at the centre of the story.",
         "**It shows her strategic “chess mind.”** Waverly narrates her life the way she plays chess: she watches, calculates and holds back. When she says nothing so that her mother will give her what she wants, we see the strategy from the inside.",
         "**It reveals her growing independence.** As the story goes on, Waverly’s narration focuses more and more on her own wants (her practice, her space, her pride), which shows her pulling away from her mother’s control.",
         "**It creates a double vision.** An older Waverly is narrating a younger Waverly. Sometimes the adult voice adds humour or distance, as in the “Chinese torture” exchange, laying a thin layer of reflection over the child’s raw feelings."
       ]},
      {label:"How the point of view shapes our view of the mother",
       items:[
         "We only ever see Lindo Jong **from the outside**. When she stands over Waverly’s games, we get only sealed lips and a disapproving “Hmmmmph.” Without access to her thoughts, she seems more critical and frightening than she may really be.",
         "Her short, blunt dialogue is the only window into her character. Because we don’t hear her reasons, her proverbs can sound cold even when they might come from love or worry.",
         "If the story were told from the mother’s point of view, we might see her bragging as pride after years of hardship, her hovering as protection, and Waverly’s words as a deep insult. The first-person choice decides who the reader sides with."
       ]},
      {label:"How the point of view shapes the tone, start to finish",
       items:[
         "**Beginning: warm, nostalgic, playful.** The child’s-eye view fills Chinatown with smells, sounds and small adventures, so the opening feels lively and affectionate.",
         "**Middle: proud and confident.** As Waverly wins, her narration grows bold and competitive, and the tone becomes triumphant.",
         "**Climax: tense and angry.** In the market scene the sentences speed up and her mother’s eyes become “dangerous,” so the tone turns sharp.",
         "**Ending: isolated, ominous, and quietly defiant.** The final chess match happens only in Waverly’s imagination, which only first person could show. Her mother’s pieces close in and her own pieces fall, so the tone feels anxious and lonely. The very last sentence, though, has her planning her “next move,” so the tone is not pure defeat. It is uneasy determination. Because we never hear the mother’s side, the ending stays unresolved."
       ]}
    ]
  },
  mix:[
    {skill:"Extended metaphor", text:"**Chess = the mother–daughter relationship.** The comparison is sustained across the whole story. In the opening, the plum incident works like a chess move won by patience. In the middle, Waverly learns that chess is about hidden strength and controlling the board. In the final scene, her mother literally becomes her opponent across a chessboard. A second extended metaphor is the **wind**, which stands for invisible strength. It appears in the mother’s first lesson, whispers strategy to Waverly during her first tournament, and carries her away at the end."},
    {skill:"Situational irony", text:"The mother teaches Waverly invisible strength to help her get ahead, and Waverly ends up **using that same strategy against her mother**. We expect Waverly’s success to bring the family closer, but it drives mother and daughter apart. A secondhand, incomplete gift becomes the source of her greatest talent. At the climax, Waverly also breaks her own rule: the girl who learned to “bite back” her tongue blurts out exactly what she feels, and loses the advantage."},
    {skill:"Diction", text:"Lindo’s **clipped, ungrammatical English** (for example, “Is luck”) sounds blunt and certain, like a proverb, and it highlights the language and culture gap between mother and daughter. Waverly’s narration uses **precise chess vocabulary** such as *adversaries*, *tactics* and *foresight*, which shows her analytical mind. Threatening words for the mother’s eyes (“dangerous black slits”) return in the final dream and turn her into an enemy."},
    {skill:"Syntax", text:"The mother speaks in **short sentences and fragments**. They sound final and leave nothing to argue with. Waverly’s narration uses **long, flowing sentences**, especially when she runs away. The escape is one long chain of actions (racing, dashing, not looking back) that copies the feeling of running. The story then ends on a **short, quiet sentence** that slows everything down and leaves a sense of calm resolve."}
  ],
  quotes:[
    {quote:"I was six when my mother taught me the art of invisible strength.", note:"The opening line sets up the first-person, looking-back narration and introduces invisible strength, the idea the whole story is built on."},
    {quote:"Strongest wind cannot be seen.", note:"The mother’s proverb starts the wind metaphor. At the end she repeats it as Waverly’s opponent, so the lesson is turned against the daughter."},
    {quote:"It is a game of secrets in which one must show and never tell.", note:"Waverly describes chess, but the line also describes her family, where feelings are hidden and never spoken."},
    {quote:"Is shame you fall down nobody push you.", note:"An example of the mother’s diction and syntax: short and ungrammatical, but sharp and full of meaning."},
    {quote:"Why do you have to use me to show off?", note:"At the climax Waverly says aloud what she has been feeling. It is ironic because she drops the invisible strength she was taught."},
    {quote:"Opposite me was my opponent, two angry black slits.", note:"Through first person, the mother becomes a literal opponent in Waverly’s imagination, which creates the ominous final tone."},
    {quote:"I closed my eyes and pondered my next move.", note:"A short final sentence. The game is not over, and the tone ends on uneasy determination rather than surrender."}
  ],
  themes:[
    "**The struggle for independence.** Waverly wants control over her own talent and identity, while her mother wants to share in it. Each sees the other as an opponent.",
    "**Cultural identity.** The mother says Waverly must learn “American rules,” yet she keeps Chinese values. Waverly is caught between the two.",
    "**Hidden power.** The strongest force is often unseen: silence, patience and strategy.",
    "**Miscommunication between generations.** Mother and daughter love each other but can’t explain themselves, and the point of view makes us feel that gap.",
    "**Pride.** Both characters are proud and stubborn, which is why neither will give in at the end."
  ],
  characters:[
    "**Waverly (Meimei) Jong:** the narrator. Clever, observant, competitive and increasingly independent.",
    "**Lindo Jong:** Waverly’s mother. Proud, strict and strong-willed. She speaks in proverbs and teaches invisible strength.",
    "**Lau Po:** the old man in the park who teaches Waverly advanced strategy and chess etiquette.",
    "**Vincent and Winston:** Waverly’s older brothers. Vincent receives the chess set and soon loses interest."
  ],
  model:{
    prompt:"Prompt: How does the point of view affect the reader’s view of the mother and the tone of the ending?",
    text:"In “Rules of the Game,” Amy Tan’s first-person point of view makes Waverly’s mother seem more like an opponent than an ally. Because Waverly narrates, readers only see her mother from the outside. When she stands over Waverly’s practice, all we get is a disapproving “Hmmmmph,” never her thoughts. Waverly reads this as pressure, so we do too. The limited view matters most at the end, when Waverly imagines her mother across a chessboard as “two angry black slits.” Since we are trapped inside Waverly’s imagination, the final tone feels tense and lonely, yet the last line, where she “pondered my next move,” shows she has not given up. The point of view therefore shapes both how we judge the mother and the uneasy, unfinished tone of the ending.",
    labels:"Claim → evidence (quote) → explanation → link back to tone"
  },
  mistakes:[
    "Confusing the author with the narrator. Amy Tan wrote the story, but **Waverly** narrates it.",
    "Calling it third person because the story describes other characters. If the narrator says “I” and takes part in the events, it is **first person**.",
    "Treating Waverly’s opinion of her mother as fact. Always say that it is **her interpretation**.",
    "Only naming the point of view. Strong answers explain its **effect** on character, on the reader and on tone.",
    "Mixing up tone and mood. **Tone** is the narrator’s or author’s attitude. **Mood** is the feeling the reader gets."
  ],
  questions:[
    {skill:"Point of view", q:"What point of view is the story told in? Give two clues from the text.", a:"First person. Waverly uses “I” and “me,” and she is a character in the events. We only learn what she sees, thinks and feels, and she is looking back on her childhood."},
    {skill:"Point of view", q:"When Waverly’s mother hovers while she practises, how does knowing only Waverly’s point of view affect your impression of the mother?", a:"We only see her silent stare and her “Hmmmmph,” never her thoughts. Waverly reads it as criticism, so the mother seems harsher and more formidable than she might really be. She might be supportive and nervous, but we can’t know."},
    {skill:"Point of view", q:"How would the market scene change if it were told from Lindo’s point of view?", a:"We might see her introducing Waverly as natural pride after a hard immigrant life, and feel how painful it is to hear her daughter say she is embarrassed. Waverly’s outburst might seem cruel. The scene would make us sympathise with the mother instead."},
    {skill:"Point of view", q:"How does the tone change from the beginning of the story to the end, and how does the point of view cause that change?", a:"It moves from warm and nostalgic (a child exploring Chinatown) to proud and confident (winning), then tense (the market fight), and finally lonely and ominous (the imagined match). Because we follow Waverly’s feelings directly, the tone shifts whenever her feelings do."},
    {skill:"Point of view", q:"Is the final tone defeated or determined? Use the last two paragraphs to support your answer.", a:"Both. Her pieces scream and fall and she feels herself disappear, which is defeated and frightened. But the final sentence has her planning her next move, which is determined. Overall the tone is uneasy defiance: she is losing, but the game isn’t over."},
    {skill:"Extended metaphor", q:"Explain how chess works as an extended metaphor across the whole story.", a:"From the beginning (winning plums through patient strategy), through the middle (learning to hide strength and control the board), to the end (her mother as her chess opponent), chess stands for the power struggle between mother and daughter. Because the comparison continues throughout, it is an extended metaphor, not a single one."},
    {skill:"Situational irony", q:"What is ironic about how Waverly uses her mother’s lesson of invisible strength?", a:"Her mother teaches it to help Waverly succeed, but Waverly uses it against her mother. Also, at the climax Waverly herself fails to bite back her tongue, the very first rule she learned."},
    {skill:"Diction", q:"How does the mother’s diction (her word choice and English) shape her character?", a:"Her blunt, ungrammatical sentences sound certain and authoritative, like proverbs. They show her as proud and strong-minded, and they also show the language and culture gap between her and her American-raised daughter."},
    {skill:"Syntax", q:"Compare the syntax of the escape scene with the final sentence. What effect does each have?", a:"The escape is told in long sentences full of actions, which feel breathless and fast, like running. The final sentence is short and still, which slows the pace and ends on quiet resolve."},
    {skill:"Theme", q:"Can allies be opponents? Answer using Waverly and her mother.", a:"Yes. Waverly’s mother is her biggest supporter, but her pride and control make her feel like an opponent. They want the same thing, Waverly’s success, but they compete over who owns it."}
  ]
},

/* ======================================================= 2. RANSOM OF RED CHIEF */
{
  id:"ransom",
  title:"The Ransom of Red Chief",
  author:"O. Henry (1907)",
  skills:["Situational irony","Point of view","Diction","Syntax","Extended metaphor"],
  plot:[
    {stage:"Exposition", text:"Two small-time con men, Sam (the narrator) and Bill Driscoll, need $2,000 for a fraudulent land scheme in Illinois. They choose the sleepy town of Summit, Alabama, thinking a kidnapping will be easy there, and pick the ten-year-old son of Ebenezer Dorset, a wealthy, tight-fisted mortgage lender."},
    {stage:"Rising action", text:"The boy hits Bill in the eye with a brick during the kidnapping. At the cave hideout, though, he decides he loves it. He names himself “Red Chief,” renames the men, and announces that Bill will be burned at the stake at sunrise."},
    {stage:"Rising action", text:"The boy talks nonstop, tries to scalp Bill at dawn, drops a hot potato down his back, and knocks him down with a rock from a sling. He says he does not want to go home. Meanwhile Summit shows no sign of searching for him."},
    {stage:"Rising action", text:"Bill begs Sam to lower the ransom. They write a letter demanding $1,500, signed “Two Desperate Men.” While Sam mails it, the boy rides Bill like a horse for “ninety miles” to the stockade."},
    {stage:"Climax", text:"Bill tells Sam he sent the boy home, but the boy is standing right behind him. Then Dorset’s reply arrives: he will take his son back only if the kidnappers bring him home and pay him $250."},
    {stage:"Resolution", text:"The men gladly pay. The boy howls and clings to Bill’s leg rather than leave them. Dorset promises he can hold him for about ten minutes, and Bill and Sam run for it."}
  ],
  focus:{
    skill:"Situational irony",
    intro:[
      "**Situational irony** is when what happens is the opposite of what the characters, and the reader, expect. In “The Ransom of Red Chief,” O. Henry builds the entire plot this way. He sets up every normal expectation of a kidnapping and then reverses each one.",
      "The clearest sign of the irony is the **shifting power between the kidnappers and the victim**. At first the men have all the control. By the end the boy, and then his father, have all of it, and the criminals are the ones who suffer and pay. To analyse the irony, compare what is expected with what actually happens at each stage."
    ],
    sections:[
      {label:"Expected vs. what actually happens",
       items:[
         "**Expected:** the kidnapped child is terrified and wants to go home. **Actual:** he has “fun” and refuses to leave.",
         "**Expected:** the kidnappers are dangerous and in control. **Actual:** they are terrified of a ten-year-old.",
         "**Expected:** the town panics and hunts for the boy. **Actual:** when Sam looks out over the countryside, he sees a peaceful scene with one farmer plowing.",
         "**Expected:** the ransom demand stays firm or rises. **Actual:** the kidnappers lower it themselves, from $2,000 to $1,500.",
         "**Expected:** the father pays to get his son back. **Actual:** the father charges the kidnappers $250 to take him.",
         "**Expected:** the child is relieved to be rescued. **Actual:** he cries and clings to his kidnapper’s leg."
       ]},
      {label:"How the power shifts from kidnappers to victim, stage by stage",
       items:[
         "**1. The men are in control.** Sam and Bill plan the crime, choose the target and capture him. They are the classic captors.",
         "**2. The captive won’t play his part.** The boy fights “like a welter-weight cinnamon bear” and shows no fear, the first sign their control is slipping.",
         "**3. The captive takes charge.** As Red Chief, he gives the orders, renames the men, and makes them part of his game. The prisoner now runs the camp.",
         "**4. The captors become the victims.** Bill is scalped (nearly), burned, hit with a rock and kicked. Sam says Bill’s spirit was broken. The men can’t sleep and are afraid of their prisoner.",
         "**5. The captors obey the captive.** Bill gets down on all fours and becomes a “hoss” for the boy to ride. Dialogue shows the reversal: the boy commands, and Bill asks him nervous questions.",
         "**6. The money flips.** The men cut their own demand, and then Dorset makes them pay. Power has passed completely from the kidnappers to the father.",
         "**7. The final reversal.** The kidnappers flee from the boy, not the police. They have become the ones who need rescuing."
       ]},
      {label:"Why O. Henry uses situational irony",
       items:[
         "**Humour.** The bigger the gap between what the men expect and what happens, the funnier the story is.",
         "**Satire.** It mocks criminals who think they are clever. The “masterminds” are beaten by a child.",
         "**Dramatic irony as well.** From the first line (“wait till I tell you”) readers suspect the plan will fail before the characters do, which makes us enjoy watching it happen.",
         "**The twist ending.** O. Henry is famous for surprise endings, and Dorset’s counter-offer is the final ironic twist that completes the reversal."
       ]}
    ]
  },
  mix:[
    {skill:"Point of view", text:"Sam narrates in **first person**, looking back after the disaster. His first line (“It looked like a good thing: but wait till I tell you”) hints at the failure to come. Sam presents himself as the smart, calm leader, but his own story keeps showing his mistakes: he hides in a tree to collect a ransom that never comes. Because we see through his self-flattering eyes, the gap between how clever he thinks he is and how badly things go becomes funnier. He is a **comically unreliable** narrator."},
    {skill:"Diction", text:"Sam uses **big, impressive-sounding words**, often wrongly or needlessly: “philoprogenitiveness” (love of one’s children), “undeleterious” (harmless), and the redundant “somnolent sleepiness” on the “external outward surface” of Alabama. His inflated diction suggests he is trying to sound smarter than he is. Bill uses **mock-heroic diction** for small troubles, comparing himself to “martyrs” and complaining of “supernatural tortures,” which makes his suffering sound absurd. The boy’s plain, childish talk contrasts with both men."},
    {skill:"Syntax", text:"The boy’s speech is a **rapid-fire stream of short questions and statements** (“Why are oranges round? ... How many does it take to make twelve?”). The choppy syntax copies his nonstop energy and wears out the men, and the reader. Sam’s narration uses **long, winding sentences** that sound self-important. Bill’s final line is one long breathless sentence about crossing three states for the Canadian border, and the syntax itself feels like running away."},
    {skill:"Extended metaphor", text:"Throughout the story the kidnapping is described as a **business deal**. Sam calls the plan a “proposition,” Dorset answers with a “counter-proposition,” and Bill calls Dorset “a spendthrift” for making such a “liberal offer.” Treating a crime like a polite business transaction is funny and ironic, especially when the deal goes against the criminals. The boy also traps the men inside his own sustained **“Indian” war game**, where they are the captives. Vivid similes add to the comedy: the boy clings “as tight as a leech” and his father peels him off “like a porous plaster.”"}
  ],
  quotes:[
    {quote:"It looked like a good thing: but wait till I tell you.", note:"The opening line foreshadows that the plan will backfire and sets up the situational irony right away."},
    {quote:"That boy put up a fight like a welter-weight cinnamon bear.", note:"An early sign that the “victim” won’t act like one. The simile also adds humour."},
    {quote:"Ha! cursed paleface, do you dare to enter the camp of Red Chief, the terror of the plains?", note:"The captive gives the orders and treats his kidnappers as intruders in his camp, a clear power reversal."},
    {quote:"Aw, what for? I don’t have any fun at home.", note:"The victim doesn’t want rescuing. The kidnappers’ plan depends on him wanting to go home."},
    {quote:"From that moment, Bill’s spirit was broken.", note:"The captor is now the one who is broken, the opposite of what a kidnapping should do."},
    {quote:"I never lost my nerve yet till we kidnapped that two-legged skyrocket of a kid.", note:"Bill admits the reversal himself. A tough criminal has been defeated by a child."},
    {quote:"Two Desperate Men.", note:"The letter’s signature is ironic. Kidnappers are supposed to make the family desperate, not feel desperate themselves."},
    {quote:"You bring Johnny home and pay me two hundred and fifty dollars in cash, and I agree to take him off your hands.", note:"The climax of the irony: the ransom is reversed, and the kidnappers pay the father."},
    {quote:"In ten minutes I shall cross the Central, Southern, and Middle Western States, and be legging it trippingly for the Canadian border.", note:"The final line shows the kidnappers fleeing their former victim. The long sentence and grand diction make the escape funny."}
  ],
  themes:[
    "**Plans backfire.** No plan is foolproof when people don’t act the way you expect.",
    "**Greed is punished.** The men wanted easy money and end up losing what they had.",
    "**Role reversal.** The powerful become powerless, and the victim takes control.",
    "**Appearance vs. reality.** The men look and talk like clever criminals but are actually foolish, and the “helpless” child is the real terror."
  ],
  characters:[
    "**Sam:** the narrator. The self-appointed brains of the pair, wordy and overconfident.",
    "**Bill Driscoll:** Sam’s partner, who suffers most of the boy’s attacks and breaks first.",
    "**Johnny / “Red Chief”:** a wild, fearless ten-year-old who loves being kidnapped and takes control.",
    "**Ebenezer Dorset:** the boy’s shrewd father. He knows his son well and turns the ransom around."
  ],
  model:{
    prompt:"Prompt: How does O. Henry use situational irony to show the changing positions of the kidnappers and the victim?",
    text:"In “The Ransom of Red Chief,” O. Henry uses situational irony to flip the roles of kidnapper and victim. Readers expect a kidnapped child to be terrified and his captors to be in control, but Johnny announces he doesn’t “have any fun at home” and takes over the hideout as “Red Chief.” Soon the power has completely reversed. Bill is attacked so often that Sam reports his “spirit was broken,” and the two men sign their ransom letter “Two Desperate Men,” as if they were the victims. The irony peaks when Ebenezer Dorset, instead of paying the ransom, demands that the kidnappers pay him $250 to take his son back. By reversing every expectation, O. Henry shows that the “victim” held the power all along and turns a crime story into a comedy.",
    labels:"Claim → expectation → reality with evidence → explanation of the power shift → significance"
  },
  mistakes:[
    "Calling any surprise situational irony. It must be the **opposite** of what was expected, so always state the expectation first.",
    "Mixing up the three types. **Situational** means the outcome is the opposite of what was expected. **Verbal** means saying the opposite of what you mean. **Dramatic** means the reader knows something a character doesn’t.",
    "Getting the money wrong. The demand starts at **$2,000**, is lowered to **$1,500**, and the men end up **paying Dorset $250**.",
    "Only retelling the plot. Explain **how** the power shifts and **why** it matters.",
    "Thinking Sam is a reliable narrator. His fancy words and confident tone hide how badly the plan is going."
  ],
  questions:[
    {skill:"Situational irony", q:"Define situational irony. What is the single clearest example in the story?", a:"Situational irony is when the outcome is the opposite of what is expected. The clearest example: kidnappers normally receive a ransom, but here the father makes the kidnappers pay him $250 to take his son back."},
    {skill:"Situational irony", q:"List three expectations the reader has about a kidnapping and explain how O. Henry reverses each.", a:"(1) The child is scared, but Johnny loves it. (2) The kidnappers are in control, but they are terrified of him. (3) The family pays the ransom, but the father charges the kidnappers. Others: the town doesn’t search, and the boy cries when he has to leave."},
    {skill:"Situational irony", q:"Trace how the power shifts between the kidnappers and the victim. Name at least four turning points.", a:"The men capture the boy (they hold power). He fights back and enjoys himself (cracks appear). He becomes Red Chief and gives orders (he takes charge). Bill is attacked and “broken” (the captors become victims). Bill becomes his horse (the captors obey). The men lower the ransom and then pay the father (power passes completely to the Dorsets)."},
    {skill:"Situational irony", q:"Why is it ironic that Sam expects to see villagers with “scythes and pitchforks” but instead sees one man plowing?", a:"Sam expects the whole town to be desperately searching for the missing boy. The peaceful scene shows nobody is worried. They may even be glad he is gone, which hints that the ransom plan will fail."},
    {skill:"Situational irony", q:"Why is the signature “Two Desperate Men” ironic?", a:"Kidnappers are supposed to make the victim’s family desperate. Signing the letter this way, the men accidentally admit that they are the desperate ones, a sign of the role reversal."},
    {skill:"Point of view", q:"How does Sam’s first-person narration add to the humour?", a:"Sam sees himself as the clever leader and tells the story in a confident, wordy voice, but his own account shows his plan failing at every step. The gap between how smart he thinks he is and what happens makes the story funny."},
    {skill:"Diction", q:"What do Sam’s big words (like “philoprogenitiveness” and “undeleterious”) suggest about him?", a:"He is trying to sound educated and impressive, but he uses some words strangely or repeats ideas (“somnolent sleepiness”). The diction suggests he is less clever than he wants readers to think, which fits his failed plan."},
    {skill:"Syntax", q:"How does the syntax of the boy’s dinner speech reflect his character?", a:"He fires off short, unconnected questions and statements without stopping. The choppy, rapid syntax mirrors his endless energy and short attention span, and shows why the men find him exhausting."},
    {skill:"Extended metaphor", q:"How does O. Henry treat the kidnapping like a business deal, and why is that funny?", a:"The characters use business words such as “proposition,” “counter-proposition,” “liberal offer” and “spendthrift.” Describing a crime as a polite transaction is absurd, and it is especially funny when the deal goes against the criminals."},
    {skill:"Theme", q:"Is any plan foolproof? Use the story to answer.", a:"No. Sam and Bill planned the location, the hideout and the ransom drop, but they never planned for a victim who enjoyed being kidnapped. The story shows that people are unpredictable, so even careful plans can backfire."}
  ]
},

/* ======================================================= 3. THE LADY, OR THE TIGER? */
{
  id:"lady",
  title:"The Lady, or the Tiger?",
  author:"Frank R. Stockton (1882)",
  skills:["Diction","Point of view","Situational irony","Syntax","Extended metaphor"],
  plot:[
    {stage:"Exposition", text:"A “semi-barbaric” king rules by his own whims. He invents a public arena to decide whether accused people are guilty or innocent. The accused must open one of two identical doors."},
    {stage:"Exposition", text:"Behind one door is a hungry tiger, which kills him instantly; iron bells ring and hired mourners wail. Behind the other is a lady, and he must marry her on the spot, even if he already has a wife or loves someone else; brass bells ring and the crowd cheers. No one knows which door is which."},
    {stage:"Rising action", text:"The king’s daughter is as passionate and proud as he is. She falls in love with a handsome young courtier of low rank. When the king discovers the romance, the young man is thrown into prison and his trial is set in the arena."},
    {stage:"Rising action", text:"The fiercest tiger and the loveliest available lady are chosen. Using gold and determination, the princess learns the secret of the doors, and learns that the lady is a court beauty she hates and suspects of flirting with her lover."},
    {stage:"Climax", text:"In the arena, the young man looks at the princess and silently asks, “Which?” She makes a small movement toward the right. Without hesitating, he walks to the door on the right and opens it."},
    {stage:"Resolution", text:"The narrator describes the princess’s tortured imaginings of both outcomes, his death by the tiger and his wedding to her rival, but refuses to say what came out. He leaves the question to the reader: the lady, or the tiger?"}
  ],
  focus:{
    skill:"Diction",
    intro:[
      "**Diction** is an author’s deliberate choice of words. Every word has a **denotation** (its dictionary meaning) and often a **connotation** (the feelings attached to it). Diction is one of the main tools that create **tone**, the author’s attitude.",
      "The plot of “The Lady, or the Tiger?” is simple. Stockton’s word choices are what make it playful, ironic and unsettling. His diction does three jobs: it sets a **mock-serious, sarcastic tone**, it **characterises** the king and princess as half-civilised, and it nudges readers toward the darker ending without ever stating it."
    ],
    sections:[
      {label:"1. The key word: “semi-barbaric”",
       items:[
         "Stockton repeats **“semi-barbaric”** and “barbarism” for both the king and the princess. The word holds the story’s main idea: these people look civilised on the outside but are driven by savage impulses underneath.",
         "The prefix *semi-* (half) makes them sound odd and contradictory. Even the afterlife is called “semi-barbaric futurity,” a strange phrase that sounds both funny and unsettling."
       ]},
      {label:"2. Fancy, inflated vocabulary for the king",
       items:[
         "The king’s ideas are “large, **florid**, and **untrammeled**,” and he is a man of “**exuberant fancy**” who is “greatly given to **self-communing**.” These grand Latin-based words make him sound important but are really poking fun at him.",
         "Calling his habit of agreeing with himself “self-communing” is a comic way of saying he never listens to anyone else.",
         "This **mock-heroic** diction, describing a cruel, foolish ruler in elegant language, creates a **sarcastic tone**."
       ]},
      {label:"3. Gentle words for cruel actions",
       items:[
         "When anything goes wrong, the king becomes “**blander and more genial still**,” because nothing pleases him more than to “**crush down** uneven places.” Mild, pleasant words describe someone who enjoys crushing people.",
         "His subjects’ minds are “**refined and cultured**” by watching “manly and beastly valor.” The diction pretends violence is educational, which exposes how barbaric it really is."
       ]},
      {label:"4. Ironic diction of “justice”",
       items:[
         "The arena is called “an agent of **poetic justice**,” ruled by “an **impartial and incorruptible** chance.” These are respectable words for a system that decides guilt by luck.",
         "Stockton writes, “Its **perfect fairness** is obvious.” This is verbal irony: the diction says fair, but the facts say unfair, since an innocent man can be eaten and a guilty one rewarded."
       ]},
      {label:"5. Contrasting diction for the two doors",
       items:[
         "**Tiger door:** “doleful iron bells,” “great wails,” “**hired** mourners,” “bowed heads and downcast hearts.” The word *hired* shows the grief is fake, staged for the show.",
         "**Lady door:** “gay brass bells,” “merry peals,” “glad hurrahs,” children “strewing flowers.” The wedding is “promptly and **cheerily solemnized**”: *cheerily* suggests smiles while *solemnized* suggests seriousness. The clash shows how shallow and contradictory the crowd’s emotions are.",
         "**Connotations** of “tiger” (death, violence, savagery) and “lady” (life, love, marriage) frame the impossible choice before anything happens."
       ]},
      {label:"6. Hot, fiery diction for the princess",
       items:[
         "She has a soul “as **fervent and imperious**” as her father’s, a “**moiety** (portion) of barbarism,” an “intense and **fervid** soul,” and she is “**hot-blooded**,” her soul “at a **white heat** beneath the combined **fires** of despair and jealousy.”",
         "This fire imagery makes her seem passionate, dangerous and unstable, and it pushes many readers to suspect she chose the tiger.",
         "Her rival is described as “the woman who **blushed and trembled**,” gentle, innocent words that make the princess’s hatred seem even more savage."
       ]},
      {label:"7. Plain words at the very end",
       items:[
         "After pages of ornate vocabulary, the story ends with plain, simple words: “the lady, or the tiger?” The sudden shift strips away the decoration and hands the decision directly to the reader, which is why the ending hits so hard."
       ]},
      {label:"Overall: how diction creates tone",
       items:[
         "Put together, the diction creates a tone that is **playful, sarcastic and mock-serious**. Stockton seems amused by the barbaric king, critical of the cruel “justice” system, and both fascinated and worried by the princess’s passion."
       ]}
    ]
  },
  mix:[
    {skill:"Point of view", text:"The story uses a **third-person omniscient, intrusive narrator**. The narrator knows the princess’s deepest thoughts, including her nights of agony, but deliberately **refuses to reveal her decision**. He also speaks to us directly (“Think of it, fair reader”) and pretends to be modest, saying it isn’t for him to be “the one person able to answer it.” The open ending only works because of this point of view: an all-knowing narrator chooses to hold back."},
    {skill:"Situational irony", text:"The king’s “impartial and incorruptible” chance is **corrupted** by his own daughter, who learns the secret. The reward for innocence, forced marriage, could feel like a punishment for a man who loves someone else. The largest irony is in the form of the story: readers expect a resolution, and instead the ending gives them a question."},
    {skill:"Syntax", text:"The opening uses **long, winding sentences** full of clauses, which sound as grand and pompous as the king. At the climax the syntax suddenly becomes **very short**: the young man’s glance asks one word, “Which?” Then comes a balanced pair: “The question was asked in a flash; it must be answered in another.” When the princess imagines the tiger, the syntax breaks into an **exclamatory fragment** (“And yet, that awful tiger, those shrieks, that blood!”) that copies her panic."},
    {skill:"Extended metaphor", text:"The two doors can be read as an extended image for **any impossible choice** and for the human heart itself. The narrator calls the question “a study of the human heart which leads us through devious mazes of passion,” comparing the heart to a maze. The princess is trapped between two doors inside herself, love and jealousy, just as her lover is trapped in the arena. (This is an interpretation, so support it with evidence if you use it.)"}
  ],
  quotes:[
    {quote:"In the very olden time, there lived a semi-barbaric king...", note:"The first sentence introduces the key diction, “semi-barbaric,” and the fairy-tale, mock-serious tone."},
    {quote:"He was greatly given to self-communing; and, when he and himself agreed upon anything, the thing was done.", note:"The fancy diction mocks the king: he only ever agrees with himself."},
    {quote:"...the decrees of an impartial and incorruptible chance.", note:"Respectable “justice” words describe a system based on luck, an example of ironic diction."},
    {quote:"Its perfect fairness is obvious.", note:"Verbal irony. The diction says fair, but the system is obviously unfair."},
    {quote:"...her soul at a white heat beneath the combined fires of despair and jealousy.", note:"Fiery diction shows the princess’s dangerous passion and hints at the tiger."},
    {quote:"Then it was that his quick and anxious glance asked the question: “Which?”", note:"After long sentences, a one-word question shows the tense moment through syntax."},
    {quote:"And yet, that awful tiger, those shrieks, that blood!", note:"A broken, exclamatory fragment that mirrors the princess’s horror."},
    {quote:"And so I leave it with all of you: Which came out of the opened door,—the lady, or the tiger?", note:"The intrusive narrator hands the decision to the reader in suddenly plain diction."}
  ],
  themes:[
    "**Love vs. jealousy.** Would you rather lose someone you love to death, or to a rival?",
    "**Justice vs. chance.** A system run by luck only looks fair and can never be truly just.",
    "**Civilised vs. barbaric.** People can look refined while acting on savage instincts.",
    "**Decision-making.** Big decisions reveal who we really are. Stockton supposedly said that how you answer shows what kind of person you are.",
    "**Human nature.** The ending asks whether people are basically selfish or basically loving."
  ],
  characters:[
    "**The king:** “semi-barbaric,” arrogant and self-pleasing. He enjoys crushing anything that disturbs his order.",
    "**The princess:** passionate, proud and determined, “fervent and imperious” like her father, and torn between love and jealousy.",
    "**The young man:** a handsome, brave commoner who dared to love a princess. He trusts her signal completely.",
    "**The lady:** a beautiful young woman of the court whom the princess hates and suspects of flirting with her lover."
  ],
  model:{
    prompt:"Prompt: How does Stockton’s diction reveal his attitude toward the king and his system of justice?",
    text:"In “The Lady, or the Tiger?” Frank Stockton uses elegant, exaggerated diction to mock the king and his so-called justice. He describes the king as “semi-barbaric,” with ideas that are “florid” and “untrammeled,” and says he is “greatly given to self-communing,” a grand way of saying he never listens to anyone but himself. This mock-heroic vocabulary makes the king sound important while actually making him look ridiculous. Stockton then calls the arena an agent of “impartial and incorruptible chance” and claims, “Its perfect fairness is obvious.” These respectable words clash with a system that lets a tiger decide guilt. The gap between the words and the reality creates a sarcastic tone, which shows that Stockton finds the king foolish and his justice cruel.",
    labels:"Claim → diction examples → connotation/effect → tone → author’s attitude"
  },
  mistakes:[
    "Only listing hard words. Diction analysis must explain the **effect**: what tone or attitude the words create.",
    "Mixing up diction and tone. **Diction** is the cause (the words). **Tone** is the effect (the attitude they show).",
    "Confusing connotation with denotation. **Denotation** is the dictionary meaning; **connotation** is the feeling. “Hired mourners” denotes paid people and connotes fake grief.",
    "Claiming the story has a correct answer. The ending is deliberately open, so support either choice with evidence.",
    "Calling the narrator first person because he says “I.” He is an **intrusive third-person omniscient** narrator who comments on a story he isn’t part of."
  ],
  questions:[
    {skill:"Diction", q:"Define diction, then name the overall tone Stockton’s diction creates. Support it with two words or phrases.", a:"Diction is an author’s word choice. Stockton’s tone is sarcastic and mock-serious. For example, “florid” and “self-communing” make the king sound grand but foolish, and “perfect fairness” is said about a clearly unfair system."},
    {skill:"Diction", q:"Why does Stockton keep repeating “semi-barbaric”? What does the word suggest about the king and princess?", a:"It shows they are only half-civilised: refined on the surface, savage underneath. Repeating it reminds readers that the princess may act on barbaric impulses, which makes the tiger a real possibility."},
    {skill:"Diction", q:"Explain the irony in “Its perfect fairness is obvious.”", a:"The words claim the system is completely fair, but it decides guilt by chance. An innocent man could be eaten and a guilty man rewarded. The diction says the opposite of the truth, which is verbal irony."},
    {skill:"Diction", q:"Compare the diction used for the tiger door and the lady door. What does the word “hired” in “hired mourners” reveal?", a:"The tiger door gets gloomy words (doleful, wails, downcast) and the lady door gets joyful ones (gay, merry, glad hurrahs). “Hired” shows the mourners are paid, so the grief is fake. The whole arena is a show, not real justice."},
    {skill:"Diction", q:"How does the fiery diction used for the princess affect your guess about the ending?", a:"Words like “fervid,” “hot-blooded,” “white heat” and “fires of despair and jealousy” make her seem passionate and dangerous. Many readers therefore suspect her jealousy won and she chose the tiger, though her love could still argue for the lady."},
    {skill:"Diction", q:"What do “cheerily” and “solemnized” suggest when they are used together?", a:"“Cheerily” suggests happiness and smiles, and “solemnized” suggests seriousness. Putting them together shows the crowd’s emotions are shallow and contradictory. They treat a forced marriage like entertainment."},
    {skill:"Point of view", q:"What kind of narrator tells this story, and how does the point of view create the open ending?", a:"An intrusive third-person omniscient narrator. He knows the princess’s thoughts and speaks to the reader directly, but chooses not to reveal her decision. Because an all-knowing narrator holds back on purpose, the reader is forced to decide."},
    {skill:"Situational irony", q:"Identify two examples of situational irony in the story.", a:"(1) A system called “incorruptible” is corrupted by the princess, who learns the secret. (2) We expect the story to end with an answer, but it ends with a question. Also: the “reward” of instant marriage could be a punishment for someone who loves someone else."},
    {skill:"Syntax", q:"How does Stockton use syntax at the climax to build tension?", a:"After long, complex sentences, the young man’s silent question is a single word: “Which?” Then comes a short, balanced sentence: “asked in a flash; it must be answered in another.” The shortness speeds up the pace and makes the moment feel urgent."},
    {skill:"Theme", q:"Which came out, the lady or the tiger? Defend your answer with evidence about diction and character.", a:"Either answer works if it is supported. Tiger: her “savage blood,” “fires of despair and jealousy,” and hatred of the woman who “blushed and trembled.” Lady: she loves him deeply, and she shudders at “that awful tiger, those shrieks, that blood!” A strong answer acknowledges the other side."}
  ]
},

/* ======================================================= 4. GHOSTS (poem) */
{
  id:"ghosts",
  title:"Ghosts",
  author:"Ella Wheeler Wilcox (poem, from Poetical Works, 1917)",
  skills:["Extended metaphor","Syntax","Diction","Point of view","Situational irony"],
  poem:[
    ["There are ghosts in the room.","As I sit here alone, from the dark corners there","They come out of the gloom,","And they stand at my side and they lean on my chair."],
    ["There's the ghost of a Hope","That lighted my days with a fanciful glow.","In her hand is the rope","That strangled her life out. Hope was slain long ago."],
    ["But her ghost comes to-night,","With its skeleton face and expressionless eyes,","And it stands in the light,","And mocks me, and jeers me with sobs and with sighs."],
    ["There's the ghost of a Joy,","A frail, fragile thing, and I prized it too much,","And the hands that destroy","Clasped its close, and it died at the withering touch."],
    ["There's the ghost of a Love,","Born with joy, reared with hope, died in pain and unrest,","But he towers above","All the others—this ghost; yet a ghost at the best,"],
    ["I am weary, and fain","Would forget all these dead: but the gibbering host","Make my struggle in vain—","In each shadowy corner there lurketh a ghost."]
  ],
  plotTitle:"Stanza by stanza",
  plot:[
    {stage:"Stanza 1 (lines 1–4)", text:"The speaker sits alone in a dark room at night. Ghosts creep out of the shadowy corners, stand beside the speaker and lean on the chair."},
    {stage:"Stanza 2 (lines 5–8)", text:"The first ghost is Hope. It once lit up the speaker’s days, but it holds the rope that strangled it. Hope died long ago."},
    {stage:"Stanza 3 (lines 9–12)", text:"Hope’s ghost, with a skeleton face and empty eyes, stands in the light and mocks the speaker with sobs and sighs."},
    {stage:"Stanza 4 (lines 13–16)", text:"The second ghost is Joy, a fragile thing the speaker valued too much. It was held too tightly by “hands that destroy” and died at their touch."},
    {stage:"Stanza 5 (lines 17–20)", text:"The third ghost is Love. It was born, grew up and died, a whole life ending in pain. Love towers above the other ghosts, but it is still only a ghost."},
    {stage:"Stanza 6 (lines 21–24)", text:"The speaker is exhausted and wants to forget these dead feelings, but the crowd of ghosts makes that impossible. There is a ghost in every corner."}
  ],
  focus:{
    skill:"Extended metaphor & syntax",
    intro:[
      "“Ghosts” is built on one **extended metaphor**: the speaker’s lost Hope, Joy and Love are ghosts haunting a dark room. The comparison doesn’t stop after one line. It runs through all six stanzas, and each new ghost adds to it.",
      "Wilcox supports the metaphor with careful **syntax**. She alternates short and long lines, mixes blunt short sentences with long piled-up ones, and uses seven **enjambed** lines that make the poem drift and spill the way the ghosts do."
    ],
    sections:[
      {label:"Extended metaphor: what is being compared",
       items:[
         "**Literal image:** ghosts appearing in a dark room at night.",
         "**Real subject:** feelings and hopes from the speaker’s past that have died but keep coming back as painful memories.",
         "**The room** stands for the speaker’s mind or memory. **The dark corners** are the hidden places where old pain waits. **Night and being alone** are the times when memories are hardest to escape.",
         "The feelings are capitalised (**Hope, Joy, Love**) and given bodies, hands and faces. This **personification** is what lets them become ghosts."
       ]},
      {label:"Extended metaphor: each ghost tells its own story",
       items:[
         "**Hope (lines 5–12).** Hope once “lighted my days,” but “In her hand is the rope / That strangled her life out.” The rope is in Hope’s own hand, which suggests that hope partly destroyed itself, perhaps by expecting too much. Now its ghost has a “skeleton face” and mocks the speaker.",
         "**Joy (lines 13–16).** Joy was “frail” and “fragile,” and the speaker “prized it too much.” The “hands that destroy / Clasped its close,” so joy died from being held too tightly. The metaphor suggests that clinging to happiness can crush it.",
         "**Love (lines 17–20).** Love gets a whole life in one line: “Born with joy, reared with hope, died in pain and unrest.” It “towers above / All the others,” so it is the biggest loss, but it is still “a ghost at the best.” Even the greatest feeling is gone.",
         "**The crowd (lines 21–24).** The ghosts become a “gibbering host,” a babbling crowd. One ghost has turned into many, and they fill “each shadowy corner.”"
       ]},
      {label:"Extended metaphor: how it develops and what it means",
       items:[
         "**It grows from general to specific to overwhelming.** Line 1 mentions vague “ghosts.” The middle stanzas name individual ghosts one by one. The last stanza shows a crowd that cannot be escaped.",
         "**It grows more painful.** Hope was lost “long ago,” Joy was destroyed by the speaker’s own grip, and Love, the largest ghost, comes last.",
         "**It ends where it began.** Line 1 says “There are ghosts in the room” and line 24 ends with “ghost.” The circular structure suggests the speaker is trapped in a loop of memory.",
         "**Message:** lost hopes and loves don’t simply disappear. They haunt us, especially when we are alone, and trying to forget them doesn’t work."
       ]},
      {label:"Syntax: short lines and long lines",
       items:[
         "Every stanza follows the same pattern: **short line, long line, short line, long line**. The short lines have about 6 syllables (“There are ghosts in the room”) and the long lines about 12 (“As I sit here alone, from the dark corners there”). The rhyme scheme is **ABAB** and the rhythm mostly rolls in a da-da-DUM beat.",
         "**Effect:** the short lines feel like a held breath or a quick glimpse of a ghost, and the long lines spread out like the haunting filling the room. The steady pattern also feels like a ghost returning again and again."
       ]},
      {label:"Syntax: short sentences vs. long sentences",
       items:[
         "**Short sentence, line 1:** “There are ghosts in the room.” Blunt and simple, it shocks the reader immediately and sets an eerie, matter-of-fact tone.",
         "**Short sentence, line 8:** “Hope was slain long ago.” It begins in the middle of a line after a full stop (a **caesura**, or pause). Its shortness makes it final, like words on a gravestone.",
         "**Long sentence, lines 2–4:** one sentence moves the ghosts closer step by step: they “come out,” then “stand at my side,” then “lean on my chair.” The long sentence lets the threat creep forward.",
         "**Long sentence, stanza 3:** the whole stanza is one sentence joined by “And… And… and” (**polysyndeton**). Each “and” adds another layer of mockery, so the torment builds.",
         "**Parallel list, line 18:** “Born with joy, reared with hope, died in pain and unrest.” Three matching phrases squeeze a whole lifetime into one line, so love’s death feels sudden.",
         "**Final sentence, stanza 6:** the last stanza is one long sentence that doesn’t reach a full stop until the very last word. The speaker can’t find rest until the poem admits the ghosts are everywhere."
       ]},
      {label:"Syntax: enjambed vs. end-stopped lines",
       items:[
         "**Enjambment** is when a sentence runs past the end of a line with no punctuation. **End-stopped** lines finish with punctuation and a pause. In the poem below, enjambed lines are marked with ↪.",
         "**Seven lines are enjambed:** 2, 5, 7, 15, 19, 21 and 22. Most of them are **short lines that spill into long ones**: the short line sets something up, and the long line delivers the shock.",
         "**Lines 2–3:** “from the dark corners there / They come out of the gloom.” The ghosts literally emerge at the start of a new line, as if stepping out of the shadows.",
         "**Lines 7–8:** “In her hand is the rope / That strangled her life out.” The break after “rope” creates suspense, and the next line reveals the violence.",
         "**Lines 15–16:** “And the hands that destroy / Clasped its close.” The subject and its verb are split by the line break, so the reader is left waiting to learn what the hands did.",
         "**Lines 19–20:** “But he towers above / All the others.” The word “above” sits above the rest of its sentence on the page, so the layout acts out the meaning.",
         "**Lines 21–23:** “and fain / Would forget all these dead: but the gibbering host / Make my struggle in vain.” Two enjambed lines in a row make the last stanza tumble forward, the way the crowd of ghosts overwhelms the speaker.",
         "**End-stopped lines with full stops (1, 4, 6, 8, 12, 16, 24)** close most stanzas firmly, like a door shutting. Stanza 5 is different: it ends on a comma (line 20), so the thought about Love spills straight into “I am weary.” The biggest loss leads directly to exhaustion.",
         "**Line 24** is the final end-stop. The poem closes, but what it closes on is the fact that the haunting never ends."
       ]},
      {label:"How the syntax supports the metaphor",
       items:[
         "The enjambed lines drift across line breaks the way ghosts drift through a room, and the blunt short sentences are moments when the speaker faces a hard truth (“Hope was slain long ago”). Together, the metaphor shows what is haunting the speaker, and the syntax makes the reader feel it."
       ]}
    ]
  },
  mix:[
    {skill:"Point of view", text:"The poem uses a **first-person speaker** (“As I sit here alone”) in the **present tense**, so the haunting feels as if it is happening right now. We only know the speaker’s inner world, and we are shut in the room with them. Remember that the speaker is not automatically Wilcox herself. This lonely, inward point of view creates a tone that is **melancholy, haunted and weary**."},
    {skill:"Diction", text:"Wilcox uses **gothic, death-related diction**: “gloom,” “skeleton face,” “expressionless eyes,” “strangled,” “slain,” “withering,” “gibbering.” Old-fashioned words such as “lurketh,” “fain” (gladly) and “to-night” make the poem feel ancient and eerie. Soft words for what was lost (“fanciful glow,” “frail, fragile thing”) clash with violent words for how it died (“strangled,” “destroy”), which makes the losses more painful."},
    {skill:"Situational irony", text:"We expect **Hope, Joy and Love** to be comforting, yet they are what haunts the speaker. Joy dies **because** the speaker valued it so much, the opposite of what caring for something should do. Hope “mocks” the speaker, but with “sobs and with sighs,” not laughter. The poem even appeared in a section of Wilcox’s collected works called “Poems of Hope,” though it is about hope’s death."},
    {skill:"Repetition and personification (bonus)", text:"The repeated opening “There’s the ghost of a…” (**anaphora**) works like a roll call of the dead, introducing each ghost the same way. The word “ghost” appears in almost every stanza, so the reader is haunted by it too."}
  ],
  quotes:[
    {quote:"There are ghosts in the room.", note:"A short, end-stopped first sentence. Its plainness makes the eerie statement more shocking and introduces the extended metaphor."},
    {quote:"In her hand is the rope / That strangled her life out. Hope was slain long ago.", note:"The enjambment after “rope” builds suspense, then a short sentence lands like a verdict. The rope in Hope’s own hand suggests hope destroyed itself."},
    {quote:"And mocks me, and jeers me with sobs and with sighs.", note:"Repeated “and” (polysyndeton) piles up the torment. It is ironic that the ghost mocks with sobs instead of laughter."},
    {quote:"A frail, fragile thing, and I prized it too much,", note:"Soft diction for joy, plus the speaker’s confession that holding on too tightly destroyed it."},
    {quote:"Born with joy, reared with hope, died in pain and unrest,", note:"Parallel syntax compresses love’s whole life into a single line."},
    {quote:"But he towers above / All the others—this ghost; yet a ghost at the best,", note:"The enjambment puts “above” above the others on the page. The dash and semicolon create pauses as the speaker admits even Love is gone."},
    {quote:"In each shadowy corner there lurketh a ghost.", note:"The final end-stopped line uses archaic diction (“lurketh”) and returns to the opening image, so the haunting is complete and inescapable."}
  ],
  themes:[
    "**The past haunts the present.** Lost hopes and loves return as memories we can’t control.",
    "**Loss and grief.** The poem catalogues three kinds of loss: hope, joy and love.",
    "**Holding on too tightly.** Joy dies because it is clutched too close, so clinging can destroy what we love.",
    "**Loneliness.** The ghosts appear when the speaker is alone, and isolation makes memory stronger.",
    "**The impossibility of forgetting.** The speaker’s “struggle” to forget is “in vain.”"
  ],
  charactersTitle:"Figures in the poem",
  characters:[
    "**The speaker:** alone at night, weary and haunted by lost feelings.",
    "**The ghost of Hope:** once bright, strangled by the rope in its own hand. It returns with a skeleton face to mock the speaker.",
    "**The ghost of Joy:** frail and fragile, destroyed by being held too tightly.",
    "**The ghost of Love:** the tallest ghost and the biggest loss. It lived a whole life and died in pain.",
    "**The “gibbering host”:** the crowd of ghosts that fills every corner by the end."
  ],
  model:{
    prompt:"Prompt: How does Wilcox use extended metaphor and syntax to show the speaker’s feelings about the past?",
    text:"In “Ghosts,” Ella Wheeler Wilcox uses an extended metaphor to compare the speaker’s lost feelings to ghosts that haunt a dark room. The speaker names each one in turn: Hope, which holds “the rope / That strangled her life out”; Joy, which died because the speaker “prized it too much”; and Love, which “towers above / All the others” yet is still “a ghost at the best.” Wilcox’s syntax makes this haunting feel real. Enjambed lines such as “the hands that destroy / Clasped its close” split sentences across line breaks, so the poem drifts and spills the way ghosts move through a room. Short, blunt sentences such as “Hope was slain long ago” land like hard truths. By the final line, “In each shadowy corner there lurketh a ghost,” the metaphor and syntax together show that the speaker cannot escape the past, no matter how hard she tries to forget.",
    labels:"Claim (both skills) → metaphor evidence → syntax evidence (enjambment + short sentence) → message"
  },
  mistakes:[
    "Saying the poem is about real ghosts. The ghosts are an **extended metaphor** for lost hope, joy and love.",
    "Calling one image an extended metaphor. Show how it **continues and develops** across several stanzas.",
    "Calling enjambment a run-on sentence. Enjambment is a sentence crossing a **line break**, and it is a deliberate poetic choice.",
    "Guessing which lines are enjambed. Check the **end punctuation**: none means enjambed (lines 2, 5, 7, 15, 19, 21, 22).",
    "Writing “Wilcox sits alone.” Say **“the speaker.”**",
    "Naming a technique without an **effect**. Say what the enjambment, short sentence or metaphor makes the reader feel or understand."
  ],
  questions:[
    {skill:"Extended metaphor", q:"What is the extended metaphor in “Ghosts”? Name both things being compared.", a:"The speaker’s lost feelings and hopes (Hope, Joy, Love) are compared to ghosts haunting a dark room. The room stands for the speaker’s mind or memory. It is extended because the comparison continues through all six stanzas."},
    {skill:"Extended metaphor", q:"Choose two of the ghosts. What does the way each one “died” suggest about how people lose those feelings?", a:"Hope died by a rope in her own hand, which suggests hope can destroy itself, perhaps by expecting too much. Joy died because it was “prized too much” and “clasped close,” which suggests holding happiness too tightly can crush it. (Love dying “in pain and unrest” after a full life also works.)"},
    {skill:"Extended metaphor", q:"How does the metaphor develop from the first stanza to the last?", a:"It starts with vague ghosts in the room, then names specific ghosts one at a time (Hope, Joy, then the largest, Love), and ends with a “gibbering host” in every corner. The haunting grows from a few shadows to something overwhelming the speaker can’t escape."},
    {skill:"Syntax", q:"Describe the pattern of line lengths in each stanza. What effect does it create?", a:"Each stanza alternates a short line (about 6 syllables) with a long one (about 12), rhyming ABAB. The short lines feel like quick glimpses or held breaths, the long lines spread out like the haunting filling the room, and the repeating pattern feels like ghosts that keep returning."},
    {skill:"Syntax", q:"Compare the short sentence “Hope was slain long ago” with the long sentence in stanza 3. What does each do?", a:"The short sentence is blunt and final, like a gravestone, and states a hard truth. Stanza 3 is one long sentence linked by “And… And… and,” which piles up the ghost’s mocking so the torment feels like it keeps building."},
    {skill:"Syntax", q:"Identify two enjambed lines and explain the effect of each.", a:"Line 7 (“In her hand is the rope / That strangled her life out”) creates suspense, and the violence is revealed on the next line. Line 19 (“But he towers above / All the others”) puts “above” literally above the rest of the sentence, so the layout acts out Love’s size. Other valid examples: lines 2, 5, 15, 21, 22."},
    {skill:"Syntax", q:"Most stanzas end with a full stop, but stanza 5 ends with a comma. Why might that matter?", a:"The full stops make most stanzas close firmly. The comma after “a ghost at the best” lets the thought about Love spill straight into “I am weary,” suggesting that losing love, the biggest loss, leads directly to the speaker’s exhaustion."},
    {skill:"Diction", q:"Find three gothic or archaic words. What tone do they create?", a:"Examples: “gloom,” “skeleton,” “gibbering,” “lurketh,” “fain,” “slain.” They create an eerie, haunted, old-fashioned tone that makes the memories feel like real ghosts."},
    {skill:"Point of view", q:"How does the first-person, present-tense point of view affect the reader?", a:"Because the speaker says “As I sit here alone” in the present tense, the haunting feels like it is happening now, and we only see the speaker’s inner world. Readers feel trapped in the room with them, which deepens the lonely, weary tone."},
    {skill:"Situational irony", q:"What is ironic about Hope, Joy and Love being the ghosts?", a:"We expect these feelings to comfort us, but here they torment the speaker. Joy dies because the speaker valued it too much, and Hope mocks the speaker with sobs, so the things that should bring happiness bring pain."}
  ]
},

/* ======================================================= 5. SKILLS TOOLKIT */
{
  id:"toolkit",
  type:"toolkit",
  title:"Literary skills toolkit",
  author:"Every skill, every text, in one place",
  intro:"Each text has one main focus, but every skill shows up in more than one text. Use this page to compare them and to practise transferring a skill from one text to another.",
  table:{
    head:["Skill","Rules of the Game","Ransom of Red Chief","The Lady, or the Tiger?","Ghosts"],
    rows:[
      [["Point of view"],["★ First person (Waverly); we only see the mother from outside",1],["First person (Sam); self-flattering, comically unreliable"],["Third-person omniscient, intrusive narrator who withholds the answer"],["First-person speaker, alone at night, present tense"]],
      [["Situational irony"],["Mother’s strategy is used against her; success drives them apart"],["★ Kidnappers pay the father; victim takes control",1],["“Incorruptible” chance is corrupted; story ends without an answer"],["Hope, Joy and Love are what haunt; Joy dies from being held too close"]],
      [["Diction"],["Mother’s blunt English; chess vocabulary"],["Sam’s inflated words; Bill’s mock-heroic complaints"],["★ “Semi-barbaric,” ornate words, ironic “fairness”",1],["Gothic and archaic words: gloom, gibbering, lurketh"]],
      [["Extended metaphor"],["Chess = mother–daughter relationship; the wind = invisible strength"],["Kidnapping as a business deal; the boy’s war game"],["The doors / the heart as a maze (interpretation)"],["★ Lost Hope, Joy and Love = ghosts haunting a room (the mind)",1]],
      [["Syntax"],["Mother’s short fragments; long escape sentences; short final line"],["Boy’s rapid-fire questions; Bill’s long breathless last line"],["Long opening sentences vs. “Which?”; panicked fragment"],["★ Short/long lines; “Hope was slain long ago”; 7 enjambed lines",1]]
    ]
  },
  skillCards:[
    {name:"Point of view", def:"The perspective a story is told from.", spot:[
      "**First person:** the narrator is a character and uses “I.” They know only their own thoughts.",
      "**Third-person limited:** an outside narrator (“he/she”) follows one character’s thoughts.",
      "**Third-person omniscient:** an outside narrator knows everyone’s thoughts. An **intrusive** narrator also comments or speaks to the reader."],
     effect:"Point of view controls what the reader knows, who we sympathise with, and the tone."},
    {name:"Situational irony", def:"When what happens is the opposite of what is expected.", spot:[
      "State the **expectation** first, then the **reality**.",
      "Compare: **verbal irony** is saying the opposite of what you mean; **dramatic irony** is when the reader knows something a character doesn’t."],
     effect:"It creates surprise, humour or criticism, and often reveals a theme."},
    {name:"Diction", def:"The author’s deliberate word choice.", spot:[
      "Is it formal or informal, fancy or plain, positive or negative?",
      "**Denotation** is the dictionary meaning. **Connotation** is the feeling attached to a word."],
     effect:"Diction is the main tool for building tone and characterisation."},
    {name:"Extended metaphor", def:"A comparison of two unlike things that is sustained over many lines or a whole text.", spot:[
      "Find the literal thing and the hidden subject.",
      "Match the parts of one to the parts of the other.",
      "Check that the comparison keeps going and grows."],
     effect:"It lets a writer explore a complex idea through something familiar."},
    {name:"Syntax", def:"How words are arranged into sentences: length, order, punctuation.", spot:[
      "**Long sentences** give flow and momentum. **Short sentences and fragments** give emphasis and sudden stops.",
      "**Enjambment** (poetry): a sentence runs over a line break with no punctuation.",
      "**End-stopped line** (poetry): the line ends with punctuation and a pause."],
     effect:"Syntax controls pace and emphasis, and can mirror what is happening."}
  ],
  starters:[
    "The author uses [skill] to show that…",
    "This [word / sentence / line] suggests… because…",
    "Readers expect…, but instead…, which is ironic because…",
    "Because the story is told from ___’s point of view, readers…",
    "The connotation of “___” creates a ___ tone, which reveals…",
    "The short sentence “___” emphasises…, while the longer sentence…",
    "Throughout the [story/poem], ___ is compared to ___, which shows…"
  ]
}
]
