# Gloomheart Dungeon Roguelike 0.39.9 RC9

Kandydat do testów według V8 i planera z 30.12.2026. Gałąź `gloomheart-0.39.9` bazuje na wydaniu 0.39.8 z commitu `5ffeac98b7f22b812b4313922b4f05450bed073f`. Nie zmienia publikowanego wydania. Żadna z poniższych komend nie wysyła wersji do graczy.

## Co zmienia RC9

Na falach 1–6 pierwsza rodzina, która zdobywa Grozę za bezpośrednią ranę lub strach bohatera, otwiera 15-sekundowe okno dla tego celu. W tym czasie tylko ta rodzina otrzymuje od tego bohatera Grozę za rany i strach. Każdy bohater ma własny zegar. Następne trafienia nie wydłużają okna. Kolce i Strzały są rozliczane oddzielnie. Pozostają pełne obrażenia, efekty, strach i możliwość ucieczki. Łup, mnożniki chciwości, combo i zgromadzone nagrody zachowują własne reguły. Obowiązujące wcześniej od 6. fali wspólne rozliczenie kolejnych premii reakcji rodzin działa teraz także przy pierwszych wypłatach na falach 4 i 5.

Przykład z gry. Kusicielka i Chochlik mogą zarabiać na tym samym bohaterze, bo należą do Demonów. Duch z innej rodziny nadal podniesie jego strach. Jeśli zrobi to przed końcem 15 sekund, nie otrzyma dodatkowej Grozy za ten efekt. Na innym bohaterze Duch może od razu zarabiać. Po 15 sekundach nową serię może zacząć dowolna rodzina. Od fali 7 wracają zasady RC8 z oknem 30 sekund tylko dla strachu. Sama obecność kilku rodzin w lochu nie wpływa na dochód.

Względem RC8 nie zmieniono cen, globalnego głodu, startowej esencji, kart, obrażeń ani zasad rozgrywek w trybie zgodności z 0.39.8. Gra nadal używa tego samego renderera co RC8. Zasady są opisane po polsku i angielsku w grze.

### Wynik końcowy

Po dwóch rundach kończymy strojenie miksów. Ich przewaga na falach 1–6 zmalała z 261 do 76 obron, o 71%. Szerokie strategie mieszane nadal mają przewagę w części układów. Duety odczuwają już wyraźny koszt. Dalsze jednakowe ograniczanie miksów nie jest uzasadnione. Trudność całej gry wymaga odrębnej decyzji, jeśli celem pozostaje powrót do wyników 0.39.8.

#### Końcowy plik na 64 mapach

Pierwsza liczba dotyczy jednej rodziny, druga miksów. Każda strona miała po 576 startów na wersję. W każdym zestawieniu liczba obron oznacza sumę przetrwanych fal.

| Wersja | Obrony fal 1–6 | Wejścia do 7. | Wszystkie obrony | Wejścia do 10. | Wygrane | E za 1 E wydane na falach 1–6 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 0.39.8 | 1142 / 1294 | 37 / 48 | 1173 / 1352 | 6 / 11 | 3 / 1 | 1,073 / 1,107 |
| RC8 | 1259 / 1520 | 74 / 93 | 1335 / 1694 | 11 / 40 | 4 / 18 | 1,117 / 1,183 |
| RC9 | 1259 / 1335 | 74 / 64 | 1335 / 1429 | 11 / 19 | 4 / 9 | 1,117 / 1,115 |

| Obrony w RC9 | Fala 1 | Fala 2 | Fala 3 | Fala 4 | Fala 5 | Fala 6 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Jedna rodzina | 416 | 321 | 201 | 141 | 106 | 74 |
| Miksy | 464 | 344 | 215 | 154 | 94 | 64 |

W 189 parach dalej zaszła jedna rodzina, w 226 miks, w 161 wynik był identyczny. Utrzymały się wszystkie 576 historii jednej rodziny, 72 historie z testu wspólnego katalogu i 90 fal z dziewięciu celowo wybranych zwycięskich planów. Te plany potwierdzają możliwość wygrania każdą rodziną przy ścisłym doborze kart i run. Nie służą do szacowania częstości wygranych.

| Grupa | Pary na wersję | Obrony 1–6 RC8 | Obrony 1–6 RC9 | Wszystkie obrony RC9 | Wygrane RC9 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Szerokie miksy | 216 | 492 / 613 | 492 / 546 | 528 / 599 | 2 / 5 |
| Rotacja duetów | 144 | 365 / 405 | 365 / 336 | 387 / 349 | 1 / 1 |
| Większy priorytet kart | 216 | 402 / 502 | 402 / 453 | 420 / 481 | 1 / 3 |

Zysk na jednostkę wydatku zbliżył się, ale ten sam średni zwrot nie oznacza takiego samego wyniku. Na fali 1 nie ma głodu i pozostaje przewaga miksów w obronie Serca. Na falach 5 i 6 w RC9 do następnej fali przechodzi więcej specjalizacji. Wobec 0.39.8 w całym zestawie spadła liczba porażek przez głód na falach 1–6, z 287 do 214. Aż 54 z tych 73 unikniętych przegranych przypadają na niezmienione względem RC8 specjalizacje.

W całym runie średnia liczba obron na start wyniosła 2,19 w 0.39.8, 2,63 w RC8 i 2,40 w RC9. Wzrost względem 0.39.8 o 0,207 fali ma opisowy przedział 95% od 0,052 do 0,363. Na tych mapach zachowanie 1335 obron specjalizacji i wyrównanie miksów do 1335 dałoby 2670 obron wobec 2525 w 0.39.8. Przy tej samej proporcji startów osiągnięcie 2525 wymagałoby spadku miksów do 1190 obron. Nie wybrano takiego osłabienia. W pierwszej szóstce analogicznie 1259 obron każdej strony dałoby 2518 wobec 2436 w 0.39.8. To rachunek dla tego testu, nie uniwersalne prawo dotyczące ludzi.

#### Niezależna druga próba

Do zestawienia 64 map wchodzi ponowny przebieg na pierwszych 32 mapach, których wyniki wpłynęły na decyzję o kontynuacji. Wyłącznie kolejne 32 mapy były całkiem nowe podczas końcowej oceny. Na nich jedna rodzina zaszła dalej w 103 parach, miks w 102, pozostałe 83 były remisowe.

| Wersja | Obrony fal 1–6 | Wejścia do 7. | Wszystkie obrony | Wejścia do 10. | Wygrane |
| --- | ---: | ---: | ---: | ---: | ---: |
| 0.39.8 | 605 / 675 | 22 / 28 | 624 / 703 | 4 / 5 | 2 / 0 |
| RC8 | 661 / 734 | 44 / 46 | 701 / 822 | 5 / 20 | 1 / 11 |
| RC9 | 661 / 646 | 44 / 28 | 701 / 693 | 5 / 10 | 1 / 4 |

Na niezależnych mapach różnica miks minus jedna rodzina wynosi średnio −0,052 obrony na starcie w pierwszej szóstce, przy przedziale 95% od −0,292 do 0,194. Dla całego runu jest to −0,028, od −0,288 do 0,240. Różnica RC9 wobec 0.39.8 wynosi +0,116 obrony na run, od −0,151 do 0,398. Same nowe mapy nie rozstrzygają, czy gra stała się łatwiejsza. Nie potwierdzają równości szans na zwycięstwo. Wszystkie cztery wygrane miksów w tym zestawie należą do szerokich kombinacji z podstawową polityką zakupów.

Pierwsze 32 mapy po ponownym rozliczeniu końcowym plikiem dały 598 / 689 obron w pierwszej szóstce, 634 / 736 w całej grze i 3 / 5 zwycięstw. Do zestawienia 64 map nie wliczono wyników pierwszego kandydata.

### Jak wybrano zasady

Wszystkie eksperymenty wykonano na tych samych 288 planach mieszanych z poprzednich 32 map RC8. Dla każdej wersji zaczynano grę od początku. Wszystkie podane liczby odnoszą się do symulacji automatycznych. W kolumnie obron liczymy każdą ukończoną falę. Zysk oznacza sumę E zarobionych w falach 1–6 podzieloną przez sumę kosztów przygotowania tych fal. Uwzględniamy ostatnią nieudaną falę. Miernik zależy też od tego, które plany przetrwały do późniejszych fal.

| Reguła dla miksów | Obrony fal 1–6 | Wejścia do 7. | Wszystkie obrony | Wygrane | Zysk |
| --- | ---: | ---: | ---: | ---: | ---: |
| RC8 bez zmian | 760 | 54 | 843 | 5 | 1,188 |
| Najwyższy strach w ciągu 5 s i wspólne premie reakcji | 728 | 47 | 802 | 4 | 1,164 |
| Połowa nakładającego się strachu przez 5 s | 792 | 47 | 856 | 6 | 1,188 |
| Pominięcie nakładającego się strachu przez 15 s | 734 | 44 | 805 | 5 | 1,207 |
| Przerwanie Zewu | 738 | 46 | 788 | 2 | 1,178 |
| Przerwanie Zewu i najwyższy strach przez 5 s | 714 | 40 | 767 | 3 | 1,153 |
| Najwyższy strach przez 15 s, pierwszy kandydat | 695 | 33 | 750 | 3 | 1,167 |
| Najwyższa łączna Groza z ran i strachu przez 3 s | 724 | 43 | 790 | 4 | 1,178 |
| Najwyższa łączna Groza przez 8 s | 718 | 40 | 767 | 1 | 1,160 |
| Najwyższa łączna Groza przez 15 s | 721 | 41 | 776 | 1 | 1,144 |
| Przerwanie aktywnego Zewu i najwyższy strach przez 15 s | 709 | 40 | 763 | 3 | 1,156 |
| Przerwanie aktywnego Zewu i najwyższa łączna Groza przez 8 s | 704 | 39 | 755 | 3 | 1,154 |
| Brak premii za widok zguby przy strachu od innej rodziny | 699 | 37 | 763 | 7 | 1,160 |
| Pierwsza rodzina przez 5 s | 696 | 34 | 746 | 3 | 1,112 |
| **Pierwsza rodzina przez 15 s, RC9** | **660** | **28** | **691** | **2** | **1,101** |
| Specjalizacje z RC8 dla porównania | 640 | 32 | 678 | 2 | 1,097 |

W pierwszej rundzie najmniejszą różnicę w liczbie obron na falach 1–6 wśród 11 wariantów dała wycena samego strachu w stałym oknie 15 s. Liczyła się najwyższa suma jednej rodziny. Ta reguła dawała także najbliższy specjalizacjom wynik na wejściu do 7. fali. Na pierwszych 32 nowych mapach liczby wygranych były równe, ale różnica obron na początku nadal wynosiła 156. Dlatego porównano jeszcze trzy warianty na mapach treningowych. Zasady pozostawały zamrożone do końca każdej próby.

