# Czas pracy

Prywatna ewidencja czasu pracy i orientacyjne wyliczenie wypłaty. Działa w przeglądarce, także bez internetu.
Dane są zapisywane w telefonie, a po włączeniu kopii także na prywatnym Dysku Google. Repozytorium zawiera sam kod.

Zasady liczenia, budowa i odtwarzanie: [DOKUMENTACJA.md](DOKUMENTACJA.md).

## Instalacja na GitHub Pages

1. Utwórz na GitHub nowe publiczne repozytorium `czas-pracy`.
2. Wybierz **Add file > Upload files** i wgraj wszystkie pliki z tego folderu bezpośrednio do repozytorium, bez podfolderu.
3. Otwórz **Settings > Pages**, w **Branch** wybierz `main` i `/ (root)`, zapisz.
4. Po chwili aplikacja będzie pod adresem `https://TWOJA-NAZWA.github.io/czas-pracy/`.

## Skrót na telefonie

- Android (Chrome): menu ⋮ > **Dodaj do ekranu głównego** > **Zainstaluj**.
- iPhone (Safari): **Udostępnij** > **Do ekranu początkowego**.

Najpierw dodaj skrót, a dopiero potem wpisuj dane. Na iPhonie aplikacja ze skrótu ma osobną pamięć.

## Automatyczna kopia na Dysku Google

Instrukcja jest w aplikacji: **Kopia > Pierwsza konfiguracja**. Skrypt `skrypt-google.txt` działa na koncie właściciela danych. Klucz powstaje dopiero po uruchomieniu funkcji `start` i nie ma go w repozytorium.

- Zapis następuje po każdej zmianie i przy pierwszym otwarciu aplikacji danego dnia.
- Na Dysku zostaje ostatnich 90 kopii.
- Odzyskanie danych: otwórz aplikację na nowym telefonie, wklej kod połączenia z pliku „POLACZENIE” i naciśnij **Połącz**.

## Jak liczy

- Wymiar czasu pracy: art. 130 Kodeksu pracy, pełny etat, poniedziałek–piątek, okres rozliczeniowy 1 miesiąc.
- Nadgodziny ze zlecenia: netto z umowy ÷ liczba godzin × mnożnik z Ustawień. Suma z miesiąca jest zaokrąglana do 0,5 h.
- Brutto z umowy o pracę jest odtwarzane z kwoty netto. Porównaj je z umową.
- L4: 80% podstawy z bieżącej pensji (nie ze średniej z 12 miesięcy), pierwsze 33 dni w roku jako wynagrodzenie chorobowe.
- Podatek w wypłacie liczony jest tylko stawką 12%. Dopłata za drugi próg (120 000 zł dochodu z obu umów) jest pokazana osobno, miesiąc po miesiącu.
- Stawki roczne: 2025, 2026 i 2027. Na kolejne lata trzeba je dopisać w `zrodla/core.js` (stała `PAR`).
- Nie uwzględnia ulg podatkowych (np. PIT-0), potrąceń komorniczych ani podwójnego dodatku za niedzielę według stanowiska PIP.

Wyliczenia są orientacyjne i nie zastępują listy płac.
