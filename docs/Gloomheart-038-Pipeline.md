# Gloomheart 0.38.0 | Jak dodawać sytuacje, dialogi i ich skutki

Instrukcja dla osób piszących, programujących i testujących zawartość. Dotyczy wersji Beta 0.38.0. Ścieżki zaczynają się w katalogu gry. Nazwy plików JavaScript bez katalogu odnoszą się do `src/`. Dokładne procedury dodawania jednostek, grafiki, kart, badań i tłumaczeń zawiera także `docs/content-guide-038.md` w paczce z kodem.

## 1. Zacznij od tego, co zmieniło się na planszy

Zapisz w jednym zdaniu, co się stało, kto o tym wie i po czym gracz to pozna. Przykład z gry. Goblin trafia bohatera w zwarciu. Gracz widzi nad goblinem „Ej, po palcach!”, a nad tym samym przeciwnikiem „To puść rękojeść!”. Obaj nadal walczą. Jeśli jeden padnie przed odpowiedzią, scena urywa się bez skutku.

**Karta nowej sytuacji** do skopiowania do zadania lub opisu zmiany.

| Pole | Co trzeba wpisać |
|---|---|
| Identyfikator i właściciel | Stały klucz, plik danych, funkcja podejmująca decyzję i miejsce przechowywania stanu |
| Bodziec | Konkretne zdarzenie lub zmiana wartości. Od którego momentu i przez ile czasu jest aktualna? |
| Obsada i wiedza | Kto zaczyna, kto odpowiada, skąd znają fakt, czy się słyszą i czy mogą działać? |
| Warunki wykluczające | Co w przypadku ciszy, śmierci, zmiany celu, braku przedmiotu, końca fali albo samouczka? |
| Wybór | Wpływ budowy lochu, bodziec, świadkowie, konkurujące działania, charakter i relacje |
| Treść PL i EN | Pełne pary lub komplet pól z tabeli poniżej. Zaznacz zmienne, rodzaj i przypadek gramatyczny |
| Skutek i koszt | Co naprawdę się zmienia, dla kogo i kiedy? Dopuszczalny skutek wyłącznie fabularny |
| Ślad | Dymek, gest, karta postaci, Zwiad, Kronika, wpis w biurze lub licznik testowy |
| Dalszy ciąg | Co może otworzyć kolejny etap, kiedy historia wygasa, co przeżyje zapis i wznowienie? |
| Dowód | Ziarno losowania, fala, obsada, próbka wypowiedzi, test pozytywny, negatywny i przerwany |

**Wątek może pozostać otwarty.** Bohater, który obiecał pomoc, może nigdy więcej nie spotkać rozmówcy. Nie teleportuj go, nie przedłużaj fali i nie nadawaj nagrody za sam zamiar. Jeśli opisujesz skutek wypowiedzianej odpowiedzi, nalicz go po jej dostarczeniu. Jeśli mechanika już zadziałała, komentarz można pominąć bez cofania mechaniki.

## 2. Wybierz właściwy katalog

Zachowaj kolejność istniejących wierszy i wariantów. Dodawaj nowe na końcu. Wartość `2 + 4` oznacza dwa otwarcia oraz cztery odpowiedzi. Każda odpowiedź musi brzmieć sensownie po każdym otwarciu, z którym kod może ją zestawić. Pionowa kreska w danych dzieli pola. W gotowej parze oba zdania występują zawsze razem.

| Rodzaj | Dane i format na jeden język | Połączenie z grą |
|---|---|---|
| Walka potwora z bohaterem | `combat_lines.js`, `ydDuelLine38`, jedna stała para | `combat_talk.js`, uderzenie z `den.js`, odtworzenie w `director.js` |
| Rozmowa bohaterów | `company_lines.js`, `ydPartyBook` 2 + 3 i odpowiadający mu `ydPartyVoices38` 1 + 6 | `company.js`, pomysł, ponowna ocena sytuacji, wybór i zmiana relacji |
| Ciąg zdarzeń w drużynie | `ydThreadBook38` 3 + 6, opcjonalne `{m}` | `ydCoEvidence`, `ydCoThread`, `ydCoBeat`, `ydCoThreads`, `ydCoSettle` |
| Pamięć ocalałych | `company_echoes.js`, `ydEchoBook38` 2 + 4 | `ydEchoKeep38`, `ydEchoEnter38`, `ydEchoPaths38`, `ydEchoDue38`, `ydEchoEffect38` |
| Cecha, pragnienie, nawyk, powrót do obietnicy | `den_voice.js`, `wish_lines.js`, `repertoire.js`, po 2 + 4 | `temperament.js`, `ydArcTick38`, `ydArcCue38`, `ydArcPick38`, `ydArcSettle38` |
| Układ dwóch oddziałów | `company_tactics.js`, `ydCoTerms38`, nazwy PL i EN oraz 2 + 2 | `ydCoStance`, `ydCoParleys38`, `ydCoNegotiate38` |
| Rozmowa mieszkańców lochu | `den_lines.js`, `denLines` 2 + 4 oraz `denAct` dwie grupy po 1 + 4 i dwa dopowiedzenia | `denScenePool`, `denPlay`, duet lub spotkanie z intruzem |
| Historia mieszkańców | `denStory`, otwarcie 1 + 4, powrót 2 + 4 | `denStoryOffer`, `denReady`, `denStoryRun`, `denStorySettle` |
| Pułapka lub sytuacja w lochu | `world_lines.js`, `ydWorldBook38` 2 + 3 oraz równoległy wiersz `ydWorldVoices38` 2 + 6 | `world.js`, `ydTrapCase38`, `ydWorldEvent38`, `ydWorldTick` |
| Działanie profesji | `class_lines.js`, `ydTradeTalk38` 3 + 6 oraz `ydTradeVariants38` 2 + 6 | `classes.js`, `ydTrade38`, `ydClassOffer`, `ydClassTick` |
| Cel wyprawy | `missions.js`, `ydTask38`, 1 + 3, nazwa, trofeum, grafika, czas i motywacje | `orders.js`, kwalifikacja pokoju i wykonawcy, Zwiad i wynik |
| Odkrycie | `sites_more.js`, `ydExtraSites38`, trzy stałe pary | `ydSites38`, odkrycie podczas kopania, `ydExtraSite38` i `ydExtraSiteChat38` |
| Biuro | `office_lines.js`, pięć wersji po cztery wypowiedzi A, B, A, B | `office_life.js`, wybór w `ydOfficeTalk38` i rozdziały w `ydOfficeChapter38` |
| Pracownicy w drodze | `roam.js`, `ydErrands38`, kolejno para PL i para EN | Zadanie pracownika, trasa, postój i kolejność mówców |

## 3. Napisz dialog i przeczytaj go w ruchu