Wariant końcowy wybrano ze względu na zgodność liczby obron, zwycięstw i zwrotu z wydatków na mapach treningowych. Ważny koszt tej decyzji widać w rotacji duetów. Na tych samych 72 planach dwie rodziny obroniły 162 fale w pierwszej szóstce wobec 172 w RC8 i 176 w specjalizacjach. Zmiana dotyczy głównie szerokich mieszanek, lecz ma znaczenie także dla duetów. Odrzucono zmniejszanie faktycznego strachu, zrywanie Zewu po ciosie innej rodziny i ukrywanie zguby Chochlika przed naliczeniem Chciwości.

### Pierwsza próba na 32 nowych mapach

Pierwsza liczba dotyczy jednej rodziny, druga miksów. Każda strona miała 288 prób w każdej wersji. Ta tabela dotyczy pierwszego kandydata z rozliczaniem tylko strachu.

| Wersja | Obrony fal 1–6 | Wejścia do 7. | Wszystkie obrony | Wejścia do 10. | Wygrane |
| --- | ---: | ---: | ---: | ---: | ---: |
| 0.39.8 | 537 / 619 | 15 / 20 | 549 / 649 | 2 / 6 | 1 / 1 |
| RC8 | 598 / 786 | 30 / 47 | 634 / 872 | 6 / 20 | 3 / 7 |
| Pierwszy kandydat | 598 / 754 | 30 / 45 | 634 / 813 | 6 / 9 | 3 / 3 |

Zachowanie takiej samej średniej liczby obron co w 0.39.8 i jednoczesne idealne zrównanie obu stylów jest niemożliwe na tym zestawie przy zamrożonym wyniku specjalizacji. Równość oznaczałaby 634 + 634 = 1268 obron, a 0.39.8 miało ich 1198. Żeby zejść do 1198, miksy musiałyby obronić 564 fale, o 70 mniej od specjalizacji. To ograniczenie dotyczy badanego zestawu i tej miary trudności.

### Porównywalność prób

Przy każdym sprawdzianie wydzielono 12 plansz dla szerokich miksów, 8 dla rotacji 72 uporządkowanych par rodzin i 12 dla osobnej polityki zakupów z wyższym priorytetem kart oraz ulepszeń. Na planszy testowano po dziewięć par. W pierwszej próbie wykluczono 72 wcześniejsze układy, w kolejnej 104. Weryfikacja obejmuje pełną geometrię, wyposażenie początkowe, 22 E, skład pierwszej drużyny i próg głodu na starcie. Zestawy zawierają po 1728 przebiegów, z własnymi zakupami oraz natywnymi funkcjami walki, kart, komnat, klimatów i ekonomii. Próby na tej samej planszy są zależne. Przedziały 95% policzono przez 20 000 losowań całych map z powtórzeniami w obrębie grup, parując wersje i style. Niewielka liczba zwycięstw ogranicza wnioski. Przedziały są opisowe.

Bot szerokich miksów na zmianę wybiera obrońców wybranej rodziny i obrońców z ustalonej listy zaczynającej się od Kusicielki i Chochlika. Nie reprezentuje wszystkich pomysłów graczy. W 0.39.8 pomija niedostępne nowe jednostki. Porównanie całych wersji obejmuje także różnice katalogów i losowości walk. Przyczynę skutków samej poprawki oceniamy na tle RC8.

### Kontrola kosztów i wspólnego katalogu

W osobnej próbie na ośmiu dawnych planszach użyto 60 wspólnych jednostek oraz innych kolejności zakupów. W każdej wersji rozegrano 72 plany jednej rodziny oraz 72 duety. Grupy ustalono według klasyfikacji 0.39.9. Jedenaście planów jednej rodziny używało w 0.39.8 jednostek z różnych ówczesnych rodzin. Test kontroluje dostępność projektów, zachowuje faktyczne ceny oraz losowanie walki danej wersji.

| Wersja | Obrony jednej rodziny | Obrony duetów | Razem | Przejścia 7. fali | Wygrane |
| --- | ---: | ---: | ---: | ---: | ---: |
| 0.39.8 | 171 | 118 | 289 | 1 z 6 | 0 |
| RC8 | 185 | 193 | 378 | 17 z 26 | 0 |
| Pierwszy kandydat | 185 | 181 | 366 | 14 z 24 | 0 |
| RC9 | 185 | 174 | 359 | 11 z 19 | 0 |

Różnica RC9 względem RC8 w duetach to 19 mniej obron, w tym 16 na jednej mapie. Wszystkie 72 historie specjalizacji pozostały identyczne. W 92 parach z takim samym otwarciem, łącznie z cenami, zarobek na pierwszej fali wynosił średnio 40,91 E w 0.39.8, 44,17 w RC8 i 42,92 w RC9. Nie izoluje to przyczyny wzrostu przychodów, ponieważ od 0.39.9 symulacja ma własny generator liczb losowych.

Obowiązujące już w RC8 ceny sześciu starszych jednostek przy zakupie i 61 starszych obrońców przy rozwoju różnią się od cen 0.39.8. Te same 448 ulepszeń kupionych przez bota w 0.39.8 kosztowałyby przy stawkach RC8 i RC9 3103 E wobec 4024 E, czyli o 22,9% mniej. To przeliczenie kosztu stałego zestawu. Żaden test nie wymuszał wykonania tych samych zakupów po zmianie dostępnej esencji.

### Odtwarzanie wyników

Zawartość archiwum obejmuje dwie osobne próby po 32 nowe mapy, kontrolę wspólnego katalogu, warianty treningowe, kontrole regresji, sumy SHA-256 oraz wersje internetową i demonstracyjną. Raporty z surowych danych można odtworzyć samym Node.js. Każde poniższe polecenie uruchamia się z głównego katalogu wypakowanego archiwum.

```powershell
node strojenie/development9.cjs strojenie strojenie/check.json
node pierwsza/report9.cjs pierwsza pierwsza/check.json
node pierwsza/wave9.cjs pierwsza pierwsza/pairs-check.json
node druga/report9.cjs druga druga/check.json
node druga/wave9.cjs druga druga/pairs-check.json
node powtorka/report9.cjs powtorka powtorka/check.json
node powtorka/wave9.cjs powtorka powtorka/pairs-check.json
node combined9.cjs powtorka druga check.json
node wspolne/common9.cjs report RC8 wspolne
node wspolne/common9.cjs report RC9 wspolne
```

Pełna symulacja w repozytorium wymaga poprzedniej wersji gry jako `v399/out/rc9/RC8.html`, wyników poprzedniej próby z RC8 w `v399/out/rc8/validation`, zestawu `proof8.json` w `v399/out/rc8` oraz środowiska opisanego niżej. Porównanie pierwszego kandydata z katalogiem wspólnym można odtworzyć oddzielnie przez podanie ścieżki do `first9.html` zamiast `game.html`. Pliki `first9.json` i `first9-report.json` we wspólnym katalogu zawierają archiwalny wynik tego kroku.

```powershell
node v399/build.cjs --all
node v399/verify.cjs
node v399/checks/first9.cjs
node v399/checks/variants9.cjs first pay,half,wake,wakepay,paylong,fulllong
node v399/checks/variants9.cjs joint joint3,joint8,joint15
node v399/checks/variants9.cjs blend wakevalidpaylong,wakevalidjoint8
node v399/checks/variants9.cjs follow front5pay,front15pay,warnpaylong
$env:REPLAY='v399/core/solo-plans.json'
node v399/core/solo-rc.cjs v399/out/rc9/first9.html v399/out/rc9/proof9.json
node v399/core/solo-rc.cjs v399/out/game.html v399/out/rc9/strict.json
Remove-Item Env:REPLAY
node v399/checks/development9.cjs
node v399/checks/common9.cjs baseline
node v399/checks/common9.cjs RC9 v399/out/game.html
node v399/checks/fresh9.cjs baseline
node v399/checks/fresh9.cjs baseline --shop
node v399/checks/fresh9.cjs RC9 v399/out/rc9/first9.html
node v399/checks/fresh9.cjs RC9 v399/out/rc9/first9.html --shop
node v399/checks/report9.cjs
node v399/checks/wave9.cjs
node v399/checks/fresh9.cjs baseline --second
node v399/checks/fresh9.cjs baseline --second --shop
node v399/checks/fresh9.cjs RC9 v399/out/game.html --second
node v399/checks/fresh9.cjs RC9 v399/out/game.html --second --shop
node v399/checks/report9.cjs v399/out/rc9/second
node v399/checks/wave9.cjs v399/out/rc9/second
$dst='v399/out/rc9/recheck'
New-Item -ItemType Directory -Force -Path $dst
foreach($version in '398','RC8'){
    foreach($series in 'fresh','shop'){
        Copy-Item -LiteralPath "v399/out/rc9/validation/$series-$version.json" -Destination $dst
    }
}
node v399/checks/fresh9.cjs RC9 v399/out/game.html --recheck
node v399/checks/fresh9.cjs RC9 v399/out/game.html --recheck --shop
node v399/checks/report9.cjs $dst
node v399/checks/wave9.cjs $dst
node v399/checks/combined9.cjs
```

## Historia zmian RC8

### Fala 7 i końcówka

Na nowych mapach zmniejszyła się przewaga miksów w liczbie zwycięstw nad specjalizacjami. Różnica spadła z sześciu do trzech wygranych. Samą siódmą falę w obu wersjach 0.39.9 przetrwało 19 specjalizacji i 35 miksów. Rozkład wyników zależy od wcześniejszych zakupów, dobranych rodzin i mapy. Równe szanse w całym runie pozostają niepotwierdzone.

Od fali 7 przy reakcjach wymagających dwóch typów obrońców liczy się kolejność. Gdy na przykład Chochlik, Duch i Oczy kolejno trafią tego samego bohatera, Duch może przerwać przygotowanie reakcji Demonów. Chochlik i Oczy trafiające tego bohatera po sobie mogą ją ukończyć. Warto ustawiać krótkie sekwencje i rozdzielać cele.

- Każdy bohater ma osobną sekwencję. Przerwanie usuwa tylko niedokończone przygotowanie. Pozostają trafienia, czasy oczekiwania, przygotowane pościgi, a także kontakty przed kradzieżą Serca. Kolce i Strzały nie przerywają serii. Do przerwania potrzeba źródła wystawionego w lochu. Kontra Zielonoskórych zachowuje własny warunek.
- Przy wypłacie sprawdzamy, która rodzina do tej chwili wzbudziła u tego bohatera najwięcej strachu w bieżącym oknie 30 sekund. Jeżeli inna rodzina prowadzi, reakcja działa bez dodatkowej premii do Grozy. Niewypłacona premia pozostaje dostępna. Remis pozwala na jej wypłatę. Wspólna para Kolce i Strzały zachowuje oddzielne rozliczenie.
- Wybór kilku rodzin sam w sobie nic nie kosztuje. Nie dodano progu specjalizacji, startu rodzinnego, nowych cen ani zmian globalnego głodu. Reguły nie działają w rozgrywkach kontynuowanych ze starej wersji.

### Końcowa próba na nowych mapach

Na każdej z 32 map rozegrano 9 par w każdym z trzech buildów, łącznie 1728 przebiegów od początku. Wszystkie układy są różne od poprzednich 40. Porównano geometrię, wyposażenie początkowe, drużynę, głód i startowe 22 E. Test używa pełnego profilu badawczego bez premii kolekcji. Zakupy, ruch, walka, komnaty, klimaty, runy, karty i rozliczenia przechodzą przez funkcje gry. Wyniki opisują decyzje bota. Dziewięć planów na tej samej mapie nie stanowi dziewięciu niezależnych map.

