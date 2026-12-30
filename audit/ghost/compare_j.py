"""Rebuild the Polish E/J summary in the same directory after both probes."""
import json
import sys
from pathlib import Path

root = Path(__file__).resolve().parent
sys.dont_write_bytecode = True
from pool_report import summarize

def read(name):
    return json.loads((root / (name + ".json")).read_text())

def fmt(x):
    return f"{x:.2f}".replace(".", ",")

def fields(rows):
    return {measure:sum(r["after"][measure] for r in rows) for measure in ("dead","fleeing","panic")}

def detail(rows):
    return " / ".join(map(str, fields(rows).values()))

def immediate(groups):
    return [dict(r,seed=s["seed"],wave=s["wave"],hero=s["party"][r["k"]])
            for s in groups["sets"] for r in s["rows"] if "after" in r]

def ratio(x, name):
    return x["after"]["fear"]/x["after"]["cap"] if name=="fear" else (x["before"]["hp"]-x["after"]["hp"])/x["before"]["max"]

def subset(rows,t):
    return [r for r in rows if r["t"]==t]

def maximum(rows,k):
    item=max(rows, key=lambda x: ratio(x,k))
    return fmt(100*ratio(item,k))+"%"

def group(name):
    pool,ghost=read("pool"+name),read(name.lower())
    assert pool["hash"]==ghost["hash"]
    assert len(pool["sets"])==12 and len(ghost["sets"])==6
    sig,report=summarize(pool)
    assert "error" not in report["skipped"]
    active=immediate(pool)
    valid = []
    walk = []
    for s in ghost["sets"]:
        assert not s["cards"] and not any(s["runes"].values())
        for r in s["rows"]:
            if r["mode"]=="walk":
                for e in r["events"]:
                    if e["kind"]=="fire":continue
                    a,b=e["before"],e["after"]
                    if (b["fleeing"] and not a["fleeing"]) or (b["dead"] and not a["dead"]):
                        walk.append(dict(seed=s["seed"],t=r["t"],at=e["at"],active=e["active"],
                                         hero=e["hero"],source=e["src"],before=a,after=b))
                continue
            assert r["before"]["fear"]==0 and r["before"]["hp"]==r["before"]["max"]
            assert r["casts"]==1 and not r.get("invocation") and r.get("check","auto")==r["mode"]
            valid.append(r)
    ghost_signature=[(s["seed"],s["party"],s["choices"]) for s in ghost["sets"]]
    return (sig,pool["protocol"],ghost_signature),report,active,valid,walk

E, J = group("E"),group("J")
assert E[0]==J[0]
assert [r['before'] for r in E[2]]==[r['before'] for r in J[2]]
assert [r['before'] for r in E[3]]==[r['before'] for r in J[3]]
report=J[1]
bones=read("bonesJ")
assert bones["hash"]==J[1]["hash"]
bone_rows=immediate(bones)
assert len(bone_rows)==36 and len(bones["sets"])==12
for row in bone_rows:
    assert row["t"]=="bones" and row["level"]==3 and row["branch"]=="B" and row["cost"]==47
    assert row["alias"]>0 and abs(row["book"]["left"]+row["alias"]-.5*row["after"]["cap"])<.0001
    assert not any(row["after"][k] for k in ("dead","fleeing","panic"))
a,b=E[2],J[2]
assert len(a)==len(b)==2546
subjects = sorted({r["t"] for r in a+b if r["after"]["dead"] or r["after"]["fleeing"]})
labels={r["t"]:r["name"] for r in report["rows"]}
md=["# Pierwsze trzy fale. Porównanie E i J","",
    f"Po jednym krytycznym użyciu w J odnotowano {fields(b)['dead']} zgonów, {fields(b)['fleeing']} ucieczek i {fields(b)['panic']} stanów paniki. W E odpowiednio {fields(a)['dead']}, {fields(a)['fleeing']} i {fields(a)['panic']}. Panika i ucieczka mogą dotyczyć tej samej postaci.","",
    "## Bezpośredni wynik jednego użycia","",
    "W tabelach podano kolejno zgony, ucieczki i paniki. Każdy bohater zaczynał z pełnym zdrowiem i bez strachu.","",
    "| Fala | Liczba prób na wersję | E | J | Największa utrata zdrowia w J | Największy strach w J |",
    "|---|---:|---:|---:|---:|---:|"]
for wave in [1,2,3]:
    x,y=([r for r in p if r["wave"]==wave] for p in (a,b))
    md.append(f'| {wave} | {len(y)} | {detail(x)} | {detail(y)} | {maximum(y,"hp")} | {maximum(y,"fear")} |')