1. Daj mówiącemu cel. Niech spróbuje się wydostać, ostrzec drugą osobę, ukryć strach albo odzyskać coś swojego. Druga kwestia powinna zmienić odczytanie pierwszej lub pokazać reakcję.
2. Przeczytaj oba zdania na głos. Usuń słowa, których postać nie zdążyłaby wypowiedzieć pod ciosem. Jeśli dialog wyjaśnia puentę, najpierw usuń ostatnie zdanie.
3. Zrób próbę zamiany postaci. „Nie po żebrach!” i „A gdzie tu celować?!” nabierają sensu przy szkielecie. Gdy po podmianie potwora scena działa identycznie, sprawdź, czy lepiej pasuje do wspólnej puli lub zdarzenia.
4. W sytuacji zagrożenia wystarczy reakcja. „Jad już działa?” i „Nie czuję palców” wymagają faktycznego zatrucia. Nie dopisuj dowcipu do każdej rany, śmierci i zdrady. W biurze pozwól sobie na dłuższe przygotowanie puenty.
5. Oddziel prawdę symulacji od opowieści postaci. Kłamstwo ma świadka lub motyw. Wiedza o pułapce, pokrewieństwie, łupie i wcześniejszym spotkaniu wymaga źródła. Przyznanie komuś zasługi nie zmienia automatycznie wyniku.
6. Czytaj wszystkie dopuszczalne kombinacje w obu językach. Przy losowym zestawianiu otwarć i odpowiedzi odpowiedź nie może zakładać jednego konkretnego rzeczownika. Jeśli żart opiera się na grze słów, zapisz stałą parę albo rozdziel temat. Angielska wersja może użyć innej gry słów, ale powinna zachować sens decyzji.
7. Zweryfikuj rodzaj obojga rozmówców. Dla dowolnej obsady wybieraj neutralne formy. `gtext` dostaje płeć mówiącego. Nie wyprowadzaj z niej płci słuchacza. Nie wstawiaj do dymku surowych znaczników ani nieprzetworzonego identyfikatora.

### Przykład dodania nowej wymiany

W `combat_lines.js` goblin ma w 0.38.0 numery od 1 do 30. Poniższy przykład jest propozycją kolejnego wpisu. Przed wklejeniem sprawdź wolny numer i brak identycznego tekstu w katalogu.

```js
ydDuelLine38("mob.goblin", 31,
  "Nie schylaj się!", "A jak mam cię dosięgnąć?",
  "Don’t bend down!", "How else am I supposed to reach you?");
```

Dla zwykłego wariantu gatunkowego wystarczy wpis. Sprawdź, czy klucz pojawia się po trafieniu goblina i nie pojawia się po trafieniu pająka. Jeśli zamiast tego chcesz napisać „To był mój ostatni nóż!” i „To po co nim rzucasz?”, potrzebujesz potwierdzonego rzutu. Zarejestruj np. osobny temat `event.thrownKnife`, zapisz nadawcę, cel i czas rzutu. W `ydCombatPick38` udostępnij temat wyłącznie po takim ataku. Bez mechaniki rzutu zostaw scenę w szkicach.

## 4. Podłącz scenę do symulacji

### Kto może odpowiedzieć

- Ustal miejsce każdej postaci z jej aktualnej pozycji. Bohater ma współrzędne `tx, ty`, potwór w ruchu ma `gx, gy`. Punkt zakupu lub posterunek może znajdować się gdzie indziej. Wspólny test `ydLocal38` obejmuje zwykłą rozmowę dwóch bohaterów, dwóch potworów i pary mieszanej.
- Dopuszczalny jest ten sam pokój, ten sam korytarz albo pokój i jego korytarz po obu stronach otwartych drzwi. Zasięg w korytarzu i przez próg to do siedmiu pól. Dla rozmowy przez drzwi zsumuj odległości od obu postaci do progu. Zamknięta krata i nieodkryte tajne przejście blokują wymianę. Dwa różne pokoje są wykluczone nawet przy wspólnej ścianie. Zasięg patrolu, zapachu lub alarmu `ydHearing` służy innym zachowaniom.
- Sprawdź kontakt przy wyborze, starcie i odpowiedzi. Każda para w rozmowie grupowej musi się słyszeć. Łącznik w korytarzu nie pozwala rozmawiać bohaterom w dwóch pokojach. W kolejce `queueSay` podaj identyfikatory rozmówców w `peers38`. Przy przerwaniu usuń dalsze odpowiedzi. Jeśli skutek wymaga odpowiedzi, zapisz identyfikatory i etap, a potem ponownie sprawdź warunek. Przykładem jest `ydPendingBeat38`. Gdy uczestnicy się rozeszli, nie przekazuj monety i nie zapisuj finału.
- Przy krzyku wskaż kategorię w `ydCries38` oraz warunek w grze, np. rany, panikę lub wołanie o pomoc. Sam wykrzyknik, wysoki priorytet dymka albo walka nie uprawniają do rozmowy między pokojami. Sprawdź oba języki. Krzyk wymaga dostępnej drogi dźwięku. Bazowy zasięg to 14 kroków, z Grubymi murami 8, a Grota korzysta z premii echa. Uwzględnij Głuszę i Kamień wyjec.
- `ydHearCry38` zapisuje pole, miejsce, czas, rodzaj i falę. U bohatera sprawdź `cries38`, u potwora `watch38.cry38`. W karcie słuchacza informacja „Ostatni krzyk” jest dostępna przez 14 sekund gry. `ydCryTile38` pozwala ratownikowi wrócić na zapamiętane pole. Przy braku kontaktu nie aktualizuj go po ruchu źródła. Sprawdź, czy dowódca w zasięgu zmienia cel aktywnego poszukiwania. Wiedza o krzyku nie oznacza odkrycia całej sali ani obowiązku pościgu.

### Walka

- `ydDenHit` i `ydDenAttack` rejestrują kontakt z prawdziwym bohaterem. `ydContact38` zapisuje jego ID i czas. Przebywanie w jednej sali nie wystarcza. `ydDirect38` woła `ydCombatTalk38` po otwarciu bramy.
- `ydCombatPair38` odrzuca m.in. pokonanych, unieruchomionych w klatce, uciekających, ukrytych, ogłuszonych, wyciszonych i odległych rozmówców. Sprawdź też aktywną ważną scenę, wcześniejszy dymek i rezerwację rozmówcy. Nowa wymiana zaczyna się do 0,65 s od kontaktu. Bohater odpowiada po około 0,72 s, jeśli przeciwnik nadal jest właściwy. Nie zatrzymuj AI.
- Pierwszeństwo na początku fali ma własny głos potwora. `mob.<typ>` dotyczy gatunku, `class.<typ>` profesji przeciwnika, `event.<fakt>` bieżącego zdarzenia. `common` powinno działać bez dodatkowych przesłanek. Ogar, zombie, szczury i nietoperze w tym kanale korzystają wyłącznie z własnego głosu. Przy nowym gatunku dodaj co najmniej sześć par, przy klasie trzy. Dla często stawianych obrońców policz faktyczne użycie w pięciu grach.
- Obecne odstępy wynoszą 6,5 s na falę między otwarciami, 13 s dla danego potwora i 10 s dla bohatera. Losowanie tekstu używa osobnego generatora. Nie dodawaj losowań do algorytmu obrażeń lub łupu.
- Klucz `combat.<temat>.<numer>` trafia do pamięci już przy otwarciu. Odpowiedź dopiero wtedy, gdy padła, zwiększa `combatReplies38` i tworzy wpis do Kroniki. Sprawdzaj też `combatOpen38`. Przerwanie nie daje nagrody. Bez wolnego wariantu walka może toczyć się w ciszy.
- `repertoire.js` pomija klucze z bieżącej i czterech wcześniejszych zwykłych rozgrywek. `ydPublishBill38` zapisuje lokalnie po fali, kolejne fale tej samej gry nie postarzają historii. Dzienna próba, samouczek i pomiar porównawczy nie korzystają z lokalnej historii. Nowe urządzenie, usunięcie danych przeglądarki lub przerwanie gry przed zapisem może zmienić wynik.

