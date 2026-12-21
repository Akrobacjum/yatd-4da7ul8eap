# Dungeon Overlord na Windows x64

Program uruchamia lokalną grę z `content/index.html` przez WebView2. Korzysta z wirtualnego adresu `https://yatd.example/index.html`, aby przenoszenie folderu gry nie zmieniało miejsca zapisu. Nie uruchamia serwera HTTP. Okno reaguje na F11 oraz Alt+Enter. Gdy traci fokus albo się zamyka, wywołuje funkcję gry `window.yatdSuspend()`, o ile jest dostępna. Gra powinna też okresowo zapisywać stan, bo system może przerwać zamykanie procesu.

## Uruchomienie

Rozpakuj cały ZIP i otwórz `YATD.exe`. Wersja testowa wymaga Windows 10 lub 11 x64, .NET Framework 4.8 i [Microsoft Edge WebView2 Runtime x64](https://developer.microsoft.com/microsoft-edge/webview2/). ZIP zawiera biblioteki SDK oraz loader. Środowisko uruchomieniowe jest instalowane w systemie. Do rozgrywki wystarczy tryb offline.

Dane należą do lokalnego użytkownika Windows. Pełna wersja używa `%LOCALAPPDATA%\\Akrobacjum\\YATD\\WebView2`, a demo korzysta z osobnego katalogu `%LOCALAPPDATA%\\Akrobacjum\\YATD-Demo\\WebView2`. Wersje testowe są niepodpisane. Nie ma w nich obsługi płatności ani logowania do Steam.

Domyślnie gra zapisuje postęp lokalnie. W pełnej wersji można włączyć chmurę. Każdy, kto zna identyfikator `Nick#1234`, może wczytać i zmienić ten zapis. W prototypie zachowaj swój identyfikator dla siebie. Połączenia gry są ograniczone do usługi zapisu. Program nie wysyła raportów z rozgrywki.

## Budowanie

Wykonaj polecenia w katalogu z głównym skryptem `build.py`. Potrzebny jest Python 3.12 lub nowszy. Pierwsze budowanie pobiera pakiety Microsoft z NuGet i sprawdza ich sumy SHA-256. Na Linux x64 skrypt pobiera również lokalny runtime kompilatora. Windows używa kompilatora z pakietu dla .NET Framework. Do osadzenia ikony w pliku EXE służy opcjonalny ImageMagick.

```sh
python build.py
python desktop/build.py
python build.py --demo
python desktop/build.py --page demo.html --out desktop/build/YATD-Demo
```

Powstaną dwa niezależne archiwa, `desktop/build/YATD-Windows.zip` i `desktop/build/YATD-Demo.zip`. Flaga kompilatora `DEMO` wynika z nazwy wejściowej `demo.html`. Przy aktualizacji zachowaj tę nazwę, aby profil dema pozostał osobny. Ograniczenia zawartości wynikają z właściwego pliku HTML.

## Kontrola przed wydaniem

Skrypt kompilacji sprawdza format PE32+ x64, integralność ZIP i zgodność pliku gry z wejściem. Test HTML można powtórzyć przez Playwright z Chromium. Zmienna środowiskowa `CHROMIUM` pozwala wskazać inny plik wykonywalny przeglądarki.

```sh
python desktop/check_payload.py desktop/build/YATD-Windows.zip
python desktop/check_payload.py desktop/build/YATD-Demo.zip
```

Ten test sprawdza wczytanie gry w trybie offline, dostępność płótna i przechowywanie danych na wirtualnej domenie w przeglądarce. Przed dystrybucją sprawdź też na Windows następujące zachowania.

1. Uruchomienie po rozpakowaniu do ścieżki ze spacjami i polskimi znakami.
2. Przełączanie pełnego ekranu, powrót do okna i skalowanie 125–150%.
3. Przejście do innego programu podczas najazdu, powrót, wznowienie i wyjście przez Alt+F4.
4. Wznowienie gry po przeniesieniu folderu instalacyjnego i działanie bez sieci.
5. Zapis w chmurze na koncie testowym i wczytanie go na drugim urządzeniu w pełnej wersji.
6. Niezależność zapisów pełnej gry oraz dema.
7. Uruchomienie przez klienta Steam na świeżej instalacji z właściwymi zależnościami oraz sprawdzenie nakładki.

## Przygotowanie podglądu SteamPipe

Skrypt korzysta z formatu opisanego w [dokumentacji Valve](https://partner.steamgames.com/doc/sdk/uploading). Po uzyskaniu identyfikatorów aplikacji i depotu można przygotować folder roboczy. Podstaw własne liczby w miejsce `APPID` i `DEPOTID`. Dla dema użyj przypisanych mu identyfikatorów.

```sh
python desktop/steam_preview.py desktop/build/YATD-Windows.zip desktop/build/SteamCheck --appid APPID --depot DEPOTID
```

Skrypt rozpakowuje wyłącznie przewidziane pliki gry, tworzy manifest SHA-256 i zapisuje plik VDF w folderze `scripts`. Wymaga nowego katalogu docelowego. Ustawienie `Preview 1` służy do sprawdzania mapowania. Skrypt nie uruchamia SteamCMD ani nie wysyła plików. Plikiem startowym w katalogu głównym depotu jest `YATD.exe`.

Do rzeczywistego wydania pozostają konfiguracja aplikacji i zależności na Steamworks, weryfikacja rzeczywistego depotu, testy na docelowych komputerach oraz osobna decyzja o dystrybucji. Archiwum nie zawiera identyfikatorów testowych ani poufnych danych konta.
