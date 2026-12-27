"""
Saca de datos abiertos los destinos y lo que hay que ver en ellos, para la pantalla /planifica. Se lanza a mano:
  python3 scripts/planifica-sitios.py <carpeta con places.parquet, names.parquet y wv.parquet> <carpeta de salida>
y después scripts/planifica-sitios.mjs, que lo reparte en archivos pequeños.

Fuentes, en huggingface.co/datasets/yuiseki:
- wikidata-gazetteer (31/08/2026), CC0: nombres, coordenadas, clase y en cuántas Wikipedias sale cada lugar.
- wikivoyage-geotagged 20260901.en, CC BY-SA 4.0: qué lugares tienen guía y cuáles se citan en ella. No se copia ningún texto.
"""
import csv
import re
import sys
from collections import Counter, defaultdict
from math import cos, hypot, radians

import duckdb

entrada, salida = sys.argv[1:3]
c = duckdb.connect()
c.execute("set memory_limit='10GB'")

CLASES = {
    'playa': 'Q40080',
    'museo': 'Q33506 Q207694 Q17431399 Q1970365 Q3329412 Q2772772 Q16735822 Q2190251 Q787934 Q2398990 Q1595639 Q18704634 Q2087181 Q575727 Q588140 Q10624527 Q3196771 Q28737012 Q1497649 Q24699794',
    'templo': 'Q16970 Q120560 Q2977 Q56242215 Q56242250 Q2031836 Q32815 Q44613 Q5393308 Q842402 Q44539 Q34627 Q160742 Q317557 Q200614 Q55876909 Q1088552 Q54074585 Q1128397 Q2742167 Q1701174 Q845945 Q199451 Q108325 Q163687 Q697295 Q2736554 Q16830604',
    'ruinas': 'Q839954 Q109607 Q267596 Q867143 Q16887380 Q200141 Q88205 Q15661340 Q22698265 Q18142953',
    'mercado': 'Q132510 Q2080521 Q37654 Q330284 Q219760',
    'mirador': 'Q11166728 Q6017969 Q1440300 Q54050 Q6017969',
    'ocio': 'Q43501 Q194195 Q2416723 Q2281788 Q142031 Q863454 Q14092',
    'parque': 'Q22698 Q22746 Q167346 Q1107656 Q112132527',
    'naturaleza': 'Q46169 Q34038 Q35509 Q2232001 Q23397 Q8502 Q8072 Q169358 Q212057 Q150784 Q187971 Q39816 Q35666 Q45776 Q107679 Q185113 Q191992 Q179049 Q473972 Q954501 Q124714 Q177380 Q18618819 Q207326 Q6974775 Q393259 Q23442 Q207524 Q8514 Q631305',
    'monumento': 'Q143912 Q23413 Q16560 Q751876 Q57831 Q1785071 Q92026 Q17715832 Q2319498 Q4989906 Q12518 Q82117 Q179700 Q860861 Q1779653 Q853854 Q24354 Q153562 Q162875 Q3950 Q16884952 Q11303 Q39715 Q483453 Q1343246 Q57821 Q39614 Q7075 Q1060829 Q1497375 Q5003624 Q570116 Q811165 Q1081138 Q210272 Q15135589 Q91312 Q88291 Q15848826 Q1378975',
    'puente': 'Q12280 Q1068842 Q158438 Q12570 Q537127 Q12042110 Q1429218',
    'plaza': 'Q174782 Q369730 Q83620 Q79007 Q21000333',
    'barrio': 'Q123705 Q1229454 Q252916 Q75135432 Q3032114 Q2983893 Q2755753 Q5327369 Q20856087 Q15243209 Q676050',
}
c.execute('create table clase(k varchar, clase varchar, orden int)')
c.executemany('insert into clase values (?,?,?)', [(k, n, i) for i, (n, ks) in enumerate(CLASES.items()) for k in ks.split()])
# Lo que ya no está en pie, o no es un sitio al que ir.
FUERA = "['Q19860854','Q178561','Q188055','Q3024240','Q34770','Q1288568','Q55488','Q928830','Q1248784','Q94993988','Q644371','Q152081','Q15893266','Q28640','Q74047','Q8717','Q1154710']"

c.execute(f"""create table nes as select qid, max(name) filter(lang='es') es, max(name) filter(lang='en') en, max(name) filter(lang='mul') mul
  from '{entrada}/names.parquet' where kind='label' and lang in ('es','en','mul') group by qid""")
c.execute(f"""create table p as select p.qid, lat, lon, parent, located_in, instance_of io, area, population pop, sitelinks sl, es, coalesce(en, mul) en
  from '{entrada}/places.parquet' p left join nes using(qid) where lat is not null and sitelinks >= 3""")
c.execute(f"create table wv as select qid, title, lat, lon, length(text) largo, text from '{entrada}/wv.parquet'")

# ── Lo que hay que ver: tiene clase conocida y, o lo cita la guía de la zona, o es famoso de verdad ──
c.execute(f"""create table s as select p.qid, lat, lon, sl, coalesce(es, en) nombre, es, en, area, arg_min(clase.clase, orden) clase
  from (select *, unnest(io) k from p where sl >= 4 and coalesce(es, en) is not null and not list_has_any(io, {FUERA})) p join clase using(k)
  group by all""".replace('group by all', 'group by p.qid, lat, lon, sl, es, en, area'))
