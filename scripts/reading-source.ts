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
  /** Första pusseldag då texten får komma i dagens pussel (se Item.since). Krävs för nya texter. */
  since?: string;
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
  // ---------------- Tillagda 2026-11-29 (since: inte i pussel före 2026-11-30) ----------------
  {
    id: 'las-uppskjutande',
    lang: 'sv',
    since: '2026-11-30',
    title: 'Varför vi skjuter upp saker',
    text: `Nästan alla känner igen det: en uppgift som borde ha gjorts för länge sedan ligger kvar, medan man i stället städar skrivbordet eller läser nyheter. Länge förklarades beteendet med dålig planering eller lathet. Nyare forskning pekar i en annan riktning.

Enligt flera psykologer handlar uppskjutande i första hand om känslor, inte om tid. Uppgiften väcker obehag, kanske för att den är tråkig, svår eller kopplad till risken att misslyckas. Genom att skjuta upp den slipper man obehaget för stunden. Lättnaden är verklig men kortvarig, och när tidsfristen närmar sig blir stressen större än den hade varit från början.

Det förklarar varför goda råd om att skriva listor och göra scheman ofta hjälper så lite. Den som redan vet vad som ska göras, men undviker det, saknar inte information. Mer verksamt verkar det vara att göra början så liten att den knappt väcker något motstånd, till exempel att bara öppna dokumentet och skriva en enda mening.

Forskarna understryker också att självkritik sällan hjälper. I en studie sköt de studenter som hade förlåtit sig själva för att de skjutit upp pluggandet inför en tenta mindre på sina studier inför nästa.`,
    questions: [
      ['Hur förklarar nyare forskning enligt texten uppskjutande?', 'Som ett sätt att undvika obehagliga känslor.', 'Som ett resultat av dålig planering.', 'Som ett tecken på att man har för mycket att göra.', 'Som en följd av att man inte vet vad som ska göras.', 2,
        'Andra stycket: uppskjutande handlar "i första hand om känslor, inte om tid". Man slipper obehaget för stunden.'],
      ['Varför hjälper listor och scheman ofta lite, enligt texten?', 'Den som skjuter upp vet ofta redan vad som ska göras.', 'De tar för lång tid att skriva.', 'De gör uppgiften tråkigare.', 'De ökar risken att misslyckas.', 3,
        'Tredje stycket: den som redan vet vad som ska göras men undviker det "saknar inte information".'],
      ['Vad visade studien med studenterna?', 'Att förlåta sig själv kan minska uppskjutandet nästa gång.', 'Att självkritik får studenter att plugga mer.', 'Att studenter skjuter upp mer inför svåra tentor.', 'Att små steg inte hjälper mot uppskjutande.', 3,
        'Sista stycket: de som hade förlåtit sig själva sköt upp mindre inför nästa tenta. Självkritik hjälper sällan.'],
    ],
  },
  {
    id: 'las-tradgrans',
    lang: 'sv',
    since: '2026-11-30',
    title: 'Trädgränsen klättrar',
    text: `I de svenska fjällen finns en tydlig gräns där skogen slutar och kalfjället tar vid. Ovanför den är somrarna för korta och kalla för att träd ska kunna växa till sig. Men gränsen är inte fast. Jämförelser med fotografier från början av 1900-talet visar att fjällbjörk och tall på många håll har flyttat sig uppåt, ibland flera tiotal meter.

Den troligaste förklaringen är att klimatet har blivit varmare. Förändringen går dock långsammare än temperaturen i sig skulle ge anledning att tro. Ett träd som har etablerat sig behöver många år för att växa upp, och unga plantor betas ofta av renar eller skadas av insekter. Trädgränsen släpar därför efter klimatet.

För fjällandskapet kan förändringen få stora följder. Kalfjällets växter och djur är anpassade till ett öppet landskap och kan trängas undan när buskar och träd breder ut sig. Samtidigt påverkas renskötseln, eftersom betesmarkerna förändras.

Några forskare har därför föreslagit att renbetet kan fungera som en broms. Där renarna betar hårt tycks skogen ha svårare att sprida sig uppåt. Men betet varierar mycket mellan olika områden, och det är osäkert hur stor effekten blir på sikt.`,
    questions: [
      ['Vad säger texten om hur snabbt trädgränsen flyttar sig?', 'Den rör sig långsammare än uppvärmningen skulle kunna ge.', 'Den rör sig snabbare än klimatet förändras.', 'Den har stått still sedan början av 1900-talet.', 'Den flyttar sig lika snabbt i alla fjällområden.', 2,
        'Andra stycket: förändringen går långsammare än temperaturen skulle ge anledning att tro, och trädgränsen "släpar därför efter klimatet".'],
      ['Varför kan förändringen vara ett problem för kalfjällets arter?', 'De är anpassade till ett öppet landskap.', 'De äts upp av renarna.', 'De klarar inte varmare somrar.', 'De sprids uppåt snabbare än träden.', 1,
        'Tredje stycket: kalfjällets växter och djur är anpassade till ett öppet landskap och kan trängas undan.'],
      ['Hur beskriver texten renbetets betydelse?', 'Det kan hålla tillbaka skogen, men effekten är osäker.', 'Det är huvudorsaken till att trädgränsen flyttar sig.', 'Det har ingen påverkan på trädens utbredning.', 'Det har visats stoppa skogen helt i alla områden.', 3,
        'Sista stycket: renbetet "kan fungera som en broms", men det är "osäkert hur stor effekten blir på sikt".'],
    ],
  },
  {
    id: 'las-kontor',
    lang: 'sv',
    since: '2026-11-30',
    title: 'Det öppna kontoret',
    text: `Under de senaste decennierna har många arbetsplatser rivit väggarna mellan kontorsrummen. Tanken med det öppna kontorslandskapet var att kollegor skulle prata mer med varandra, dela idéer och samarbeta lättare. Dessutom blev det billigare, eftersom fler personer fick plats på samma yta.

Flera undersökningar ger dock en mer komplicerad bild. När forskare mätte hur anställda kommunicerade före och efter en flytt till ett öppet kontor, minskade samtalen ansikte mot ansikte i stället för att öka. Många skickade fler mejl och chattmeddelanden till kollegor som satt bara några meter bort. En möjlig förklaring är att den som alltid kan bli hörd av alla blir mer försiktig med vad den säger.

Ljudet är ett annat problem. Det är inte i första hand ljudnivån som stör, utan begripligt tal. Ett samtal som man inte kan låta bli att lyssna på drar uppmärksamhet från det man själv försöker göra.

Många arbetsgivare har svarat med så kallade aktivitetsbaserade kontor, där det finns tysta rum, mötesrum och ytor för samtal. Om lösningen fungerar verkar till stor del bero på att de anställda faktiskt respekterar reglerna för de olika ytorna.`,
    questions: [
      ['Vad visade mätningarna av hur anställda kommunicerade?', 'Samtalen ansikte mot ansikte blev färre efter flytten.', 'Samtalen ansikte mot ansikte blev fler efter flytten.', 'De anställda slutade helt att skicka mejl.', 'Kommunikationen var oförändrad efter flytten.', 1,
        'Andra stycket: samtalen ansikte mot ansikte "minskade i stället för att öka", och fler skickade mejl och chattmeddelanden.'],
      ['Vad är enligt texten det största problemet med ljudet?', 'Tal som går att förstå tar uppmärksamhet.', 'Den höga ljudnivån i rummet.', 'Ljud från datorer och skrivare.', 'Att det blir för tyst för att koncentrera sig.', 2,
        'Tredje stycket: det är "inte i första hand ljudnivån som stör, utan begripligt tal".'],
      ['Vad avgör enligt texten om ett aktivitetsbaserat kontor fungerar?', 'Om de anställda följer reglerna för ytorna.', 'Hur stora de tysta rummen är.', 'Hur många som får plats på samma yta.', 'Om arbetsgivaren sparar pengar på det.', 2,
        'Sista stycket: det "verkar till stor del bero på att de anställda faktiskt respekterar reglerna för de olika ytorna".'],
    ],
  },
  {
    id: 'las-sill',
    lang: 'sv',
    since: '2026-11-30',
    title: 'Sillen som formade kusten',
    text: `Under vissa perioder i historien har enorma mängder sill sökt sig in mot den svenska västkusten. De så kallade sillperioderna kunde vara i flera decennier och sedan plötsligt ta slut. För befolkningen i Bohuslän betydde de skillnaden mellan fattigdom och överflöd.

När sillen kom växte fiskelägen snabbt. Människor flyttade dit från inlandet, och längs kusten byggdes trankokerier där fisken kokades till olja. Oljan användes bland annat som lampbränsle och kunde säljas till städer i hela Europa. Under de bästa åren var trankokerierna så många att lukten sägs ha känts långt ut till havs.

Rikedomen var dock sårbar. När sillen försvann i början av 1800-talet stod många utan försörjning, och kokerierna förföll. Varför fisken uteblev är fortfarande inte helt klarlagt. Förändringar i havsströmmar och vattentemperatur brukar nämnas, men också att det massiva fisket kan ha bidragit.

I dag syns spåren av sillperioderna fortfarande i landskapet. Många av kustens samhällen grundades eller växte under just dessa år, och flera av husen från den tiden används nu som sommarbostäder.`,
    questions: [
      ['Vad användes oljan från trankokerierna bland annat till?', 'Som bränsle i lampor.', 'Som föda åt fiskare.', 'Som tätning av båtar.', 'Som medicin mot sjukdomar.', 1,
        'Andra stycket: oljan användes "bland annat som lampbränsle".'],
      ['Vad säger texten om varför sillen försvann?', 'Orsaken är inte helt känd, men flera förklaringar har föreslagits.', 'Det massiva fisket var den enda orsaken.', 'Forskarna är överens om att havsströmmarna var orsaken.', 'Sillen flyttade till inlandets sjöar.', 2,
        'Tredje stycket: det är "fortfarande inte helt klarlagt". Både havsströmmar, vattentemperatur och fisket nämns.'],
      ['Vilket ord beskriver bäst textens bild av rikedomen under sillperioderna?', 'Bräcklig', 'Bestående', 'Obetydlig', 'Rättvist fördelad', 3,
        'Tredje stycket: "Rikedomen var dock sårbar." När sillen försvann stod många utan försörjning.'],
    ],
  },
  {
    id: 'las-blodgivning',
    lang: 'sv',
    since: '2026-11-30',
    title: 'Blod som inte går att tillverka',
    text: `Trots stora medicinska framsteg finns det fortfarande inget sätt att framställa blod i stor skala. Den som behöver blod vid en operation, en förlossning eller en cancerbehandling är därför beroende av att andra människor har gett av sitt.

Ett problem för blodcentralerna är att blod inte kan sparas hur länge som helst. De röda blodkropparna håller i några veckor, och blodplättarna bara i några dagar. Det räcker alltså inte att många ger blod vid ett enda tillfälle. Behovet måste fyllas på jämnt över året, och det är ofta under sommaren, när många är lediga, som lagren blir som lägst.

Blodcentralerna försöker därför bygga upp en stor grupp återkommande givare. Det visar sig vara lättare att få någon som redan har gett blod att komma tillbaka än att värva nya. Påminnelser i form av sms när lagret av en viss blodgrupp är lågt har visat sig fungera bra.

Forskare arbetar samtidigt med att odla röda blodkroppar från stamceller. Försöken är lovande, men tekniken är ännu mycket dyr, och det dröjer sannolikt länge innan den kan ersätta vanlig blodgivning.`,
    questions: [
      ['Varför räcker det inte att många ger blod vid ett tillfälle?', 'Blodet går inte att lagra länge.', 'Blodcentralerna har inte plats för så mycket blod.', 'Det behövs bara blod under sommaren.', 'Nya givare får inte ge blod flera gånger.', 2,
        'Andra stycket: blod "kan inte sparas hur länge som helst". Därför måste behovet fyllas på jämnt över året.'],
      ['Vad har enligt texten visat sig vara mest effektivt?', 'Att få tidigare givare att komma tillbaka.', 'Att värva nya givare under sommaren.', 'Att odla blod från stamceller.', 'Att spara blodplättar längre.', 2,
        'Tredje stycket: det är lättare att få någon som redan har gett blod att komma tillbaka än att värva nya.'],
      ['Hur beskriver texten forskningen om blod från stamceller?', 'Lovande men långt ifrån att ersätta blodgivning.', 'Redan i bruk på de flesta sjukhus.', 'Misslyckad och nedlagd.', 'Billigare än vanlig blodgivning.', 1,
        'Sista stycket: försöken är lovande, men tekniken är dyr och det dröjer sannolikt länge innan den kan ersätta blodgivning.'],
    ],
  },
  {
    id: 'las-ortnamn',
    lang: 'sv',
    since: '2026-11-30',
    title: 'Vad ortnamnen berättar',
    text: `Ortnamn ser ofta ut som etiketter utan betydelse, men många av dem är tusen år gamla eller mer och bär på information om hur landskapet såg ut och hur människor levde. För forskare som studerar tiden före de skriftliga källorna är namnen därför ett viktigt material.

Vissa namnled är särskilt vanliga. Namn som slutar på -by syftar på en gård eller en by, och namn på -torp betecknar oftast en senare nybyggnad, upprättad på mark som tidigare hade hört till en större gård. Genom att kartlägga var olika namnled förekommer kan man därför få en bild av hur bebyggelsen har spridit sig.

Andra namn beskriver naturen. Ett namn som innehåller ordet för ek kan visa att det en gång växte ekar på en plats där det i dag bara finns åkrar. Namnen kan på så sätt berätta om förändringar som inte har lämnat några andra spår.

Tolkningen är dock inte alltid enkel. Uttalet har förändrats under århundradena, och när namnen så småningom skrevs ned var det ofta av skrivare som inte förstod vad de betydde. Ett namn kan därför ha fått en stavning som leder tankarna helt fel.`,
    questions: [
      ['Vad betecknar ett ortnamn på -torp oftast enligt texten?', 'En senare nybyggnad på mark som hört till en större gård.', 'En av de äldsta gårdarna i ett område.', 'En plats där det har växt ekar.', 'En by som har övergetts.', 2,
        'Andra stycket: namn på -torp betecknar oftast "en senare nybyggnad" på mark som tidigare hört till en större gård.'],
      ['Varför är ortnamnen särskilt värdefulla för forskare?', 'De kan ge kunskap om tider som saknar skrivna källor.', 'De har alltid stavats på samma sätt.', 'De beskriver exakt när varje by grundades.', 'De är lätta att tolka för alla.', 2,
        'Första stycket: för forskare som studerar tiden före de skriftliga källorna är namnen ett viktigt material.'],
      ['Vilket problem med tolkningen tar texten upp?', 'Stavningen kan vara missvisande eftersom skrivarna inte förstod namnen.', 'Det finns för få ortnamn att studera.', 'De flesta ortnamn är bara några hundra år gamla.', 'Namnen beskriver aldrig naturen.', 3,
        'Sista stycket: skrivarna förstod ofta inte vad namnen betydde, så stavningen kan leda tankarna fel.'],
    ],
  },
  {
    id: 'elf-nighttrain',
    lang: 'en',
    since: '2026-11-30',
    title: 'The return of the night train',
    text: `For several decades, overnight trains in Europe seemed to be heading for extinction. Cheap flights and faster daytime services drew passengers away, and one route after another was closed because it no longer paid for itself. By the early 2010s, many observers considered the sleeper carriage a relic.

Since then, the picture has changed. Several railway companies have reopened old routes and launched new ones, and some services are fully booked weeks in advance. Part of the explanation is environmental: travellers who want to avoid flying often see the night train as a practical alternative for journeys that would take too long during the day.

Yet the revival rests on fragile economics. A sleeper carriage carries far fewer passengers than an ordinary one, and the train occupies expensive staff and rolling stock for an entire night. Operators also have to pay fees for every country whose tracks they use, and these differ greatly from one network to another. As a result, tickets are often more expensive than a flight on the same route.

Supporters argue that governments should treat night trains as part of climate policy and support them accordingly. Critics reply that the money would reduce emissions more if it were spent on improving ordinary commuter services.`,
    questions: [
      ['What is given as one reason for the renewed interest in night trains?', 'Some travellers want an alternative to flying.', 'Night trains have become cheaper than flights.', 'Daytime services have become slower.', 'Sleeper carriages now carry more passengers.', 1,
        'Second paragraph: travellers who want to avoid flying often see the night train as a practical alternative.'],
      ['Why are night train tickets often expensive, according to the text?', 'The service is costly to run per passenger.', 'Railway companies want to discourage travel.', 'Demand is too low on most routes.', 'Governments add a climate tax to the tickets.', 2,
        'Third paragraph: sleeper carriages carry fewer passengers, staff and trains are tied up all night, and track fees are high.'],
      ['What do the critics mentioned in the last paragraph believe?', 'Public money would do more for the climate if spent on commuter trains.', 'Night trains should be closed down immediately.', 'Night trains already receive too much attention from travellers.', 'Flying is better for the environment than taking the train.', 3,
        'Last paragraph: critics say the money "would reduce emissions more" if spent on ordinary commuter services.'],
    ],
  },
  {
    id: 'elf-octopus',
    lang: 'en',
    since: '2026-11-30',
    title: 'Masters of disguise',
    text: `Few animals can change their appearance as quickly as the octopus. In less than a second, it can shift its colour, its pattern and even the texture of its skin, turning from smooth to bumpy to match a rock covered in algae. Divers sometimes swim past an octopus without noticing it at all.

The colour changes are controlled by thousands of tiny sacs of pigment in the skin, each surrounded by muscles. When the muscles contract, the sac is stretched and the colour becomes visible; when they relax, it shrinks to a dot. Because the sacs are connected to the nervous system, the whole display can be changed almost instantly.

What puzzles scientists is that most octopuses appear to be colour-blind. Their eyes contain only one type of light-sensitive cell, which in other animals would make it impossible to tell colours apart. How, then, do they match their surroundings so precisely? One theory is that the skin itself can sense light. Another suggests that the unusual shape of their pupils allows them to detect colour in a way that ordinary eyes cannot.

Neither explanation has yet been confirmed, and it is possible that the answer involves both.`,
    questions: [
      ['How are the octopus\'s colour changes produced?', 'Muscles stretch or relax small sacs of pigment.', 'The skin produces new pigment every second.', 'Algae on the skin change colour.', 'Light-sensitive cells in the eyes change colour.', 2,
        'Second paragraph: pigment sacs surrounded by muscles are stretched or shrink, which shows or hides the colour.'],
      ['What is the main puzzle described in the text?', 'How an animal that seems colour-blind can match colours so well.', 'Why divers fail to notice octopuses.', 'How quickly the skin can change texture.', 'Why octopuses have so many pigment sacs.', 2,
        'Third paragraph: most octopuses appear to be colour-blind, so it is unclear how they match their surroundings so precisely.'],
      ['What does the final paragraph suggest?', 'The two theories may both be partly correct.', 'The skin theory has been proven.', 'Scientists have given up on the question.', 'The pupil theory has been ruled out.', 3,
        'Last paragraph: neither explanation is confirmed, and the answer may involve both.'],
    ],
  },
  {
    id: 'elf-museums',
    lang: 'en',
    since: '2026-11-30',
    title: 'Should museums be free?',
    text: `When a country's national museums abolish their entrance fees, the number of visitors usually rises sharply. This is often presented as proof that free admission opens culture to everyone. The details, however, are less straightforward.

Studies of visitor numbers show that much of the increase comes from people who were already frequent museum-goers. Without a fee, they simply visit more often, perhaps dropping in for half an hour instead of planning a whole day. Groups that rarely visited museums before, such as people with lower incomes, increase their visits too, but far less dramatically.

This does not mean that the fee was never a barrier. For a family with several children, the cost of a single visit can be considerable. But researchers point out that many people stay away for other reasons: they feel that museums are not meant for them, or they simply do not know what they would find there. Removing the fee does nothing to change such perceptions.

Some museums have therefore combined free entry with targeted efforts, such as cooperation with schools and local associations. Where this has been done, the mix of visitors appears to have become somewhat broader, although the effect is difficult to measure precisely.`,
    questions: [
      ['Where does much of the increase in visitors come from, according to the studies?', 'People who already visited museums often.', 'Families with several children.', 'People who had never visited a museum.', 'Tourists from other countries.', 2,
        'Second paragraph: much of the increase comes from "people who were already frequent museum-goers".'],
      ['According to the text, why do some people stay away from museums?', 'They feel museums are not meant for people like them.', 'Museums are only open during working hours.', 'Visits are too short to be worthwhile.', 'Schools no longer organise museum visits.', 2,
        'Third paragraph: many stay away because they feel museums are not meant for them, or do not know what they would find.'],
      ['Which statement best reflects the writer\'s view of free admission?', 'It helps, but on its own it does not reach new groups very well.', 'It has no effect at all on visitor numbers.', 'It should be abolished because it mainly benefits tourists.', 'It is the only effective way to broaden the audience.', 4,
        'The text says visitor numbers rise but mostly among regular visitors, and that targeted efforts are needed to change other barriers.'],
    ],
  },
  {
    id: 'elf-standardtime',
    lang: 'en',
    since: '2026-11-30',
    title: 'When every town had its own time',
    text: `Until the middle of the nineteenth century, most towns kept their own local time, based on the position of the sun. When the sun was at its highest point, it was noon. Because the sun reaches that point slightly later the further west you go, clocks in a town a hundred kilometres to the west might be several minutes behind.

For most people this hardly mattered. Few travelled far, and a journey by horse took so long that a difference of a few minutes went unnoticed. The railways changed that. A train could cross several towns in an hour, and a timetable that used a different time at every station quickly became confusing and even dangerous, since trains often shared a single track.

Railway companies responded by introducing a common time along their lines, usually the time of the capital or of a major observatory. At first this railway time existed side by side with local time, and some station clocks had two minute hands. Only gradually did governments adopt a single standard time for the whole country.

Not everyone welcomed the change. In some places, people complained that their town had been robbed of its true time and that the clocks no longer agreed with the sun.`,
    questions: [
      ['Why did local time differ from town to town?', 'It was based on when the sun was highest in each place.', 'Each town chose its time to suit the railways.', 'Clocks were not accurate enough to agree.', 'Governments set different times in each region.', 1,
        'First paragraph: local time was based on the position of the sun, which reaches its highest point later further west.'],
      ['Why did differing local times become a problem with the railways?', 'Timetables became confusing and could cause accidents.', 'Trains could no longer run at night.', 'Travellers refused to buy tickets.', 'Horses could not keep up with the trains.', 2,
        'Second paragraph: a different time at every station became "confusing and even dangerous", since trains shared single tracks.'],
      ['What does the detail about station clocks with two minute hands show?', 'Railway time and local time were used at the same time for a while.', 'Station clocks were often broken.', 'Trains ran on two different tracks.', 'Local time had already been abolished.', 3,
        'Third paragraph: at first railway time "existed side by side with local time", so some clocks showed both.'],
    ],
  },
  {
    id: 'elf-fungus',
    lang: 'en',
    since: '2026-11-30',
    title: 'The farmers of the forest floor',
    text: `Humans began farming roughly ten thousand years ago. Certain species of ants, however, have been growing their own food for millions of years. The best known are the leaf-cutter ants of Central and South America, which can often be seen carrying pieces of leaf many times their own size.

Contrary to what one might expect, the ants do not eat the leaves. Instead, they carry them into underground chambers, chew them into a pulp and use it to feed a fungus. The fungus grows into a soft mass that serves as the colony's main source of food. The relationship benefits both sides: the ants receive a steady supply of nutrition, and the fungus is fed and protected.

Like human farmers, the ants have to deal with pests. A particular mould can attack the fungus gardens and destroy them. To defend their crop, many of the ants carry bacteria on their bodies that produce substances which keep the mould in check. Researchers have studied these substances in the hope of finding new medicines.

The colonies can become enormous, sometimes containing millions of individuals, and different groups of ants specialise in different tasks, from cutting leaves to tending the gardens and removing waste.`,
    questions: [
      ['What do leaf-cutter ants use the leaves for?', 'To feed a fungus that they then eat.', 'As their main source of food.', 'To build walls in their nests.', 'To protect themselves from mould.', 1,
        'Second paragraph: the ants "do not eat the leaves" but use them to feed a fungus that is the colony\'s main food.'],
      ['How do many of the ants protect their gardens?', 'With bacteria on their bodies that hold back a harmful mould.', 'By moving the gardens to new chambers.', 'By eating the mould before it spreads.', 'By cutting fewer leaves.', 2,
        'Third paragraph: the ants carry bacteria that produce substances which keep the mould in check.'],
      ['Why are researchers interested in the substances produced by the bacteria?', 'They might lead to new medicines.', 'They could help humans grow fungi.', 'They explain how ants carry heavy loads.', 'They make the colonies grow larger.', 2,
        'Third paragraph: researchers study the substances "in the hope of finding new medicines".'],
    ],
  },
  {
    id: 'elf-earworms',
    lang: 'en',
    since: '2026-11-30',
    title: 'Tunes that will not leave',
    text: `Most people have experienced it: a short piece of music starts playing in the mind and refuses to stop, sometimes for hours. Psychologists call the phenomenon involuntary musical imagery, though it is better known as an earworm. Surveys suggest that a large majority of people have one at least once a week.

Earworms are not random. They tend to involve songs that the person has heard recently or often, and they are frequently triggered by something in the surroundings, such as a word that appears in the lyrics. Tunes that are simple, fairly fast and contain an unexpected leap or repetition seem especially likely to stick.

Interestingly, the earworm is usually only a fragment, often just the chorus. One explanation is that the brain tries to complete a piece of music it has not heard to the end, and keeps returning to the part it knows best.

Attempts to get rid of an earworm by trying not to think of it rarely work; in fact, they tend to make it last longer. Researchers have had more success with distractions that occupy the same mental resources, such as solving a moderately difficult puzzle or chewing gum, which seems to interfere with the inner rehearsal of the tune.`,
    questions: [
      ['Which kind of tune is most likely to become an earworm, according to the text?', 'A simple, fairly fast tune with something unexpected in it.', 'A long and complex piece of music.', 'A tune the person has never heard before.', 'A slow tune without repetition.', 2,
        'Second paragraph: simple, fairly fast tunes with an unexpected leap or repetition are especially likely to stick.'],
      ['How does the text explain that earworms are usually only fragments?', 'The brain keeps returning to the part it knows best.', 'Most songs consist only of a chorus.', 'People only listen to the start of songs.', 'Fragments are easier to forget.', 3,
        'Third paragraph: the brain tries to complete music it has not heard to the end and returns to the part it knows best.'],
      ['What does the text say about trying not to think about an earworm?', 'It tends to make the earworm last longer.', 'It is the most effective method.', 'It works better than chewing gum.', 'It works only for short tunes.', 2,
        'Last paragraph: trying not to think of it rarely works and tends to make it last longer.'],
    ],
  },
];
