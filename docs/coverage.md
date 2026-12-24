# Audit pokrytí ANI-ADP (ZS 2026/27)

## Rozsah a výsledky

Podklad: export repozitáře NI-ADP ke dni 26. 11. 2026 (`a74ebca62b28499e7c5d64772b7621873d96de1b`) a dvě studentská svědectví z 16. 12. 2026. Oficiální [popis zkoušky](https://courses.fit.cvut.cz/NI-ADP/exam/index.html) a [hodnocení](https://courses.fit.cvut.cz/NI-ADP/classification/index.html) stanovují čtyři kategorie a minimum 30/60, nikoli pevnou váhu každého bloku ani časový limit. Model 9/13/18/20 vychází z prosincového reportu A (20 bodů praktické části přímo uvedeno); v B je 20 odvozeno z celkového maxima. Obě A/B jsou **autorské tréninkové rekonstrukce**, C–F původní varianty.

- 65 Markdown dokumentů v Materials, z toho 57 samostatných tematických článků a 8 navigačních přehledů; 61 základních atomárních témat po samostatném rozdělení SOLID. 23 GoF (5/7/11), 8 Non-GoF, 14 principů, 16 architektur a souvisejících. 5 doplňujících přednáškových témat a 1 příčné praktické téma = 67 tematických položek.
- 170 studijních otázek: 51 teorie, 19 analýz/refaktoringů, 37 srovnání, 46 praktických úloh, 17 diagramů. Dalších 42 jedinečných otázek pouze v šesti simulacích (celkem 212). 17 prioritizovaných konkrétních otázek.
- 521 explicitně označených dovedností (469 původně deklarovaných + 52 praktických zpřesnění), ke každé alespoň jedna dohledatelná karta. Toto je audit mapování kompetencí, **ne garance, že bylo vyčerpáno veškeré myslitelné učivo nebo budoucí zkoušky**.
- Aktuální Intro, Functional Patterns a Clean Code pokrývají další kompetence podle rozvrhu; API 2025 a Data Architectures 2024 jsou doplňkové. Úvod 2026, snímek 3, zdůrazňuje samostatné nastudování Materials; další přednáškové příklady nejsou garantované otázky. Starší MapReduce/HDFS/Autonomic/Space-based/Microkernel se nevkládají do standardních simulací. Není prokázáno vyčerpání všech externích odkazů a nahrávek.
- 11 dodaných PDF FIT Wiki, 3 historické snímky a 2 zprávy z roku 2026 = 16 podkladů. 190 doložených podpoložek: 151 přímo pokrytých, 4 související bez přesného znění, 18 archivních, 10 duplicit, 4 neúplné a 3 ústní. Všechny 26 podpoložky dvou prosincových reportů 2026 pokryty. Úplný uzavřený index FIT Wiki nebyl přístupný; nelze tvrdit, že byly přečteny všechny existující neveřejné stránky.
- 12 dříve schválených tréninkových PDF: 79 otázek, 235 rozpadnutých cílů, všechny mapované na nové výukové karty. Původní cvičné váhy nejsou nové oficiální váhy. Generované otázky nejsou empirické výskyty v prioritním žebříčku.

Historické zdroje, jejich jednotlivé podúlohy a související karty jsou dostupné v `data.js` (arrays `sources`, `audit` a `practiceLedger`) a v režimu Přehled a zdroje v aplikaci. Pouze parafráze, žádné původní snímky, neveřejné soubory ani osobní údaje. FIT Wiki: [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) (pokud není uvedeno jinak), vlastní původní tréninková zadání a vysvětlení.

## Matice témat a jednotlivých dovedností

Přímá vazba na ID skutečné studijní otázky. Formát `dovednost → karta/y`. Případná přídavná označení představují rozšíření aplikačního cvičení, nikoli nový oficiální článek.

### Single Responsibility Principle (SRP) (`pr-srp`)

principles / solid / core · [Materials · Single Responsibility Principle (SRP)](https://courses.fit.cvut.cz/NI-ADP/materials/design-principles/solid.html)

- `actor` → `pr-srp-01`, `pr-soc-02`
- `reason-to-change` → `pr-srp-01`
- `cohesion` → `pr-srp-01`

### Open/Closed Principle (OCP) (`pr-ocp`)

principles / solid / core · [Materials · Open/Closed Principle (OCP)](https://courses.fit.cvut.cz/NI-ADP/materials/design-principles/solid.html)

- `extension` → `pr-ocp-01`
- `stable-interface` → `pr-ocp-01`, `pr-ocp-02`
- `variation-point` → `pr-ocp-01`, `pr-ocp-02`
- `limits` → `pr-ocp-01`, `pr-ocp-02`

### Liskov Substitution Principle (LSP) (`pr-lsp`)

principles / solid / core · [Materials · Liskov Substitution Principle (LSP)](https://courses.fit.cvut.cz/NI-ADP/materials/design-principles/solid.html)

- `substitution` → `pr-lsp-01`, `pr-lsp-02`, `audit-data-marker-lsp`
- `contract` → `pr-lsp-01`, `pr-lsp-02`, `pr-lsp-03`, `pr-isp-02`
- `preconditions` → `pr-lsp-01`, `pr-lsp-02`, `pr-lsp-03`
- `postconditions` → `pr-lsp-01`, `pr-lsp-02`, `pr-lsp-03`
- `invariant` → `pr-lsp-01`

### Interface Segregation Principle (ISP) (`pr-isp`)

principles / solid / core · [Materials · Interface Segregation Principle (ISP)](https://courses.fit.cvut.cz/NI-ADP/materials/design-principles/solid.html)

- `client-role` → `pr-isp-01`, `pr-isp-02`
- `narrow-interface` → `pr-isp-01`, `pr-isp-02`
- `unused-method` → `pr-isp-01`, `pr-isp-02`

### Dependency Inversion Principle (DIP) (`pr-dip`)

principles / solid / core · [Materials · Dependency Inversion Principle (DIP)](https://courses.fit.cvut.cz/NI-ADP/materials/design-principles/solid.html)

- `policy` → `pr-dip-01`, `pr-dip-02`
- `abstraction` → `pr-dip-01`, `pr-dip-02`
- `dependency-direction` → `pr-dip-01`, `pr-dip-02`
- `injection` → `pr-dip-01`, `pr-dip-02`

### Don't Repeat Yourself (DRY) (`pr-dry`)

principles / general / core · [Materials · Don't Repeat Yourself (DRY)](https://courses.fit.cvut.cz/NI-ADP/materials/design-principles/dry.html)

- `knowledge` → `pr-dry-01`, `pr-dry-02`, `pr-soc-02`
- `duplication` → `pr-dry-01`
- `authoritative-source` → `pr-dry-01`, `pr-dry-02`, `pr-technical-debt-02`
- `false-duplication` → `pr-dry-01`, `pr-dry-02`

### Keep It Simple (KISS) (`pr-kiss`)

principles / general / core · [Materials · Keep It Simple (KISS)](https://courses.fit.cvut.cz/NI-ADP/materials/design-principles/kiss.html)

- `simplicity` → `pr-kiss-01`, `pr-apo-02`
- `essential-complexity` → `pr-kiss-01`
- `clarity` → `pr-kiss-01`

### You Aren't Gonna Need It (YAGNI) (`pr-yagni`)

principles / general / core · [Materials · You Aren't Gonna Need It (YAGNI)](https://courses.fit.cvut.cz/NI-ADP/materials/design-principles/yagni.html)

- `speculation` → `pr-yagni-01`, `pr-apo-02`
- `present-requirement` → `pr-yagni-01`
- `deferral` → `pr-yagni-01`

### Separation of Concerns (SoC) (`pr-soc`)

principles / general / core · [Materials · Separation of Concerns (SoC)](https://courses.fit.cvut.cz/NI-ADP/materials/design-principles/soc.html)

- `concerns` → `pr-soc-01`, `pr-soc-02`
- `boundaries` → `pr-soc-01`, `pr-soc-02`
- `layers` → `pr-soc-01`
- `feature` → `pr-soc-01`

### Law of Demeter (LoD) (`pr-lod`)

principles / general / core · [Materials · Law of Demeter (LoD)](https://courses.fit.cvut.cz/NI-ADP/materials/design-principles/lod.html)

- `collaborators` → `pr-lod-01`
- `coupling` → `pr-lod-01`
- `encapsulation` → `pr-lod-01`

### Avoid Premature Optimization (APO) (`pr-apo`)

principles / general / core · [Materials · Avoid Premature Optimization (APO)](https://courses.fit.cvut.cz/NI-ADP/materials/design-principles/apo.html)

- `measurement` → `pr-apo-01`, `pr-apo-02`
- `bottleneck` → `pr-apo-01`
- `regression` → `pr-apo-01`

### Boy Scout Rule (`pr-boy-scout`)

principles / general / core · [Materials · Boy Scout Rule](https://courses.fit.cvut.cz/NI-ADP/materials/design-principles/tbsr.html)

- `incremental-refactoring` → `pr-boy-scout-01`
- `scope` → `pr-boy-scout-01`
- `tests` → `pr-boy-scout-01`

### Principle of Least Astonishment (POLA) (`pr-pola`)

principles / general / core · [Materials · Principle of Least Astonishment (POLA)](https://courses.fit.cvut.cz/NI-ADP/materials/design-principles/pola.html)

- `expectations` → `pr-pola-01`
- `naming` → `pr-pola-01`
- `side-effects` → `pr-pola-01`

### Technický dluh (`pr-technical-debt`)

principles / general / core · [Materials · Technický dluh](https://courses.fit.cvut.cz/NI-ADP/materials/design-principles/tech-debt.html)

- `principal` → `pr-technical-debt-01`, `pr-technical-debt-02`
- `interest` → `pr-technical-debt-01`, `pr-technical-debt-02`
- `quadrants` → `pr-technical-debt-01`
- `intentional` → `pr-technical-debt-01`, `pr-technical-debt-02`
- `inadvertent` → `pr-technical-debt-01`

### Abstract Factory (`dp-abstract-factory`)

patterns / creational / core · [Materials · Abstract Factory](https://courses.fit.cvut.cz/NI-ADP/materials/design-patterns/creational-patterns/abstract-factory.html)

- `intent` → `dp-abstract-factory-01`
- `participants` → `dp-abstract-factory-01`, `dp-abstract-factory-03`
- `family` → `dp-abstract-factory-01`, `dp-abstract-factory-02`, `dp-builder-03`, `dp-factory-method-03`
- `compatibility` → `dp-abstract-factory-01`, `dp-abstract-factory-02`, `dp-abstract-factory-03`, `case-10`
- `creation` → `dp-abstract-factory-01`, `dp-abstract-factory-02`, `dp-abstract-factory-03`
- `extension` → `dp-abstract-factory-01`, `dp-abstract-factory-02`
- `tradeoffs` → `dp-abstract-factory-01`, `dp-abstract-factory-02`
- `relations` → `dp-abstract-factory-01`, `dp-abstract-factory-02`, `dp-abstract-factory-03`
- `product-families` → `case-10`

### Factory Method (`dp-factory-method`)

patterns / creational / core · [Materials · Factory Method](https://courses.fit.cvut.cz/NI-ADP/materials/design-patterns/creational-patterns/factory-method.html)

- `intent` → `dp-factory-method-01`
- `participants` → `dp-factory-method-01`, `dp-factory-method-02`, `dp-factory-method-04`
- `creation` → `dp-factory-method-01`, `dp-factory-method-02`, `dp-factory-method-03`
- `overriding` → `dp-factory-method-01`, `dp-factory-method-02`, `dp-factory-method-03`, `dp-factory-method-04`, `audit-is-a-vs-has-a`
- `reuse` → `dp-factory-method-01`, `dp-factory-method-02`
- `tradeoffs` → `dp-factory-method-01`, `dp-factory-method-02`
- `relations` → `dp-factory-method-01`, `dp-factory-method-02`, `dp-factory-method-03`, `dp-factory-method-04`
- `creator` → `case-03`
- `creation-hook` → `case-03`
- `factory-vs-switch` → `case-03`

### Builder (`dp-builder`)

patterns / creational / core · [Materials · Builder](https://courses.fit.cvut.cz/NI-ADP/materials/design-patterns/creational-patterns/builder.html)

- `intent` → `dp-builder-01`
- `participants` → `dp-builder-01`, `dp-builder-02`, `dp-builder-04`
- `steps` → `dp-builder-01`, `dp-builder-02`, `audit-xml-object-graph`
- `director` → `dp-builder-01`, `dp-builder-02`, `dp-builder-04`, `case-01`
- `representation` → `dp-builder-01`, `dp-builder-02`, `dp-builder-03`, `dp-builder-04`
- `result` → `dp-builder-01`, `dp-builder-02`, `dp-builder-03`, `dp-builder-04`
- `tradeoffs` → `dp-builder-01`, `dp-builder-02`
- `relations` → `dp-builder-01`, `dp-builder-02`, `dp-builder-03`
- `stepwise-construction` → `case-01`
- `invariants` → `case-01`

### Prototype (`dp-prototype`)

patterns / creational / core · [Materials · Prototype](https://courses.fit.cvut.cz/NI-ADP/materials/design-patterns/creational-patterns/prototype.html)

- `intent` → `dp-prototype-01`
- `participants` → `dp-prototype-01`
- `cloning` → `dp-prototype-01`, `dp-prototype-02`, `dp-prototype-03`
- `registry` → `dp-prototype-01`, `dp-prototype-02`, `case-02`
- `shallow-deep` → `dp-prototype-01`, `dp-prototype-02`, `dp-prototype-03`
- `cycles` → `dp-prototype-02`, `dp-prototype-03`
- `tradeoffs` → `dp-prototype-01`, `dp-prototype-02`, `dp-prototype-03`
- `relations` → `dp-prototype-02`
- `deep-vs-shallow` → `case-02`
- `identity` → `case-02`

### Singleton (`dp-singleton`)

patterns / creational / core · [Materials · Singleton](https://courses.fit.cvut.cz/NI-ADP/materials/design-patterns/creational-patterns/singleton.html)

- `intent` → `dp-singleton-01`
- `participants` → `dp-singleton-01`, `dp-singleton-03`
- `scope` → `dp-singleton-01`, `dp-singleton-03`
- `initialization` → `dp-singleton-01`, `dp-singleton-02`
- `concurrency` → `dp-singleton-01`, `dp-singleton-02`
- `testing` → `dp-singleton-01`, `dp-singleton-02`
- `tradeoffs` → `dp-singleton-01`, `dp-singleton-02`, `dp-singleton-03`
- `relations` → `dp-singleton-03`

### Adapter (`dp-adapter`)

patterns / structural / core · [FIT Courses · Adapter](https://courses.fit.cvut.cz/NI-ADP/materials/design-patterns/structural-patterns/adapter.html)

- `ucel` → `dp-adapter-01`
- `role-vztahy` → `dp-adapter-01`
- `prubeh` → `dp-adapter-01`
- `pouziti` → `dp-adapter-01`
- `kompromis` → `dp-adapter-01`
- `objektovy` → `dp-adapter-01`
- `tridni` → `dp-adapter-01`
- `prevod-kontraktu` → `dp-adapter-01`, `dp-adapter-02`, `audit-db-variation`
- `vs-fasada` → `dp-adapter-02`
- `object-adapter` → `case-11`
- `contract-conversion` → `case-11`

### Bridge (`dp-bridge`)

patterns / structural / core · [FIT Courses · Bridge](https://courses.fit.cvut.cz/NI-ADP/materials/design-patterns/structural-patterns/bridge.html)

- `ucel` → `dp-bridge-01`
- `role-vztahy` → `dp-bridge-01`
- `prubeh` → `dp-bridge-01`
- `pouziti` → `dp-bridge-01`
- `kompromis` → `dp-bridge-01`
- `dve-osy` → `dp-bridge-01`, `dp-bridge-02`, `audit-db-variation`
- `abstrakce-implementace` → `dp-bridge-01`
- `vs-strategy-adapter` → `dp-bridge-02`
- `two-dimensions` → `case-14`
- `bridge-vs-adapter` → `case-14`

### Composite (`dp-composite`)

patterns / structural / core · [FIT Courses · Composite](https://courses.fit.cvut.cz/NI-ADP/materials/design-patterns/structural-patterns/composite.html)

- `ucel` → `dp-composite-01`
- `role-vztahy` → `dp-composite-01`
- `prubeh` → `dp-composite-01`
- `pouziti` → `dp-composite-01`
- `kompromis` → `dp-composite-01`
- `cast-celek` → `dp-composite-01`, `dp-composite-02`, `audit-xml-object-graph`
- `rekurze` → `dp-composite-01`, `dp-composite-02`
- `bezpecnost-vs-transparentnost` → `dp-composite-01`

### Decorator (`dp-decorator`)

patterns / structural / core · [FIT Courses · Decorator](https://courses.fit.cvut.cz/NI-ADP/materials/design-patterns/structural-patterns/decorator.html)

- `ucel` → `dp-decorator-01`
- `role-vztahy` → `dp-decorator-01`
- `prubeh` → `dp-decorator-01`
- `pouziti` → `dp-decorator-01`
- `kompromis` → `dp-decorator-01`
- `obalovani` → `dp-decorator-01`, `dp-decorator-02`
- `poradi` → `dp-decorator-01`
- `vs-proxy-adapter` → `dp-decorator-02`
- `wrapping` → `case-13`
- `ordering` → `case-13`

### Facade (`dp-facade`)

patterns / structural / core · [FIT Courses · Facade](https://courses.fit.cvut.cz/NI-ADP/materials/design-patterns/structural-patterns/facade.html)

- `ucel` → `dp-facade-01`
- `role-vztahy` → `dp-facade-01`
- `prubeh` → `dp-facade-01`
- `pouziti` → `dp-facade-01`
- `kompromis` → `dp-facade-01`
- `vstup-subsystemu` → `dp-facade-01`, `dp-facade-02`
- `hranice-odpovednosti` → `dp-facade-01`, `dp-facade-02`
- `vs-adapter` → `dp-facade-02`
- `simplified-interface` → `case-04`
- `subsystem` → `case-04`
- `failure-path` → `case-04`

### Flyweight (`dp-flyweight`)

patterns / structural / core · [FIT Courses · Flyweight](https://courses.fit.cvut.cz/NI-ADP/materials/design-patterns/structural-patterns/flyweight.html)

- `ucel` → `dp-flyweight-01`
- `role-vztahy` → `dp-flyweight-01`
- `prubeh` → `dp-flyweight-01`
- `pouziti` → `dp-flyweight-01`
- `kompromis` → `dp-flyweight-01`
- `intrinsic-extrinsic` → `dp-flyweight-01`, `dp-flyweight-02`, `case-05`
- `nemennost` → `dp-flyweight-01`, `dp-flyweight-02`
- `tovarna-klic` → `dp-flyweight-01`, `dp-flyweight-02`
- `ulozeni-kontextu` → `dp-flyweight-01`, `dp-flyweight-02`
- `pamet-vykon` → `dp-flyweight-01`, `dp-flyweight-02`
- `immutability` → `case-05`
- `factory` → `case-05`

### Proxy (`dp-proxy`)

patterns / structural / core · [FIT Courses · Proxy](https://courses.fit.cvut.cz/NI-ADP/materials/design-patterns/structural-patterns/proxy.html)

- `ucel` → `dp-proxy-01`
- `role-vztahy` → `dp-proxy-01`
- `prubeh` → `dp-proxy-01`
- `pouziti` → `dp-proxy-01`
- `kompromis` → `dp-proxy-01`
- `virtual` → `dp-proxy-01`, `dp-proxy-02`
- `protection` → `dp-proxy-02`
- `remote` → `dp-proxy-02`
- `logging` → `dp-proxy-02`
- `cache` → `dp-proxy-02`
- `smart-reference` → `dp-proxy-02`
- `kontrakt` → `dp-proxy-01`, `dp-proxy-02`
- `access-control` → `case-21`
- `remote-proxy` → `case-21`
- `caching` → `case-21`

### Chain of Responsibility (`dp-chain-of-responsibility`)

patterns / behavioral / core · [FIT Courses · Chain of Responsibility](https://courses.fit.cvut.cz/NI-ADP/materials/design-patterns/behavioral-patterns/chain-of-responsibility.html)

- `ucel` → `dp-chain-of-responsibility-01`
- `role-vztahy` → `dp-chain-of-responsibility-01`
- `prubeh` → `dp-chain-of-responsibility-01`
- `pouziti` → `dp-chain-of-responsibility-01`
- `kompromis` → `dp-chain-of-responsibility-01`
- `naslednik` → `dp-chain-of-responsibility-01`, `dp-chain-of-responsibility-02`
- `poradi` → `dp-chain-of-responsibility-01`, `dp-chain-of-responsibility-02`
- `zastaveni` → `dp-chain-of-responsibility-01`, `dp-chain-of-responsibility-02`
- `neobslouzeny` → `dp-chain-of-responsibility-01`
- `vs-observer` → `dp-chain-of-responsibility-02`
- `delegation-chain` → `case-19`
- `end-of-chain` → `case-19`

### Command (`dp-command`)

patterns / behavioral / core · [FIT Courses · Command](https://courses.fit.cvut.cz/NI-ADP/materials/design-patterns/behavioral-patterns/command.html)

- `ucel` → `dp-command-01`
- `role-vztahy` → `dp-command-01`
- `prubeh` → `dp-command-01`
- `pouziti` → `dp-command-01`
- `kompromis` → `dp-command-01`
- `prikaz-jako-objekt` → `dp-command-01`, `dp-command-02`
- `invoker-receiver` → `dp-command-01`, `dp-command-02`
- `historie-undo` → `dp-command-01`, `dp-command-02`
- `fronta` → `dp-command-01`
- `vs-strategy` → `dp-command-01`

### Interpreter (`dp-interpreter`)

patterns / behavioral / core · [FIT Courses · Interpreter](https://courses.fit.cvut.cz/NI-ADP/materials/design-patterns/behavioral-patterns/interpreter.html)

- `ucel` → `dp-interpreter-01`
- `role-vztahy` → `dp-interpreter-01`
- `prubeh` → `dp-interpreter-01`
- `pouziti` → `dp-interpreter-01`
- `kompromis` → `dp-interpreter-01`
- `gramatika` → `dp-interpreter-01`
- `terminal-neterminal` → `dp-interpreter-01`, `dp-interpreter-02`
- `kontext` → `dp-interpreter-01`
- `ast` → `dp-interpreter-01`, `dp-interpreter-02`
- `vs-parser` → `dp-interpreter-01`, `dp-interpreter-02`

### Iterator (`dp-iterator`)

patterns / behavioral / core · [FIT Courses · Iterator](https://courses.fit.cvut.cz/NI-ADP/materials/design-patterns/behavioral-patterns/iterator.html)

- `ucel` → `dp-iterator-01`
- `role-vztahy` → `dp-iterator-01`
- `prubeh` → `dp-iterator-01`
- `pouziti` → `dp-iterator-01`
- `kompromis` → `dp-iterator-01`
- `stav-prechodu` → `dp-iterator-01`, `dp-iterator-02`
- `nezavisle-pruchody` → `dp-iterator-01`, `dp-iterator-02`
- `skryta-reprezentace` → `dp-iterator-01`
- `zmena-kolekce` → `dp-iterator-01`, `dp-iterator-02`
- `tree-composition` → `case-12`
- `external-traversal` → `case-12`

### Mediator (`dp-mediator`)

patterns / behavioral / core · [FIT Courses · Mediator](https://courses.fit.cvut.cz/NI-ADP/materials/design-patterns/behavioral-patterns/mediator.html)

- `ucel` → `dp-mediator-01`
- `role-vztahy` → `dp-mediator-01`
- `prubeh` → `dp-mediator-01`
- `pouziti` → `dp-mediator-01`
- `kompromis` → `dp-mediator-01`
- `koordinace` → `dp-mediator-01`, `dp-mediator-02`
- `kolega` → `dp-mediator-01`
- `vs-observer-fasada` → `dp-mediator-01`, `dp-mediator-02`
- `riziko-centralizace` → `dp-mediator-01`
- `interaction-coordination` → `case-20`
- `coupling` → `case-20`

### Memento (`dp-memento`)

patterns / behavioral / core · [FIT Courses · Memento](https://courses.fit.cvut.cz/NI-ADP/materials/design-patterns/behavioral-patterns/memento.html)

- `ucel` → `dp-memento-01`
- `role-vztahy` → `dp-memento-01`
- `prubeh` → `dp-memento-01`
- `pouziti` → `dp-memento-01`
- `kompromis` → `dp-memento-01`
- `snapshot` → `dp-memento-01`
- `originator-caretaker` → `dp-memento-01`
- `vnorena-trida` → `dp-memento-02`
- `uzke-rozhrani` → `dp-memento-02`
- `prisne-zapouzdreni` → `dp-memento-02`
- `obnova` → `dp-memento-01`, `dp-memento-02`
- `undo` → `case-15`
- `encapsulation` → `case-15`

### Observer (`dp-observer`)

patterns / behavioral / core · [FIT Courses · Observer](https://courses.fit.cvut.cz/NI-ADP/materials/design-patterns/behavioral-patterns/observer.html)

- `ucel` → `dp-observer-01`
- `role-vztahy` → `dp-observer-01`
- `prubeh` → `dp-observer-01`
- `pouziti` → `dp-observer-01`
- `kompromis` → `dp-observer-01`, `audit-observer-tradeoffs`
- `subscribe-unsubscribe` → `dp-observer-01`, `audit-observer-tradeoffs`
- `notifikace` → `dp-observer-01`, `dp-observer-02`, `audit-callbacks`, `audit-observer-tradeoffs`
- `push` → `dp-observer-02`
- `pull` → `dp-observer-02`
- `aspekt` → `dp-observer-02`
- `vs-pubsub` → `dp-observer-01`
- `push-pull` → `case-16`
- `selective-registration` → `case-16`

### State (`dp-state`)

patterns / behavioral / core · [FIT Courses · State](https://courses.fit.cvut.cz/NI-ADP/materials/design-patterns/behavioral-patterns/state.html)

- `ucel` → `dp-state-01`
- `role-vztahy` → `dp-state-01`
- `prubeh` → `dp-state-01`
- `pouziti` → `dp-state-01`
- `kompromis` → `dp-state-01`
- `prechody` → `dp-state-01`, `dp-state-02`
- `delegace` → `dp-state-01`
- `omezeni-operaci` → `dp-state-01`
- `vs-strategy` → `dp-state-01`, `dp-state-02`
- `state-transitions` → `case-18`
- `invalid-transition` → `case-18`

### Strategy (`dp-strategy`)

patterns / behavioral / core · [FIT Courses · Strategy](https://courses.fit.cvut.cz/NI-ADP/materials/design-patterns/behavioral-patterns/strategy.html)

- `ucel` → `dp-strategy-01`
- `role-vztahy` → `dp-strategy-01`
- `prubeh` → `dp-strategy-01`
- `pouziti` → `dp-strategy-01`
- `kompromis` → `dp-strategy-01`
- `rodina-algoritmu` → `dp-strategy-01`, `audit-db-variation`
- `kontext` → `dp-strategy-01`, `dp-strategy-02`
- `vyber-klientem` → `dp-strategy-01`, `dp-strategy-02`
- `kompozice` → `dp-strategy-01`, `dp-strategy-02`, `audit-is-a-vs-has-a`
- `vs-template-state` → `dp-strategy-01`
- `algorithm-selection` → `case-17`
- `state-vs-strategy` → `case-17`

### Template Method (`dp-template-method`)

patterns / behavioral / core · [FIT Courses · Template Method](https://courses.fit.cvut.cz/NI-ADP/materials/design-patterns/behavioral-patterns/template-method.html)

- `ucel` → `dp-template-method-01`
- `role-vztahy` → `dp-template-method-01`
- `prubeh` → `dp-template-method-01`
- `pouziti` → `dp-template-method-01`
- `kompromis` → `dp-template-method-01`
- `kostra` → `dp-template-method-01`, `dp-template-method-02`, `audit-is-a-vs-has-a`
- `krok-hook` → `dp-template-method-01`, `dp-template-method-02`
- `inverze-rizeni` → `dp-template-method-01`, `audit-callbacks`
- `vs-strategy` → `dp-template-method-01`, `dp-template-method-02`
- `template-hooks` → `case-22`
- `invariant-steps` → `case-22`

### Visitor (`dp-visitor`)

patterns / behavioral / core · [FIT Courses · Visitor](https://courses.fit.cvut.cz/NI-ADP/materials/design-patterns/behavioral-patterns/visitor.html)

- `ucel` → `dp-visitor-01`
- `role-vztahy` → `dp-visitor-01`
- `prubeh` → `dp-visitor-01`, `audit-visitor-cycles`
- `pouziti` → `dp-visitor-01`
- `kompromis` → `dp-visitor-01`
- `accept-visit` → `dp-visitor-01`, `dp-visitor-02`, `dp-visitor-03`
- `dvojity-dispatch` → `dp-visitor-01`, `dp-visitor-02`, `audit-visitor-cycles`
- `pretizeni-vs-prepsani` → `dp-visitor-02`
- `nova-operace` → `dp-visitor-01`, `dp-visitor-03`
- `novy-typ` → `dp-visitor-01`, `dp-visitor-03`
- `zapouzdreni` → `dp-visitor-01`, `dp-visitor-03`
- `double-dispatch` → `case-06`
- `adding-types-vs-operations` → `case-06`

### Dependency Injection (`dp-dependency-injection`)

patterns / non-gof-di-testing / core · [Materials · Dependency Injection](https://courses.fit.cvut.cz/NI-ADP/materials/design-patterns/non-gof-patterns/dependency-injection.html)

- `construction` → `dp-dependency-injection-01`
- `constructor` → `dp-dependency-injection-01`, `audit-port-test-subclass`
- `setter` → `dp-dependency-injection-01`
- `manual` → `dp-dependency-injection-01`, `dp-dependency-injection-02`
- `runtime` → `dp-dependency-injection-02`
- `compile` → `dp-dependency-injection-02`
- `scope` → `dp-dependency-injection-02`
- `test` → `dp-dependency-injection-01`

### Double-Checked Locking (`dp-double-checked-locking`)

patterns / non-gof-concurrency / core · [Materials · Double-Checked Locking](https://courses.fit.cvut.cz/NI-ADP/materials/design-patterns/non-gof-patterns/double-checked-locking.html)

- `fast-path` → `dp-double-checked-locking-01`
- `second-check` → `dp-double-checked-locking-01`
- `lock` → `dp-double-checked-locking-01`
- `publication` → `dp-double-checked-locking-01`

### Lazy Loading (`dp-lazy-loading`)

patterns / non-gof-creation-resource / core · [Materials · Lazy Loading](https://courses.fit.cvut.cz/NI-ADP/materials/design-patterns/non-gof-patterns/lazy-loading.html)

- `deferral` → `dp-lazy-loading-01`, `dp-lazy-loading-02`
- `initialization` → `dp-lazy-loading-01`
- `proxy` → `dp-lazy-loading-01`
- `ghost` → `dp-lazy-loading-01`, `dp-lazy-loading-02`
- `holder` → `dp-lazy-loading-01`, `dp-lazy-loading-02`
- `costs` → `dp-lazy-loading-01`, `dp-lazy-loading-02`
- `deferred-load` → `case-09`
- `concurrency` → `case-09`
- `failure-state` → `case-09`

### Marker Interface (`dp-marker-interface`)

patterns / non-gof-type-absence / core · [Materials · Marker Interface](https://courses.fit.cvut.cz/NI-ADP/materials/design-patterns/non-gof-patterns/marker-interface.html)

- `type` → `dp-marker-interface-01`, `dp-marker-interface-02`, `audit-data-marker-lsp`
- `capability` → `dp-marker-interface-01`, `dp-marker-interface-02`
- `examples` → `dp-marker-interface-01`
- `limitations` → `dp-marker-interface-01`, `dp-marker-interface-02`
- `marker` → `case-08`
- `type-vs-runtime-properties` → `case-08`

### Mock Object (`dp-mock-object`)

patterns / non-gof-di-testing / core · [Materials · Mock Object](https://courses.fit.cvut.cz/NI-ADP/materials/design-patterns/non-gof-patterns/mock-object.html)

- `isolation` → `dp-mock-object-01`
- `conditioning` → `dp-mock-object-01`, `audit-port-test-subclass`
- `verification` → `dp-mock-object-01`, `audit-port-test-subclass`
- `stub-fake` → `dp-mock-object-01`
- `cost` → `dp-mock-object-01`
- `constructor-injection` → `case-24`
- `test-doubles` → `case-24`

### Multiton (`dp-multiton`)

patterns / non-gof-creation-resource / core · [Materials · Multiton](https://courses.fit.cvut.cz/NI-ADP/materials/design-patterns/non-gof-patterns/multiton.html)

- `key` → `dp-multiton-01`, `dp-multiton-02`
- `unique` → `dp-multiton-01`, `dp-multiton-02`
- `registry` → `dp-multiton-01`, `dp-multiton-02`
- `lifecycle` → `dp-multiton-01`, `dp-multiton-02`
- `concurrent` → `dp-multiton-01`, `dp-multiton-02`
- `keyed-instances` → `case-07`
- `atomic-initialization` → `case-07`
- `scope` → `case-07`

### Null Object (`dp-null-object`)

patterns / non-gof-type-absence / core · [Materials · Null Object](https://courses.fit.cvut.cz/NI-ADP/materials/design-patterns/non-gof-patterns/null-object.html)

- `neutral` → `dp-null-object-01`, `dp-null-object-02`
- `interface` → `dp-null-object-01`, `dp-null-object-02`
- `substitutability` → `dp-null-object-01`, `dp-null-object-02`
- `singleton` → `dp-null-object-01`
- `error` → `dp-null-object-01`, `dp-null-object-02`

### Thread Pool (`dp-thread-pool`)

patterns / non-gof-concurrency / core · [Materials · Thread Pool](https://courses.fit.cvut.cz/NI-ADP/materials/design-patterns/non-gof-patterns/thread-pool.html)

- `queue` → `dp-thread-pool-01`, `dp-thread-pool-02`
- `reuse` → `dp-thread-pool-01`
- `sizing` → `dp-thread-pool-01`, `dp-thread-pool-02`, `case-23`
- `lifecycle` → `dp-thread-pool-01`
- `overload` → `dp-thread-pool-01`, `dp-thread-pool-02`
- `worker-pool` → `case-23`
- `bounded-queue` → `case-23`

### MVC (`ar-mvc`)

architecture / ui-layers / core · [Materials · MVC](https://courses.fit.cvut.cz/NI-ADP/materials/architectures/MVC.html)

- `roles` → `ar-mvc-01`
- `input` → `ar-mvc-01`
- `controller-refresh` → `ar-mvc-01`
- `model-notify` → `ar-mvc-01`
- `use` → `ar-mvc-01`
- `tradeoff` → `ar-mvc-01`

### MVP (`ar-mvp`)

architecture / ui-layers / core · [Materials · MVP](https://courses.fit.cvut.cz/NI-ADP/materials/architectures/MVP.html)

- `roles` → `ar-mvp-01`
- `view-contract` → `ar-mvp-01`
- `flow` → `ar-mvp-01`
- `passive` → `ar-mvp-01`
- `test` → `ar-mvp-01`
- `tradeoff` → `ar-mvp-01`

### MVVM (`ar-mvvm`)

architecture / ui-layers / core · [Materials · MVVM](https://courses.fit.cvut.cz/NI-ADP/materials/architectures/MVVM.html)

- `roles` → `ar-mvvm-01`, `ar-mvvm-02`
- `binding` → `ar-mvvm-01`, `ar-mvvm-02`
- `observable` → `ar-mvvm-01`, `ar-mvvm-02`
- `actions` → `ar-mvvm-01`, `ar-mvvm-02`
- `use` → `ar-mvvm-01`
- `limitations` → `ar-mvvm-01`, `ar-mvvm-02`

### Clean Architecture (`ar-clean-architecture`)

architecture / ui-layers / core · [Materials · Clean Architecture](https://courses.fit.cvut.cz/NI-ADP/materials/architectures/Clean-architecture.html)

- `entities` → `ar-clean-architecture-01`
- `use-cases` → `ar-clean-architecture-01`
- `adapters` → `ar-clean-architecture-01`
- `frameworks` → `ar-clean-architecture-01`
- `dependency-rule` → `ar-clean-architecture-01`, `ar-clean-architecture-02`
- `boundary` → `ar-clean-architecture-01`, `ar-clean-architecture-02`
- `dto` → `ar-clean-architecture-01`, `ar-clean-architecture-02`
- `test` → `ar-clean-architecture-01`, `ar-clean-architecture-02`

### Publish/Subscribe (`ar-publish-subscribe`)

architecture / integration-events / core · [Materials · Publish/Subscribe](https://courses.fit.cvut.cz/NI-ADP/materials/architectures/PublishSubscribe.html)

- `decoupling` → `ar-publish-subscribe-01`, `ar-publish-subscribe-03`, `audit-messaging-comparison`
- `topic` → `ar-publish-subscribe-01`, `ar-publish-subscribe-02`
- `content` → `ar-publish-subscribe-01`, `ar-publish-subscribe-02`
- `hybrid` → `ar-publish-subscribe-01`, `ar-publish-subscribe-02`
- `discovery` → `ar-publish-subscribe-01`
- `broker` → `ar-publish-subscribe-01`, `ar-publish-subscribe-03`
- `dds` → `ar-publish-subscribe-01`
- `registration` → `ar-publish-subscribe-02`
- `delivery` → `ar-publish-subscribe-01`, `ar-publish-subscribe-02`, `ar-publish-subscribe-03`
- `use` → `ar-publish-subscribe-01`, `ar-publish-subscribe-03`

### Event-Driven Architecture (`ar-event-driven-architecture`)

architecture / integration-events / core · [Materials · Event-Driven Architecture](https://courses.fit.cvut.cz/NI-ADP/materials/architectures/Event-driven-architecture.html)

- `fact` → `ar-event-driven-architecture-01`, `ar-event-driven-architecture-03`, `audit-messaging-comparison`
- `notification` → `ar-event-driven-architecture-01`, `ar-event-driven-architecture-03`
- `roles` → `ar-event-driven-architecture-01`, `ar-event-driven-architecture-02`, `ar-event-driven-architecture-03`
- `header` → `ar-event-driven-architecture-01`
- `payload` → `ar-event-driven-architecture-01`
- `mediator` → `ar-event-driven-architecture-02`
- `broker` → `ar-event-driven-architecture-02`
- `processing` → `ar-event-driven-architecture-03`
- `contract` → `ar-event-driven-architecture-01`
- `version` → `ar-event-driven-architecture-01`
- `transaction` → `ar-event-driven-architecture-01`, `ar-event-driven-architecture-02`

### Asynchronous Messaging (`ar-asynchronous-messaging`)

architecture / integration-events / core · [Materials · Asynchronous Messaging](https://courses.fit.cvut.cz/NI-ADP/materials/architectures/Asynchronous-messaging.html)

- `message` → `ar-asynchronous-messaging-01`
- `mom` → `ar-asynchronous-messaging-01`
- `queue` → `ar-asynchronous-messaging-01`, `audit-messaging-comparison`
- `topic` → `ar-asynchronous-messaging-01`
- `buffering` → `ar-asynchronous-messaging-01`
- `request-reply` → `ar-asynchronous-messaging-01`
- `pros-cons` → `ar-asynchronous-messaging-01`

### Reactive Programming (`ar-reactive-programming`)

architecture / related / core · [Materials · Reactive Programming](https://courses.fit.cvut.cz/NI-ADP/materials/Reactive-programming.html)

- `stream` → `ar-reactive-programming-01`
- `transformation` → `ar-reactive-programming-01`
- `propagation` → `ar-reactive-programming-01`
- `cold` → `ar-reactive-programming-01`
- `hot` → `ar-reactive-programming-01`, `ar-reactive-programming-02`
- `replay` → `ar-reactive-programming-01`, `ar-reactive-programming-02`
- `lifecycle` → `ar-reactive-programming-01`, `ar-reactive-programming-02`

### Rule-Based Architecture (`ar-rule-base`)

architecture / knowledge-rules / core · [Materials · Rule-Based Architecture](https://courses.fit.cvut.cz/NI-ADP/materials/architectures/Rule-Base.html)

- `knowledge-base` → `ar-rule-base-01`, `audit-rule-tradeoffs`
- `working-memory` → `ar-rule-base-01`, `ar-rule-base-02`, `audit-rule-tradeoffs`
- `match` → `ar-rule-base-01`, `ar-rule-base-02`
- `resolve` → `ar-rule-base-01`, `ar-rule-base-02`, `audit-rule-tradeoffs`
- `act` → `ar-rule-base-01`, `ar-rule-base-02`
- `halt` → `ar-rule-base-01`, `ar-rule-base-02`, `audit-rule-tradeoffs`
- `use` → `ar-rule-base-01`

### Blackboard (`ar-blackboard`)

architecture / knowledge-rules / core · [Materials · Blackboard](https://courses.fit.cvut.cz/NI-ADP/materials/architectures/Blackboard.html)

- `workspace` → `ar-blackboard-01`, `ar-blackboard-02`
- `knowledge-sources` → `ar-blackboard-01`, `ar-blackboard-02`
- `control` → `ar-blackboard-01`, `ar-blackboard-02`
- `hypotheses` → `ar-blackboard-01`
- `applicability` → `ar-blackboard-01`, `ar-blackboard-02`
- `tradeoff` → `ar-blackboard-01`

### Client–Server (`ar-client-server`)

architecture / distributed / core · [Materials · Client–Server](https://courses.fit.cvut.cz/NI-ADP/materials/architectures/Client-server.html)

- `roles` → `ar-client-server-01`
- `request-response` → `ar-client-server-01`
- `shared-service` → `ar-client-server-01`
- `scale` → `ar-client-server-01`
- `failure` → `ar-client-server-01`
- `use` → `ar-client-server-01`

### Peer-to-Peer (`ar-peer-to-peer`)

architecture / distributed / core · [Materials · Peer-to-Peer](https://courses.fit.cvut.cz/NI-ADP/materials/architectures/Peer-to-peer.html)

- `peer-roles` → `ar-peer-to-peer-01`
- `discovery` → `ar-peer-to-peer-01`
- `direct-share` → `ar-peer-to-peer-01`
- `redundancy` → `ar-peer-to-peer-01`
- `trust` → `ar-peer-to-peer-01`
- `churn` → `ar-peer-to-peer-01`
- `tradeoff` → `ar-peer-to-peer-01`

### Koordinátor a pracovníci (Master–Slave) (`ar-master-slave`)

architecture / distributed / core · [Materials · Koordinátor a pracovníci (Master–Slave)](https://courses.fit.cvut.cz/NI-ADP/materials/architectures/Master-slave.html)

- `controller` → `ar-master-slave-01`
- `partition` → `ar-master-slave-01`
- `protocol` → `ar-master-slave-01`
- `aggregation` → `ar-master-slave-01`
- `retry` → `ar-master-slave-01`
- `bottleneck` → `ar-master-slave-01`
- `replication` → `ar-master-slave-01`

### Pipe and Filter (`ar-pipe-and-filter`)

architecture / integration-events / core · [Materials · Pipe and Filter](https://courses.fit.cvut.cz/NI-ADP/materials/architectures/Pipe-and-filter.html)

- `filter` → `ar-pipe-and-filter-01`
- `pipe` → `ar-pipe-and-filter-01`
- `contract` → `ar-pipe-and-filter-01`
- `independence` → `ar-pipe-and-filter-01`
- `concurrency` → `ar-pipe-and-filter-01`
- `backpressure` → `ar-pipe-and-filter-01`
- `errors` → `ar-pipe-and-filter-01`
- `state` → `ar-pipe-and-filter-01`

### DevOps (`ar-devops`)

architecture / related / core · [Materials · DevOps](https://courses.fit.cvut.cz/NI-ADP/materials/architectures/DevOps.html)

- `culture` → `ar-devops-01`
- `planning` → `ar-devops-01`
- `integration` → `ar-devops-01`
- `testing` → `ar-devops-01`
- `delivery` → `ar-devops-01`
- `deployment` → `ar-devops-01`
- `monitoring` → `ar-devops-01`
- `feedback` → `ar-devops-01`

### Mobilní architektury (`ar-mobile-architectures`)

architecture / ui-layers / core · [Materials · Mobilní architektury](https://courses.fit.cvut.cz/NI-ADP/materials/architectures/Mobile-architectures.html)

- `android` → `ar-mobile-architectures-01`
- `ios` → `ar-mobile-architectures-01`
- `declarative` → `ar-mobile-architectures-01`
- `lifecycle` → `ar-mobile-architectures-01`
- `state` → `ar-mobile-architectures-01`
- `scope` → `ar-mobile-architectures-01`

### Základy návrhu a paradigmata (`ex-oop-design`)

additional / zaklady-navrhu / additional · [Intro 2026 · blok v aktuálním rozvrhu](https://courses.fit.cvut.cz/NI-ADP/lectures/NI-ADP-2026_-_00_-_Intro.pdf)

- `tradeoffs` → `ex-oop-design-01`, `ex-oop-design-03`, `audit-visitor-cycles`, `audit-module-dependencies`
- `polymorphism` → `ex-oop-design-03`, `audit-callbacks`
- `composition` → `ex-oop-design-02`, `ex-oop-design-03`, `audit-is-a-vs-has-a`
- `patterns` → `ex-oop-design-01`, `audit-xml-object-graph`
- `cohesion` → `ex-oop-design-02`
- `coupling` → `ex-oop-design-02`, `audit-module-dependencies`
- `maintainability` → `ex-oop-design-01`, `ex-oop-design-02`

### Funkcionální návrhové postupy (`ex-functional-programming`)

additional / funkcionalni-vzory / additional · [Functional Programming Patterns 2025 · téma v aktuálním rozvrhu](https://courses.fit.cvut.cz/NI-ADP/lectures/NI-ADP-2025_-_Functional_programming_patterns.pdf)

- `functions` → `ex-functional-programming-01`
- `purity` → `ex-functional-programming-01`, `ex-functional-programming-04`
- `fold` → `ex-functional-programming-02`, `ex-functional-programming-05`
- `composition` → `ex-functional-programming-01`, `ex-functional-programming-02`, `ex-functional-programming-03`
- `result` → `ex-functional-programming-03`
- `map` → `ex-functional-programming-03`, `ex-functional-programming-04`
- `flatmap` → `ex-functional-programming-03`, `ex-functional-programming-06`
- `functor` → `ex-functional-programming-04`
- `monoid` → `ex-functional-programming-02`, `ex-functional-programming-05`
- `monad` → `ex-functional-programming-06`
- `laws` → `ex-functional-programming-04`, `ex-functional-programming-05`, `ex-functional-programming-06`
- `effects` → `ex-functional-programming-05`, `ex-functional-programming-06`

### Čistý kód a testování (`ex-clean-code`)

additional / cisty-kod / additional · [Clean Code 2025 · téma v aktuálním rozvrhu](https://courses.fit.cvut.cz/NI-ADP/lectures/NI-ADP-2025_-_Clean_Code.pdf)

- `naming` → `ex-clean-code-01`
- `comments` → `ex-clean-code-01`
- `style` → `ex-clean-code-01`
- `functions` → `ex-clean-code-01`
- `encapsulation` → `ex-clean-code-04`
- `composition` → `ex-clean-code-03`, `ex-clean-code-04`
- `concurrency` → `ex-clean-code-04`
- `testing` → `ex-clean-code-02`, `ex-clean-code-03`
- `pyramid` → `ex-clean-code-02`
- `doubles` → `ex-clean-code-02`, `ex-clean-code-03`
- `refactoring` → `ex-clean-code-01`, `ex-clean-code-02`

### Návrh API (doplňková přednáška 2025) (`ex-api-design`)

additional / dalsi-prednasky / additional · [Designing Great APIs 2025 · doplněk, není samostatným blokem rozvrhu](https://courses.fit.cvut.cz/NI-ADP/lectures/NI-ADP_-_2025_-_Pavel_-_Bucek_-_Making_a_good_decisions_when_designing_APIs.pdf)

- `contract` → `ex-api-design-01`, `ex-api-design-02`, `ex-api-design-03`
- `spi` → `ex-api-design-01`
- `compatibility` → `ex-api-design-02`
- `metrics` → `ex-api-design-03`
- `slo` → `ex-api-design-03`
- `versioning` → `ex-api-design-02`

### Datové architektury (doplňková přednáška 2024) (`ex-data-architecture`)

additional / dalsi-prednasky / additional · [Data Architecture Evolution 2024 · doplněk, není samostatným blokem rozvrhu](https://courses.fit.cvut.cz/NI-ADP/lectures/2024_-_data-architectures.pdf)

- `etl` → `ex-data-architecture-01`
- `warehouse` → `ex-data-architecture-01`
- `mart` → `ex-data-architecture-01`
- `lake` → `ex-data-architecture-01`
- `consistency` → `ex-data-architecture-01`, `ex-data-architecture-02`
- `federation` → `ex-data-architecture-02`
- `metadata` → `ex-data-architecture-02`, `ex-data-architecture-03`
- `mesh` → `ex-data-architecture-03`
- `governance` → `ex-data-architecture-03`

### Návrh řešení a obhajoba (`case-pattern-selection`)

practice / design / core · [NI-ADP · praktická část písemné zkoušky](https://courses.fit.cvut.cz/NI-ADP/exam/index.html)

- `volba-vzoru` → `case-02`, `case-03`, `case-04`
- `role-a-vztahy` → `case-01`, `case-02`, `case-03`, `case-04`
- `prubeh-volani` → `case-01`, `case-02`, `case-03`, `case-04`
- `rozsiritelnost` → `case-03`
- `omezeni` → `case-01`, `case-02`, `case-03`, `case-04`