c.execute("""create table cita as
  with x as (select qid, en, es, floor(lat*4) a, floor(lon*4) b from s where length(coalesce(en, es)) >= 5),
       v9 as (select title, text, largo, floor(lat*4)+i.x ca, floor(lon*4)+j.x cb from (select *, case when regexp_matches(text, '\n(Cities|Towns|Towns and villages|Cities and towns)\n') then 4 else 1 end alcance from wv) wv,
         (select unnest(range(-4, 5)) x) i, (select unnest(range(-4, 5)) x) j where abs(i.x) <= alcance and abs(j.x) <= alcance)
  select x.qid, count(*) n, max(largo) largo from x join v9 on x.a=v9.ca and x.b=v9.cb
  where strpos(v9.text, x.en) > 0 or (x.es is not null and length(x.es) >= 7 and strpos(v9.text, x.es) > 0) group by x.qid""")
c.execute("""create table ver as select s.*, coalesce(n, 0) citas, ln(sl) + case when n > 0 then 1.1 else 0 end puntos from s left join cita using(qid)
  where case when clase in ('barrio') then n > 0 and sl >= 8
             when clase in ('naturaleza','monumento','plaza','mirador','puente') then (n > 0 and sl >= 5) or sl >= 30
             else n > 0 or sl >= 14 end
    and not (clase = 'naturaleza' and coalesce(area, 0) > 20000)""")
c.execute(f"""copy (select * from (select qid, nombre, round(lat,4) lat, round(lon,4) lon, clase, sl, citas,
    row_number() over (partition by floor(lat*10), floor(lon*10) order by puntos desc) r from ver) where r <= 70 order by qid)
  to '{salida}/ver.csv' (header)""")

# ── Destinos: todo lo que tiene guía en Wikivoyage ──
c.execute("""create table d as select wv.qid, wv.lat, wv.lon, case when p.es ilike '%de ' || wv.title and p.es like 'Provincia%' then wv.title else coalesce(p.es, p.en, wv.title) end nombre, p.es is not null hay_es, sl, largo, area, pop, title,
    regexp_matches(text, '\\n(Cities|Regions|Towns|Towns and villages|Cities and towns|Other destinations|Islands)\\n') zona,
    list_has_any(io, ['Q6256','Q3624078','Q15239622','Q161243']) pais,
    list_has_any(io, ['Q1248784','Q644371','Q94993988']) aeropuerto,
    (length(text) - length(regexp_replace(lower(text), '(beach|surf|snorkel|diving|swim)', '', 'g'))) / 5.0 playa,
    (length(text) - length(regexp_replace(lower(text), '(hike|hiking|trail|waterfall|mountain|national park|wildlife|volcano|forest)', '', 'g'))) / 6.5 naturaleza,
    (length(text) - length(regexp_replace(lower(text), '(museum|church|cathedral|temple|castle|palace|mosque|monument|gallery|ruins|old town|unesco)', '', 'g'))) / 6.5 cultura
  from wv join p using(qid)""")
# Las regiones a las que pertenece cada uno, subiendo por la división administrativa.
c.execute("""create table sube as with recursive r as (
    select d.qid, unnest(located_in) padre, 1 n from d join p using(qid)
    union select r.qid, u.padre, n+1 from r join (select qid, unnest(located_in) padre from p) u on u.qid=r.padre where n < 6)
  select r.qid, list(distinct r.padre) padres from r join d on d.qid=r.padre where d.zona and not d.pais group by r.qid""")
c.execute(f"""copy (select d.qid, nombre, round(lat,4) lat, round(lon,4) lon, sl, largo, coalesce(area,0) area, coalesce(pop,0) pop, zona::int zona, pais::int pais,
    round(playa,1) playa, round(naturaleza,1) naturaleza, round(cultura,1) cultura, array_to_string(coalesce(padres,[]),' ') padres, title
  from d left join sube using(qid) where not coalesce(aeropuerto,false) order by qid) to '{salida}/destinos.csv' (header)""")

# ── Cuánto se nombra cada destino en las demás guías: lo que de verdad visita la gente ──
donde = defaultdict(list)
for qid, title, lat, lon in c.execute('select qid, title, lat, lon from d where not pais').fetchall():
    if '/' not in title: donde[re.sub(r' \(.*\)$', '', title)].append((qid, title, lat, lon))
largos = max(len(t.split()) for t in donde)
guias, en_pais = Counter(), []
for title, lat, lon, pais, text in c.execute('select wv.title, wv.lat, wv.lon, coalesce(d.pais, false), text from wv left join d using(qid)').fetchall():
    veces = Counter()
    # Sin los apartados de cómo llegar: ahí mandan los nudos de transporte, no los sitios que apetece ver.
    text = re.sub(r'\nGet (?:in|around)\n.*?(?=\n(?:See|Do|Talk|Buy|Eat|Itineraries|Go next)\n)', '\n', text, flags=re.S)
    for trozo in re.split(r'[^\w\s\'’.-]|\n|\. ', text):
        p = trozo.split()
        i = 0
        while i < len(p):
            paso = 1
            if p[i][0].isupper():
                for n in range(min(largos, len(p) - i), 0, -1):
                    t = ' '.join(p[i:i + n]).rstrip('.')
                    t = t if t in donde else re.sub(r"['’]s$", '', t)
                    if t in donde: veces[t] += 1; paso = n; break
            i += paso
    for t, n in veces.items():
        for qid, suyo, la, lo in donde[t]:
            if suyo == title: continue
            if pais: en_pais.append((title, qid, n))
            elif hypot(la - lat, (lo - lon) * cos(radians(la))) * 111 < 500: guias[qid] += 1
with open(f'{salida}/citas.csv', 'w', newline='') as f:
    w = csv.writer(f, lineterminator='\n'); w.writerow(['pais', 'qid', 'n']); w.writerows([('', q, n) for q, n in guias.items()] + en_pais)

print('ver', c.execute('select clase, count(*) from ver group by 1 order by 2 desc').fetchall())
print('destinos', c.execute('select count(*), count(*) filter(zona), count(*) filter(pais) from d').fetchall())
