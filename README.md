# ani-adp-tester
Příprava na zkoušky ANI-ADP · FIT ČVUT · https://coldquite.github.io/ani-adp-tester/

Český statický trenér nové **písemné zkoušky**. Bez registrace, serverové databáze, externího AI či sestavení. Navazuje vzhledem a způsobem procvičování na ANI-SWE, ANI-KOP a ANI-NUR.

## Použití
- [Procvičování](https://coldquite.github.io/ani-adp-tester/#practice): dva režimy učení: Anki (splatné karty před novými, denní limit) a Všechny otázky náhodně (jedna promíchaná série všech vybraných karet, bez denního limitu a bez opakování do konce série). Oba ukládají jen výslovná hodnocení do stejného SRS; přeskočení není hodnocení. Výběr, režim a náhodná série jsou pouze v relaci aktuálního panelu a přežijí obnovení stránky. Stručný klíč, detail, diagramy a zdroje lze otevřít postupně. Jeden výběr kategorie (principy, GoF / Non-GoF, architektury), filtry podle tématu, rozsahu Courses, původu, historie a stavu pokroku. Původ rozlišuje AI rekonstrukci typu zadání z Discordu, AI adaptaci konkrétního staršího zadání (FIT Wiki/snímky), AI novou otázku podle doloženého tématu, podle Courses / Materials nebo podle přednášek mimo Materials. Všechny formulace a klíče jsou nové; historické doklady neznamenají doslovné znění.
- [Nejvyšší priorita](https://coldquite.github.io/ani-adp-tester/#priority): všech 170 studijních otázek seřazených podle autorského odhadu AI 1–10; počet doložených písemných variant s podobným zadáním, případně širším tématem. Známé duplikáty, ústní otázky a tréninkové rekonstrukce se nezapočítávají. Dvě varianty 4. 1. 2022 se počítají zvlášť. Nejde o statisticky vypočtenou pravděpodobnost ani shodu doslovného textu.
- [Praktické úlohy](https://coldquite.github.io/ani-adp-tester/#cases): samostatně zvolit vhodný vzor, navrhnout role, projít komunikaci a obhájit kompromisy; řešení až po odkrytí.
- [Písemné zkoušky](https://coldquite.github.io/ani-adp-tester/#exam): šest unikátních variant A–F, samostatné zadání a klíč, A4 PDF bez odpovědí. A/B rekonstruují okruhy ze dvou studentských hlášení 16. 12. 2026; C–F původní cvičné varianty.
- [Přehled a zdroje](https://coldquite.github.io/ani-adp-tester/#bank): všechny studijní otázky a dohledatelnost, nikoli skryté úlohy mock testů.
- [Můj pokrok](https://coldquite.github.io/ani-adp-tester/#progress): hodnocení po dnech a tématech, slabá místa, záložky a výsledky simulací. Export/import JSON.

170 studijních otázek + 42 úloh simulací, všechny 31 GoF a Non-GoF patterny a 67 tematických položek (61 základních atomárních témat, 5 doplňujících a 1 praktická příčná skupina). Viz [matice učiva](docs/coverage.md) a [historická dohledatelnost](docs/history.md).

**Oficiální zkouška max. 60, min. 30**; tréninkový model 9/13/18/20 je podle aktuálních reportů, ne závazné rozložení pro všechny termíny. Není stanovena doba v dostupné dokumentaci. Zkouška a celý předmět mají odlišné podmínky. Na webu se nehodnotí automaticky význam textu.

## Pokrok
Intervalová škála inspirovaná Anki, nikoli FSRS: Znovu 10 min, Těžké u nové karty 30 min, Dobré o krok, Snadné o dva kroky v řadě 1/3/7/14/30/60 dní. Denní limit nových karet lze změnit. Skóre simulací nerozhoduje o intervalech. Pokrok, koncepty a záložky se zapisují výhradně v prohlížeči do klíče `ani-adp:progress:v1`. Bez synchronizace mezi zařízeními; přenos přes JSON. Souběžné změny z více panelů se porovnávají s poslední uloženou verzí. Různé změny se sloučí; při konfliktu se novější uložená data nepřepíší a lze exportovat lokální kopii. V běžných prohlížečích se zápisy navíc serializují pomocí Web Locks. Bez Web Locks není načtení a zápis jednou atomickou operací, proto doporučujeme upravovat pokrok jen v jednom panelu. Mazání se netýká dalších trenérů na stejném originu.

## UX
Rozhraní soustředí otázku a odpověď, další informace zpřístupňuje postupně (viz [NN/g – Progressive Disclosure](https://www.nngroup.com/articles/progressive-disclosure/) a [GOV.UK – Details](https://design-system.service.gov.uk/components/details/)). Ovládací prvky, viditelnost fokusu a úzký layout vycházejí z [W3C – Target Size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum) a [Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow). Nejde o formální audit shody s WCAG.

## Vývoj a kontrola
- `index.html`, `style.css`, `model.js`, `app.js`, `data.js`: statická aplikace, spuštění přímo nebo pomocí lokálního HTTP serveru.
- `node tests/check.cjs`: kontroly konzistence banku, úplnosti témat a dovedností, opakování, exportu/importu a přesných bodů.
- `python3 tools/generate-pdfs.py`: obnoví pouze šest souborů zadání `pdf/ani-adp-mock-*.pdf` (vyžaduje ReportLab a fonty DejaVu Sans). Klíč lze tisknout zvlášť po odevzdání ve webové simulaci; nejsou distribuovány s zadáním.
- GitHub Actions nasazuje statický obsah na GitHub Pages z `main` po úspěšných kontrolách.

## Zdroje
Oficiální [Materials](https://courses.fit.cvut.cz/NI-ADP/materials/index.html) (archiv 26. 11. 2026), [zkouška](https://courses.fit.cvut.cz/NI-ADP/exam/index.html), [hodnocení](https://courses.fit.cvut.cz/NI-ADP/classification/index.html), [Refactoring.Guru](https://refactoring.guru/design-patterns/catalog) a další primární odborné zdroje jsou uvedeny u jednotlivých otázek. Hlavní rozsah je složka Courses / Materials. Samostatnou doplňkovou část tvoří přednášky Courses mimo Materials: aktuální výuka (Intro, funkcionální vzory, Clean Code) a starší PDF (API a datové architektury). Externí odborné zdroje vysvětlují vybraná témata, nikoli nové povinné učivo. Studentské zprávy FIT Wiki slouží jako evidence témat, nikoli záruka přesného znění (CC BY-NC-SA 4.0, není-li uvedeno jinak). Soukromé obrázky a původní materiály z uzavřených systémů nejsou v repozitáři. Pro původní zdroje může být třeba přihlášení FIT.