### Bohaterowie, drużyny i decyzje

1. Dla nowej cechy dodaj `ydDisposition38`, nazwę dla obu rodzajów, opis w `traits_text.js`, zachowanie zwykłe i pod presją, warunek przejścia, trzy wagi odpowiedzi oraz `ydTraitTalk38`. Sprawdź `ydNature38` w stanie neutralnym i pod presją. Pragnienie wymaga `ydLonging38`, dwóch motywacji, testu zmiany oraz `ydWishTalk38`. Nawyk dodaj przez `ydHabitMore38`, aby opis i dialog miały wspólny indeks. Sprawdź też potwora i pracownika biura.
2. W `ydCoIdeas` określ okazję. `ydCoSuggest` proponuje rozmowę, `ydCoTimely38` sprawdza aktualność, a `ydCoScene` sprawdza słuch, bezpieczeństwo i relacje. Numery w `quiet` liczą się od 1. W `ydCoShift` kierunek ma znaczenie. Zaufanie A do B może różnić się od zaufania B do A. Wyklucz wątki romantyczne między krewnymi.
3. Dla lekarstwa, posiłku, pieniędzy lub przechwałki zapisz kto co widział i stan początkowy. Powrót do obietnicy wymaga nowej przesłanki, np. rany po rozmowie. Sprawdź ponowne spotkanie, wspólną wiedzę o zmarłym i to, czy płacący ma monetę. Zachowaj porządek odpowiedzi w `ydPayoff38` jako wsparcie, układ, odmowa i żart. Ocalałych wiąż przez `person38`, nie przez wyświetlane imię.
4. Nowy plan wymaga wpisów `ydCoPlans`, powodu w `ydCoReasons`, trybów i nazw w `ydCoModes38` oraz `ydCoModeNames38`, wag w `ydCoChooseMode38`, zachowania i trasy. Sprawdź `ydCoAssess`, `ydCoTacticalTick38` i `ydCoRoute38` przy zablokowanej drodze oraz z nosicielem serca.
5. W spotkaniu oddziałów każda strona wybiera stanowisko. Ustal, czy układ oznacza walkę, rozejście czy połączenie. Dla pojedynku przetestuj bezpieczeństwo obu stron, zakończenie, wypłatę stawki i powrót do ruchu. Przy walce do pierwszej krwi obrażenia po modyfikatorach muszą pozostawić co najmniej 1 PŻ.

### Mieszkańcy lochu

- Każdego stałego mieszkańca opisuje `ydDenInit`. Przy przeniesieniu i ulepszeniu zachowaj `denId`. Zmiana warty korzysta z `denShift` i `watch38`. Rozdziel dane jednej fali od trwałych przyjaźni, urazów i lekcji. Jednostka tymczasowa nie dziedziczy historii mieszkańca.
- Zwykła rozmowa ma cztery reakcje w kolejności poparcie, sprzeciw, targ i wycofanie. Wpisz temat do `DEN_CALM`, jeśli wymaga bezpieczeństwa. Sprawdź filtrowanie `mixed` i `calm` w `denScenePool`. Żart o powtórnym spotkaniu wymaga pamięci gościa. Nie uruchamiaj niezależnej pogawędki z intruzem w trakcie jego wymiany bojowej.
- Przy nowym gatunku uzupełnij `DEN_BODIES`. Konkretny duet wpisz do `DEN_DUETS` przed domyślną parą gwiazdek. Sprawdź obie kolejności, właściwego wykonawcę w `denPair`, efekt w `denDuoEffect`, zasięg, ważność ofiary i odmowę współpracy. Sygnały przekazania celu w `watch.js` mogą pozostać bez słów.
- Dla `denStory(id,on,after,want,gain,pl,en)` wybierz faktyczny początek, np. `visit`, `coin`, `repeat`, `help`, `blood`, `trust`, `loss` lub `quiet`. Dopasuj motywację i rezultat, np. osłonę. Powrót może wymagać kontaktu, nowego urazu, przestraszenia gościa, pustej sali lub kolejnej fali. W tej samej fali musi upłynąć co najmniej 6 sekund. Odpowiedzi 0 i 2 prowadzą do pierwszego wariantu powrotu, 1 i 3 do drugiego. Role mieszkańców się odwracają. Przy rozliczeniu fali sprawdź obecność partnera i zasięg rozmowy między posterunkami. Sprzedaż albo przeniesienie poza zasięg może pozostawić historię bez finału. Sam upływ fal jej nie zamyka.
- Blizna i lekcja wymagają świadectwa zachowania. Połącz `DEN_SCARS`, `DEN_LESSONS`, `denAward` i kartę podglądu. Sama obecność w sali nie dowodzi zadania ciosu. Testuj potwora przytomnego, pokonanego, przeniesionego i wracającego w następnej fali.

### Gildia, profesje i świat

