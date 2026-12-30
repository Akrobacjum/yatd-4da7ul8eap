# Gloomheart Dungeon Roguelike 0.39.9 RC2

Kandydat do testów według V8 i planera z 30.12.2026. Gałąź `gloomheart-0.39.9` bazuje na wydaniu 0.39.8 z commitu `5ffeac98b7f22b812b4313922b4f05450bed073f`. Nie zmienia publikowanego wydania. Żadna z poniższych komend nie wysyła wersji do graczy.

## Co sprawdzić w RC2

- W badaniach oba przełączniki są zawsze widoczne na dole. Pod nimi jest przewijany rząd drzewek. Szary kafel oznacza wymóg wyższego poziomu sali. Po przytrzymaniu rozbudowy od razu odzyskuje kolory, jeśli został spełniony ten warunek.
- Pierwsza wizyta w biurze prowadzi przez odbiór wypłaty i rozbudowę. Stare trzy slajdy usunięto. W lochu kliknięcie wzoru **Groza × Chciwość × Combo = Esencja** rozwija opis.
- Spłaszczone ściany mają ciemniejszy wierzch. W angielskich ramkach pojawia się „Chamber”. Istniejące nazwy własne zostają. Podczas stawiania i przekładania siatka pokazuje pola oddziaływania potworów, pułapek i obiektów. Zasięg zainteresowania łupem dotyczy typowego bohatera.
- W biurze i w fali renderowanie może korzystać z pełnego odświeżania wyświetlacza. Jakość ma cel 30 FPS, Wydajność 60 FPS. Oba tryby reagują na dłuższe przeciążenie redukcją efektów i w razie potrzeby rozdzielczości obrazu. Po ustabilizowaniu pracy przywracają detal. Menu i loch mają osobne pomiary. Przy braku zapasu sprzętowego może nadal dojść do spadków poniżej celu.
- Ruch bohatera i niesionego Serca jest interpolowany pomiędzy krokami symulacji. Biuro wykorzystuje ponownie maski zasłonięcia i kształty niezmienionych części pancerza. W fali ograniczono powtórne pomiary i aktualizacje interfejsu.

### Początek wyprawy

Na pierwszych dwóch falach działają podstawowe ataki i umiejętności. Dodatkowe efekty rodzinne wchodzą stopniowo. Zmiany dotyczą nowej wyprawy. Trwająca wyprawa przeniesiona z wersji 0.39.8 zachowuje wcześniejsze reguły.

| Fala | Siła reakcji względem RC1 | Premia do wypłaty względem RC1 |
| --- | ---: | ---: |
| 1 i 2 | 0% | 0% |
| 3 | 6% | 0% |
| 4 | 12% | 10% |
| 5 | 32% | 30% |
| 6–10 | 100% | 100% |

Do końca czwartej fali nie ma echa ani wtórnego uderzenia. Limit standardowej reakcji to jedno uruchomienie na cel i rodzinę. Zielonoskórzy nadal mają osobny kontratak na potwora. W czwartej fali rodzina może dostać jedną wypłatę. Współczynniki dotyczą kwoty bazowej i siły dodatkowego efektu przed obroną, zaokrągleniami i innymi mnożnikami. Zmieniają też czas osłabień, ochronę i pościg. Nadal obowiązują zwykłe warunki aktywacji każdej rodziny. W dziesiątej fali mechanizmy mogą raz na nosiciela uruchomić pościg. Cel musi zostać trafiony przez jeden typ mechanizmu przed zabraniem Serca i przez inny w drodze powrotnej. Same Kolce i Strzały nie wystarczą. Liczba różnych typów, które trafiły cel w drodze do Serca, wyznacza liczbę impulsów od 1 do 5. Pierwszy spowalnia na 0,6 s za każdy impuls, a następne trafiają co 0,42 s. Bazowe obrażenia każdego impulsu to 46 za typ, maksymalnie 230 i do 25% maksymalnych PŻ przed modyfikatorami. Utrata lub przekazanie Serca przerywa serię. Pościg nie daje osobnej wypłaty.

Nie zmieniono cen, początkowych 22 E ani globalnej krzywej głodu. W kontrolnej kampanii obie wersje zwracają 0, 36, 55, 84, 126, 170, 218, 278, 342 i 408. Faktyczny koszt konkretnej fali zależy także od warunków wyprawy. Pozostawiono wcześniejszą korektę nadwyżki z RC1.