Zasady RC8 zostały zamrożone przed odczytem wyników. Główna seria objęła 20 map, w tym 12 z szerokimi miksami i 8 z rotacją wszystkich 72 uporządkowanych par rodzin. Na osobnych 12 mapach bot częściej kupował karty, zostawiał mniejszą kwotę na budowę i wyżej cenił ulepszenia. Ta próba sprawdza odporność na zmianę sposobu gry. Ponieważ zmienia też mapy, nie pozwala wyznaczyć samego wpływu priorytetu kart.

W każdej kolumnie pierwsza liczba dotyczy jednej rodziny, druga miksów. Obrony to suma przetrwanych fal, finały oznaczają dotarcie do fali 10, a zwrot to suma zarobionej esencji podzielona przez sumę wydatków na faktycznie rozegranych falach 6 do 10.

| Wersja | Obrony | Start fali 7 | Obrona fali 7 | Finały | Wygrane na 288 | Zwrot |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 0.39.8 | 591 / 718 | 15 / 27 | 7 / 16 | 4 / 5 | 1 / 2 | 0,483 / 0,662 |
| RC7 | 678 / 850 | 32 / 54 | 19 / 35 | 6 / 20 | 2 / 8 | 0,671 / 0,839 |
| RC8 | 678 / 843 | 32 / 54 | 19 / 35 | 6 / 18 | 2 / 5 | 0,671 / 0,813 |

| Grupa | Pary na wersję | Wygrane 0.39.8 | Wygrane RC7 | Wygrane RC8 | Obrona fali 7 w RC7 | Obrona fali 7 w RC8 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Szerokie miksy | 108 | 0 / 1 | 1 / 5 | 1 / 4 | 11 / 20 | 11 / 22 |
| Rotacja duetów | 72 | 1 / 1 | 0 / 2 | 0 / 1 | 5 / 9 | 5 / 9 |
| Większy priorytet kart | 108 | 0 / 0 | 1 / 1 | 1 / 0 | 3 / 6 | 3 / 4 |

W RC8 jedna rodzina obroniła więcej fal w 93 parach, miks w 123, a 72 wyniki były równe. Pod względem liczby zwycięstw na mapie były 4 przewagi miksów, 1 przewaga specjalizacji i 27 remisów. Po usunięciu dowolnej jednej mapy różnica wynosi od 2 do 4 wygranych na korzyść miksów. Zwycięstw jest niewiele. Nie potwierdzamy identycznych szans ani zachowania poprzedniej trudności względem 0.39.8.

W RC7 i RC8 po dwóch falach pozostaje 161 specjalizacji i 182 miksy. Przed siódmą falą jest to 32 i 54. Na fali 7 specjalizacje przegrały 8 razy przez głód i 5 przez kradzież, miksy odpowiednio 5 i 14 razy. Łączna liczba obron się nie zmieniła, ponieważ wyniki dwóch serii przesunęły się w przeciwnych kierunkach. Z 13 par, w których obie strony doszły do siódmej fali, w RC7 obroniło ją 9 i 10, w RC8 po 9. W siedmiu parach przeszły obie strony, w dwóch żadna, a w czterech wygrała tylko jedna ze stron, po dwa razy każda. To mała próba. Z porównania wynika, że zmiana wyłącznie końcówki nie usunie całej przewagi. Nie dostrajano ponownie parametrów na tych mapach.

### Wybór wariantu przed próbą końcową

Na poprzednich mapach do fali 7 dotarło 86 miksów, w tym 70 szerokich i 16 duetów. W każdym eksperymencie wrócono do początku tych samych runów. Wyniki dotyczą oddzielnej próby do wyboru mechaniki.

| Wariant | Obrona fali 7 | Finały | Wygrane |
| --- | ---: | ---: | ---: |
| RC7 | 71 | 28 | 8 |
| Przerwa 5 s między reakcjami różnych rodzin | 72 | 32 | 12 |
| Redukcja pokrywającego się strachu o połowę przez 5 s | 69 | 24 | 7 |
| Dalsza Groza tylko dla rodziny wywołującej ucieczkę | 71 | 29 | 8 |
| Przerwanie serii przez inną rodzinę | 70 | 25 | 9 |
| Redukcja części strachu bez wypłaty o 50% | 71 | 36 | 12 |
| Redukcja części strachu bez wypłaty o 75% | 71 | 25 | 6 |
| Premia reakcji dla rodziny prowadzącej w strachu | 71 | 26 | 11 |
| Przerwanie serii i utrata niewypłaconej premii | 70 | 22 | 6 |
| Groza dla pierwszej rodziny w oknie 30 s | 70 | 28 | 12 |
| RC8, przerwanie serii i zachowanie premii na później | 70 | 23 | 5 |

Wybór padł na przerywanie niedokończonej sekwencji z zachowaniem niewypłaconej premii. Zostawia graczowi możliwość odzyskania premii przez odpowiedni dobór celu. W grupie duetów na znanych mapach do finału doszedł jeden z 16 zamiast pięciu. Na nowych mapach w głównej rotacji do finału dotarły cztery duety w każdej wersji 0.39.9. Na tej podstawie nie wprowadzono osobnych premii ani kar dla duetów.

Odtworzono też wszystkie 183 znane przypadki docierające do fali 7. Sprawdzono zgodność fal 1 do 6, pełnych zapisów 73 specjalizacji i wyników wybranego wariantu. W odrębnej kontroli 24 wybranych duetów wygrane spadły z 5 do 4. Ponadto każdy z dziewięciu ścisłych planów jednej rodziny utrzymał zwycięstwo z identycznym zapisem wszystkich 90 fal. W końcowej próbie wszystkie 288 historii specjalizacji jest identycznych z RC7.

### Biuro na PC

Gdy cała rozbudowana mapa mieści się w kadrze, renderer zapamiętuje kolor i głębię widoku pod skrzydłami drzwi. Zmiana kąta odtwarza tylko odpowiedni fragment i odrysowuje poruszające się drzwi razem z ewentualnymi sąsiadami zasłaniającymi ten sam obszar. W widokach bez szkła tło i sale są składane w jednym przejściu. Przy braku odpowiedniego bufora działa pełne rysowanie. Zbliżenie zwalnia pamięć podręczną. Klatki postaci są przesyłane po maksymalnie cztery w jednym obrazie. Geometria, rozdzielczość postaci, zegar animacji, gęstość pikseli i brak antyaliasingu zostają zachowane.

W teście kontrolnym ruch pojedynczego skrzydła w widoku 28 sal i 54 drzwi wymagał 2040 trójkątów i 2 wywołań rysowania zamiast 110 160 i 56. Dochodzi lokalne kopiowanie fragmentu bufora. Przesunięcie przy niezmienionych drzwiach wymagało jednego wywołania bez ponownego rysowania geometrii. Próba 59 póz postaci zmieściła się w 15 arkuszach. Przy skali 125% i 150% testy próbek pikseli, sylwetek i ustawień drzwi nie wykryły różnic.

W samym Chrome 159 na RTX 4080 SUPER wykonano trzy powtórki na wersję przy maksymalnym oddaleniu w Ultra. Widok miał 2560 × 1440, dwie próby przy skali 100% i jedną przy 150%. Każda faza trwała 3 s. Najpierw zatrzymano mysz, potem przemieszczano ją nad pokojami i w końcu przeciągano kamerę. W tabeli p95 jest medianą z trzech wartości p95. Maksimum obejmuje wszystkie trzy próby.

| Metryka | RC7 | RC8 przed zmianą przycisków | RC8 końcowe |
| --- | ---: | ---: | ---: |
| Rysowanie przy nieruchomej kamerze, p95 | 2,4 ms | 2,2 ms | 1,8 ms |
| Przygotowane podpisy | 156/156 | 163/163 | 148/148 |
| Ruch myszy do przygotowania podpisu, p95 | 2,5 ms | 2,8 ms | 3,6 ms |
| Ruch myszy do przesunięcia kamery, p95 | 4,6 ms | 4,5 ms | 3,2 ms |
| Odstępy zmian położenia kamery, p95 | 4,9 ms | 4,7 ms | 4,3 ms |
| Trójkąty na odświeżenie przy przeciąganiu, zakres średnich | 110 160 | 453 do 476 | 408 do 427 |
| Odstępy prezentacji podczas przeciągania, maksimum | 17,74 ms | 10,73 ms | 10,77 ms |
| Odstępy prezentacji nad salami, p95 | 7,13 ms | 3,70 ms | 3,67 ms |
| Odstępy prezentacji nad salami, maksimum | 42,81 ms | 53,52 ms | 7,25 ms |

Po ograniczeniu pracy renderera nadal występowały długie przerwy podczas przesuwania kursora nad pokojami. Wyłączenie samych podpisów ich nie usunęło. W odrębnej próbie po wyłączeniu efektu filtra i przejść na sześciu przyciskach biura oraz przygotowaniu ich warstw do przesuwania najdłuższy odstęp wyniósł 7,19 ms. W końcowych trzech powtórkach wyniósł od 7,16 do 7,25 ms. Pozostały podświetlenia tekstu i obramowania, działają kliknięcia, nawigacja klawiaturą i przeciąganie od przycisku. Zmiana dotyczy PC.

Wewnętrzny czas przygotowania samego podpisu wzrósł o 1,1 ms przy p95, mimo że przerwy w prezentacji klatek nad pokojami były krótsze. Przeglądarka pracowała w trybie bez widocznego okna z akceleracją D3D11. Te wyniki kończą się na zdarzeniach kompozytora. Nie obejmują wydania obrazu przez monitor ani natywnej aplikacji WebView2. Pod F8 dostępne są lokalne pomiary etapów rysowania.

### Powtarzanie pomiarów

Archiwum zawiera wyniki 55 zestawów kontroli, sumy SHA-256, wersję internetową oraz demo. Przed zmianą wyglądu przycisków przeszły 54 zestawy. Po niej doszedł test przycisków i ponowiono wybrane kontrole biura, reguł gry, zleceń oraz pracy offline. Plik `biuro/overlay8.json` wiąże wersję z symulacji z końcowym HTML. Po usunięciu 187 bajtów ustawień stylu przycisków na PC plik odpowiada bajt w bajt wersji użytej do symulacji.

W folderze `nowe-mapy` polecenia `node report8.cjs . check.json` i `node wave8.cjs . pairs.json` liczą wyniki z sześciu plików wejściowych. W folderze `strojenie` służy do tego `node development8.cjs . check.json`. Te skrypty korzystają wyłącznie z Node.js.

W repozytorium trzeba przygotować środowisko testowe opisane niżej, plik gry RC7 jako `v399/out/rc8/RC7.html`, poprzednie wyniki `confirmed6.json`, `focus6.json` i `held6.json` w `v399/out/rc6` oraz `late7.json` i `proof7.json` w `v399/out/rc7`. Weryfikacja układów wcześniejszych map korzysta z uprzednich wyników RC6. Pełne przebiegi RC8 startują od pierwszej fali. Test kompozytora uruchamia się osobno, po zakończeniu symulacji. Zachowane próby w `v399/out/rc8/perf` są wznawiane wyłącznie przy zgodnej sumie kontrolnej wersji gry.

