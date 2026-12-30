# Gloomheart Dungeon Roguelike 0.39.9 RC1

Kandydat do testów według V8 i planera z 30.12.2026. Gałąź `gloomheart-0.39.9` bazuje na wydaniu 0.39.8 z commitu `5ffeac98b7f22b812b4313922b4f05450bed073f`. Nie zmienia publikowanego wydania. Żadna z poniższych komend nie wysyła wersji do graczy.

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
- Ustawienie Jakość działa bez blokady FPS, Wydajność celuje w 60 FPS. Czas symulacji jest oddzielony od odświeżania. Przy przenoszeniu obiektu gra ponownie wykorzystuje niezmienione części sceny i zakresy buforów GPU.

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

### Kontrola wpływu reakcji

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

Bot w RC1 przechodzi otwarcie łatwiej. Różnica przekracza zakładany limit +0,05 obrony. Na pełnej puli odjęcie wypłaty zmniejsza średnią o 0,64 fali. Wyłączenie także reakcji bojowych zmniejsza ją o dalsze 0,82 fali. Kolejne zakupy zależą od wcześniejszych efektów, więc tych różnic nie można przenosić na pojedynczy przedmiot. Pojedyncze finały i powtarzanie tych samych czterech ziaren nie wystarczają do oceny szans na wygraną. Kandydat zachowuje wartości V8. Pierwszym miejscem do dalszego strojenia są efekty rodzinne w falach 1 i 2 oraz związane z nimi wypłaty.

## Zakres odbioru

Wersja RC służy do sprawdzenia na własnych urządzeniach. Nadal potrzebne są długie sesje, porównania z 0.39.8 na telefonach Android i iOS oraz w natywnym wydaniu Windows, synchronizacja na kontach testowych, pełny przegląd wizualny 104 pozycji i ocena balansu na reprezentatywnych strategiach graczy. Wyniki emulacji rozmiaru telefonu na komputerze nie stanowią pomiaru sprzętu mobilnego. Bez zakończenia tych prób nie ma podstaw do potwierdzenia docelowego poziomu trudności ani braku dominującej strategii.
