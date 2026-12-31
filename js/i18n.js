const text = {
  title: ["Hulldown — World of Tanks stats and local coaching", "Hulldown — Statystyki i lokalny Trener do World of Tanks"],
  description: ["Review World of Tanks battles on a zoomable map. Track WN8 and WNX, compare equipment and preview field modifications for 702 vehicles. Free for Windows and Linux.", "Analizuj bitwy w World of Tanks na interaktywnej mapie. Śledź WN8 i WNX, dobieraj wyposażenie i sprawdzaj ulepszenia polowe dla 702 pojazdów. Za darmo na Windows i Linuksa."],
  privacyDescription: ["How Hulldown handles your replays, player stats and coaching history. Learn what stays on your PC and how to contact the developer.", "Jak Hulldown korzysta z powtórek, statystyk gracza i historii treningów. Sprawdź, co zostaje na Twoim komputerze i jak skontaktować się z autorem."],
  language: ["Choose English or Polish during setup or in the player menu.", "Wybierz język polski lub angielski przy pierwszym uruchomieniu albo w menu gracza."],
  latest: ["Latest release on GitHub", "Najnowsze wydanie na GitHubie"],
  version: ["Version", "Wersja"],
  findInstaller: ["Find Windows installer on GitHub", "Znajdź instalator Windows na GitHubie"],
  legacyRelease: ["Version 1.12.2 predates local coaching. If you saved a Claude key, opening Coach can send a paid request to Anthropic. You can track sessions without a key.", "Wersja 1.12.2 nie ma jeszcze lokalnego trenera. Jeśli masz zapisany klucz Claude, otwarcie zakładki Coach może wysłać płatne zapytanie do Anthropic. Do śledzenia sesji klucz jest zbędny."],
  navSession: ['Session', 'Sesja'],
  navScreenshots: ['Inside the app', 'Aplikacja'],
  navGuide: ['Setup', 'Instalacja'],
  download: ['Download', 'Pobierz'],
  product: ["World of Tanks session stats", "Statystyki sesji w World of Tanks"],
  question: ['How did', 'Jak Ci dziś'],
  today: ['you do?', 'poszło?'],
  lead: ["Track WN8 and WNX after each battle. See where you fired on the map and when you lost support.", "Sprawdź WN8 i WNX po każdej bitwie. Zobacz na mapie, skąd strzelałeś i kiedy zabrakło Ci wsparcia."],
  heroCta: ["Get Hulldown", "Pobierz Hulldown"],
  tour: ["See the map", "Zobacz mapę"],
  openSourceLink: ["Open source · View Hulldown on GitHub", "Open source · Zobacz kod Hulldown na GitHubie"],
  requirements: ["Free · Windows & Linux · No mods required", "Za darmo · Windows i Linux · Bez modów"],
  sample: ['Sample session', 'Przykładowa sesja'],
  count: ["12 battles", "12 bitew"],
  wr: ["Win rate", "Wygrane"],
  avg: ["Avg. damage", "Śr. uszkodzenia"],
  damage: ["Damage per battle", "Uszkodzenia w kolejnych bitwach"],
  win: ['Win', 'Wygrana'],
  loss: ['Loss', 'Porażka'],
  prev: ['Previous battle', 'Poprzednia bitwa'],
  next: ['Next battle', 'Następna bitwa'],
  avgAssist: ["Avg. assist", "Śr. asysta"],
  battle: ["Battle", "Bitwa"],
  assist: ["Assistance per battle", "Asysta w kolejnych bitwach"],
  damageTab: ["Damage", "Uszkodzenia"],
  assistTab: ["Assistance", "Asysta"],
  baseline: ["Average over the previous 30 battles in each tank", "Średnia z 30 poprzednich bitew danym czołgiem"],
  previousAvg: ["Previous average", "Poprzednia średnia"],
  groupBattle: ["Battle analysis", "Analiza bitwy"],
  groupStats: ["Results", "Wyniki"],
  groupTanks: ["Tanks", "Czołgi"],
  groupTips: ["Training and guides", "Trening i poradniki"],
  plot: ['Select a battle', 'Wybierz bitwę'],
  toReport: ["View the full session · 12 battles", "Zobacz całą sesję · 12 bitew"],
  gallery: ['Back in the garage', 'Po powrocie do garażu'],
  demo: ["Sample data", "Dane przykładowe"],
  equipmentSource: ["Tomato.gg EU · Reviewed 30 Dec 2026", "Tomato.gg EU · Przegląd z 30 grudnia 2026"],
  timelineAlt: ["Redshire at 3:41. A white circle marks the E 50 M in C6 with 412 of 2,050 HP left. The amber STB-1 in F7 is your platoon mate, 96 m away.", "Redshire po 3 min 41 s. Biały okrąg wyróżnia E 50 M w C6, któremu zostało 412 z 2050 HP. Bursztynowy STB-1 z Twojego plutonu jest w F7, 96 m od Ciebie."],
  supportAlt: ["At 4:09 the Leopard 1 has no allies within 150 m. A dashed arrow points toward the STB-1 in F6. Coach marks the hit 13 seconds later.", "Redshire, 4:09 od początku bitwy. W promieniu 150 m od Leoparda 1 nie ma sojuszników. Przerywana strzałka wskazuje STB-1 w F6. Trener zaznacza trafienie 13 sekund później."],
  equipmentAlt: ["Bourrasque guide with two equipment setups and six perks for each crew member. The gunner also trains as a loader.", "Poradnik dla Bourrasque z dwoma zestawami wyposażenia i sześcioma atutami na załoganta. Celowniczy szkoli się też jako ładowniczy."],
  mapAlt: ['Coach report for the Leopard 1 on Redshire. The turquoise line marks the route, gold dots mark firing positions and an arrow shows shot 10 from E7.', 'Raport Trenera dla Leoparda 1 na Redshire. Turkusowa linia pokazuje trasę, a złote punkty oznaczają miejsca strzałów. Strzałka wskazuje kierunek dziesiątego strzału z E7.'],
  imageFailed: ['Could not load this screenshot. Select it again to retry.', 'Nie udało się wczytać zrzutu. Wybierz go ponownie.'],
  open: ['Enlarge screenshot', 'Powiększ zrzut ekranu'],
  size: ['Actual pixels', 'Rozmiar oryginalny'],
  previousView: ['Previous screen', 'Poprzedni ekran'],
  nextView: ['Next screen', 'Następny ekran'],
  close: ['Close', 'Zamknij'],
  installer: ["Choose your system", "Wybierz system"],
  dlBtn: ["Windows · EXE", "Windows · EXE"],
  release: ["Check your download against the SHA256SUMS file on the GitHub release page.", "Porównaj sumę kontrolną pobranego pliku z wartością w SHA256SUMS na stronie wydania na GitHubie."],
  getStarted: ["First launch", "Pierwsze uruchomienie"],
  step1: ["Run the Windows installer or launch Hulldown on Linux.", "W systemie Windows uruchom instalator. Na Linuksie otwórz Hulldown."],
  step2: ["In WoT settings, enable recording for all battles.", "W ustawieniach WoT włącz zapisywanie wszystkich bitew."],
  step3: ["No replays yet? Play one battle and stay until it ends.", "Nie masz jeszcze powtórek? Rozegraj jedną bitwę do końca."],
  step4: ["Choose the replays folder inside your WoT installation and confirm your nickname and region.", "Wskaż folder replays w katalogu WoT. Potwierdź swój nick i region."],
  invite: ['Join us on Discord', 'Wpadnij na Discord'],
  community: ['Share a session, suggest a feature or report a bug.', 'Pokaż swoją sesję, zaproponuj funkcję lub zgłoś błąd.'],
  openDiscord: ['Open Discord', 'Otwórz Discord'],
  navCode: ["Open source & privacy","Open source i prywatność"],
  privacy: ["Privacy policy","Polityka prywatności"],
  adviceTitle: ["Your replays","Twoje powtórki"],
  adviceEnd: ["stay on your PC.","zostają u Ciebie."],
  localFiles: ["Hulldown reads battle files on your PC and keeps your history in a local database. No Hulldown account required.","Hulldown odczytuje pliki bitew na Twoim komputerze i zapisuje historię w lokalnej bazie. Nie potrzebujesz konta Hulldown."],
  online: ["Coach reviews your battles locally. The About tab in Settings lists the sources behind public stats and icons (Wargaming), WN8 (XVM), WNX and vehicle guides (Tomato.gg).", "Trener analizuje bitwy lokalnie. W ustawieniach, w zakładce „O aplikacji”, znajdziesz źródła publicznych statystyk i ikon (Wargaming), WN8 (XVM) oraz WNX i danych do poradników (Tomato.gg)."],
  openSource: ["Read the code, build the app or contribute a change. Hulldown is released under the MIT license.","Możesz zajrzeć do kodu, zbudować aplikację albo zaproponować poprawkę. Hulldown udostępniam na licencji MIT."],
  github: ["View source on GitHub","Kod źródłowy na GitHubie"],
  releases: ["All releases","Wszystkie wydania"],
  issues: ["Report a bug","Zgłoś błąd"],
  faqTitle: ["Before you install","Zanim zainstalujesz"],
  author: ["About the author","O autorze"],
  authorTitle: ["From the developer", "Od autora"],
  authorStory: ["I started building Hulldown for myself. After a session, I wanted to see which mistakes I kept making and what I could do differently in the next battle.", "Zacząłem pisać Hulldown dla siebie. Po każdej sesji chciałem wiedzieć, jakie błędy powtarzam i co mogę zrobić inaczej w następnej bitwie."],
  independent: ["An independent project with no affiliation to Wargaming.", "Niezależny projekt bez powiązań z Wargaming."],
  gameData: ["World of Tanks game data", "Dane z gry World of Tanks"],
  source: ["Provided by Wargaming through its public API.", "Wargaming udostępnia je przez publiczne API."],
  support: ["Wargaming Support","Wsparcie Wargaming"],
  license: ["MIT license","Licencja MIT"],
  privacyTitle: ["Privacy policy — Hulldown","Polityka prywatności — Hulldown"],
  returnHome: ["Back to Hulldown","Wróć do Hulldown"],
  toc: ["On this page","Na tej stronie"],
  controller: ["Controller and contact","Administrator i kontakt"],
  web: ["Website","Strona internetowa"],
  app: ["Desktop app","Aplikacja komputerowa"],
  wg: ["Optional Wargaming connection", "Opcjonalne połączenie z Wargaming"],
  qWG: ["What does connecting my WG account add?", "Co daje połączenie konta WG?"],
  aWG: ["You can track a purchase from your latest WG balance, compare vehicles in your garage and see active reserves in Monitor. Local earnings reports and manual goals work without signing in. WG grants broader access than the app uses. Check the permissions, session length and deletion options in the privacy policy.", "Możesz śledzić postęp zakupu na podstawie salda z WG, porównać pojazdy w garażu i zobaczyć aktywne rezerwy w Monitorze. Raporty zarobków i ręczne cele działają bez logowania. WG przyznaje szerszy dostęp, niż wykorzystuje aplikacja. Zakres uprawnień, czas trwania sesji i sposób usuwania danych znajdziesz w polityce prywatności."],
  providers: ["Coaching and older versions", "Trener i starsze wersje"],
  retention: ["Storage and deletion","Przechowywanie i usuwanie"],
  transfers: ["Service providers","Dostawcy usług"],
  rights: ["Your rights","Twoje prawa"],
  q0: ["Is Hulldown free?","Czy Hulldown jest darmowy?"],
  a0: ["Yes. Both session tracking and local coaching are free. You can use them without a Hulldown account or an API key.", "Tak. Statystyki sesji i lokalny Trener są bezpłatne. Możesz z nich korzystać bez konta Hulldown i klucza API."],
  q1: ["Do I need a game mod?","Czy potrzebuję moda?"],
  a1: ["No. Enable recording for all battles in World of Tanks, then point Hulldown to the replays folder. No Wargaming password is required.","Wystarczy włączyć zapisywanie wszystkich bitew w World of Tanks i wskazać folder replays. Hulldown nie pyta o hasło do konta Wargaming."],
  q2: ["Does it modify the game client?","Czy aplikacja zmienia pliki gry?"],
  a2: ["Hulldown runs as a separate desktop app. It reads files the game saves and writes its own database outside the game folder.","Hulldown działa jako osobna aplikacja. Odczytuje pliki zapisane przez grę i tworzy własną bazę danych poza jej katalogiem."],
  q8: ["What can I see about other tanks?", "Jak śledzić inne czołgi na mapie?"],
  q10: ["What do the rings and colors mean?", "Co oznaczają pierścienie i kolory na mapie?"],
  a10: ["The colored arc shows the fraction of HP left at that moment. Select a tank for exact numbers. A missing ring means the replay could not confirm HP. Your platoon mates are amber, other allies are green and enemies are red. A white circle marks the tank you’re tracking. You can turn off HP rings in Legend and layers.", "Kolorowy łuk pokazuje, ile HP zostało w danym momencie. Wybierz czołg, żeby zobaczyć dokładne wartości. Jeśli brakuje wiarygodnego odczytu, pierścień znika. Twój pluton ma kolor bursztynowy, pozostali sojusznicy zielony, a przeciwnicy czerwony. Biały okrąg wyróżnia śledzony pojazd. Pierścienie HP wyłączysz w sekcji Legenda i warstwy."],
  a8: ["Select a tank on the map or in a team list to follow its trail. When an enemy disappears, a gray marker shows the last known position and the seconds since the last sighting. The small pointer shows the approximate gun direction when available. Open Legend and layers to hide the pointers.", "Wybierz czołg na mapie albo na liście drużyny, żeby śledzić jego trasę. Gdy wróg zniknie, szary znacznik pokaże ostatnią znaną pozycję i liczbę sekund od ostatniego wykrycia. Mały grot wskazuje przybliżony kierunek działa, jeśli powtórka zawiera aktualny odczyt. Groty wyłączysz w sekcji Legenda i warstwy."],
  q9: ["How does Coach check my flank?", "Jak Trener ocenia sytuację na flance?"],
  a9: ["The map groups tanks by rows or columns based on team starting positions. Use Change split to switch. Coach can flag a loss of support within 150 m and suggest a nearby ally to regroup with. Check the terrain yourself before choosing a route.", "Podział na flanki zależy od pozycji startowych drużyn. Przycisk „Zmień podział” przełącza mapę między rzędami a kolumnami. Trener może wskazać moment, w którym w promieniu 150 m zabrakło wsparcia, i zasugerować odwrót w stronę sojusznika. Zanim wybierzesz trasę, sprawdź teren."],
  q4: ["Does any data from my replays leave my computer?", "Czy dane z moich powtórek są gdzieś wysyłane?"],
  a4: ["Your replays, routes and Coach reports stay on your computer. When you search for a player, Hulldown sends the nickname to Wargaming. To fetch public stats, it sends your account ID and, when needed, vehicle IDs.", "Powtórki, trasy i raporty Trenera zostają na Twoim komputerze. Gdy szukasz gracza, Hulldown wysyła do Wargaming wpisany nick. Żeby pobrać publiczne statystyki, wysyła ID konta, a w razie potrzeby także ID pojazdów."],
  q7: ["How do WN8 and WNX work?", "Jak działają WN8 i WNX?"],
  a7: ["WN8 uses XVM reference values. WNX uses Tomato.gg values and includes assistance. In the player menu, compare how many battles count toward each rating with your WG account total. In the lab, model your next 5, 10 or 20 battles before setting a training target.", "WN8 korzysta z wartości XVM, a WNX z danych Tomato.gg i uwzględnia asystę. W menu gracza porównasz liczbę bitew uwzględnionych w każdej ocenie z liczbą bitew na koncie WG. W laboratorium możesz sprawdzić, jak kolejne 5, 10 lub 20 bitew wpłynie na wynik, i dobrać cel treningu."],
  changes: ["Release notes", "Lista zmian"],
  appImageBtn: ["Linux · AppImage", "Linux · AppImage"],
  findAppImage: ["Find AppImage on GitHub", "Znajdź AppImage na GitHubie"],
  findLinux: ["Find Linux ZIP on GitHub", "Znajdź ZIP na Linuksa na GitHubie"],
  linuxBtn: ["Linux · ZIP", "Linux · ZIP"],
  linuxHelp: ["On Linux, we recommend AppImage. In the file properties, allow it to run as a program and double-click it.", "Na Linuksie polecamy AppImage. We właściwościach pliku zezwól na uruchamianie go jako programu, a potem kliknij go dwukrotnie."],
  zipHelp: ["Prefer a menu shortcut? Extract the ZIP, open the folder in a terminal and run", "Wolisz skrót w menu? Rozpakuj ZIP, otwórz folder w terminalu i wpisz"],
  qEquipment: ["How do I choose equipment and crew perks?", "Jak dobrać wyposażenie i atuty załogi?"],
  aEquipment: ["In Tanks, open Equipment and crew. Compare two setups and check which perks to train first. The offline catalogue covers 702 Tier VI–X vehicles, including 30 individually reviewed guides. Where available, you can compare battle averages from Tomato.gg EU. Open Field modifications to preview the bonuses and penalties of each choice.", "W sekcji „Czołgi” otwórz „Wyposażenie i załoga”. Porównaj dwa zestawy i sprawdź, które atuty szkolić jako pierwsze. Katalog offline obejmuje 702 pojazdy poziomów VI–X, w tym 30 z indywidualnymi poradnikami. Przy zestawach z dostępnymi danymi zobaczysz średnie wyniki z Tomato.gg EU. W zakładce Ulepszenia polowe sprawdzisz korzyści i koszty każdego wyboru."],
  seeEquipment: ["See the Bourrasque setups", "Zobacz zestawy dla Bourrasque"],
  q6: ["How do I replay a battle on the map?", "Jak odtworzyć bitwę na mapie?"],
  a6: ["Open a supported Random Battle and choose Battle timeline. Scroll to zoom in up to 8× and drag the map to follow the action. To jump to a shot or incoming hit, select it under Recorded events in Statistics. Keep the original replay in the replays folder inside your WoT installation.", "Otwórz obsługiwaną bitwę losową i wybierz „Przebieg bitwy”. Kółkiem myszy powiększysz mapę nawet 8×. Przytrzymaj lewy przycisk, żeby ją przesunąć. Aby przejść do konkretnego strzału lub trafienia, wybierz je w sekcji „Zdarzenia z powtórki” w statystykach bitwy. Zachowaj powtórkę w folderze replays w katalogu WoT."],
  top: ['Back to top', 'Wróć na górę'],
};