```powershell
node v399/build.cjs --all
node v399/verify.cjs
node v399/checks/fresh8.cjs baseline
node v399/checks/fresh8.cjs baseline --shop
node v399/checks/fresh8.cjs RC8 v399/out/game.html
node v399/checks/fresh8.cjs RC8 v399/out/game.html --shop
node v399/checks/report8.cjs
node v399/checks/wave8.cjs
node v399/checks/late8.cjs
$env:REPLAY='v399/core/solo-plans.json'
node v399/core/solo-rc.cjs v399/out/game.html v399/out/rc8/proof8.json
Remove-Item Env:REPLAY
node v399/checks/monitor8.cjs
```

Skrypt `node v399/checks/variants8.cjs v399/out/rc8/RC7.html <plik> <warianty>` odtwarza serię eksperymentalną. Użyte pary argumentów to `overlap reaction5,scare5`, `sequence series,flee`, `grouped groupdamp50,groupdamp75`, `payout focus`, `combined seriesfocus`, `first8 priority` i `reserve8 seriesfree`. Po ich odtworzeniu można uruchomić `node v399/checks/development8.cjs`.

## Historia zmian RC7

### Biuro na PC

Najechanie myszą rysuje jeden podpis bezpośrednio w obsłudze zdarzenia. Wcześniej zmiana zaznaczenia zlecała odświeżenie sceny i podtrzymywała kopiowanie przezroczystej warstwy o rozmiarze całego widoku. Teraz etykieta ma osobne małe płótno, omija przyciski i przepuszcza kliknięcie do właściwego pokoju. Podczas przeciągania znika. Po puszczeniu myszy gra wybiera salę pod kursorem według nowej pozycji. Nie zmieniono gęstości pikseli, antyaliasingu ani obsługi dotyku.

Aby rozdzielić kolejkę wejścia i rysowanie, włącz F8 w oknie gry. Przy pełnym oddaleniu przesuwaj kursor między salami przez kilka sekund, potem przeciągaj widok. Drugi raz naciśnij F8, aby wyłączyć licznik. Wyniki są lokalne. Każdy odczyt obejmuje około 1,5 s. Puste pole oznacza brak próbek. Wartość p95 to czas, którego nie przekracza około 95% próbek.

| Pole | Co mierzy |
| --- | --- |
| Mysz | Od znacznika czasu ruchu do wejścia do obsługi myszy |
| Podpis | Od ruchu do przygotowania nowej etykiety, razem z obsługą myszy |
| Kamera | Od ostatniego ruchu do narysowania zmienionej pozycji |
| Odstęp | Przerwy między kolejnymi zmianami pozycji podczas przeciągania, również gdy użytkownik zatrzyma mysz |

Czas przygotowania klatki nie obejmuje dalszej kolejki prezentacji, monitora ani sterownika. Pomiar zdarzeń kompozytora w Chrome również nie mierzy czasu do wyświetlenia na fizycznym monitorze.

Trzy pomiary każdej wersji w Chrome 159 bez widocznego okna, RTX 4080 SUPER, ANGLE D3D11, Ultra, 2560 × 1440, skala 100%, 28 sal przy maksymalnym oddaleniu. Każdy przebieg obejmował 3 s poruszania kursorem między salami i 3 s przeciągania. Kolumny pokazują medianę z trzech wartości p95 albo sumę zdarzeń. Statystyki podpisów pomijają sale mające własny przycisk. Czas rysowania dotyczy przygotowanych podpisów.

| Pomiar | RC6 | RC7 |
| --- | ---: | ---: |
| Przygotowane podpisy / oczekiwane | 143 / 157 | 166 / 166 |
| Ruch myszy do przygotowania podpisu | 6,0 ms | 2,8 ms |
| Po rozpoznaniu sali do przygotowania podpisu | 4,4 ms | 0,4 ms |
| Kopie pełnej warstwy podpisów przy najeżdżaniu | 1035 | 0 |
| Kopie tej warstwy przy przeciąganiu | 2415 | 0 |
| Ruch myszy do narysowania nowej pozycji | 4,3 ms | 4,3 ms |
| Odstęp między zmianami pozycji | 4,4 ms | 4,5 ms |

Potwierdzono poprawę reakcji podpisów. Nie potwierdzono przyspieszenia przeciągania. Najdłuższe odstępy w zdarzeniach prezentacji kompozytora podczas poruszania myszą nad salami nadal sięgały 46,42 ms w RC7. Nie badano natywnego okna WebView2 ani czasu wyświetlenia na monitorze. Surowe pomiary są w plikach z przedrostkami `checkBase` i `checkFinal`. Pliki `checkRC5`, `checkRC6` i `checkRC7` pochodzą z wcześniejszej kontroli izolowanej poprawki.

Test funkcjonalny obejmuje 22 podpisy oraz 6 sal z własnym przyciskiem, kliknięcie przez podpis, przeciąganie, opuszczenie mapy, wejście do Księgi i powrót. Dodatkowo na izolowanej poprawce w Chrome przy skali 150% sprawdzono 84 ustawienia kamery po 6 pozycji przycisków dla pliku lokalnego i dla ścieżki desktopowej po HTTP. Nie wykryto rozjazdu między pozycją przycisku i trafieniem kursora.

### Zlecenia

Listy dzienne, tygodniowe i kariery mają wspólny układ wierszy. Pokazują ikonę, trudność, kategorię, tytuł, nagrodę, opis i pasek postępu w tych samych kolumnach. W miejsce grup i filtrów na dwóch pierwszych zakładkach trafiły postęp dzienny lub odbierana osobno premia tygodniowa, czas do odnowienia, wyszarzone odświeżanie i pomoc. Pojedynczych zleceń także nie można wymieniać. Bez nowych nagród dziennych. Sprawdzono polski i angielski interfejs na PC, małym ekranie i w poziomie, w tym odbiór nagrody tygodniowej. W widoku 411 × 692 lista na każdej zakładce zaczyna się na wysokości 223 px, a typowy wiersz zajmuje 123 px. Długi tekst może powiększyć wiersz.

### Fale 7 do 10

- Na fali 6 okno naliczania Grozy za strach wynosi nadal 15 s. Od fali 7 trwa 30 s dla każdego bohatera oddzielnie. Pełny strach działa natychmiast. Wypłatę daje najwyższa suma jednej rodziny w tym czasie, a inna rodzina może ją przebić. Przykładowo 20 strachu od Demonów i 30 od Nawiedzenia po 18 s daje 50 strachu i 30 podstawy wypłaty. Dwa takie trafienia z jednej rodziny dają 50 i 50. Warto rozdzielać cele lub rozstawiać źródła strachu w różnych częściach trasy.
- Od końca fali 6 wielokrotnie odzyskany i ponownie skradziony przez Chochlika przedmiot nie mnoży opowieści o skarbach dla następnej drużyny. Nie zmienia się wabienie bohaterów, liczba faktycznie zdobytych łupów ani sława za odrębne przedmioty. Nie ma limitu dwóch skarbów.
- Bez zmian globalnego głodu, cen, startu, progów specjalizacji ani reguł starszych rozgrywek. Nieumarli zachowują pościg od fali 8.

### Wyniki i decyzje

W każdej wersji porównujemy 252 pary w próbie głównej i oddzielnie 108 par na 12 dodatkowych mapach. Każda para ma identyczną mapę, początkową drużynę, głód i 22 E na starcie. Zasady budowy i dobierania kart pozostały takie jak w testach RC6. To wyniki konkretnych planów bota. Kilka planów na tej samej mapie nie stanowi niezależnych prób.

| Próba | Wersja | Obrony | Wejścia do finału | Wygrane | E / koszt na falach 6 do 10 |
| --- | --- | ---: | ---: | ---: | ---: |
| 252 pary | 0.39.8 | 661 / 662 | 3 / 10 | 0 / 2 | 0,561 / 0,745 |
| 252 pary | RC6 | 740 / 785 | 8 / 16 | 3 / 7 | 0,621 / 0,862 |
| 252 pary | RC7 | 740 / 785 | 8 / 18 | 3 / 5 | 0,621 / 0,855 |
| 108 par | 0.39.8 | 315 / 364 | 0 / 3 | 0 / 1 | 0,576 / 0,737 |
| 108 par | RC6 | 362 / 423 | 5 / 12 | 1 / 4 | 0,656 / 0,813 |
| 108 par | RC7 | 362 / 418 | 5 / 10 | 1 / 3 | 0,656 / 0,778 |

W każdej komórce po lewej jest wynik jednej rodziny, po prawej miksów. Obrony to łączna liczba przetrwanych fal. Zwrot jest ilorazem sumy zarobionej esencji i sumy wydatków na faktycznie rozegranych falach, również przegranych. Więcej miksów w finale głównej próby to efekt dwóch duetów, które weszły o falę dalej. Dwa szerokie miksy straciły zwycięstwo w finale. W 80 celowo dobranych duetach poza tabelą suma obron pozostała równa 338, a liczba wygranych wzrosła z 4 do 5. W tej grupie wynik jest mniej korzystny dla wyrównania strategii. W próbie głównej wygrane miksów pochodzą z 180 szerokich kombinacji. Pozostałe 72 rotacyjne duety nie wygrały ani razu.

Z 360 par w RC7 jedna rodzina obroniła więcej fal w 126, miks w 149, a w 85 przypadkach padł remis. Nie zmieniła się żadna historia specjalizacji względem RC6. Dziewięć osobnych, wcześniej wybranych planów ścisłej specjalizacji ponownie wygrało, z identycznym zapisem wszystkich 90 fal. Nie wliczamy ich do tabeli. Dane potwierdzają wykonalność i pokazują przewagę szerokich miksów. Nie pozwalają stwierdzić równych szans ani zachowania trudności 0.39.8.

Na 7. fali próby głównej specjalizacje obroniły 23 z 48 prób, przegrały 14 przez kradzież i 11 przez głód. Miksy obroniły 46 z 53, przegrały 4 przez kradzież i 3 przez głód. Średnia chciwość wynosiła odpowiednio 1,795 i 2,189, a zwrot 0,613 i 0,917. Przewaga zaczyna się wcześniej. Na wejściu w falę 6 miksy mają średnio 115,11 E wobec 88,22 E. Kolejny sensowny test to porównanie wydatków i wyborów przy wejściu w fale 6 i 7 na nowych układach oraz z innym sposobem budowy. Dalsze dopasowanie liczb do tych samych map grozi przeuczeniem.

#### Odrzucone rozwiązania