### Porównanie rozgrywki

Na tym samym zestawie 72 prób w 0.39.8 obroniono średnio 2,04 fali, w RC1 3,60 i w RC2 2,11. Drugą falę obroniono odpowiednio 39, 64 i 38 razy. Na trzeciej było to 22, 43 i 22 razy. Dołożyliśmy 144 pary na ośmiu kolejnych mapach. Zbiorczo mamy 12 ziaren × 9 kierunków zakupów × 2 sposoby inwestowania. W każdej parze zgadza się mapa i pierwsza drużyna. Dalszy przebieg wynika z mechaniki danej wersji. Na każdą mapę przypada wiele prób, więc nie są to 216 niezależne mapy.

| Wynik z 216 wypraw na wersję | 0.39.8 | RC2 |
| --- | ---: | ---: |
| Obrona fali 1 | 188 | 175 |
| Obrona fali 2 | 142 | 131 |
| Obrona fali 3 | 77 | 86 |
| Obrona fali 4 | 58 | 72 |
| Obrona fali 5 | 35 | 54 |
| Obrona fali 9 | 7 | 15 |
| Zwycięstwo | 1 | 7 |
| Przegrana przez głód | 69 | 37 |
| Przegrana przez kradzież | 146 | 172 |
| Średnia obron, wszystkie próby | 2,55 | 2,88 |
| Średnia obron, 108 rodzinnych | 2,63 | 2,66 |
| Średnia obron, 108 mieszanych | 2,46 | 3,09 |

W tych próbach pierwsze dwie fale stały się trudniejsze niż w 0.39.8. Od trzeciej różnica odwraca kierunek. Rodzinne zakupy dają różnicę +0,028 obrony, mieszane +0,630. Łączna różnica +0,329 wciąż przekracza cel +0,05 z V8. W sześciu z siedmiu zwycięstw kupowano obrońców z różnych rodzin. W masowej próbie rodzinnej bot może dołożyć łup. Ściślejszy test poniżej wyklucza również ten zakup.

Sprawdzono także pięć alternatyw na tych samych mapach. Najniższa średnia obron wyniosła 2,82 przy ograniczeniu wypłaty do wyniku najlepiej zarabiającej rodziny. Zmiana nadal nie wyrównywała mieszanek, a odbierała część zysku także wyprawom rodzinnym ze startowymi mechanizmami. Warianty ze wspólnym limitem, odstępem między reakcjami, tłumieniem kolejnych reakcji i wolniejszym wzrostem siły również przekraczały cel. RC2 zachowuje działanie mieszanych strategii. Do dalszej oceny pozostaje zysk z nakładania się kart, strachu i wypłat od fali trzeciej. Wyniki na małej puli map nie pozwalają oszacować szans wszystkich graczy.

Osobna próba wygranej skupia wszystkie zakupy obrońców na jednej rodzinie. Gracz ma odblokowane badania, zwykłe startowe Kolce i Strzały oraz dostęp do kart ogólnych, własnych run, komnat i klimatów. Nie dokupuje obcych potworów, pułapek ani łupów. Każda próba startuje od pierwszej fali i korzysta z budżetu wyprawy. Szukaliśmy udanych ustawień na różnych mapach. W tabeli są wybrane udane przebiegi, a nie odsetki zwycięstw. Skarby są dziesiątą rodziną gospodarczą i nie mają osobnego wymogu wygranej bojowej.

| Rodzina | Ziarno | Wynik fali 10 | Potrzeba Serca | Dopłata z zapasu |
| --- | ---: | ---: | ---: | ---: |
| Mechanizmy | 21294 | 406,96 | 408 | 1,04 |
| Kaźnie | 221593 | 560,42 | 409 | 0 |
| Ogień | 286268 | 452,43 | 411 | 0 |
| Alchemia | 15254 | 461,27 | 413 | 0 |
| Nawiedzenie | 47536 | 449,63 | 409 | 0 |
| Nieumarli | 234369 | 909,32 | 412 | 0 |
| Bestie | 56103 | 439,44 | 412 | 0 |
| Zielonoskórzy | 53724 | 484,47 | 393 | 0 |
| Demony | 15254 | 608,86 | 494 | 0 |

