// LÄS och ELF – texter och frågor skrivna för Provpass.
// Varje fråga: [fråga, rätt svar, distraktor 1–3, svårighet, förklaring]. Rätt svar står först.
// Regler: svaret ska gå att belägga i texten, och varje distraktor ska motsägas av
// texten eller sakna stöd i den. Förklaringen pekar på var i texten svaret finns.

export type QRow = [string, string, string, string, string, 1 | 2 | 3 | 4 | 5, string];

export interface PassageSource {
  id: string;
  lang: 'sv' | 'en';
  title: string;
  text: string;
  questions: QRow[];
}

export const PASSAGES: PassageSource[] = [
  {
    id: 'las-somn',
    lang: 'sv',
    title: 'Sömnens betydelse för minnet',
    text: `Länge betraktades sömnen som ett passivt tillstånd, en paus då hjärnan i stort sett var avstängd. I dag vet forskarna att det förhåller sig nästan tvärtom. Under vissa sömnfaser är hjärnan intensivt aktiv, och en del av den aktiviteten tycks handla om att bearbeta det vi har varit med om under dagen.

I ett klassiskt försök fick deltagarna lära sig en lista med ordpar på kvällen. Hälften fick sedan sova en hel natt, medan den andra hälften hölls vakna. Dagen därpå mindes de utvilade deltagarna betydligt fler ordpar. Liknande resultat har sedan upprepats i många studier, även med motoriska färdigheter som att spela en enkel melodi på piano.

Det betyder dock inte att allt sparas. Forskarna tror att hjärnan under sömnen sorterar intrycken: det som verkar viktigt förstärks, medan mycket annat tonas ned. Att glömma är alltså inte bara ett misslyckande utan också en nödvändig del av hur minnet fungerar.

För den som pluggar inför ett prov är slutsatsen enkel. Att offra sömnen för några extra timmars läsning kan vara ett dåligt byte.`,
    questions: [
      ['Vad är textens huvudsakliga budskap?', 'Sömnen spelar en aktiv roll när minnen befästs.', 'Sömnen är ett passivt tillstånd då hjärnan vilar.', 'Det är bättre att plugga på natten än på dagen.', 'Hjärnan sparar alla intryck från dagen under sömnen.', 1,
        'Texten beskriver hur synen på sömnen har ändrats och hur sömnen hjälper hjärnan att bearbeta och befästa minnen.'],
      ['Vad visade försöket med ordparen?', 'De som sov mindes fler ordpar än de som hölls vakna.', 'De som hölls vakna mindes fler ordpar än de som sov.', 'Det spelade ingen roll om deltagarna sov eller inte.', 'Deltagarna mindes melodier bättre än ordpar.', 1,
        'Andra stycket: de utvilade deltagarna mindes betydligt fler ordpar dagen därpå.'],
      ['Hur beskriver texten glömskan?', 'Som en nödvändig del av minnets funktion.', 'Som ett tecken på för lite sömn.', 'Som något forskarna ännu inte kan förklara.', 'Som ett misslyckande som bör undvikas.', 2,
        'Tredje stycket: att glömma är "inte bara ett misslyckande utan också en nödvändig del av hur minnet fungerar".'],
    ],
  },
  {
    id: 'las-stadsodling',
    lang: 'sv',
    title: 'Odling mitt i staden',
    text: `På tak, innergårdar och tidigare parkeringsplatser har odlingslådor blivit en allt vanligare syn i svenska städer. Rörelsen beskrivs ibland som ett svar på klimatkrisen, men det är tveksamt om stadsodlingen i sig gör någon större skillnad för miljön. Den mängd grönsaker som kan odlas på en innergård är liten jämfört med vad ett vanligt jordbruk producerar.

Ändå menar många forskare att stadsodlingen fyller en viktig funktion. Den skapar mötesplatser där grannar som annars aldrig skulle ha pratat med varandra får ett gemensamt projekt. I flera undersökningar uppger deltagarna att de har lärt känna fler personer i sitt kvarter sedan de började odla.

Odlingen kan också fungera som en skola. Barn som har sått, vattnat och skördat egna morötter tycks både veta mer om var maten kommer ifrån och vara mer villiga att äta grönsaker.

Kritiker påpekar att odlingslotterna ofta hamnar i redan välbärgade områden och att det främst är medelklassen som deltar. Om stadsodlingen ska bli mer än en hobby för de redan privilegierade, krävs att kommunerna aktivt satsar även på andra stadsdelar.`,
    questions: [
      ['Vad anser författaren om stadsodlingens betydelse för miljön?', 'Den är troligen liten.', 'Den är avgörande för klimatet.', 'Den är större än jordbrukets.', 'Den har inte undersökts alls.', 2,
        'Första stycket: det är "tveksamt om stadsodlingen i sig gör någon större skillnad för miljön".'],
      ['Vilken fördel med stadsodling lyfts fram i texten?', 'Den får grannar att lära känna varandra.', 'Den gör grönsakerna billigare.', 'Den minskar behovet av jordbruk.', 'Den gör innergårdarna tystare.', 1,
        'Andra stycket: odlingen skapar mötesplatser, och deltagarna har lärt känna fler i kvarteret.'],
      ['Vad menar kritikerna enligt texten?', 'Att odlingen främst når redan välbärgade grupper.', 'Att barn inte lär sig något av att odla.', 'Att kommunerna satsar för mycket på odling.', 'Att odlingslådorna tar för mycket plats.', 2,
        'Sista stycket: odlingslotterna hamnar ofta i välbärgade områden och det är främst medelklassen som deltar.'],
    ],
  },
  {
    id: 'las-kraka',
    lang: 'sv',
    title: 'Kråkfåglarnas förstånd',
    text: `Kråkor, korpar och skator har länge haft dåligt rykte. I folktron förknippades de med olycka, och i jordbruket sågs de som skadedjur. Under de senaste decennierna har forskningen dock gett en helt annan bild: kråkfåglar hör till de mest intelligenta djur vi känner till.

I laboratorieförsök har korpar visat att de kan planera för framtiden. De har valt att spara ett verktyg som de visste att de skulle behöva först dagen därpå, i stället för att ta emot en mindre belöning direkt. Sådant beteende ansågs tidigare vara förbehållet människor och människoapor.

Kråkor har också visat sig kunna känna igen enskilda människors ansikten. I en amerikansk studie bar forskare en viss mask när de fångade och märkte fåglar. Flera år senare skränade kråkorna fortfarande när någon gick förbi med samma mask, trots att många av dem aldrig själva hade fångats. Forskarna tolkar det som att kunskapen hade spridits mellan fåglarna.

Att kråkfåglarnas hjärnor är så små gör resultaten extra intressanta. Det tyder på att storleken inte är det enda som avgör hur avancerat ett djur kan tänka.`,
    questions: [
      ['Varför var resultatet från maskstudien särskilt anmärkningsvärt?', 'Även kråkor som aldrig fångats reagerade på masken.', 'Kråkorna glömde masken efter några veckor.', 'Kråkorna kunde skilja mellan olika fågelarter.', 'Forskarna kunde inte längre fånga några kråkor.', 3,
        'Tredje stycket: kråkorna skränade fortfarande flera år senare, "trots att många av dem aldrig själva hade fångats".'],
      ['Vad visade försöken med korparna och verktyget?', 'Att korpar kan planera för framtiden.', 'Att korpar föredrar mat framför verktyg.', 'Att korpar lär sig av människoapor.', 'Att korpar inte kan vänta på en belöning.', 2,
        'Andra stycket: korparna sparade ett verktyg som de behövde först dagen därpå.'],
      ['Vilken slutsats drar författaren av att kråkfåglarnas hjärnor är små?', 'Hjärnans storlek avgör inte ensam hur avancerat ett djur kan tänka.', 'Kråkfåglarna är egentligen inte särskilt intelligenta.', 'Större hjärnor gör djur mindre intelligenta.', 'Forskningen om kråkfåglar bör tas med en nypa salt.', 3,
        'Sista stycket: storleken är inte "det enda som avgör hur avancerat ett djur kan tänka".'],
    ],
  },
  {
    id: 'las-fyrar',
    lang: 'sv',
    title: 'När fyrvaktarna försvann',
    text: `Under nästan tre hundra år var fyrvaktaren en självklar del av den svenska kusten. Fyrarna måste tändas varje kväll, linserna putsas och lamporna fyllas på. På de mest avlägsna skären bodde fyrvaktaren med familj, ofta i veckor utan kontakt med fastlandet.

Under 1900-talet förändrades arbetet i grunden. Först ersattes fotogenlamporna av gasljus som kunde tändas automatiskt, och senare av elektricitet. Varje ny teknik minskade behovet av personal. Den sista bemannade fyren i Sverige avbemannades på 1990-talet.

Många fyrplatser stod sedan tomma och förföll. På senare år har dock flera av dem fått nytt liv som vandrarhem, museer eller konferensgårdar, ofta drivna av ideella föreningar. För besökarna är det just avskildheten som lockar – samma avskildhet som en gång gjorde fyrvaktarens liv så hårt.

Ironiskt nog behövs fyrarna i dag knappast för sjöfarten. Satellitnavigering gör att fartyg kan bestämma sin position med stor precision ändå. Fyrarna lever vidare mer som kulturarv än som hjälpmedel.`,
    questions: [
      ['Vad var den främsta orsaken till att fyrvaktaryrket försvann?', 'Ny teknik gjorde att fyrarna inte behövde skötas av människor.', 'Fyrvaktarna ville inte längre bo på avlägsna skär.', 'Ideella föreningar tog över fyrarna.', 'Satellitnavigering gjorde fyrarna olagliga.', 2,
        'Andra stycket: gasljus och elektricitet gjorde att varje ny teknik minskade behovet av personal.'],
      ['Vad menar författaren med att det är "ironiskt" att fyrarna knappast behövs i dag?', 'Att fyrarna har överlevt fast deras ursprungliga uppgift nästan har försvunnit.', 'Att fyrarna är viktigare nu än någonsin.', 'Att satellitnavigering är mindre exakt än fyrar.', 'Att fyrarna aldrig behövdes för sjöfarten.', 4,
        'Sista stycket: fyrarna lever vidare som kulturarv, fast de knappast behövs för sjöfarten.'],
      ['Vad lockar enligt texten besökare till de gamla fyrplatserna?', 'Avskildheten.', 'Möjligheten att arbeta som fyrvaktare.', 'De moderna konferenslokalerna.', 'Närheten till fastlandet.', 1,
        'Tredje stycket: "det är just avskildheten som lockar".'],
    ],
  },
  {
    id: 'las-lanord',
    lang: 'sv',
    title: 'Lånord – ett hot mot svenskan?',
    text: `Med jämna mellanrum blossar debatten om engelska lånord upp. Ord som "mejl", "chatta" och "podd" ses av vissa som tecken på att svenskan håller på att urholkas. Språkforskare brukar dock ta lätt på oron.

Svenskan har nämligen alltid lånat ord. Under medeltiden kom tusentals ord från lågtyskan, bland annat "fönster", "betala" och "språk". På 1700-talet var det franskan som gällde, och vi fick ord som "trottoar" och "fåtölj". Lånorden anpassades efter hand till svensk stavning och böjning, och i dag uppfattar få dem som främmande.

Det som skiljer dagens situation från tidigare är snarare att engelskan i vissa sammanhang ersätter svenskan helt. Inom delar av forskningen och näringslivet skrivs och talas i stort sett bara engelska. Om ett språk slutar användas inom hela samhällsområden, utvecklas inte heller dess ordförråd där. Det är denna så kallade domänförlust, snarare än enskilda lånord, som oroar språkvårdarna mest.`,
    questions: [
      ['Vad oroar enligt texten språkvårdarna mest?', 'Att svenskan slutar användas inom vissa samhällsområden.', 'Att svenskan lånar för många engelska ord.', 'Att lånord inte anpassas till svensk stavning.', 'Att franska ord försvinner ur svenskan.', 2,
        'Sista stycket: det är domänförlusten, "snarare än enskilda lånord", som oroar mest.'],
      ['Varför tar språkforskarna enligt texten lätt på oron för lånord?', 'Svenskan har alltid lånat ord och anpassat dem.', 'Engelska ord är lättare att lära sig.', 'Lånorden används bara av unga.', 'Lånord försvinner alltid efter några år.', 2,
        'Andra stycket ger exempel på hur svenskan har lånat ord från lågtyska och franska och anpassat dem.'],
      ['Vilket av följande stämmer enligt texten?', 'Ordet "betala" kom till svenskan från lågtyskan.', 'Ordet "fåtölj" kom från engelskan.', 'Ordet "podd" kom under medeltiden.', 'Ordet "fönster" kom från franskan.', 1,
        'Andra stycket nämner "fönster", "betala" och "språk" som lån från lågtyskan.'],
    ],
  },
  {
    id: 'las-avgift',
    lang: 'sv',
    title: 'Avgiftsfri kollektivtrafik',
    text: `Några kommuner har infört avgiftsfri kollektivtrafik för att få fler att lämna bilen hemma. Tanken är lockande: om bussen är gratis borde fler välja den. Erfarenheterna är dock blandade.

I de flesta fall ökar resandet kraftigt när avgiften tas bort. Men en stor del av de nya resenärerna visar sig vara personer som tidigare gick eller cyklade, inte bilister. Effekten på biltrafiken blir därför ofta mindre än väntat, och i vissa fall försumbar.

Förespråkarna menar att detta inte är hela bilden. De påpekar att avgiftsfrihet också är en rättvisefråga, eftersom den gynnar hushåll med små marginaler. Dessutom försvinner kostnaderna för biljettsystem och kontroller.

Kritikerna invänder att pengarna gör mer nytta om de används till tätare turer och bättre linjer. Undersökningar visar nämligen att många bilister anger restid och bekvämlighet, inte priset, som det främsta skälet till att de väljer bilen.`,
    questions: [
      ['Varför minskar biltrafiken ofta mindre än väntat när kollektivtrafiken blir gratis?', 'Många nya resenärer brukade gå eller cykla.', 'Bilisterna vet inte att bussen är gratis.', 'Resandet med buss minskar.', 'Biljettkontrollerna försvinner.', 2,
        'Andra stycket: en stor del av de nya resenärerna gick eller cyklade tidigare.'],
      ['Vilket argument använder förespråkarna?', 'Avgiftsfrihet gynnar hushåll med små marginaler.', 'Avgiftsfrihet minskar alltid biltrafiken kraftigt.', 'Bilister väljer främst bil på grund av priset.', 'Tätare turer är för dyra för kommunerna.', 2,
        'Tredje stycket: förespråkarna ser avgiftsfrihet som en rättvisefråga som gynnar hushåll med små marginaler.'],
      ['Vad stöder kritikernas förslag om tätare turer?', 'Bilister anger främst restid och bekvämlighet som skäl att ta bilen.', 'Biljettsystemen är billiga att driva.', 'Resandet minskar när avgiften tas bort.', 'Cyklister vill hellre åka buss.', 3,
        'Sista stycket: många bilister anger restid och bekvämlighet, inte priset, som skäl.'],
    ],
  },

  // ---------------- ELF ----------------
  {
    id: 'elf-pencil',
    lang: 'en',
    title: 'The humble pencil',
    text: `Few objects are as ordinary as the pencil, yet its history is surprisingly eventful. In the sixteenth century, a large deposit of unusually pure graphite was discovered in Cumbria, in the north of England. Local shepherds first used it to mark their sheep, but it soon became clear that the material was ideal for writing and drawing.

For more than two centuries England enjoyed a near monopoly. The mine was so valuable that it was guarded, and stealing graphite became a serious crime. Other countries, unable to obtain the pure mineral, had to find alternatives.

The breakthrough came in France in the 1790s. Cut off from English supplies during war, the engineer Nicolas-Jacques Conté found that powdered graphite mixed with clay and baked in a kiln produced a reliable writing core. Better still, varying the proportion of clay allowed manufacturers to make leads of different hardness. The method spread rapidly, and it is essentially the one still used today.`,
    questions: [
      ['Why did the Cumbrian mine have to be guarded?', 'Its graphite was extremely valuable.', 'Shepherds used it to mark their sheep.', 'It was located close to France.', 'It produced graphite mixed with clay.', 1,
        'Second paragraph: the mine was "so valuable that it was guarded".'],
      ['What was the main advantage of Conté\'s method?', 'It made pencils of different hardness possible without pure graphite.', 'It allowed France to buy more English graphite.', 'It made pencils that never needed sharpening.', 'It replaced graphite with pure clay.', 3,
        'Third paragraph: graphite mixed with clay worked without pure graphite, and the amount of clay controlled the hardness.'],
      ['What does the text suggest about the method used to make pencils today?', 'It is largely the same as Conté\'s.', 'It relies on pure Cumbrian graphite.', 'It was invented by shepherds.', 'It no longer uses graphite.', 2,
        'Last sentence: Conté\'s method "is essentially the one still used today".'],
    ],
  },
  {
    id: 'elf-heat',
    lang: 'en',
    title: 'Why cities are warmer',
    text: `On a summer evening, the centre of a large city can be several degrees warmer than the surrounding countryside. This phenomenon, known as the urban heat island effect, has several causes. Asphalt and concrete absorb heat during the day and release it slowly after sunset. Tall buildings trap warm air and block cooling winds. Cars, air conditioners and factories add heat of their own.

The effect is more than a matter of comfort. During heatwaves, high night-time temperatures prevent the body from recovering, and studies have linked them to increased mortality, particularly among the elderly.

Cities are experimenting with a range of solutions. Planting trees provides shade and cools the air as water evaporates from the leaves. Light-coloured roofs reflect sunlight instead of absorbing it. Some planners argue, however, that such measures are only partial remedies, and that reducing car traffic and rethinking how densely cities are built will ultimately be necessary.`,
    questions: [
      ['According to the text, why are hot nights particularly dangerous?', 'They prevent the body from recovering.', 'They make people use more air conditioning.', 'They make asphalt melt.', 'They are more common in the countryside.', 2,
        'Second paragraph: high night-time temperatures "prevent the body from recovering".'],
      ['How do trees help to cool cities, according to the text?', 'By providing shade and through evaporation from their leaves.', 'By blocking the wind.', 'By reflecting sunlight like light roofs.', 'By absorbing heat and releasing it at night.', 2,
        'Third paragraph: trees provide shade and cool the air as water evaporates from the leaves.'],
      ['What do "some planners" believe?', 'Trees and light roofs alone will not be enough.', 'The heat island effect is harmless.', 'Cities should be built more densely.', 'Light-coloured roofs are the best solution.', 3,
        'Last sentence: such measures are "only partial remedies", and bigger changes will be necessary.'],
    ],
  },
  {
    id: 'elf-bilingual',
    lang: 'en',
    title: 'Two languages, one brain',
    text: `For much of the twentieth century, parents were often advised to raise their children in just one language. Learning two at once, it was feared, would confuse young minds and delay their development. Early studies seemed to support this view, as bilingual children sometimes scored lower on vocabulary tests.

Later researchers pointed out a flaw in these studies. They usually measured vocabulary in only one of the child's languages. When both languages were counted, bilingual children typically knew as many words as their monolingual peers, or more.

More recent work has gone further, suggesting that managing two languages may train the brain's ability to switch attention and ignore distractions. These claims, however, are hotly debated. Several large studies have failed to find any such advantage, and some researchers suspect that positive results have been more likely to be published than negative ones.`,
    questions: [
      ['What was the main weakness of the early studies?', 'They only measured vocabulary in one language.', 'They studied too many children.', 'They only included monolingual children.', 'They focused on attention rather than vocabulary.', 2,
        'Second paragraph: the studies "usually measured vocabulary in only one of the child\'s languages".'],
      ['How does the author present the idea that bilingualism improves attention?', 'As uncertain and disputed.', 'As a proven fact.', 'As an outdated belief.', 'As something the author strongly rejects.', 3,
        'Third paragraph: the claims are "hotly debated" and several large studies have not found the advantage.'],
      ['What do some researchers suspect about published results?', 'Positive findings may have been published more readily than negative ones.', 'Negative findings have been exaggerated.', 'Most studies have been too small to publish.', 'Researchers have been unwilling to study bilingual children.', 4,
        'Last sentence: positive results "have been more likely to be published than negative ones".'],
    ],
  },
  {
    id: 'elf-bees',
    lang: 'en',
    title: 'The value of pollinators',
    text: `Bees are often celebrated for their honey, but their most important contribution is invisible. As they move from flower to flower, they carry pollen that allows many plants to produce fruit and seeds. A large share of the crops we eat, from apples to almonds, depend at least partly on such pollination.

In recent decades, beekeepers in many countries have reported unusually high losses. The causes appear to be several: pesticides, parasites, disease and a shortage of flowering plants in intensively farmed landscapes. No single factor explains the decline, which makes it harder to address.

Attention has mostly focused on the honeybee, which is kept by humans and relatively easy to count. Yet wild bees and other insects carry out a large part of pollination, and they are far less studied. Some ecologists warn that protecting honeybees alone could even harm wild species, since large numbers of hives compete with them for the same flowers.`,
    questions: [
      ['Why is the decline of bees hard to deal with, according to the text?', 'It has several causes rather than a single one.', 'Beekeepers do not report their losses.', 'Honeybees are difficult to count.', 'Pesticides have no effect on bees.', 2,
        'Second paragraph: "No single factor explains the decline, which makes it harder to address."'],
      ['What concern do some ecologists raise?', 'Many honeybee hives may compete with wild bees for food.', 'Wild bees spread disease to honeybees.', 'Honeybees produce too little honey.', 'Wild bees do not pollinate crops.', 3,
        'Last sentence: large numbers of hives "compete with them for the same flowers".'],
      ['What does the author mean by calling the bees\' most important contribution "invisible"?', 'Pollination is less noticed than honey production.', 'Bees mostly work at night.', 'Pollen cannot be seen without a microscope.', 'Wild bees are hard to find.', 3,
        'First paragraph: bees are celebrated for honey, but pollination is the more important, less noticed, contribution.'],
    ],
  },
  {
    id: 'elf-fourday',
    lang: 'en',
    title: 'The four-day week',
    text: `Several companies have recently experimented with a four-day working week without reducing pay. The results reported so far are striking: many firms say that productivity stayed the same or even rose, while employees reported less stress and fewer sick days.

Sceptics urge caution. The companies taking part volunteered for the trials, and they may have been those most likely to benefit, such as office-based businesses where much time is spent in meetings. It is far from obvious that a hospital or a bus company could cut a day without hiring more staff.

There is also the question of how long the effects last. Employees who know they are part of an experiment may work especially hard to make it succeed. Whether productivity remains high once the four-day week has become routine is something only longer studies can answer.`,
    questions: [
      ['Why might the trial results be misleading, according to the sceptics?', 'The companies chose themselves and may have been unusually suited to the change.', 'Employees were paid less during the trials.', 'The trials only included hospitals.', 'Productivity fell in most companies.', 3,
        'Second paragraph: the companies "volunteered" and may have been those "most likely to benefit".'],
      ['Why is the example of a hospital mentioned?', 'To show that some workplaces cannot easily reduce working days.', 'To show that hospitals took part in the trials.', 'To show that hospital staff have fewer sick days.', 'To show that meetings take up much time in hospitals.', 2,
        'Second paragraph: a hospital could not "cut a day without hiring more staff".'],
      ['What question does the final paragraph raise?', 'Whether the positive effects will last over time.', 'Whether employees want a four-day week.', 'Whether pay should be reduced.', 'Whether experiments should be stopped.', 2,
        'Last paragraph: whether productivity remains high once the four-day week is routine.'],
    ],
  },
  {
    id: 'elf-ferment',
    lang: 'en',
    title: 'An ancient technology',
    text: `Long before refrigerators, people found ways to make food last. One of the most widespread was fermentation, in which bacteria or yeasts transform sugars into acids, gases or alcohol. The acid in sauerkraut, for example, prevents harmful microbes from growing, allowing cabbage to keep for months.

Fermentation does more than preserve. It changes flavours and textures, which is why bread, cheese, yoghurt and soy sauce taste the way they do. In some cases it also makes food easier to digest or increases its content of certain vitamins.

Fermented foods have recently become fashionable, and are often marketed with bold health claims. Researchers point out that the evidence is mixed. Some fermented products contain living bacteria that may benefit the gut, but many, such as most bread and pasteurised products, contain none by the time they are eaten.`,
    questions: [
      ['How does fermentation help sauerkraut keep for months?', 'Acid stops harmful microbes from growing.', 'Bacteria turn the cabbage into alcohol.', 'The cabbage is kept in a refrigerator.', 'Vitamins kill harmful bacteria.', 1,
        'First paragraph: the acid "prevents harmful microbes from growing".'],
      ['What is the author\'s view of health claims about fermented foods?', 'They are often stronger than the evidence supports.', 'They are fully supported by research.', 'They only apply to bread and cheese.', 'They have never been studied.', 3,
        'Last paragraph: the products are marketed with "bold health claims", but the evidence is "mixed".'],
      ['Which statement is supported by the text?', 'Many fermented foods contain no living bacteria when eaten.', 'All fermented foods contain beneficial bacteria.', 'Fermentation always increases vitamin content.', 'Refrigerators were invented to replace fermentation.', 2,
        'Last sentence: many, such as most bread and pasteurised products, contain none by the time they are eaten.'],
    ],
  },
];