- Wariant dwóch przedmiotów na bohatera i pościgu Nieumarłych od fali 7 w głównej próbie dał 3 i 6 zwycięstw. Na dodatkowych mapach dał 1 i 5. Jedna specjalizacja Demonów i jedna Nieumarłych skończyły o falę wcześniej. Odrzucono obie zmiany. Pozostała ochrona przed dublowaniem opowieści o tym samym skarbie.
- Całkowite usuwanie odzyskanych skarbów z opowieści oraz ignorowanie ekwipunku startowego odebrało zwycięstwo kontrolnym Demonom. Limit jednego przedmiotu także zabrał zwycięstwo jednej specjalizacji w głównej próbie.
- Dodatkowa wypłata za zabicie całej drużyny zmieniła zakupy i złamała dwa ścisłe plany. Nie wprowadzamy jej. Dwa dodatkowe warianty reakcji Nawiedzenia nie poprawiły wyniku względem samego pościgu.
- W 220 porównaniach dwóch sposobów rozliczania strachu sprawdziliśmy 110 miksów, które dotarły do 7. fali. Jedno okno na całą falę zachowało 7 i 4 wygrane w obu próbach. Okno 30 s dało 5 i 3, przy zachowaniu możliwości rozdzielenia kolejnych ataków. Dodatkowe mapy wykorzystano przy decyzji i nie stanowią już niezależnej próby końcowej.

#### Odtworzenie wyników

Archiwum zawiera tabele, surowe przebiegi, logi testów i widoki interfejsu. W katalogu `balans` polecenie `node compare7.cjs . powtorka.json` oblicza raport z plików JSON. Wersja 0.39.8 oraz RC6 korzystają z wcześniejszych pomiarów. W gotowym pliku RC7 rozegrano od początku wszystkie 183 przypadki docierające do 7. fali, w tym 101 z głównej próby, 58 z dodatkowej i 24 z osobnej próby duetów. Skrypt porównuje każdy z pierwszych sześciu zapisów fal z RC6. Wcześniejsze porażki pozostają w tabelach z dotychczasowymi wynikami, ponieważ zmiany nie mogą wpłynąć na przeżycie tych fal.

W repozytorium polecenia wykonujemy z katalogu głównego po przygotowaniu środowiska opisanego poniżej. Do pełnych powtórek potrzebne są oryginalny plik RC6 oraz pliki `confirmed6.json`, `focus6.json`, `held6.json`, `strict6.json` w `v399/out/rc6`. Zestaw 52 testów przeprowadzono w trakcie prac nad RC7. Po końcowym wyborze zasad powtórzono testy reakcji, kradzieży, rozgrywki, biura, zleceń i rodzin.

```powershell
node v399/build.cjs --all
node v399/verify.cjs
node v399/checks/late7.cjs v399/out/game.html late7
$env:REPLAY='v399/core/solo-plans.json'
node v399/core/solo-rc.cjs v399/out/game.html v399/out/rc7/proof7.json
Remove-Item Env:REPLAY
node v399/checks/display7.cjs v399/out/game.html checkFinal7
node v399/checks/scares7.cjs v399/out/rc7/RC6.html scares7
node v399/checks/rejected7.cjs v399/out/rc7/RC6.html v399/out/rc7/rejected7.html
node v399/checks/late7.cjs v399/out/rc7/rejected7.html late7final
```

W plikach danych `late7.json` oznacza wybrany wariant, a `late7final.json` odrzucony prototyp dwóch przedmiotów i wcześniejszego pościgu. Eksperymenty początkowe odtwarzają skrypty `rumor7.cjs` z argumentami `tales`, `gear` lub `limit` po ścieżce do RC6 i `response7.cjs` z argumentami `response alarm,echo` lub `settle 1,1.5`.

## Historia zmian RC6

### Fale 6 do 10

- Głód, ceny i zasady fal 1 do 5 zostają bez zmian. Gra nie liczy udziału rodzin w celu przyznawania premii ani kar.
- Każdy bohater ma własne okno 15 sekund liczone od pierwszego trafienia strachem przez wystawionego obrońcę. Strach oraz działanie ataków, ucieczki, porzucenie Serca i efekty kontroli pozostają pełne. Podstawę wypłaty Grozy za ten strach wyznacza największa suma strachu zadana przez jedną rodzinę w tym oknie. Gdy Demony wywołają 30, a Nawiedzenie 20 i następnie 15 strachu, bohater przyjmie 65. Wypłata odpowiada przyrostom podstawy o 30, 0 i 5. Na każdy przyrost działają normalne mnożniki z chwili trafienia. Po upływie okna kolejny cios zaczyna nowy rachunek.
- Pierwsze płatne reakcje rodzin rozliczają jedną premię na falę, drugie dzielą drugą i tak dalej. Gdy wyższa stawka pojawi się później, gra dopłaca różnicę. Każda rodzina zachowuje dotychczasowe limity. Duet startowych Kolców i Strzał jest liczony oddzielnie. Źródła neutralne nie rywalizują z obrońcami o Grozę. Zasady można sprawdzić w rozpisce Grozy w obu językach.
- Wcześniejszy prototyp przypisywał do rodzin również etykiety efektów środowiskowych, np. podpalenie. Dwa z dziewięciu kontrolnych planów nie przeszły finału. W RC6 listę wystawionych obrońców gra zapisuje przy starcie fali. Wszystkie dziewięć planów zwyciężyło i odtworzyło historie 90 fal z RC5.

### Pomiary balansu

W pierwszej serii na każdą wersję przypada 252 pary z taką samą mapą, początkową drużyną, głodem i 22 E na starcie. Z 28 map na 20 bot mieszający rodziny zaczyna od tej samej kolejności dodatkowych wyborów z Syreną, Chochlikiem i Oczami. Na 8 pozostałych mapach gra 72 uporządkowanymi parami rodzin. Bot specjalizujący się w jednej rodzinie ma dostęp do wspólnego startu, łupów i kart. Dziewięć ścisłych planów ma osobne restrykcje i stanowi kontrolę wykonalności. Wersje 0.39.8 i RC5 korzystają z wcześniejszych wyników na tych samych mapach. RC6 rozegrano od początku w gotowym pliku HTML. Dla każdej próby porównano wszystkie wspólne zapisy fal 1 do 5 w obu wersjach 0.39.9.

| Wersja i strategia | Start fali 6 | Start fali 7 | Start fali 8 | Start fali 9 | Finały | Wygrane | E/koszt na falach 6 do 10 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 0.39.8, jedna rodzina | 51 | 25 | 17 | 10 | 3 | 0 | 0,561 |
| 0.39.8, miksy | 35 | 30 | 22 | 14 | 10 | 2 | 0,745 |
| RC5, jedna rodzina | 74 | 48 | 23 | 15 | 8 | 3 | 0,621 |
| RC5, miksy | 66 | 53 | 46 | 31 | 23 | 9 | 0,969 |
| RC6, jedna rodzina | 74 | 48 | 23 | 15 | 8 | 3 | 0,621 |
| RC6, miksy | 66 | 53 | 46 | 29 | 16 | 7 | 0,862 |

Na wejściu w falę 6 miksy dysponowały średnio 115,11 E wobec 88,22 E specjalizacji. Największa różnica w przeżywalności powstała na fali 7. Spośród 48 specjalizacji przeżyły ją 23, a wśród 53 miksów aż 46. W RC6 główna zmiana nastąpiła na fali 9. Miksy obroniły ją 16 razy wobec 23 w RC5. W samym finale skuteczność wyniosła 3/8 dla specjalizacji i 7/16 dla miksów. Żadna z 252 historii jednej rodziny nie zmieniła się. W parach jedna rodzina obroniła więcej fal 93 razy, miks 98 razy, a 61 par zakończyło się remisem. Łączna liczba obron wyniosła 740 i 785, wobec 740 i 796 w RC5 oraz 661 i 662 w 0.39.8. Wskaźnik E/koszt to suma zarobionej esencji podzielona przez sumę wydatków na faktycznie rozegranych falach, również przegranych.

Przewaga nie dotyczy wszystkich połączeń jednakowo. Wśród 72 uporządkowanych par w rotacji odnotowano spadek z 1 wygranej do 0, a w 180 szerokich miksach z 8 do 7. W osobnej kontroli 80 wybranych duetów odnotowano wzrost z 2 do 4 wygranych przy spadku ze 340 do 338 obron. Nie łączymy tych wyników z próbą główną.

Na 12 dodatkowych mapach, po 108 przebiegów na strategię i wersję, RC6 uzyskało kolejno 362 i 423 obrony, 5 i 12 finałów oraz 1 i 4 wygrane. Oryginalna wersja 0.39.8 dała 315 i 364 obrony, 0 i 3 finały oraz 0 i 1 wygraną. Najpierw porównano wersję oryginalną z prototypem, następnie powtórzono wszystkie 216 wypraw kandydata po korekcie źródeł strachu. Ziarna obu serii są rozłączne. Wspólne mapy, jedna polityka zakupów i mało zwycięstw ograniczają wnioski. Na fali 7 w RC6 wśród specjalizacji wystąpiło 14 porażek przez kradzież i 11 przez głód. Wśród miksów odpowiednio 4 i 3. Wyniki nie potwierdzają równych szans ani identycznej trudności jak w 0.39.8.

Odnotowana Groza przy trafieniu jest następnie przeliczana z chciwością i combo. W RC5 na rozegraną falę od szóstej wzwyż średnia wartość strachu w chwili naliczenia wyniosła 88,75 E dla jednej rodziny, 220,66 E dla szerokich miksów i 106,04 E dla duetów. Z tego przy straszeniu już uciekających bohaterów odpowiednio 10,90, 60,51 i 16,99 E. Wartości przed rozliczeniem combo i nakarmieniem Serca nie są wypłatą do portfela. W grupie szerokich miksów średnia chciwość już na starcie tych fal wynosiła ×2,04 wobec ×1,56 dla specjalizacji. To średnie dla ocalałych, więc różnice są częściowo skutkiem selekcji i wcześniejszych decyzji.

Próby odtworzone od początku na 140 otwarciach dochodzących do fali 6 z RC5 pozwoliły sprawdzić konkretne reguły. Samo współdzielenie kolejnych premii przez reakcje zmniejszyło przychód, lecz podniosło liczbę wygranych miksów z 9 do 10. Podobnie wypadło blokowanie bezpośrednio po sobie reakcji różnych rodzin przez 6 sekund. Odrzucono także dodatkowe wypłaty za śmierć po kontaktach z kilkoma obrońcami tej samej rodziny oraz silniejsze uderzenia w nosiciela w finale. Zmieniały zwycięskie przebiegi kontrolne. Końcowy wariant zachowuje efekty bojowe i reguluje jedynie wypłatę. W paczce z danymi są również odrzucone próby, które wyodrębniono od wyniku końcowego.

### Przeciąganie biura na PC

Gdy cała rozbudowana mapa mieści się w kadrze, gra przechowuje obraz nieruchomych powierzchni i ich głębokość na GPU. Przesuwa je o całe piksele. Drzwi i szkło są nadal rysowane w 3D. Postacie korzystają z masek zasłaniania w stałym układzie współrzędnych. Zmiany położenia przycisków nie wymagają przeliczania układu całego biura po każdym ruchu myszy. Po przybliżeniu dodatkowy bufor jest zwalniany. Na testowanym ekranie zajmował ok. 24,8 MiB. Rozdzielczość i brak antyaliasingu pozostają bez zmian.