Nawiedzenie wygrało bez zabijania. Mechanizmy miały 1,04 E niedoboru w finale i pokryły go z rezerwy. Wśród tych dziewięciu prób nowy pościg uruchomił się wyłącznie w wyprawie Mechanizmów, na trzech różnych nosicielach. W porównaniu 216 par nie zmienił łącznej liczby zwycięstw. Ziarna i decyzje służą do powtórek w narzędziu testowym.

### Pomiar na PC

Próba 2560 × 1440 w Chrome bez widocznego okna, WebGL2 przez ANGLE D3D11 na RTX 4080 SUPER. Scena obciążeniowa szóstej fali miała 26 pomieszczeń i 71 obiektów. Pomiary trwały po 3 sekundy na widok. Podczas tej sesji działały też próby balansu. Liczby opisują rytm rysowania w grze, bez pomiaru czasu prezentacji klatki przez monitor.

| Tryb i scena | FPS RC1 | FPS RC2 | Odstęp p95 RC1 | Odstęp p95 RC2 |
| --- | ---: | ---: | ---: | ---: |
| Wydajność, mapa biura | 60,0 | 280,1 | 18,0 ms | 3,7 ms |
| Wydajność, gabinet | 60,0 | 280,1 | 18,0 ms | 3,7 ms |
| Wydajność, fala | 60,0 | 115,0 | 18,0 ms | 14,3 ms |
| Jakość, mapa biura | 280,1 | 280,1 | 3,7 ms | 3,7 ms |
| Jakość, gabinet | 280,1 | 275,8 | 3,7 ms | 3,8 ms |
| Jakość, fala | 124,8 | 140,1 | 10,9 ms | 10,8 ms |

Odstęp p95 oznacza, że 95% odstępów między kolejnymi rysowaniami mieściło się w podanej wartości. Wydajność korzysta teraz z odświeżania powyżej 60 Hz. Koszt JavaScript pojedynczej klatki w fali nie poprawił się w każdej próbie. W trybie Wydajność p95 wzrósł z 10,1 do 11,9 ms, a w trybie Jakość spadł z 10,3 do 9,7 ms. Tryby przy dużym zapasie mocy wybierają ten sam detal. Jedna próbka nie ustala, który z nich jest szybszy. W trakcie pomiaru pracował render RC2 sprzed ostatniej zmiany pościgu, która dotyczy wyłącznie dziesiątej fali. Wszystkie cztery pliki pomiarowe zawierają skróty sprawdzonych kompilacji. Pomiar końcowy w natywnym oknie WebView2 i na urządzeniu mobilnym pozostaje otwarty.

### Jak powtórzyć testy RC2

Dla porównania 216 par ustaw zmienną SEEDS na `221593,223190,224787,226384,10115,15254,18703,22588,28934,30659,47910,56103`. Skorzystaj z pierwszej komendy poniżej. Do weryfikacji wybranych strategii ustaw REPLAY na `v399/core/solo-plans.json` i wykonaj drugą komendę. Ostatni test wymaga ustawienia MODE na `auto60` lub `auto30`. Zmienne MS i WARM określają długość pomiaru i rozgrzewkę fali w milisekundach.

```sh
node v399/core/runs-rc.cjs ios/play.html v399/out/game.html
node v399/core/solo-rc.cjs v399/out/game.html v399/out/solo-final.json
node v399/checks/placement.cjs v399/out/game.html
node v399/checks/pc.cjs v399/out/game.html pc
```



## Uruchomienie

Z katalogu głównego repozytorium, w Node.js 22 (testowano 22.22.0) lub nowszym, uruchom

```sh
node v399/build.cjs --all
```

Otwórz lokalnie `v399/out/game.html` w przeglądarce z WebGL2. Można też wystawić katalog `v399/out` pod osobnym adresem do testów. Domyślne wywołanie bez argumentów generuje tylko grę. Do kompilacji wystarczą moduły wbudowane w Node.

| Wariant | Wejście z 0.39.8 | Wynik w v399/out |
| --- | --- | --- |
| game | ios/play.html | game.html |
| index | index.html | index.html |
| demo | demo.html | demo.html |

