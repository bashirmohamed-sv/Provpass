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
  /**
   * Texter på provets nivå (reading-exam-*.ts): long = lång text med fyra frågor, short = kort text med en
   * eller två frågor, cloze = lucktext med fem luckor. Saknas = en text för mobilen med tre frågor.
   */
  form?: 'long' | 'short' | 'cloze';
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

Under 1900-talet förändrades arbetet i grunden. Först ersattes fotogenlamporna av gasljus som kunde tändas automatiskt, och senare av elektricitet. Varje ny teknik minskade behovet av personal. Mot slutet av 1900-talet var nästan alla svenska fyrar avbemannade.

Många fyrplatser stod sedan tomma och förföll. På senare år har dock flera av dem fått nytt liv som vandrarhem, museer eller konferensgårdar, ofta drivna av ideella föreningar. För besökarna är det just avskildheten som lockar – samma avskildhet som en gång gjorde fyrvaktarens liv så hårt.

Ironiskt nog behövs fyrarna i dag knappast för sjöfarten. Satellitnavigering gör att fartyg kan bestämma sin position med stor precision ändå. Fyrarna lever vidare mer som kulturarv än som hjälpmedel.`,
    questions: [
      ['Vad var den främsta orsaken till att fyrvaktaryrket försvann?', 'Ny teknik gjorde att fyrarna inte behövde skötas av människor.', 'Fyrvaktarna ville inte längre bo på avlägsna skär.', 'Ideella föreningar tog över fyrarna.', 'Satellitnavigering gjorde fyrarna olagliga.', 2,
        'Andra stycket: gasljus och elektricitet gjorde att varje ny teknik minskade behovet av personal.'],
      ['Vad menar författaren med att det är "ironiskt" att fyrarna knappast behövs i dag?', 'Att fyrarna har överlevt fast deras ursprungliga uppgift nästan har försvunnit.', 'Att fyrarna är viktigare nu än någonsin.', 'Att satellitnavigering är mindre exakt än fyrar.', 'Att fyrarna aldrig behövdes för sjöfarten.', 4,
        'Sista stycket: fyrarna lever vidare som kulturarv, fast de knappast behövs för sjöfarten.'],
      ['Vad lockar enligt texten besökare till de gamla fyrplatserna?', 'Avskildheten.', 'Möjligheten att arbeta som fyrvaktare.', 'De moderna konferenslokalerna.', 'Närheten till fastlandet.', 1,
        'Tredje stycket: för besökarna "är det just avskildheten som lockar".'],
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
        'Andra stycket: samtalen ansikte mot ansikte minskade "i stället för att öka", och många skickade fler mejl och chattmeddelanden.'],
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

Ett problem för blodcentralerna är att blod inte kan sparas hur länge som helst. De röda blodkropparna håller i några veckor, och blodplättarna bara i några dagar. Det räcker alltså inte att många ger blod vid ett enda tillfälle. Förrådet måste fyllas på jämnt över året, och det är ofta under sommaren, när många är lediga, som lagren blir som lägst.

Blodcentralerna försöker därför bygga upp en stor grupp återkommande givare. Det visar sig vara lättare att få någon som redan har gett blod att komma tillbaka än att värva nya. Påminnelser i form av sms när lagret av en viss blodgrupp är lågt har visat sig fungera bra.

Forskare arbetar samtidigt med att odla röda blodkroppar från stamceller. Försöken är lovande, men tekniken är ännu mycket dyr, och det dröjer sannolikt länge innan den kan ersätta vanlig blodgivning.`,
    questions: [
      ['Varför räcker det inte att många ger blod vid ett tillfälle?', 'Blodet går inte att lagra länge.', 'Blodcentralerna har inte plats för så mycket blod.', 'Det behövs bara blod under sommaren.', 'Nya givare får inte ge blod flera gånger.', 2,
        'Andra stycket: blod "inte kan sparas hur länge som helst". Därför måste förrådet fyllas på jämnt över året.'],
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
  // ---------------- Tillagda 2026-12-05 (since: inte i pussel före 2026-12-06) ----------------
  {
    id: 'las-ljus',
    lang: 'sv',
    since: '2026-12-06',
    title: 'När natten blir för ljus',
    text: `För hundra år sedan kunde de flesta människor se Vintergatan från sin egen trädgård. I dag är det många som aldrig har sett den. Gatlyktor, skyltar och upplysta byggnader sprider så mycket ljus mot himlen att de svagare stjärnorna försvinner. Fenomenet kallas ljusföroreningar.

Det handlar inte bara om utsikten. Många djur är beroende av mörkret. Nattaktiva insekter dras till lampor och flyger runt dem tills de dör av utmattning eller blir uppätna. Flyttfåglar som orienterar sig efter stjärnorna kan förlora riktningen över starkt upplysta städer. Även människor påverkas: ljus på natten kan störa kroppens inre klocka och göra det svårare att somna.

Övergången till lysdioder har gett blandat resultat. Lamporna drar mindre ström, vilket är bra för miljön. Men det vita ljuset innehåller mer blått än de gamla gula gatlyktorna, och blått ljus tycks störa både djur och människor mer. Eftersom belysningen har blivit billigare har dessutom många kommuner valt att lysa upp fler platser än tidigare.

Lösningarna är ofta enkla. Lampor kan skärmas av så att ljuset riktas nedåt i stället för mot himlen, de kan ge ett varmare ljus och de kan dämpas under de timmar då nästan ingen är ute.`,
    questions: [
      ['Vad menar texten med att övergången till lysdioder har gett "blandat resultat"?', 'De sparar energi men kan störa mer och har lett till att mer lyses upp.', 'De ger ett gulare ljus som är svårare att se i.', 'De är dyrare än de gamla lamporna men håller längre.', 'De har minskat ljusföroreningarna i städerna men samtidigt ökat elförbrukningen kraftigt.', 3,
        'Tredje stycket: lysdioderna drar mindre ström, men det vita ljuset innehåller mer blått, och billigare belysning har gjort att fler platser lyses upp.'],
      ['Hur kan ljus på natten påverka flyttfåglar enligt texten?', 'De kan tappa riktningen över upplysta städer.', 'De flyger runt lampor tills de blir utmattade.', 'De slutar flytta och stannar i städerna.', 'De får svårare att hitta insekter att äta.', 1,
        'Andra stycket: flyttfåglar som orienterar sig efter stjärnorna kan förlora riktningen över starkt upplysta städer. Det är insekterna som flyger runt lamporna.'],
      ['Vilken åtgärd nämns i texten?', 'Att rikta ljuset nedåt med skärmar.', 'Att släcka all gatubelysning på natten.', 'Att byta tillbaka till de gamla gula gatlyktorna.', 'Att förbjuda upplysta skyltar.', 2,
        'Sista stycket: lampor kan skärmas av så att ljuset riktas nedåt, ge varmare ljus och dämpas. Texten talar om att dämpa, inte släcka allt.'],
    ],
  },
  {
    id: 'las-dialekt',
    lang: 'sv',
    since: '2026-12-06',
    title: 'Dialekterna som försvann – och de nya',
    text: `I början av 1900-talet kunde två personer från socknar några mil från varandra ha svårt att förstå varandras tal. Många ord, böjningar och uttal fanns bara i ett litet område. Sedan dess har de lokala dialekterna försvagats kraftigt, och få unga talar i dag som deras farföräldrar gjorde.

Förklaringarna är flera. Skolan lärde ut ett gemensamt skriftspråk, och radio och tv gjorde rikssvenskan till något som hördes i varje hem. Människor flyttade också i allt högre grad från landsbygden till städerna, där dialekter från olika håll möttes och slipades av mot varandra.

Det betyder ändå inte att svenskan har blivit enhetlig. I stället för hundratals sockenmål har det vuxit fram ett mindre antal regionala varianter. En person från Skåne, en från Göteborg och en från Norrland kan i regel höras på uttalet, även om de knappt använder ett enda gammalt dialektord.

Dessutom uppstår nya sätt att tala. I flerspråkiga förorter har unga utvecklat ett eget ordförråd och en egen satsmelodi, med lån från många språk. Språkforskare ser det som ett exempel på att språk alltid förändras, och att utjämning på ett håll ofta följs av ny variation på ett annat.`,
    questions: [
      ['Vilken förklaring till att dialekterna försvagades nämns i texten?', 'Att många flyttade till städer där olika dialekter möttes.', 'Att dialekterna förbjöds i skolan.', 'Att de gamla dialektorden var för svåra för barnen att lära sig av sina föräldrar.', 'Att unga började tala engelska i stället.', 2,
        'Andra stycket: skolans skriftspråk, radio och tv samt flytten till städerna, där dialekter "slipades av mot varandra". Texten säger inget om förbud.'],
      ['Vad menar texten med att svenskan inte har blivit enhetlig?', 'Det finns fortfarande regionala skillnader, främst i uttalet.', 'De flesta talar fortfarande sina gamla sockenmål.', 'Rikssvenskan har slutat användas i radio och tv.', 'Unga i hela landet har börjat använda samma gamla dialektord som sina farföräldrar.', 2,
        'Tredje stycket: hundratals sockenmål har ersatts av ett mindre antal regionala varianter som hörs på uttalet.'],
      ['Vilken slutsats drar språkforskarna enligt texten?', 'Att språk hela tiden förändras och att ny variation uppstår.', 'Att svenskan snart kommer att vara helt enhetlig.', 'Att de nya sätten att tala är ett hot mot svenskan.', 'Att de gamla sockenmålen håller på att komma tillbaka bland unga i förorterna.', 3,
        'Sista stycket: språk förändras alltid, och utjämning på ett håll följs ofta av ny variation på ett annat.'],
    ],
  },
  {
    id: 'las-matsvinn',
    lang: 'sv',
    since: '2026-12-06',
    title: 'Bäst före är inte dålig efter',
    text: `En stor del av den mat som slängs i Sverige slängs i hemmen. En del av svinnet går knappast att undvika, som skal och ben. Men mycket är fullt ätbar mat som har blivit liggande för länge, eller som slängs för att förpackningen säger att datumet har passerat.

Här blandar många ihop två olika märkningar. "Bäst före" är tillverkarens löfte om att varan behåller sin smak och konsistens fram till ett visst datum, om den förvaras rätt. Efter datumet kan kvaliteten börja försämras, men varan är ofta fullt ätbar länge till. Yoghurt, pasta och konserver är exempel på varor som sällan blir farliga bara för att datumet har passerat. Det bästa rådet är att titta, lukta och smaka.

"Sista förbrukningsdag" fungerar annorlunda. Den märkningen används för varor som snabbt kan bli farliga att äta, till exempel färsk fisk och vissa sorters köttfärs. Efter det datumet bör varan inte ätas, även om den ser och luktar bra, eftersom bakterier kan finnas utan att märkas.

Några butiker har börjat sälja varor med passerat bäst före-datum till lägre pris. Det minskar svinnet, men kräver att kunderna litar på att varan fortfarande håller.`,
    questions: [
      ['Vad innebär märkningen "bäst före" enligt texten?', 'Att varan håller sin kvalitet åtminstone till datumet om den förvaras rätt.', 'Att varan inte får ätas efter datumet.', 'Att varan måste säljas före datumet.', 'Att varan har blivit farlig att äta så snart datumet har passerat.', 1,
        'Andra stycket: "bäst före" är ett löfte om smak och konsistens fram till datumet; efteråt är varan ofta ätbar länge till.'],
      ['Varför ska man inte lita på lukt och utseende när sista förbrukningsdag har passerat?', 'Bakterier kan finnas utan att det märks.', 'Varan har tappat sin smak.', 'Förpackningen kan ha skadats under transporten till butiken.', 'Det är förbjudet att äta varan.', 2,
        'Tredje stycket: varan bör inte ätas även om den ser och luktar bra, "eftersom bakterier kan finnas utan att märkas".'],
      ['Vad krävs enligt texten för att försäljningen av varor med passerat bäst före-datum ska fungera?', 'Att kunderna litar på att varorna fortfarande håller.', 'Att butikerna sänker priset på alla varor.', 'Att varorna har sista förbrukningsdag i stället.', 'Att tillverkarna ändrar datumen.', 2,
        'Sista stycket: försäljningen minskar svinnet "men kräver att kunderna litar på att varan fortfarande håller".'],
    ],
  },
  {
    id: 'las-vatmark',
    lang: 'sv',
    since: '2026-12-06',
    title: 'Att fylla diket igen',
    text: `Under 1800- och 1900-talen dikades stora arealer våtmark ut i Sverige. Målet var att vinna ny mark för jordbruk och skogsbruk, och utdikningen sågs länge som ett tecken på framsteg. I dag finns en växande insikt om att den också hade ett pris.

En orörd myr består till stor del av torv, alltså växtdelar som inte har brutits ned eftersom marken är vattenmättad och syrefattig. Torven lagrar stora mängder kol. När marken dikas ut kommer syre åt torven, som långsamt bryts ned och avger koldioxid. En utdikad myr kan därför fortsätta att släppa ut växthusgaser i årtionden.

Våtmarker fyller också andra funktioner. De fungerar som svampar som håller kvar vatten vid kraftiga regn och släpper ut det långsamt under torrperioder. De ger dessutom livsmiljö åt många fåglar, insekter och växter.

Därför har man på flera håll börjat återväta gammal myrmark genom att täppa igen dikena. Det är dock inte självklart att effekten blir positiv direkt. När marken blir blöt igen kan utsläppen av metan, en annan växthusgas, öka under en period. Dessutom kan återvätningen krocka med intressena hos markägare som brukar marken i dag.`,
    questions: [
      ['Varför bryts torven ned när en myr dikas ut?', 'Syre kommer åt torven när vattnet försvinner.', 'Diket för bort växterna som bildar torv.', 'Marken blir för kall för att torven ska hålla.', 'Fåglar och insekter äter upp torven.', 2,
        'Andra stycket: torven har bevarats för att marken är vattenmättad och syrefattig; när den dikas ut kommer syre åt torven.'],
      ['Vad menar texten med att våtmarker fungerar "som svampar"?', 'De håller kvar vatten och släpper ut det långsamt.', 'De växer snabbt efter regn.', 'De består mest av svampar och mossor.', 'De suger snabbt upp koldioxid ur luften när det regnar mycket.', 2,
        'Tredje stycket: våtmarkerna håller kvar vatten vid kraftiga regn och släpper ut det långsamt under torrperioder.'],
      ['Vilken invändning mot återvätning tar texten upp?', 'Att utsläppen av metan kan öka under en tid.', 'Att återvätta myrar alltid släpper ut mer koldioxid.', 'Att fåglar och insekter störs av vattnet.', 'Att dikena är för dyra att fylla igen.', 3,
        'Sista stycket: när marken blir blöt igen kan metanutsläppen öka under en period, och intressen hos markägare kan krocka.'],
    ],
  },
  {
    id: 'las-tystlasning',
    lang: 'sv',
    since: '2026-12-06',
    title: 'När läsning hördes',
    text: `I dag tar vi för givet att man läser tyst för sig själv. Den som läser högt på ett tåg väcker förvåning. Men under långa perioder av historien var det tvärtom: att läsa innebar ofta att läsa högt, även när man var ensam.

En del av förklaringen finns i hur texterna såg ut. I många antika och tidigmedeltida handskrifter skrevs orden utan mellanrum och med få skiljetecken. Att läsa en sådan text krävde att man ljudade sig fram, ungefär som ett barn som lär sig läsa. Först när skrivare började sätta ut mellanrum mellan orden blev det lättare att se var ett ord slutade och nästa började.

Ett ofta citerat exempel kommer från kyrkofadern Augustinus, som omkring år 400 beskrev hur han blev förvånad när han såg biskop Ambrosius läsa utan att röra läpparna. Länge tolkades det som bevis för att tyst läsning var nästan okänd. I dag är många historiker mer försiktiga. De påpekar att det finns andra källor som tyder på att tyst läsning förekom, och att Augustinus kanske snarare förvånades över att Ambrosius läste tyst när andra var närvarande.

Klart är ändå att högläsning länge hade en stark ställning, inte minst eftersom få kunde läsa och många lyssnade.`,
    questions: [
      ['Varför var det svårt att läsa tyst i många gamla handskrifter?', 'Orden skrevs utan mellanrum, så man fick ljuda sig fram.', 'Texterna var skrivna på ett språk som få förstod.', 'Det var förbjudet att läsa utan att någon lyssnade.', 'Handskrifterna var så små att de var svåra att läsa utan att hålla dem nära.', 2,
        'Andra stycket: orden skrevs utan mellanrum och med få skiljetecken, så läsaren fick ljuda sig fram.'],
      ['Hur ser många historiker i dag på berättelsen om Augustinus och Ambrosius?', 'De tvivlar på att den visar att tyst läsning var nästan okänd.', 'De anser att den bevisar att ingen läste tyst före år 400.', 'De tror att berättelsen är påhittad i efterhand.', 'De menar att Ambrosius egentligen läste högt.', 4,
        'Tredje stycket: historikerna är "mer försiktiga", eftersom andra källor tyder på att tyst läsning förekom.'],
      ['Vad framställer texten som säkert?', 'Att högläsning länge var mycket vanlig.', 'Att tyst läsning uppfanns av Ambrosius.', 'Att mellanrum mellan ord infördes år 400.', 'Att alla läste högt fram till 1900-talet.', 3,
        'Sista stycket: "Klart är ändå att högläsning länge hade en stark ställning". De andra påståendena saknar stöd i texten.'],
    ],
  },
  {
    id: 'las-bibliotek',
    lang: 'sv',
    since: '2026-12-06',
    title: 'Biblioteket som vardagsrum',
    text: `Den som besöker ett folkbibliotek i dag möter ofta något annat än tysta hyllrader. Där finns läxhjälp, språkcaféer, datorer och personal som hjälper äldre att logga in på myndigheternas webbplatser. På många håll beskrivs biblioteket som stadens gemensamma vardagsrum, ett av få ställen där man får vara utan att köpa något.

Förändringen har delvis praktiska skäl. När allt fler tjänster flyttar till nätet behöver de som saknar dator eller vana någonstans att vända sig. Biblioteket har blivit det stället, ofta utan att få mer pengar för uppdraget.

Utvecklingen är inte okontroversiell. En del besökare saknar lugnet och menar att biblioteket håller på att förlora sin kärna, nämligen böckerna och läsningen. Bibliotekarier vittnar om att de har mindre tid för att hjälpa låntagare att hitta rätt bok när andra uppgifter tar över.

Andra menar att motsättningen är överdriven. Ett bibliotek som lockar människor av andra skäl, till exempel för att använda en dator eller träffa vänner, får också fler som lånar böcker. Flera bibliotek har dessutom försökt tillgodose båda behoven genom att skapa särskilda tysta rum där samtal inte är tillåtna.`,
    questions: [
      ['Vad menas med att biblioteket har blivit stadens "vardagsrum"?', 'Att det är en öppen plats där man kan vistas utan att betala.', 'Att det har möblerats om med soffor och fåtöljer.', 'Att man kan låna möbler där.', 'Att det har flyttat in i bostadsområden.', 2,
        'Första stycket: biblioteket beskrivs som ett av få ställen "där man får vara utan att köpa något".'],
      ['Vad säger texten om bibliotekens nya uppgifter?', 'De har ofta kommit utan att biblioteken fått mer pengar.', 'De har gjort att färre lånar böcker.', 'De har gjort att bibliotekarierna inte längre behövs för att hjälpa låntagarna.', 'De har bestämts av besökarna själva.', 2,
        'Andra stycket: biblioteket har blivit det stället "ofta utan att få mer pengar för uppdraget".'],
      ['Vilket argument använder de som tycker att motsättningen är överdriven?', 'Den som kommer för något annat kan också börja låna böcker.', 'Böckerna är inte längre den viktigaste delen av bibliotekens uppdrag i dag.', 'Besökarna vill egentligen inte ha tysta rum.', 'Datorer har gjort tryckta böcker onödiga.', 3,
        'Sista stycket: ett bibliotek som lockar människor av andra skäl "får också fler som lånar böcker".'],
    ],
  },
  {
    id: 'elf-icecores',
    lang: 'en',
    since: '2026-12-06',
    title: 'Reading the ice',
    text: `In parts of Antarctica and Greenland, snow has fallen year after year without melting. Each layer is pressed down by the snow above it and slowly turns into ice. By drilling deep into these ice sheets and pulling up long cylinders of ice, known as ice cores, scientists can study the climate of the distant past.

The most valuable information is found in tiny bubbles. As the snow is compressed, small pockets of air are trapped inside the ice. These bubbles are samples of the atmosphere as it was when the ice formed, and by analysing them researchers can measure how much carbon dioxide the air contained thousands of years ago. The ice itself also holds clues: the chemical make-up of the frozen water reveals roughly how cold it was when the snow fell.

In places where a lot of snow falls each year, the layers can be counted much like tree rings. Deeper down, however, the weight of the ice squeezes the layers so thin that they can no longer be told apart, and other methods must be used to date them.

Ice cores have shown that carbon dioxide levels and temperature have risen and fallen together over hundreds of thousands of years, a finding that has become central to our understanding of the climate.`,
    questions: [
      ['What do the air bubbles in ice cores allow scientists to measure?', 'The amount of carbon dioxide in the atmosphere long ago.', 'How much snow fell in a single year.', 'The age of the ice sheet as a whole.', 'How quickly the ice is melting today.', 1,
        'Second paragraph: the bubbles are samples of the old atmosphere, so researchers can measure how much carbon dioxide it contained.'],
      ['Why can the layers not be counted deep down in the ice?', 'They have been squeezed too thin to tell apart.', 'Too little snow fell in the distant past.', 'The air bubbles have escaped from the deepest and oldest ice.', 'The ice there has melted and frozen again.', 2,
        'Third paragraph: the weight of the ice squeezes the layers so thin that they can no longer be told apart.'],
      ['What does the text present as an important result of ice-core research?', 'Carbon dioxide and temperature have changed together over very long periods.', 'Snow in Antarctica has never melted.', 'Tree rings are more reliable than ice cores.', 'Temperatures in the distant past were always much lower than they are today, everywhere.', 2,
        'Last paragraph: carbon dioxide levels and temperature "have risen and fallen together over hundreds of thousands of years".'],
    ],
  },
  {
    id: 'elf-queues',
    lang: 'en',
    since: '2026-12-06',
    title: 'Why waiting feels so long',
    text: `Ten minutes in a queue can feel like an eternity, while ten minutes spent chatting with a friend passes in a flash. Researchers who study waiting have found that how long a wait feels often matters more to people than how long it actually is.

Several factors seem to make waiting feel longer. Time spent doing nothing drags more than time that is filled with something to look at or do. Waits that are uncertain, where people have no idea how long they will have to stand there, feel longer than waits of a known length. And waits that seem unfair, for instance when someone who arrived later is served first, cause particular irritation.

Businesses have used these findings in various ways. A frequently told story concerns an office building where tenants complained about slow lifts. Instead of installing faster lifts, the owners put up mirrors next to the doors. People spent the time looking at themselves, and the complaints reportedly stopped. Whether or not the story is true, the idea behind it is widely applied: screens showing the expected waiting time, or a single shared queue in place of several separate ones, are now common.

Such tricks have limits, though. If a wait is truly too long, no mirror will make customers happy for very long.`,
    questions: [
      ['Which kind of wait is said to feel longer?', 'One where people do not know how long it will last.', 'One where people talk to a friend.', 'One where the queue is shared by everyone.', 'One that lasts exactly ten minutes.', 1,
        'Second paragraph: uncertain waits, where people have no idea how long they will stand there, feel longer than waits of a known length.'],
      ['Why does the writer add "Whether or not the story is true"?', 'To show that the story may not be accurate, even though its idea is used.', 'To prove that the mirrors did not work.', 'To suggest that the lifts were actually fast.', 'To show that the tenants in the building were lying about how slow the lifts were.', 3,
        'Third paragraph: the story is "frequently told" and the complaints "reportedly" stopped, so the writer does not vouch for it, only for the idea behind it.'],
      ['What is the main point of the last paragraph?', 'Making a wait feel shorter cannot make up for a wait that is far too long.', 'Mirrors are the most effective way to calm customers.', 'Businesses should stop trying to shorten waiting times and use mirrors and screens instead.', 'Customers prefer long waits to uncertain ones.', 2,
        'Last paragraph: "If a wait is truly too long, no mirror will make customers happy for very long."'],
    ],
  },
  {
    id: 'elf-foxes',
    lang: 'en',
    since: '2026-12-06',
    title: 'Foxes in the city',
    text: `The red fox is usually thought of as a creature of fields and forests, but in many European cities it has become a familiar neighbour. Foxes cross car parks at dusk, sleep under garden sheds and raise their cubs in railway embankments. In some suburbs there are more foxes per square kilometre than in the surrounding countryside.

One reason for their success is that they are not fussy eaters. In the countryside foxes mostly hunt small rodents, but in towns they eat almost anything: birds, insects, fallen fruit and leftovers from bins or from people who feed them deliberately. This variety of food means that a city fox often needs a much smaller territory than its rural relatives.

Living among people seems to have changed their behaviour. Studies suggest that urban foxes are bolder and approach unfamiliar objects more readily than foxes in the countryside. Researchers are still debating whether this is something each fox learns during its life or whether city populations have gradually become different over many generations.

Not everyone is pleased with the new neighbours. Some residents complain about noise at night or holes dug in lawns. Others enjoy seeing a wild animal close to home. Experts generally advise against feeding foxes, as it can make them too dependent on people.`,
    questions: [
      ['Why can a city fox often manage with a smaller territory?', 'It has access to many different kinds of food.', 'It is bolder than foxes in the countryside.', 'It mostly hunts small rodents.', 'There are fewer foxes in cities.', 2,
        'Second paragraph: the variety of food in towns means that a city fox often needs a much smaller territory.'],
      ['What are researchers still unsure about?', 'Whether the boldness of urban foxes is learned or has developed over generations.', 'Whether urban foxes eat more rodents than foxes living in the surrounding countryside do.', 'Whether foxes eat food from bins.', 'Whether foxes live in European cities at all.', 3,
        'Third paragraph: researchers debate whether the behaviour is learned by each fox or has developed in city populations over many generations.'],
      ['What do experts recommend, according to the text?', 'That people should not feed foxes.', 'That foxes should be moved to the countryside.', 'That gardens should be fenced off.', 'That people should leave food out in winter.', 1,
        'Last paragraph: experts generally advise against feeding foxes, as it can make them too dependent on people.'],
    ],
  },
  {
    id: 'elf-repair',
    lang: 'en',
    since: '2026-12-06',
    title: 'Fixing things together',
    text: `On a Saturday afternoon in a community hall, a retired electrician bends over a broken toaster while its owner watches. At the next table, a volunteer is sewing a torn jacket. This is a repair café, a meeting where people bring broken belongings and fix them with the help of volunteers. The idea began in the Netherlands in 2009 and has since spread to many countries.

The organisers stress that the point is not simply to provide free repairs. Visitors are expected to take part in the work, and many leave having learnt how to open a device or replace a part. The hope is that they will feel more confident about mending things themselves next time, instead of throwing them away.

Volunteers often report the same obstacles. Some products are glued together so that they cannot be opened without being damaged. Spare parts can be hard to find or cost almost as much as a new product. And for some electronic devices, the necessary instructions are not available to the public.

Such experiences have fed into a wider debate about a so-called right to repair. Its supporters want manufacturers to design products that can be taken apart and to make spare parts and manuals available. Manufacturers have sometimes objected, arguing for example that untrained repairs may be unsafe.`,
    questions: [
      ['According to the organisers, what is an important aim of repair cafés?', 'To help visitors learn to repair things themselves.', 'To offer free repairs so that people do not need to do anything.', 'To sell spare parts more cheaply.', 'To train volunteers to become electricians.', 2,
        'Second paragraph: the point is not simply free repairs; visitors take part and should feel more confident about mending things themselves.'],
      ['Which obstacle do volunteers mention?', 'Some products cannot be opened without being damaged.', 'Visitors refuse to take part in the work.', 'There are too few broken items brought in for the volunteers to repair.', 'Manufacturers forbid repair cafés.', 1,
        'Third paragraph: some products are glued together so that they cannot be opened without damage.'],
      ['What argument have manufacturers sometimes used against the right to repair?', 'That repairs by untrained people may be unsafe.', 'That spare parts are already easy to find.', 'That repair cafés take customers from shops.', 'That products are already designed to be taken apart.', 2,
        'Last paragraph: manufacturers have argued, for example, that untrained repairs may be unsafe.'],
    ],
  },
  {
    id: 'elf-notes',
    lang: 'en',
    since: '2026-12-06',
    title: 'Pen or keyboard?',
    text: `Students who take notes on a laptop can usually write far more than those who use pen and paper. It might seem obvious, then, that the laptop is the better tool. Some researchers, however, have argued the opposite.

Their reasoning is that speed can be a disadvantage. A fast typist can record a lecture almost word for word without really thinking about what is being said. Someone writing by hand cannot keep up, and is therefore forced to choose what matters and to put it in their own words. According to this view, that extra mental effort helps the material stick.

A widely discussed study from 2014 seemed to support the idea: students who had taken notes by hand did better on questions that required understanding, not just remembering facts. The study received a great deal of attention. Later attempts to repeat it, however, have produced mixed results, and some found little or no difference between the two groups.

What many researchers now emphasise is that the method of note-taking may matter less than how it is used. A student who types but summarises in their own words may learn just as well as one who writes by hand. Laptops do bring one clear risk, though: the temptation to check messages or browse during the lecture.`,
    questions: [
      ['Why could writing by hand help learning, according to some researchers?', 'It forces the writer to select and rephrase what is important.', 'It allows the writer to record more of what is said during the lecture.', 'It makes it easier to check facts afterwards.', 'It is less tiring than typing.', 2,
        'Second paragraph: someone writing by hand cannot keep up and must choose what matters and use their own words, which helps the material stick.'],
      ['What does the text say about the 2014 study?', 'Later studies have not clearly confirmed its result.', 'It showed that laptops are better for understanding.', 'It has been proven wrong by all later research.', 'It received very little attention when it was first published.', 3,
        'Third paragraph: later attempts to repeat it produced mixed results, and some found little or no difference. "All" later research is too strong.'],
      ['Which conclusion is closest to what many researchers now believe?', 'How notes are taken may matter more than the tool used.', 'Students should always take notes by hand rather than on a laptop.', 'Laptops should be banned from lectures.', 'Taking notes has no effect on learning.', 2,
        'Last paragraph: the method "may matter less than how it is used"; typing and summarising in one\'s own words may work just as well.'],
    ],
  },
  {
    id: 'elf-salt',
    lang: 'en',
    since: '2026-12-06',
    title: 'Worth its salt',
    text: `Today salt is so cheap that it is easy to forget how valuable it once was. Before refrigerators, salting was one of the few reliable ways to keep meat and fish from spoiling. Salt draws water out of food, and without water most of the bacteria that cause decay cannot grow. A community with access to salt could store food for the winter or send it on long journeys.

Because salt was so useful, it was also a source of wealth and power. Trade routes were built to carry it from coastal salt works and inland mines, and many rulers taxed it heavily. Since everyone needed salt, a tax on it was difficult to avoid, which made it a dependable source of income for the state but a heavy burden for the poor.

The importance of salt has left traces in language. It is often claimed that Roman soldiers were paid in salt and that this is where the word "salary" comes from. Historians point out that there is little evidence for such payments. The word does seem to be related to the Latin word for salt, but exactly how remains uncertain.

Salt lost much of its value in the twentieth century, as new methods of extraction made it cheap and freezers took over the job of preserving food.`,
    questions: [
      ['How does salt help to preserve food, according to the text?', 'It removes the water that most bacteria need.', 'It kills all bacteria instantly.', 'It keeps food cold.', 'It improves the taste of food that has already started to spoil.', 2,
        'First paragraph: salt draws water out of food, and without water most of the bacteria that cause decay cannot grow.'],
      ['Why was a tax on salt a heavy burden for the poor?', 'Everyone needed salt, so the tax could hardly be avoided.', 'Only poor people bought salt.', 'The poor had to transport the salt from the mines and salt works themselves.', 'Salt was taxed more heavily in poor areas.', 2,
        'Second paragraph: since everyone needed salt, the tax was difficult to avoid, which made it a heavy burden for the poor.'],
      ['What does the text say about the claim that Roman soldiers were paid in salt?', 'There is little evidence for it, although "salary" seems linked to salt.', 'It is the proven origin of the word "salary".', 'It is false, and the word "salary" has nothing at all to do with the Latin word for salt.', 'It explains why salt was taxed so heavily.', 4,
        'Third paragraph: there is "little evidence for such payments", but the word "does seem to be related" to the Latin word for salt.'],
    ],
  },
  // ---------------- Tillagda 2026-12-11 (since: inte i pussel före 2026-12-12) ----------------
  {
    id: 'elf-sand',
    lang: 'en',
    since: '2026-12-12',
    title: 'Running out of sand',
    text: `Sand seems like one of the most plentiful materials on Earth. Yet in recent years, several reports have warned that the world could face a shortage of it. The reason is that not all sand is equally useful.

Most of the sand that people use goes into concrete, glass and the building of new land along coasts. For concrete, builders need grains with sharp edges that lock together. Such sand is mostly taken from rivers, lakes and the sea floor. Desert sand, by contrast, has been blown around by the wind for so long that its grains have become smooth and round, and engineers generally consider it poorly suited to ordinary concrete.

As cities have grown, the demand for suitable sand has risen sharply. In some places, digging in rivers has been so intense that riverbanks have collapsed and the habitats of fish and birds have been damaged. Because sand is cheap and heavy, it is usually taken from as close to the building site as possible, which means that the damage is often local.

Possible solutions include recycling crushed concrete from demolished buildings and developing methods to make desert sand usable. So far, however, neither has come close to replacing sand dug from rivers and seas.`,
    questions: [
      ['Why is desert sand generally not used for ordinary concrete?', 'Its grains are too smooth and round.', 'It is more expensive than river sand, which is cheaper to dig up.', 'It contains too much salt.', 'Its grains have sharp edges that do not lock together.', 1,
        'Second paragraph: desert grains have become smooth and round, and engineers consider them poorly suited to ordinary concrete.'],
      ['Why is the damage from digging sand often local?', 'Sand is usually taken close to where it is used.', 'Rivers carry the damage away to the sea, where it spreads out over a large area.', 'Only a few countries use sand for building.', 'Desert sand is used in most places instead.', 2,
        'Third paragraph: because sand is cheap and heavy, it is taken as close to the building site as possible, so the damage is often local.'],
      ['What does the last paragraph say about the possible solutions?', 'They have not yet replaced sand from rivers and seas.', 'They have already solved the shortage in most countries around the world.', 'They are more harmful than digging in rivers.', 'They have only been tried with glass.', 2,
        'Last paragraph: "neither has come close to replacing sand dug from rivers and seas".'],
    ],
  },
  {
    id: 'elf-placebo',
    lang: 'en',
    since: '2026-12-12',
    title: 'The power of a sugar pill',
    text: `When new medicines are tested, some patients are usually given a dummy pill that looks exactly like the real one but contains no active ingredient. Neither the patients nor, ideally, the doctors know who receives which. This arrangement exists because of a curious fact: people who take a dummy pill often report feeling better.

This is known as the placebo effect. It seems to be strongest for symptoms that people experience and report themselves, such as pain, nausea or tiredness. It is much weaker, or absent, for things that can be measured directly, like the size of a tumour or the level of sugar in the blood. Part of the improvement may also have nothing to do with the pill. Many illnesses get better on their own, and patients who join a study often receive more attention than usual.

Even the appearance of a treatment can matter. In some studies, people rated an expensive-looking pill as more effective than an identical cheap one.

Surprisingly, a few small studies suggest that placebos can help even when patients are told openly that the pill contains nothing. Researchers are cautious about these findings, however, since the studies have been small and it is hard to rule out that patients simply hoped to feel better.`,
    questions: [
      ['Why are dummy pills used when new medicines are tested?', 'Patients may improve even without an active ingredient.', 'They are cheaper than giving the real medicine to every patient in the study.', 'Doctors want to find out which patients are not telling the truth.', 'The real medicine is often dangerous.', 2,
        'First paragraph: the arrangement exists because people who take a dummy pill often report feeling better.'],
      ['For which kind of problem does the placebo effect seem to be weakest?', 'Things that can be measured directly, such as blood sugar.', 'Pain that the patient reports.', 'Nausea or tiredness that patients describe in their own words.', 'Symptoms that the patients themselves experience.', 2,
        'Second paragraph: the effect is much weaker, or absent, for things that can be measured directly, like the level of sugar in the blood.'],
      ['What does the text say about the studies where patients knew the pill was a placebo?', 'Their results are interesting but should be treated with caution.', 'They prove that placebos only work when patients are deceived about the pill.', 'They were carried out with expensive-looking pills.', 'They involved very large numbers of patients.', 3,
        'Last paragraph: researchers are cautious, since the studies have been small and patients may simply have hoped to feel better.'],
    ],
  },
  {
    id: 'elf-dictionary',
    lang: 'en',
    since: '2026-12-12',
    title: 'Who decides what a word means?',
    text: `Many people think of a dictionary as a rulebook: if a word is not in it, it is not a real word, and if a word is used in a way the dictionary does not describe, it is being used wrongly. Most modern dictionary makers see their work quite differently.

Their aim is to describe how a language is actually used, not to tell people how they ought to use it. Editors collect huge numbers of examples from books, newspapers, websites and recorded speech. A new word is usually added only when it has been used widely, by many different people, over a period of time. A word that is popular for a single summer may never make it in.

This approach means that dictionaries sometimes record uses that many readers dislike. When a common word gradually takes on a new meaning, the dictionary will eventually include it, often with a note saying that some people consider it incorrect. Critics complain that this means giving up any standard at all. Editors reply that a dictionary that ignored how people really speak and write would soon become useless.

Advice about correct usage has not disappeared, however. It is mostly found in style guides, which publishers, newspapers and schools use to decide which forms they prefer.`,
    questions: [
      ['How do most modern dictionary makers see their task?', 'To record how people really use the language.', 'To decide which words are real.', 'To stop words from changing.', 'To collect words from books only.', 1,
        'Second paragraph: their aim is "to describe how a language is actually used, not to tell people how they ought to use it".'],
      ['When is a new word usually added to a dictionary?', 'When many people have used it over some time.', 'As soon as it becomes popular, even for a single summer.', 'When a newspaper or a school asks the editors to include it.', 'When the critics agree that it is correct.', 2,
        'Second paragraph: a word is added only when it has been used widely, by many different people, over a period of time.'],
      ['How do the editors answer their critics?', 'A dictionary that ignored real usage would not be useful.', 'Style guides have already given up on standards.', 'Critics should stop using dictionaries.', 'Every new meaning is first marked as incorrect for several years before it is accepted.', 3,
        'Third paragraph: editors reply that a dictionary that ignored how people really speak and write "would soon become useless".'],
    ],
  },
  {
    id: 'elf-container',
    lang: 'en',
    since: '2026-12-12',
    title: 'The box that changed trade',
    text: `Until the middle of the twentieth century, loading a cargo ship was slow and expensive work. Goods arrived at the port in sacks, barrels and crates of every size, and teams of dock workers carried them on board piece by piece. A ship could spend more time in port being loaded and unloaded than at sea.

In the 1950s, an American trucking businessman tried a different approach. Instead of moving individual goods, he put them in large steel boxes of a standard size that could be lifted straight from a lorry onto a ship by crane. The idea was not completely new, but he and others developed it into a complete system of boxes, cranes, ships and lorries designed to fit together.

The results took years to appear. Ports had to be rebuilt, and many shipping companies and unions resisted the change, since it meant far fewer jobs on the docks. Once the standard box had spread, however, the cost of moving goods across the oceans fell dramatically.

Some economists argue that the container did more to increase world trade than many trade agreements. Cheap transport made it possible to produce parts in one country, assemble them in another and sell the finished product almost anywhere.`,
    questions: [
      ['What does the second paragraph say about the idea of using steel boxes?', 'Similar ideas existed, but it was turned into a complete system.', 'It was completely new, and nobody had thought of it before.', 'It worked only for goods that were moved by lorry.', 'It was accepted at once by all ports and unions, which saw its advantages immediately.', 3,
        'Second paragraph: "The idea was not completely new", but it was developed into a complete system of boxes, cranes, ships and lorries.'],
      ['Why did many unions resist the change?', 'It meant far fewer jobs on the docks.', 'The boxes were too heavy.', 'Ports refused to pay for cranes.', 'The idea was not new.', 1,
        'Third paragraph: unions resisted the change, "since it meant far fewer jobs on the docks".'],
      ['How did cheap transport affect production, according to the last paragraph?', 'Different stages could be carried out in different countries.', 'Products had to be assembled where they were sold.', 'Trade agreements became more important for world trade than ever before.', 'Fewer parts were needed for each product.', 2,
        'Last paragraph: parts could be produced in one country, assembled in another and sold almost anywhere.'],
    ],
  },
  {
    id: 'elf-birdcount',
    lang: 'en',
    since: '2026-12-12',
    title: 'Science from the kitchen window',
    text: `Every winter, thousands of people in several countries spend an hour counting the birds that visit their gardens or local parks, and then report what they have seen. These volunteers are taking part in what is often called citizen science: research in which members of the public help to collect data.

For scientists, the main attraction is scale. No research team could watch gardens across a whole country at the same moment, but thousands of volunteers can. Over the years, such counts have revealed changes that would otherwise have been hard to notice, for example that some once-common species have become rarer, or that certain birds now spend the winter further north than before.

The method has obvious weaknesses. Volunteers differ in skill, and some species are easily confused. People are also more likely to count in gardens where they feed birds, which may not be typical of the wider landscape. Researchers try to deal with these problems by giving clear instructions, asking for photos of unusual sightings and using statistical methods that take such biases into account.

Many participants say that the counting has changed how they see their surroundings. Having learnt to tell species apart, they notice birds they had walked past for years.`,
    questions: [
      ['What is the main advantage of citizen science for researchers, according to the text?', 'Data can be collected over a large area at the same time.', 'Volunteers are better than most professional researchers at spotting rare birds.', 'Volunteers never confuse different species.', 'Birds are easier to count in winter.', 1,
        'Second paragraph: the main attraction is scale; thousands of volunteers can watch gardens across a whole country at the same moment.'],
      ['Why might counts from gardens give a misleading picture?', 'Gardens where birds are fed may differ from other places.', 'Volunteers only count the birds they like best.', 'Birds avoid gardens in winter and spend that season in the countryside instead.', 'Photos of unusual birds are not accepted.', 2,
        'Third paragraph: people often count in gardens where they feed birds, which may not be typical of the wider landscape.'],
      ['What does the last paragraph suggest about taking part?', 'It can make people more aware of the birds around them.', 'It mainly attracts experts.', 'It makes people want to become professional scientists.', 'It is too difficult for most people.', 2,
        'Last paragraph: having learnt to tell species apart, participants notice birds they had walked past for years.'],
    ],
  },
  {
    id: 'elf-boredom',
    lang: 'en',
    since: '2026-12-12',
    title: 'In defence of boredom',
    text: `Few people would describe boredom as pleasant. It is the restless feeling of wanting to do something while finding nothing that seems worth doing. Today it may also be rarer than ever: whenever a moment feels empty, a phone offers something to look at.

Some psychologists think that is a pity. They argue that boredom works as a signal, much like hunger. Hunger tells us to look for food; boredom tells us that what we are doing is not satisfying and that we should look for something else. Seen this way, boredom is not a problem in itself but a push towards change.

A few experiments have also suggested that people who first do a dull task, such as copying numbers from a telephone directory, afterwards come up with more ideas in a creative test. These results have only partly been repeated, and nobody claims that boredom automatically makes people creative.

If the signal is always silenced at once, however, it may never lead anywhere. A person who reaches for the phone at every pause may avoid the discomfort, but also the moment in which they might have decided to do something different. That, the psychologists say, is a reason to let boredom last a little longer before escaping it.`,
    questions: [
      ['Why do some psychologists compare boredom with hunger?', 'Both are signals that push us to look for something.', 'Both are unpleasant feelings that should be removed as quickly as possible.', 'Both become rarer when people use their phones.', 'Both make people more creative.', 2,
        'Second paragraph: hunger tells us to look for food, and boredom tells us to look for something else; both work as signals.'],
      ['What does the text say about the experiments with dull tasks?', 'They suggest a link to creativity, but the results are uncertain.', 'They prove that boredom always makes people creative.', 'They show that phones make people less creative.', 'They used copying tasks only, so they say nothing at all about creativity.', 3,
        'Third paragraph: the results "have only partly been repeated", and nobody claims that boredom automatically makes people creative.'],
      ['What advice does the last paragraph imply?', 'Do not always escape boredom immediately.', 'Always keep busy.', 'Use the phone to find new ideas.', 'Stop doing dull tasks.', 2,
        'Last paragraph: the psychologists see it as a reason "to let boredom last a little longer before escaping it".'],
    ],
  },
  // ---------------- Tillagda 2026-12-12 (since: inte i pussel före 2026-12-13) ----------------
  {
    id: 'las-allemansratt',
    lang: 'sv',
    since: '2026-12-13',
    title: 'Rätten att gå på någon annans mark',
    text: `I Sverige får man vandra i skogen, plocka bär och svamp och tälta en natt även på mark som någon annan äger. Den här friheten kallas allemansrätten. Många tror att den är en gammal lag, men så är det inte. Allemansrätten har vuxit fram som en sedvänja, och det finns ingen enskild lag som räknar upp exakt vad man får och inte får göra. I stället nämns den i grundlagen, medan gränserna framgår av andra lagar och av domstolarnas beslut.

Friheten är förenad med ansvar. Den sammanfattas ofta med orden "inte störa, inte förstöra". Man får inte gå över en tomt nära ett bostadshus, inte skada växande träd och inte lämna skräp efter sig. Den som vill stanna längre än någon natt på samma plats bör fråga markägaren.

Under senare år har allemansrätten blivit omdiskuterad. Företag som ordnar paddling, ridning och klättring tar ibland med sig stora grupper till samma platser. Markägare har klagat på slitage och nedskräpning och undrar varför andra ska få tjäna pengar på deras mark. Frågan om hur långt allemansrätten sträcker sig för sådan verksamhet har prövats i domstol, men något enkelt svar finns inte.

Samtidigt påpekar många att allemansrätten bygger på att de flesta sköter sig. Om missbruket ökar kan det leda till krav på hårdare regler, och då riskerar alla att förlora en del av friheten.`,
    questions: [
      ['Vad säger texten om allemansrätten och lagen?', 'Den nämns i grundlagen, men ingen enskild lag räknar upp vad som gäller.', 'Den infördes som en ny lag för några årtionden sedan.', 'Den gäller bara på mark som staten äger.', 'Den är en gammal lag som räknar upp allt i detalj.', 2,
        'Första stycket: allemansrätten har vuxit fram som en sedvänja och nämns i grundlagen, men ingen enskild lag räknar upp vad man får göra.'],
      ['Vad bör man enligt texten göra om man vill tälta flera nätter på samma plats?', 'Fråga markägaren.', 'Välja en plats nära ett bostadshus.', 'Anmäla det till kommunen.', 'Ingenting, eftersom allemansrätten gäller så länge man inte lämnar skräp efter sig.', 1,
        'Andra stycket: den som vill stanna längre än någon natt på samma plats bör fråga markägaren.'],
      ['Varför kan missbruk av allemansrätten drabba alla enligt texten?', 'Det kan leda till hårdare regler som begränsar friheten.', 'Markägarna får då ta betalt av alla som vandrar.', 'Domstolarna har redan beslutat att friheten ska tas bort.', 'Företagen kan då förbjudas att ordna paddling, ridning och klättring i naturen.', 3,
        'Sista stycket: om missbruket ökar kan det leda till krav på hårdare regler, och då riskerar alla att förlora en del av friheten.'],
    ],
  },
  {
    id: 'las-tvasprak',
    lang: 'sv',
    since: '2026-12-13',
    title: 'Två språk i samma huvud',
    text: `Länge fick föräldrar höra att barn som växer upp med två språk riskerar att bli förvirrade. Rådet var ofta att välja ett språk och hålla sig till det. I dag ser forskningen annorlunda på saken.

Det stämmer att tvåspråkiga barn ibland har ett mindre ordförråd i vart och ett av språken än barn som bara talar ett. Men om man räknar ihop orden i båda språken är skillnaden ofta liten eller obefintlig. Barnet kan alltså lika många ord, men kunskapen är fördelad på två språk. Ett barn kan till exempel kunna orden för köksredskap på det språk som talas hemma och orden för skolämnen på det språk som används i skolan.

Det som en gång tolkades som förvirring, att barnet blandar språken i samma mening, ses i dag oftast som något annat. Även vuxna tvåspråkiga byter språk mitt i en mening, och de gör det sällan slumpmässigt. Bytet följer ofta tydliga mönster och kan användas för att markera känslor eller visa vem man talar till.

Forskare har också undersökt om tvåspråkighet ger andra fördelar, till exempel bättre förmåga att växla mellan olika uppgifter. Här är resultaten motstridiga. Vissa studier har funnit sådana fördelar, medan andra, ofta större, studier inte har gjort det.`,
    questions: [
      ['Hur förklarar texten att tvåspråkiga barn kan ha ett mindre ordförråd i varje språk?', 'Orden är fördelade mellan två språk.', 'Barnen lär sig ord långsammare än andra barn.', 'Barnen blir förvirrade av att höra två språk.', 'Föräldrarna talar oftast för lite med barnen i hemmet.', 2,
        'Andra stycket: räknar man ihop orden i båda språken är skillnaden liten eller obefintlig – kunskapen är fördelad på två språk.'],
      ['Hur ser forskningen i dag på att barn blandar språken i samma mening?', 'Som något normalt som ofta följer mönster.', 'Som ett tecken på att barnet är förvirrat.', 'Som något som bara förekommer hos små barn.', 'Som en ovana som bör rättas så att barnet lär sig hålla isär språken.', 2,
        'Tredje stycket: även vuxna tvåspråkiga byter språk mitt i en mening, och bytet följer ofta tydliga mönster.'],
      ['Vad säger texten om tvåspråkighet och förmågan att växla mellan uppgifter?', 'Studierna har kommit till olika resultat.', 'Tvåspråkiga är tydligt bättre på det.', 'De största studierna har visat en tydlig fördel för tvåspråkiga.', 'Det har aldrig undersökts.', 3,
        'Sista stycket: resultaten är motstridiga – vissa studier har funnit fördelar, andra, ofta större, studier har inte gjort det.'],
    ],
  },
  {
    id: 'las-skogsbrand',
    lang: 'sv',
    since: '2026-12-13',
    title: 'Skogen som behöver brinna',
    text: `Skogsbränder förknippas med förstörelse, och det är inte konstigt. En stor brand kan hota hus och människor och förstöra virke värt miljoner. Ändå är elden en naturlig del av den svenska skogens historia. Innan människan började släcka bränder effektivt brann en del av skogen med jämna mellanrum, ofta efter blixtnedslag.

Många arter är anpassade till detta. Tallen har tjock bark som skyddar stammen, så att äldre träd ofta överlever en brand som bara bränner marken. Vissa skalbaggar söker sig till och med till nyss brända områden, eftersom deras larver utvecklas i nyligen döda träd. När bränderna blev ovanliga blev också de här arterna sällsynta, och flera av dem är i dag hotade.

Därför bränner man i dag ibland skog med avsikt, så kallad naturvårdsbränning. Bränningen görs under noga kontrollerade former, när vädret är lämpligt och med personal och utrustning på plats. Målet är inte att skapa så stora bränder som möjligt, utan att återskapa de miljöer som bränderna tidigare gav upphov till.

Metoden har kritiker. Röken kan störa dem som bor i närheten, och det finns alltid en liten risk att elden sprider sig. Förespråkarna menar att risken är liten jämfört med nyttan, och att alternativet är att vissa arter försvinner helt.`,
    questions: [
      ['Varför överlever äldre tallar ofta en brand enligt texten?', 'De har tjock bark som skyddar stammen.', 'De står oftast så glest att elden inte når fram till dem.', 'De växer bara där det sällan blixtrar.', 'Skalbaggar skyddar dem mot elden.', 1,
        'Andra stycket: tallen har tjock bark som skyddar stammen, så äldre träd överlever ofta en brand som bara bränner marken.'],
      ['Varför har vissa skalbaggar blivit sällsynta?', 'Det finns färre nyss brända områden.', 'Naturvårdsbränningarna har förstört deras larver.', 'De dör när tallarnas bark brinner.', 'De har inte kunnat anpassa sig till att skogen ofta brann efter blixtnedslag.', 2,
        'Andra stycket: skalbaggarna söker sig till nyss brända områden; när bränderna blev ovanliga blev arterna sällsynta.'],
      ['Vad är syftet med naturvårdsbränning enligt texten?', 'Att återskapa miljöer som bränder tidigare skapade.', 'Att skapa så stora bränder som möjligt.', 'Att ta fram virke som kan säljas efter branden.', 'Att öva personalen i att släcka bränder.', 2,
        'Tredje stycket: målet är "att återskapa de miljöer som bränderna tidigare gav upphov till", inte att skapa stora bränder.'],
    ],
  },
  {
    id: 'las-koer',
    lang: 'sv',
    since: '2026-12-13',
    title: 'Varför kön känns längre än den är',
    text: `Den som har stått i kö vet att tio minuter kan kännas som en evighet. Forskare som studerar väntan har funnit att upplevelsen ofta har mindre att göra med hur lång tid det faktiskt tar än med hur väntan är ordnad.

En iakttagelse är att sysslolös tid känns längre än tid då man har något att göra. Ett ofta återberättat exempel handlar om ett hotell där gästerna klagade på att hissarna var långsamma. I stället för att bygga om hissarna satte man upp speglar vid dem. Klagomålen minskade, trots att väntetiden var densamma. Gästerna hade fått något att titta på.

Osäker väntan känns också längre än väntan vars längd man känner till. Därför visar många busshållplatser och vårdcentraler i dag hur lång tid det är kvar. Även ett besked om att väntan blir lång kan göra den lättare att stå ut med, eftersom man kan planera efter det.

Slutligen spelar rättvisa en stor roll. Många blir mer irriterade av att se någon som kom senare bli betjänad först än av att vänta några minuter extra. Det är ett skäl till att vissa butiker har gått över från flera köer, en framför varje kassa, till en enda gemensam kö. Den gemensamma kön är inte alltid snabbare för den enskilda kunden, men ingen behöver se grannkön röra sig fortare.`,
    questions: [
      ['Varför minskade klagomålen på hotellet enligt texten?', 'Gästerna fick något att göra medan de väntade.', 'Hissarna blev snabbare efter ombyggnaden.', 'Väntetiden blev kortare.', 'Gästerna kunde se hur lång tid det var kvar tills hissen skulle komma.', 1,
        'Andra stycket: speglarna gav gästerna något att titta på. Väntetiden var densamma, och hissarna byggdes inte om.'],
      ['Varför kan ett besked om lång väntan göra den lättare enligt texten?', 'Man kan planera efter det.', 'Väntan blir då kortare.', 'Man blir betjänad före andra.', 'Man slipper stå i den gemensamma kön tillsammans med alla andra kunder.', 2,
        'Tredje stycket: ett besked om att väntan blir lång kan göra den lättare, "eftersom man kan planera efter det".'],
      ['Vilken fördel med en gemensam kö lyfter texten fram?', 'Ingen behöver se en annan kö gå snabbare.', 'Varje kund kommer alltid fram snabbare.', 'Butiken behöver färre kassor.', 'Kunderna kan se exakt hur lång tid det är kvar tills det blir deras tur.', 3,
        'Sista stycket: den gemensamma kön är inte alltid snabbare, "men ingen behöver se grannkön röra sig fortare".'],
    ],
  },
  {
    id: 'las-kalender',
    lang: 'sv',
    since: '2026-12-13',
    title: 'Året då februari fick 30 dagar',
    text: `De flesta länder i Europa använde länge den julianska kalendern. Den hade ett litet fel: kalenderåret var några minuter längre än det verkliga solåret. Felet var obetydligt från år till år men växte med tiden, och på 1500-talet låg kalendern omkring tio dagar efter årstiderna. Därför infördes den gregorianska kalendern, som rättade felet genom att stryka ett antal dagar och ändra reglerna för skottår.

Sverige valde en egen väg. I stället för att stryka alla dagar på en gång skulle övergången ske långsamt: under fyrtio år skulle man hoppa över alla skottdagar, så att kalendern steg för steg kom ikapp. Planen började år 1700, då skottdagen ströks. Men de följande skottdagarna, 1704 och 1708, togs inte bort, möjligen därför att landet var upptaget av krig.

Resultatet blev att Sverige hade en kalender som inte stämde med någon annans. Den låg en dag före den julianska och tio dagar efter den gregorianska. För att komma ur det läget beslöt man att återgå till den julianska kalendern. År 1712 lades därför en extra skottdag till, och februari det året fick 30 dagar.

Först 1753 gick Sverige över till den gregorianska kalendern, och då gjordes det på det vanliga sättet: elva dagar ströks på en gång.`,
    questions: [
      ['Hur skulle Sverige enligt den första planen gå över till den nya kalendern?', 'Genom att hoppa över skottdagarna under en lång period.', 'Genom att stryka elva dagar på en gång år 1700.', 'Genom att lägga till en extra dag i februari.', 'Genom att göra varje år några minuter kortare än det verkliga solåret.', 2,
        'Andra stycket: under fyrtio år skulle man hoppa över alla skottdagar, så att kalendern steg för steg kom ikapp.'],
      ['Varför fick februari 30 dagar år 1712?', 'Sverige ville återgå till den julianska kalendern.', 'Man ville ta igen skottdagarna 1704 och 1708, som hade strukits.', 'Det var ett vanligt skottår enligt den gregorianska kalendern.', 'Kriget gjorde att man glömde att stryka dagen.', 3,
        'Tredje stycket: för att komma ur läget beslöt man att återgå till den julianska kalendern, och därför lades en extra skottdag till 1712. Skottdagarna 1704 och 1708 hade inte strukits.'],
      ['Vilket påstående om Sveriges kalender mellan 1700 och 1712 stämmer med texten?', 'Den skilde sig från både den julianska och den gregorianska.', 'Den stämde med den julianska kalendern.', 'Den låg tio dagar före den gregorianska kalendern.', 'Den var densamma som i resten av Europa.', 3,
        'Tredje stycket: kalendern låg en dag före den julianska och tio dagar efter den gregorianska, så den stämde inte med någon annans.'],
    ],
  },
  {
    id: 'las-pant',
    lang: 'sv',
    since: '2026-12-13',
    title: 'Burken som kommer tillbaka',
    text: `I många länder hamnar tomma burkar och flaskor i soporna eller i naturen. I Sverige lämnas de flesta tillbaka. Förklaringen är till stor del pantsystemet, som för aluminiumburkar infördes på 1980-talet och senare utvidgades till plastflaskor.

Idén är enkel. När man köper en dryck betalar man en liten extra summa, panten, som man får tillbaka när förpackningen lämnas in. Pengarna gör att det lönar sig att ta vara på burken. Även om man själv inte bryr sig om att panta finns det ofta någon annan som gör det: burkar som lämnas på en parkbänk brukar inte bli liggande länge.

Ett pantsystem gör också att materialet blir renare. Burkar som samlas in för sig, i stället för att blandas med annat avfall, går att smälta ned och göra nya burkar av. På så sätt kan samma aluminium användas om och om igen, och det krävs mycket mindre energi än att framställa nytt.

Systemet har ändå begränsningar. Det omfattar främst förpackningar för drycker, medan till exempel plastförpackningar för mat inte har pant. Dessutom kräver systemet att butikerna tar emot förpackningarna, något som kostar plats och personaltid. Några forskare har därför föreslagit att pant ska prövas för fler sorters förpackningar, medan andra menar att det blir för krångligt för både konsumenter och butiker.`,
    questions: [
      ['Varför blir burkar som lämnas på en parkbänk sällan liggande länge enligt texten?', 'Någon annan tar dem för att få panten.', 'Kommunen samlar in dem varje dag.', 'De flesta bryr sig om miljön och plockar upp skräp som andra har lämnat.', 'Butikerna betalar extra för burkar som hittas ute.', 1,
        'Andra stycket: pengarna gör att det lönar sig att ta vara på burken, så även om ägaren inte pantar gör ofta någon annan det.'],
      ['Vilken fördel med att samla in burkar för sig nämns i texten?', 'Materialet blir renare och kan bli nya burkar.', 'Burkarna blir billigare att köpa.', 'Butikerna slipper ta emot dem.', 'Aluminiumet kan bli matförpackningar.', 2,
        'Tredje stycket: burkar som samlas in för sig blir renare och går att smälta ned och göra nya burkar av.'],
      ['Vilken invändning mot pant på fler sorters förpackningar tar texten upp?', 'Att det skulle bli för krångligt.', 'Att drycker skulle bli dyrare att köpa.', 'Att materialet skulle bli smutsigare.', 'Att färre skulle lämna tillbaka sina burkar och flaskor.', 3,
        'Sista stycket: några menar att det "blir för krångligt för både konsumenter och butiker".'],
    ],
  },
  // ---------------- Tillagda 2026-12-16 (since: inte i pussel före 2026-12-17) ----------------
  {
    id: 'elf-lighthouses',
    lang: 'en',
    since: '2026-12-17',
    title: 'The last lighthouse keepers',
    text: `For centuries, lighthouses depended on people. A keeper, often living with a family in a small house beside the tower, had to light the lamp every evening, keep the glass clean and make sure that the light never went out during the night. In bad weather this could mean climbing the stairs many times before dawn.

During the twentieth century, this way of life gradually disappeared. Electric lamps that switched on by themselves, and later systems that could be checked from far away, meant that a lighthouse could run for months without anyone on site. Keeping staff at remote stations was expensive, and one by one the keepers were withdrawn.

Today, satellite navigation tells ships exactly where they are, and some people ask whether lighthouses are needed at all. Most authorities still keep them running. Electronic systems can fail, and a light on the coast is something sailors can check with their own eyes.

Many of the old keepers' houses have found new uses. Some have become museums or holiday homes, and a few are rented out to people who want to experience, for a weekend, the isolation that the keepers lived with all year.`,
    questions: [
      ['Why were the lighthouse keepers gradually withdrawn?', 'Automatic lights made them unnecessary, and staff were costly.', 'The keepers refused to live at remote stations.', 'Most keepers preferred to move to the cities, where the work was easier and better paid.', 'The lamps had become too dangerous for people to handle.', 1,
        'Second paragraph: lamps that switched on by themselves meant a lighthouse could run without anyone on site, and keeping staff at remote stations was expensive.'],
      ['Why do most authorities still keep lighthouses running?', 'Electronic systems are not always reliable.', 'Ships are not allowed to use satellite navigation near the coast.', 'Lighthouses are cheaper to run than electronic systems.', 'Tourists want to visit them, and the income pays for the lamps and the repairs.', 2,
        'Third paragraph: "Electronic systems can fail", and sailors can check a light on the coast with their own eyes.'],
      ['What does the last paragraph say about the old keepers\' houses?', 'Some are now used by visitors.', 'Most of them have been torn down.', 'Keepers still live in them all year round.', 'They are rented only to former keepers and their families, who know the buildings well.', 1,
        'Last paragraph: some have become museums or holiday homes, and some are rented out for weekends.'],
    ],
  },
  {
    id: 'elf-maps',
    lang: 'en',
    since: '2026-12-17',
    title: 'Why Greenland looks so big',
    text: `On many world maps, Greenland appears roughly as large as Africa. In reality, Africa is about fourteen times larger. The reason is not a mistake by the mapmaker but a problem that no flat map can avoid.

The Earth is close to a sphere, and the surface of a sphere cannot be flattened without being stretched or torn somewhere. Every flat map therefore has to give something up. Some maps keep the shapes of small areas correct but distort sizes; others show sizes correctly but bend shapes, especially near the edges.

The map that makes Greenland look so large was designed in the sixteenth century for sailors. Its great advantage is that a line of constant compass direction appears as a straight line, which made it easy to plan a course. The price is that areas far from the equator are stretched more and more, which is why Greenland, northern Canada and Russia look enormous.

Because this map became so common in schools and later on websites, some critics argue that it has given many people a distorted picture of the world. Others reply that the problem is not the map itself but using it for something it was never meant to do.`,
    questions: [
      ['According to the text, why does Greenland look so large on many maps?', 'The map stretches areas that lie far from the equator.', 'The mapmaker measured Greenland incorrectly.', 'Greenland\'s ice makes the island look bigger than it really is when seen from the air.', 'Africa is drawn too small on purpose.', 1,
        'Third paragraph: areas far from the equator are stretched more and more, which is why Greenland looks enormous.'],
      ['What was the main advantage of the sixteenth-century map?', 'It made it easy for sailors to plan a course.', 'It showed the sizes of all countries correctly.', 'It was the first map to include Greenland.', 'It could be printed on smaller sheets of paper than earlier maps, which saved money.', 2,
        'Third paragraph: a line of constant compass direction appears as a straight line, "which made it easy to plan a course".'],
      ['How do some people answer the critics?', 'The map works well for its original purpose.', 'Schools have already stopped using the map.', 'Greenland really is about as large as Africa.', 'Every map should show sizes correctly, even if shapes become bent near the edges.', 3,
        'Last paragraph: others reply that the problem is "using it for something it was never meant to do", not the map itself.'],
    ],
  },
  {
    id: 'elf-defaults',
    lang: 'en',
    since: '2026-12-17',
    title: 'The power of doing nothing',
    text: `When people are asked to make a choice, the option that applies if they do nothing, the default, has a surprisingly strong influence. Imagine a company where new employees are automatically placed in a pension savings plan but can leave it by filling in a short form. In such companies, far more people end up saving than in companies where employees must fill in a form to join, even though the plan is exactly the same.

Researchers have suggested several explanations. Making an active choice takes effort, and many people put it off. Some see the default as a quiet recommendation: if the employer has chosen it, it is probably sensible. Others simply do not notice that there is a choice at all.

Because defaults work so well, governments and companies have started to use them on purpose, for example to make paperless bills or energy-saving settings the standard. Supporters say that this helps people do what they would want to do anyway, while leaving them free to choose differently.

Critics are less enthusiastic. They point out that whoever sets the default is making a decision on behalf of others, and that the same technique can just as easily be used to push people towards choices that benefit a company rather than themselves.`,
    questions: [
      ['What does the pension example show?', 'What happens if people do nothing affects their choices.', 'Most employees prefer not to save for a pension.', 'Plans that employees must join are better than automatic ones.', 'The form for leaving a plan was hard to understand and took a long time to fill in.', 2,
        'First paragraph: far more people save when they are placed in the plan automatically, even though the plan is exactly the same.'],
      ['Which explanation for the effect of defaults is mentioned in the text?', 'People may see the default as advice.', 'People do not trust their employers.', 'Defaults are always the cheapest option, so people save money by keeping them.', 'People are not allowed to change the default.', 2,
        'Second paragraph: some see the default as "a quiet recommendation".'],
      ['What is the critics\' main concern?', 'Defaults can be used to serve the interests of companies.', 'Defaults rarely change what people actually do.', 'Paperless bills are harder to read than paper ones.', 'People are forced to make far too many active choices every single day of their lives.', 3,
        'Last paragraph: the technique can be used to push people towards choices that benefit a company rather than themselves.'],
    ],
  },
  {
    id: 'elf-beavers',
    lang: 'en',
    since: '2026-12-17',
    title: 'Engineers with teeth',
    text: `By the end of the nineteenth century, beavers had been hunted almost to extinction in Europe, mainly for their fur. In the twentieth century, the few remaining populations were protected, and animals were released in several countries. Today beavers are once again common in many rivers and streams.

Their return has changed the landscape. Beavers build dams of branches and mud that turn streams into ponds and wet meadows. These ponds slow the flow of water, which can reduce flooding further downstream after heavy rain and keep some water in the landscape during dry summers. The still water also creates homes for frogs, insects and birds that would not otherwise be found there.

Not everyone welcomes the animals. A dam can flood farmland, forest or roads, and beavers sometimes cut down trees that landowners want to keep. In some areas, the animals are hunted to keep their numbers down, and in others, people put pipes through the dams so that the water level cannot rise too high.

Scientists who study beavers point out that the problems and the benefits often come from the same behaviour. Whether a dam is seen as a disaster or a gift depends largely on where it happens to be built.`,
    questions: [
      ['How can beaver ponds reduce flooding?', 'They slow down the flow of water.', 'Beavers eat the plants that block rivers.', 'They drain the wet meadows along the streams.', 'They carry water away from farmland and roads into larger rivers further downstream.', 1,
        'Second paragraph: the ponds slow the flow of water, which can reduce flooding further downstream.'],
      ['How do some people stop the water from rising too high?', 'They put pipes through the dams.', 'They release more beavers.', 'They plant trees that beavers do not like to eat along the riverbanks.', 'They build their own dams further downstream.', 1,
        'Third paragraph: people put pipes through the dams so that the water level cannot rise too high.'],
      ['What is the main point of the last paragraph?', 'Whether a dam is good or bad depends on where it is.', 'Beavers do more harm than good.', 'Scientists want more beavers to be hunted.', 'The benefits of beaver dams are greater in dry summers than after heavy rain.', 2,
        'Last paragraph: whether a dam is "a disaster or a gift depends largely on where it happens to be built".'],
    ],
  },
  {
    id: 'elf-colours',
    lang: 'en',
    since: '2026-12-17',
    title: 'Where does blue end?',
    text: `English speakers usually tell blue and green apart without thinking about it. Yet not all languages draw the line in the same place. Some languages use a single basic word that covers both, and speakers add other words when they need to be more precise. Russian, on the other hand, has two common basic words for what English calls blue: one for lighter shades and one for darker ones.

Such differences have made colour a favourite topic for researchers who ask whether language affects thought. If a language has separate words for two shades, do its speakers actually see them differently?

The answer seems to be: a little. In some experiments, people were slightly faster at telling two shades apart when their language gave the shades different names. The effect was small, however, and it weakened when the participants had to remember a string of numbers at the same time. This suggests that people were silently using the words, rather than seeing the colours in a new way.

None of this means that speakers of a language without a separate word for blue cannot see the difference. Everyone with normal vision can. What the language changes, at most, is how quickly and easily the difference is noticed.`,
    questions: [
      ['What does the first paragraph say about Russian?', 'It has two basic words for shades that English calls blue.', 'It has no basic word for green.', 'It uses a single word for blue and green, and speakers add other words to be precise.', 'Its speakers cannot tell light and dark blue apart.', 1,
        'First paragraph: Russian has two common basic words for what English calls blue, one for lighter and one for darker shades.'],
      ['What did the experiments show?', 'Different names made people slightly quicker at telling shades apart.', 'Remembering numbers made people better at telling shades apart.', 'Language had no effect at all on how fast people could tell two shades of a colour apart.', 'The effect of language on colour was large.', 2,
        'Third paragraph: people were slightly faster when their language gave the shades different names, but the effect was small.'],
      ['What does the result with the numbers suggest?', 'People silently used words to tell the shades apart.', 'The colours looked different to each language group.', 'Remembering numbers improves colour vision.', 'Numbers and colours are stored in the same part of the brain, so they disturb each other.', 3,
        'Third paragraph: the effect weakened during the number task, which suggests that people were "silently using the words".'],
    ],
  },
  {
    id: 'elf-thingslibrary',
    lang: 'en',
    since: '2026-12-17',
    title: 'Borrowing a drill',
    text: `An electric drill is often given as an example of something most households own but rarely use. Many drills are said to be used for only a few minutes in their whole lifetime. Whether or not the figure is exact, the point is easy to understand: a lot of the things we buy spend most of their lives in a cupboard.

This is the idea behind so-called libraries of things. Instead of books, they lend out tools, camping equipment, sewing machines, games and other objects that people need only now and then. Some are run by public libraries, others by volunteers or local associations. Members borrow an item for a few days and then return it, just as they would a book.

Supporters see several advantages. Borrowing saves money and space at home, and if fewer items are produced, less material and energy are used. A library of things can also bring neighbours into contact with each other.

Running one is not always easy, however. Items break or are returned dirty, and someone has to check and repair them. Many libraries of things depend on a small group of volunteers, and some have closed when those volunteers ran out of time or energy. The ones that last are often linked to an existing organisation that can provide a room and some paid staff.`,
    questions: [
      ['Why does the text mention the electric drill?', 'To show that many things are owned but rarely used.', 'To prove that drills break after a few minutes.', 'To show that drills are the items borrowed most often.', 'To explain that most households now borrow their tools instead of buying them.', 1,
        'First paragraph: the drill shows that "a lot of the things we buy spend most of their lives in a cupboard".'],
      ['Which advantage of libraries of things is mentioned?', 'They can help neighbours meet.', 'They make new tools cheaper in the shops.', 'They pay members who repair broken items.', 'Members can keep the items they borrow for as long as they like, without paying.', 2,
        'Third paragraph: a library of things "can also bring neighbours into contact with each other".'],
      ['According to the text, which libraries of things tend to last?', 'Those connected to an existing organisation.', 'Those run only by volunteers.', 'Those that lend out the most expensive items.', 'Those where members repair the items themselves before returning them to the library.', 2,
        'Last paragraph: the ones that last are often linked to an existing organisation that can provide a room and paid staff.'],
    ],
  },
  // ---------------- Tillagda 2026-12-17 (since: inte i pussel före 2026-12-18) ----------------
  {
    id: 'las-fjallrav',
    lang: 'sv',
    since: '2026-12-18',
    title: 'Räven på kalfjället',
    text: `Fjällräven är ett av få däggdjur som har levt i Skandinavien ända sedan istiden. Med sin tjocka vinterpäls klarar den en kyla som få andra djur tål. Just pälsen blev dock nästan dess undergång. I början av 1900-talet var skinnen så eftertraktade att jakten nästan utrotade arten. År 1928 blev fjällräven fridlyst i Sverige.

Många väntade sig att stammen skulle återhämta sig när jakten upphörde, men så blev det inte. I flera årtionden låg antalet kvar på en mycket låg nivå. En förklaring är att fjällräven är beroende av smågnagare, framför allt lämlar. Lämlarna blir talrika med några års mellanrum, och det är främst under sådana år som fjällrävarna får många ungar. När lämmelåren uteblev under långa perioder fick rävarna svårt att föröka sig.

En annan förklaring är rödräven. Den har under 1900-talet spridit sig högre upp på fjället, bland annat till platser där det finns mat som människor har lämnat efter sig, som slaktrester och sopor. Rödräven är större och kan ta över fjällrävens lyor och ibland döda dess ungar.

Sedan början av 2000-talet arbetar man därför på flera sätt. Man ställer ut foder i lådor som är byggda så att fjällräven men inte rödräven kommer åt maten, och på vissa platser jagas rödräv. Fjällrävarna har sedan dess blivit fler, men arten räknas fortfarande som hotad.`,
    questions: [
      ['Hur gick det för fjällrävarna efter att de blev fridlysta?', 'De förblev få under lång tid.', 'De ökade snabbt när jakten hade upphört helt.', 'De flyttade längre ned från kalfjället.', 'De försvann från Sverige men kom tillbaka från Norge.', 1,
        'Andra stycket: stammen återhämtade sig inte, och i flera årtionden låg antalet kvar på en mycket låg nivå.'],
      ['Varför är lämlarna viktiga för fjällrävarna enligt texten?', 'Rävarna får flest ungar under år med många lämlar.', 'Lämlarna håller rödrävarna borta från fjällrävens lyor.', 'Lämlarna gräver de lyor som fjällrävarna sedan bor i.', 'Fjällrävarna äter bara lämlar under de kallaste vintrarna.', 2,
        'Andra stycket: det är främst under år med många lämlar som fjällrävarna får många ungar.'],
      ['Vad har rödrävens spridning upp på fjället enligt texten delvis hängt ihop med?', 'Mat som människor har lämnat efter sig.', 'Att fjällrävens päls blev mindre eftertraktad.', 'Att lämlarna har blivit fler på fjället.', 'Fodret i lådorna som ställs ut åt fjällrävarna.', 2,
        'Tredje stycket: rödräven har spridit sig till platser där det finns mat som människor har lämnat, som slaktrester och sopor. Lådorna är byggda så att rödräven inte kommer åt fodret.'],
    ],
  },
  {
    id: 'las-minne',
    lang: 'sv',
    since: '2026-12-18',
    title: 'När minnet hittar på',
    text: `Många tänker på minnet som en inspelning som man kan spola tillbaka. Forskningen ger en annan bild. När vi minns något spelar vi inte upp en kopia, utan bygger upp händelsen på nytt av bitar som har sparats. Det gör att minnen kan förändras utan att vi märker det.

I ett välkänt experiment fick deltagare se en film av en trafikolycka. Efteråt fick de frågan hur fort bilarna körde när de "stötte ihop" eller när de "krockade våldsamt" med varandra. De som fick den senare formuleringen uppskattade farten som högre. En vecka senare var de också mer benägna att minnas krossat glas, trots att det inte fanns något sådant i filmen.

Sådana resultat har betydelse i rättssalen. Ett vittne som är helt säkert på vad hon har sett kan ändå ha fel, och säkerheten växer ofta ju fler gånger hon berättar. Därför rekommenderar forskare att vittnen förhörs så tidigt som möjligt, med öppna frågor som inte antyder något svar.

Det betyder inte att minnet är opålitligt i största allmänhet. Det mesta vi minns stämmer i stora drag. Det är detaljerna, och särskilt detaljer som någon annan har föreslagit, som lätt blir fel.`,
    questions: [
      ['Hur beskriver texten vad som händer när vi minns något?', 'Vi bygger upp händelsen på nytt.', 'Vi spelar upp en exakt kopia av det vi upplevde.', 'Vi minns bara det som andra har berättat för oss.', 'Vi glömmer först detaljerna och sedan helheten.', 1,
        'Första stycket: vi spelar inte upp en kopia, utan bygger upp händelsen på nytt av bitar som har sparats.'],
      ['Vad visade experimentet med trafikolyckan?', 'Ordvalet i en fråga kunde påverka minnet.', 'Deltagarna mindes farten bättre efter en vecka.', 'Deltagarna mindes det krossade glaset i filmen.', 'De som såg filmen flera gånger mindes fler detaljer.', 2,
        'Andra stycket: formuleringen "krockade våldsamt" gav högre uppskattad fart och fler falska minnen av krossat glas, som inte fanns i filmen.'],
      ['Vad menar texten om hur pålitligt minnet är?', 'Detaljer blir lättare fel än helheten.', 'Det mesta vi tror att vi minns är fel.', 'Ett vittne som är säkert har nästan alltid rätt.', 'Minnet blir mer exakt ju oftare vi berättar.', 3,
        'Sista stycket: det mesta vi minns stämmer i stora drag; det är detaljerna som lätt blir fel. Tredje stycket: säkerheten växer när man berättar, men vittnet kan ändå ha fel.'],
    ],
  },
  {
    id: 'las-hamstring',
    lang: 'sv',
    since: '2026-12-18',
    title: 'När hyllorna töms',
    text: `När det sprids rykten om att en vara ska ta slut händer ofta något märkligt: varan tar slut, trots att det från början fanns gott om den. Fenomenet kallas hamstring, och det kan förklaras utan att någon behöver bete sig orimligt.

Tänk dig att du hör att det kanske blir brist på toalettpapper. Du tror inte själv på ryktet, men du misstänker att andra gör det och kommer att köpa extra. Då är det klokt av dig att också köpa lite mer än vanligt, för säkerhets skull. När många resonerar på samma sätt ökar efterfrågan kraftigt under några dagar, och butikernas lager räcker inte. De tomma hyllorna, som kanske visas i nyheterna, får ännu fler att handla.

Det är alltså sällan tillverkningen som är problemet. Fabrikerna producerar ungefär lika mycket som vanligt, men varorna hinner inte fram till butikerna i samma takt som de köps. Efter några veckor brukar läget lugna sig, eftersom hushållen har fyllt sina förråd och köper mindre än vanligt en tid.

Vissa butiker har försökt dämpa hamstring genom att begränsa hur många förpackningar varje kund får köpa. En sådan regel kan också lugna kunderna, eftersom de vet att ingen annan kan tömma hyllan.`,
    questions: [
      ['Varför kan det enligt texten vara klokt att köpa extra, även om man inte tror på ryktet?', 'Man tror att andra kommer att köpa mycket.', 'Varan brukar bli mycket dyrare efter ett sådant rykte.', 'Fabrikerna har slutat att tillverka varan.', 'Butikerna har ofta mindre i lager än de brukar ha.', 2,
        'Andra stycket: du misstänker att andra tror på ryktet och köper extra, och då är det klokt att också köpa lite mer.'],
      ['Vad är enligt texten oftast orsaken till att hyllorna blir tomma?', 'Varorna köps fortare än de hinner levereras.', 'Fabrikerna tillverkar mindre än de brukar.', 'Butikerna håller inne varor för att kunna höja priset.', 'Hushållen gör av med mer av varan än vanligt.', 2,
        'Tredje stycket: fabrikerna producerar som vanligt, men varorna hinner inte fram till butikerna i samma takt som de köps.'],
      ['Vad händer enligt texten några veckor efter en våg av hamstring?', 'Hushållen köper mindre än vanligt en tid.', 'Fabrikerna ökar sin tillverkning kraftigt.', 'Butikerna inför gränser för hur mycket man får köpa.', 'Nyheterna börjar visa de fulla hyllorna i butikerna.', 2,
        'Tredje stycket: läget lugnar sig, eftersom hushållen har fyllt sina förråd och köper mindre än vanligt en tid.'],
    ],
  },
  {
    id: 'las-kraftor',
    lang: 'sv',
    since: '2026-12-18',
    title: 'Kräftan som bar på smitta',
    text: `Under lång tid var flodkräftan vanlig i svenska sjöar och vattendrag, och kräftfisket var en viktig inkomst på många håll. I början av 1900-talet kom en sjukdom, kräftpesten, som snabbt spred sig mellan vattnen. I de sjöar där den slog till dog nästan alla flodkräftor.

För att rädda kräftfisket började man på 1960-talet att plantera ut signalkräftor, en art från Nordamerika. Den liknar flodkräftan och växer snabbt. Signalkräftan har dessutom en stor fördel: den dör sällan av kräftpest.

Det visade sig senare att fördelen också var ett problem. Signalkräftan kan bära på kräftpest utan att bli sjuk, och den kan därför föra smittan vidare till nya vatten. På så sätt bidrog den till att flodkräftan försvann från ännu fler platser. I dag är flodkräftan akut hotad, och i stora delar av landet finns den bara kvar i ett fåtal isolerade sjöar.

För att skydda de sista bestånden är det förbjudet att utan tillstånd sätta ut kräftor i nya vatten. Den som har fiskat kräftor rekommenderas också att torka eller rengöra redskapen innan de används i en annan sjö, eftersom smittan kan följa med.`,
    questions: [
      ['Varför började man plantera ut signalkräftor?', 'För att kräftfisket skulle kunna fortsätta.', 'För att signalkräftan smakar bättre än flodkräftan.', 'För att få fram en ny art genom att korsa dem.', 'För att tränga undan flodkräftan i de sjöar där den fanns.', 1,
        'Andra stycket: man planterade ut signalkräftor "för att rädda kräftfisket".'],
      ['Varför blev signalkräftans motståndskraft mot kräftpest ett problem?', 'Den kunde sprida smittan utan att själv dö.', 'Den åt upp maten för flodkräftorna i sjöarna.', 'Den gjorde kräftpesten farligare för människor.', 'Den gjorde att man slutade söka efter ett botemedel.', 2,
        'Tredje stycket: signalkräftan kan bära på kräftpest utan att bli sjuk och kan därför föra smittan vidare till nya vatten.'],
      ['Vilket påstående stämmer med texten?', 'Flodkräftan finns kvar på vissa platser.', 'Flodkräftan har försvunnit helt från Sverige.', 'Signalkräftan dör ofta av kräftpest.', 'Kräftpesten kom till Sverige med signalkräftan.', 3,
        'Tredje stycket: flodkräftan finns kvar i ett fåtal isolerade sjöar. Kräftpesten kom i början av 1900-talet, långt innan signalkräftan planterades ut på 1960-talet.'],
    ],
  },
  {
    id: 'las-skifte',
    lang: 'sv',
    since: '2026-12-18',
    title: 'När byarna splittrades',
    text: `Den som reser genom det svenska jordbrukslandskapet ser ofta gårdar som ligger ensamma, en bit från varandra. Så har det inte alltid sett ut. Förr låg gårdarna oftast samlade i byar, och åkrarna runt byn var uppdelade i många smala remsor. Varje gård hade remsor på flera olika ställen, så att alla skulle få del av både bra och dålig jord.

Systemet var rättvist, men det var opraktiskt. En bonde kunde ha tiotals remsor utspridda över byns mark, och mycket tid gick åt till att ta sig mellan dem. Eftersom remsorna låg så tätt måste alla i byn dessutom så och skörda vid samma tid. Den som ville pröva en ny gröda eller ett nytt arbetssätt kunde inte göra det på egen hand.

Under 1700- och 1800-talen genomfördes därför flera reformer, så kallade skiften. Marken fördelades om så att varje gård fick sin jord samlad i ett fåtal större stycken. För att komma nära sin jord fick många gårdar flytta ut från byn, och husen revs och byggdes upp på nytt.

Reformerna gjorde jordbruket effektivare och bidrog till att skördarna ökade. Men de hade också ett pris. Den gamla bygemenskapen, där grannar hjälptes åt och fattade beslut tillsammans, försvagades när gårdarna spreds ut i landskapet.`,
    questions: [
      ['Varför hade varje gård remsor på flera olika ställen?', 'Alla skulle få del av både bra och dålig jord.', 'Bönderna ville kunna pröva nya grödor på egen hand.', 'Det gjorde det lättare att ta sig mellan åkrarna.', 'Byarna låg så tätt att marken inte räckte till större åkrar.', 1,
        'Första stycket: remsorna låg på flera ställen "så att alla skulle få del av både bra och dålig jord".'],
      ['Vilken nackdel med de smala remsorna tar texten upp?', 'Alla måste så och skörda samtidigt.', 'Jorden blev sämre för varje år som gick.', 'Gårdarna fick för lite mark att bruka.', 'Grannarna slutade att hjälpa varandra.', 2,
        'Andra stycket: eftersom remsorna låg så tätt måste alla i byn så och skörda vid samma tid. Att gemenskapen försvagades hände först efter skiftena.'],
      ['Vad säger texten om följderna av skiftena?', 'De gav större skördar men försvagade gemenskapen.', 'De gjorde jordbruket mindre effektivt än tidigare.', 'De samlade gårdarna närmare varandra i byarna.', 'De ledde till att de flesta bönderna flyttade in till städerna.', 3,
        'Sista stycket: reformerna gjorde jordbruket effektivare och skördarna ökade, men bygemenskapen försvagades när gårdarna spreds ut.'],
    ],
  },
  {
    id: 'las-fornamn',
    lang: 'sv',
    since: '2026-12-18',
    title: 'Namn som kommer tillbaka',
    text: `Varje år publiceras listor över de vanligaste namnen på nyfödda barn. Den som läser dem under flera år märker att namn kommer och går i mönster. Ett namn kan vara sällsynt i årtionden, bli populärt under några år och sedan långsamt bli ovanligt igen.

Ett ofta nämnt mönster är att namn kommer tillbaka efter ungefär hundra år. Förklaringen brukar vara att föräldrar undviker namn som påminner om deras egen generation eller om deras föräldrar. Ett namn som bärs av ens far- och morföräldrar känns gammaldags. Däremot kan ett namn som mest bärs av människor man aldrig har träffat, som ens farföräldrars föräldrar, kännas fräscht och samtidigt tryggt.

Hundraårsregeln är ändå bara en tumregel. Många namn kommer aldrig tillbaka, och andra blir populära utan att ha varit vanliga tidigare. Namn kan också få fart av en känd person, en tv-serie eller en bok.

Intressant nog tycks många föräldrar välja ett namn i tron att det är ovanligt, för att sedan upptäcka att samma namn har valts av många andra samma år. Det beror på att smaken sprids mellan människor på sätt som är svåra att märka. Ett namn som man har hört några gånger på sistone kan kännas både bekant och fint, utan att man tänker på att andra har hört det också.`,
    questions: [
      ['Vilka namn kan enligt texten kännas både fräscha och trygga?', 'Namn från ens farföräldrars föräldrar.', 'Namn som ens egna föräldrar och deras vänner bär.', 'Namn som är populära i ens egen generation.', 'Namn som aldrig tidigare har varit vanliga i landet.', 2,
        'Andra stycket: namn som mest bärs av människor man aldrig har träffat, som farföräldrarnas föräldrar, kan kännas fräscha och trygga.'],
      ['Hur ser texten på hundraårsregeln?', 'Den stämmer ibland men inte alltid.', 'Den gäller för nästan alla svenska namn.', 'Den har visat sig vara helt felaktig.', 'Den gäller bara namn som kända personer har haft.', 2,
        'Tredje stycket: regeln är "bara en tumregel" – många namn kommer aldrig tillbaka, och andra blir populära utan att ha varit vanliga.'],
      ['Varför väljer många föräldrar enligt texten samma namn utan att veta om det?', 'Smaken sprids mellan människor utan att det märks.', 'Det finns bara ett fåtal namn att välja mellan.', 'De vill att barnet ska ha ett vanligt namn.', 'Myndigheterna föreslår namn till alla nyblivna föräldrar.', 3,
        'Sista stycket: föräldrarna tror att namnet är ovanligt, men smaken sprids mellan människor på sätt som är svåra att märka.'],
    ],
  },
  // ---------------- Tillagda 2026-12-24 (since: inte i pussel före 2026-12-25) ----------------
  {
    id: 'elf-crows',
    lang: 'en',
    since: '2026-12-25',
    title: 'Bird brains',
    text: `Crows and their relatives, such as ravens and jays, have long had a reputation for cleverness. In recent decades, research has given that reputation a scientific basis. Some crows on a Pacific island shape twigs and leaves into hooks that they use to pull insects out of holes in dead wood. Young birds take years to master the technique, and they seem to learn partly by watching older birds.

Crows also remember people. In one well-known study in an American city, researchers wearing a particular mask caught a few crows, marked them and then let them go. For years afterwards, crows in the area scolded anyone wearing that mask, even birds that had never been caught. They had apparently learned from others which face to fear. People wearing a different mask were ignored.

What makes these results surprising is the size of the bird's brain, which is no bigger than a walnut. Yet a crow's brain contains a very large number of nerve cells packed closely together, especially in the parts linked to planning and problem solving. Size alone, it seems, says little about what a brain can do.

Researchers are careful, however, not to claim that crows think like humans. Many of their skills are tied to finding food or avoiding danger, and the birds may solve problems in ways quite different from our own.`,
    questions: [
      ["How do young crows on the island seem to learn to make hooks?", "Partly by watching older birds.", "By being trained by the researchers.", "Within a few days of leaving the nest.", "By copying the shapes of the holes that insects make in dead wood.", 1,
        "First paragraph: young birds take years to master the technique and \"seem to learn partly by watching older birds\"."],
      ["What happened to people who wore the mask used in the study?", "Even crows that had never been caught scolded them.", "The crows stopped reacting to them after a few weeks.", "Only the crows that had been marked reacted to them.", "Crows followed them around the city and tried to take food from their hands and bags.", 2,
        "Second paragraph: for years, crows scolded anyone wearing that mask, \"even birds that had never been caught\"."],
      ["What is the main point of the third paragraph?", "A small brain can still be very capable.", "Brain size is the best measure of cleverness.", "A crow's brain has fewer nerve cells than expected.", "Crows are better at planning than at solving problems, because those parts of their brains are larger.", 2,
        "Third paragraph: the brain is no bigger than a walnut but has many closely packed nerve cells. \"Size alone, it seems, says little about what a brain can do.\""],
    ],
  },
  {
    id: 'elf-handwashing',
    lang: 'en',
    since: '2026-12-25',
    title: 'The doctor nobody listened to',
    text: `In the 1840s, a young doctor named Ignaz Semmelweis worked at a large hospital in Vienna that had two maternity wards. Women who gave birth in the first ward died of fever far more often than those in the second. Many women begged to be placed in the second ward, and some even preferred to give birth in the street.

Semmelweis noticed an important difference. The first ward was run by doctors and medical students, who often came straight from examining dead bodies. The second was run by midwives, who did not do such work. When a colleague died after being cut by a student's knife during one of these examinations, with symptoms much like those of the women, Semmelweis suspected that something from the bodies was being carried on the doctors' hands.

He ordered everyone in the first ward to wash their hands in a chlorine solution before examining patients. The death rate fell sharply. Even so, many doctors rejected his ideas. It was not yet known that germs cause disease, so he could not explain exactly what was being passed on, and some colleagues were offended by the suggestion that they themselves were causing the deaths. Semmelweis also published his results late and often attacked his critics angrily, which did not help his case.

Only decades later, when scientists showed that tiny living organisms cause many diseases, was he widely recognised as having been right.`,
    questions: [
      ["What was the important difference between the two wards?", "The staff who worked in them.", "How many women gave birth in them.", "The age of the women who were placed in them.", "The first ward was outside in the street, while the second was inside the hospital building.", 1,
        "Second paragraph: the first ward was run by doctors and students who came from examining dead bodies, the second by midwives."],
      ["What made Semmelweis suspect the doctors' hands?", "The death of a colleague who had been cut.", "An experiment in which he studied germs.", "Complaints from the midwives in the second ward.", "Reports that women who gave birth in the street died of the same fever as women in the first ward.", 2,
        "Second paragraph: a colleague died after a cut from a student's knife, with symptoms much like those of the women."],
      ["According to the text, why did many doctors reject his ideas?", "He could not explain what was being passed on.", "The death rate in the first ward did not change.", "Chlorine was too expensive for the hospital.", "Other doctors had already shown that the fever was caused by bad air from the streets.", 2,
        "Third paragraph: it was not yet known that germs cause disease, \"so he could not explain exactly what was being passed on\". Some colleagues were also offended."],
    ],
  },
  {
    id: 'elf-darksky',
    lang: 'en',
    since: '2026-12-25',
    title: 'Losing the dark',
    text: `Not long ago, almost everyone could look up on a clear night and see the Milky Way. Today, a large share of the world's population lives where the sky never becomes truly dark, because light from streets, buildings and car parks spreads upwards and is scattered in the air. In big cities, only the brightest stars remain visible.

The loss is not only a matter of beauty. Many animals depend on darkness. Moths and other insects are drawn to lamps, where they circle until they are exhausted or are eaten. Young sea turtles that hatch on beaches find the sea partly by moving towards the brightest horizon, and bright lights inland can lead them in the wrong direction. Birds that migrate at night can also be confused by brightly lit buildings.

For humans, light at night may disturb sleep, since the body uses darkness as a signal that it is time to rest. Researchers are still studying how large this effect is for people who live under bright streetlights.

Unlike many environmental problems, this one can be reduced quickly. Lamps can be shielded so that they shine down instead of up, switched off when they are not needed, or replaced with warmer, less intense light. Some towns that have made such changes report lower electricity bills as well as darker skies.`,
    questions: [
      ["Why can bright lights inland be a problem for young sea turtles?", "They can lead the turtles away from the sea.", "They make the beaches too warm for the eggs.", "They attract insects that eat the young turtles.", "They make it easier for birds that migrate at night to find the turtles on the beach.", 1,
        "Second paragraph: the turtles move towards the brightest horizon, and bright lights inland \"can lead them in the wrong direction\"."],
      ["What does the text say about light at night and human sleep?", "How large the effect is remains unclear.", "The effect has been shown to be very large.", "Only people in big cities are affected.", "The effect disappears once people have got used to sleeping under bright streetlights.", 2,
        "Third paragraph: \"Researchers are still studying how large this effect is.\""],
      ["What makes light pollution different from many other environmental problems?", "It can be reduced in a short time.", "It affects animals but not people.", "Solving it costs towns a lot of money.", "It was first discovered by researchers who were studying birds that migrate at night.", 2,
        "Last paragraph: \"Unlike many environmental problems, this one can be reduced quickly.\" Some towns even report lower electricity bills."],
    ],
  },
  {
    id: 'elf-secondhand',
    lang: 'en',
    since: '2026-12-25',
    title: 'Clothes with a past',
    text: `For a long time, buying second-hand clothes was something many people did only when they had to. That picture has changed. Charity shops and vintage stores have become popular, and apps now let anyone sell a jacket or a pair of shoes with a few photos taken on a phone.

Several reasons are given for the change. Some buyers want to save money, while others want to find unusual items that nobody else is wearing. Many also point to the environment: producing new clothes requires large amounts of water, energy and chemicals, so using a garment for longer can reduce its total impact.

Not everyone is convinced that the trend is as green as it looks. If people sell their clothes simply in order to make room for more new ones, the total amount produced may not fall at all. Parcels sent back and forth across the country also have a cost. And a large share of the clothes given to charity are never sold in the shop where they were handed in; many are sorted and shipped abroad, sometimes to countries that cannot use them all.

Researchers who study the question tend to agree on one point: the clothes with the smallest impact are usually the ones already in our wardrobes, worn for as long as possible.`,
    questions: [
      ["Which reason for buying second-hand clothes is mentioned in the text?", "Finding items that are unusual.", "New clothes are hard to find in shops.", "Second-hand clothes are of better quality.", "Charity shops now pay people for the clothes they hand in instead of taking them for free.", 1,
        "Second paragraph: some buyers \"want to find unusual items that nobody else is wearing\"."],
      ["Why might selling used clothes not help the environment?", "People may just buy more new clothes.", "Used clothes need more washing than new ones.", "The apps use large amounts of water and energy.", "Clothes sold through apps have usually been made with more chemicals than clothes sold in shops.", 2,
        "Third paragraph: if people sell clothes to make room for more new ones, \"the total amount produced may not fall at all\"."],
      ["What do researchers tend to agree on?", "Keeping the clothes we have is often best.", "Second-hand trade has no effect at all.", "Charity shops should stop sending clothes abroad.", "Buying vintage clothes in a store is better for the environment than buying clothes through an app.", 2,
        "Last paragraph: the clothes with the smallest impact are usually \"the ones already in our wardrobes, worn for as long as possible\"."],
    ],
  },
  {
    id: 'elf-languages',
    lang: 'en',
    since: '2026-12-25',
    title: 'When a language falls silent',
    text: `Of the roughly seven thousand languages spoken in the world today, many are used by only a few thousand people or fewer. Linguists estimate that a large share of them may no longer be spoken by the end of this century. A language rarely disappears because all its speakers die. More often, parents stop passing it on to their children, usually because another language seems more useful at school, at work or in the city.

When a language is lost, more than words disappear. Languages carry knowledge about local plants and animals, ways of describing family relationships and stories that may never have been written down. For linguists, every language is also a source of information about the many ways in which human speech can be organised.

Some languages that seemed close to dying have been revived. In several cases, communities have started nurseries where small children spend the whole day in the old language, surrounded by older speakers. Recordings, dictionaries and apps can also help, but on their own they rarely bring a language back; a language survives only if people actually use it in daily life.

The best-known example of a revival is Hebrew, which for centuries was used mainly in religious texts and study, and is today the everyday language of millions. Most efforts are far more modest. Success is often measured not in millions of speakers but in whether a new generation of children grows up hearing the language at home.`,
    questions: [
      ["According to the text, why do languages usually disappear?", "Parents stop passing them on to their children.", "All the people who speak them die.", "They are not allowed in schools.", "Linguists have not written enough dictionaries to keep the languages alive over time.", 1,
        "First paragraph: a language rarely disappears because its speakers die; \"more often, parents stop passing it on to their children\"."],
      ["What does the text say about recordings, dictionaries and apps?", "They are not enough on their own.", "They are the main reason languages survive.", "They do more harm than good.", "They have replaced the nurseries in most communities that try to revive an old language.", 2,
        "Third paragraph: they can help, \"but on their own they rarely bring a language back\"."],
      ["How is success often measured in most revival efforts?", "By whether children grow up hearing the language.", "By the number of millions of speakers.", "By how many religious texts are translated.", "By how many recordings and apps in the old language are used by adults every year.", 2,
        "Last paragraph: success is measured \"in whether a new generation of children grows up hearing the language at home\"."],
    ],
  },
  {
    id: 'elf-spotlight',
    lang: 'en',
    since: '2026-12-25',
    title: 'Nobody is watching that closely',
    text: `Imagine arriving at a party and noticing a large stain on your shirt. For the rest of the evening, you may feel that everyone is looking at it. Psychologists call this feeling the spotlight effect: the tendency to believe that others notice our appearance and behaviour far more than they actually do.

In a well-known experiment, students were asked to put on a T-shirt with a picture that most of them found embarrassing and then walk into a room where other students were sitting. Afterwards, the students in the T-shirts were asked to guess how many people in the room had noticed the picture. They guessed about half. In fact, only around a quarter had.

One explanation is that we experience the world from the inside. We know exactly what we are wearing and what we have just said, and we find it hard to set that knowledge aside when we imagine how others see us. The others, meanwhile, are mostly busy thinking about themselves.

The effect does not only apply to embarrassing moments. People also tend to overestimate how much others notice their good performances, such as a clever remark in a meeting. Knowing about the spotlight effect may therefore be a mixed comfort: our mistakes are noticed less than we fear, but so are many of our successes.`,
    questions: [
      ["What did the students in the T-shirts guess?", "That more people had noticed it than really had.", "That nobody had noticed the picture.", "That about a quarter of the people had noticed it.", "That the other students would laugh at them and leave the room soon after they arrived.", 1,
        "Second paragraph: they guessed that about half had noticed the picture. In fact, only around a quarter had."],
      ["How does the text explain the spotlight effect?", "It is hard to set aside what we know about ourselves.", "Other people are often unkind to us.", "Most people are poor at remembering faces.", "We spend more time watching other people than ourselves, so we expect them to do the same.", 2,
        "Third paragraph: we know what we are wearing and saying, and \"find it hard to set that knowledge aside\" when we imagine how others see us."],
      ["Why may knowing about the effect be \"a mixed comfort\"?", "Our successes are also noticed less than we think.", "Our mistakes are noticed more than we fear.", "The effect only applies to embarrassing moments.", "People who know about the effect start to notice the mistakes of other people much more often.", 3,
        "Last paragraph: \"our mistakes are noticed less than we fear, but so are many of our successes\"."],
    ],
  },
  // ---------------- Tillagda 2026-12-25 (since: inte i pussel före 2026-12-26) ----------------
  {
    id: 'las-isen',
    lang: 'sv',
    since: '2026-12-26',
    title: 'Isen som flyter',
    text: `De flesta ämnen tar mindre plats när de blir fasta. När smält metall eller stearin stelnar krymper det, och den fasta formen sjunker om man lägger den i den flytande. Vatten är ett undantag. När vatten fryser till is utvidgas det med ungefär en tiondel, och därför flyter isen.

Förklaringen finns i hur vattenmolekylerna ordnar sig. I flytande vatten rör de sig fritt och kan packas tätt. När vattnet fryser låses de fast i ett mönster med mycket tomrum mellan molekylerna. Is väger alltså mindre per liter än vatten.

Egenskapen har stor betydelse för livet i sjöar. Vatten är som tyngst vid ungefär fyra grader. När en sjö kyls ned på hösten sjunker det kallare vattnet först mot botten, men när ytvattnet har blivit kallare än fyra grader stannar det kvar uppe och fryser till slut. Isen lägger sig som ett lock som skyddar vattnet under från den kalla luften. På botten håller sig vattnet kring fyra grader hela vintern, och där kan fiskar och andra djur överleva.

Om isen i stället hade sjunkit skulle många sjöar kunna frysa från botten och uppåt. Samma egenskap kan dock ställa till problem för människor. Vatten som fryser i ett rör kan få röret att spricka, och vatten som fryser i sprickor i berget kan sakta vidga dem.`,
    questions: [
      ['Vad skiljer vatten från de flesta andra ämnen enligt texten?', 'Det utvidgas när det blir fast.', 'Det krymper när det fryser till is.', 'Det blir tyngre per liter när det fryser.', 'Det sjunker till botten när det fryser, precis som smält metall gör när den stelnar.', 1,
        'Första stycket: de flesta ämnen tar mindre plats när de blir fasta, men vatten utvidgas med ungefär en tiondel när det fryser.'],
      ['Varför väger is enligt texten mindre per liter än flytande vatten?', 'Molekylerna lämnar mer tomrum mellan sig.', 'Molekylerna rör sig snabbare i is.', 'Is består av andra molekyler än vatten.', 'Isen har tagit upp kall luft från ytan när den bildades på sjön.', 2,
        'Andra stycket: när vattnet fryser låses molekylerna fast i ett mönster med mycket tomrum mellan dem.'],
      ['Varför kan fiskar överleva vintern i en sjö enligt texten?', 'Bottenvattnet håller sig kring fyra grader.', 'Isen släpper igenom värme från luften.', 'Sjön fryser från botten och uppåt.', 'Det kallaste vattnet samlas hela vintern nere vid sjöns botten.', 3,
        'Tredje stycket: isen skyddar vattnet under, och på botten håller sig vattnet kring fyra grader. Vatten som är kallare än fyra grader stannar uppe.'],
    ],
  },
  {
    id: 'las-dygnsrytm',
    lang: 'sv',
    since: '2026-12-26',
    title: 'Klockan inuti kroppen',
    text: `Nästan alla celler i kroppen följer en rytm som är ungefär ett dygn lång. Rytmen styr bland annat när vi blir sömniga, när kroppstemperaturen är som högst och när vi blir hungriga. Den styrs av en inre klocka i hjärnan, och den fortsätter att gå även om man stänger in sig i ett rum utan fönster och klockor. Försök av det slaget har visat att den inre klockan hos de flesta går lite långsammare än ett dygn.

För att klockan inte ska glida ur takt med solen måste den ställas varje dag. Det viktigaste för att ställa den är ljus, särskilt ljuset på morgonen. När ljus når ögonen minskar kroppen bildningen av hormonet melatonin, som gör oss sömniga. På kvällen, när det blir mörkt, ökar bildningen igen.

Det här förklarar varför det är jobbigt att resa över flera tidszoner. Kroppen är fortfarande inställd på hemmets tid, och det tar flera dagar innan ljuset på den nya platsen har ställt om klockan. Många upplever att det är svårare att resa österut, eftersom man då måste somna tidigare än kroppen vill.

Även utan resor kan klockan förskjutas. Den som sitter länge framför starkt upplysta skärmar på kvällen och sover länge på morgonen får mindre morgonljus, och kan därför få allt svårare att somna i tid.`,
    questions: [
      ['Vad har försök i rum utan fönster och klockor visat?', 'Rytmen fortsätter men är lite längre än ett dygn.', 'Rytmen upphör efter några dagar.', 'Den inre klockan går lite fortare än solen.', 'Deltagarna sover mycket mer än hemma, eftersom det inte finns något ljus i rummet.', 1,
        'Första stycket: rytmen fortsätter att gå, och den inre klockan går hos de flesta lite långsammare än ett dygn.'],
      ['Vad gör morgonljuset enligt texten?', 'Det ställer den inre klockan.', 'Det ökar bildningen av melatonin.', 'Det gör att kroppstemperaturen sjunker.', 'Det gör att man inte behöver sova lika länge på natten.', 2,
        'Andra stycket: det viktigaste för att ställa klockan är ljus, särskilt ljuset på morgonen. Ljuset minskar bildningen av melatonin.'],
      ['Varför kan det enligt texten vara svårare att resa österut?', 'Man måste somna tidigare än kroppen vill.', 'Ljuset är svagare i länder österut.', 'Den inre klockan går fortare efter en resa.', 'Man får för mycket morgonljus under de första dagarna på den nya platsen.', 3,
        'Tredje stycket: många upplever att det är svårare att resa österut, eftersom man då måste somna tidigare än kroppen vill.'],
    ],
  },
  {
    id: 'las-placebo',
    lang: 'sv',
    since: '2026-12-26',
    title: 'Tabletten utan innehåll',
    text: `När ett nytt läkemedel ska prövas får en grupp patienter det riktiga medlet och en annan grupp en tablett som ser likadan ut men saknar verksamt ämne. En sådan tablett kallas placebo. Ofta mår även många i placebogruppen bättre efter en tid.

En del av förbättringen beror inte på tabletten alls. Många sjukdomar och besvär går över av sig själva eller varierar från dag till dag. Den som söker vård gör det ofta när besvären är som värst, och då är det sannolikt att de snart blir lindrigare oavsett vad man gör. Det kallas återgång mot medelvärdet.

Men det finns också en verklig placeboeffekt. Förväntningar om att må bättre kan påverka hur man upplever till exempel smärta och illamående. Effekten tycks vara störst för sådant som patienten själv bedömer, och betydligt mindre för sådant som kan mätas med prover, som blodsockret.

Just därför jämför man det nya medlet med placebo i stället för med ingen behandling alls. Om medlet bara fungerar lika bra som en tablett utan innehåll har det ingen egen effekt. För att förväntningarna ska vara lika i båda grupperna får varken patienterna eller läkarna veta vem som får vad förrän försöket är slut.`,
    questions: [
      ['Vilken förklaring ger texten till att patienter kan må bättre utan att tabletten spelar någon roll?', 'Besvären hade ändå blivit lindrigare.', 'Tabletten innehåller lite av det verksamma ämnet.', 'Patienterna vet att de får placebo.', 'Läkarna ger patienterna i placebogruppen mer tid och uppmärksamhet än de andra.', 2,
        'Andra stycket: många besvär går över av sig själva, och den som söker vård när besvären är som värst blir sannolikt snart bättre oavsett vad man gör.'],
      ['För vilka besvär tycks placeboeffekten vara störst?', 'Sådana som patienten själv bedömer.', 'Sådana som kan mätas med prover.', 'Sådana som patienten har haft sedan barndomen.', 'Allvarliga sjukdomar som kräver att patienten ligger på sjukhus under lång tid.', 2,
        'Tredje stycket: effekten tycks vara störst för sådant som patienten själv bedömer, och mindre för sådant som kan mätas med prover.'],
      ['Varför får varken patienter eller läkare veta vem som får vad?', 'Förväntningarna ska vara lika i grupperna.', 'Placebo fungerar bara om läkaren tror på det.', 'Patienterna skulle annars vägra ta tabletterna.', 'Företaget vill hålla resultatet hemligt tills medlet börjar säljas på apoteken.', 3,
        'Sista stycket: för att förväntningarna ska vara lika i båda grupperna får varken patienterna eller läkarna veta vem som får vad.'],
    ],
  },
  {
    id: 'las-artnamn',
    lang: 'sv',
    since: '2026-12-26',
    title: 'Två ord för varje art',
    text: `Före mitten av 1700-talet fanns det inget enhetligt sätt att namnge växter och djur. Forskare beskrev ofta en art med en hel rad latinska ord som räknade upp dess kännetecken, och samma växt kunde ha olika namn i olika böcker. Namnen blev dessutom längre ju fler liknande arter man upptäckte, eftersom beskrivningen måste skilja dem åt.

Carl von Linné gjorde det vanligt att ge varje art ett namn med bara två delar. Det första ordet anger släktet, en grupp av närstående arter, och det andra skiljer arten från de andra i släktet. Vitsippan heter till exempel Anemone nemorosa, och den närbesläktade gulsippan Anemone ranunculoides. Linné skrev ut den gamla långa beskrivningen också, men det korta namnet blev det som forskarna började använda när de talade om arten.

Systemet spreds snabbt, eftersom det gjorde det lätt att hänvisa till en art utan att behöva enas om alla dess kännetecken. Det används fortfarande i dag. Varje ny art som beskrivs får ett namn med två delar, och det finns regler för att samma namn inte ska ges till två olika arter.

Däremot har mycket av Linnés indelning ändrats. Han ordnade växterna främst efter antalet ståndare och pistiller i blommorna. Det var praktiskt, men det samlade ibland växter som inte alls är nära släkt. I dag bygger indelningen allt mer på arternas arvsmassa.`,
    questions: [
      ['Vilket problem fanns med de äldre namnen enligt texten?', 'Samma växt kunde heta olika i olika böcker.', 'De var skrivna på svenska i stället för latin.', 'De angav bara släktet och inte arten.', 'De blev kortare och kortare, så att liknande arter till slut fick exakt samma namn.', 1,
        'Första stycket: samma växt kunde ha olika namn i olika böcker, och namnen blev längre ju fler liknande arter man upptäckte.'],
      ['Vad anger det första ordet i ett namn som Anemone nemorosa?', 'Vilket släkte arten hör till.', 'Vilken forskare som beskrev arten.', 'Var i världen arten först hittades.', 'Hur många ståndare och pistiller arten har i blommorna.', 2,
        'Andra stycket: det första ordet anger släktet, en grupp av närstående arter.'],
      ['Vad säger texten om Linnés indelning av växterna?', 'Den förde ibland ihop växter som inte är nära släkt.', 'Den byggde på växternas arvsmassa.', 'Den används fortfarande i oförändrad form.', 'Den ersattes redan under hans livstid av ett nytt system med två namn för varje art.', 3,
        'Sista stycket: indelningen efter ståndare och pistiller var praktisk, men samlade ibland växter som inte alls är nära släkt. Den har till stor del ändrats.'],
    ],
  },
  {
    id: 'las-varmeo',
    lang: 'sv',
    since: '2026-12-26',
    title: 'Staden som håller värmen',
    text: `En sommarkväll kan det vara flera grader varmare i en stadskärna än på landsbygden en bit utanför. Fenomenet kallas värmeö, och det har flera orsaker.

Asfalt, tegel och betong tar upp mycket av solens värme under dagen och avger den långsamt under kvällen och natten. Höga hus gör dessutom att värmen har svårare att stråla ut mot himlen, och de bromsar vinden som annars kunde ha fört bort den varma luften. Till det kommer värme från bilar, maskiner och luftkonditionering.

Skillnaden mot landsbygden är därför ofta störst på natten. Det kan låta harmlöst, men under värmeböljor är det just de varma nätterna som är farligast för äldre och sjuka, eftersom kroppen inte får återhämta sig.

Ett sätt att minska problemet är att plantera fler träd. Träden ger skugga, så att gator och husväggar inte blir lika varma. De avdunstar också vatten genom bladen, vilket kyler luften omkring dem. Parker och andra grönytor har samma effekt, och även tak och fasader i ljusa färger hjälper, eftersom de reflekterar mer av solljuset.

Träden behöver dock tid. Det dröjer många år innan ett nyplanterat träd ger lika mycket skugga som ett gammalt. Därför menar många stadsplanerare att det är minst lika viktigt att spara de stora träd som redan finns.`,
    questions: [
      ['När är skillnaden i temperatur mellan stad och landsbygd ofta störst enligt texten?', 'På natten.', 'Mitt på dagen.', 'Under eftermiddagen.', 'På vintern, när husen värms upp.', 1,
        'Tredje stycket: skillnaden mot landsbygden är ofta störst på natten, eftersom stenmaterialen avger värmen långsamt under kvällen och natten.'],
      ['Vilken orsak till värmeön nämns i texten?', 'Höga hus bromsar vinden.', 'Det regnar mindre i städer än på landsbygden.', 'Ljusa tak och fasader tar upp mycket solvärme.', 'Luften i staden innehåller mer fukt från parker och andra grönytor.', 2,
        'Andra stycket: höga hus gör att värmen har svårare att stråla ut, och de bromsar vinden. Ljusa tak reflekterar i stället solljus och minskar problemet.'],
      ['Varför är det enligt många stadsplanerare viktigt att spara gamla träd?', 'Nya träd ger lite skugga under många år.', 'Gamla träd avdunstar mer vatten på vintern.', 'Nyplanterade träd gör staden varmare.', 'Det är förbjudet att plantera nya träd i stadskärnor där det finns höga hus.', 3,
        'Sista stycket: det dröjer många år innan ett nyplanterat träd ger lika mycket skugga som ett gammalt.'],
    ],
  },
  {
    id: 'las-ankring',
    lang: 'sv',
    since: '2026-12-26',
    title: 'Det första talet',
    text: `När vi ska gissa ett värde som vi inte känner till påverkas vi ofta av det första tal vi får se, även när talet uppenbart saknar betydelse. Fenomenet kallas förankring.

I ett försök fick deltagarna först skriva ned de två sista siffrorna i sitt telefonnummer. Sedan fick de ange hur mycket de var beredda att betala för en flaska vin. De som hade höga slutsiffror ville i genomsnitt betala betydligt mer än de som hade låga, trots att alla visste att telefonnumret inte hade något med vinet att göra.

Förankring syns också utanför laboratoriet. När en bostad säljs påverkar utgångspriset ofta vad köparna tycker att den är värd. I en löneförhandling kan den som först nämner en summa styra var samtalet slutar. Även erfarna bedömare, som domare och mäklare, har i försök låtit sig påverkas av tal som de borde ha bortsett från.

Det är svårt att skydda sig mot effekten. Att bara veta att den finns hjälper förvånansvärt lite. Ett sätt som har visat sig fungera bättre är att medvetet leta efter skäl till att det rätta värdet kan ligga långt från det första talet. Den som ska köpa något dyrt kan också göra en egen uppskattning av priset innan hon ser vad säljaren begär.`,
    questions: [
      ['Vad visade försöket med telefonnumren?', 'Ett ovidkommande tal påverkade vad man ville betala.', 'Deltagarna med låga slutsiffror ville betala mest.', 'Deltagarna trodde att numret hade med vinet att göra.', 'Deltagare som brukade dricka vin ofta gav mer exakta uppskattningar av priset.', 1,
        'Andra stycket: de med höga slutsiffror ville betala mer, trots att alla visste att telefonnumret inte hade med vinet att göra.'],
      ['Vilket exempel på förankring utanför laboratoriet nämns i texten?', 'Utgångspriset när en bostad säljs.', 'Priset på vin som står överst i en meny.', 'En lön som bestäms innan förhandlingen börjar.', 'En mäklare som vägrar att sänka priset på en bostad trots att ingen vill köpa den.', 2,
        'Tredje stycket: när en bostad säljs påverkar utgångspriset ofta vad köparna tycker att den är värd.'],
      ['Vad har enligt texten fungerat bättre än att bara känna till effekten?', 'Att söka skäl till att det första talet är fel.', 'Att alltid välja ett tal mitt emellan.', 'Att låta en erfaren bedömare göra uppskattningen.', 'Att låta motparten nämna sin summa först, så att man själv kan svara med ett lägre tal.', 3,
        'Sista stycket: det fungerar bättre att medvetet leta efter skäl till att det rätta värdet kan ligga långt från det första talet. Även erfarna bedömare påverkas.'],
    ],
  },
];