Test przeciągania myszą w Chrome 159 bez okna, D3D11 na RTX 4080 SUPER, 2560 × 1440, Ultra, 28 pomieszczeń, maksymalne oddalenie. Każdy odcinek trwał 3,4 s. Główna seria porównuje gotowe pliki gry po zakończeniu symulacji balansu. Liczniki dotyczą pełnych klatek przekazanych przez przeglądarkę, po usunięciu zduplikowanych raportów częściowych. Odstęp p95 oznacza, że 95% odstępów było nie dłuższych od podanej wartości.

| Pomiar ruchu myszy | RC5 | RC6 |
| --- | ---: | ---: |
| Wysłane zdarzenia/s | 792 | 805 |
| Pełne klatki przeglądarki/s | 140,7 | 184,9 |
| Odstęp między pełnymi klatkami p95 | 10,7 ms | 7,2 ms |
| Zdarzenie do końca rysowania p95 | 7,2 ms | 5,5 ms |
| Odstęp zmian położenia p95 | 9,0 ms | 7,5 ms |
| Przeliczenia układu interfejsu | 493 | 16 |
| Trójkąty na przesunięcie | 1 588 420 | 110 160 |
| Pełne klatki/s przy jednym ruchu na odświeżenie | 140,5 | 200,2 |

Wstępna próba samego modułu na RC5 z równoległą kompilacją w tle wypadła odpowiednio 116,3 i 149,8 klatki/s, przy p95 14,25 i 10,71 ms. W obu próbach zmniejszyły się odstępy. Wyniki nie mierzą opóźnienia do fizycznego wyświetlenia na monitorze. Natywnego WebView2 nie udało się potwierdzić. Utrata i odtworzenie kontekstu, wybór sal, wyjście z Księgi oraz układy 16:9 i 4:3 (125% DPI) zostały sprawdzone. Drobne różnice w zaokrągleniach krawędzi pomiędzy pełnym rysowaniem a przesunięciem dotyczyły poniżej 0,01% próbek obrazu.

### Pozostałe zmiany

- Złoty kwadrat z wyróżnionym środkiem pokazuje miejsce postawienia obiektu naziemnego z zasięgiem. Przy przenoszeniu jest fioletowy. Zasięg, punkty mocowania na ścianach i sprawdzanie zajętości są zachowane.
- Czarodziej i czarodziejka mają wspólną oś trzonu, oprawy i kryształu na każdej z sześciu rang. Zaklęcie wychodzi z kryształu także przy przesunięciu kobiecej dłoni. Test sprawdził 3756 renderów, w tym gesty, upadki, przejścia i warianty bossów.
- Zlecenia dzienne i tygodniowe mają ikony, kategorię i skalę trudności znaną z kariery. Dla 265 definicji zadania oznaczenie odpowiada złożoności warunku i pozostaje takie samo w obu okresach. Bez dodatkowych filtrów. Zasady odbioru, wartości nagród, cele i nieaktywne przyciski odświeżania są zachowane.

### Odtworzenie pomiarów

Po rozpakowaniu paczki w katalogu `balans` polecenie `node compare6.cjs . raport.json` przelicza wyniki z dołączonych danych. Pełne uruchomienie w repozytorium wymaga Chromium i Playwrighta. Z katalogu głównego przygotuj `node v399/build.cjs --all`, a następnie `node v399/verify.cjs`. Umieść w `v399/out/rc5` archiwalne full5.json i focus5.json z paczki, a w `v399/out/rc6` plik blind6.json z pierwszego porównania na 12 nowych mapach. W trybie --holdout skrypt bierze z niego wyniki rzeczywistej wersji 0.39.8 i odtwarza wszystkie 216 wypraw nowego wydania od początku. Do porównania ruchu kamery potrzebny jest jeszcze plik gry RC5.

```powershell
node v399/checks/late6.cjs v399/out/game.html confirmed6
node v399/checks/late6.cjs v399/out/game.html focus6 --focus
node v399/checks/late6.cjs v399/out/game.html held6 --holdout
$env:REPLAY='v399/core/solo-plans.json'
node v399/core/solo-rc.cjs v399/out/game.html v399/out/rc6/strict6.json
Remove-Item Env:REPLAY
$env:SPAN='3400'
node v399/checks/display6.cjs v399/out/game.html panFinal
node v399/checks/display6.cjs v399/out/rc6/RC5.html panBase2
Remove-Item Env:SPAN
```

## Historia zmian RC5

### Zasady rozgrywki

- Oczy liczą premię za samotność lub zagubienie od tej samej podstawy 10 co zwykły atak. Poprzednio podstawę 13 mnożono jeszcze przez 2 albo 3, co dawało efektywnie 2,6× i 3,9×. Teraz obowiązują zapowiedziane mnożniki 2× i 3×. Nadal działają odporności, karty i spowolnienie.
- Po kradzieży Chochlika pojedynczy przedmiot zachowuje oznaczenie do końca fali. Kolejne odzyskanie go po powtórnej kradzieży nie przyznaje ponownie Grozy, chciwości za podniesienie ani punktu do licznika łupów. Dotyczy to też zmiany bohatera lub Chochlika. Widok przynęty wciąż zwiększa chciwość według zwykłej malejącej stawki. Pozostają konsekwencje kontaktu i klątwy. Osobna sztuka tego samego typu ma własną premię.
- Zachowano globalny głód, ceny, reguły reakcji rodzinnych i zgodność rozpoczętych wypraw sprzed 0.39.9. Nie ma kary za samą obecność kilku rodzin ani wymogu wyspecjalizowanego startu.
- W widoku opuszczonych ścian bazowa jasność pozostaje taka sama przed i po wybraniu obiektu. Zostają punkty montażu i oznaczenia zasięgu. Próbki WebGL sprawdzają 493 piksele ściany na PC i 209 w emulacji telefonu. Porównanie z RC4 obejmuje też siatkę podłogi i zasięgi.

### Porównanie strategii

W 252 parach na wersję każda para ma identyczną mapę, zespół otwarcia, 22 E i początkowy głód. Jedna próba kieruje zakupy obrońców na jedną rodzinę. Druga korzysta z szerszego zestawu (180 par) albo z dwóch konkretnych rodzin (72 pary). Zestaw startowy jest wspólny. Kolejne decyzje bota mogą się różnić. Wartość E/koszt dzieli sumę zdobytej esencji przez sumę wydatków na faktycznie rozegranych falach, łącznie z przegranymi. Nie jest to krańcowy zwrot z pojedynczego zakupu.

| Wersja i strategia | Obrony fal | Finały | Wygrane | Głód | E/koszt |
| --- | ---: | ---: | ---: | ---: | ---: |
| 0.39.8, jedna rodzina | 661 | 3 | 0 | 80 | 1,015 |
| 0.39.8, miksy | 662 | 10 | 2 | 78 | 1,051 |
| RC4, jedna rodzina | 738 | 8 | 2 | 66 | 1,018 |
| RC4, miksy | 783 | 21 | 11 | 42 | 1,197 |
| RC5, jedna rodzina | 740 | 8 | 3 | 66 | 1,024 |
| RC5, miksy | 796 | 23 | 9 | 44 | 1,171 |

W RC5 miks obronił więcej fal w 96 parach, jedna rodzina w 93, a w 63 padł remis. Miksy częściej docierały do finału i miały korzystniejszą ekonomię. Ich przewaga w wygranych zmalała z 9 do 6, lecz przewaga w sumie fal wzrosła z 45 do 56. Kontrola 80 wybranych duetów dała 340 obron i 2 zwycięstwa wobec 345 i 4 w RC4. Te 80 prób omawiamy osobno.

Żadna specjalizacja nie straciła zwycięstwa w głównej próbie. W 248 z 252 przypadków liczba obron solo była ta sama, w trzech wzrosła, w jednym zmalała. Demony osiągnęły 75 obron i jedno zwycięstwo w 28 próbach, wcześniej 73 i zero. Pozostałe osiem rodzin uzyskało dotychczasowe wyniki. Każdy z dziewięciu celowo wybranych planów ścisłej specjalizacji ponownie wygrał. To kontrola wykonalności, a nie oszacowanie szans przeciętnego gracza.

Źródła 0.39.8 i RC4 w głównej serii pochodzą z wcześniejszych pomiarów. Próby RC5 w tej serii wykonano na RC4 z modułem mix5. Późniejsze zmiany interfejsu i grafiki nie zmieniają mechaniki. Dodatkowo gotowy plik gry i oryginalną wersję 0.39.8 uruchomiono na ośmiu nowych mapach bez strojenia na ich wynikach. W 72 próbach na strategię wyszło 140 obron solo i 196 dla miksów (0 i 1 wygrana), a na 0.39.8 odpowiednio 143 i 153 (po 0 wygranych). Nie ma podstaw do potwierdzenia idealnej równowagi ani trudności identycznej z 0.39.8.

### Odrzucone warianty

W grupie 100 szerszych miksów wybrana wersja wygrała 7 razy. Ograniczanie chciwości za ponowne zobaczenie przedmiotu przez właściciela, zmniejszenie przyrostu o połowę albo wyzerowanie go dla całej grupy dało odpowiednio 9, 10 i 9 zwycięstw. Dwa ostatnie warianty utraciły wybrany ścisły scenariusz Demonów. W drugim teście ograniczenie wypłat strachu po przekroczeniu progu ucieczki, częściowa wypłata za straszenie uciekających lub mniejszy przyrost chciwości za własny sprzęt dały 67, 70 i 69 obron Demonów na 28 prób zamiast 75. Żaden wariant nie poprawił przewagi w wygranych 60 testowanych miksów. Zmiany odrzucono.

### Płynność biura

Na PC aktorzy nie czekają już na jednego wspólnego wykonawcę. Gra przypisuje każdą postać na stałe do jednego z maksymalnie czterech wątków pomocniczych, zależnie od liczby sal i możliwości procesora. Zmniejsza kolejkę przeterminowanych póz, rozkłada obciążenie i przekazuje gotowe obrazy w rytmie animacji. Zmiany kierunku lub pozy są obsługiwane od razu. Przy braku obsługi lub awarii wątków działa lokalne rysowanie. Kółko na wycentrowanym końcu zakresu nie odrysowuje niezmienionej mapy. Zachowano stałą rozdzielczość i brak antyaliasingu.

Klawisz **F8** w biurze pokazuje lub ukrywa lokalną diagnostykę. Widać tempo rysowania, tempo dostarczania nowych póz na widoczną postać, 95. percentyl odstępów, wymiary obrazu i liczbę wątków pomocniczych. Panel domyślnie jest ukryty i niczego nie wysyła. Nie mierzy odświeżenia fizycznego monitora.

Chrome 159 w trybie bez okna, D3D11 na RTX 4080 SUPER, 2560 × 1440, DPR 1, 28 pomieszczeń, 59 widocznych postaci. W obu wersjach użyto pełnego oddalenia. Każdy odcinek trwał 3 sekundy. Ruch testowy przechodzi przez obsługę przeciągania mapy. Przy próbie kółka wysyłano dwa zdarzenia na każde odświeżenie. To test przeciążeniowy.

