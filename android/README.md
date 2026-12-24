# Gloomheart: Dungeon Roguelike na Androidzie

Pełna aplikacja ma identyfikator `pl.akrobacjum.yatd.preview.qa1354`, nazwę „Gloomheart”, kod 13702 oraz wersję 0.37.3-preview. Kod musi rosnąć z każdym APK, niezależnie od numeru wersji. Wymaga Androida 8.0 lub nowszego i aktualnego komponentu Android System WebView. Cała gra jest w APK i działa bez sieci. Aplikacja korzysta z wibracji. Pełna wersja korzysta z internetu do aktualizacji gry, raportów z rozgrywki oraz opcjonalnego zapisu w chmurze. Demo pozostaje bez uprawnienia do sieci.

Przy pierwszym uruchomieniu wybierz „Nowy gracz”, żeby zacząć grę od początku. Jeśli masz zapis w chmurze, wybierz „Mam już zapis” i wpisz swój identyfikator `Nick#1234`. Najpierw zobaczysz podgląd. Sprawdź, czy to Twoje postępy, i potwierdź wczytanie.

Raporty dla twórcy gra wysyła tylko za zgodą gracza, który ma co najmniej 16 lat. Zgodę można zmienić w ustawieniach. APK korzysta z tej samej konfiguracji GitHub Pages i tego samego odbiornika Google Apps Script co gra w przeglądarce. Nie wymaga podawania adresu ani logowania do Google. Raporty dotyczą nowych rozgrywek, pomijają nick i identyfikator urządzenia. Po przerwie w dostępie do sieci gra ponawia oczekujące wysyłki. Samo wysłanie nie potwierdza zapisu pliku na Dysku Google.

Zapis lokalny działa bez konfiguracji. Po włączeniu chmury każdy, kto zna identyfikator `Nick#1234`, może wczytać i zmienić ten zapis. W prototypie zachowaj swój identyfikator dla siebie.

## Budowanie

W katalogu głównym gry uruchom poniższe polecenia w systemie Linux albo w WSL. Potrzebujesz Pythona 3, JDK 17 lub 21, narzędzia zip, Android SDK Platform 36 i Android SDK Build Tools 36.0.0. Możesz zainstalować pakiety SDK przez Android Studio. Ustaw `ANDROID_HOME` na katalog SDK dla Linuksa.

```bash
cp mobile/game.dat android.html
bash android/build.sh
adb install -r "android/out/Gloomheart.apk"
```

Pierwsze polecenie bierze opublikowaną grę bez zmian. Przy pracy nad nowym wydaniem możesz je zastąpić przez `python3 build.py --android --pack-archive`. Przed podpisaniem uaktualnij wersję w manifeście APK i zwiększ kod wersji.

Ostatni krok jest opcjonalny. Wymaga Android SDK Platform Tools i połączonego urządzenia testowego z autoryzowanym debugowaniem USB. Możesz też skopiować APK na telefon i uruchomić instalację z menedżera plików.

Skrypt automatycznie tworzy klucz do lokalnych testów w `~/.android/yatd-preview.keystore`. Kolejne własne kompilacje używają tego samego klucza. Do kompilacji dla obecnych testerów ustaw `YATD_QA_KEY` i `YATD_QA_PASSWORD_FILE` na pliki tego samego podpisu co w poprzednim wydaniu. Klucz i hasło przechowuj poza katalogiem gry. Android może odmówić aktualizacji na wersję podpisaną innym kluczem. Usunięcie aplikacji kasuje też lokalne zapisy. Zachowaj dane, zanim zdecydujesz się na reinstalację.

W środowisku zawierającym tylko JRE z narzędziem keytool można ustawić `ECJ_JAR` na ścieżkę do kompilatora Eclipse ECJ 3.40.0. Budowanie nie wymaga uruchomienia Gradle ani pobierania zależności.

## Aktualizacje gry

