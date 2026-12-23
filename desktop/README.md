# Gloomheart: Dungeon Roguelike na Windows x64

Program uruchamia grę przez WebView2. Podstawowe wydanie gry znajduje się w `content/index.html`. Korzysta z wirtualnego adresu `https://yatd.example/index.html`, aby przenoszenie folderu gry nie zmieniało miejsca zapisu. Nie uruchamia serwera HTTP. Gra otwiera się na pełnym ekranie. F11, Alt+Enter i przycisk w menu gry przełączają okno. Gdy traci fokus albo się zamyka, wywołuje funkcję gry `window.yatdSuspend()`, o ile jest dostępna. Gra powinna też okresowo zapisywać stan, bo system może przerwać zamykanie procesu.

## Uruchomienie

Uruchom `Gloomheart-Setup.exe`. Instalator nie wymaga uprawnień administratora. Kopiuje grę do `%LOCALAPPDATA%\Programs\Gloomheart`, dodaje skrót w menu Start i na pulpicie oraz wpis na liście aplikacji Windows. Zapisy z wcześniejszych wersji zostają. Plik nie jest podpisany, więc Windows może pokazać ostrzeżenie SmartScreen. Odinstalowanie pyta, czy usunąć też postępy, i domyślnie je zostawia.

Możesz też użyć przenośnej wersji. Rozpakuj `Gloomheart.zip` i w folderze `Gloomheart` otwórz `Gloomheart.exe`. Wersja testowa wymaga Windows 10 lub 11 x64, .NET Framework 4.8 i [Microsoft Edge WebView2 Runtime x64](https://developer.microsoft.com/microsoft-edge/webview2/). ZIP zawiera biblioteki SDK oraz loader. Środowisko uruchomieniowe jest instalowane w systemie. Do rozgrywki wystarczy tryb offline.

Dane należą do lokalnego użytkownika Windows. Pełna wersja używa `%LOCALAPPDATA%\Akrobacjum\YATD\WebView2`, a demo korzysta z osobnego katalogu `%LOCALAPPDATA%\Akrobacjum\YATD-Demo\WebView2`. Wersje testowe są niepodpisane. Nie ma w nich obsługi płatności ani logowania do Steam.

Na ekranie powitalnym pełnej wersji możesz zacząć grę albo wczytać postępy z innego urządzenia.

- Wybierz „Mam już zapis”, jeśli chcesz wrócić do gry zapisanej w chmurze. Podaj pełny tag gracza w formacie `Nick#1234`, kliknij „Pokaż zapis” i sprawdź podgląd przed wczytaniem.
- Jeśli zaczynasz od zera, wpisz nick i wybierz „Graj z chmurą” lub „Tylko lokalnie”. Przy zapisie lokalnym postęp zostaje na tym koncie Windows.
- Po ekranie nowości wybierz „Do biura”.

**Zachowaj pełny tag dla siebie.** W prototypie każdy, kto go zna, może wczytać i zmienić Twój zapis w chmurze.

W testowej wersji Windows raporty z rozgrywki są wysyłane tylko za zgodą gracza, który ma co najmniej 16 lat, tak samo jak na Androidzie i na stronie. Trafiają na Dysk Google twórcy bez nicku i identyfikatora urządzenia. Wyłączysz je przełącznikiem „Udostępnianie raportów testowych” w ustawieniach. To osobny wybór, niezależny od zapisu w chmurze. Kto wyłączył raporty wcześniej, ma je nadal wyłączone. Przy włączonych raportach po pierwszej rozgrywce możesz również przesłać odpowiedzi na pytania w ankiecie. Po wyłączeniu udostępniania gra usuwa kolejkę oczekujących raportów.

Pełna wersja korzysta z usługi zapisu oraz, przy włączonych raportach, z pliku `web_config.json` na GitHub Pages i odbiornika Google Apps Script. Okno gry blokuje nawigację do zewnętrznych stron. Demo działa bez dostępu do sieci.

## Aktualizacje

Zamknij starszą aplikację i uruchom nowy instalator albo rozpakuj nowy ZIP do osobnego katalogu. Otwórz grę na tym samym koncie Windows, aby zachować lokalny profil. Wymiana programu jest potrzebna do uzyskania funkcji odświeżania bez zamykania gry. Późniejsze wydania zawartości mogą pobierać się automatycznie.

Pełna aplikacja sprawdza aktualizacje przed pokazaniem przycisku „Start”, po powrocie do okna oraz co minutę, gdy pozostajesz na ekranie startowym. Podczas sprawdzania „Start” jest niedostępny. Nowe wydanie na ekranie startowym uruchamia się automatycznie. Jeśli wracasz do trwającej rozgrywki, możesz ją spokojnie dokończyć. W głównym widoku biura przycisk „Uruchom aktualizację” pozwala przejść do pobranego wydania bez zamykania aplikacji.

Jeżeli przy starcie nie ma połączenia, plik jest niepoprawny albo zabrakło miejsca na dysku, masz cztery sekundy na ponowienie próby. Potem otworzy się ostatnia sprawna kopia gry. Powód ostatniego nieudanego sprawdzenia trafia do pliku `%LOCALAPPDATA%\Akrobacjum\YATD\Updates\last-error.txt` na tym komputerze. W trakcie pracy aplikacji nieudana kontrola pozostawia bieżące wydanie.

Aplikacja pobiera `mobile/update.txt` z GitHub Pages. Gdy numer wydania jest wyższy albo równy, ale zawartość jest inna (np. zainstalowana jest wcześniejsza paczka testowa), program pobiera `mobile/game.dat` ze wspólnego kanału Androida i Windows. Sprawdza podpis wydania, rozmiar i sumę SHA-256 pobranego pliku. Zachowuje podpisane dane w `%LOCALAPPDATA%\Akrobacjum\YATD\Updates`. Przy uruchomieniu ponownie sprawdza lokalną kopię. W pamięci przełącza grę na obsługę raportów Windows, z zachowaniem wyboru gracza.

Aktualizacje obejmują zawartość gry, łącznie z archiwum. Zmiany w programie Windows, dołączonych bibliotekach lub osadzonym skrypcie `native/title-update.js` wymagają nowego instalatora lub ZIP. Dotyczy to też programów sprzed Beta 0.36.0, które łączyły się tylko przez TLS 1.0 i mogły zgłaszać brak połączenia. Demo korzysta wyłącznie z pliku lokalnego.

## Testy aktualizacji

W głównym katalogu projektu z zainstalowanym SDK .NET 8 uruchom poniższe polecenia.

```sh
dotnet run --project desktop/tests -- "$PWD/mobile"
dotnet run --project desktop/tests -- --live
```

Pierwszy test działa bez sieci. Jako drugi argument po ścieżce można przekazać katalog ze starszymi podpisanymi plikami, aby sprawdzić również podmianę wydania i zachowanie nowszej kopii. Drugi test pobiera publiczne wydanie z GitHub Pages. Oba używają katalogów tymczasowych. Testy obejmują też ponowienie po powrocie do okna, minutowy odstęp na ekranie startowym, przeładowanie strony i oczekiwanie na zgodę gracza w biurze.

## Budowanie

Wykonaj polecenia w katalogu z głównym skryptem `build.py`. Potrzebny jest Python 3.12 lub nowszy. Pierwsze budowanie pobiera pakiety Microsoft z NuGet i sprawdza ich sumy SHA-256. Na Linux x64 skrypt używa zainstalowanego `dotnet` albo pobiera lokalny runtime kompilatora. Windows używa kompilatora z pakietu dla .NET Framework. Do osadzenia ikony w pliku EXE służy opcjonalny ImageMagick. Instalator powstaje, gdy dostępne są ImageMagick i NSIS 3 (`makensis`).

```sh
python build.py --desktop --pack-archive
python desktop/build.py
python build.py --demo
python desktop/build.py --page demo.html --out "desktop/build/Gloomheart Demo"
```

Powstanie instalator `desktop/build/Gloomheart-Setup.exe` oraz dwa niezależne archiwa, `desktop/build/Gloomheart.zip` i `desktop/build/Gloomheart Demo.zip`. Domyślnym wejściem jest `desktop.html`. Tylko wariant z obsługą raportów dla Windows włącza w aplikacji flagę `DESKTOP_REPORTS`. Flaga kompilatora `DEMO` wynika z nazwy wejściowej `demo.html`. Przy aktualizacji zachowaj tę nazwę, aby profil dema pozostał osobny.

## Kontrola przed wydaniem

Skrypt kompilacji sprawdza format PE32+ x64, integralność ZIP i zgodność pliku gry z wejściem. Test HTML można powtórzyć przez Playwright z Chromium. Zmienna środowiskowa `CHROMIUM` pozwala wskazać inny plik wykonywalny przeglądarki.

```sh
python desktop/check_payload.py "desktop/build/Gloomheart.zip"
python desktop/check_payload.py "desktop/build/Gloomheart Demo.zip"
```

Ten test sprawdza wczytanie gry w trybie offline, dostępność płótna i przechowywanie danych na wirtualnej domenie w przeglądarce. Przed dystrybucją sprawdź też na Windows następujące zachowania.

1. Uruchomienie po rozpakowaniu do ścieżki ze spacjami i polskimi znakami.
2. Przełączanie pełnego ekranu, powrót do okna i skalowanie 125–150%.
3. Przejście do innego programu podczas najazdu, powrót, wznowienie i wyjście przez Alt+F4.
4. Wznowienie gry po przeniesieniu folderu instalacyjnego i działanie bez sieci.
5. Zapis w chmurze na koncie testowym i wczytanie go na drugim urządzeniu w pełnej wersji.
6. Niezależność zapisów pełnej gry oraz dema.
7. Sprawdzenie aktualizacji po minucie na ekranie startowym, powrocie do okna oraz podczas trwającej rozgrywki.
8. Uruchomienie przez klienta Steam na świeżej instalacji z właściwymi zależnościami oraz sprawdzenie nakładki.

## Przygotowanie podglądu SteamPipe

Skrypt korzysta z formatu opisanego w [dokumentacji Valve](https://partner.steamgames.com/doc/sdk/uploading). Po uzyskaniu identyfikatorów aplikacji i depotu można przygotować folder roboczy. Podstaw własne liczby w miejsce `APPID` i `DEPOTID`. Dla dema użyj przypisanych mu identyfikatorów.

```sh
python desktop/steam_preview.py "desktop/build/Gloomheart.zip" desktop/build/SteamCheck --appid APPID --depot DEPOTID
```

Skrypt rozpakowuje wyłącznie przewidziane pliki gry, tworzy manifest SHA-256 i zapisuje plik VDF w folderze `scripts`. Wymaga nowego katalogu docelowego. Ustawienie `Preview 1` służy do sprawdzania mapowania. Skrypt nie uruchamia SteamCMD ani nie wysyła plików. Plikiem startowym w katalogu głównym depotu jest `Gloomheart.exe`.

Do rzeczywistego wydania pozostają konfiguracja aplikacji i zależności na Steamworks, weryfikacja rzeczywistego depotu, testy na docelowych komputerach oraz osobna decyzja o dystrybucji. Archiwum nie zawiera identyfikatorów testowych ani poufnych danych konta.