| Zmiana | Co połączyć | Próba, która powinna zablokować lub zmienić wynik |
|---|---|---|
| Raport, pogłoska, sprostowanie | Świadek, fala, miejsce, treść, wiarygodność. `ydReadOrder38`, `ydGuildOrder38`, `ydCoDisprove`, mapa oraz obie karty sprostowania | Utrata świadka, przedawniona lub obalona informacja, zerowe zaufanie. Po rozszerzeniu mapy sprawdź pozycję i cofnięcie |
| Plan gildii | Źródło i rodzina, trzy metody w `ydMethods38`, `ydDoctrine38`, specjalista `GUILD_WANT`, skład `ydOrdersRoster38`, tekst `ydBrief38` i badanie wywiadu | Bez ocalałych, bez wymaganej klasy, po zmianie przesłanki. Zwiad nie może obiecać specjalisty, którego nie ma w składzie |
| Misja | `ydRoomFacts38`, `ydOffer38`, `ydGoalPick38`, `ydGoalHero38`, droga i postęp w `ydGoalTick38`. Wypowiedź w `ydMissionScene38`, rezultat w `ydMissionWin38`, ekwipunek i następstwa w `ydMissionKit38`, `ydMissionStart38`, `ydMissionStop38` i `ydWorldEnd` | Zburzony lub nieosiągalny cel, nieobecny ratownik, zmiana rozkazu, omen. Sprawdź fale 4, 7, 9 i później 14, 19, 24. Bez kwalifikującego się celu nie wymuszaj zadania |
| Nowa czynność klasy | Tabela tytułów, obie warstwy tekstu, wybór odbiorcy i moment użycia. Porównaj `ydClassNoble`, `ydClassCook`, `ydClassChronicler`. Ustal koszt, czas, limit i widoczną animację | Brak pieniędzy, brak racji, nieobecny rozmówca, zmiana właściciela przedmiotu. Narracja kronikarza nie zmienia faktów |
| Reakcja na pułapkę | Wskaż bodziec i jego świadka, numer wiersza liczony od 1, trzy rozstrzygnięcia i ich skutki. Rozdziel zauważenie, trafienie, rozbrojenie i utrzymujący się status | Status już minął, bohater nic nie widział, zadziałała inna pułapka, powtórne wywołanie w tym samym kroku |
| Pożegnanie | `ydPyre38`, ciało i wiedza o śmierci, dwie bezpieczne postacie w pobliżu, relacja, para kwestii, znacznik obsłużonego ciała | Samotny ocalały, odwrót, nadchodzący atak lub ciało już obsłużone. Przetestuj także śmierć kobiety |
| Odkrycie | Zachowaj numery 0–7 z `world.js` oraz istniejące numery od 8 w `ydExtraSites38`. Dołącz nazwę, grafikę, regułę, `act`, trzy pary oraz ewentualne wymagania pary, pracy lub kolejnych wizyt | Brak wolnego pola, nieudana czynność, zasypanie, ponowne wykopanie, zapis przed i po odkryciu. Nie powtarzaj jednorazowego bonusu |

Przy kopaniu `ydSites38` wybiera do dwóch miejsc z osobnego ziarna. `ydUncover38` odkrywa przypisane miejsce. W razie nieudanej czynności `act` zwraca `false`. Rozmowa o skutku wymaga rzeczywistej aktywacji. Przetestuj zgodność opisu, stanu `seen`, `fired`, `buried`, podglądu i kopii w historii cofania.

### Biuro i życie po fali

1. Wybierz salę, porę, obsadę i zajęcie. `ydOfficeDay38` dzieli cykl na pobudkę, pracę, przerwę i noc po 55 sekund. Sprawdź potrzeby jedzenia, odpoczynku i rozmowy, przyjaźń oraz przejścia między meblami. Uzupełnij tematy w `ydOfficeSubjects` i warunki wyboru w `ydOfficeTalk38`. Indeks opowieści liczy się od 1.
2. Przy plotce użyj rzeczywistego raportu z `ydOfficeNews38`. Zmienne `{w}`, `{f}`, `{a}` i `{old}` wymagają odpowiedniej informacji o zwycięzcy, ucieczce, powrocie lub poprzedniej fali. Sprawdź nowy profil, brak raportu i wizytę u znajomego.
   - Gdy potwory mają wspominać konkretną scenę, zapisz potwierdzony wynik w `fl.highlights38` lub `fl.helpResults38`. W `den.js` do `run.officeFacts38` trafia numer ostatniej fali z każdym takim zdarzeniem. Sprawdź przeniesienie faktów do `lastDen38` także po kolejnej spokojnej fali. Nie zapisuj opisu, imion ani wyniku, którego nikt nie zaobserwował.
   - W `ydOfficeRaid38` w pliku `office_lines.js` dodaj trzy wersje rozmowy po cztery kwestie A, B, A, B, oddzielone znakiem `|`, każdą po polsku i angielsku. Dobierz zainteresowane sale w `ydOfficeRecall38`. Sprawdź, czy rozmowa nie przerywa rozdziału i czy podgląd oraz wizyta u znajomego nie zużywają własnej historii. W 0.38.0 jest 17 tematów z wyprawy i 51 wersji rozmów. Osobno sprawdzaj 30 opowieści biurowych z 60 zakończeniami.
3. Dla historii odcinkowej dopisz wpis w `ydOfficeTales38[theme]`. Określ rekwizyt, zajęcia obu postaci i pięć scen A, B, A, B. Po otwarciu 0 ścieżka prowadzi przez 1 do 3 albo przez 2 do 4. Powiąż wybór z `ydOfficePath38`. Przetestuj wyjście w połowie zdania, ponowne otwarcie sali i zmianę składu. Widok ogólny nie zużywa rozdziału. Stan odwiedzin zapisują `ydReadTales38` i `ydWriteTales38`. Samo oglądanie nie daje nagród.
4. Wszystkie potwory biura używają `ydOfficeHeight38` z wysokością bazową 72 jednostek świata. W sali podaj skalę sali, na trasie użyj domyślnej. Nie zmieniaj skali na moście. Sprawdź `ydBunks38`, `ydFurniture38`, `ydWalk38`, szersze sylwetki, drzwi, zasłanianie przez stół i pozycję dymku. Porównuj tę samą postać przy tym samym przybliżeniu kamery.

### Goście w pokojach socjalnych od 0.38.1

1. W `ydHosts381` podaj dwa identyfikatory gospodarzy zgodne z numerami w `commonRoom`. Dobieraj ich z odblokowanej kolekcji w `ydOfficeTeam381`. Zmiana orientacji zachowuje obsadę, odblokowanie jednostki odświeża pulę. Szkielet i ogr na startowych korytarzach są wyłącznie gośćmi. Nie dodawaj ich do zapisu, sklepu ani obsady pokoi.
2. Nową salę podłącz do sieci drzwi w obu orientacjach. W `inside` wskaż wolny punkt na przerwę. Sprawdź dojście przez każde wejście dla szerokich modeli. Pomijaj place budowy jako cele wizyt. Przy wyjściu usuń odwołanie do trasy z zegara sali.
3. Dobierz cechy i pragnienia w `ydBreakWeight381`. Wyższa waga zwiększa szansę rozpoczęcia w ulubionym miejscu i wydłuża postój. Każda dostępna sala zachowuje dodatnią wagę. Zostaw czas na przejście każdego odcinka trasy.
4. Gość ma jeden model na trasie, także podczas rozmowy. `clock.break381(t)` wskazuje obecnego gościa i pozostały czas przerwy. W `ydOfficeTalk38` zaczynaj dialog na początku wymiany, gdy cały cykl czterech wypowiedzi zmieści się przed wyjściem. Dymek gościa ma pierwszeństwo przed dymkiem kuriera w otwartym pokoju. Rozdziały i wspomnienia wypraw pozostają przy gospodarzach.
5. Po zbudowaniu gry uruchom `python qa/office381.py`, `python qa/office38.py` i `python qa/aftermath38.py`. Przy zmianie liczby sal rozszerz zakres masek w teście. Sprawdź także ręcznie zmianę widoku w połowie rozmowy, zakup drugiego gatunku i powrót z wyprawy.

