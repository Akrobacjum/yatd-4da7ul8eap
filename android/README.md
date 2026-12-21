# Dungeon Overlord na Androidzie

Lokalne wydanie testowe ma identyfikator `pl.akrobacjum.yatd.preview`. Wymaga Androida 8.0 lub nowszego i aktualnego komponentu Android System WebView. Cała gra jest w APK i działa bez sieci. Aplikacja korzysta z wibracji. Pełna wersja ma też dostęp do internetu na potrzeby opcjonalnego zapisu w chmurze. Demo pozostaje bez uprawnienia do sieci. Aplikacja nie wysyła raportów z rozgrywki.

Zapis lokalny działa bez konfiguracji. Po włączeniu chmury każdy, kto zna identyfikator `Nick#1234`, może wczytać i zmienić ten zapis. W prototypie zachowaj swój identyfikator dla siebie.

## Budowanie

W katalogu głównym gry uruchom poniższe polecenia w systemie Linux albo w WSL. Potrzebujesz Pythona 3, JDK 17 lub 21, narzędzia zip, Android SDK Platform 36 i Android SDK Build Tools 36.0.0. Możesz zainstalować pakiety SDK przez Android Studio. Ustaw `ANDROID_HOME` na katalog SDK dla Linuksa.

```bash
python3 build.py
bash android/build.sh
adb install -r android/out/YATD-debug.apk
```

Ostatni krok jest opcjonalny. Wymaga Android SDK Platform Tools i połączonego urządzenia testowego z autoryzowanym debugowaniem USB. Możesz też skopiować APK na telefon i uruchomić instalację z menedżera plików.

Skrypt automatycznie tworzy klucz do lokalnych testów w `~/.android/yatd-preview.keystore`. Kolejne własne kompilacje używają tego samego klucza. Plik APK dostarczony razem ze źródłami ma odrębny podpis testowy. Android może odmówić aktualizacji na wersję podpisaną innym kluczem. Usunięcie aplikacji kasuje też lokalne zapisy. Zachowaj dane, zanim zdecydujesz się na reinstalację.

W środowisku zawierającym tylko JRE z narzędziem keytool można ustawić `ECJ_JAR` na ścieżkę do kompilatora Eclipse ECJ 3.40.0. Budowanie nie wymaga uruchomienia Gradle ani pobierania zależności.

## Testy na urządzeniu

1. W trybie samolotowym uruchom grę i przejdź pierwszą falę. Sprawdź zmianę języka i wibracje.
2. Przejdź do innej aplikacji w trakcie najazdu. Po powrocie sprawdź pauzę, dźwięk i możliwość wznowienia.
3. Na ekranie budowy ustaw pułapkę, zminimalizuj grę, zamknij ją i sprawdź zapis przy kolejnym uruchomieniu.
4. Sprawdź systemowy gest Wstecz oraz nawigację przyciskami. Wypróbuj mały ekran z wycięciem, tablet w poziomie i tryb podzielonego ekranu.
5. Powtórz test na starszym urządzeniu w późnej fali. Obserwuj liczbę klatek, temperaturę i zużycie pamięci.
6. W pełnej wersji włącz chmurę na koncie testowym i wczytaj zapis na drugim urządzeniu. Porównaj stan biura i bieżącej rozgrywki. Wróć do trybu samolotowego i sprawdź zapis lokalny.

## Pięciofalowe demo

```bash
python3 build.py --demo
bash android/build.sh --demo
adb install -r android/out/YATD-Demo-debug.apk
```

Wersję demonstracyjną wyróżnia identyfikator `pl.akrobacjum.yatd.preview.demo`. Można zainstalować obie aplikacje obok siebie. Każda ma osobny magazyn danych.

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
python3 android/check_apk.py android/out/YATD-debug.apk
python3 android/check_apk.py android/out/YATD-Demo-debug.apk
python3 android/check_suspend.py
```

Pierwszy skrypt testuje zawartość HTML z paczki APK w mobilnym Chromium, z wyłączoną siecią i z lokalnym adresem używanym przez WebView. Drugi sprawdza wznowienie kilku rodzajów najazdu i powrót do zapisu sprzed fali w razie uszkodzenia punktu kontrolnego. Działanie warstwy Androida trzeba zweryfikować osobno.