// Each entry pairs a real screen with the player question it addresses.
const views = [
  ['timeline', ['Battle timeline', 'Przebieg bitwy'],
    ['How much HP did the E 50 M have left?', 'Ile HP miał E 50 M w C6?'],
    ['Zoom in on Redshire at 3:41. The red trail leads to the E 50 M in C6. Select it to see its remaining 412 HP beside its name. The amber STB-1 is your platoon mate.', 'Przybliż mapę Redshire po 3 min 41 s. Czerwony ślad prowadzi do E 50 M w C6. Wybierz go, a obok nazwy zobaczysz, że zostało mu 412 HP. Bursztynowy STB-1 to sojusznik z Twojego plutonu.']],
  ['equipment', ['Equipment and crew', 'Wyposażenie i załoga'],
    ['Bourrasque for damage or spotting?', 'Bourrasque pod obrażenia czy pod zwiad?'],
    ['In the EU sample, setup A averaged 1,817 damage. Setup B traded gun accuracy for vision and averaged 1,150 assistance. Start with Concealment for either setup.', 'Na serwerze EU gracze z zestawem A zadawali średnio 1817 obrażeń. Zestaw B pod zwiad miał średnio 1150 punktów asysty. W obu wariantach zacznij szkolenie od Maskowania.']],
  ['support', ['Support', 'Wsparcie'],
    ['When did you lose support?', 'Kiedy zabrakło wsparcia?'],
    ['At 4:09 your platoon mate in the STB-1 was 154 m away. Thirteen seconds later, an IS-7 hit you for 465 HP. Coach marks F6 so you can check whether you could have fallen back to the STB-1.', 'Po 4 min 9 s STB-1 z Twojego plutonu był już 154 m od Ciebie. Trzynaście sekund później IS-7 zabrał Ci 465 HP. Trener zaznacza sektor F6. Sprawdź, czy dało się tam wycofać do sojusznika.']],
  ['battle-map', ['Route and shots', 'Trasa i strzały'],
    ['Did the ridge cover your hull?', 'Czy wzniesienie osłaniało kadłub?'],
    ['Follow the gold arrow from E7 on Redshire. Coach found a rise of 1.2 m just 10 m ahead of the gun. It may have shielded the lower hull of the Leopard 1.', 'Złota strzałka pokazuje kierunek strzału z E7 na Redshire. Trener wykrył, że 10 m przed lufą teren był wyższy o 1,2 m. To wzniesienie mogło osłonić dół kadłuba Leoparda 1.']],
  ['dashboard', ['Session', 'Sesja'],
    ['Which battles shaped your session?', 'Które bitwy wpłynęły na wynik sesji?'],
    ['The session ended with eight wins in twelve battles. The last bar shows 4,420 damage on Redshire. Compare it with the two battles where your E 50 M was destroyed in under two minutes.', 'Osiem zwycięstw w dwunastu bitwach. Ostatni słupek to 4420 obrażeń na Redshire. Porównaj ten wynik z dwiema bitwami, w których E 50 M wrócił do garażu przed upływem dwóch minut.']],
  ['coach', ['Coach', 'Trener'],
    ['Where could you have pulled back?', 'Gdzie można było się wycofać?'],
    ['Your E 50 M went down in under two minutes on Mines and Paris. Review those openings and pick a way back to cover before taking the first shot.', 'Na Kopalniach i w Paryżu tracisz E 50 M przed upływem dwóch minut. Sprawdź początek obu bitew. Przed pierwszym strzałem wybierz drogę odwrotu za osłonę.']],
  ['monitor', ['Monitor', 'Monitor'],
    ['How is the drill going?', 'Jak idzie trening?'],
    ['Keep the latest battle and session numbers in view. Only battles in your chosen tank advance this five-battle drill.', 'Obserwuj wynik ostatniej bitwy i całej sesji. W tej serii pięciu bitew liczą się tylko próby wybranym czołgiem.']],
  ['wn8-lab', ['WN8 / WNX', 'WN8 / WNX'],
    ['What would it take to reach 2,500 WN8?', 'Jak dojść do 2500 WN8?'],
    ['Try a higher damage average over five battles in the E 50 M. Check the projected rating and use the target in training.', 'Sprawdź, jak wyższe średnie obrażenia w pięciu bitwach E 50 M wpłyną na prognozę oceny. Wybrany cel możesz przenieść do treningu.']],
  ['drill-history', ['Drill history', 'Treningi'],
    ['Did you survive the opening?', 'Czy udaje się przetrwać początek bitwy?'],
    ['You met the target in four of five attempts. Open the missed attempt or repeat the drill to see if you can keep it up.', 'Cel udało się osiągnąć w czterech z pięciu prób. Otwórz raport z nieudanej bitwy albo powtórz trening, żeby sprawdzić, czy utrzymasz wynik.']],
  ['sessions', ['Trends', 'Trendy'],
    ['Did you beat yesterday’s average?', 'Lepiej niż wczoraj?'],
    ['Compare damage, win rate and WN8 across sessions, even when you played a different number of battles.', 'Porównaj średnie obrażenia, odsetek zwycięstw i WN8 z poprzednich sesji, nawet jeśli w każdej rozegrałeś inną liczbę bitew.']],
  ['compare', ['Compare', 'Porównanie'],
    ['Leopard 1 or E 50 M?', 'Leopard 1 czy E 50 M?'],
    ['Pick two tanks and compare your results side by side, from spotting assistance to damage blocked.', 'Wybierz dwa czołgi i porównaj swoje wyniki, od asysty za wykrycie po obrażenia zablokowane pancerzem.']],
  ['tanks_stats', ['Tanks', 'Czołgi'],
    ['Which tank brings out your best?', 'Którym czołgiem grasz najlepiej?'],
    ['Filter your garage by tier and class, then sort by WN8 or win rate. Check the battle count before picking a favourite.', 'Wybierz poziom i klasę pojazdu, a potem posortuj czołgi według WN8 lub wygranych. Zerknij też na liczbę bitew.']],
  ['economy', ['Economy', 'Ekonomia'],
    ['What did you keep after repairs?', 'Ile zostało po naprawach?'],
    ['See your net earnings by day alongside the running total. Spot the evenings when you spent more than you earned.', 'Sprawdź, ile kredytów zarabiasz na czysto każdego dnia. Na wykresie widać też, kiedy wydatki przewyższyły zarobki.']],
  ['tanks_credits', ['Credits', 'Kredyty'],
    ['Which tank pays the bills?', 'Który czołg na siebie zarabia?'],
    ['Sort recent results by net credits and check how many battles each tank took to earn them.', 'Posortuj ostatnie wyniki według bilansu kredytów. Sprawdź, ilu bitew potrzebował każdy czołg, żeby tyle zarobić.']],
  ['guides', ['Guides', 'Poradniki'],
    ['How do you keep your hull hidden?', 'Jak schować kadłub za grzbietem?'],
    ['Check the hull-down guide, refresh your spotting knowledge or read up on ammunition types.', 'Zobacz, jak wykorzystać ukształtowanie terenu, przypomnij sobie zasady wykrywania i sprawdź różnice między typami amunicji.']],
  ['news', ['News', 'Aktualności'],
    ['What’s on in World of Tanks?', 'Co słychać w World of Tanks?'],
    ['Filter game news to find events and missions with rewards. These sample headlines are fictional.', 'Przefiltruj wiadomości z gry i znajdź wydarzenia oraz misje z nagrodami. Nagłówki widoczne na zrzucie są fikcyjne.']],
];

