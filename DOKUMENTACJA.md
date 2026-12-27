# Dokumentacja aplikacji „Czas pracy”

Stan na 27.12.2026. Repozytorium jest publiczne: nie wpisuj tu godzin, kwot, kodu połączenia ani nazw firm.

## 1. Z czego się składa

| Plik | Rola |
|---|---|
| `index.html` | gotowa aplikacja (składana ze źródeł, nie edytuj ręcznie) |
| `sw.js`, `manifest.webmanifest`, `icon-*.png` | praca offline, ikona na telefonie |
| `skrypt-google.txt` | skrypt na prywatne konto Google: kopie i arkusz |
| `zrodla/core.js` | silnik: święta, czas pracy, płace |
| `zrodla/page.html` | wygląd i ekrany |
| `zrodla/sync.js` | kopia na Dysku i układ arkusza |
| `zrodla/test.js`, `zrodla/build.py` | testy i składanie `index.html` |

Zmiana kodu: popraw pliki w `zrodla`, potem `node zrodla/test.js` i `python3 zrodla/build.py` (wymaga pakietu Pillow), a na końcu wgraj zmiany do repozytorium. GitHub Pages opublikuje je po kilku minutach.

## 2. Ustalone zasady

**Czas pracy**
- Liczy się od faktycznego wejścia do faktycznego wyjścia, co do minuty. Bez planowego początku i bez odliczania przerw.
- W dzień roboczy nadgodziny to czas ponad 8 h. W soboty, niedziele i święta cały czas pracy.
- Zaokrąglana jest dopiero suma nadgodzin z miesiąca, do 0,5 h: poniżej 15 minut w dół, od 15 minut w górę. Różnica trafia do dni roboczych.
- Dzień krótszy niż 8 h nie zmniejsza nadgodzin z innych dni.
- Zmiana kończąca się po północy należy do dnia rozpoczęcia.

**Kwoty**
- Stawka godzinowa = netto z umowy ÷ wymiar godzin danego miesiąca.
- Mnożniki: dni robocze 1,5, soboty 2, niedziele i święta 2.
- Stały dodatek (np. za pranie odzieży) powiększa wypłatę, ale nie stawkę.
- Podatek w wypłacie tylko 12%. Dopłata za drugi próg jest pokazana osobno dla każdego miesiąca.
- Podwyżka to nowy wiersz w Ustawieniach z miesiącem obowiązywania. Starsze miesiące liczą się po starej stawce.

**Dni wolne**
- Święta ustawowe w Polsce, z Wigilią od 2025 r. Święto w sobotę obniża wymiar miesiąca o 8 h.

**Dane**
- Godziny i kwoty nigdy nie trafiają do repozytorium. Są w pamięci telefonu i na prywatnym Dysku Google.
- Nie ma importu z RCPonline: dostęp do API ma konto firmowe, a nie konto pracownika. Godziny wpisuje się ręcznie.

## 3. Gdzie są dane

- Telefon: `localStorage`, klucz `czas-pracy-v1` (`days`, `st`, `paid`, `inny`, `bak`). Połączenie z Dyskiem: `czas-pracy-dysk`.
- Dysk Google, folder „Czas pracy”: `kopia-najnowsza.json`, kopie dzienne (90 ostatnich), arkusz „zestawienie” i plik „POLACZENIE” z kodem.
- Dzień: `"RRRR-MM-DD": {"in":[["06:30","15:10"]]}`, opcjonalnie `h` (sama liczba godzin), `abs` (nieobecność), `off` (odebrany dzień wolny), `note`.
- Plik z samymi dniami: `{"typ":"dni","days":{…},"pensje":[…]}`. Dopisuje dni bez kasowania reszty.

Skrypt przyjmuje tylko żądania z poprawnym kluczem. Gdy dane na Dysku i w telefonie naprawdę się różnią, aplikacja pyta, które zostawić (identyczną treść i własne wcześniejsze zapisy rozpoznaje sama), a zastąpiona wersja zostaje w folderze.

## 4. Odtwarzanie

**Nowy telefon lub wyczyszczona pamięć**
1. Otwórz adres aplikacji i dodaj skrót na pulpit.
2. Na prywatnym koncie Google otwórz plik „POLACZENIE” i skopiuj komórkę B4.
3. W aplikacji: **Kopia > Połącz**.

**Skrypt Google nie działa**
1. Pobierz z Dysku `kopia-najnowsza.json`.
2. W aplikacji: **Kopia > Wczytaj kopię lub plik z godzinami**.
3. Skonfiguruj skrypt od nowa: **Kopia > Pierwsza konfiguracja**.

**Zniknęło repozytorium lub konto GitHub**
1. Załóż nowe repozytorium i wgraj pliki z kopii kodu (opis w `README.md`).
2. Włącz GitHub Pages. Adres będzie inny, więc dane przenieś kodem połączenia.

**Nowa wersja działa źle**
Na GitHubie otwórz **Commits**, wybierz wcześniejszą wersję i pobierz z niej `index.html`, a potem wgraj go ponownie.

## 5. Co roku

- Stawki są wpisane na lata 2025–2027. Na 2028 r. dopisz w `zrodla/core.js`, w stałej `PAR`, płacę minimalną i limit 30-krotności. Bez tego aplikacja użyje stawek z 2027 r. i pokaże ostrzeżenie.
- Sprawdź, czy nie zmieniły się: próg 120 000 zł, stawki podatku i składek, lista świąt.

## 6. Ograniczenia

- Wyliczenia są orientacyjne. Zakładają pełny etat, pracę od poniedziałku do piątku i miesięczny okres rozliczeniowy.
- Aplikacja nie ma własnego hasła. Chroni ją blokada telefonu.
- Kopia powstaje, gdy aplikacja jest otwarta i jest internet.
