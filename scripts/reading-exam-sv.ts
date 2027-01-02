// LÄS på provets nivå. Skrivna för Klyftig. Uppläggen följer högskoleprovet (långa texter med fyra
// frågor, kortare med två; populärvetenskap, utredning, recension, krönika, essä), men inga texter,
// meningar eller frågor är hämtade därifrån. Påhittade böcker, utredningar och avhandlingar sägs vara det.
// Så byggs de felaktiga svaren, som på provet: ett påstående som är starkare än textens, rätt sak men
// fel person, orsak och verkan i omvänd ordning, eller något rimligt som texten inte säger.
import type { PassageSource } from './reading-source';

/** Första dagen då texterna får användas i dagens pass (bara de kortare används där). */
const S = '2027-01-03';

export const LAS_EXAM: PassageSource[] = [
  // ---------- Långa texter, fyra frågor ----------
  {
    id: 'las-tiden', lang: 'sv', form: 'long', since: S,
    title: 'Tiden som fick räls',
    text: `Den som i mitten av 1800-talet reste från Göteborg till Stockholm behövde inte bara en väska utan också tålamod med sin klocka. När den var tolv i Göteborg var den nämligen redan omkring tjugofyra minuter över tolv i huvudstaden. Ingen av klockorna gick fel. Varje ort hade sin egen tid, bestämd av när solen stod som högst just där, och eftersom solen når Stockholm före Göteborg låg stockholmarna alltid före.

Länge vållade detta inga problem. Den som färdades med häst och vagn var på väg i flera dagar, och under så lång tid märkte ingen att klockan smög i väg några minuter. Tiden var en lokal angelägenhet, ungefär som vädret. Man behövde veta vad klockan var i den egna socknen, inte i någon annans.

Järnvägen ändrade på det. En tidtabell förutsätter att den som läser den och den som kör tåget menar samma sak med "kvart över nio". När de första längre linjerna öppnades löste man saken genom att låta tågen gå efter en särskild järnvägstid, som följde klockan i Göteborg. Valet kan tyckas godtyckligt, men det var klokt. Göteborg låg längst i väster av de större orterna vid banan. Den som litade på sin egen stads klocka och gick till stationen kunde därför komma för tidigt till tåget, men aldrig för sent.

Följden blev att många orter fick två tider. På stationen gällde en, på torget en annan, och på sina håll sattes det upp tabeller så att resenärerna kunde räkna om den ena till den andra. Det fungerade, men det var inte vackert. När telegrafen dessutom gjorde det möjligt att skicka ett meddelande som enligt mottagarens klocka hade kommit fram innan det sändes, blev det allt svårare att försvara systemet.

Den 1 januari 1879 infördes därför en gemensam tid i hela Sverige. Man valde varken Stockholms eller Göteborgs tid utan en linje mitt emellan. Stockholmarna fick vrida tillbaka sina klockor omkring tolv minuter, göteborgarna fick vrida fram sina ungefär lika mycket. Ingen stad vann, och ingen kunde säga att den hade tvingats in i den andras tid. Det var en svensk kompromiss i dess renaste form.

Vi är så vana vid den ordningen att vi sällan tänker på vad den innebar. För första gången skulle människor i ett helt land rätta sig efter en klockslagstid som inte stämde med den himmel de såg. Klockan tolv var inte längre det ögonblick då solen stod högst. Den var det ögonblick då alla hade kommit överens om att den var tolv. Tiden hade upphört att vara en iakttagelse och blivit ett avtal.

Det är frestande att beskriva förändringen som en förlust: människan skildes från naturens rytm och spändes fast i maskinens. Jag tror att det är att göra saken för enkel. Den gamla soltiden var inte mer "naturlig" än att den krävde kyrkklockor, solur och någon som skötte dem, och det var kyrkan och godset som bestämde vad de skulle ringa till. Den nya tiden tillhörde ingen särskild, och just därför kunde den användas av alla. En arbetare som visste exakt när skiftet slutade kunde också visa att det hade slutat för sent.

Det som gick förlorat var snarare något annat, nämligen insikten att tiden är något vi har bestämt. Det som en gång var en omdebatterad reform ser i dag ut som en naturlag. Kanske är det därför som diskussionen om sommartid väcker så starka känslor. När någon föreslår att klockan ska flyttas en timme påminns vi om att den går att flytta. Det var precis vad man gjorde 1879, och då visste alla om det.`,
    questions: [
      ['Varför var det enligt texten klokt att låta järnvägstiden följa klockan i Göteborg?', 'Resenärer som gick efter sin lokala tid riskerade inte att missa tåget.', 'Göteborg var den station där de flesta resorna började och slutade.', 'Klockorna i Göteborg skiljde sig minst från soltiden i resten av landet.', 'Stockholmarna hade annars kunnat hävda att deras tid hade fått företräde.', 3,
        'Tredje stycket: Göteborg låg längst i väster, så de lokala klockorna gick före järnvägstiden. Då kommer man för tidigt men aldrig för sent. Att ingen stad skulle få företräde gäller den gemensamma tiden 1879, inte järnvägstiden.'],
      ['Vad menar författaren med att tiden blev "ett avtal"?', 'Att klockslaget byggde på en överenskommelse och inte på solens läge.', 'Att städerna skrev under ett kontrakt om vilken tid som skulle gälla.', 'Att arbetarna fick rätt att förhandla om sina arbetstider.', 'Att järnvägsbolagen och staten delade på ansvaret för klockorna.', 2,
        'Sjätte stycket: klockan tolv var det ögonblick då "alla hade kommit överens om att den var tolv". Ordet avtal är alltså en bild och handlar inte om ett skrivet kontrakt.'],
      ['Hur förhåller sig författaren till tanken att den nya tiden skilde människan från naturen?', 'Den förenklar saken, eftersom också den gamla tiden styrdes av människor.', 'Den är riktig, och därför borde soltiden ha fått vara kvar.', 'Den är felaktig, eftersom tidens rytm alltid har bestämts av maskiner.', 'Den stämmer för arbetarna men inte för kyrkan och godsägarna.', 4,
        'Sjunde stycket: "Jag tror att det är att göra saken för enkel." Skälet är att soltiden krävde kyrkklockor och att kyrkan och godset bestämde över dem. Att maskiner alltid har styrt säger texten inte.'],
      ['Vad vill författaren visa med exemplet om sommartid?', 'Att vi har glömt att tidsordningen är ett beslut som kan ändras.', 'Att reformen 1879 mötte lika starkt motstånd som dagens förslag.', 'Att en flytt av klockan skadar människor mer än vi tidigare trott.', 'Att dagens politiker saknar den kompromissvilja som fanns förr.', 4,
        'Sista stycket: det som gick förlorat var "insikten att tiden är något vi har bestämt". Sommartiden påminner oss om det, och därför väcker den känslor.'],
    ],
  },
  {
    id: 'las-replikering', lang: 'sv', form: 'long', since: S,
    title: 'Resultaten som inte gick att upprepa',
    text: `En vetenskaplig upptäckt ska gå att upprepa. Gör någon annan samma försök på samma sätt ska resultatet bli ungefär detsamma. Det är så man skiljer kunskap från tillfälligheter, och få forskare skulle säga emot. Desto märkligare är det att så få av dem länge brydde sig om att kontrollera saken.

År 2015 presenterades ett försök att göra just det. Flera hundra forskare hade gått samman för att upprepa hundra psykologiska studier från ansedda tidskrifter. Nästan alla de ursprungliga studierna hade redovisat tydliga resultat. När de gjordes om var det bara i drygt en tredjedel av fallen som resultatet höll, och även då var effekten ofta svagare än första gången. Liknande genomgångar har sedan gjorts i andra ämnen, bland annat inom cancerforskning och ekonomi, med skiftande men sällan upplyftande resultat.

Det ligger nära till hands att tro att någon har fuskat. Fusk förekommer, men det är knappast huvudförklaringen. Problemet är snarare att hederliga människor har arbetat i ett system som belönar fel saker.

Till att börja med vill tidskrifter helst publicera det som är nytt och tydligt. En studie som visar att en metod fungerar trycks. En studie som visar att den inte gör det hamnar i en byrålåda. Antag att tjugo forskargrupper oberoende av varandra prövar en verkningslös metod. Av ren slump kommer en av dem troligen att få ett resultat som ser övertygande ut. Om bara den gruppen får sin artikel publicerad ser läsaren ett genombrott där det i själva verket finns nitton misslyckanden.

Dessutom finns det i varje studie många små val att göra. Ska den deltagare som somnade räknas med? Ska man mäta direkt efteråt eller en vecka senare? Ska kvinnor och män redovisas var för sig? Varje val kan försvaras. Men den som gör valen efter att ha sett siffrorna kommer, ofta utan att märka det själv, att dras mot dem som ger det snyggaste resultatet. Det är som att skjuta ett skott mot en ladugårdsvägg och därefter måla måltavlan runt hålet.

En lösning som har vunnit mark är att forskare registrerar sin plan i förväg. Innan försöket börjar skriver de ned vad de tror, hur de ska mäta och vilka som ska räknas bort. Planen går sedan att jämföra med den färdiga artikeln. En del tidskrifter har gått ett steg längre och bestämmer sig för om de ska publicera en studie redan när planen är inlämnad. Då avgör frågans vikt och metodens kvalitet, inte om svaret råkade bli spännande.

Alla är inte förtjusta. Somliga menar att kravet på en plan kväver upptäckarglädjen, eftersom många framsteg har gjorts av forskare som snubblade över något de inte letade efter. Invändningen har en poäng men bygger på ett missförstånd. Ingen förbjuds att leta fritt. Det som krävs är att man talar om när man har gjort det. En oväntad iakttagelse är en utmärkt början på en undersökning men ett dåligt slut på den.

I den allmänna debatten har krisen ibland använts som ett argument för att inte lita på forskning över huvud taget. Det är en märklig slutsats. Det var inte journalister, politiker eller tvivlare som upptäckte att resultaten inte höll, utan forskarna själva, och de gjorde det med vetenskapens egna metoder. En verksamhet som letar efter sina egna fel och redovisar dem öppet har rimligen större anspråk på vårt förtroende än en som aldrig hittar några.`,
    questions: [
      ['Vad är enligt texten den viktigaste orsaken till att så många resultat inte gick att upprepa?', 'Att forskare belönas för nya och tydliga resultat.', 'Att forskare medvetet har förfalskat sina siffror.', 'Att de nya försöken gjordes med sämre metoder.', 'Att psykologiska studier är svårare att upprepa än andra.', 3,
        'Tredje stycket: fusk är "knappast huvudförklaringen", utan hederliga människor har arbetat i "ett system som belönar fel saker". Nästa stycke förklarar vilka: det nya och tydliga.'],
      ['Vad vill författaren visa med exemplet om de tjugo forskargrupperna?', 'Att ett slumpresultat kan se ut som en upptäckt när de andra försöken inte syns.', 'Att det krävs minst tjugo försök innan man kan lita på en ny metod.', 'Att forskare som arbetar var för sig oftare gör misstag än de som samarbetar.', 'Att tidskrifter granskar misslyckade försök hårdare än lyckade.', 4,
        'Fjärde stycket: en av tjugo grupper får ett bra resultat av ren slump. Publiceras bara den "ser läsaren ett genombrott där det i själva verket finns nitton misslyckanden".'],
      ['Hur ska bilden av ladugårdsväggen förstås?', 'Forskaren anpassar i efterhand sin metod till det resultat som redan finns.', 'Forskaren mäter så grovt att nästan vilket resultat som helst blir en träff.', 'Forskaren upprepar sitt försök tills resultatet till slut blir det önskade.', 'Forskaren döljer medvetet de mätningar som inte stöder den egna teorin.', 4,
        'Måltavlan målas efter skottet. På samma sätt görs valen "efter att ha sett siffrorna", ofta utan att forskaren märker det. Därför är medvetet döljande inte rätt.'],
      ['Hur ser författaren på dem som på grund av krisen inte litar på forskning?', 'De har dragit fel slutsats, eftersom självgranskning är ett skäl till förtroende.', 'De har rätt, eftersom flertalet vetenskapliga resultat har visat sig vara felaktiga.', 'De har delvis rätt, eftersom forskarna väntade för länge med att erkänna felen.', 'De har missförstått krisen, som egentligen bara gällde ett fåtal tidskrifter.', 4,
        'Sista stycket: det är "en märklig slutsats". En verksamhet som letar efter sina egna fel förtjänar större förtroende än en som aldrig hittar några.'],
    ],
  },
  {
    id: 'las-bokbuss', lang: 'sv', form: 'long', since: S,
    title: 'Ur en utredning om bokbussar (påhittad)',
    text: `Utredningens uppdrag har varit att klarlägga hur biblioteksservice kan ges till dem som bor långt från ett fast bibliotek. Enligt direktiven skulle utredningen inte föreslå hur mycket biblioteken ska få kosta totalt, utan hur de medel som finns kan användas så att skillnaderna mellan tätort och landsbygd minskar. Bakgrunden är att antalet bokbussar har halverats på tjugo år, samtidigt som flera kommuner har stängt sina filialer.

Utredningen har funnit att nedläggningarna sällan har föregåtts av någon analys. I de flesta fall har bussen tagits ur trafik när den har blivit för gammal. En ny buss är en stor utgift som infaller vid ett enda tillfälle, medan en filial kostar ungefär lika mycket varje år. För den som ska få ihop en budget framstår därför bussen som lättare att avstå från, trots att den räknat över hela sin livslängd i regel är billigare per besökare. Beslutet har med andra ord styrts av när kostnaden uppstår snarare än av hur stor den är.

Ett vanligt argument för att avveckla bussarna har varit att digitala tjänster kan ersätta dem. Utredningen delar inte den bedömningen. E-böcker och ljudböcker har onekligen gjort det lättare för många att läsa var de än bor. Men de som utnyttjar de digitala tjänsterna mest är enligt våra undersökningar samma personer som redan besöker ett bibliotek ofta. Bland bussens låntagare är barn under tolv år och personer över sjuttiofem de största grupperna. Båda dessa grupper använder digitala lån i liten omfattning, de yngre för att de behöver en vuxen som hjälper dem och de äldre ofta för att de saknar vana. Att hänvisa dem till en app är därför i praktiken att hänvisa dem till ingenting.

Det bör också framhållas att bussen har en betydelse som inte låter sig mätas i antalet lån. På många hållplatser är den den enda offentliga verksamhet som alls besöker orten. Flera av dem vi har intervjuat beskriver den halvtimme då bussen står stilla som ett av få tillfällen då byns invånare träffas utan att ha bestämt det i förväg.

Den reform som genomfördes för femton år sedan, då ansvaret för bokbussarna flyttades från regionerna till kommunerna, hade ett gott syfte. Tanken var att besluten skulle fattas närmare dem som berörs. I efterhand måste man konstatera att reformen bara till hälften motsvarade förväntningarna. Kommunerna fick ansvaret men inte de pengar som hade följt med det. Dessutom bröts det samarbete som tidigare hade gjort det möjligt för en buss att passera en kommungräns. I dag finns det byar där bussen vänder tre kilometer från en skola, eftersom skolan ligger på fel sida om gränsen.

Mot denna bakgrund föreslår utredningen två åtgärder. För det första bör staten lämna ett särskilt bidrag till inköp av bussar, så att kostnaden kan fördelas över flera år. Bidraget ska inte få användas till driften, eftersom det annars riskerar att ersätta pengar som kommunerna redan lägger. För det andra bör kommuner som vill dela på en buss kunna göra det genom ett enkelt avtal, utan att som i dag behöva bilda ett särskilt förbund.

Utredningen har även övervägt att göra det obligatoriskt för alla kommuner att ha en bokbuss. Ett sådant krav har avvisats. Behoven skiljer sig alltför mycket åt, och i några kommuner har man funnit lösningar som fungerar minst lika bra, till exempel bokhyllor i livsmedelsbutiker som fylls på varje vecka. Det avgörande är inte att det finns en buss utan att den som bor långt bort har någonstans att vända sig.`,
    questions: [
      ['Vad har enligt utredningen ofta varit avgörande när bokbussar har lagts ned?', 'Att hela kostnaden för en ny buss måste betalas på en gång.', 'Att bussarna har visat sig vara dyrare per besökare än filialerna.', 'Att antalet lån på bussarna har minskat under lång tid.', 'Att invånarna hellre har velat ha en fast filial än en buss.', 3,
        'Andra stycket: beslutet har styrts av "när kostnaden uppstår snarare än av hur stor den är". Per besökare är bussen tvärtom i regel billigare.'],
      ['Varför anser utredningen att digitala tjänster inte kan ersätta bussarna?', 'De används sällan av just de grupper som lånar mest på bussarna.', 'De har gjort att färre personer besöker de fasta biblioteken.', 'De innehåller för få böcker för barn och för äldre läsare.', 'De fungerar sämre på platser där det är långt till ett bibliotek.', 2,
        'Tredje stycket: barn och äldre är störst bland bussens låntagare och använder digitala lån "i liten omfattning". Om utbudet eller tekniken säger texten ingenting.'],
      ['Hur karaktäriseras reformen för femton år sedan?', 'Den hade ett bra mål men saknade delar av det som krävdes för att nå det.', 'Den var ett misstag från början, eftersom kommunerna aldrig ville ha ansvaret.', 'Den lyckades föra besluten närmare invånarna men gjorde bussarna betydligt dyrare.', 'Den genomfördes för snabbt och fick därför rivas upp efter bara några år.', 3,
        'Femte stycket: reformen "hade ett gott syfte" men motsvarade "bara till hälften" förväntningarna, eftersom pengarna inte följde med och samarbetet bröts.'],
      ['Vilket av följande är ett av utredningens förslag?', 'Att kommuner lättare ska kunna ha en gemensam buss.', 'Att staten ska betala en del av bussarnas löpande kostnader.', 'Att regionerna ska ta tillbaka ansvaret för bussarna.', 'Att varje kommun ska vara skyldig att ha en buss.', 2,
        'Sjätte stycket: kommuner ska kunna dela på en buss "genom ett enkelt avtal". Bidraget får uttryckligen inte gå till driften, och ett krav på buss i alla kommuner har avvisats.'],
    ],
  },
  {
    id: 'las-mattet', lang: 'sv', form: 'long', since: S,
    title: 'När måttet blir målet',
    text: `I början av 1900-talet hade de franska myndigheterna i Hanoi problem med råttor. Man beslöt att betala en slant för varje död råtta, och för att slippa hantera kropparna nöjde man sig med att invånarna lämnade in svansen. Svansarna strömmade in. Det gjorde också rapporter om att råttor utan svans sprang omkring på gatorna. Den som skar av svansen och släppte råttan fri kunde räkna med att den förökade sig, och därmed också inkomsten. Det sägs till och med att några började föda upp dem.

Historien brukar berättas som ett skämt om byråkrater, men den rymmer något allvarligare. Myndigheterna ville ha färre råttor. Det kunde de inte mäta. Därför mätte de svansar. Så länge ingen visste om det hade svansarna varit ett ganska gott mått, för där det finns många svansar har det funnits många råttor. Men i samma ögonblick som svansen fick ett pris upphörde den att säga något om råttorna.

Den brittiske ekonomen Charles Goodhart formulerade på 1970-talet en iakttagelse som sedan har fått bära hans namn. Den brukar sammanfattas så här: när ett mått blir ett mål slutar det att vara ett bra mått. Den som letar hittar exempel överallt. Skolor som bedöms efter provresultat ägnar sig åt att öva på provet. Sjukhus som bedöms efter väntetider kan korta kön genom att göra det svårare att ställa sig i den. Poliser som bedöms efter antalet uppklarade brott har skäl att välja de enkla.

Det vore lättvindigt att skylla på dem som gör så. De flesta av dem handlar förnuftigt. De har fått veta vad som räknas, och de rättar sig efter det. Den som vill förstå varför en verksamhet beter sig konstigt bör därför börja med att fråga inte vilka som arbetar där, utan vad de bedöms efter.

Betyder det att vi ska sluta mäta? En del dyrköpta erfarenheter tyder på det, och bland lärare och läkare hörs ibland en längtan tillbaka till en tid då man litade på yrkesfolkets omdöme. Jag har svårt att dela den. Det var inte bara ett omdöme man litade på utan också en tystnad. Det fanns skolor där varannan elev gick ut utan att kunna läsa ordentligt, och avdelningar där patienter dog av infektioner som hade gått att undvika. Ingen visste om det, eftersom ingen hade räknat. Siffrorna uppfanns inte för att plåga de duktiga. De uppfanns för att någon till sist skulle få syn på de andra.

Mitt förslag är blygsammare. Använd siffror som man använder en brandvarnare. Den säger till när det kan finnas skäl att gå och se efter, men den säger inte vad som brinner, och ingen förnuftig människa skulle komma på att betala ut lön efter hur sällan den tjuter. Gör man det kommer den snart att vara tyst. Batteriet ligger då i en låda i köket.

Ett mått som inte är kopplat till belöning eller straff är ingen något glad åt att förvanska. Det kan därför fortsätta att vara sant. Det låter kanske som en liten vinst, men den som en gång har försökt styra en verksamhet med siffror som alla inblandade vet är skönmålade inser att den är ganska stor.`,
    questions: [
      ['Varför slutade svansarna enligt författaren att fungera som mått?', 'De gav betalt, och då lönade det sig att skaffa svansar utan att döda råttor.', 'De var svårare att räkna än myndigheterna hade föreställt sig från början.', 'De lämnades in av så många att myndigheterna inte hade råd att betala.', 'De visade bara hur många råttor som hade dött, inte hur många som fanns kvar.', 2,
        'Andra stycket: "i samma ögonblick som svansen fick ett pris upphörde den att säga något om råttorna". Som mått hade den annars varit "ganska gott".'],
      ['Vad anser författaren om de skolor, sjukhus och poliser som nämns i texten?', 'De gör ungefär det som sättet att bedöma dem uppmuntrar till.', 'De fuskar med siffrorna och borde bedömas av någon utomstående.', 'De har missförstått vad de mål som satts upp egentligen går ut på.', 'De skulle arbeta bättre om ingen räknade vad de åstadkommer.', 3,
        'Fjärde stycket: "De har fått veta vad som räknas, och de rättar sig efter det." Att sluta räkna vill författaren däremot inte, vilket framgår av nästa stycke.'],
      ['Vad syftar författaren på med "en tystnad"?', 'Att allvarliga brister kunde pågå utan att någon upptäckte dem.', 'Att lärare och läkare inte vågade kritisera sina chefer.', 'Att patienter och elever aldrig klagade på det de var med om.', 'Att yrkesfolket hade tystnadsplikt om det som hände på arbetet.', 4,
        'Femte stycket: elever gick ut utan att kunna läsa och patienter dog i onödan, men "ingen visste om det, eftersom ingen hade räknat".'],
      ['Vad är poängen med jämförelsen med brandvarnaren?', 'Siffror bör väcka frågor men inte avgöra belöningar.', 'Siffror varnar oftast när det är för sent att göra något.', 'Siffror är bara till nytta om de kontrolleras regelbundet.', 'Siffror bör användas enbart när det verkligen är fara å färde.', 4,
        'Sjätte stycket: varnaren säger när man ska "gå och se efter", men man ska inte "betala ut lön efter hur sällan den tjuter". Då tar någon ur batteriet.'],
    ],
  },
  {
    id: 'las-alen', lang: 'sv', form: 'long', since: S,
    title: 'Ålens hemlighet',
    text: `Det finns djur som människan har känt i årtusenden utan att förstå. Ålen är kanske det främsta exemplet. Den har fiskats, rökts och ätits så länge det har bott folk vid europeiska vattendrag, och under lika lång tid har de som rensade den lagt märke till samma sak: i en ål finns varken rom eller mjölke. Hur kunde det då komma nya ålar?

Aristoteles, som dissekerade fler djur än någon annan under antiken, drog den slutsats som låg närmast till hands. Ålen fortplantade sig inte. Den uppstod ur dyn på sjöbottnen. I dag är det lätt att le åt det, men Aristoteles gjorde inget tankefel. Han hade sett efter, han hade inte hittat några könsorgan, och han litade på sina ögon. Det han saknade var inte noggrannhet utan en uppgift som ingen hade: att ålen utvecklar könsorgan först när den har lämnat våra vatten för gott.

Frågan levde vidare. På 1870-talet skickades en ung student vid universitetet i Wien till Trieste för att leta efter testiklar hos ålen. Han öppnade omkring fyrahundra fiskar och skrev en rapport som inte gav något säkert svar. Studenten hette Sigmund Freud. Många har senare roat sig med att se ett samband mellan det misslyckade letandet och det han sedan ägnade sitt liv åt. Det säger troligen mer om vår förkärlek för goda historier än om Freud.

Vid samma tid var en annan gåta på väg att lösas. I havet hade man länge känt till en liten genomskinlig fisk, platt som ett pilblad, som hade fått ett eget latinskt namn. På 1890-talet kunde italienska forskare som höll sådana fiskar i akvarium se hur de långsamt förvandlades till glasålar. Den lilla fisken var ingen egen art. Den var ålens larv.

Därmed gick det äntligen att ställa en fråga som kunde besvaras: var är larverna som minst? Den danske biologen Johannes Schmidt ägnade nästan två decennier åt den. Han lät båtar på väg över Atlanten dra finmaskiga nät och mätte det som fastnade. Ju längre västerut han kom, desto kortare blev larverna, och de allra minsta fanns i Sargassohavet, öster om den nordamerikanska kusten. Dit måste alltså ålarna simma för att leka, en resa på många hundra mil som de gör utan att äta.

Slutsatsen har stått sig. Men den som läser noga märker att något fattas. Schmidt fann inga lekande ålar. Han fann larver och räknade baklänges. Det dröjde ända till 2022 innan forskare kunde visa att vuxna europeiska ålar som hade försetts med sändare faktiskt tar sig till området, och ännu har ingen sett dem leka där eller hittat ett ägg i det fria. Vi är övertygade om var det sker, och vi har goda skäl att vara det. Vi har bara aldrig varit med.

Under tiden har ålen blivit sällsynt. Antalet glasålar som når Europas kuster har sedan 1970-talet minskat med mer än nio tiondelar, och arten räknas som akut hotad. Orsakerna är flera och går in i varandra: kraftverk, fiske, föroreningar och parasiter. Många vill därför föda upp ål från ägg, så att de vilda kan lämnas i fred. Det har visat sig vara mycket svårt. Den som inte vet under vilka förhållanden ett djur blir till har ingen förlaga att efterlikna.

Här får den gamla gåtan en ny innebörd. Så länge det fanns gott om ål var dess hemlighet en kuriositet, något för filosofer och studenter. Nu är den ett hinder. Det är en påminnelse om att vi sällan i förväg kan veta vilken okunskap som är ofarlig.`,
    questions: [
      ['Hur bedömer författaren Aristoteles slutsats om ålen?', 'Den var fel, men den var rimlig utifrån det som gick att iaktta.', 'Den var fel, eftersom han hade undersökt alltför få ålar.', 'Den var riktig i sak, men den bevisades först långt senare.', 'Den var ogrundad, eftersom han aldrig själv hade sett efter.', 2,
        'Andra stycket: han "gjorde inget tankefel" utan litade på sina ögon. Det som saknades var en uppgift som ingen kände till.'],
      ['Varför nämner författaren Freuds undersökning?', 'Den visar hur svårlöst gåtan var långt fram i tiden.', 'Den visar att Freuds senare teorier byggde på biologi.', 'Den visar att studenter ofta fick uppgifter som ingen annan ville ha.', 'Den visar hur ålens larv till slut kunde kopplas till ålen.', 4,
        'Stycket börjar "Frågan levde vidare", och fyrahundra fiskar gav inget säkert svar. Kopplingen till Freuds senare arbete avfärdar författaren som en god historia.'],
      ['Vad menar författaren med att Schmidt "räknade baklänges"?', 'Att han drog slutsatsen om lekplatsen utifrån var de minsta larverna fanns.', 'Att han började sökandet i Sargassohavet och sedan arbetade sig österut.', 'Att han beräknade ålarnas ålder genom att mäta hur långa de hade hunnit bli.', 'Att han först bestämde sig för ett svar och sedan letade efter stöd för det.', 4,
        'Femte och sjätte stycket: han såg aldrig någon lek, utan följde larverna till den plats där de var minst och därför yngst.'],
      ['Vad har enligt texten gett ålens hemlighet "en ny innebörd"?', 'Att kunskapen nu behövs för att rädda arten.', 'Att forskarna nu har sett hur ålarna leker.', 'Att ålen nu har blivit dyrare att köpa.', 'Att man nu vet vad som har gjort ålen sällsynt.', 2,
        'De två sista styckena: utan att veta hur ålen blir till går den knappast att föda upp. Förr var gåtan "en kuriositet", nu är den "ett hinder".'],
    ],
  },
  {
    id: 'las-arkivet', lang: 'sv', form: 'long', since: S,
    title: 'Recension: Den ordnade oredan (boken är påhittad)',
    text: `Det borde inte gå att skriva en spännande bok om arkiv. Maj Ekelunds "Den ordnade oredan" är till två tredjedelar ett bevis på motsatsen.

Ekelund har arbetat som arkivarie i trettio år, och hon börjar där få andra skulle börja, nämligen i soptunnan. Ett arkiv, skriver hon, är i första hand en plats där man kastar. Av allt papper som en myndighet lämnar efter sig sparas bara några få procent. Resten bränns. Vad framtiden kommer att kunna veta om oss avgörs därför inte av historiker utan av den person som en tisdagseftermiddag bestämmer att en viss sorts kvitton kan gallras efter tio år.

Det är en enkel tanke, men Ekelund vet hur den ska användas. I bokens bästa kapitel följer hon en enda akt: ärendet om en piga i Sundsvall som år 1871 ansökte om fattigvård. Själva ansökan är borta. Kvar finns bara prästens svar, där han avråder från hjälp eftersom kvinnan "yttrat sig på ett opassande sätt". Ekelund vänder och vrider på den meningen i fjorton sidor. Hon kan inte ta reda på vad pigan sade. Däremot kan hon visa varför vi inte får veta det: prästens brev sparades eftersom det var ett beslut, och hennes brev kastades eftersom det bara var en begäran. Den som hade makt lämnade spår, den som bad om något gjorde det inte. Jag har läst tjocka avhandlingar i ämnet som har sagt mindre.

Det är också här som boken får sin egentliga udd. Ekelund vänder sig mot föreställningen att arkivet skulle vara ett slags minne. Ett minne glömmer slumpmässigt, menar hon, medan ett arkiv glömmer enligt en plan. Den som forskar i gamla handlingar måste därför alltid ställa två frågor: vad står det här, och vad skulle ha legat bredvid? Det låter självklart när hon säger det. Men det är en sorts självklarhet som är lätt att nicka åt och svår att leva efter, och jag tänker själv med viss rodnad på ett par egna artiklar.

Så långt är allt gott och väl. I den sista tredjedelen lämnar Ekelund papperet och ger sig i kast med det digitala. Här blir hon plötsligt profet, och det klär henne inte. Hon förutspår att vår tid kommer att bli en svart lucka i historien, eftersom ingen kommer att kunna öppna våra filer. Det är möjligt. Men det har sagts förut, av andra och med bättre kunskap om hur filer faktiskt förvaras, och den författare som nyss ägnade fjorton sidor åt en mening ägnar nu en mening åt frågor som hade behövt fjorton sidor. Att mängden digital information samtidigt gör det möjligt att spara också det som pigan skrev nämner hon bara i en fotnot. Det är synd, för just den fotnoten hade kunnat vara början på en annan och mer oväntad bok.

Språket håller däremot hela vägen. Ekelund skriver torrt och roligt, utan den hänförelse över damm och gulnat papper som så ofta vidlåder genren. Hon älskar inte arkivet. Hon misstror det, på det sätt som man bara kan misstro något man känner väl. Det gör henne till en ovanligt pålitlig vägvisare.

Den som köper boken för att få veta hur framtidens arkiv kommer att se ut blir besviken. Den som vill förstå varför det förflutna ser ut som det gör bör köpa den genast och lägga ifrån sig den efter sidan 190.`,
    questions: [
      ['Vilken är recensentens samlade bedömning av boken?', 'Den är utmärkt så länge den handlar om äldre arkiv.', 'Den är välskriven men saknar egna tankar.', 'Den är för teknisk för att intressera vanliga läsare.', 'Den blir bättre ju närmare vår egen tid den kommer.', 2,
        'Två tredjedelar prisas, medan den sista tredjedelen om det digitala kritiseras. Rådet att lägga ifrån sig boken efter sidan 190 säger samma sak.'],
      ['Vad illustrerar akten om pigan i Sundsvall enligt Ekelund?', 'Att det som bevaras speglar vem som hade makt att besluta.', 'Att präster ofta hade fel när de bedömde fattiga människor.', 'Att äldre arkiv har skötts slarvigare än moderna.', 'Att man med tålamod kan återskapa det som har försvunnit.', 3,
        'Tredje stycket: beslutet sparades och begäran kastades. "Den som hade makt lämnade spår." Vad pigan sade kan Ekelund däremot inte ta reda på.'],
      ['Varför anser Ekelund att ett arkiv inte kan liknas vid ett minne?', 'Det som saknas i arkivet har valts bort med avsikt.', 'Det som finns i arkivet går aldrig att ändra i efterhand.', 'Det som arkivet rymmer är större än vad någon kan minnas.', 'Det som arkivet bevarar har ingen själv varit med om.', 3,
        'Fjärde stycket: "Ett minne glömmer slumpmässigt … medan ett arkiv glömmer enligt en plan."'],
      ['Vad kritiserar recensenten genom att skriva att Ekelund, som nyss ägnade fjorton sidor åt en mening, nu gör tvärtom?', 'Att Ekelund behandlar den digitala frågan alltför ytligt.', 'Att Ekelund har blivit kortfattad för att göra boken lättläst.', 'Att Ekelund upprepar det som hon redan har sagt tidigare i boken.', 'Att Ekelund inte längre ger några exempel från sitt eget arbete.', 4,
        'Femte stycket: frågor "som hade behövt fjorton sidor" får en enda mening. Det är en kritik av ytlighet, skriven som en elegant omvändning av berömmet.'],
    ],
  },
  {
    id: 'las-spraket', lang: 'sv', form: 'long', since: S,
    title: 'Vem bestämmer över språket?',
    text: `Våren 1906 fick de svenska skolorna besked om att barnen skulle sluta stava som sina föräldrar. Hv skulle bli v, så att hvem blev vem. Dt skulle bli tt eller t, så att godt blev gott. Och f skulle inte längre få låta som v: af blev av. Beslutet fattades av ecklesiastikminister Fridtjuv Berg, själv en gammal folkskollärare, och motivet var praktiskt. Barn från enkla förhållanden gick få år i skolan, och många av de åren gick åt till att lära sig bokstäver som inte hördes.

Motståndet lät inte vänta på sig. Författare, professorer och föräldrar protesterade, Svenska Akademien var emot, och argumenten är bekanta för den som har följt senare språkstrider. Man varnade för att banden till den äldre litteraturen skulle klippas av. Man menade att det var de lata som belönades. Framför allt ansåg man att staten inte hade där att göra. Språket tillhörde alla, och just därför fick ingen ändra på det.

Protesterna klingade av, och inom några decennier hade nästan alla gått över till den nya stavningen. I dag är det den gamla som ser konstlad ut. Det är lätt att dra slutsatsen att språk kan styras, bara den som styr är tillräckligt envis.

Jämför med en annan förändring. Ända in på 1960-talet var det i Sverige svårt att tala till en främling utan att göra fel. Ni uppfattades av många som nedlåtande, du var förbehållet vänner och familj, och titeln krävde att man kände till den. Man sade därför saker som "Vad får det lov att vara?" för att slippa välja. Under några få år löstes knuten upp, och svenskarna började säga du till nästan alla. Ofta får generaldirektören Bror Rexed äran av detta, eftersom han 1967 hälsade sin personal välkommen med beskedet att han tänkte säga du. Men när Rexed höll sitt tal var förändringen redan i full gång på arbetsplatser, i tidningar och bland de unga. Han öppnade en dörr som redan stod på glänt.

De två historierna verkar peka åt olika håll. I den ena beslutade staten och folket följde efter. I den andra gick folket före, och en myndighetschef gav efteråt förändringen ett ansikte. Skillnaden blir mindre om man ser på vad som faktiskt ändrades. Reformen 1906 rörde skriften, och skriften är en teknik som måste läras ut. Den som bestämmer över skolan bestämmer över den. Men uttalet var redan förändrat. Ingen hade på länge sagt h i hvem. Berg ändrade inte språket, han lät stavningen hinna i kapp det. Även han öppnade alltså en dörr som stod på glänt. Den var bara tyngre.

Med det i minnet kan man se på vår egen tids strider. När ordet hen togs in i Svenska Akademiens ordlista 2015 påstod somliga att Akademien tvingade på folket ett ord, medan andra firade att ordet äntligen hade blivit tillåtet. Båda missförstod vad en ordlista gör. Den delar inte ut tillstånd. Den noterar vilka ord som används så mycket att en läsare kan behöva slå upp dem. Hade ingen använt ordet hade det inte hjälpt att trycka det.

Betyder det att språkvård är meningslös? Knappast. Den som skriver begripligt om skatter eller mediciner gör nytta, och en myndighet som rekommenderar en term gör det lättare för alla som annars hade använt fem. Men språkvårdaren liknar mer en trädgårdsmästare än en arkitekt. Hon kan beskära, stödja och ge ljus åt det som växer. Hon kan inte rita ett träd och vänta sig att det kommer upp.`,
    questions: [
      ['Vilket var enligt texten huvudskälet till stavningsreformen 1906?', 'Att lättare stavning skulle spara tid för barn med kort skolgång.', 'Att den nya stavningen skulle föra svenskan närmare andra språk.', 'Att lärarna själva hade svårt att komma ihåg de gamla reglerna.', 'Att staten ville stärka sin makt över skolan och litteraturen.', 1,
        'Första stycket: barn från enkla förhållanden gick få år i skolan, och många av åren gick åt till "bokstäver som inte hördes".'],
      ['Vad vill författaren säga om Bror Rexeds betydelse för du-reformen?', 'Han gav sitt namn åt en förändring som redan pågick.', 'Han fick svenskarna att börja säga du till främlingar.', 'Han försökte utan framgång bromsa en ny vana.', 'Han var den förste som vågade säga du på en arbetsplats.', 2,
        'Fjärde stycket: förändringen "var redan i full gång", och han "öppnade en dörr som redan stod på glänt".'],
      ['Varför menar författaren att skillnaden mellan de två förändringarna är mindre än den verkar?', 'I båda fallen hade språket i praktiken redan förändrats.', 'I båda fallen var det till slut staten som fattade beslutet.', 'I båda fallen dröjde det flera decennier innan folket följde efter.', 'I båda fallen gällde det hur ord uttalas och inte hur de skrivs.', 4,
        'Femte stycket: uttalet var redan förändrat 1906, och Berg "lät stavningen hinna i kapp det". Även han öppnade alltså en dörr på glänt.'],
      ['Vad innebär liknelsen vid trädgårdsmästaren?', 'Att språkvård kan påverka det som redan finns men inte skapa språk på beställning.', 'Att språkvård kräver tålamod, eftersom förändringar tar flera generationer.', 'Att språkvård främst går ut på att ta bort ord som inte längre behövs.', 'Att språkvård bör överlåtas åt dem som har utbildning i ämnet.', 4,
        'Sista stycket: hon kan "beskära, stödja och ge ljus" men inte "rita ett träd och vänta sig att det kommer upp".'],
    ],
  },
  {
    id: 'las-kaffet', lang: 'sv', form: 'long', since: S,
    title: 'Tvillingarna och kaffet',
    text: `Historien är nästan för bra. Gustav III, som var övertygad om att kaffe var ett gift, ska ha låtit benåda två dödsdömda tvillingar på ett villkor: den ene skulle varje dag dricka tre kannor kaffe, den andre lika mycket te. Två läkare fick i uppdrag att övervaka försöket och anteckna när bröderna dog. Först avled den ene läkaren, sedan den andre. Därefter mördades kungen. Tedrickaren dog till sist vid åttiotre års ålder, och hur länge kaffedrickaren levde vet ingen, för då fanns det ingen kvar som skrev upp det.

Berättelsen har tryckts i otaliga böcker och tidningar, ibland med tillägget att detta var Sveriges första kliniska försök. Det finns bara en svårighet. Ingen har kunnat visa att det har ägt rum.

Den som letar efter tvillingarna i samtidens handlingar letar förgäves. Ingen benådning är känd, inga läkare nämns vid namn i någon tidig källa och inga anteckningar har hittats. Det bevisar förstås inte att försöket aldrig gjordes. Papper försvinner. Men ett försök av det slaget skulle ha lämnat spår på flera håll: hos domstolen, i fängelset, i hovets räkenskaper och i läkarnas brev. Att det är tyst på ett ställe betyder ingenting. Att det är tyst på alla är svårare att bortse från.

Varför har historien då överlevt? En förklaring är att den på ett ungefär passar ihop med det vi vet. Kaffe var verkligen omstritt. Mellan 1750-talet och 1820-talet förbjöds det i Sverige vid flera tillfällen, och brännare och koppar kunde tas i beslag. Skälen var dock mindre medicinska än man kan tro. Kaffe måste köpas från utlandet och betalas med silver, och i ett land med ständigt tom kassa sågs det som ett slöseri. Läkarnas varningar fanns där, men de kom väl till pass snarare än att de låg bakom besluten. Förbuden blev aldrig långvariga. De var svåra att övervaka, och i längden visade det sig mer lönande att belägga kaffet med tull än att förbjuda det.

En annan förklaring är hur berättelsen är byggd. Den har en mäktig man som tar miste, två experter som dör före sina försökspersoner och en slutpoäng som låter oss dricka vår nästa kopp med gott samvete. Den som berättar den framstår som beläst utan att ha behövt läsa. Det är egenskaper som gör att en historia förs vidare, och ingen av dem har med sanningen att göra.

Det är värt att lägga märke till vad som händer när uppgiften upprepas. En tidning hänvisar till en bok, boken till en äldre tidning och den äldre tidningen till "gamla källor". För läsaren ser det ut som tre vittnen. I själva verket är det ett enda som hörs genom tre väggar. Antalet gånger en sak har tryckts säger något om hur omtyckt den är, inte om hur säker den är.

Jag skulle inte vilja förbjuda någon att berätta om tvillingarna. Det är en utmärkt historia, och förbud har, som vi har sett, dålig verkan när det gäller kaffe. Men den bör berättas som det den är. Om man byter ut "det var så att" mot "det sägs att" förlorar den nästan ingenting av sitt behag. Det enda som går förlorat är rätten att använda den som bevis.`,
    questions: [
      ['Hur resonerar författaren om att det saknas källor till försöket?', 'Tystnaden väger tungt, eftersom försöket borde ha lämnat spår på många platser.', 'Tystnaden bevisar att försöket är påhittat, eftersom hovet alltid förde anteckningar.', 'Tystnaden har liten betydelse, eftersom gamla handlingar så ofta har gått förlorade.', 'Tystnaden tyder på att någon medvetet har velat dölja det som hände.', 4,
        'Tredje stycket: att det är tyst på ett ställe betyder ingenting, men på alla "är svårare att bortse från". Författaren säger samtidigt uttryckligen att det inte är ett bevis.'],
      ['Vilket var enligt texten det främsta skälet till att kaffet förbjöds?', 'Landet ansågs inte ha råd med importen.', 'Läkarna hade visat att drycken var skadlig.', 'Kungen ville skydda de inhemska bryggerierna.', 'Kaffehusen sågs som platser för uppror.', 2,
        'Fjärde stycket: kaffet måste "betalas med silver" och sågs som slöseri. Läkarnas varningar "kom väl till pass snarare än att de låg bakom besluten".'],
      ['Vad menar författaren med "ett enda som hörs genom tre väggar"?', 'Att flera källor bygger på varandra och därför inte stöder varandra.', 'Att den ursprungliga berättelsen har blivit alltmer förvanskad med tiden.', 'Att vittnen till försöket har hindrats från att tala öppet om saken.', 'Att tidningar sällan kontrollerar uppgifter som de hämtar ur böcker.', 4,
        'Sjätte stycket: källorna hänvisar till varandra. Det ser ut som tre vittnen men är ett. Att berättelsen har förändrats på vägen säger texten inte.'],
      ['Vilken inställning har författaren till att historien fortsätter att berättas?', 'Det är harmlöst om det framgår att den inte är belagd.', 'Det är olyckligt, eftersom den sprider fel kunskap om kaffe.', 'Det är nödvändigt, eftersom den säger något sant om sin tid.', 'Det är likgiltigt, eftersom ingen längre tror på den.', 2,
        'Sista stycket: historien är "utmärkt" men "bör berättas som det den är", med "det sägs att". Den ska bara inte användas som bevis.'],
    ],
  },

  // ---------- Kortare texter, två frågor ----------
  {
    id: 'las-ordet', lang: 'sv', form: 'short', since: S,
    title: 'Vem får ordet? (påhittad avhandling)',
    text: `I en ny avhandling i kommunikationsvetenskap har Petra Hallgren filmat och analyserat åttiosex arbetsmöten på nio svenska företag. Syftet var att ta reda på vad som avgör vilka som kommer till tals. Att chefer talar mest var väntat. Mer förvånande var att de deltagare som talade minst inte var de som hade minst att säga.

Efter varje möte fick deltagarna enskilt svara på om det fanns något som de hade velat ta upp men inte tagit upp. Fyra av tio svarade ja. Bland dem som nästan inte hade sagt något var andelen ännu högre. Det vanligaste skälet var varken blyghet eller rädsla för kritik, utan att tillfället hade försvunnit. När de hade formulerat sin tanke hade samtalet redan gått vidare.

Hallgren mätte också pauserna. I genomsnitt dröjde det en halv sekund från det att en person tystnade tills nästa började tala. På några få möten var pausen mer än dubbelt så lång, och på dem var ordet betydligt jämnare fördelat. Skillnaden fanns kvar när hon tog hänsyn till hur många som deltog och hur väl de kände varandra.

Det är frestande att dra slutsatsen att längre pauser får fler att tala. Hallgren är försiktigare än så. Det kan lika gärna vara så att grupper där alla är vana att komma till tals också har lärt sig att vänta. För att skilja möjligheterna åt skulle man behöva ändra pausernas längd med avsikt och se vad som händer, och det är vad hon tänker göra härnäst.

Ett resultat är hon däremot säker på. I de företag där mötesledaren regelbundet frågade om någon hade något att tillägga steg andelen som talade knappt alls. Frågan ställdes nästan alltid till hela gruppen på en gång, och då svarade de som redan hade talat.`,
    questions: [
      ['Vad hindrade enligt avhandlingen oftast deltagarna från att säga det de hade tänkt på?', 'De hann inte innan samtalet hade bytt ämne.', 'De var oroliga för vad de andra skulle tycka.', 'De ansåg att det som skulle sägas redan var sagt.', 'De visste inte när de förväntades säga något.', 2,
        'Andra stycket: skälet var "varken blyghet eller rädsla för kritik, utan att tillfället hade försvunnit".'],
      ['Varför vill Hallgren göra ett försök med pausernas längd?', 'För att avgöra vad som är orsak och vad som är verkan.', 'För att pauserna på de filmade mötena var svåra att mäta.', 'För att ta reda på hur långa pauser som deltagarna uppskattar.', 'För att de undersökta företagen var för få för att ge säkra siffror.', 4,
        'Fjärde stycket: längre pauser kan göra att fler talar, men det kan också vara så att jämlika grupper väntar längre. Bara ett försök kan "skilja möjligheterna åt".'],
    ],
  },
  {
    id: 'las-kartan', lang: 'sv', form: 'short', since: S,
    title: 'Den platta sanningen',
    text: `Man kan inte platta till ett apelsinskal utan att det spricker. Den som ritar en karta över jorden har samma problem och måste därför bestämma sig för vad som ska bli fel.

När Gerhard Mercator år 1569 gav ut sin berömda världskarta hade han bestämt sig. Hans karta var gjord för sjömän. En rät linje på papperet motsvarar en kurs som kan hållas med kompass hela vägen, och för den som ska över Atlanten är det en ovärderlig egenskap. Priset är att allt som ligger långt från ekvatorn blåses upp. På Mercators karta ser Grönland ut att vara ungefär lika stort som Afrika. I verkligheten ryms Grönland omkring fjorton gånger i Afrika.

Kartan blev en succé, inte bara på fartygen utan också i klassrummen, där ingen hade någon kompass. Det är det som senare har lett till kritik. Generationer av skolbarn har vuxit upp med en bild av världen där Europa är stort och Afrika litet. En del kritiker har ansett att kartan är ett uttryck för europeisk självgodhet.

Det är att göra Mercator orätt. Han blåste inte upp Europa för att smickra det, utan för att linjerna skulle bli raka, och Grönland hade inga beundrare att smickra. Däremot är det rimligt att undra varför en karta som var gjord för att navigera fick hänga kvar i rum där man borde ha lärt sig något annat.

Felet låg alltså inte i kartan utan i användningen. Det finns i dag kartor som återger ytorna rätt, men på dem ser länderna i stället ut att ha hängts upp på tork. Den som vill se jorden som den är får skaffa sig en glob. Den går dåligt ned i en ryggsäck, men den ljuger inte.`,
    questions: [
      ['Vilken kritik riktar författaren mot hur kartan har använts?', 'Den har använts i undervisning trots att den var avsedd för något annat.', 'Den har använts av sjömän trots att den ger fel bild av avstånden.', 'Den har använts för att få Europa att framstå som viktigare än det är.', 'Den har använts så länge att ingen har velat ta fram någon bättre.', 3,
        'Fjärde stycket: författaren undrar varför "en karta som var gjord för att navigera" fick hänga kvar i klassrummen. Att avsikten var att lyfta fram Europa är andra kritikers tolkning, och den avvisar författaren.'],
      ['Varför nämner författaren att Grönland "hade inga beundrare att smickra"?', 'För att visa att förstoringen inte kan förklaras med fördomar.', 'För att visa att Grönland var okänt när kartan ritades.', 'För att visa att kartan är mest missvisande i norr.', 'För att visa att andra kartor behandlar Grönland bättre.', 4,
        'Grönland är det som förstoras mest. Hade syftet varit att lyfta fram mäktiga länder hade just Grönland inte blivit så stort.'],
    ],
  },
  {
    id: 'las-halen', lang: 'sv', form: 'short', since: S,
    title: 'Hålen som inte fanns',
    text: `Under andra världskriget ville det amerikanska flygvapnet skydda sina bombplan bättre. Pansar är tungt, så man kunde inte klä in hela planet. Man undersökte därför de plan som kom tillbaka och förde noga bok över var kulhålen satt. De var många i vingarna och i flygkroppen men få i motorerna. Slutsatsen tycktes given: förstärk vingarna och kroppen.

Statistikern Abraham Wald, som hade flytt till USA från Österrike, arbetade i en grupp som skulle räkna på saken. Han påpekade det som ingen verkade ha tänkt på. Man hade bara undersökt de plan som kom hem. Fienden siktade knappast med sådan precision att motorerna undveks. Om det saknades hål i motorerna måste det bero på att de plan som träffats där låg på havets botten. Det var alltså de oskadade delarna som behövde pansar.

Berättelsen har blivit en klassiker, och liksom de flesta klassiker har den slipats till med tiden. Walds egna rapporter består mest av formler. Men tankefelet som den beskriver är verkligt, och det är vanligt. Den som läser intervjuer med framgångsrika företagare får veta att de trodde på sin idé, tog risker och vägrade ge upp. Det gjorde säkert också många av dem som gick i konkurs, men dem är det ingen som intervjuar.

Likadant är det med påståendet att man byggde bättre förr. De gamla hus vi ser omkring oss är ofta mycket välbyggda. Det är därför de fortfarande står där.

Att se det som finns är lätt. Det svåra är att komma ihåg att fråga vad det är man inte ser, och varför.`,
    questions: [
      ['Varför borde enligt Wald just motorerna förstärkas?', 'De plan som hade träffats i motorerna hade inte återvänt.', 'De plan som undersöktes hade fått flest hål i motorerna.', 'De var den del av planet som fienden siktade mest på.', 'De var den minsta delen och krävde därför minst pansar.', 3,
        'Andra stycket: bristen på hål i motorerna visar att en träff där var dödlig. Man hade "bara undersökt de plan som kom hem".'],
      ['Vad vill författaren visa med exemplet om gamla hus?', 'Att de sämre husen från samma tid redan är borta.', 'Att kunskapen om hur man bygger har gått förlorad.', 'Att gamla hus har förstärkts på samma sätt som planen.', 'Att vi glömmer hur mycket det kostar att underhålla dem.', 3,
        'Det är samma tankefel som med planen: vi ser bara det som har klarat sig. "Det är därför de fortfarande står där" betyder att de dåliga husen har rivits.'],
    ],
  },
  {
    id: 'las-statyer', lang: 'sv', form: 'short', since: S,
    title: 'De vita statyernas färg',
    text: `Få saker förknippas så starkt med antiken som den vita marmorn. Den har fått stå för klarhet, måttfullhet och renhet, och arkitekter från renässansen och framåt har byggt vita hus för att likna de gamla grekerna. Det är därför en smula pinsamt att de gamla grekerna inte hade vita statyer.

De var målade. Under mikroskop och i ultraviolett ljus har forskare hittat rester av rött, blått, gult och guld i hår, kläder och ögonbryn. Skriftliga källor från antiken talar dessutom om statymålare som om yrket var lika självklart som stenhuggarens. Färgen hade sin plats i helheten, och den som skulpterade räknade med den.

Att statyerna ser vita ut beror på att färgen har försvunnit. Pigmenten bleknade i solen, regnade bort eller blev kvar i jorden när statyerna grävdes upp. Resten tog vi hand om själva. Långt in på 1900-talet skrubbade museer bort det som satt kvar, i tron att det var smuts.

Mest intressant är att detta egentligen inte är någon ny upptäckt. Redan på 1800-talet påpekade flera arkeologer att det fanns färgspår, och några lät tillverka målade kopior. De möttes av löje. Det var inte bevisen som saknades utan viljan att se dem. Den vita statyn hade blivit ett ideal, och ett ideal låter sig inte vederläggas av lite rött i en mungipa.

När museer i dag ställer ut färglagda rekonstruktioner reagerar besökarna ofta med obehag. Statyerna ser billiga ut, säger de, nästan som dockor. Det är en ärlig reaktion, och den säger något. Men det den säger handlar inte om antikens smak. Den handlar om vår.`,
    questions: [
      ['Vad hindrade enligt författaren 1800-talets forskare från att godta att statyerna hade varit målade?', 'Det stred mot den bild av antiken som de höll fast vid.', 'De få färgspår som fanns kvar kunde tolkas som smuts.', 'De antika texter som nämnde statymålare var ännu okända.', 'De kopior som tillverkades såg alltför billiga ut.', 3,
        'Fjärde stycket: "Det var inte bevisen som saknades utan viljan att se dem. Den vita statyn hade blivit ett ideal." Smuts och billigt utseende gäller museerna och dagens besökare.'],
      ['Vad vill författaren säga med textens två sista meningar?', 'Att vårt obehag visar vad vi själva har vant oss vid.', 'Att antikens människor saknade det vi kallar god smak.', 'Att rekonstruktionerna inte visar hur statyerna såg ut.', 'Att besökarna bör lära sig mer innan de går på museum.', 3,
        'Reaktionen "handlar inte om antikens smak" utan om vår. Att statyerna ser billiga ut är alltså vår vana vid det vita som talar.'],
    ],
  },
  {
    id: 'las-preskription', lang: 'sv', form: 'short', since: S,
    title: 'Varför glömmer rätten?',
    text: `Den som har lånat tusen kronor av en vän och aldrig blir påmind behöver enligt svensk lag inte betala tillbaka efter tio år. Skulden är då preskriberad. För många låter det orättvist. Ett löfte är väl ett löfte, hur gammalt det än är?

Man kan försvara ordningen på flera sätt. Det första skälet är bevisen. Efter tio år har kvitton försvunnit och minnen bleknat. Tvingades domstolar pröva gamla krav skulle de ofta få gissa, och den som redan hade betalat men slängt kvittot kunde få betala en gång till.

Det andra skälet är tryggheten. Den som har handlat i god tro och ordnat sitt liv efter det ska inte behöva leva med att något glömt dyker upp och välter alltihop. Det gäller i synnerhet arvingar, som kanske aldrig har hört talas om skulden.

Det tredje skälet nämns mer sällan men är kanske det viktigaste. Preskriptionen riktar sig till den som har en fordran. Den säger: är detta viktigt för dig, så hör av dig. Mer än så krävs inte. En påminnelse räcker för att tiden ska börja räknas om från början. Den som låter tio år gå utan att skicka ens ett brev har själv visat hur mycket saken betyder.

Alla krav behandlas inte lika. Ett företag som säljer något till en konsument har bara tre år på sig, eftersom företag antas ha ordning på sina papper. Åt andra hållet har man gått när det gäller de allra grövsta brotten. Mord preskriberas inte längre i Sverige. Där har intresset av att få veta sanningen ansetts väga tyngre än intresset av att få lägga det förflutna bakom sig, och ny teknik har dessutom gjort att gamla bevis ibland säger mer i dag än när de samlades in.

Preskriptionen är alltså inte glömska. Den är ett svar på frågan om vem som ska bära risken för att tiden går.`,
    questions: [
      ['Vilket är enligt författaren det skäl för preskription som kanske är viktigast?', 'Att den som har ett krav får anledning att bevaka det.', 'Att domstolar slipper lägga tid på små och gamla skulder.', 'Att den som är skyldig pengar ska få en ny chans i livet.', 'Att arvingar inte ska drabbas av skulder som de inte känt till.', 3,
        'Fjärde stycket: preskriptionen säger till fordringsägaren "är detta viktigt för dig, så hör av dig". Arvingarna hör till det andra skälet.'],
      ['Varför har mord undantagits enligt texten?', 'Behovet av att klara upp brottet har bedömts vara större än behovet av att kunna gå vidare.', 'Den som har begått mord har inte handlat i god tro och förtjänar därför inget skydd.', 'De anhöriga har rätt att själva avgöra när ett ärende ska anses vara avslutat.', 'Bevisen i mordfall förvaras numera så säkert att de aldrig behöver ifrågasättas.', 2,
        'Femte stycket: "intresset av att få veta sanningen" har ansetts väga tyngre. Ny teknik kan ge gamla bevis nytt värde, men texten säger inte att de är säkra.'],
    ],
  },
  {
    id: 'las-lampan', lang: 'sv', form: 'short', since: S,
    title: 'Lampan som drog mer',
    text: `År 1865 oroade sig den brittiske ekonomen William Stanley Jevons för att kolet skulle ta slut. Många av hans samtida var lugnare. Ångmaskinerna blev ju allt bättre, och en maskin som drar hälften så mycket kol borde få kolet att räcka dubbelt så länge.

Jevons vände på resonemanget. När maskinen drar mindre blir det billigare att använda den. Då lönar det sig att skaffa fler maskiner och att använda dem till sådant som tidigare var för dyrt. Den samlade förbrukningen kan därför öka just för att varje enskild maskin har blivit sparsammare. Historien gav honom rätt, åtminstone när det gällde kolet. Förbrukningen steg i decennier.

Tanken går i dag under namnet rekyleffekten, och den är användbar långt utanför gruvorna. Den som byter till lampor som drar en tiondel så mycket el låter dem gärna lysa hela natten och sätter upp några till i trädgården. Den som köper en snålare bil finner att det har blivit billigare att pendla och flyttar längre bort.

Ofta används exemplen som argument för att effektivisering är bortkastad. Så långt ger Jevons knappast stöd. Hur stor rekylen blir beror på hur mycket mer vi vill ha av det som har blivit billigt. Ingen diskar fem gånger om dagen för att diskmaskinen är snål. De flesta undersökningar tyder på att vanliga hushåll förlorar en del av besparingen på detta sätt men sällan hela.

Slutsatsen är snarare att teknik och priser måste gå hand i hand. Blir något effektivare samtidigt som det beskattas lite hårdare försvinner frestelsen att slösa bort vinsten. Ingenjören kan göra lampan bättre. Men det är inte ingenjören som släcker den.`,
    questions: [
      ['Vad gick Jevons resonemang ut på?', 'Att sparsammare maskiner kan leda till att mer kol används totalt.', 'Att ångmaskinerna aldrig skulle kunna bli tillräckligt effektiva.', 'Att kolet skulle räcka längre om det fördelades på fler maskiner.', 'Att kolets pris borde höjas för att tillgångarna skulle räcka.', 2,
        'Andra stycket: när maskinen drar mindre blir den billigare att använda, och då används fler maskiner till mer. Prishöjning är författarens egen slutsats, inte Jevons.'],
      ['Hur ser författaren på rekyleffekten i vanliga hushåll?', 'Den minskar vinsten med effektivare teknik men tar sällan bort den.', 'Den gör att effektivare teknik i hemmet oftast är bortkastad.', 'Den märks tydligast när det gäller disk och andra dagliga sysslor.', 'Den har överdrivits av dem som vill sälja effektivare produkter.', 3,
        'Fjärde stycket: hushållen förlorar "en del av besparingen … men sällan hela". Disken är exemplet på när rekylen uteblir.'],
    ],
  },
  {
    id: 'las-oronmask', lang: 'sv', form: 'short', since: S,
    title: 'Låten som inte går hem',
    text: `De flesta vet hur det är. En refräng har satt sig, och den går runt, ofta bara några sekunder av den, timme efter timme. Fenomenet kallas öronmask, och när forskare frågar människor om det svarar de allra flesta att de råkar ut för det minst en gång i veckan.

Det är inte vilka låtar som helst som fastnar. De som ofta nämns är sådana man har hört nyligen och många gånger, och melodierna är i regel lätta att sjunga men har något litet som sticker ut: ett oväntat hopp, en upprepad ton. För enkelt och för svårt tycks båda vara dåligt. Det förklarar varför reklammakare kan sitt hantverk, men inte varför hjärnan gör så här.

En ledtråd är när det händer. Öronmaskar kommer sällan när vi är upptagna av något krävande. De kommer när vi diskar, går till bussen eller väntar. Några forskare jämför med en skärmsläckare: när uppmärksamheten inte behövs någon annanstans fyller hjärnan tomrummet med något som ligger nära till hands.

Den som vill bli av med eländet får olika råd. Att anstränga sig för att inte tänka på låten fungerar dåligt, eftersom man då måste hålla reda på vad det är man inte ska tänka på. Bättre resultat har rapporterats av dem som löser ett lagom svårt korsord. I ett försök hjälpte det till och med att tugga tuggummi. Den vanligaste tolkningen är att vi sjunger tyst för oss själva med samma muskler som vi talar med, och att käkarna då är upptagna.

De flesta som tillfrågas uppger förresten att deras senaste öronmask var ganska trevlig. Att vi tror att de är plågsamma kan bero på att det bara är de plågsamma vi minns.`,
    questions: [
      ['Vad vill forskarna förklara med jämförelsen med en skärmsläckare?', 'Varför öronmaskar kommer när hjärnan har lite att göra.', 'Varför öronmaskar består av samma korta bit om och om igen.', 'Varför öronmaskar försvinner av sig själva efter en stund.', 'Varför öronmaskar skyddar hjärnan mot för många intryck.', 2,
        'Tredje stycket: när uppmärksamheten inte behövs "fyller hjärnan tomrummet". En skärmsläckare går i gång när datorn inte används.'],
      ['Varför är det enligt texten svårt att bara låta bli att tänka på låten?', 'Försöket kräver i sig att man har låten i tankarna.', 'Försöket är tröttande och gör hjärnan mer mottaglig.', 'Försöket sätter i gång de muskler som man sjunger med.', 'Försöket får låten att kännas mer plågsam än den är.', 2,
        'Fjärde stycket: "man måste då hålla reda på vad det är man inte ska tänka på". Musklerna hör till förklaringen av tuggummit.'],
    ],
  },
  {
    id: 'las-kon', lang: 'sv', form: 'short', since: S,
    title: 'Till köns försvar',
    text: `Det talas mycket om vad som håller ihop ett samhälle. Somliga nämner språket, andra lagarna, och de högtidliga nämner historien. Jag vill slå ett slag för nummerlappen.

Gå in på ett apotek en måndag klockan fem. Där står en direktör, två skolbarn, en man som har skurit sig på något och en kvinna som ska ha samma recept som förra månaden. De har ingenting gemensamt utom en liten papperslapp, och den säger åt dem alla samma sak: du är inte viktigare än någon annan, men du är inte heller mindre viktig. Jag vet inte många dokument som uttrycker den tanken så kort. De flesta författningar behöver flera hundra sidor.

Man har invänt att kön är slöseri med tid. Det är riktigt. Det är också det fina. Vore tiden gratis skulle det inte kosta direktören något att stå där, och då vore det ingen gest att han gör det. Han betalar med samma mynt som skolbarnen, och det myntet har han inte mer av än de.

Naturligtvis finns det de som har förslag till förbättringar. Man skulle kunna betala lite extra och få gå före. Det finns redan på flygplatser, där en särskild fil leder förbi oss andra, avskild med ett rep. Repet är av sammet, för att vi inte ska ta illa upp. Jag förstår att det är effektivt. Den som har bråttom får det han behöver, och den som har gott om tid kan stå kvar och ha det. Man kan utan svårighet tänka sig samma ordning på akuten, i skolan och i vallokalen.

Själv tänker jag fortsätta att stå. Jag har nummer 74, och de är på 52. Framför mig tittar någon på klockan och suckar, bakom mig suckar någon till svar. Det är inte vackert, och det är långt ifrån kärlek till nästan. Men vi går inte före, och det är mer än man kan säga om de flesta som talar om gemenskap.`,
    questions: [
      ['Vad är det som författaren ser i nummerlappen?', 'Ett enkelt uttryck för att alla är lika mycket värda.', 'Ett exempel på hur krångligt samhället har blivit.', 'Ett sätt för människor att lära känna varandra.', 'Ett bevis på att svenskar gärna följer regler.', 2,
        'Andra stycket: lappen säger åt alla "du är inte viktigare än någon annan, men du är inte heller mindre viktig".'],
      ['Hur ska meningen om akuten, skolan och vallokalen förstås?', 'Som en ironisk varning för vart tanken kan leda.', 'Som ett allvarligt förslag till hur köer kan kortas.', 'Som en beskrivning av hur det redan går till på flera håll.', 'Som en eftergift åt dem som tycker att köer är slöseri.', 4,
        'Författaren försvarar kön genom hela texten. När snabbfilen "utan svårighet" flyttas till akuten och vallokalen är det för att läsaren ska rygga tillbaka.'],
    ],
  },
];