md+=["","### Projekty, które wywołały zgon lub ucieczkę w którejkolwiek wersji","",
     "| Projekt | Próby na wersję | E | J | Największa utrata zdrowia w J | Największy strach w J |",
     "|---|---:|---:|---:|---:|---:|"]
for t in subjects:
    x,y=subset(a,t),subset(b,t)
    md.append(f'| {labels[t]} | {len(y)} | {detail(x)} | {detail(y)} | {maximum(y,"hp")} | {maximum(y,"fear")} |')
md+=["","## Duch i Oczy na drugiej fali","",
     "Oddzielna próba obejmuje sześć drużyn i 18 bohaterów. Każdej postaci odpowiada jedna próba na wariant użycia.",
     "","| Projekt | Użycie | E | J | Strach w E | Strach w J |","|---|---|---:|---:|---:|---:|"]
for t in ["ghost","eyes"]:
    for mode,name in [("auto","Automatyczne"),("ok","Draśnięcie"),("crit","Krytyczne")]:
        x,y=([r for r in subset(doc[3],t) if r["mode"]==mode] for doc in (E,J))
        assert len(x)==len(y)==18
        def fear_range(rows):
            vals=[r["after"]["fear"] for r in rows]
            return f"{fmt(min(vals))} do {fmt(max(vals))}"
        md.append(f'| {labels[t]} | {name} | {detail(x)} | {detail(y)} | {fear_range(x)} | {fear_range(y)} |')
md+=["","Przy zwykłym wejściu całej drużyny w automacie w wersji E dwoje bohaterów zaczęło uciekać pod wpływem aury Ducha po Wrzasku. W J w tym samym oknie nikt nie zaczął uciekać. Obserwacja trwała do ośmiu sekund po pierwszym użyciu i obejmowała po sześć wejść na każdy z dwóch projektów.",
     "","## Dodatkowa kontrola Kości III B w J","",
     "Na 12 drużynach z fal 1–3 sprawdzono 36 osobnych aktywacji. Gra pobrała łącznie po 47 E za budowę i oba ulepszenia. Grzechot (rattle) korzystał z tej samej puli strachu co Kości (bones). Najwyższy wynik wyniósł 50% limitu. Nikt nie zginął, nie uciekł ani nie wpadł w panikę.",
     "","## Interpretacja","",
     "Próg paniki wynosi 70% indywidualnego limitu strachu, a dla cechy coward 55%. Do ucieczki od strachu zasadniczo potrzeba pełnego limitu. Bohater może wcześniej użyć amuletu albo zareagować furią.",
     "",
     "Na falach 1–3 w nowej kampanii J pojedyncze źródło strachu związane z typem projektu ma malejący przyrost powyżej 35% limitu i pulę 50% odnawianą w sekundę. Dla pojedynczego trafienia potwora lub pułapki wzrost obrażeń zwalnia powyżej 65% maksymalnych PŻ i zbliża się do 85%. Kolejne uderzenia i inne źródła nadal mogą pokonać bohatera.",
     "","## Zakres i ograniczenia","",
     "W teście przekrojowym cztery ziarna losowania na każdą falę dały 12 drużyn, łącznie 38 bohaterów. Porównano te same miejsca, postacie, wyposażenie i stan początkowy. Każdą postać umieszczono pojedynczo w zasięgu badanego projektu I poziomu. W profilu startowym udostępniono projekty do budowy bez premii biura, kart, run, klimatu i specjalizacji pomieszczenia. Gra rozliczyła zakup i krytyczny wynik sprawdzianu w trybie klasycznym.",
     "",
     f"Sprawdzono {report['projects']} z 90 projektów. Liczy się stan bezpośrednio po rozstrzygnięciu, przed kolejnym krokiem symulacji. Pociski z opóźnieniem, obrażenia okresowe, kombinacje i ulepszenia wymagają osobnych prób. Wyniki nie wyznaczają szans w kampanii.",
     "",
     "* Bez trybu krytycznego w tej wersji pozostają "+", ".join(report["skipped"]["noCriticalMode"])+".",
     "* Na świeżym celu w tej konfiguracji nie udało się uruchomić "+", ".join(report["skipped"]["notTriggered"])+".",
     "","## Identyfikatory plików gry","",
     f"* E `{E[1]['hash']}`",f"* J `{J[1]['hash']}`",""]
(root/"przed-po.md").write_text("\n".join(md))
(root/"przed-po.json").write_text(json.dumps({tag:dict(pool=doc[1],walk=doc[4],bonesIIIB=bone_rows if tag=="J" else None) for tag,doc in [("E",E),("J",J)]},ensure_ascii=False))
print("\n".join(md[:34]))