| Scena | Pełne klatki przeglądarki/s RC4 → RC5 | Nowe pozy/s RC4 → RC5 | Odstęp p95 między pozami w ms RC4 → RC5 |
| --- | ---: | ---: | ---: |
| Ultra, bez ruchu | 280,2 → 280,2 | 43,3 → 60,2 | 26,3 → 18,3 |
| Ultra, przesuwanie | 276,1 → 268,8 | 47,0 → 60,3 | 26,0 → 19,7 |
| Ultra, kółko na końcu zakresu | 277,2 → 278,6 | 47,3 → 60,3 | 22,3 → 18,3 |
| Wydajność, bez ruchu | 280,1 → 280,3 | 45,3 → 60,2 | 25,7 → 18,3 |
| Wydajność, przesuwanie | 272,9 → 268,5 | 45,9 → 60,2 | 25,6 → 19,5 |

Pomiar pełnych klatek odczytuje zdarzenia PipelineReporter oznaczone STATE_PRESENTED_ALL, bez zduplikowanych raportów częściowych. Kolumny dotyczące póz podają mediany po postaciach. Zliczamy nowe obrazy faktycznie wybrane do rysowania. Dwie kolejne pozy mogą nadal wyglądać tak samo na niewielkim obszarze wyświetlacza. Przy kółku w Ultra RC4 wywoływało rysowanie 830,9 razy na sekundę mimo 277,2 pełnych klatek. W RC5 te wyniki to 279 i 278,6. Przy przeciąganiu tempo składania nieznacznie spadło. Zmiany dotyczą płynności animacji i uniknięcia zbędnej pracy. Nie zweryfikowano natywnego okna WebView2 ani czasu wyświetlania na fizycznym panelu.

### Powtarzanie prób RC5

Zbuduj wszystkie warianty przez `node v399/build.cjs --all`. Zestaw `node v399/verify.cjs` uruchamia 45 kontroli. Poniższe polecenia w PowerShell odtwarzają symulacje. Testy wariantów są opcjonalne. Wymagają wcześniejszego wykonania pełnej serii RC5.

```powershell
node v399/checks/raid4.cjs v399/out/game.html full5 399 --rc5
node v399/checks/raid4.cjs v399/out/game.html focus5 399 --rc5 --focus
$env:REPLAY='v399/core/solo-plans.json'
node v399/core/solo-rc.cjs v399/out/game.html v399/out/rc5/solo5.json
Remove-Item Env:REPLAY
$env:SEEDS='403901,403902,403903,403904,403905,403906,403907,403908'
$env:REPORT='v399/out/rc5/blind5.json'
node v399/core/runs-rc.cjs ios/play.html v399/out/game.html
Remove-Item Env:SEEDS, Env:REPORT
node v399/checks/variants5.cjs testgain
node v399/checks/variants5.cjs testfear
$env:SPAN='3000'
$env:PHASES='still,pan,wheel'
$env:MODE='ultra'
node v399/checks/display5.cjs v399/out/game.html displayRC5
$env:MODE='auto60'
node v399/checks/display5.cjs v399/out/game.html autoRC5
Remove-Item Env:SPAN, Env:PHASES, Env:MODE
```

W paczce testów przejdź do katalogu `balans` i wykonaj `node compare5.cjs . comparison5.json`, aby ponownie przeliczyć porównanie bez uruchamiania gry. Kolejne sekcje dokumentują poprzednie wersje kandydackie.

## Historia zmian RC4

### Obraz i sterowanie

- Tło i postacie mają wspólną siatkę obrazu. W lochu jej jednostkę wyznacza piksel klatki animacji. W biurze punktem odniesienia jest klatka gońca. Wielkości gatunków i rekwizytów pozostają różne. Siatka budowy i projekcja świata pochodzą z 0.39.8.
- Rozmiar obrazu zależy od okna, gęstości ekranu do 2× i limitu 8 448 000 pikseli. Zmiana zoomu i automatycznego poziomu detalu nie przelicza rozdzielczości. Przy powiększeniu gra powiela całe piksele z użyciem jednej pomocniczej powierzchni. Przy oddaleniu poniżej jednego piksela fizycznego ograniczeniem jest ekran. Drobne krawędzie w ruchu mogą wtedy przeskakiwać. Antyaliasing jest wyłączony. Napisy interfejsu mają własną warstwę.
- Przy przesuwaniu kamery gra zaokrągla wspólny początek rysowania. Każda połowa podzielonego ekranu korzysta z osobnego przelicznika. Test odczytuje kolory z WebGL i warstwy postaci biura, sprawdza powiększenia 2× i 3×, przejścia przez skale ułamkowe oraz rozmiar bufora przy ośmiu ustawieniach zoomu. Kontrola uwzględnia gęstości ekranu 1× i 2×.
- W biurze poprawiono kolejność nakładania posadzki i wzorów dywanu, a także prześwit przy wejściach do sal ze skałami. Kamera, drzwi i ruch mieszkańców korzystają na PC z jednego zegara. Pozostawiono ograniczenie ruchu na życzenie gracza i osobną częstotliwość klatek animacji samych postaci.
- Pomiar w Chromium 159 bez okna, 2560 × 1440, Ultra, pełne oddalenie, 28 pomieszczeń, przesuwanie przez około 2,3 s. W RC3 zegar animacji zmienił się 70 razy na 431 rysowań. W RC4 zanotowano 642 zmiany na 642 rysowania. Test mierzy pracę przeglądarki. Płynność na fizycznym monitorze i w docelowej aplikacji Windows wymaga osobnego sprawdzenia.

### Badania, ustawienia i zlecenia

- Przy rzędach drzewek widoczne są wymagane poziomy sali od 0 do 3. Oznaczenia korzystają z tych samych wymagań co blokada projektu. Wąski ekran dostaje krótszą etykietę. Rozmiar kafli i wyszarzenie zablokowanych badań pozostają bez zmian.
- W ustawieniach karta Dane (Data) zawiera też dotychczasowe opcje zapisu. Stare odsyłacze prowadzą do wspólnego panelu.
- Przyciski ręcznej wymiany zleceń dziennych i tygodniowych pozostają widoczne i nieaktywne. Nie pobierają opłat ani nie uruchamiają reklam. Nadal działają automatyczna zmiana zestawu i odbiór nagród.

### Kusicielka i balans

Pełny Zew nadal dodaje 30 strachu. Dodatkowe 4 sekundy samotności wymagają faktycznej zmiany pola w trakcie wabienia. W diagnozie 41 z 325 pełnych Zewów pozostawiło cel na miejscu. Samotność wynikająca z oddalenia od grupy działa po staremu. Zachowano ochronę przed łańcuchem Zewów, ceny, globalny głód i reguły wcześniejszych zapisów.

| Wynik w 504 scenariuszach na wersję | 0.39.8 | RC3 | RC4 |
| --- | ---: | ---: | ---: |
| Obrony fal, rodziny | 661 | 740 | 738 |
| Obrony fal, miksy | 662 | 799 | 783 |
| Dojścia do finału, rodziny | 3 | 7 | 8 |
| Dojścia do finału, miksy | 10 | 24 | 21 |
| Wygrane, rodziny | 0 | 2 | 2 |
| Wygrane, miksy | 2 | 10 | 11 |
| Porażki przez głód | 158 | 108 | 108 |
| Esencja brutto na 1 E wydatku w pierwszej fali | 2,128 | 2,306 | 2,305 |

W każdej wersji porównano 252 próby rodzinne i 252 mieszane. Dopasowano mapy, pierwsze drużyny, początkowe 22 E i głód. Użyto 28 ziaren, w tym 4 nowych. Test rodzinny pozwala na wspólne wyposażenie startowe. Próby mieszane obejmują stałe zestawy oraz rotację 72 uporządkowanych par. Poprzednie wyniki 0.39.8 i RC3 uzupełniono o 72 nowe scenariusze na wersję. Dla RC4 pełną serię wykonano na kopii RC3 z modułem siren4. Późniejsze poprawki grafiki i menu zmieniają sumę kontrolną pliku. Zasady rozgrywki pozostały takie same.

W 48 mieszankach użytych do strojenia liczba obron spadła z 232 do 215, finałów z 14 do 10, zwycięstw z 7 do 6. W nowych 72 rozgrywkach liczba zwycięstw wzrosła z 2 do 3. W całej próbie miksy nadal mają przewagę, a gracze rzadziej przegrywają przez głód niż w 0.39.8. Nie potwierdzono równości strategii. W oddzielnym teście odtworzono dziewięć wcześniej wybranych zwycięskich planów jednej rodziny. Wszystkie dziewięć ponownie wygrało, co potwierdza wykonalność strategii. Tak dobrana próbka nie pozwala obliczyć szans na wygraną.

### Dodatkowe 80 prób na gotowym RC4

Na tych samych 20 mapach dodano po 20 wypraw dla czterech wybranych duetów. Dane odniesienia pochodzą z głównej serii. Porównanie dotyczy list zakupów obrońców bota. Kolejność oraz wybór pięciu pierwszych elementów z każdej rodziny mają wpływ na wynik. Większy miks może wybierać także inne rodziny i ma więcej opcji.

| Wariant Bestii, Nieumarłych i Ognia | Próby | Obrony fal | Finały | Wygrane | Głód |
| --- | ---: | ---: | ---: | ---: | ---: |
| Jedna rodzina | 60 | 208 | 4 | 1 | 17 |
| Każda w duecie z Demonami | 60 | 264 | 13 | 4 | 7 |
| Szerszy miks | 60 | 275 | 14 | 9 | 5 |

Mechanizmy w duecie z Bestiami obroniły 81 fal, same 57. W obu przypadkach w tej próbce nie było wygranej. Ten wynik studzi wniosek z jednej udanej pary na mapie 512058. Nie osłabiamy wszystkich miksów na tej podstawie. Kolejny test powinien osobno zmierzyć ponowne naliczanie chciwości przy odzyskiwaniu łupu Chochlika i wpływ Oczu na odłączonych bohaterów. Obecne porównanie nie izoluje działania konkretnych jednostek.

### Powtarzanie kontroli

Po zbudowaniu gry komendą `node v399/build.cjs --all` uruchom `node v399/verify.cjs`. Lista niżej pozwala powtórzyć dłuższe próby w PowerShell. Dla testu kroków animacji włącz zmienne środowiskowe wyłącznie na czas pomiaru biura.

```powershell
$env:PIXEL_DPR = '2'
node v399/checks/edges4.cjs v399/out/game.html pixels4d2
Remove-Item Env:PIXEL_DPR
$env:OVERVIEW = '1'
$env:MODE = 'ultra'
$env:SPAN = '2300'
node v399/checks/estate3.cjs v399/out/game.html finalUltra
Remove-Item Env:OVERVIEW, Env:MODE, Env:SPAN
$env:REPLAY = 'v399/core/solo-plans.json'
node v399/core/solo-rc.cjs v399/out/game.html v399/out/rc4/solo4.json
Remove-Item Env:REPLAY
node v399/checks/raid4.cjs v399/out/game.html full4
node v399/checks/raid4.cjs v399/out/game.html focus4 399 --focus
```