let currentLang = navigator.language.startsWith('pl') ? 'pl' : 'en';
try {
  const saved = localStorage.getItem('hd-lang');
  if (['en', 'pl'].includes(saved)) currentLang = saved;
} catch { /* Storage is optional. */ }

// file:// pages can have separate storage. Preserve the chosen language on links too.
const requestedLang = new URLSearchParams(location.search).get('lang');
if (['en', 'pl'].includes(requestedLang)) currentLang = requestedLang;

function local(pair) { return pair[currentLang === 'pl' ? 1 : 0]; }
function t(key) { return local(text[key]); }

function setLanguage(lang, remember = false) {
  currentLang = lang;
  if (remember) {
    try { localStorage.setItem('hd-lang', lang); } catch { /* Private window */ }
    if (requestedLang) {
      const url = new URL(location.href);
      url.searchParams.set('lang', lang);
      try { history.replaceState(null, '', url); } catch { /* Restricted file URL */ }
    }
  }
  document.querySelectorAll('[data-page]').forEach(a => { a.href = a.dataset.page + '?lang=' + lang + (a.dataset.section ? '#' + a.dataset.section : ''); });
  document.documentElement.lang = lang;
  document.title = t(document.body.dataset.title || 'title');
  const description = t(document.body.dataset.description || 'description');
  document.querySelector('meta[name="description"]').content = description;
  document.querySelector('meta[property="og:title"]').content = document.title;
  document.querySelector('meta[property="og:description"]').content = description;
  document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll('[data-label]').forEach(el => el.setAttribute('aria-label', t(el.dataset.label)));
  const languageButton = document.activeElement?.closest('[data-lang]');
  document.querySelectorAll('[data-lang]').forEach(el => el.setAttribute('aria-pressed', String(el.dataset.lang === lang)));
  if (languageButton && !languageButton.getClientRects().length) {
    document.querySelector('.langs [aria-pressed=false]')?.focus({ preventScroll: true });
  }
}