### Kiedy scena staje się czynnością w świecie gry (0.38.2)

1. **Oddziel intencję od skutku.** Wyzwanie nie przesądza o walce. Nadaj zdarzeniu nazwę odpowiadającą temu, co gracz widzi. W pojedynkach wspólną nazwę dla zegara cierpliwości i paska zdarzenia wybiera `ydClashLabel382`. Wyświetl zwycięzcę dopiero po rozstrzygnięciu.
2. **Sprawdź fizyczny zasięg.** Dialog wymaga kontaktu zgodnego z zasadami pomieszczeń. Przy podawaniu rzeczy i pomocy sprawdź też `ydReach382` oraz dostępność aktorów. Przy ciosie użyj `ydTouch382`. Rywale stoją na dwóch polach sąsiadujących bokiem. Widoczność w jednym pokoju nie wystarcza. Postać podchodzi zwykłym krokiem, z uwzględnieniem zajętych pól i zagrożeń.
3. **Przed skutkiem sprawdź ponownie stan obu stron.** Zrób to przy odpowiedzi lub przy trafieniu. Zweryfikuj, czy cel nadal potrzebuje pomocy, czy dawca ma przedmiot oraz czy nikt nie uciekł lub nie walczy z potworem. Nie naliczaj kosztu, obrażeń ani spełnionej obietnicy za samą zapowiedź. Rozlicz akcję raz, również po wczytaniu zapisu.
4. **Pokaż przyczynę i skutek.** Atakujący obraca się i wykonuje zamach, cel paruje lub reaguje na trafienie. Parowanie nie daje Esencji za ból. Świadek może pogodzić rywali. Gdy nie ma drogi, przerwij próbę i pozwól drużynie iść dalej. Przy pożegnaniu jednej osoby pomiń ogień i opis zbiorowego pogrzebu.
5. **Przetestuj przerwanie.** W `qa/duels382.py` sprawdź obie wersje językowe, podejście z dystansu, kontakt od początku, odejście podczas zamachu, zablokowaną drogę, mediację, pierwszą krew, walkę grupową, pomoc i zapis podczas ataku. W `qa/aftermath38.py` porównaj samotne pożegnanie z pogrzebem. Nie wymuszaj liczby walk na falę.

### Próby odbioru od 0.38.2 RC2

| Obszar | Co trzeba wykazać | Testy w katalogu `qa/` |
|---|---|---|
| Pierwsza krew | Zamień strony i zmień kondycję. Każda strona może wygrać. Dopiero ubytek HP po trafieniu rozstrzyga starcie. Zamknij i otwórz drogę. Ta sama uraza może wrócić bez drugiego wpisu w kronice. | `duels382.py`, `aftermath38.py` |
| Odpowiedź | Otwórz scenę, zapisz, odbierz rozmówcy przedmiot lub wyprowadź go z zasięgu. Po wznowieniu sprawdź oba plecaki, dług, więź i pamięć zakończenia. Rozdziel przekazanie butelki od wypicia mikstury. Wariant żartobliwy bez dzielenia się nie zużywa porcji. Dotyczy też powrotów ocalałych. | `replies382.py`, `hearing38.py` |
| Kolejne obietnice | Pozwól trzeciej parze podjąć własny wątek, jeśli pozwalają na to relacja, potrzeba i czas na rozmowę. Pozostaw otwartą możliwość porzucenia każdego wątku. | `replies382.py` |
| Praca i oczyszczenie | Sprawdź wykonawcę przez `ydWorker382` i cel misji przez `ydJobTarget382`. Podczas ruchu, rozbrajania, rozmowy i walki nie naliczaj postępu. Wstrzymaj postęp podczas ogłuszenia. Usuń cel tuż przed końcem. Przy oczyszczeniu użyj `ydLiftCurse382` i sprawdź możliwość wymiany przedmiotu. | `work382.py`, `world38.py`, `guild.py` |
| Kolejka dymków | Odegraj trzy kwestie w układzie A, B, A przy każdej prędkości od ×1 do ×4. Sprawdź widoczność ostatniej kwestii oraz pierwszeństwo alarmu. | `work382.py` |
| Biuro | Odtwórz widok w połowie rozmowy. Gospodarze zachowują gatunki, goście mogą się zmienić. Przy doborze sali uwzględnij charakter i pragnienie. Sprawdź pamięć po walce dowódców i przerwanym wyzwaniu, rotację wariantów, powrót z ograniczonym ruchem oraz przejście między pełną grą i demem. | `office382.py`, `office381.py`, `aftermath38.py` |
| Raport | Porównaj stan sakiewki, HUD i szczegóły przed i po rozliczeniu Combo. Sprawdź przyrost Grozy po mnożnikach i wspólne źródło śmierci na mapie i w statystykach. Obejrzyj pierwszą klatkę i przewijanie wszystkich stron w obu językach. | `ledger382.py`, `wave_summary.py`, `run_pages.py` |

### Jedno rozliczenie czynności od 0.38.2 RC3

Przed dopisaniem nowej sytuacji sprawdź, czy gracz może osiągnąć ten sam skutek w inny sposób. Prześledź zwykłą akcję, scenę dialogową i powrót do obietnicy. W każdej ścieżce sprawdź warunki na początku i tuż przed wykonaniem. Po przerwaniu może zostać wspomnienie próby. Przedmiot, pieniądze, obrażenia i postęp zlecenia muszą odpowiadać temu, co naprawdę się stało.

| Obszar | Reguła dla nowej zawartości | Próba w katalogu `qa/` |
|---|---|---|
| Atak i odporność | Przy wyborze celu sprawdź `ydAim382`, przy trafieniu sprawdź `ydHurtable382`. Dla efektu obszarowego rozróżnij wycelowanie w ukrytą jednostkę i przypadkowe trafienie. | `ai383.py` |
| Współpraca | Ratunek powinien przekazać do `freeCaged` rzeczywistego wykonawcę. Przy przekazywaniu racji użyj `ydShareSupply382`. Sprawdź odmowę, ogłuszenie i pełny plecak. | `ai383.py`, `replies382.py` |
| Wiedza postaci | Ustal źródło wiadomości, jej odbiorców i ostatnie znane miejsce. Sprawdź tę samą sytuację przy drzwiach otwartych i zamkniętych. Po przejściu celu do innego pomieszczenia jego pozycja wymaga nowej obserwacji. | `ai383.py`, `hearing38.py` |
| Budowa i odkrycia | Zapamiętaj koszt po rabacie. Przy zmianie szerokości mapy przelicz klucze pomieszczeń, pól i indeksy liniowe. Sprawdź cofnięcie. Nagrodę i oczekujący wybór zapisz razem. Wczytaj grę trzy razy przed wyborem i raz po nim. | `excavation383.py`, `world_edges38.py` |
| Karty i obrona | Porównaj zmianę widoczną w grze po fuzji, oprawieniu, odłożeniu i sprzedaży. Przychód nie może wynikać z wielokrotnej odsprzedaży tej samej oferty. Sprawdź, co dzieje się po wyłączeniu komnaty i po wznowieniu. | `cards383.py`, `guild.py` |
| Rysowanie | Nadaj obiektowi oddzielny identyfikator w kolejce rysowania. Sprawdź klatkę trafienia, oba rozwinięcia, powrót pocisku i widok dzielony. | `objects383.py`, `excavation383.py` |
| Profil i zlecenia | Dla każdej nowej danej określ właściciela, edycję i regułę resetu. Zlecenie musi pozostać wykonalne w czasie dostępnym po odświeżeniu. Sprawdź zajętą pamięć, przełączenie profilu oraz reset jednej edycji przy zachowanym zapisie drugiej. | `meta383.py`, `daily.py` |

