// ELF på provets nivå. Skrivna för Klyftig. Uppläggen följer högskoleprovet (långa texter, korta texter
// med en fråga och lucktexter), men inga texter eller frågor är hämtade därifrån.
// I lucktexter markeras luckorna med [[1]], [[2]] … och frågorna står i samma ordning.
// Påhittade personer, böcker och studier sägs vara det eller har inget namn.
import type { PassageSource, QRow } from './reading-source';

/** Första dagen då texterna får användas i dagens pass (bara de korta används där). */
const S = '2027-01-03';

/** En lucka: rätt ord, tre felaktiga, svårighet och förklaring. Frågan är alltid densamma. */
type Gap = [string, string, string, string, 1 | 2 | 3 | 4 | 5, string];
const gaps = (rows: Gap[]): QRow[] => rows.map(([a, b, c, d, level, why], i) => [`Which alternative best fits gap ${i + 1}?`, a, b, c, d, level, why]);

export const ELF_EXAM: PassageSource[] = [
  // ---------- Long texts, four questions ----------
  {
    id: 'elf-moon', lang: 'en', form: 'long', since: S,
    title: 'Bats on the Moon',
    text: `In the last week of August 1835, readers of the New York Sun learned that there was life on the moon. Over six days the paper described forests, oceans and beaches, herds of small bison, and a beaver that walked on two legs and carried its young in its arms. Finally came the creatures everyone had been waiting for: winged human beings, covered in short copper-coloured hair, who bathed, conversed and appeared to be rather happy.

The discoveries were credited to Sir John Herschel, the most famous astronomer of the day, who really was at the Cape of Good Hope with a large telescope. He had not, of course, seen any bison. The articles had been written in New York, almost certainly by a journalist at the Sun named Richard Adams Locke. Herschel, when the news finally reached him, is said to have been amused at first and then, as the letters kept arriving, considerably less so.

It is tempting to conclude that people in 1835 were simply more gullible than we are. That explanation flatters us and explains very little. Consider what an ordinary reader knew. Telescopes had been getting larger for decades and had repeatedly shown things that nobody had expected. Respected clergymen argued in print that God would hardly have gone to the trouble of making other worlds only to leave them empty. The articles themselves opened not with bat-men but with several columns of extremely dull technical detail about lenses. By the time the first animal appeared, the reader had already paid for it in boredom. Dullness, as every good liar knows, is the best evidence of honesty.

Nor was everyone fooled. Rival editors were suspicious, though some of them reprinted the series anyway, one claiming to have obtained it from the original Scottish journal, which was quite an achievement since the journal in question had ceased to publish. They had understood something that the Sun had understood first: whether the story was true mattered less than whether people would buy it. The Sun was one of the new penny papers. Its older competitors cost six cents and lived on subscriptions from merchants and political parties. The Sun lived on being sold in the street, one copy at a time, and a paper that is sold in the street needs a reason to be bought again tomorrow.

What is most striking is what happened afterwards, which is to say very little. The Sun never properly admitted that the series was an invention. It conceded, in a playful tone, that the matter could not be confirmed. Readers did not desert it. Many seem to have enjoyed the hoax twice, first as news and then as a joke, and the paper sold better than before. If there was a lesson, it was not the one that schoolteachers would have wished for.

Historians have sometimes presented the affair as an early warning, a small rehearsal for the false stories that now circle the globe in minutes. There is something in that. But the comparison also shows a difference. The readers of 1835 had one source, and when it deceived them they had few means of finding out. We have thousands of sources and can check almost anything in less time than it takes to read a column about lenses. We merely have to want to, and wanting to, it turns out, has never been a question of technology.`,
    questions: [
      ['What does the writer say about the technical descriptions of lenses?', 'They made the rest of the story easier to believe.', 'They were taken from Herschel\'s own publications.', 'They led many readers to give up on the series.', 'They were included to amuse those who knew better.', 3,
        'Tredje stycket: de tråkiga detaljerna kom först, och "Dullness … is the best evidence of honesty". Det torra fick läsaren att lita på fortsättningen.'],
      ['What is implied about the rival editor who said that he had got the story from a Scottish journal?', 'He was lying, since the journal no longer existed.', 'He had been misled by the people at the Sun.', 'He wanted to show that the Sun had copied its story.', 'He was the only editor who believed the story.', 4,
        'Fjärde stycket: det var "quite an achievement since the journal in question had ceased to publish". Ironin visar att han inte kan ha fått den därifrån.'],
      ['Why, according to the text, did the Sun depend on stories of this kind?', 'It had to attract new buyers every single day.', 'It had lost its subscribers to the older papers.', 'It was too cheap to be taken seriously by merchants.', 'It lacked journalists who could write about politics.', 2,
        'Fjärde stycket: tidningen levde på att säljas på gatan "one copy at a time" och behövde "a reason to be bought again tomorrow". Prenumeranter hade de äldre tidningarna.'],
      ['What is the main point of the final paragraph?', 'Being able to check facts does not mean that people will.', 'False stories do more harm today than they did in 1835.', 'Modern technology has made readers less critical.', 'Historians are wrong to compare 1835 with the present.', 4,
        'Vi kan kontrollera nästan allt, men "we merely have to want to", och viljan "has never been a question of technology". Jämförelsen med i dag avfärdas inte helt: "There is something in that."'],
    ],
  },
  {
    id: 'elf-blackbox', lang: 'en', form: 'long', since: S,
    title: 'The Snooping Device',
    text: `In 1953 a young Australian chemist named David Warren was asked to help find out why the world's first jet airliner, the Comet, kept falling out of the sky. His field was fuel, and fuel was what he was expected to talk about. Listening to his colleagues guess at what might have happened, Warren kept thinking about a machine he had seen at a trade fair: a pocket recorder that businessmen used for dictating letters. Suppose the pilots had been carrying one. Suppose it could be dug out of the wreckage.

It was a simple idea, and hardly anybody liked it. Warren's superiors reminded him that he was a chemist. The air force predicted that the tapes would contain "more expletives than explanations". The pilots' union called the invention a snooping device. Warren built a working model largely in his own time, and it was a visiting British official who first saw what it was worth. Today no large passenger aircraft may fly without one, and the recorders, which are bright orange, are known to everyone as black boxes.

The story is usually told as one about a stubborn inventor and short-sighted authorities. But the pilots were not being foolish. They had put their finger on the one thing that could have ruined the whole idea. A recording that helps investigators understand an accident can just as easily be used to punish the person whose voice is on it. And people who know that they are going to be punished behave accordingly. They switch things off. They say as little as possible. They learn to talk for the tape.

What finally made the black box useful was therefore not only a fireproof casing but a set of agreements about who may listen and why. In most countries the recordings may be used to find causes but are not handed over freely to employers or played on the evening news. Alongside them grew something less visible and probably more important: systems in which crews can report their own mistakes, and in many cases escape punishment for doing so. Such reports arrive by the thousand. Nearly all of them describe accidents that did not happen, and that is precisely their value.

Other professions have looked at this with envy. Surgeons, in particular, have been urged to learn from pilots, and some of what they have borrowed, such as the checklist read aloud before the first cut, has spread widely. The deeper lesson has been harder to import. When an aircraft crashes, everybody knows it, and the pilot is usually among the dead. When an operation goes wrong, the patient was often ill already, the cause is seldom obvious, and the only person who can say for certain that a mistake was made is the one who made it. To ask that person to speak up is to ask for a good deal of courage. To ask for it while a lawyer is waiting in the corridor is to ask for too much.

None of this means that nobody should ever be held responsible. A pilot who flies drunk has not made an error of the kind that the rest of us can learn from. But between the drunk and the saint there is a great deal of ordinary human activity, and there we have to choose. We can find out who did it, or we can find out how it happened. Aviation discovered, slowly and at a high price, that it is often impossible to have both.`,
    questions: [
      ['How does the writer view the pilots\' resistance to Warren\'s invention?', 'It pointed to a real problem that had to be solved.', 'It was an excuse for hiding their own mistakes.', 'It delayed the invention without doing any good.', 'It was based on a misunderstanding of the technology.', 4,
        'Tredje stycket: "the pilots were not being foolish. They had put their finger on the one thing that could have ruined the whole idea."'],
      ['What made the recordings valuable, apart from the technology itself?', 'Rules that limited what they could be used for.', 'The fact that crews did not know they were recorded.', 'The public\'s right to hear what had been said.', 'Employers who followed up every single recording.', 2,
        'Fjärde stycket: "not only a fireproof casing but a set of agreements about who may listen and why". Arbetsgivare och allmänhet får just inte höra dem fritt.'],
      ['Why is it harder for surgeons than for pilots to learn from mistakes, according to the text?', 'Mistakes in surgery often go unnoticed by others.', 'Mistakes in surgery seldom have serious effects.', 'Surgeons are less willing to use checklists than pilots.', 'Surgeons receive harsher punishments than pilots do.', 3,
        'Femte stycket: patienten var redan sjuk, orsaken är sällan uppenbar och "the only person who can say for certain that a mistake was made is the one who made it". Checklistan har tvärtom spridits.'],
      ['What does the writer mean by the last sentence?', 'Looking for someone to blame can prevent us from learning the cause.', 'It is usually impossible to find out what really happened in an accident.', 'Airlines have paid too little attention to the question of responsibility.', 'People who report their mistakes should be punished less than others.', 4,
        '"Both" syftar på "who did it" och "how it happened". Den som riskerar straff tiger, och då får man aldrig veta hur det gick till.'],
    ],
  },
  {
    id: 'elf-parking', lang: 'en', form: 'long', since: S,
    title: 'The Most Expensive Free Thing in Town',
    text: `Nobody likes paying for parking. It feels like being charged for doing nothing, since the car just stands there. In many American cities this feeling has been written into law. For much of the twentieth century, anyone who wished to open a shop, a church or a block of flats had to provide a certain number of parking spaces, decided by the city. A bowling alley needed so many per lane, a funeral parlour so many per hundred square feet. The spaces were then given away.

The economist Donald Shoup spent most of his career asking a question so simple that it had been overlooked: if parking is free, who is paying for it? A space takes up land, and land costs money. In a multi-storey garage a single space may cost as much to build as the car that will stand in it. Somebody has paid for that, and if it was not the driver it must have been everyone else. The cost is baked into the rent, the price of a hamburger and the cinema ticket. The customer who comes by bus pays for the parking space of the customer who comes by car, and as a rule the one on the bus is the poorer of the two.

Where did the official figures come from? Shoup looked into it, and what he found would be funny if so much concrete had not been poured because of it. Planners had counted parked cars at a handful of suburban shopping centres where parking was free and there were no buses, on the busiest days of the year. The peak was then made the minimum. It was a little like deciding how much food a restaurant must cook by watching what people eat when nobody has to pay, and then complaining that so much is thrown away.

The effects are easy to see from the air. In some city centres more land is devoted to parked cars than to buildings. Shops lie further apart, which makes walking less pleasant, which makes people drive, which creates a need for more parking. A rule that was introduced to solve a problem had begun to produce it.

On the street the opposite error is common. There the spaces are too few and too cheap, so that they are always full, and drivers circle the block in search of a vacancy. In some districts a noticeable share of the traffic has turned out to consist of people who have already arrived. Shoup's remedy was to let the price vary so that there is always a space or two free on each block. That may mean several dollars an hour at noon and nothing at all at night.

Such proposals tend to meet with fury, above all from shopkeepers, who fear for their customers. Experience suggests that they need not. A customer who can find a space stays as long as she needs to and then leaves, which is more than can be said of the shop's own staff, who used to park outside all day. It also helps when the money is spent on the street where it is collected, on trees, lighting and clean pavements. People who would never vote for a parking charge will sometimes vote for a nicer street.

Shoup never suggested that we should do without cars. His point was more modest and, for that reason, harder to dismiss. He merely wanted us to stop pretending that something is free because we have chosen not to look at the bill.`,
    questions: [
      ['What does the writer say about who pays for free parking?', 'The cost is shared by people who do not use it.', 'The cost is paid by the city through its taxes.', 'The cost is paid by drivers when they buy a car.', 'The cost is so small that nobody really notices it.', 2,
        'Andra stycket: kostnaden är "baked into the rent, the price of a hamburger and the cinema ticket". Även den som åker buss är alltså med och betalar.'],
      ['What is the point of the comparison with the restaurant?', 'The need was measured under conditions that made it look too big.', 'The planners did not understand how shops and restaurants work.', 'The number of spaces should be decided by those who pay for them.', 'The rules led to fewer restaurants in the centres of the cities.', 4,
        'Tredje stycket: man räknade där parkering var gratis, utan bussar och på årets mest trafikerade dagar. Det är som att mäta aptit när maten är gratis.'],
      ['Who are the "people who have already arrived"?', 'Drivers looking for somewhere to leave their car.', 'Residents who live in the district themselves.', 'Shop staff who occupy the best spaces all day.', 'Customers who have finished their shopping.', 3,
        'Femte stycket: "drivers circle the block in search of a vacancy". De är framme vid målet men kan inte ställa bilen någonstans.'],
      ['What, according to the text, can make people accept parking charges?', 'That they see the money being used nearby.', 'That shopkeepers speak in favour of them.', 'That the charges are the same all day long.', 'That their own employers help to pay them.', 2,
        'Sjätte stycket: det hjälper när pengarna "is spent on the street where it is collected", till exempel på träd och belysning.'],
    ],
  },
  {
    id: 'elf-untranslatable', lang: 'en', form: 'long', since: S,
    title: 'Words That Cannot Be Translated',
    text: `Every few months somebody publishes a new list of untranslatable words. The Germans, we are told, have a word for the sadness that comes from thinking about the state of the world. The Portuguese have one for a longing so particular that no foreigner can feel it. The Japanese have one for buying books and leaving them unread. Each word is followed, without any sign of embarrassment, by its translation.

It is easy to be irritated by these lists, and translators usually are. If a word can be explained in a sentence it can be translated. It merely takes up more space. What the lists really mean is that there is no single English word with the same meaning, but by that standard nearly everything is untranslatable. English has no single word for the day after tomorrow, and nobody has suggested that the English are unable to imagine it.

Behind the irritation lies a more serious objection. The lists encourage us to believe that a people's vocabulary is a key to its soul. Because Danes have a famous word for cosiness, they must be uniquely cosy. This is a compliment, and the Danes have made good use of it in selling candles. But the same reasoning has often been used less kindly. In the nineteenth century travellers reported that one people or another lacked a word for "thank you" or "time" and drew the conclusion that gratitude and punctuality were beyond them. In most cases the traveller had simply failed to ask the right question. Even when he was right about the word, he was wrong about the people.

And yet it would be a pity to leave it there, for the lists are wrong in an interesting way. Ask a translator what really keeps her awake and she will not mention melancholy Portuguese nouns. She will mention "you". A great many languages force a speaker to choose between an intimate form and a polite one, and in a novel the moment when two characters pass from one to the other may be the turning point of the whole story. English cannot show it. The translator can let one of them use a first name, or touch an arm, or she can add a remark about it. Something will get across, but never by the same means.

Or consider a language in which every verb must reveal how the speaker knows what he is saying: whether he saw it himself, was told about it or has worked it out. An English sentence such as "Your brother has sold the house" will then be incomplete. The translator has to decide whether the speaker was there, and the author, who wrote in English, never thought about it. Here the difficulty is not that something is lost. It is that something has to be added.

The linguist Roman Jakobson put it in a famous sentence more than sixty years ago: languages differ essentially in what they must convey and not in what they may convey. Any language can say anything, if it is given enough time. But each one has a few questions that it insists on having answered before it will let you go on. One wants to know how old you are, another wants to know your sex, a third wants to know how you found out.

That is less charming than a list of beautiful words, and it will not sell many candles. But it comes closer to what it is like to move between languages. The differences are not to be found in the treasures that each has locked away for itself. They are found at the border, in the form that you have to fill in.`,
    questions: [
      ['Why does the writer mention "the day after tomorrow"?', 'To show that lacking a word does not mean lacking an idea.', 'To show that English has fewer words than other languages.', 'To show that some words really cannot be translated.', 'To show that the lists often contain factual mistakes.', 2,
        'Andra stycket: engelskan saknar ett enda ord för i övermorgon, men "nobody has suggested that the English are unable to imagine it".'],
      ['What is the writer\'s "more serious objection" to the lists?', 'They build on a way of thinking that has been used to look down on people.', 'They are mainly produced in order to sell things to people who like to travel.', 'They praise small languages at the expense of those with more speakers.', 'They are made by people who have not learned the languages in question.', 4,
        'Tredje stycket: att ordförrådet skulle vara "a key to its soul" låter snällt om danskarna, men samma resonemang har använts "less kindly" om andra folk.'],
      ['What is the problem for the translator in the example with the sold house?', 'She has to supply information that the original does not give.', 'She has to leave out information that the author thought was important.', 'She has to choose between an intimate and a polite way of speaking.', 'She has to guess what the author meant by an unclear expression.', 4,
        'Femte stycket: "the difficulty is not that something is lost. It is that something has to be added." Det engelska originalet är inte oklart, det svarar bara inte på frågan.'],
      ['What does "the form that you have to fill in" refer to?', 'What a language obliges its speakers to express.', 'What translators must know before they start working.', 'What the official rules of a language permit.', 'What foreigners find hardest to pronounce correctly.', 4,
        'Bilden knyter an till Jakobsons mening och till stycket före: varje språk har "a few questions that it insists on having answered".'],
    ],
  },
  {
    id: 'elf-forger', lang: 'en', form: 'long', since: S,
    title: 'The Forger Who Had to Prove It',
    text: `In the spring of 1945 the Dutch painter Han van Meegeren was arrested for treason. A painting by Vermeer had been found in the collection of Hermann Göring, one of the most powerful men in Nazi Germany, and the trail led back to van Meegeren. Selling a national treasure to the enemy was a grave crime. After some weeks in a cell he produced a defence that nobody had expected. The picture was not a Vermeer. He had painted it himself.

The authorities did not believe him. The experts had examined the picture, and experts do not enjoy being told that they have been admiring the work of a minor artist with a grudge. So van Meegeren offered to do it again. Under guard, with witnesses present, he painted one last picture in the manner of Vermeer. It is among the few occasions in legal history when a man has gone to such trouble to show that he was guilty, and it worked. The charge was changed from treason to forgery, and he was sentenced to one year. He died before he could serve it. By then he had become something of a hero, the little man who had cheated Göring.

What puzzles people today is not that he confessed but that he ever succeeded. The paintings look dreadful. The faces are heavy and the eyelids swollen, and several of the figures bear a certain likeness to film stars of the 1930s. How could anyone have taken them for Vermeers?

Part of the answer is skill of a practical kind. Van Meegeren bought genuine seventeenth-century canvases, mixed his own pigments and worked out a way of hardening the paint so that it would pass the usual tests. But the more important part has to do with what he chose to paint. He did not copy any known Vermeer. That would have invited comparison. Instead he painted large religious scenes, which Vermeer was hardly known to have produced. It so happened that the leading authority of the day, Abraham Bredius, had long suspected that there must once have been such works. When one turned up, Bredius did not see a strange picture. He saw his own theory, in a frame. He called it the masterpiece of Vermeer's career.

After that the rest was easy. Once the first forgery had been accepted it became part of what was known about Vermeer, and the next one could be compared with it. Each was a little worse than the one before, and each was authenticated by its predecessors. The forger was no longer imitating Vermeer. He was imitating himself, and the experts kept noting how well it all fitted together.

As for the film stars, no one mentioned them at the time. This is perhaps the most instructive detail. A forgery is made by someone who shares the taste of his own age and is meant for people who share it too. They do not notice what is modern about it, because to them it does not look modern. It merely looks good. Only when fashions have changed does the forgery begin to look like what it is, a picture from 1937. It is sometimes said that no forgery can last for more than a generation, and the reason is not that the experts get better. It is that they get different blind spots.

Which raises an uncomfortable question. If the forgeries of the past are obvious to us, and were invisible to those who were meant to be deceived, what are we looking at today without seeing it? By the nature of the case, nobody can say. They are hanging there now, and we find them beautiful.`,
    questions: [
      ['Why did van Meegeren paint a picture under guard?', 'To prove that he had not sold a genuine Vermeer.', 'To show that he was a better painter than people thought.', 'To earn a milder sentence by helping the investigators.', 'To replace the painting that had been sold to Göring.', 1,
        'Andra stycket: myndigheterna trodde honom inte, så han visade att han kunde måla en "Vermeer". Då ändrades åtalet från landsförräderi till förfalskning.'],
      ['Why did Bredius accept the painting, according to the writer?', 'It confirmed something that he already believed.', 'It resembled the Vermeers that he knew so well.', 'It had passed every test that existed at the time.', 'It was of a higher quality than the later forgeries.', 4,
        'Fjärde stycket: Bredius hade länge misstänkt att sådana verk fanns. "He saw his own theory, in a frame." Den liknade just inte de kända tavlorna.'],
      ['What does the writer mean by "authenticated by its predecessors"?', 'The earlier forgeries made the later ones seem genuine.', 'The experts who approved the first one approved them all.', 'The buyers of the first ones recommended them to others.', 'The later forgeries were copied from genuine old works.', 4,
        'Femte stycket: den första förfalskningen blev en del av det man visste om Vermeer, och "the next one could be compared with it".'],
      ['Why are forgeries often discovered only after a generation?', 'A later age sees what people at the time took for granted.', 'A later age has access to more reliable technical methods.', 'A later age has less money at stake in the paintings.', 'A later age takes a greater interest in the lives of artists.', 4,
        'Sjätte stycket: "the reason is not that the experts get better. It is that they get different blind spots." Samtiden lägger inte märke till det moderna.'],
    ],
  },

  // ---------- Cloze texts, five gaps ----------
  {
    id: 'elf-concrete', lang: 'en', form: 'cloze', since: S,
    title: 'Concrete That Mends Itself',
    text: `Modern concrete is a remarkable material, but it does not age well. A bridge built today may need major repairs within fifty years. The harbours and domes of ancient Rome, [[1]], have stood for two thousand. For a long time this was put down to a special ingredient, a volcanic ash that the Romans shipped across their empire. The ash certainly helped. But it could not [[2]] the small white lumps that are found everywhere in Roman concrete, and which engineers used to dismiss as a sign of careless mixing.

A few years ago a group of researchers took a closer look at the lumps. They turned out to consist of lime, and their structure suggested that the Romans had mixed their concrete hot. Far from being a [[3]], the lumps may have been the point. When a crack forms, it tends to run through them. Rainwater that [[4]] into the crack dissolves the lime, which then hardens again and fills the gap. In laboratory tests, cracks in concrete made in this way closed within two weeks, [[5]] those in ordinary concrete stayed open.`,
    questions: gaps([
      ['by contrast', 'as a result', 'in addition', 'for instance', 2, 'Dagens bro håller i femtio år, romarnas byggnader i två tusen. Mellan dem behövs ett uttryck för motsats.'],
      ['account for', 'do without', 'get rid of', 'call for', 3, '"Account for" betyder förklara. Askan förklarade en del, men inte de vita klumparna.'],
      ['flaw', 'remedy', 'secret', 'novelty', 2, '"Far from being" betyder att det är tvärtom. Klumparna sågs som slarv, alltså ett fel, men var själva poängen.'],
      ['seeps', 'melts', 'leans', 'boils', 3, '"Seep" betyder sippra in. Vatten som kommer in i en smal spricka gör det långsamt.'],
      ['whereas', 'because', 'provided that', 'as though', 2, 'Två resultat ställs mot varandra: den ena sprickan slöts, den andra inte. "Whereas" betyder medan.'],
    ]),
  },
  {
    id: 'elf-weekend', lang: 'en', form: 'cloze', since: S,
    title: 'Who Invented the Weekend?',
    text: `The week is ancient, but the weekend is younger than the railway. In the early nineteenth century British craftsmen worked six days and rested on Sunday, at least in [[1]]. In practice, many of them spent Sunday in the tavern and were in no condition to work the day after. The habit was so widespread that it had a name: keeping Saint Monday.

Factory owners hated it. A single weaver could start late without anyone suffering, but a steam engine cost as much to run for half a workforce as for a whole one. Some employers imposed fines, with [[2]] success. Others proposed a bargain. If the workers would turn up on Monday, sober, they could go home at noon on Saturday. Religious groups were in favour, [[3]] that a free Saturday would leave Sunday for church. So were the owners of theatres and, later, football clubs, who knew an opportunity when they saw one.

The free Saturday afternoon [[4]] spread, and in the twentieth century it grew into a whole day. It is often described as a victory of labour over capital. That is not wrong, but it is only half the story. The weekend was also a way of making people [[5]], and it was Monday that paid for it.`,
    questions: gaps([
      ['theory', 'public', 'return', 'advance', 2, '"In practice" i nästa mening är ledtråden. Motsatsen heter "in theory".'],
      ['limited', 'instant', 'deserved', 'overwhelming', 3, 'Andra arbetsgivare fick hitta på något annat, alltså fungerade böterna inte så bra. "Limited success" betyder begränsad framgång.'],
      ['hoping', 'denying', 'regretting', 'forgetting', 2, 'De var för förslaget, och skälet var att de önskade sig något av det: att söndagen skulle bli över till kyrkan.'],
      ['gradually', 'allegedly', 'reluctantly', 'briefly', 2, 'Utvecklingen går från en eftermiddag till en hel dag under lång tid. Då är "gradually", så småningom, det enda som passar.'],
      ['reliable', 'religious', 'independent', 'wealthy', 4, 'Hela texten handlar om att få arbetarna att komma på måndagen. "Reliable" betyder pålitlig. Att de skulle bli religiösa var bara en av gruppernas förhoppning.'],
    ]),
  },
  {
    id: 'elf-whistle', lang: 'en', form: 'cloze', since: S,
    title: 'Conversations Across the Valley',
    text: `On La Gomera, one of the smaller Canary Islands, it can take an hour to walk to a neighbour whose house you can see from your own. The ravines are deep and the paths are winding. Shouting does not help much, since the voice quickly [[1]]. A whistle, however, may be heard several kilometres away, and the islanders have made good use of it. Silbo, as their whistled language is called, is not a code with a fixed number of signals. It is Spanish, with its vowels and consonants [[2]] to differences in pitch and length. Anything that can be said can be whistled.

With roads and telephones the need disappeared, and by the end of the twentieth century few young people could whistle a sentence. What saved Silbo was a decision to make it a [[3]] subject in the island's schools. Children now learn it alongside mathematics, and it has been recognised by UNESCO.

Some islanders have mixed feelings. A language that is taught at a desk and performed for tourists is, they say, no longer [[4]]. Others point out that the alternative was silence. And researchers have had their own reasons to be [[5]]: brain scans show that skilled whistlers process Silbo with the same areas that other people use for speech.`,
    questions: gaps([
      ['fades', 'rises', 'improves', 'deepens', 2, 'Rösten räcker inte långt, till skillnad från visslingen. "Fade" betyder dö bort.'],
      ['reduced', 'opposed', 'devoted', 'accustomed', 4, '"Reduced to" betyder förenklade till: alla vokaler och konsonanter blir skillnader i tonhöjd och längd. De tre andra orden kan också följas av "to", men de betyder motsatta, ägnade och vana.'],
      ['compulsory', 'forgotten', 'theoretical', 'foreign', 2, 'Beslutet räddade språket, och barnen läser det "alongside mathematics". Då är det obligatoriskt.'],
      ['the real thing', 'a secret', 'worth the cost', 'easy to learn', 3, 'Invändningen är att något har gått förlorat när språket flyttar in i skolan. "The real thing" betyder det äkta.'],
      ['grateful', 'sceptical', 'embarrassed', 'impatient', 3, 'Kolonet leder till en upptäckt som forskarna har kunnat göra tack vare att språket lever. Därför är de tacksamma.'],
    ]),
  },
  {
    id: 'elf-forecast', lang: 'en', form: 'cloze', since: S,
    title: 'The Trouble With Experts',
    text: `For almost twenty years the psychologist Philip Tetlock collected predictions. He asked nearly three hundred people who made their living from commenting on politics and economics to say how likely various events were, and then he waited. When the results were [[1]], they made painful reading. On average the experts did little better than chance, and hardly better than well-informed amateurs.

The headlines wrote themselves, but they missed the interesting part. The average [[2]] large differences. One group did consistently better than the rest, and what set them apart was neither education nor political views. It was the way they thought. They drew on many sources, changed their minds when the facts did, and spoke in terms of probability [[3]] certainty. The others had one big idea and applied it to everything.

There was also a less encouraging pattern. The more often an expert appeared in the media, the [[4]] his or her forecasts tended to be. This need not mean that fame makes people foolish. It is at least as likely that confidence is what gets a person [[5]] in the first place. "It depends" is often the right answer, but it makes for poor television.`,
    questions: gaps([
      ['in', 'over', 'out of date', 'on hold', 2, 'När "the results are in" har de kommit. Först då går de att läsa.'],
      ['concealed', 'explained', 'prevented', 'followed', 3, 'Genomsnittet var dåligt, men en grupp var klart bättre. Medelvärdet dolde alltså skillnaderna.'],
      ['rather than', 'as well as', 'because of', 'in search of', 2, 'De goda prognosmakarna sade hur troligt något var, inte att det var säkert. "Rather than" betyder snarare än.'],
      ['worse', 'longer', 'safer', 'milder', 2, '"A less encouraging pattern" varnar för något negativt: de mest kända hade sämst träffsäkerhet.'],
      ['invited', 'educated', 'corrected', 'replaced', 3, 'Förklaringen vänder på orsaken: tv bjuder in den som låter säker. Sista meningen säger varför "it depends" inte duger.'],
    ]),
  },
  {
    id: 'elf-chained', lang: 'en', form: 'cloze', since: S,
    title: 'Books on Chains',
    text: `In a handful of old European libraries the books are still attached to their shelves with iron chains. Visitors tend to find the sight [[1]]: knowledge in fetters, kept from the people by suspicious monks. The truth is almost the opposite.

Before printing, a large book could cost more than a craftsman earned in a year. An owner who was afraid of losing it had a simple solution, which was to lock it in a chest and let nobody near it. Most books were in fact kept in this way. To put a book on a chain was to take it out of the chest. It [[2]] that strangers could come in, sit down at the desk and read for as long as they liked. The chain was the price of [[3]], not the denial of it.

The system had its drawbacks. Two readers whose books stood side by side had to put up with each other's elbows, and a book on a short chain could not be carried to the window when the light [[4]]. But it worked, and it lasted for some four centuries. When the chains finally came off it was not because people had become more honest. Books had simply become so cheap that they were no longer worth [[5]].`,
    questions: gaps([
      ['depressing', 'amusing', 'comforting', 'confusing', 3, 'Efter kolonet kommer besökarnas tolkning: kunskap i bojor. Den bilden är dyster.'],
      ['meant', 'denied', 'feared', 'regretted', 1, 'Meningen förklarar vad kedjan innebar. "It meant that" betyder det innebar att.'],
      ['access', 'silence', 'printing', 'ignorance', 3, 'Kedjan gjorde det möjligt för främlingar att läsa. "Access" betyder tillgång, och "the denial of it" är motsatsen.'],
      ['failed', 'spread', 'returned', 'shone', 3, 'Man vill bära boken till fönstret när det blir mörkt. Ljuset "fails" när det tar slut.'],
      ['stealing', 'reading', 'printing', 'borrowing', 3, '"Not because people had become more honest" avslöjar att det handlar om stöld. Billiga böcker lönar det sig inte att stjäla.'],
    ]),
  },

  // ---------- Short texts, one question ----------
  {
    id: 'elf-tipping', lang: 'en', form: 'short', since: S,
    title: 'A Letter to the Editor',
    text: `Your correspondent complains that tipping is confusing to visitors and wishes to see it abolished. She is right about the confusion. She is less right about what would follow. When the restaurant where I work stopped accepting tips and raised its prices by eighteen per cent instead, the dining room filled with people who assured us that they admired the principle. Within a month they were admiring it from across the street, where the menu looked cheaper. Nobody had told them that the final bill was the same, or rather, everybody had told them, in large letters on the front page of the menu. We went back to tips in the spring. I do not defend the system. I only note that customers say that they want honest prices, and that we have tried them.`,
    questions: [
      ['What is the writer\'s main point?', 'Customers do not act on the principle that they claim to support.', 'Visitors should learn how tipping works before they travel.', 'Restaurants make more money when tipping is allowed.', 'The restaurant failed to explain why its prices had gone up.', 4,
        'Gästerna "admired the principle" men gick till restaurangen mittemot, där menyn såg billigare ut. Att de inte hade fått veta tas tillbaka direkt: det stod "in large letters".'],
    ],
  },
  {
    id: 'elf-rain', lang: 'en', form: 'short', since: S,
    title: 'The Smell of Rain',
    text: `The pleasant smell that rises from dry ground after a shower had no name until 1964, when two scientists in Australia decided to call it petrichor. The word is a good one, and it has done curious things to our sense of ourselves. People who had sniffed the air after rain all their lives without giving it a thought now announce, with some pride, that they love petrichor. They have discovered that they belong to a group. There is no harm in it. But it is worth noticing that nothing has been added to the smell, which was there before, or to the pleasure, which was there as well. All that is new is the possibility of mentioning it at dinner.`,
    questions: [
      ['What is the writer\'s point about the word "petrichor"?', 'It has given people something to say rather than something to feel.', 'It has made people notice a smell that they used to dislike.', 'It has helped scientists to understand where the smell comes from.', 'It has been forgotten by everyone except a small group of experts.', 4,
        'Varken doften eller glädjen är ny. "All that is new is the possibility of mentioning it at dinner", alltså att man kan prata om den.'],
    ],
  },
  {
    id: 'elf-guard', lang: 'en', form: 'short', since: S,
    title: 'From the Diary of a Museum Guard',
    text: `People suppose that I must know a great deal about art. What I know about is people looking at art, which is a different subject. I know that they spend longer on the label than on the picture. I know that couples on a first date stand too close to the paintings and couples married for thirty years stand too close to the exit. I know that the question I am asked most often, by a very wide margin, concerns the toilets. Once, a small boy sat down on the floor in front of a canvas that was entirely blue and stayed there for twenty minutes. His mother apologised to me. I have thought about that apology more often than about the painting.`,
    questions: [
      ['What does the last sentence suggest that the writer thinks?', 'That the boy had done nothing that called for an apology.', 'That the boy had been in the way of the other visitors.', 'That the blue painting did not deserve so much attention.', 'That somebody should have explained the painting to the boy.', 4,
        'De andra besökarna tittar knappt på tavlorna. Pojken är den ende som verkligen ser, och just då ber någon om ursäkt för honom. Det är det som vakten inte kan släppa.'],
    ],
  },
  {
    id: 'elf-rewilding', lang: 'en', form: 'short', since: S,
    title: 'Letting Go',
    text: `Those who wish to let abandoned farmland return to nature are often asked which nature they have in mind. The landscape of 1900, full of meadow flowers, was the work of cows. The forest of 1500 had already lost its bison and its wild oxen. If we go back far enough we arrive at a sheet of ice. There is no original to restore, only a series of moments, each of which looked natural to those who grew up in it. This does not make the enterprise pointless. It does mean that its supporters might do better to talk less about what is to be brought back and more about what is to be allowed to begin.`,
    questions: [
      ['What advice does the writer give to supporters of the idea?', 'To stop describing the goal as a return to the past.', 'To choose one period in history and keep to it.', 'To admit that the whole undertaking is useless.', 'To let farmers decide how the land should be used.', 3,
        'Det finns inget original, bara ögonblick. Därför bör de tala mindre om "what is to be brought back" och mer om det som får börja. Meningslöst är det däremot inte.'],
    ],
  },
  {
    id: 'elf-accent', lang: 'en', form: 'short', since: S,
    title: 'Hearing an Accent',
    text: `In an experiment that has been repeated in several forms, listeners hear a recorded statement such as "A giraffe can go without water longer than a camel can" and are asked how likely it is to be true. The statements are the same for everyone, but some are read by native speakers and some by people with a foreign accent. On the whole, listeners trust the accented voices slightly less. Prejudice seems an obvious explanation, yet the effect has been found even when the listeners are told that the speaker is only reading out what somebody else has written. The researchers therefore suspect a duller cause. Speech that takes a little more effort to understand feels a little less familiar, and we tend to mistake what is familiar for what is true.`,
    questions: [
      ['Why do the researchers doubt that prejudice is the main explanation?', 'The effect appeared although the speaker was not the source of the claim.', 'The effect appeared among listeners who had foreign accents themselves.', 'The effect appeared only when the statements were hard to understand.', 'The effect disappeared when the listeners heard several different voices.', 4,
        'Lyssnarna fick veta att rösten bara läste upp vad någon annan hade skrivit. Då finns det ingen anledning att misstro talaren, men effekten fanns kvar.'],
    ],
  },
  {
    id: 'elf-bicycle', lang: 'en', form: 'short', since: S,
    title: 'The Late Arrival of the Bicycle',
    text: `Few inventions look as simple as the bicycle, and few took so long to arrive. Steam engines, telegraphs and photography were all in use before anyone had put pedals on a two-wheeler that an ordinary person could ride. The idea that it was waiting for some vital discovery does not hold, for a skilled craftsman of the eighteenth century could have made most of the parts. What he lacked was a reason. Roads were terrible, and anyone who could afford such a machine could also afford a horse. What was missing, in other words, was not on the workbench but outside the window.`,
    questions: [
      ['What does the writer mean by the last sentence?', 'The conditions in society did not yet call for a bicycle.', 'The materials that were needed had to be found in nature.', 'The inventors worked too much indoors to understand traffic.', 'The early models were too fragile to be used on real roads.', 3,
        'Hantverkaren hade kunnat göra delarna, men "what he lacked was a reason". Utanför fönstret finns de dåliga vägarna och hästarna.'],
    ],
  },
  {
    id: 'elf-minutes', lang: 'en', form: 'short', since: S,
    title: 'In the Minutes',
    text: `Anyone who has sat on a committee knows that what was decided is less important than what was written down. The secretary, who is usually chosen because nobody else wanted the job, is for that reason the most powerful person in the room. A heated quarrel becomes "a discussion". A threat to resign becomes "some concern was expressed". Whatever the treasurer actually shouted will be lost to history. This is sometimes described as dishonest. I prefer to think of it as a public service. If every committee had to read, a month later, exactly what it had said, there would soon be no committees left, and then who would decide where to put the bicycle rack?`,
    questions: [
      ['What is the writer\'s attitude towards minutes that leave things out?', 'They make it possible for people to go on working together.', 'They ought to be checked by someone other than the secretary.', 'They are harmful, since decisions become difficult to follow.', 'They show that most committees deal with unimportant things.', 3,
        'Författaren kallar det "a public service". Skälet är att ingen kommitté skulle överleva att läsa exakt vad som sades.'],
    ],
  },
  {
    id: 'elf-decline', lang: 'en', form: 'short', since: S,
    title: 'Fewer Letters, Better Letters?',
    text: `Historians worry that the age of email will leave them with nothing to read. The fear is understandable, yet it rests on a flattering picture of the past. We have the letters of earlier centuries because somebody thought that they were worth keeping, and those who did the keeping were mostly the families of people who had desks. The daily notes of a Victorian kitchen maid, if she wrote any, went into the stove. What will survive of our own time is impossible to say, but it is at least conceivable that it will include the maid. Whether anyone will have the patience to find her among the billions of messages about being five minutes late is another matter.`,
    questions: [
      ['What does the writer suggest about the letters that have survived from the past?', 'They give a one-sided picture of who lived then.', 'They are better written than most messages today.', 'They were often destroyed by the writers\' families.', 'They are too many for historians to read them all.', 3,
        'De sparades av "the families of people who had desks". Tjänsteflickans anteckningar brändes. Det vi har kvar är alltså de välbärgades brev.'],
    ],
  },
  {
    id: 'elf-abstract', lang: 'en', form: 'short', since: S,
    title: 'Abstract (an invented study)',
    text: `Previous research has reported that people who own dogs are more physically active than those who do not. It has been less clear whether dogs make people active or whether active people get dogs. We followed 642 households that had applied to adopt a dog from a shelter. Owing to a shortage of animals, only about half of the applicants, selected by lot, were offered one during the first year. At the start the two groups walked equally far. After twelve months those who had received a dog walked on average 2.1 kilometres more per day, while the distance walked by the others was unchanged. The difference was largest among those who had previously walked least. We discuss whether the results can be applied to people who have never considered getting a dog.`,
    questions: [
      ['Why is it important that the applicants were selected by lot?', 'It makes it possible to say that the dogs caused the change.', 'It made sure that those who most needed a dog received one.', 'It shows that the results are valid for people in general.', 'It kept the applicants from knowing what was being studied.', 5,
        'Lotten gör grupperna lika från början. Då kan skillnaden inte bero på att aktiva människor skaffar hund. Om resultaten gäller alla lämnar författarna öppet i sista meningen.'],
    ],
  },
  {
    id: 'elf-review', lang: 'en', form: 'short', since: S,
    title: 'From a Review (of an invented book)',
    text: `Mr Aldous has read everything, and he would like us to know it. Hardly a page of his history of salt goes by without a Roman general, a Chinese emperor and a footnote in Old Norse. Much of it is fascinating, and I shall be repeating the story of the smuggler's coffin for years to come. But a heap of bricks is not a house. By the third chapter I had begun to wonder what it was all supposed to show, and by the ninth I had stopped. In the preface the author explains that he has chosen to let the facts speak for themselves. They do so, all at once.`,
    questions: [
      ['What is the reviewer\'s main criticism?', 'The book lacks an idea that holds the material together.', 'The book contains too many facts that are incorrect.', 'The book is written for readers who know a lot already.', 'The book is too long, since each story is told twice.', 3,
        '"A heap of bricks is not a house": materialet finns, men ingen har byggt något av det. Sista meningen säger samma sak som ett skämt.'],
    ],
  },
];
