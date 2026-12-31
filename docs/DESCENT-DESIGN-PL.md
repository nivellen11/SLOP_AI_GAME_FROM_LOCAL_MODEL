# Emberlight • Pod zatopionym miastem

Projekt wyprawy dla Q70–Q100. Stan implementacji pokazuje [lista zadań](DESCENT.md).

**Obietnica dla gracza** — światło pozwala przeżyć walkę, odczytać ślady poprzednich
strażników i znaleźć drogę, której wcześniej nie było widać. Najciekawszy moment
następuje wtedy, gdy już widzisz schody w dół, ale po drugiej stronie muru słyszysz dzwon.

## Pierwsze dziesięć minut

To cele projektowe dla gotowej wyprawy. Gracz sam wybiera tempo.

| Moment | Co widzę i co robię |
|---|---|
| 0–30 s | Na dziedzińcu deszcz wpada do odsłoniętego zejścia. Idę schodami, kamera podąża za mną. Za łukiem widać regały wystające z wody. |
| 30–90 s | Skręcam ku ognisku albo ku zamkniętemu relikwiarzowi. Zanim wejdę, widzę, gdzie trzeba walczyć. Przez kratę dostrzegam niedostępną skrzynię. |
| 1–3 min | Po pierwszej walce wybieram dar. W odbiciu na wodzie widzę łuk, którego brakuje na ścianie. Światło wydobywa z kamienia napis. Decyduję, czy wydać 20 światła na przejście. |
| 3–6 min | Budzę dwa z trzech palenisk. Mogę wybrać łatwiejsze przejście, poszukać trzeciego dla dodatkowej nagrody albo otworzyć skrót do znanego miejsca. |
| 6–10 min | Widzę pierwszego strażnika i jego sposób walki. Za nim czeka schronienie, wybór specjalizacji i zejście w głąb. |

## Kształt świata

Nieskończony ciąg skończonych pięter. Każde piętro jest spójną przestrzenią,
po której chodzi się w obu kierunkach. Korytarze, przesmyki i skróty łączą
większe sale. Kamera jedzie z graczem. Między piętrami jest świadome,
jednokierunkowe zejście z ostrzeżeniem o pominiętych odkryciach już widocznych na mapie.

Przykład jednego piętra. Litery A, B i C oznaczają paleniska. Gracz wybiera dwa.

~~~text
                  A • Archiwum ── krata otwierana od środka ──┐
                  │                                           │
Wejście ── Rozwidlenie ── B • Kaplica ─────────────────── Brama ── Strażnik ── Schody
                  │             ╎                             │
                  │       ukryta krypta                       │
                  └────── C • Cysterna ───────────────────────┘
~~~

Najpierw losujemy zależności między miejscami, potem układamy pasujące fragmenty
architektury. Każda odnoga dostaje powód do odwiedzin, charakterystyczny obiekt
i czytelne ryzyko. Żadna obowiązkowa ścieżka nie wymaga sekretu, waluty, uniku
przez ścianę ani wcześniejszej śmierci. W jednym miejscu można bezpiecznie
uzupełnić światło nawet po wydaniu ostatniej jednostki.

**Rytm wyprawy.** W ruchu między walkami światło nie ucieka z czasem.
Presję tworzą koszt świadomych decyzji oraz walka. Wrogowie strzegą konkretnych
miejsc. Gotowa sala pozostaje pusta. Wracając po skarb, gracz widzi skutki
własnych działań. Pokonane starcia, otwarte skrytki i paleniska pozostają oznaczone.

## Sekrety uczą języka świata

| Ślad | Reguła | Zapłata i korzyść |
|---|---|---|
| Łuk widoczny wyłącznie w odbiciu | Podejdź z latarnią i potwierdź odsłonięcie | 20 światła za dostęp do krypty i fragmentu pamięci |
| Dzwony o różnych kształtach | Kolejność uderzeń pokazuje płaskorzeźba. Wyciszenie nie utrudnia rozwiązania | Czas i odnalezienie wskazówki za trwały skrót na piętrze |
| Napis ujawniający się przy gasnącym płomieniu | Zejdź do 25 światła lub mniej. Przy inskrypcji można dobrowolnie przygasić latarnię | Niska rezerwa przed walką w zamian za wybór reliktu |

Pierwsze odkrycie każdego rodzaju dopisuje regułę do atlasu. Na kolejnych
piętrach zmienia się położenie zagadki. Wiedza zdobyta przez gracza zachowuje wartość.
Losowanie innego koloru ścian nie wystarcza do stworzenia nowego miejsca.

## Jak rozwija się postać

1. **Po starciu** wybieram jeden z trzech istniejących darów. Rezultat widać
   od razu. Powroty do sali nie dają dodatkowych losowań.
2. **Po pierwszym strażniku** wybieram jedną specjalizację do końca wyprawy.
   Kartograf ujawnia przeznaczenie sąsiednich sal. Latarnik odzyskuje zdrowie
   za trzecie palenisko. Przemytnik może wymienić pierwszy dar na piętrze
   na nowy zestaw, oddając część światła. Każdy zmienia plan trasy lub wydatki.
3. **Po śmierci** zachowuję atlas, odkryte historie i odblokowane warianty
   początku wyprawy. Zaczynam od nowa bez darów i specjalizacji. Stary system
   Hearth zostaje w Classic. Wyprawa nie potrzebuje kolejnej waluty.
4. **Po trzecim strażniku** mogę wrócić z uratowanym płomieniem i wygrać
   albo zejść dalej. Kolejna taka decyzja co trzy piętra. Każdy cykl łączy
   poznane reguły w inny sposób. Zachowuję wpis o pokonaniu strażnika nawet
   po późniejszej śmierci. Zwycięstwo wymaga powrotu.

Niekończąca się wyprawa potrzebuje przerwy. Automatyczny zapis w schronieniu
pozwala wznowić grę na początku następnego piętra. Śmierć lub powrót kończą
aktywny zapis. Rekord głębokości jest osobny od wyniku areny.

## Dlaczego taki kierunek

- W czterech badaniach nad motywacją graczy Ryan, Rigby i Przybylski opisali
  m.in. związek autonomii i poczucia kompetencji z przyjemnością z gry.
  Stąd wybór dwóch palenisk i reguły, które można opanować.
  [The Motivational Pull of Video Games, 2006](https://selfdeterminationtheory.org/SDT/documents/2006_RyanRigbyPrzybylski_MandE.pdf)
- Kelsey Beachum omawia budowanie ciekawości poprzez opowieść i odkrywanie
  zależności w świecie. Stąd widok skarbu przed poznaniem drogi oraz atlas.
  [GDC, Sparking Curiosity-Driven Exploration, 2021](https://www.gdcvault.com/play/1027008)
- Joris Dormans opisuje rozdzielenie struktury zadania od układu przestrzeni.
  Stąd najpierw graf celów, potem fizyczne rozmieszczenie sal i test osiągalności.
  [Adventures in Level Design, 2010](https://www.pcgworkshop.com/archive/dormans2010adventures.pdf)

To przesłanki do projektu. Liczby, tempo i konkretne mechaniki są propozycją
dla Emberlight. W pierwszej próbie z człowiekiem warto sprawdzić, czy bez
podpowiedzi dostrzegł sekret, potrafi opisać wybraną trasę i sam chciał
sprawdzić jeszcze jedną odnogę. Wynik bota nie rozstrzyga tych pytań.