Pliki wejściowe w repozytorium pozostają bazą 0.39.8. Zmiany wersji 0.39.9 nakłada kolejno `compose.cjs`. Kompilacja weryfikuje wersję wejściową, miejsca wstawienia zmian oraz składnię wynikowego skryptu. Starszy generator katalogu src nie składa tej wersji. Reguła wyzwania dnia jest też objęta testem zgodności ze źródłem w src. Kompilacja nie podpisuje pakietów mobilnych ani instalatora Windows.

## Zapisy i powrót do 0.39.8

Do pierwszej próby użyj oddzielnego profilu przeglądarki bez połączonego konta. Przed sprawdzeniem migracji zachowaj kopię danych z 0.39.8. Gra czyta stan v1/gv65 i v2/gv66. Po migracji sprawdź stan wyprawy, historię, odblokowania, saldo i uprawnienia do odbioru zleceń. Przy powrocie do 0.39.8 użyj zachowanej kopii sprzed aktualizacji. Starsza gra nie obsługuje nowego formatu. Nie wykonuj prób kasowania na właściwym profilu.

## Zmiany w grze

- Wspólny start z Kolcami i Strzałami oraz 22 E. Reakcje zależą od aktywacji konkretnych obrońców. Nie ma wyboru rodziny na starcie ani progu specjalizacji. Dołożenie jednostki innej rodziny nie kasuje istniejących efektów.
- 166 projektów w Rodzinach i Lochu, 155 połączeń. Dziesięć rodzin po dziesięć projektów. Przybywa 10 potworów, 20 pułapek, 2 łupy, 4 komnaty i 2 klimaty. Związki obrońców z komnatami i wpływ klimatów na bohaterów mają osobne reguły.
- 43 nowe karty, Runa Kaźni i siedem korekt. 120 par dziennych i tygodniowych zleceń oraz 94 cele kariery z 208 wypłatami wartymi 528 koron. Kwestie bohaterów, potworów i rozmowy między potworami w PL i EN.
- Próg strachu zależy od bohatera i jego stanu. Rejestrowanie przyczyny wyjścia rozpoczyna się w chwili decyzji. Lider może zarządzić przegrupowanie, odpoczynek i powrót. Głód, Danina, Ofiara i raport korzystają ze wspólnego rozliczenia.
- Badania mają stały rozmiar kafli i dolne przełączniki. Nowy profil ma dostęp do Łucznika i Zawiasów. Samouczek korzysta z pierwszej rany gracza oraz z odbioru wypłaty w biurze.
- Modele 3D, poziomy i rozgałęzienia obrońców, warstwowe karty, animacje postaci, Serca i wnętrz. Dwadzieścia wariantów Serca zachowuje bazową sylwetę. Wspólny renderer V3.1, bez dodatkowego światła z góry, z siatką 0.39.8.
- Jakość celuje w 30 FPS, Wydajność w 60 FPS. Oba tryby działają bez ogranicznika. Czas symulacji jest oddzielony od odświeżania. Przy przenoszeniu obiektu gra ponownie wykorzystuje niezmienione części sceny i zakresy buforów GPU.

## Powtarzanie kontroli

W czystej kopii gałęzi po zbudowaniu wszystkich trzech wariantów uruchom

```sh
npm install --no-save --package-lock=false playwright
npx playwright install chromium
node v399/verify.cjs
node v399/checks/perf.cjs
```

Można ustawić CHROMIUM na ścieżkę do zainstalowanej przeglądarki, a PW_MODULE na lokalny moduł Playwright. Test grafiki wymaga działającego WebGL2. Próby uruchamiają oddzielne konteksty przeglądarki. Raporty trafiają do `v399/out`. Przykładowy wybór pojedynczych kontroli to `node v399/verify.cjs legacy clock exits`. Test wydajności uruchamiaj samodzielnie. Mierzy czas JavaScript do powrotu z draw, a także odstępy requestAnimationFrame. Nie mierzy opóźnienia od dotyku do wyświetlenia obrazu.

Dodatkowe, dłuższe porównanie wkładu pojedynczego obiektu

```sh
node v399/collections/marginal.cjs v399/out/game.html
node v399/collections/marginal-report.cjs
```