Do prób z demem zbuduj także `demo.html`. Nowe skrypty z końcówką `383` należą do trzeciej wersji testowej 0.38.2. Testy korzystają z lokalnych danych.

## 5. Sprawdź skutki, czytelność i zapis

### Jak często gracz ma zobaczyć coś ważnego

Średnia 4 do 5 wyraźnych wydarzeń na 10 fal to punkt odniesienia do oceny prób. Licznik służy wyłącznie do pomiaru. Układ lochu i decyzje postaci mogą prowadzić do dużych odchyleń w obie strony. W krótkim runie może nie być żadnego. W długim kolejne zdarzenia mogą wynikać z decyzji gracza. Zwykła wymiana zdań, pierwszy etap historii potwora i samo wyzwanie do pojedynku nie podnoszą licznika.

1. Wskaż warunek, po którym wydarzenie rzeczywiście zaszło. Przykładami są rozstrzygnięcie starcia, zapalenie stosu, rozwinięcie wątku przy drugim spotkaniu, wykonanie rozkazu albo uruchomienie odkrycia. Sprawdź, co musi zobaczyć i usłyszeć każdy uczestnik. Nie wywołuj zdarzenia wyłącznie dlatego, że w bieżącym runie było cicho.
2. Dla każdej sytuacji opisz decyzję gracza, zmianę stanu lochu, dostępnych świadków, możliwe reakcje i koszt. Zmień jeden element obrony przy tej samej obsadzie i porównaj wynik. W `qa/hearing38.py` aktywne kolce tuż przy skłóconej parze odbierają jej bezpieczne miejsce na pojedynek. Przesunięcie ich dalej pozwala na konfrontację. Sprawdź też sytuację po wielu wydarzeniach w tej samej fali. Zachowaj czytelność trwającej sceny i krótką pauzę na przeczytanie dymku. Odstępy między luźnymi pogawędkami mieszkańców nie mogą zatrzymywać ich wątków. Nie stosuj limitów na run, przerw między runami ani premii za pustą kronikę. W pierwszej zwykłej fali działa `ydCoSocial38`. Rozszerzona taktyka i zdolności zawodów działają od drugiej fali przez `ydCoOn`.
3. Dla efektu wymagającego odpowiedzi nadaj scenie `story38` i krótki `focus38`. Wpis następuje po odpowiedzi. Jeśli skutek jest osobną akcją, wywołaj `ydHighlight38` w chwili wykonania i przekaż właściwą notatkę. Używaj jednego ID dla etapów tej samej historii w fali, np. spotkania oddziałów i wynikającej z niego walki. Osobne zdarzenia w tej samej fali muszą mieć różne ID. Użyj identyfikatora ciała przy pogrzebie lub pary uczestników i chwili powstania długu. Wpisy z poprzednich wersji mogą nie zawierać nowych pól. Do zapisu trafiają wyłącznie zwykłe dane.
4. Sprawdź czytelność podpisu i prowadnic dymków. `ydSpotlight38` powstrzymuje automatyczne przyspieszenie. Gracz nadal może przyspieszyć ręcznie. Nie zmieniaj `quietWhy`, zegara Combo ani warunków głodu w celu wydłużenia widoczności. Rozróżnij znaczenie symbolu i gest, np. przy pożegnaniu postać pochyla się nad zmarłym. Skontroluj Kronikę fali i maksymalnie pięć ostatnich wyróżnionych wpisów w szczegółach runa.
5. Przy spłacie przysługi `ydOweHelp38` zapamiętuje osobę, która faktycznie pomogła, odbiorcę, czas i zdrowie. `ydReturnHelp38` wymaga późniejszej rany z ubytkiem co najmniej 10% maksymalnych PŻ względem chwili pomocy albo nowego uszczerbku z aktywnym krwawieniem, minimum pięciu sekund od pomocy, kontaktu wzrokowego i słuchowego oraz odległości do 2,6 pola. Dopiero odpowiedź pozwala `ydSettleHelp38` przyznać opatrunek, osłonę lub skutek odmowy. Przerwij próbę po pierwszej kwestii i sprawdź, czy nie ma nagrody. Osłona udzielona w ramach spłaty nie generuje długu zwrotnego. Ponowna pomoc może utworzyć kolejny dług. Warianty w `ydThreadBook38.repay` mają układ 3 + 6. Dodatkowe warianty zwykłych przysług w `ydMorePayoffs38` mają układ 2 + 4 i muszą zachować kolejność skutków w `ydArcSettle38`.
6. Wspólny pogrzeb wymaga co najmniej dwóch świadków, którzy widzą ciało, słyszą się wzajemnie i są bezpieczni. W `ydPyre38` najpierw ustal, kto w pobliżu widzi ciało w zasięgu 3,6 pola. Dopiero potem sprawdź gotowość. Jeśli drugi świadek walczy albo panikuje, poczekaj, aż się uspokoi lub odejdzie. Przy jednym świadku sprawdź zauważenie ciała, odległość do 2,6 pola, trzy sekundy od śmierci, brak aktywnego dymku, zdrowie co najmniej 35% i strach do 65% odwagi.
   - W `ydLastChoice38` pożegnanie wymaga pokrewieństwa, długu, bliskości (sympatia od 25 i zaufanie od 15) albo otrzymanej pomocy połączonej z troską. Usposobienie samo w sobie nie wystarcza. Przy dawnym konflikcie sprawdź powód sporu i możliwość pojednania.
   - Powiąż inną reakcję z motywacją i skutkiem. Złość może doprowadzić do przysięgi i wzrostu gniewu. Strach lub rany mogą skłonić bohatera do odwrotu, jeśli w drużynie żyje jeszcze ktoś i bohater może ją opuścić. Przetestuj także obojętne minięcie ciała, dwa różne ciała i powrót do już pożegnanego. Ukończona scena zamyka sprawę tego ciała.
7. Uruchom `qa/pace38.py 30`. Osobno obejrzyj wyniki dla wszystkich runów, prób od dwóch fal i od trzech fal. Raportuj liczbę prób bez zdarzeń, z jednym lub dwoma oraz z większą liczbą, wraz z rozkładem rodzajów. Bot stosuje dwa schematy budowy. Rzadkie warunki sprawdź w dedykowanych scenariuszach. Sam licznik nie mierzy tego, czy gracz widział zdarzenie ani czy historia była ciekawa.