W paczce testów folder `balans` zawiera dane z trzech wersji. W tym folderze można powtórzyć porównanie bez uruchamiania gry za pomocą `node compare4.cjs . comparison4.json`. Dalsza część dokumentu zawiera historię testów, opis budowy oraz informacje o zapisach.

## Historia zmian RC3

W Sali pamięci każda gablota ma własny obraz, opis i wynik albo informację, że jest pusta. Przyciski otwarcia Kroniki i Wyzwania dnia są na odpowiednich kaflach. Szósty kafel zawiera wcześniejsze zestawienie najczęściej stawianych obiektów. Puste pole ilustracji w kodeksie przestało zwężać opis do szerokości ikony. Na panelu o szerokości 757 px oba wpisy kolejności ognia i wody wykorzystują 680 px tekstu.

Sala pamięci ma bezpośrednie przejścia do Kroniki gildii i Kolekcji kart. Kolejne grupy obejmują obsługę i badania, wyposażenie, wypoczynek oraz ciemną magię. Podczas zmiany zakładki gra zatrzymuje animacje, zachowuje mapę, pozycję i powiększenie, a przy powrocie wznawia rysowanie. Zmiana poziomu sali aktualizuje jej model. Nowy układ sal, zmiana języka lub unieważnienie zasobów nadal mogą wymagać przebudowy. Zamknięcie biura zwalnia zasoby.

Zew Syreny wybiera dostępnego bohatera o najniższej odwadze. Pomija osoby już uwiedzione, odporne i uciekające. Zostają ślubowanie paladyna, odporność bossa oraz sześć sekund ochrony po ustaniu efektu. Wcześniej ponowienie Zewu potrafiło wciąż przesuwać początek ochrony. Test obejmuje 33 kolejne próby. Wyprawy zachowane z 0.39.8 korzystają z wcześniejszych reguł. RC3 zachowuje ceny, globalny głód, stawki i reakcje rodzin z RC2. Rachunek konkretnej fali nadal zależy m.in. od demonów, kart oraz zadłużenia. Nie ma kary za sam wybór kilku rodzin, nowego progu specjalizacji ani wymuszonego startu.

### Jak czytać wyniki

Porównanie zawiera 432 wyprawy na wersję, po 216 na kierunek, z takimi samymi mapami i drużynami otwarcia w trzech wersjach. Każda zaczyna się od 22 E, Kolców i Strzał. Bot korzysta ze sklepu, ulepszeń, kart, run, klimatu, komnat, zapasów i łupów. W próbie rodzinnej ograniczamy kupowanie obrońców. Algorytm może korzystać z ogólnych kart i łupów. Po różnych zakupach przebiegi się rozchodzą.

| Wersja i strategia | Średnia obronionych fal | Obrona 5. fali | Wejście do finału | Wygrane | Głód | Kradzież |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 0.39.8 rodzina | 2,54 | 41 | 3 | 0 | 70 | 146 |
| 0.39.8 miks | 2,56 | 29 | 9 | 2 | 70 | 144 |
| RC2 rodzina | 2,88 | 60 | 5 | 2 | 56 | 158 |
| RC2 miks | 3,21 | 55 | 21 | 10 | 38 | 168 |
| RC3 rodzina | 2,87 | 60 | 5 | 2 | 56 | 158 |
| RC3 miks | 3,19 | 55 | 19 | 8 | 38 | 170 |

Pierwsza część rozwija dotychczasową próbę o cztery mapy. Na 16 mapach każda z dziewięciu rodzin otrzymuje tę samą listę dodatków z Syreną, Chochlikiem i Oczami na początku. To 144 pary nastawione na konkretną strategię. Liczba wygranych takich miksów spadła z 9 w RC2 do 7 w RC3. Specjalizacje wygrały 1 raz w obu wersjach. Profil silnych mieszanek dotyczy głównie Ognia, Bestii i Nieumarłych z demonami.

Druga część sprawdza zamiennie wszystkie 72 uporządkowane pary rodzin na ośmiu innych mapach. Każda para występuje raz. We wszystkich 72 mieszankach bot faktycznie dokupił obrońców różnych rodzin. Na tym zestawie w 0.39.8 nikt nie wygrał, a w RC2 i RC3 obie grupy wygrały po razie. Średnie obronionych fal dla rodziny i miksu wyniosły 2,21 i 2,32 w 0.39.8, 2,89 i 3,13 w RC2 oraz 2,89 i 3,15 w RC3. Nie ma dowodu równego prawdopodobieństwa zwycięstwa. Próby współdzielą mapy, korzystają z jednego algorytmu i zawierają mało wygranych.

W łącznej próbie RC3 na pierwszej fali stosunek sumy zdobytej esencji do sumy kosztów budowy wynosił 2,28 dla rodzin i 2,35 dla miksów. Średnia chciwość wynosiła odpowiednio 1,042 i 1,098. Miksy częściej przegrywały przez kradzież, rzadziej przez głód. Do 6. fali dochodziło ich mniej, a do 10. znacząco więcej. Łączna średnia nadal przekracza cel z V8 względem 0.39.8. Wszystkie dziewięć wybranych wcześniej planów ścisłej specjalizacji ponownie przeszło dziesięć fal, bez dokupowania obcych obrońców i łupów. To osobny test wykonalności.

W doświadczeniu na 48 otwarciach czterech wybranych miksów bohaterowie mogli po panice wrócić do walki. W RC3 średnia długość fali wynosiła 43,53 s przy 71,52 pkt brutto. Gdy w kopii testowej przywrócono samą dawną decyzję o odwrocie, wyniki spadły do 31,33 s i 53,61 pkt. Dla 0.39.8 było to 31,41 s i 54,45 pkt. Zostawiliśmy zachowanie grup z V8. Samo skrócenie odpoczynku nie rozwiązywało problemu.

Warianty robocze testowano na przebiegach, w których ich warunek mógł wystąpić. Częściowe i całkowite blokowanie kolejnej reakcji innej rodziny w ciągu 5 s zwiększyło łączną liczbę obron odpowiednio o 11 i 20 na 91 prób. Zastąpienie niektórych wypłat wyższą z dwóch wartości lub ograniczenie ponownej wypłaty w ciągu 5 s także zwiększało liczbę obron. W 81 próbach zmniejszenie przyrostu strachu przy nakładaniu się aur różnych rodzin dało 26 obron więcej. Wypłata za najmocniejszą z nałożonych aur dała 11 obron więcej mimo jednej wygranej mniej. Szerokie cięcie zarobku po panice odbierało zwycięstwa samodzielnym rodzinom. Odrzuciliśmy te warianty. Z pojedynczych różnic w zakupach nie da się ustalić uniwersalnej przyczyny.

### Płynność na PC

Chrome 159 w trybie automatycznym bez okna, Windows, WebGL2 przez D3D11, RTX 4080 SUPER, 2560 × 1440. Obie wersje korzystały z profilu 28 pomieszczeń i mapy fali 6 z 26 komnatami i 71 obiektami. W biurze porównujemy te same czynności na dwóch różnych układach sal. Widok początkowy RC3 zawierał więcej postaci. Test liczy wywołania rysowania w przeglądarce. Nie mierzy odświeżenia fizycznego monitora ani wydania Windows. Każdy pomiar to krótka próba. Tryby pozostały bez limitu FPS.

| Pomiar | Wydajność RC2 | Wydajność RC3 | Jakość RC2 | Jakość RC3 |
| --- | ---: | ---: | ---: | ---: |
| Przesuwanie biura, kl./s | 151 | 190 | 118,8 | 154 |
| Widok całego biura, kl./s | 219,5 | 265,9 | 156,3 | 265,5 |
| Dojazd do gabinetu, odstęp p95 w ms | 16,1 | 7,5 | 14,4 | 6,7 |
| Pierwsze otwarcie biura w s | 5,68 | 5,84 | 5,85 | 5,95 |
| Fala przez 10 s, kl./s | 159,8 | 169,5 | 174,7 | 178,6 |
| Fala, odstęp p95 w ms | 10,7 | 10,7 | 10,7 | 10,7 |
| Fala, odstęp p99 w ms | 14,4 | 14,3 | 14,3 | 14,3 |
| Fala, odstępy ponad 33,34 ms | 6 | 8 | 9 | 9 |

P95 oznacza, że 95% odstępów między klatkami mieściło się w podanej wartości. Pierwsze uruchomienie nadal trwa kilka sekund. Pięć powrotów z zakładek trwało po 9,8 do 14,3 ms dla samej obsługi przycisku. Wszystkie użyły tej samej mapy i pozycji bez ekranu ładowania. Przetestowano też dwa wyjścia z badań, w tym odświeżenie jednej sali. Renderowanie mieszkańców na większych PC działa w osobnym wątku. Sprawdzono także ścieżkę bez obsługi Worker. Zmiany położenia kursora korzystają ze wspólnego rysowania, a ruch drzwi odświeża tylko obszar odpowiednich masek.

W fali powtarzalne szarpnięcie kamery przy wyłomie spadło z 799 do 43 px, a przy zmianie wysokości interfejsu z 29 do 1 px. W osobnym odtworzeniu 720 klatek przy wymuszonych odstępach 1/144 s odczyty wymiarów interfejsu spadły z 7211 do 751 w trybie Jakość. Bez zmian w próbkach stanu walki i ekonomii. W próbie na żywo zostały wolne klatki w pierwszych 0,33 s i w okolicy 2,1 s. Pomiar fali następuje po pokazaniu budowy. Pierwsze utworzenie mapy w teście kosztowało osobno około sekundy. Natywne wydanie Windows wymaga dalszego sprawdzenia.

### Powtarzanie prób RC3

Po zbudowaniu trzech plików uruchom `node v399/verify.cjs`. Osobne pomiary poniżej zapisują wyniki w `v399/out`. Dla pierwszego polecenia porównującego wersje ustaw SEEDS na `221593,223190,224787,226384,10115,15254,18703,22588,28934,30659,47910,56103,7973,35859,64771,131209`. Ustawienie nie dotyczy testu zmiennych par.

```sh
node v399/core/runs-rc.cjs ios/play.html v399/out/game.html
node v399/checks/pairings.cjs ios/play.html rot398 398
node v399/checks/pairings.cjs v399/out/game.html rot3 399
node v399/checks/estate3.cjs v399/out/game.html after-auto60
node v399/checks/live3.cjs v399/out/game.html wave-after-auto60 auto60
node v399/checks/wave3.cjs v399/out/game.html v399/out/rc3/rc2.html
```

Ostatnie polecenie porównuje z lokalną kopią RC2 z rewizji `abd1028c`. Do testu biura ustaw SPAN na 2950, do testu fali na 10000. Tryb Jakość dla biura to MODE ustawione na auto30. Dla pomiaru fali zmień końcowy argument na auto30. W paczce testów katalog balans zawiera dane wejściowe i wyniki. Pliki paired2 i paired3 obejmują poprzednie 12 map, hold2 i hold3 dodatkowe cztery, a rot398, rot2 i rot3 pozostałe osiem. Plik totals łączy wszystkie grupy. Pliki rewards, concur i auras opisują odrzucone próby diagnostyczne. Wyprawy ścisłe zapisano jako solo3.

## Historia zmian RC2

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