Trzy układy fal 3, 6 i 9, po 40 projektów, warianty I, II, III A i III B, bez dopasowanej komnaty oraz z nią. Skrypt ustala tę samą sakiewkę po zmierzeniu kosztu, porównuje z pustym polem i zapisuje wyniki w `v399/collections`. Wyniki testu izolują wkład ostatniego pola w przyrost Esencji. Do oceny szans na wygraną potrzeba niezależnych pełnych wypraw.

## Wyprawy porównawcze i kadry

Z katalogu repozytorium po kompilacji

```sh
node v399/core/runs-rc.cjs ios/play.html v399/out/game.html
node v399/core/runs-rc.cjs ios/play.html v399/out/game.html --common
node v399/checks/frames.cjs
```

Dwa pierwsze polecenia zapisują w bieżącym katalogu odpowiednio `runs-rc-final.json` i `runs-rc-common.json`. Zmienna REPORT pozwala wskazać inny plik. Każda seria obejmuje cztery ziarna losowania, dziewięć kierunków rozbudowy i dwa sposoby kupowania. Druga ogranicza zakupy do wspólnej puli obrońców. Obie wersje korzystają z tych samych map startowych i składów pierwszej drużyny. Bot ma dostęp do badań i wydaje zarobione w wyprawie środki. Decyzje zakupowe, dostępne karty i późniejsze drużyny mogą się różnić. Te krótkie porównania wykrywają miejsca do sprawdzenia. Nie zastępują testów z graczami.

Trzecie polecenie zapisuje przykładowe ujęcia i dane WebGL w `v399/out/frames`. Do testu wizyty używa lokalnego profilu testowego. Zmienne PHONE=1 i CACHE=1 uruchamiają dodatkową próbę zwalniania zasobów po zmianie sceny na małym ekranie.

### Historyczne porównanie reakcji w RC1

Do obu wywołań `runs-rc.cjs` można dodać `--no-awards` (tylko bez wypłat z reakcji) albo `--no-reactions` (bez dodanych reakcji i ich wypłat). Wskaż osobny plik zmienną REPORT. Te warianty zmieniają wyłącznie testowaną kopię w pamięci, bez zapisu zmian do kompilacji.

| Wariant, 72 wyprawy na wiersz | Średnio obronionych fal | Dojście do fali 6 | Dojście do fali 10 | Wygrane |
| --- | ---: | ---: | ---: | ---: |
| 0.39.8 | 2,04 | 6 | 1 | 0 |
| RC1, pełna pula | 3,60 | 21 | 2 | 1 |
| RC1, pełna pula, bez wypłat | 2,96 | 14 | 0 | 0 |
| RC1, pełna pula, bez reakcji | 2,14 | 12 | 2 | 0 |
| RC1, zakupy starych obrońców | 4,29 | 30 | 6 | 3 |
| RC1, zakupy starych obrońców, bez wypłat | 3,35 | 17 | 0 | 0 |
| RC1, zakupy starych obrońców, bez reakcji | 2,44 | 13 | 1 | 1 |

Bot w RC1 przechodzi otwarcie łatwiej. Różnica przekracza zakładany limit +0,05 obrony. Na pełnej puli odjęcie wypłaty zmniejsza średnią o 0,64 fali. Wyłączenie także reakcji bojowych zmniejsza ją o dalsze 0,82 fali. Kolejne zakupy zależą od wcześniejszych efektów, więc tych różnic nie można przenosić na pojedynczy przedmiot. Pojedyncze finały i powtarzanie tych samych czterech ziaren nie wystarczają do oceny szans na wygraną. Ten wynik był podstawą do zmiany otwarcia w RC2.

## Zakres odbioru

Wersja RC służy do sprawdzenia na własnych urządzeniach. Nadal potrzebne są długie sesje, porównania z 0.39.8 na telefonach Android i iOS oraz w natywnym wydaniu Windows, synchronizacja na kontach testowych, pełny przegląd wizualny 104 pozycji i ocena balansu na reprezentatywnych strategiach graczy. Wyniki emulacji rozmiaru telefonu na komputerze nie stanowią pomiaru sprzętu mobilnego. Bez zakończenia tych prób nie ma podstaw do potwierdzenia docelowego poziomu trudności ani braku dominującej strategii.