### Jak mierzyć powtórki

1. Licz zdarzenia i rodzaje sytuacji osobno. W `qa/pace38.py` pole `stories` zawiera identyfikatory z każdej fali. Pole `situations` łączy takie same wątki różnych par. Rozróżnia cele gildii, warunki spotkania oddziałów, historie mieszkańców, samotne pożegnanie i stos. Kolejna obsada, inna kwestia i inne zakończenie jednego motywu nie tworzą nowego rodzaju sytuacji.
2. Zagraj pięć kolejnych runów na jednym profilu. Policz, ile motywów pojawiło się pierwszy raz w każdym runie. Obejrzyj powtórki z rzędu i udział najczęstszych motywów. Porównuj taką samą liczbę fal i zapisuj liczbę wszystkich wydarzeń. Przy porównaniu wersji uruchom każdą serię na osobnym, początkowo pustym profilu. Ten sam start losowania po zmianach AI może dać inną trasę.
3. Historia mieszkańców wymaga konkretnej okazji, np. wizyty, rany, wspólnego działania lub wcześniejszej więzi. Na przykład plan wspólnej ucieczki wymaga zaufania i powodu do ucieczki. Może to być porażka na poprzedniej warcie, ucieczka w panice lub obrażenia równe co najmniej 35% maksymalnych PŻ jednego z partnerów. Zapisz, co ta para przeżyła i jaki nowy fakt pozwala wrócić do tematu. Podziękowania i nazwanie duetu wymagają działania z tym konkretnym partnerem. Przetestuj pomoc obcej osobie, pomoc rozmówcy, rozliczenie i ponowną pomoc. Prośba o zszycie rany wymaga ubytku zdrowia i co najmniej 15% maksymalnych PŻ w nowych obrażeniach. W `ydGrievance38` liczą się przyczyna urazy, sympatia, zaufanie, temperament, gniew, strach i napięcie grupy. Po starciu ponownie sprawdź tę samą parę bez zmiany warunków, po pogorszeniu relacji i po wspólnie poznanej stracie. Sama liczba zakończonych konfliktów nigdy nie rozstrzyga o kolejnym. Rozróżnij spontaniczny spór, bezpośrednie wyzwanie i decyzję dwóch oddziałów.
4. Próba wydłużona daje dodatkowe zasoby i zapas serc. Oceniaj w niej zasięg katalogu w dalszych falach. Zwykła próba pokazuje też krótkie porażki gracza. Sprawdź liczbę fal w logu przed podaniem wyniku. Nie wyciągaj wniosków o trudności gry z próby wydłużonej.

**Reżyser i czas.** Nową zwykłą scenę zgłaszaj przez `ydScene38`. Zachowaj stały klucz, uczestników, rodzaj, tytuł, kwestie, ikonę i indeks zakończenia. `ydEnding38` może zwrócić −1, gdy brak dostępnego zakończenia. Nie zamieniaj go na wariant zerowy. Przy zwykłych pogawędkach działa pamięć wariantów z 10 fal. W rozstrzygnięciach wątków, przysług, historii potworów i decyzji zawodów wagi wynikają ze stanu gry. Wyczerpanie tekstów nie blokuje tych zdarzeń. W pożegnaniu i rozmowach o ustalonych warunkach układu można ponownie wykorzystać słowa po wyczerpaniu dostępnych wariantów. `ydFresh38` korzysta z pamięci do 640 ostatnich kwestii. Powroty mogą wygasnąć. Sceny spokojne wymagają `ydSafe38`. Oddziel czas symulacji od cierpliwości wyprawy. Obecne ograniczenia w `ydPatience38` wynoszą 26 s na ciągłą przerwę i domyślnie 45 s na falę, gdy kwalifikuje się co najmniej połowa grupy. Walka słowna z potworem nie zatrzymuje zegara.

**Dymki.** Nie twórz drugiego renderera dla nowego rodzaju wypowiedzi. `ydSpeak38`, `ydDenLine` i `say` przekazują tekst do wspólnego układu. Treść używa pogrubionej Alegreya Sans 14 px i koloru `#f2e9d8`. Imię i linia do głowy wskazują mówiącego. Alarm może wyróżniać obramowanie. Sprawdź pięć postaci w jednym miejscu, identyczną wypowiedź dwóch osób, ruch w przeciwne strony, pauzę, obrót ekranu i zmianę kamery. Gdy nie ma miejsca, czas czytania kolejnej kwestii czeka na zwolnienie miejsca. Nie zmniejszaj fontu.

**Karty i ekonomia.** W `cards_story.js` podaj `ydStoryCard38` identyfikator bez prefiksu `story`, rzadkość, fuzję, grafikę, temat, oba zestawy nazwy, etykiety i opisu oraz warunek dostępności. Sprawdź etap 3, falę od 2 i wymaganą mechanikę. W `story_effects.js` albo u odbiorcy efektu zaimplementuj konkretny skutek na właściwym zdarzeniu. Testuj poziomy, składanie, utratę celu, brak warunku i ponowne wczytanie. Dla zlecenia sprawdź wykonalność na aktualnym poziomie, licznik, odbiór i blokadę drugiej wypłaty w `career.js` oraz odpowiednim katalogu nagród.

Po zmianie Grozy oblicz pełne Combo przez `chainValue`. `heartLive` zasila głód na bieżąco. `ydCreditChain38` odejmuje już zjedzoną część, brakujące pożywienie i już rozliczoną kwotę brutto. `essIn` uwzględnia próg nadwyżki, Obżarstwo i Daninę. Tylko przyrost netto trafia do `fl.essence`. Nie dodawaj ponownie liczby z Combo w sklepie. `payChain` domyka wynik i efekty końca serii. Porównaj saldo z jednorazowym rozliczeniem poniżej i powyżej progu, po wzroście mnożnika, zakupie, cofnięciu, wznowieniu i zakończeniu fali.

**Gesty i raport.** W `gestures.js` sprawdź `ydSceneSigns38`, animację i konflikt z ciosem. W `ydDossier38` pokazuj stan postaci. `ydNote38` zapisuje fakt, a `ydMoments38` wybiera do pięciu różnych wpisów. Kolejne otwarcie Kroniki nie powinno zmieniać treści. Po fali sprawdź szczegóły, wykres i mapę. Po całej rozgrywce sprawdź przewijanie `.rf-summary`, niezależne wysokości nagród i statystyk, komplet trzech obrońców oraz dostęp do przycisków bez przewijania stopki.

### Karta postaci, mapa i nowe łupy

**Karta postaci.** W `hero_sheet.js` pokaż najpierw to, co wpływa na decyzję w trakcie fali. Zasoby i stan postaci muszą zgadzać się z symulacją. Zwiad może pokazać tylko odkryte słabości. Umiejętności, relacje oraz przebieg fali mają osobne sekcje. Zweryfikuj opis i ikonę w obu językach.