Przy pełnym uruchomieniu aplikacja otwiera najnowszą zweryfikowaną grę z prywatnego katalogu albo wersję wbudowaną w APK. Sprawdza w tle plik [update.txt](https://akrobacjum.github.io/yatd-4da7ul8eap/mobile/update.txt) i pobiera [game.dat](https://akrobacjum.github.io/yatd-4da7ul8eap/mobile/game.dat) tylko dla nowszego wydania. Oba żądania wymagają HTTPS bez przekierowań. Sprawdzanie aktualizacji działa niezależnie od ustawienia raportów. Po powrocie z tła aplikacja sprawdza aktualizacje ponownie. Na ekranie startowym powtarza kontrolę co minutę. W trakcie kontroli na miejscu przycisku Start widać komunikat o sprawdzaniu lub pobieraniu. Brak sieci albo błąd aktualizacji przywraca Start i pozwala grać lokalnie.

Na ekranie startowym gotowa aktualizacja uruchamia się automatycznie. Jeśli gracz jest już w biurze lub w lochu, gra czeka na wybranie przycisku „Uruchom aktualizację” na głównym widoku biura albo na ponowne otwarcie aplikacji. Zmiana języka zachowuje działającą wersję. Aplikacja dołącza `native/title-update.js` do dokumentu gry w pamięci, za regułami CSP. Plik podpisanej gry pozostaje bez zmian.

Aplikacja sprawdza pakiet, kanał `preview-1`, numer wydania, podpis RSA SHA-256 z certyfikatu zainstalowanego APK, rozmiar i skrót SHA-256. Przy równym numerze pobiera wydanie tylko wtedy, gdy jego zawartość różni się od zainstalowanej, np. po wcześniejszej paczce testowej. Po pełnej weryfikacji zapisuje plik atomowo i sprawdza go ponownie przy odczycie. Niepełne pobranie pozostawia poprzednią kopię. Zapis znajduje się pod stałym lokalnym adresem WebView. Aktualizacje obejmują stronę gry, grafikę i archiwum. Zmiany kodu Androida, uprawnień lub adresów dozwolonych w WebView wymagają kolejnego APK.

### Przygotowanie publikacji

Generator wymaga Pythona z `cryptography` od wersji 36, prywatnego klucza RSA z pliku PKCS#12 użytego przy podpisaniu testowego APK i pliku z hasłem. Oba pliki trzymaj poza repozytorium i katalogiem publikacji. Poniższe polecenie dotyczy pakietu testowego `pl.akrobacjum.yatd.preview.qa1354`. Podaj wersję zgodną z treścią gry. Publiczny kanał przyjmie tylko nowszą wersję podpisaną tym samym kluczem. Własne kompilacje lokalne z innym identyfikatorem lub podpisem nie pobiorą gry z tego kanału.

```bash
python3 build.py --android --pack-archive
python3 android/sign_update.py --page android.html --version 0.37.3 \
  --package pl.akrobacjum.yatd.preview.qa1354 --out mobile \
  --keystore "$YATD_QA_KEY" --password-file "$YATD_QA_PASSWORD_FILE" \
  --alias yatd-preview
```

Na GitHub Pages umieść razem tylko oba pliki z katalogu `mobile`. Treść `game.dat` musi być identyczna bajt po bajcie z `android.html` i zmieścić się w 32 MiB. Rozmiar `update.txt` jest ograniczony do 4096 bajtów. Wersja ma postać trzech liczb od 0 do 999 bez zer wiodących.

## Testy na urządzeniu

1. W trybie samolotowym uruchom grę i przejdź pierwszą falę. Sprawdź zmianę języka i wibracje.
2. Przejdź do innej aplikacji w trakcie najazdu. Po powrocie sprawdź pauzę, dźwięk i możliwość wznowienia.
3. Na ekranie budowy ustaw pułapkę, zminimalizuj grę, zamknij ją i sprawdź zapis przy kolejnym uruchomieniu.
4. Sprawdź systemowy gest Wstecz oraz nawigację przyciskami. Wypróbuj mały ekran z wycięciem, tablet w poziomie i tryb podzielonego ekranu.
5. Powtórz test na starszym urządzeniu w późnej fali. Obserwuj liczbę klatek, temperaturę i zużycie pamięci.
6. W pełnej wersji włącz chmurę na koncie testowym i wczytaj zapis na drugim urządzeniu. Porównaj stan biura i bieżącej rozgrywki. Wróć do trybu samolotowego i sprawdź zapis lokalny.
7. Na koncie testowym sprawdź wyłączenie raportów, zamknij aplikację i potwierdź zachowanie ustawienia. W kontrolowanym teście z włączonymi raportami porównaj identyfikator przebiegu w Kronice i na Dysku.
8. Uruchom APK z grą starszą od podpisanej aktualizacji. Na ekranie startowym sprawdź pobranie i automatyczną zmianę wydania bez zamykania aplikacji. Powtórz próbę po włączeniu internetu na otwartym ekranie startowym i odczekaj minutę.
9. Na osobnej instalacji testowej rozpocznij najazd bez dostępu do sieci. Włącz internet i wróć do gry. Sprawdź, czy najazd można wznowić, a aktualizację uruchomić przyciskiem w biurze. Następnie zamknij aplikację i ponownie uruchom ją offline. Sprawdź numer wydania oraz zachowanie postępów.

## Pięciofalowe demo

```bash
python3 build.py --demo
bash android/build.sh --demo
adb install -r "android/out/Gloomheart Demo.apk"
```

Wersję demonstracyjną wyróżnia identyfikator `pl.akrobacjum.yatd.preview.demo`. Można zainstalować obie aplikacje obok siebie. Każda ma osobny magazyn danych. Demo nie zawiera skryptu aktualizacji ekranu startowego.

## Opcjonalny Android App Bundle

Aby dodatkowo zbudować i sprawdzić strukturę niepodpisanego pakietu, ustaw `BUNDLETOOL_JAR` na pełną ścieżkę do oficjalnego [bundletool 1.18.3](https://github.com/google/bundletool/releases/tag/1.18.3). Potrzebne jest też narzędzie unzip.

```bash
BUNDLETOOL_JAR=/opt/android/bundletool-all-1.18.3.jar bash android/build.sh
```

Skrypt tworzy `android/out/YATD-preview-unsigned.aab` z tym samym identyfikatorem i treścią co APK. Plik AAB służy wyłącznie do technicznej weryfikacji. Na telefonie instaluj APK.

## Wydanie sklepowe

Ten skrypt generuje testowy plik APK. Do publikacji w Google Play przygotuj osobny identyfikator, podpis wydawcy i numerację wersji. Przetestuj aktualizacje oraz migrację zapisu. Publiczne hasło klucza testowego nie nadaje się do wydania sklepowego. Nie umieszczaj kluczy w repozytorium.

## Testy automatyczne

Wymagają pakietu Playwright dla Pythona i przeglądarki Chromium. W razie potrzeby ustaw `CHROMIUM` na pełną ścieżkę do jej pliku wykonywalnego.

```bash
python3 android/check_apk.py "android/out/Gloomheart.apk"
python3 android/check_apk.py "android/out/Gloomheart Demo.apk"
python3 qa/android_telemetry.py "android/out/Gloomheart.apk"
python3 qa/archive_offline.py --apk "android/out/Gloomheart.apk"
python3 build.py --pack-archive
python3 android/check_suspend.py
python3 -B android/tests/test_sign_update.py -v
classes=$(mktemp -d)
javac -d "$classes" android/src/pl/akrobacjum/yatd/preview/{NetworkPolicy,MobileUpdate,TitlePage,TitleUpdates}.java android/tests/*.java
java -cp "$classes" pl.akrobacjum.yatd.preview.NetworkPolicyTest
java -cp "$classes" pl.akrobacjum.yatd.preview.MobileUpdateTest
java -cp "$classes" pl.akrobacjum.yatd.preview.TitleUpdatesTest
```

Testy Chromium korzystają z lokalnego adresu WebView i HTML wyjętego z APK. Ruch testów raportów jest przechwytywany lokalnie. Sprawdzają też zawartość archiwum i wznowienie najazdu. Osobne testy Pythona i Javy używają kluczy tymczasowych. Sprawdzają podpis, reguły sieciowe, aktualizowanie bez przerwania gry oraz odrzucanie starszych, błędnie podpisanych i uszkodzonych danych. Testy sterowania obejmują wznowienie gry, cykliczne kontrole, zbyt późne odpowiedzi, pracę bez sieci, zmianę języka i ładowanie w biurze. W celu sprawdzenia opublikowanej aktualizacji możesz przekazać do `MobileUpdateTest` dwa dodatkowe argumenty, czyli ścieżkę do publicznego certyfikatu APK i katalog `mobile`. Pełne działanie Androida sprawdź na telefonie.
