# You Are the Dungeon 1.30.0 Preview

[Uruchom grę w przeglądarce](https://akrobacjum.github.io/yatd-4da7ul8eap/). Dostępne są języki polski i angielski. Gra korzysta z HTML, Canvas i JavaScript. Android i Windows uruchamiają tę samą grę z lokalnych plików.

## Pierwsza rozgrywka

Wybierz poradnik albo nową grę. W Auto każde uruchomienie pułapki ma zwykłą moc. W trybie ręcznym złote wypełnienie daje krytyk, zielony obrys oznacza draśnięcie. Stuknij bohatera podczas najazdu, aby zobaczyć ekwipunek, obciążenie, kondycję i dostępne zapasy. Czarujący mają również manę. Możesz planować obronę na drodze powrotnej bohatera z kryształem.

Po fali Esencję wydajesz w lochu. Korony z obrony i zleceń zostają w biurze. Dotknij pokoju na mapie biura, żeby odwiedzić mieszkańców, obejrzeć gabloty lub kupić projekty. Startujesz z pięcioma projektami oraz narzędziami do budowy. Kolejne 78 projektów może trafić do następnej gry. Zapisany run zachowuje swój zestaw.

W gabinecie znajdziesz pięć stałych zleceń oraz po trzy dzienne i tygodniowe z puli 15 celów. Darmowe odnowienie następuje o północy UTC, a w przypadku zadań tygodniowych w poniedziałek o północy UTC. Czas pochodzi z urządzenia. Powtórne wczytanie tej samej fali nie powinno dać kolejnej wypłaty.

## Zapis i wersje

Pierwsze uruchomienie 1.30 zaczyna nową rozgrywkę. Dawne rekordy fal i zwycięstw są odczytywane z profilu 1.29. Zapis rozpoczętego runu 1.29 pozostaje w starym kluczu i nie jest wznawiany przez tę wersję. Historia kodu zachowuje poprzednie wersje. Postęp jest lokalny dla danego urządzenia, przeglądarki i wariantu gry. Usunięcie danych aplikacji lub witryny usuwa postęp.

Wersja Preview działa bez płatności, banerów, usług reklamowych, Steamworks i kont graczy. Rubiny są zarezerwowane dla przyszłej integracji. Kontrakt w `src/service.js` przewiduje pełnoekranową reklamę po ukończonej grze na Androidzie, przywracanie zakupu wyłączenia reklam, dobrowolną reklamę za wymianę zadania, katalog skórek i przepustkę. Integracja wymaga dostawcy, obsługi zgód, potwierdzania transakcji i postępu po stronie serwera. Testy korzystają z lokalnych atrap.

## Modele i rozwój

Wszystkie 10 klas ma osobne kroje wyposażenia. Na wygląd wpływa aktualny ekwipunek, jego ranga i poziom bohatera. 25 typów pułapek i 18 gatunków potworów mają warianty I, II, III A i III B. Karta elementu pokazuje bieżący wygląd, a wybór III poziomu pozwala porównać obie specjalizacje. Runy rodziny zaznaczają się kamieniami na posadzce.

Komnaty i korytarze zyskują detale po rozbudowie. Budowle, meble i łupy korzystają z poziomu miejsca, w którym stoją. Serce rośnie wraz z Nasyceniem. Dla poziomów bez limitu silnik wylicza kolejne ornamenty i sylwetki. Ilustracje pułapek w interfejsie po zmianach ich modeli można odświeżyć przez `TRAP_THUMBS=src/trap_thumbs.js python qa/trap_levels.py` i ponowne zbudowanie gry.

## Raporty z testów

Księga lochu → Kronika mieści ostatnie 12 raportów z fal na tym urządzeniu, niezależnie od zapisu gry. Każdy można wyeksportować do JSON lub usunąć. W Android WebView dostępne jest kopiowanie tekstu JSON. Wyczyszczenie danych strony usuwa również Kronikę.

Na stronie GitHub Pages w ustawieniach jest przełącznik „Udostępnianie raportów testowych”. Domyślnie jest wyłączony. Zgoda dotyczy nowych rozgrywek. Wyłączenie zatrzymuje dalsze wysyłki. Konfiguracja w `web_config.json` wskazuje dotychczasowy odbiornik Apps Script. Trafiają tam podsumowania runów i zdarzenia fal bez nicku, stałego identyfikatora urządzenia i modelu telefonu. Usunięcie raportu lokalnego nie usuwa już przekazanej kopii. Przeglądarka nie otrzymuje potwierdzenia zapisu na Dysku Google. Ten publiczny mechanizm do testów nie zapewnia wiarygodnych danych do rozliczania zakupów ani rankingów. Aplikacje offline nie łączą się z odbiornikiem.

## Budowanie

Wymagany jest Python 3. Z katalogu głównego uruchom jedno z poleceń.

| Polecenie | Wynik |
|---|---|
| `python build.py` | `index.html`, samodzielna gra offline |
| `python build.py --demo` | `demo.html`, pięć fal i osobny zapis |
| `python build.py --web` | `web.html` z manifestem oraz rejestracją service workera |

Do publikacji przez GitHub Pages zastąp `index.html` kopią `web.html`. W repozytorium pozostaw pliki manifestu, ikon oraz `sw.js`. Szczegóły uruchamiania na innych platformach zawierają [Android](android/README.md) i [Windows](desktop/README.md).

## Sprawdzanie

Po `python build.py` ustaw zmienną CHROMIUM na ścieżkę do Chromium i zainstaluj Playwright dla Pythona. Skrypty w `qa/` uruchamiają grę na jednorazowych profilach. Przykładowe polecenia

```sh
node --check dist/check.js
node qa/service.cjs
python qa/menus.py
python qa/rotate.py
python qa/turn_check.py
python qa/actors.py
python qa/gear.py
python qa/monster_levels.py
python qa/trap_levels.py
python qa/room_levels.py
python qa/fittings.py
python qa/reports.py
python build.py --web
python qa/playtest.py
python qa/rooms.py
python qa/meta.py
python qa/quests.py
python qa/combat.py
python qa/tactics.py
python qa/strategy.py 6
```

Testy układu korzystają z emulowanych ekranów i dotyku. Testy APK i ZIP uruchamiają ich zawartość HTML w Chromium. Przed wydaniem sprawdź zachowanie natywnych aplikacji na urządzeniach. Wyniki automatycznych strategii nie są prognozą poziomu trudności dla ludzi.

Kod i pierwotne zasoby pochodzą z projektu Akrobacjum. Ilustracja tytułowa w `assets/plate.webp` powstała z pomocą generatora obrazów. Modele pomieszczeń, wyposażenie, postacie i animacje są rysowane przez silnik. Licencje krojów Alegreya Sans, Grenze Gotisch i Jersey 10 są w `assets/` oraz w wynikowym HTML.