**Ekwipunek.** Nowy typ dodaj do `HITEMS`, uwzględnij masę, użycie, działanie w AI i źródło pozyskania. Przygotuj ikonę `ydSolidPic` oraz opis działania w `ydSheetGear38`. Umieść przedmiot przy sylwetce, jeżeli jest wyposażeniem trwałym. Przedmioty jednorazowe i nadmiarowe sztuki trafiają do plecaka. Nie zmieniaj kolejności oryginalnego `h.inv` podczas wyświetlania. Każda sztuka ma być widoczna raz, także przy przekroczeniu pojemności. Sprawdź klątwę, brak użyć, czas odnowienia, pochodzenie oraz pusty ekwipunek.

**Mapa najazdu.** Zapisuj rzeczywisty wynik po redukcjach, z identyfikatorem bohatera i położeniem. W `raid_map.js` trafienie zapisuje się raz. Pierwsza litera określa typ, druga źródło. Przykładowo `pM` to obrażenia kłute od potwora. Aktywna umiejętność potwora również należy do potworów. Krwawienie i podpalenie mają osobne źródła. Nie dodawaj sumy z grupy typów do sumy ze źródeł. Starszy zapis z pojedynczą literą określa tylko typ. Nowa warstwa wymaga definicji w `YD_RAID_LAYERS`, grupy w `ydRaidGroups38`, koloru, jednostki i tłumaczenia. Sprawdź wynik po wyłączeniu jednego bohatera, po zmianie fali i po wczytaniu starego zapisu.

Czas w sali to suma sekund widocznych bohaterów, zgodna z legendą. Trzech obecnych przez 10 s daje 30 s, po wyłączeniu jednego 20 s. Sprawdź również ułamkowe trafienia, korytarze i stare rekordy bez przypisania do osoby. Nie odejmuj zaokrąglonych źródeł od sumy. W podsumowaniu runa włącz minimum trzy porady z akcją „Na mapie”. Przy 320 px każda etykieta powinna zajmować jedną linię, a środek kolumny Korony wypadać w środku wiersza.

**Łupy.** W `p3_flow.js` naliczaj czas przez `ydLootStay38` po udanym zabraniu skarbu. Premia wynosi 2 s wspólnej cierpliwości za sztukę, najwyżej 10 s na falę. Nie naliczaj jej za widok skarbu, próbę podniesienia, odzyskany sprzęt, przynętę, ciało ani podczas odwrotu lub po rozpoczęciu narady. Przy średnim zdrowiu drużyny co najmniej 50% każda sekunda premii podnosi docelowy udział zbadanych sal o 0,8 punktu procentowego. Łącznie najwyżej o 8 punktów i do 85% sal. Bohaterowie mogą skończyć wcześniej, jeśli brak celów. Premia nie odwołuje paniki ani decyzji o wyjściu. Przy zmianie balansu sprawdź też opis łupu, licznik, statystyki fali i notatki wydania.

**Zapis.** Rozdziel stan zdarzenia w `fl`, stan rozgrywki w `run` i lokalną pamięć repertuaru. W trwającej scenie nie przechowuj funkcji, elementów DOM ani kontekstu płótna. Sprawdź graf zapisu w `p9_suspend.js`, brak nowych pól w starej wersji, wznowienie między dwiema kwestiami, synchronizację w środowisku testowym oraz reset profilu. Przy nowym module sprawdź kolejność plików w `build.py`. Edytuj źródła, następnie zbuduj HTML.

## 6. Kontrola przed połączeniem zmiany

Uruchom w czystej kopii z Pythonem, Node.js, Playwright i Chromium. Jeśli Chromium jest poza instalacją Playwright, ustaw zmienną `CHROMIUM` na jego plik wykonywalny. Testy korzystają z profili syntetycznych.

```sh
python build.py --no-archive
node --check dist/check.js
python qa/check_lines38.py --json dialogi.json --pairs pary.tsv
python qa/stories38.py probka
python qa/variety38.py
python qa/rc38.py
python qa/preflight38.py
python qa/hearing38.py
python qa/aftermath38.py
python qa/pace38.py 30 > wydarzenia.jsonl
python qa/pace38.py 30 --seed 7310 > druga-proba.jsonl
python qa/pace38.py 10 --endurance > dlugie.jsonl
python qa/pace38.py 10 --seed 7210 --endurance > kontrola.jsonl
python qa/hero_sheet38.py
python qa/loot_search38.py > lupy.jsonl
python qa/gear.py
python qa/hero_levels.py
python qa/raid_map.py
python qa/wave_summary.py
python qa/replay38.py
python qa/flow38.py index.html 100 > najazdy.json
python qa/campaign38.py 20 > kampanie.jsonl
```

| Obszar | Dodatkowe testy w katalogu qa |
|---|---|
| Relacje, potwory, zdarzenia, śmierć i odkrycia | `company38.py`, `den38.py`, `world38.py`, `world_edges38.py`, `sites38.py` |
| Biuro, Zwiad, nagrody i raporty | `office38.py`, `guild.py`, `omens.py`, `quests.py`, `wave_summary.py` |
| Stabilność i zapis | `raid_invariants.py`, `legacy38.py ścieżka-do-0373.html ścieżka-do-036.html` |
| Budowa podczas najazdu i synchronizacja | Zbuduj po kolei warianty `--web`, `--desktop`, `--android`, `--demo` z opcją `--no-archive`. Uruchom `raid_digging.py` i `auto_cloud.py` |

### Kryteria odbioru

- [ ] Nowy wpis jest osiągalny w symulacji. W próbie bez bodźca i z nieprawidłowym rozmówcą nie pada.
- [ ] Sprawdzone zostały obie wersje językowe, wszystkie rozgałęzienia, odmowa, brak odpowiedzi i przerwanie sceny. Ostrzeżenia długości i rodzaju mają ocenę redakcyjną. Zmiana liczby elementów w teście wynika z konkretnego nowego wpisu.
- [ ] W próbce z gry można wskazać rozmówców i powód wypowiedzi. Sprawdzono okno 320 × 568, telefon pionowo i poziomo, duży ekran i szybki ruch kamery.
- [ ] Po pięciu grach na tym samym profilu podano liczbę otwarć, odpowiedzi, unikalnych par i powtórek na grę. Sprawdzono także częstotliwość rozmów. Zmniejszanie jej do zera nie jest poprawą różnorodności.
- [ ] Ten sam scenariusz działa po zapisie, wznowieniu, cofnięciu i bez nowego pola w starym zapisie. Brak podwójnego skutku, ujemnej sakiewki, blokady ruchu i niekończącej się fali.
- [ ] Raport oddziela teksty katalogowe od odegranych scen, próbę wydłużoną od normalnego balansu oraz test emulowany od próby na urządzeniu. Ostatnie słowo w ocenie humoru ma człowiek po kilku falach gry.
