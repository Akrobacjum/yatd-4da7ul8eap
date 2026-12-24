# Gloomheart 0.38 · Standard dodawania treści

[Pipeline scen, dialogów i skutków](Gloomheart-038-Pipeline.md) opisuje także warunki wyzwalania, ciągłość między falami, biuro, Combo i kryteria odbioru.

Zacznij od jednego zdania opisującego zachowanie w grze. Określ, kto i kiedy uruchamia efekt, jaki wynik gracz zobaczy oraz co ma się stać przy ponownej próbie. Na tej podstawie przygotuj przypadek pozytywny i przypadek, w którym efekt nie powinien wystąpić.

| Co dodajesz | Od czego zacząć | Gdzie sprawdzić wynik |
|---|---|---|
| [Kartę](#karty) | `ydAddon` lub `ydStoryCard38` | Oferta, ręka, schowek, fuzja, album i ramka |
| [Potwora](#potwory) | `ITEMS`, `MONSTERS`, projekt i sala | Najazd, komnata, badania i własne łóżko |
| [Pułapkę lub obiekt](#pułapki-i-obiekty) | `ITEMS`, typ, miejsce i projekt | Budowa, edycja podczas najazdu i cofanie |
| [Bohatera](#bohaterowie) | `HEROES`, pula fal i umiejętność | Zapowiedź, walka, powrót i Księga |
| [Salę biura](#biuro) | `ydOfficeHalls`, cena i plan | Zakup, dojście, wyposażenie i wznowienie |

Każdy typ treści przechodzi też [kontrolę języka i zapisu](#języki-i-zapis) oraz [testy przed wydaniem](#testy-przed-wydaniem).

## Zasady wspólne

- Wybierz stabilny identyfikator i wyszukaj go w `src/` i `qa/`. Nie używaj imienia, tłumaczenia ani indeksu w losowanej tablicy jako klucza zapisu. Przy zmianie nazwy zachowaj dotychczasowe ID. Jeśli wycofujesz treść z ofert, zachowaj odczyt starych egzemplarzy. Wzorem jest `YD_JOINED` w [cards_expansion.js](../src/cards_expansion.js).
- Zmieniaj źródła w `src/`. [build.py](../build.py) składa moduły we wspólnym zakresie. Dodaj nowy plik przed pierwszym odczytem jego danych. Szczególnie ważna jest kolejność rejestracji kart przed utworzeniem `UPG` i tłumaczeniem tabel. Pliki HTML i `dist/check.js` odtwarza skrypt budujący.
- Wybierz właściciela stanu. Profil przechowuje zakupy między rozgrywkami, `run` przebieg jednej gry, `fl` bieżącą falę, a instancja bohatera lub elementu własne rany, ładunki i czasy odnowienia. Ustal osobno moment zapisu i resetu każdego pola.
- Rozszerz test o pomiar skutku. Dla działania „raz na falę” sprawdź stan przed zdarzeniem, po pierwszym i drugim wywołaniu, po wczytaniu tej samej fali oraz w następnej fali.

## Karty

1. Wybierz odpowiedni moduł `src/cards_*.js`. Funkcja `ydAddon(id, rar, fusion, plate, value, name, enName, tag, enTag, text, enText, opts)` w [cards_expansion.js](../src/cards_expansion.js) dodaje wpis do `UPGRADES`. Dobierz temat z `ydThemes`, etap `stage`, warunek oferty `req`, zależności `needs` i `all` lub wymaganą komnatę `place`. Dla karty jednorazowej podaj funkcję `instant`. Flaga `unique` wyklucza fuzję.
2. Przygotuj ilustrację `plate` zgodną z [card_art.js](../src/card_art.js). Sprawdź małą kartę, powiększenie, wariant ★ i czytelność oprawy. Porównaj ofertę z informacją o działaniu w [card_fit.js](../src/card_fit.js) oraz `ydCardWorks` i `ydCardTip` w [hand.js](../src/hand.js). Karta zależna od konkretnego elementu powinna wyjaśniać, czego brakuje.
3. Dla efektu stałego `ydAddon` inicjuje licznik w `ydCardCounters`. Odczytaj wartość z `mods` w miejscu zdarzenia. W [p3_flow.js](../src/p3_flow.js) `recomputeMods` przelicza modyfikatory, `fuseCard` łączy kopie w talii lub schowku, a `fuseApply` stosuje siłę fuzji i premię grupy. Funkcja `apply` może być wywołana wielokrotnie przy przeliczeniu. Bezpośrednia wypłata nagrody w niej powielałaby nagrodę.
4. Sprawdź zbiór `YD_COLLECTIBLE` i zapis odkrycia przez `ydTakeUpgrade` w [meta_store.js](../src/meta_store.js). [album.js](../src/album.js) wyświetla kolekcję. [heritage.js](../src/heritage.js) obsługuje ramki i oprawy przez `ydFramed`, `ydBindingBonus` i `ydApplyBound`. Domyślnie licznik trafia do `ydCardScales`. Przy `fixed` sprawdź premię zastępczą `ydBindingEssence`. Ustal sposób zaokrąglania efektów, które muszą dawać całkowitą liczbę celów lub ładunków.

### Przykład wpisu i test skutku

Istniejąca karta „Sprostowanie” z [cards_story.js](../src/cards_story.js) pokazuje pełny format. Przy kopiowaniu zmień ID. Każdy tekst zawiera trzy pola rozdzielone znakiem `|`.

```js
ydStoryCard38('rumor2','c','ess','soul nave book coins','craft',
  'Sprostowanie|za kłamstwo|Pierwsza zdemaskowana plotka w każdej fali daje 2 Esencji.',
  'Printed Correction|exposed lies|The first rumour disproved each wave earns 2 Essence.',
  ydOffersOrder38);
```

Funkcja dodaje prefiks `story`, więc ID karty w kolekcji to `storyrumor2`. Warunek `ydOffersOrder38` dopuszcza ją od drugiej fali i trzeciego etapu poza samouczkiem i wyzwaniem dziennym. [orders.js](../src/orders.js) udostępnia licznik jako `ydCard38('rumor2')`. Funkcja `ydCoDisprove` w [company.js](../src/company.js) wypłaca dwukrotność licznika i ustawia `fl.party.falseReward38`.

Przetestuj dwie różne fałszywe plotki w jednej fali. Przy liczniku równym 1 pierwsza daje 2 Esencji, druga 0. Prawdziwa plotka nie zużywa nagrody. Wczytaj grę po pierwszej wypłacie i sprawdź drugą ponownie. Potem sprawdź reset limitu w następnej fali. Powtórz próbę po fuzji oraz z ramką, mierząc przyrost od samego zdarzenia oddzielnie od dochodu grupy `ess`. Sprzedaj kartę i sprawdź wyzerowanie efektu oraz zachowanie wpisu w albumie.

## Projekty, badania i poziomy

Ta ścieżka dotyczy kupowanych potworów, pułapek, obiektów i komnat.

1. W [p1_config.js](../src/p1_config.js) uzupełnij `ITEMS[id]` o nazwę, koszt w Esencji, miejsce `slot`, etykietę `tag`, opis `desc`, szczegóły `more`, w razie potrzeby `cd` oraz odpowiedniki tekstów w `en`. Dodaj ID do właściwej zakładki i grupy `TABS`. Sprawdź dostępność w samouczku przez `ONB_ITEM`.
2. Dodaj dokładnie jeden węzeł do `YD_RESEARCH` w [meta_store.js](../src/meta_store.js). Zapis `['web', 'k_spider', 'snare']` oznacza, że oba projekty zależą bezpośrednio od sieci. Indeks `ydResearch` zasila drzewo i kontrolę zakupów. Przy budowie `YD_STOCK` odczyt głębokości projektu spoza drzewa przerwie uruchamianie gry.
3. Ustal koszt w koronach. `YD_PRICES` określa cenę bazową przed uwzględnieniem głębokości, a `YD_TRAP_PRICES` podaje cenę końcową pułapki. `YD_KIT` służy wyłącznie zawartości startowej. Przypisz ID do [jednej sali biura](#biuro). Sprawdź ikonę `ydProjectIcon` i pozycję w [tech.js](../src/tech.js).
4. Potwory i pułapki tworzą `ACTIVE`. Zakup projektu daje poziom I. `ydBuyRank` odblokowuje II i III za 25% i 50% ceny projektu, zaokrąglone w górę przez `ydRankPrice`. Zestaw startowy ma dostęp do III. `ydLevelCap` czyta limit z `run.benefits.levels`, utrwalony dla danej rozgrywki. Zapis sprzed wprowadzenia limitów zachowuje III.
5. Oddziel uprawnienia od ulepszenia konkretnej sztuki za Esencję. Sprawdź `UPG_COST`, `LVL_POW`, `LVL_MON` i opisy `TRAITS` oraz `TRAITS_B`. Dodaj ID do właściwych list `KIND_INFO[…].items` i `FAMILIES[…].items`. Mapy `KIND_OF` i `FAMILY_OF` powstają z tych list. Komnata w lochu wpływa na cechę A, rodzina na runy, a sala w biurze na dostęp do projektu.

W [p2_state_map.js](../src/p2_state_map.js) `t3(it)` sprawdza III A lub pasującą komnatę, `t3B(it)` sprawdza III B. Testuj I, II, III A i III B wewnątrz oraz poza komnatą. Na III B w pasującej komnacie działają obie cechy. Na III A cecha A działa raz. Po przeniesieniu sprawdź ponowne obliczenie premii.

## Potwory

- Po [rejestracji projektu](#projekty-badania-i-poziomy) dodaj gatunek do `MONSTERS`. Określ rodzaj obrażeń w `DMG_OF`, źródło strachu i sposób ruchu. Prześledź `monstersTick`, `newMonsterTick`, `hurtMonster` i `monsterDown` w [p4_traps.js](../src/p4_traps.js). Przy pościgu lub patrolu sprawdź też [pursuit.js](../src/pursuit.js) i powrót na stanowisko.
- Dla nowej sylwetki sprawdź `YD_NEW_MON`, `ydNewFigure`, `ydNewDress` i `ydNewFigureLevel` w [new_monsters.js](../src/new_monsters.js). Połącz model z [characters.js](../src/characters.js), [monster_levels.js](../src/monster_levels.js) i skalą `MON_H2` w [new_items.js](../src/new_items.js). Obejrzyj oba kierunki ruchu, atak, bezczynność, portret i cztery warianty wyglądu.
- Sprawdź inicjalizację osobowości, kartę mieszkańca i koniec fali przez `ydDenInit`, `ydDenCard` i `ydDenEnd` w [den.js](../src/den.js). Dodaj reakcje do [den_lines.js](../src/den_lines.js). Przenieś rannego potwora, zapisz i wczytaj najazd. Porównaj imię, obrażenia, relacje i pozycję.
- W skrzydle `den` przydziel gatunkowi **własne łóżko**. Indeks ID na liście sali musi odpowiadać pozycji w `ydBunks38[theme]` w [office_life.js](../src/office_life.js). Zachowaj miejsca zablokowanych projektów. Przy dużej sylwetce sprawdź `ydWide38`. Odblokuj mieszkańców w odwrotnej kolejności, obejrzyj noc i poranek, sprawdź przejścia i brak dwóch postaci na jednym łóżku.

## Pułapki i obiekty

1. Po [rejestracji projektu](#projekty-badania-i-poziomy) wybierz klasyfikację. `TRAPS` uruchamia ścieżkę pułapki, `BUILDINGS` obejmuje budowle, `SOFT_BUILD` pozwala przez nie przejść, a `LOOT_KIND` opisuje łup. Skontroluj `SLOTTED`, `DISARMABLE`, `LOOKS_TRAP`, `DMG_OF` i podgląd zagrożenia. Sprawdź, czy obiekt zajmuje miejsce w limicie komnaty.
2. W [p7_draw.js](../src/p7_draw.js) sprawdź `canPlace` dla podłogi, drzwi, ściany lub mebla. W [p4_traps.js](../src/p4_traps.js) i [new_play.js](../src/new_play.js) prześledź zasięg, cele, odpalenie, odnowienie i reset. Dla nowego mechanizmu przydatne są `ydNcArea`, `ydNcTargets`, `ydNcFire` i `ydNcReset`. Przetestuj pusty obszar, kilka celów, rozbrojenie i kolejną falę.
3. Powiąż model i animację z `ISO_ART` w [new_items.js](../src/new_items.js) oraz odpowiednim rysunkiem w [new_models.js](../src/new_models.js) lub [trap_models.js](../src/trap_models.js). Sprawdź [new_icons.js](../src/new_icons.js), [trap_thumbs.js](../src/trap_thumbs.js), obrót drzwi, stan gotowości i stan po użyciu.
4. Przejdź cały cykl w [p8b_ui.js](../src/p8b_ui.js) w fazie budowy i podczas wstrzymanego najazdu. Sprawdź również ograniczenia `raidMoveBlock` i `raidUpgradeBlock`.

| Czynność | Kod i oczekiwany wynik |
|---|---|
| Postaw i ulepsz | `tryPlace` i `upgradeItem` pobierają właściwy koszt. Zajęte pole, przekroczony limit, brak środków lub odcięcie ostatniej drogi nie zmieniają mapy ani salda. |
| Przenieś | `moveTarget`, `canMoveTo` i `moveItem` zachowują poziom, gałąź i koszt. Pułapka w najazdzie potrzebuje czasu na uzbrojenie po ruchu. |
| Sprzedaj | `removeItem` i `itemBack` rozliczają zwrot jeden raz. Łup upuszczony przez bohatera nie daje zwrotu. Ponowne postawienie nie powinno skracać odnowienia. |
| Przesuń lub usuń mebel | `moveObj` zabiera zamontowaną pułapkę, `removeObj` rozlicza oba elementy. Porównaj mebel zastany z kupioną skrzynią. Sprawdź pozycję w komórce mapy, `fl.objects` i `fl.items`. |
| Cofnij | `pushUndo` i `undo` oraz `raidUndo` i `undoRaid` powinny odtworzyć mapę, koszt, poziom i liczniki edycji. Nowe liczniki budowy uwzględnij w `ydEditKeys` w [p9_suspend.js](../src/p9_suspend.js). Cofnięcie budowy nie może wymazać zdarzeń walki. |

## Bohaterowie

1. W [p1_config.js](../src/p1_config.js) dodaj do `HEROES` obie formy nazwy, `hp`, `speed`, `dps`, `color`, `letter`, `greed` i tłumaczenia. Uzupełnij `CLASS_RES` i odpowiadający mu opis `CLASS_RES_TEXT`, skrót umiejętności `CLASS_SKILL` oraz ikonę `CLASS_ICON`. W Księdze `ydBook` w [release.js](../src/release.js) czyta klasy z `HEROES`. Sprawdź nazwę, grafikę, HP, DPS i opis działania.
2. Ustal falę dostępności w `partyPool(n)` i miejsce w `LEADER_ORDER`. Przykładowo kucharz trafia do puli od fali 4, szlachcic od 5, kronikarz od 6. Sprawdź falę poprzedzającą próg, falę progową i kolejną. Obecność w puli oznacza możliwość wylosowania. Skontroluj też specjalistów gildii w [orders.js](../src/orders.js) oraz wymuszone składy w [omens.js](../src/omens.js).
3. Zdefiniuj wagi wyposażenia startowego w `KIT`, udźwig w `CARRY` i dopasowanie według typu przedmiotu w `CLASS_FIT`. Prześledź `makeHero`, `rollWave`, `spawnHero` i `collectReturners` w [p3_flow.js](../src/p3_flow.js). Porównaj ekwipunek w zapowiedzi fali z ekwipunkiem po wejściu do lochu i po powrocie.
4. Dla zdolności bojowej w [p5_ai.js](../src/p5_ai.js) ustal wybór celu, zasięg, koszt, źródło zasobu, przerwanie i czas odnowienia. Sprawdź `HERO_MANA`, `initHeroResources`, `spendMana`, `spendStamina` i pozę `tacticalCue`. Dla zdolności społecznej dodaj jawny wybór obsługi w `ydClassTick` i nazwy scen w `ydTrade38` w [classes.js](../src/classes.js). Zajęta kolejka rozmów nie powinna blokować zdolności bojowej.
5. Przygotuj pary wypowiedzi w [class_lines.js](../src/class_lines.js) i powiąż zakończenie z rzeczywistym efektem. [director.js](../src/director.js) wybiera wariant przez `ydEnding38` i przyjmuje scenę przez `ydScene38`. Motyw i skłonność odczytuj przez `ydMotive38` i `ydNature38` w [temperament.js](../src/temperament.js). Zachowaj oryginalne `wish` i `trait`. Relacja `ydRelation38(a,b)` ma kierunek. Przy powrotach w [company_echoes.js](../src/company_echoes.js) sprawdź zachowanie `person38` przez dwie kolejne fale.
6. Przygotuj wygląd w [characters.js](../src/characters.js), poziomy i gesty w [hero_levels.js](../src/hero_levels.js). Obejrzyj portret i postać na mapie z różnym wyposażeniem. Przetestuj zdolność przy pełnym i pustym zasobie, bez celu, w klatce, po ogłuszeniu oraz po wczytaniu w trakcie odnowienia.

## Biuro

- **Rejestr i cena.** [office.js](../src/office.js) definiuje sale ekspozycyjne w `ydExhibitionRooms(wing)`, a pozostałe w `ydOfficeHalls(wing)`. Nadaj trwały `theme`, podaj nazwy PL i EN oraz przypisane ID. Skrzydła `gallery`, `den`, `vault` i `archive` obejmują odpowiednio pułapki, potwory, łupy i obiekty oraz projekty lochu i wiedzę gildii. `club` mieści sale socjalne. W [meta_store.js](../src/meta_store.js) uzupełnij `ydHallPrices`. Wartość 0 otwiera salę od początku.
- **Odblokowanie.** `ydHallPlans` tworzy klucze sal na podstawie skrzydła i kolejności. Przed zmianą kolejności sprawdź wszystkie odwołania do kluczy takich jak `den-1`. Każdy projekt z `YD_STOCK` ma dokładnie jedną salę wskazaną przez `ydProjectHall(id)`. Sprawdź blokadę przed zakupem, brak koron, zakup między rozgrywkami przez `ydBuyHall`, warunek poprzednika w `ydOfferable` i zakup przez `ydBuy`. Druga próba nie może pobrać opłaty. Przy imporcie starszego profilu `ydBuiltHalls` uwzględnia posiadane projekty.
- **Drogi.** W `ydOfficePlan` zarezerwuj miejsce w `grid`. Cztery skrzydła ekspozycyjne łączą się kolejno od gabinetu. Dodatkowe przejścia i połączenia klubu wymagają `link`. Sprawdź zarys `ydOfficeFootprint`, drzwi, końce mostów `ydOfficeBridges` oraz dojście z gabinetu w obu kierunkach. Widok ogólny i zbliżenie powinny reagować na dotknięcie tej samej sali.
- **Wyposażenie i ruch.** Rozmieść gabloty przez `ydCaseLayout38`, łóżka przez `ydBunks38` i przeszkody przez `ydFurniture38`. Sprawdź zgodność z `ydWalk38` oraz `ydOfficeRoam` w [roam.js](../src/roam.js). Zweryfikuj mieszkańców i ich pozy przez `ydStaff38` i `ydStaffPose38`. Obejrzyj pobudkę, pracę, przerwę i noc z `ydOfficeDay38`. Powtórz oględziny w pustym i w pełni wyposażonym biurze.
- **Trwałość.** Zamknij i otwórz grę. Porównaj saldo, `halls`, `owned`, poziomy w `workshop` i miejsca eksponatów. Zakupy zapisują się przez `ydSaveProfile`. Lokalne wspomnienia obsługują `ydReadTales38` i `ydWriteTales38` w [office_life.js](../src/office_life.js). Nie przechowuj tam uprawnień, obiektów symulacji ani gotowych tłumaczeń. Sprawdź, czy odwiedziny w cudzym biurze pozostawiają własny profil bez zmian.

## Języki i zapis

### PL i EN

Użyj `L(pl,en)` dla krótkich tekstów tworzonych w kodzie i pola `en` dla danych przetwarzanych przez `EN_TABLES` w [p1e_en.js](../src/p1e_en.js). Starsze kwestie w `SAY`, `CONVO`, `SOLO` i `LINE_NEEDS` korzystają z `DLG_EN`. Nowe moduły dialogów przechowują obie wersje razem. Zachowaj kolejność zakończeń, liczbę pól i znaczniki podstawień. Zmień język po zapisie i obejrzyj też Księgę, dymki, odmianę imion, ikony, skróty oraz długie opisy na małym ekranie.

### Wznowienie i synchronizacja

| Zakres | Kod do przejrzenia | Próba odbiorowa |
|---|---|---|
| Profil | `ydReadProfile`, `ydSaveProfile`, `ydOfficeKey` w [meta_store.js](../src/meta_store.js) | Nowy i stary profil, brak nowego pola, ponowne wczytanie, rozdzielenie dema i pełnej wersji. |
| Budowa i podsumowanie | `saveRun`, `loadSave`, `resumeRun` w [p8b_ui.js](../src/p8b_ui.js) | Wznów oba etapy. Porównaj stan talii, Esencję, badania, wynik i zapowiedź następnej fali. |
| Trwający najazd | `ydSaveRaid`, `ydReadRaid`, `ydRestoreRaid` w [p9_suspend.js](../src/p9_suspend.js) | Zapisz podczas działania efektu. Sprawdź tożsamość celu, liczniki, odnowienie, brak podwójnej wypłaty i możliwość ukończenia fali. |
| Drugie urządzenie | `ydSnapshotBase`, `ydCheckSnapshot`, `ydStoreSnapshot` w [cloud_snapshot.js](../src/cloud_snapshot.js) i [cloud.js](../src/cloud.js) | Na dwóch profilach testowych z atrapą serwera wyślij z A i odtwórz na B. Porównaj zakupy, wersję postępu, ID gry i falę. Zerwij połączenie, ponów próbę i sprawdź brak podwójnej nagrody. |
| Reset | [reset.js](../src/reset.js) | Na jednorazowym profilu sprawdź usunięcie nowych danych właściwego wariantu i zachowanie ustawień. |

Nowe pole najwyższego poziomu profilu wymaga decyzji o synchronizacji. Dla pola synchronizowanego uwzględnij `ydOfficeFields`, walidację, odtworzenie i zgodność ze starszym formatem. Dla danych lokalnych sprawdź filtr `ydSnapshotLocal`. Sprawdź rozmiar przez `ydSnapshotSize` względem `ydSnapshotLimit`. Używaj syntetycznych profili i lokalnych atrap usług. Odrzucony lub uszkodzony zapis nie może częściowo nadpisać poprawnego stanu.

## Testy przed wydaniem

Uruchamiaj polecenia z katalogu głównego repozytorium. Potrzebne są Python 3 z Playwright, Node.js i Chromium. Wskaż lokalną ścieżkę do przeglądarki. Najpierw zbuduj wersję offline.

```sh
export CHROMIUM=/usr/bin/chromium
python build.py --no-archive
node --check dist/check.js
python qa/raid_invariants.py
python qa/check_lines38.py index.html --json dist/lines.json --pairs dist/pairs.tsv
```

Dla zmienionych systemów uruchom odpowiednie skrypty poleceniem `python qa/nazwa.py`. Rozszerz test, jeśli istniejące przypadki nie mierzą nowego działania.

| Obszar | Skrypty w `qa/` |
|---|---|
| Karty i skutki zdarzeń | `stories38.py`, `company38.py`, `world38.py`, `guild.py` oraz osobna próba fuzji, sprzedaży i ramki danej karty |
| Potwory i komnaty | `monster_levels.py`, `den38.py`, `rooms.py`, `combat.py` |
| Pułapki, obiekty i cofanie | `raid_digging.py`, `raid_invariants.py`, `raid_map.py` |
| Klasy i relacje | `actors.py`, `hero_levels.py`, `gear.py`, `company38.py`, `tactics.py` |
| Biuro i badania | `office38.py`, `guild.py` |
| Synchronizacja | `auto_cloud.py` z pomocniczym modułem `qa/cloud.py` i lokalnymi wersjami web, Android, desktop oraz demo |

Do próby zgodności podaj wcześniejszy samodzielny plik gry. Skrypt tworzy z niego zapis budowy i najazdu. Bez argumentu nie sprawdza poprzedniej wersji. Do porównania balansu użyj tej samej liczby prób i tych samych warunków w obu wydaniach.

```sh
python qa/legacy38.py /sciezka/do/0.37.3/index.html
python qa/flow38.py index.html 30
```

W raporcie językowym oddziel napisane kwestie, unikatowe teksty i możliwe pary wypowiedzi od rozmów faktycznie zaobserwowanych podczas najazdu. Przeczytaj próbkę par w obu językach. Poprawna liczba pól nie gwarantuje sensownej odpowiedzi.

### Lista przed publikacją

- [ ] ID są unikatowe, wszystkie zależności istnieją, a oferta i odblokowanie działają na czystym profilu.
- [ ] Test potwierdza zapowiedziany efekt, jego ograniczenia, czas działania i zachowanie po wczytaniu.
- [ ] Nazwy, grafiki, opisy i wypowiedzi sprawdzono w PL i EN na małym i dużym ekranie.
- [ ] Sprawdzono starszy zapis, aktualny zapis budowy i najazdu, synchronizację, powtórzenie operacji i izolację dema.
- [ ] Zbudowano docelowe warianty według [README](../README.md#budowanie). Zweryfikowano start, brak błędów konsoli i zgodność oznaczeń wersji.
- [ ] Raport zawiera wersję, warunki prób, wyniki, zrzuty najważniejszych stanów oraz listę pominiętych testów z przyczyną. Do wydania nie dołączono prywatnych zapisów ani danych kont.
