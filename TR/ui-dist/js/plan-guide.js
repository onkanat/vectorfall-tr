// Planner guide content: per-problem lessons (from a tiny example to your own data), a shared walk-solver lesson, and
// the Reference — every column, rule number, result number and model keyword, described exactly as app/planner.py
// and app/walksolve.py behave. Rendered by guide.js; the act names are handled by plan.js (onAct):
//   load {inputs, rules, solve}  ·  tab "inputs"|"model"|"search"  ·  solve  ·  example  ·  ref <key>  ·  csv (a {csv, field} block)

// ---------------------------------------------------------------- sample data: other domains, same three problems
export const SAMPLES = {
  tinyRoster: {
    people: "name\nAna\nBen\nCara",
    shifts: "shift,day,start,end\nEarly,Mon,07:00,15:00\nLate,Mon,15:00,23:00",
  },
  cafe: {
    people: "name,max_shifts,min_shifts,skills,unavailable,prefers\nMaya,3,1,barista;open,Sun,Sat Open\nLeo,3,,barista,,Close\nPriya,2,,barista;till,Sat,\nTom,4,2,till,,Open\nSam,2,,barista;till,Sun Close,\nZoe,3,,till;open,Sat Close,\nAna,3,,barista,,",
    shifts: "vardiya,gün,başlangıç,bitiş,gereken,yetenek\nAçılış,Cmt,06:30,12:00,1,açılış\nBar sabah,Cmt,07:00,13:00,2,barista\nKasa,Cmt,10:00,16:00,1,kasa\nKapanış,Cmt,13:00,19:00,2,barista\nAçılış,Paz,06:30,12:00,1,açılış\nBar sabah,Paz,07:00,13:00,2,barista\nKasa,Paz,10:00,16:00,1,kasa\nKapanış,Paz,13:00,19:00,2,barista",
    rules: { rest: 11, one_a_day: true, fair: 1, prefer: 1 },
  },
  callcentre: {
    people: "name,max_shifts,skills,unavailable,prefers\nAlex,5,spanish,Fri,Morning\nBea,4,,2026-11-04,\nCruz,5,spanish,,Evening\nDana,5,,Mon,Morning\nEvan,3,,,\nFlor,5,spanish,2026-11-02 Morning,\nGabe,5,,Thu,Evening\nHui,4,,,Morning",
    shifts: "shift,day,start,end,needed,skill\n" + ["2026-11-02", "2026-11-03", "2026-11-04", "2026-11-05", "2026-11-06"].map((d) =>
      `Morning,${d},08:00,14:00,2,\nEvening,${d},14:00,20:00,1,\nEvening ES,${d},14:00,20:00,1,spanish`).join("\n"),
    rules: { rest: 10, one_a_day: true, fair: 1, prefer: 0.5 },
  },
  tinyRoute: { stops: "name,x,y\nHome,0,0\nShop,4,0\nGym,4,3\nPark,0,3" },
  warehouse: {
    stops: "name,x,y\nDock,0,0\nA-03,4,12\nA-11,4,44\nB-02,12,8\nB-09,12,36\nC-05,20,20\nC-14,20,56\nD-01,28,4\nD-07,28,28\nE-04,36,16\nE-12,36,48\nPacking,40,0",
    rules: { round_trip: true },
  },
  sales: {
    stops: "ad,adres\nOfis,Texas State Capitol Austin\nHavalimanı müşterisi,Austin-Bergstrom International Airport\nKampüs,University of Texas at Austin\nZilker,Zilker Park Austin\nDomain,The Domain Austin\nMueller,Mueller Lake Park Austin",
    rules: { round_trip: false },
  },
  tinyTeams: { people: "name,score\nAna,9\nBen,7\nCy,6\nDee,4\nEd,3\nFlo,1", pairs: "" },
  classroom: {
    people: "name,reading_level,gender\n" + [["Ava", 7, "F"], ["Ben", 4, "M"], ["Cleo", 9, "F"], ["Dan", 5, "M"], ["Eve", 6, "F"], ["Finn", 3, "M"], ["Gia", 8, "F"], ["Hugo", 6, "M"],
      ["Isla", 5, "F"], ["Jack", 7, "M"], ["Kira", 4, "F"], ["Liam", 8, "M"], ["Mia", 6, "F"], ["Noah", 2, "M"], ["Olive", 7, "F"], ["Pete", 5, "M"], ["Quin", 9, "F"],
      ["Ravi", 6, "M"], ["Sara", 3, "F"], ["Theo", 7, "M"], ["Uma", 5, "F"], ["Vic", 4, "M"], ["Wren", 8, "F"], ["Xav", 6, "M"], ["Yara", 5, "F"], ["Zed", 7, "M"],
      ["Abby", 6, "F"], ["Cole", 3, "M"], ["Dina", 8, "F"], ["Eli", 5, "M"]].map((r) => r.join(",")).join("\n"),
    pairs: "Ben - Finn        # birbirlerinin dikkatini dağıtır\nNoah + Ravi       # Ravi, Noah\'ın okumasına yardım eder\nCleo - Quin       # en güçlü iki okuyucu farklı grupları yönetir",
    rules: { k: 6, balance: 1, mix: 1 },
  },
  league: {
    people: "player,skill,position\n" + [["Arlo", 8, "GK"], ["Bram", 5, "GK"], ["Cato", 6, "GK"], ["Dex", 7, "GK"], ["Emil", 9, "DEF"], ["Ford", 4, "DEF"], ["Gil", 6, "DEF"], ["Hal", 7, "DEF"],
      ["Ike", 5, "MID"], ["Jon", 8, "MID"], ["Kit", 6, "MID"], ["Lou", 3, "MID"], ["Maks", 9, "FWD"], ["Ned", 5, "FWD"], ["Oz", 7, "FWD"], ["Pip", 4, "FWD"],
      ["Rex", 6, "MID"], ["Sol", 7, "DEF"], ["Tad", 5, "FWD"], ["Vin", 6, "MID"]].map((r) => r.join(",")).join("\n"),
    pairs: "Jon + Kit   # aynı arabayı paylaşırlar\nMax - Emil  # geçen sezonun kaptanları",
    rules: { k: 4, balance: 1, mix: 2 },
  },
};

const load = (label, s, extra = {}) => ({ act: "load", label, args: { inputs: Object.fromEntries(Object.entries(s).filter(([k]) => k !== "rules")), rules: s.rules || {}, ...extra }, primary: extra.solve });


// ---------------------------------------------------------------- the walk solver (shared by all three)
const SOLVER = {
  id: "solver", title: "Kartın bunu nasıl çözdüğü", sum: "değişken, kural ve hedeften oluşan bir model; binlerce gezgin onu tarar",
  body: [
    `<p>Planner her problemi aynı şeye çevirir: yürüyüş çözücünün dilinde küçük bir <b>model</b>. Bir çözümden sonra tablolarının oluşturduğu modeli okumak için <b>model</b> sekmesini aç.
    Model düz metindir. Modeli değiştirirsen Solve değişikliklerini kullanır.</p>
    <table class="hg-t"><tr><th>line</th><th>meaning</th></tr>
    <tr><td><code>N = 15</code>, <code>D = [[…]]</code></td><td>sabitler: verilerin, sayı ve tablolar olarak</td></tr>
    <tr><td><code>var x[K] int 0..P</code></td><td><a data-ref="dsl.var">kararlar</a>: burada, her biri 0 ile P arasında K tam sayı</td></tr>
    <tr><td><code>var t perm N</code></td><td>bir <a data-ref="dsl.perm">permütasyon</a>: 0…N-1 sırası (rotalar için)</td></tr>
    <tr><td><code>all(… for k in range(K))
# … her k için sağlanmalı</code></td><td>bir <b>sert kural</b>: her k için doğru olmalıdır (<a data-ref="dsl.all">all</a>, <a data-ref="dsl.count">count</a>, <a data-ref="dsl.sum">sum</a>)</td></tr>
    <tr><td><code>minimize: …</code></td><td><b>amaç</b>: düşük değer daha iyidir (<a data-ref="dsl.minimize">minimize</a>)</td></tr>
    <tr><td><code>penalty: 300</code></td><td>bozulan bir kuralın bir biriminin maliyeti, amacın birimlerinde (<a data-ref="penalty">ceza</a>)</td></tr></table>
    <p>Sonra kart aynı anda binlerce <b>yürüyücü</b> çalıştırır; her GPU iş parçacığında bir yürüyücü. Her yürüyücü rastgele bir yanıttan başlar ve pek çok küçük değişiklik yapar.
    Onun <a data-ref="dsl.energy">enerjisini düşüren değişikliklerin çoğunu kabul eder</a> (ceza × kural ihlallerinin boyutu + amaç).
    Enerjiyi artıran bazı değişiklikleri de kabul eder; bu kısım zamanla küçülür (benzetilmiş tavlama). En iyi yürüyücü kazanır.</p>`,
    { note: "Bir sert kural mutlak değildir. Daha iyi bir yanıt yoksa bir yürüyücü bir kuralı bozabilir ve yanıt bunu “bozulan” olarak gösterir. Bu bilinçli bir tercih: tek çakışmalı bir yanıt, yanıtsızlıktan daha kullanışlıdır. Ayrı bir denetim CPU\'da her yanıtı inceler. Planner ayrıca karşılaştırma için bir kişinin elle yapabileceği basit bir yöntemi de gösterir." },
    `<p><a data-ref="effort">Çaba</a>, yürüyücü sayısını ve arama sürelerini belirler. Bir yanıtta gereksiz görünen boş yerler veya bozulan kurallar varsa veriyi değiştirmeden önce <b>ayrıntılı</b> seçeneğini dene.</p>`,
    { acts: [{ act: "tab", args: "model", label: "Model sekmesini aç" }, { act: "tab", args: "search", label: "Yürüyücülerin nasıl yakınsadığını gör" }, { act: "ref", args: "dsl.var", label: "Model dili başvurusu" }] },
  ],
};

// ---------------------------------------------------------------- roster
const ROSTER = [
  {
    id: "r-tables", title: "İki tablo: kişiler ve vardiyalar", sum: "bir satır bir kişidir ya da kişi gerektiren bir vardiya",
    body: [
      `<p>Bir çizelge iki tablodan gelir. <b>Kişiler</b>: çalışabilecek her kişi için bir satır. <b>Vardiyalar</b>: bir gündeki her vardiya için bir satır. Aynı vardiya Pazartesi ve Salı için iki satırdır.
      Yanıt <b>kimin hangi koltukta çalışacağını</b> söyler. 2 kişi isteyen bir vardiyada 2 koltuk (“yer”) vardır.</p>
      <p>Çalışan en küçük çizelge üç ad ve iki vardiya içerir. Yalnız <code>day</code>, <code>start</code> ve <code>end</code> gereklidir. Diğer tüm sütunların bir varsayılanı vardır.</p>`,
      { csv: SAMPLES.tinyRoster.people, title: "people", field: "people", label: "Kişiler olarak kullan" },
      { csv: SAMPLES.tinyRoster.shifts, title: "shifts", field: "shifts", label: "Vardiyalar olarak kullan" },
      { acts: [load("İkisini de yükle ve çöz", SAMPLES.tinyRoster, { solve: true }), { act: "tab", args: "inputs", label: "Girdiler sekmesine bak" }] },
      `<p>“Günde tek vardiya” açıkken bir kişi iki Mon vardiyasını birden çalışamaz. Bu yüzden üç kişiden ikisi birer vardiya çalışır.
      Çözmeden önce Girdiler sekmesindeki her tablonun altındaki <b>denetim</b>, Planner\'ın tabloyu nasıl okuduğunu söyler.</p>`,
    ],
  },
  {
    id: "r-cols", title: "Her sütun ve kabul ettiği değerler", sum: "Planner bir sütunu adının başlangıcına göre bulur; değerlerin basit biçimleri vardır",
    body: [
      `<p>Sütun adları büyük veya küçük harf kullanabilir. Planner bir sütunu adının <b>başıyla</b> bulur: <code>max_shifts</code>, <code>Maks</code> ve <code>haftada en fazla</code> üçünün hepsi <a data-ref="p.max">max</a>\'tır.
      İki sütun uyuyorsa ilki kazanır. Adların farklıysa sütunu yeniden adlandırma. Tablonun altındaki rol seçicide seç.</p>
      <table class="hg-t"><tr><th>people</th><th>adı şu ile başlar:</th><th>value</th><th>yoksa</th></tr>
      <tr><td><a data-ref="p.name">name</a></td><td>name…, person…</td><td>text</td><td>person 1, 2…</td></tr>
      <tr><td><a data-ref="p.max">max</a></td><td>max…</td><td>bir tam sayı</td><td>sınırsız</td></tr>
      <tr><td><a data-ref="p.min">min</a></td><td>min…</td><td>bir tam sayı</td><td>0</td></tr>
      <tr><td><a data-ref="p.skills">skills</a></td><td>skill…</td><td>tags: <code>nurse;senior</code></td><td>yetenek yok</td></tr>
      <tr><td><a data-ref="p.unavailable">unavailable</a></td><td>unavail…, off…, cannot…, can't…</td><td>etiketler: <code>Paz;Pzt Erken</code></td><td>her zaman müsait</td></tr>
      <tr><td><a data-ref="p.prefers">prefers</a></td><td>prefer…, like…</td><td>etiketler; kullanılamazla aynı</td><td>istek yok</td></tr></table>
      <table class="hg-t"><tr><th>shifts</th><th>adı şu ile başlar:</th><th>value</th><th>yoksa</th></tr>
      <tr><td><a data-ref="s.shift">shift</a></td><td>shift…, name…</td><td>text</td><td>shift 1, 2…</td></tr>
      <tr><td><a data-ref="s.day">day</a> *</td><td>day…, date…</td><td><code>Pzt</code> or a date <code>2026-11-02</code></td><td>necessary</td></tr>
      <tr><td><a data-ref="s.start">start</a> *</td><td>start…, from…</td><td><code>07:00</code>, <code>7</code>, <code>7pm</code></td><td>necessary</td></tr>
      <tr><td><a data-ref="s.end">end</a> *</td><td>end…, to…, until…</td><td>aynı; başlangıçtan önceyse = gece vardiyası</td><td>necessary</td></tr>
      <tr><td><a data-ref="s.needed">needed</a></td><td>ihtiyaç…, kişi…, personel…, sayı…</td><td>bir tam sayı</td><td>1</td></tr>
      <tr><td><a data-ref="s.skill">skill</a></td><td>skill…, requires…</td><td>bir etiket</td><td>anyone</td></tr></table>`,
      { note: "Etiketlerin arasına ; | veya / koy. Müsait değil veya tercih sütunundaki bir etiket, bir vardiyanın adına (Early), gününe (Mon veya 2026-11-04) ya da ikisine birden (Mon Early) uyar. Günler tarih olduğunda hafta gününe de uyar (Fri, Friday). / karakteri etiketleri ayırır. Bu yüzden bu iki sütunda tarihleri 2026-11-04 gibi yaz. 11/04/2026 yazma.", tone: "warn" },
      `<p>Bir gece vardiyası ertesi güne uzar. <code>23:00</code> ile <code>07:00</code> arası 8 saattir ve ertesi sabah biter. Başlangıcı ve bitişi aynı olan bir vardiya 24 saat sürer.</p>`,
      { acts: [{ act: "tab", args: "inputs", label: "Tablolarımı denetle" }, { act: "ref", args: "p.unavailable", label: "ayrıntılı olarak kullanılamıyor" }] },
    ],
  },
  {
    id: "r-rules", title: "Sert kurallar ve yumuşak hedefler", sum: "neyin doğru olması gerektiği ve yürüyücülerin neyi dengelediği",
    body: [
      `<p>Model iki tür ifade içerir. <b>Sert kurallar</b> doğru olmalıdır. Bozulan kuralın her birimi <a data-ref="penalty">ceza</a> kadar maliyettir.
      <b>Yumuşak hedefler</b>, yürüyücülerin mümkün olduğunca düşürdüğü tek bir puanda toplanır. Her yumuşak hedefin senin belirlediğin bir ağırlığı vardır.</p>
      <table class="hg-t"><tr><th>katı kural</th><th>şuradan gelir</th></tr>
      <tr><td>yalnız vardiyaya çalışabilecek kişiler</td><td>vardiyanın becerisi ve müsait değil etiketleri → <code>OK[person][shift]</code> tablosu</td></tr>
      <tr><td>çakışmasız</td><td>bir kişinin ikisini birden dolduramayacağı koltuk çiftleri: aynı vardiya, üst üste binen vardiyalar, araları <a data-ref="rule.rest">dinlenme</a> saatinden az vardiyalar veya <a data-ref="rule.one_a_day">günde tek vardiya</a> ile aynı gündeki vardiyalar → <code>CONF</code></td></tr>
      <tr><td>maks\'ı geçmesin</td><td><a data-ref="p.max">max</a> sütunu → <code>MAXS</code></td></tr>
      <tr><td>min\'den az olmasın</td><td><a data-ref="p.min">min</a> sütunu → <code>MINS</code> (yalnızca bir kişinin min değeri varsa)</td></tr></table>
      <table class="hg-t"><tr><th>esnek hedef</th><th>term in <code>minimize:</code></th></tr>
      <tr><td>bütün görevleri doldur</td><td><a data-ref="open_cost">boş yer maliyeti</a> × boş koltuk sayısı</td></tr>
      <tr><td>iş eşit paylaşılsın</td><td><a data-ref="rule.fair">adalet ağırlığı</a> × Σ (vardiyalar − <a data-ref="fair_share">adil pay</a>)²</td></tr>
      <tr><td>isteklerini karşıla</td><td>− <a data-ref="rule.prefer">istek ağırlığı</a> × kabul edilen istek sayısı</td></tr></table>
      <p>Boş bir koltuğa her zaman izin verilir. Yeterli kişi olmadığında çizelgeyi çözülebilir tutar.
      Fakat maliyeti yumuşak hedeflerden çok daha yüksektir. Bu yüzden yürüyücüler, başka hiçbir yanıt işe yaramadığında bir koltuğu boş bırakır.</p>`,
    ],
  },
  {
    id: "r-numbers", title: "Her sayının gerçekte ne yaptığı", sum: "dinlenme, hakkaniyet, dilekler, çaba — modelin birimleriyle",
    body: [
      `<ul>
      <li><a data-ref="rule.rest"><b>Vardiyalar arası dinlenme</b></a> (saat): bir vardiya, sonraki başlamadan bu süreden az önce bitiyorsa bir kişi ikisini birden çalışamaz. Bu kural yalnız çakışma çiftleri ekler. 0 iken yalnız üst üste binen vardiyalar çakışır.</li>
      <li><a data-ref="rule.one_a_day"><b>Günde tek vardiya</b></a>: aynı gündeki iki vardiya çakışır; araları uzak olsa bile.</li>
      <li><a data-ref="rule.fair"><b>Adalet ağırlığı</b></a>: her kişinin koltuklarda adil payı vardır. Adil payın üzerindeki veya altındaki her vardiya ağırlık × (fark)² maliyetinde.
      1 iken adil paydan 2 vardiya uzakta olan bir kişi 4 maliyetinde. 0 iken yürüyücüler adaleti gözetmez.</li>
      <li><a data-ref="rule.prefer"><b>İstek ağırlığı</b></a>: bir kişinin kabul edilen her isteği puanı bu değer kadar düşürür.
      1 iken bir isteğin değeri, adil paya bir adım yaklaşmaya (1 vardiyalık uzaklıktan 0\'a) eşittir.</li>
      <li><a data-ref="open_cost"><b>Boş yer maliyeti</b></a> = 50 × (1 + adalet + istekler). Böylece yüksek ağırlık, boş bir koltuğu asla ucuz göstermez. Bozulan bir sert kuralın <a data-ref="penalty">cezası</a> bu maliyetin iki katıdır.</li>
      <li><a data-ref="effort"><b>Çaba</b></a>: hızlı = 1.024 yürüyücü × 1.500 tarama (en fazla 10 s), normal = 2.048 × 4.000 (en fazla 25 s), ayrıntılı = 4.096 × 20.000 (en fazla 75 s).</li></ul>`,
      { note: "Rules satırının altındaki çizgi, çözmeden önce sayıların ne yaptığını söyler. Örneğin dinlenme kuralının kaç görev çiftini çakışmaya dönüştürdüğünü gösterir." },
    ],
  },
  {
    id: "r-answer", title: "Yanıtı oku", sum: "boş, bozuk, inadillik, dilekler — ve karşılaştırma için açgözlü plan",
    body: [
      `<p>Ayrı bir denetim her cevabı inceler. Dört puan verir; önem sırası şöyledir:</p>
      <ol><li><a data-ref="res.broken">bozulan</a>: yanıtın ihlal ettiği sert kurallar; her biri adıyla birlikte.</li>
      <li><a data-ref="res.open">boş</a>: hiçbir kimsenin doldurmadığı koltuklar.</li>
      <li><a data-ref="res.unfair">adaletsizlik</a>: Σ (vardiyalar − adil pay)².</li>
      <li><a data-ref="res.wishes">istekler</a>: kişilerin kabul edilen istekleri.</li></ol>
      <p>Karşılaştırma için Planner bir <a data-ref="res.greedy">açgözlü plan</a> da yapar; tıpkı dikkatli bir kişinin elle yaptığı gibi. En zor koltukları önce doldurur.
      Her koltuğu, adil payın en altında kalan kişiye verir.
      Açgözlü plan o listede daha iyi puanlara sahipse <b>Planner açgözlü planı gösterir</b> ve “gösterilen” açgözlü der. Kart yerini hak etmelidir.</p>
      <p>“Bu vardiyalar için yeterli kişi yok” hükmü çözümden <i>önce</i> gelir. Bir vardiyanın, çalışabilecek kişi sayısından fazla kişiye ihtiyaç duyduğu anlamına gelir.
      Hiçbir arama bunu onaramaz. Veriyi değiştirmen gerekir.</p>`,
      { acts: [{ act: "solve", label: "Mevcut tabloları çöz", primary: true }, { act: "ref", args: "res.greedy", label: "birebir açgözlü plan" }] },
    ],
  },
  {
    id: "r-own", title: "Kendi verilerin: bir kafe ve bir çağrı merkezi", sum: "aynı tablolar her çizelgeye uyar",
    body: [
      `<p><b>Bir kafe hafta sonu.</b> Farklı vardiyaları, saate ihtiyacı olanlar için alt sınır, kafeyi açma ve kasada çalışma becerileri ile istekleri var.
      <code>Cmt Açık</code> bir istek olarak görülür (gün + vardiya). <code>Paz Kapalı</code>, bir kişinin çalışamayacağı tek vardiya olarak görülür.</p>`,
      { csv: SAMPLES.cafe.people, title: "people — café", field: "people", label: "Kişiler olarak kullan" },
      { csv: SAMPLES.cafe.shifts, title: "shifts — café", field: "shifts", label: "Vardiyalar olarak kullan" },
      { acts: [load("Kafeyi yükle ve çöz", SAMPLES.cafe, { solve: true })] },
      `<p><b>Gerçek tarihli bir çağrı merkezi.</b> Her gün bir tarih olduğunda Planner dinlenmeyi gerçek takvim üzerinde ölçer.
      Bir kişi gün adıyla (<code>Cum</code>), tarihle (<code>2026-11-04</code>) ya da tarih ve vardiyayla (<code>2026-11-02 Morning</code>) müsait olmayabilir. İspanyolca satır, becerisi olan ayrı bir vardiyadır.</p>`,
      { csv: SAMPLES.callcentre.people, title: "kişiler — çağrı merkezi", field: "people", label: "Kişiler olarak kullan" },
      { csv: SAMPLES.callcentre.shifts, title: "vardiyalar — çağrı merkezi", field: "shifts", label: "Vardiyalar olarak kullan" },
      { acts: [load("Çağrı merkezini yükle ve çöz", SAMPLES.callcentre, { solve: true })] },
      `<p>Verin başka bir yerdeyse bir tablonun üstünde <b>Veri Masası…</b> düğmesine tıkla. Bir tabloyu CSV olarak yükler. Sütun adları bizimkiler olmak zorunda değil.
      Sütunları tablonun altındaki rol seçicide eşle. Planner sütunları nasıl eşlediğini hatırlar.</p>`,
    ],
  },
  {
    id: "r-model", title: "Modelin kendisini değiştir", sum: "tabloların söyleyemediğinde",
    body: [
      `<p>Bazı kuralların sütunu yoktur; örneğin “Ana ve Ben hiçbir vardiyayı paylaşmaz” ya da “art arda ikiden fazla gece değil”.
      Bir kez çöz, <b>model</b> sekmesini aç ve bir satır ekle. Koltuk <code>k</code>, <code>SHIFT[k]</code> vardiyesinin parçasıdır.
      <code>x[k]</code>, tabloda sırayla 0\'dan başlayan numaralarla kişidir. <code>P</code> boş demektir.</p>
      <div class="hcode"><pre># Ana (0) ile Ben (1) hiçbir vardiyayı paylaşmaz
all(not (x[a] == 0 and x[b] == 1) and not (x[a] == 1 and x[b] == 0) for a in range(K) for b in range(K) if SHIFT[a] == SHIFT[b])</pre></div>
      <p>Sonra Solve senin metnini kullanır ve yanında “düzenlendi” görünür. <b>Girdilerden yeniden üret</b> değişikliklerini kaldırır.
      Denetim yalnız Planner\'ın tanıdığı kuralları inceler. Bu yüzden kendin yazdığın bir kuralı sonuçta incele.</p>`,
      { acts: [{ act: "tab", args: "model", label: "Model sekmesini aç" }] },
    ],
  },
];

// ---------------------------------------------------------------- route
const ROUTE = [
  {
    id: "o-table", title: "Tek tablo: duraklar", sum: "bir satır bir yerdir; ilk satır başlangıç noktasıdır",
    body: [
      `<p>Rota, tek bir <b>durak</b> tablosudur. Yanıt, ziyaretlerin sırasıdır. <b>İlk satır başlangıçtır</b>; örneğin depo, evin ya da ofis. Başta kalır.</p>
      <p>Yerler üç şekilde verilebilir. Planner, tabloda bulunan ilk yöntemi kullanır:</p>
      <table class="hg-t"><tr><th>columns</th><th>distance</th></tr>
      <tr><td><a data-ref="r.latlon">lat + lon</a> (lon…, lng…, long…)</td><td>büyük daire kilometresi</td></tr>
      <tr><td><a data-ref="r.xy">x + y</a></td><td>kendi birimlerinde düz çizgiler (deponuda metre, ızgara karesi)</td></tr>
      <tr><td><a data-ref="r.address">address</a> (addr…, location…, where…)</td><td>OpenStreetMap\'te bulunan, ardından kilometre</td></tr></table>`,
      { csv: SAMPLES.tinyRoute.stops, title: "duraklar — dört köşe", field: "stops", label: "Duraklar olarak kullan" },
      { acts: [load("Yükle ve çöz", SAMPLES.tinyRoute, { solve: true })] },
      { note: "Mesafeler doğru çizgilerdir, yollar değil. Şehirde rotaların doğru çizgilere göre sırası genellikle yollara göre sırasıyla aynıdır. Ancak nehirler, otoyollar ve tek yön sokaklar gerçek sürüşü değiştirebilir.", tone: "warn" },
    ],
  },
  {
    id: "o-rules", title: "Gidiş-dönüş ya da tek yön", sum: "tek kural ve sınırlar",
    body: [
      `<p><a data-ref="rule.round_trip"><b>Başa dön</b></a> açıkken rota başladığı yerde biter ve başa dönen son bölüm de sayılır.
      Kapalıyken rota ilk satırda başlar ve en kısa toplamı veren durakta biter. Günü depoda değil evde bitiriyorsan bunu kullan.</p>
      <p>Model, diğer durakların bir <a data-ref="dsl.perm">permütasyon</a>udur: <code>var t perm N</code>. Amaç, o sıradaki bacakların toplam uzunluğu.
      Bozulacak sert kural yoktur, bu yüzden rota her zaman eksiksizdir. Tek soru ne kadar kısa olduğu.</p>
      <ul><li>3 to 120 stops.</li><li>Planner her saniye bir adres bulur (OpenStreetMap kuralı) ve sonucu saklar. Bu yüzden 30 yeni adresle ilk koşu yaklaşık 30 s sürer. Sonraki koşular anındadır.</li></ul>`,
    ],
  },
  {
    id: "o-answer", title: "Yanıtı oku", sum: "üç referans ve rota küçükken bir kanıt",
    body: [
      `<p>Gezginlerin rotasıyla karşılaştırma için Planner şunu hesaplar:</p>
      <ul><li><a data-ref="res.nearest">en yakın komşu</a>: her zaman ziyaret edilmemiş en yakın durak.</li>
      <li><a data-ref="res.two_opt">+ 2-opt</a>: sonra rotanın bölümlerini, kısa sürdükçe ters çevirir. Bu, iyi bilinen güçlü bir yöntemdir.</li>
      <li><a data-ref="res.optimum">en iyi</a>: 13 durak ve azında tam en kısa rota (Held–Karp). Daha kısa bir rota olup olmadığını gösterir.</li></ul>
      <p>Planner; yürüyücülerin, 2-opt\'un ve tam yanıtın en kısa olanını gösterir (“gösterilen”). <b>Google Haritalar</b>, yol tarifi için rotayı açar.
      Rota onar noktalık parçalara böler; çünkü bir bağlantı yalnız on nokta taşır.</p>`,
      { acts: [{ act: "solve", label: "Mevcut durakları çöz", primary: true }] },
    ],
  },
  {
    id: "o-own", title: "Kendi verileri: bir seçim listesi ve satış aramaları", sum: "bina içinde x/y ya da düz adresler",
    body: [
      `<p><b>Bir depo toplama listesi</b>, rampadan metre cinsinden. 12 durağı var, bu yüzden Planner tam en iyi değeri de hesaplar.</p>`,
      { csv: SAMPLES.warehouse.stops, title: "stops — warehouse (metres)", field: "stops", label: "Duraklar olarak kullan" },
      { acts: [load("Seçim listesini yükle ve çöz", SAMPLES.warehouse, { solve: true })] },
      `<p><b>Adrese göre satış aramaları</b>, ofisten tek yön. İlk koşu her adresi bulur (her biri için yaklaşık bir saniye).</p>`,
      { csv: SAMPLES.sales.stops, title: "stops — addresses", field: "stops", label: "Duraklar olarak kullan" },
      { acts: [load("Aramaları yükle ve çöz", SAMPLES.sales, { solve: true })] },
      `<p>Başka sütun adları olan bir tablo, örneğin <code>Customer, Latitude, Longitude</code>, değişikliğe gerek kalmadan çalışır; çünkü Planner her adın başını okur.
      Başka adlar için sütunları tablonun altındaki rol seçicide eşle.</p>`,
    ],
  },
  {
    id: "o-costs", title: "Her türlü maliyet: zaman, para, risk", sum: "harita noktaları yerine bir maliyet tablosu; tek yönlü maliyetlere izin verilir",
    body: [
      `<p>Uzaklık yalnızca bir maliyet türüdür. Bir duraktan diğerine geçişin maliyeti <b>süre</b>, <b>para</b>, <b>risk</b> veya bir <b>kurulum değişimi</b> ise
      (iki iş arasında makine temizliği), ikinci kutuya bir <a data-ref="r.costs">maliyet tablosu</a> ver. Planner o zaman koordinatları yok sayar ve
      aynı referanslara karşı toplam maliyeti en düşük sırayı bulur.</p>
      <p>Bir matris: 1. satır durakları adlandırır; sonra her durak için bir satır, o durağın 1. satırdaki her durağa maliyetiyle. İlk durak başlangıçtır.
      A\'dan B\'ye maliyet, B\'den A\'ya farklı olabilir. Boş hücre, o bacağın izin verilmediği anlamına gelir.</p>`,
      { csv: "from,Depot,Clinic,School,Mill\nDepot,0,14,22,31\nClinic,12,0,11,24\nSchool,25,13,0,15\nMill,34,26,14,0", title: "sürüş dakikaları (tek yönlü maliyetler farklıdır)", field: "costs", label: "Maliyet tablosu olarak kullan" },
      { acts: [load("Yükle ve çöz", { stops: "", costs: "from,Depot,Clinic,School,Mill\nDepot,0,14,22,31\nClinic,12,0,11,24\nSchool,25,13,0,15\nMill,34,26,14,0" }, { solve: true })] },
      `<p>Ya da her çift için bir satır: <code>from,to,cost</code>. Tek yönde verilen bir çift, öbür yönde de aynı maliyettir. Verilmeyen çift izin verilmez.
      Yanıt bunu adlandırsın diye kutunun yanına <b>birim</b> gir (min, $, risk puanı). Soldaki şablonlar (ziyaret süresi, para, risk, iş kurulum değişimi) tam örnektir.</p>`,
    ],
  },
];

// ---------------------------------------------------------------- teams
const TEAMS = [
  {
    id: "t-table", title: "Kişiler ve neyin dengeleneceği", sum: "bir satır bir kişidir; dengelenecek bir sayı, dağıtılacak bir etiket",
    body: [
      `<p>Takımlar tek bir <b>kişi</b> tablosu ister. İki isteğe bağlı sütun problemi daha kullanışlı kılar:</p>
      <ul><li>bir <a data-ref="t.score"><b>puan</b></a> (derece, düzey, yıl). Planner takım toplamlarını mümkün olduğunca eşitler.</li>
      <li>bir <a data-ref="t.category"><b>kategori</b></a> (bölüm, pozisyon, cinsiyet). Her takım her değerden adil payını alır.</li></ul>
      <p>Planner bu sütunları adlarına göre değil içeriklerine göre bulur.
      Puan, ad sütunundan sonraki, <b>yalnız sayı içeren ilk sütundur</b>. Kategori, <b>2 ile n/2 arasında farklı değeri olan ilk diğer sütundur</b>.
      Tablonun altındaki denetim hangi sütunları seçtiğini söyler. Oradan farklı sütunlar seçebilirsin.</p>`,
      { csv: SAMPLES.tinyTeams.people, title: "kişiler — altı oyuncu", field: "people", label: "Kişiler olarak kullan" },
      { acts: [load("Yükle ve çöz (2 takım)", { ...SAMPLES.tinyTeams, rules: { k: 2 } }, { solve: true })] },
    ],
  },
  {
    id: "t-rules", title: "Çift kuralları ve boyutlar", sum: "birlikte, ayrı ve eşit boyutlu takımlar",
    body: [
      `<p>Her satıra bir <a data-ref="t.pairs">çift kuralı</a> yaz. Adları tablodaki gibi yaz (büyük-küçük harf önemli değil). <code>#</code> sonrasındaki metin bir yorumdur.</p>
      <table class="hg-t"><tr><th>together</th><th>apart</th></tr>
      <tr><td><code>Ann + Bo</code> · <code>Ann, Bo ile</code> · <code>Ann ve Bo birlikte</code> · <code>Ann == Bo</code></td>
      <td><code>Ann - Cy</code> · <code>Ann, Cy ile olmasın</code> · <code>Ann, Cy\'den ayrı</code> · <code>Ann != Cy</code></td></tr></table>`,
      { note: "Planner bir addaki tireyi (Mary-Jane) “apart” olarak okur. Böyle bir ad için kuralı Mary-Jane apart from Bo diye yaz. Çift kurallarının altındaki denetim, tabloda olmayan adları içeren her satırı gösterir. Planner bu satırları kullanmaz.", tone: "warn" },
      `<p><a data-ref="res.sizes">Takım boyutları</a> sert sınırlardır. n kişi ve k takımla her takım ⌊n/k⌋ ile ⌈n/k⌉ kişi arasında kişiye sahiptir. Çift kuralları da sert kurallardır.</p>`,
    ],
  },
  {
    id: "t-numbers", title: "Ağırlıkların anlamı", sum: "denge ve karışım, modelin birimleriyle",
    body: [
      `<ul><li><a data-ref="rule.k"><b>Takımlar</b></a>: k, 2 ile 20 arasında. Her takımda en az 2 kişi olmalı.</li>
      <li><a data-ref="rule.balance"><b>Denge ağırlığı</b></a>: Planner puanları standardize eder (ortalama 0, bir standart sapma = 1).
      Amaç, takımlar üzerinden ağırlık × Σ (takımın standardize toplamı)² ekler. Eşit toplamlar 0 verir.</li>
      <li><a data-ref="rule.mix"><b>Karışım ağırlığı</b></a>: her takım ve her kategori değeri için amaç, ağırlık × (takımdaki sayı − adil pay)² ekler.
      Adil pay, o değerin toplam sayısı ÷ k.</li></ul>
      <p>İki ağırlık çelişirse senin için daha önemli olanı artır.
      Aşağıdaki ligde karışım 2, “her takımda bir kaleci”yi biraz daha iyi bir beceri dengesinden önemli kılar.</p>`,
    ],
  },
  {
    id: "t-answer", title: "Yanıtı oku", sum: "yayılım, karışım hatası ve yılan seçimi",
    body: [
      `<p><a data-ref="res.spread">yayılım</a>, en yüksek ile en düşük takım toplamı arasındaki farktır; puanının birimlerinde ölçülür.
      <a data-ref="res.mixerr">karışım hatası</a>, kategori farklarının kareleri toplamıdır. <a data-ref="res.broken">bozulan</a>, sağlanmayan çift veya boyut kurallarını gösterir.</p>
      <p>Referans, bir <a data-ref="res.snake">yılan kur\'a</a>sıdır: en iyi oyuncu 1. takıma, sonraki 2. takıma, böyle devam eder; sonra ters yönde geri döner.
      Çoğu kişi takımları elle bu şekilde seçer. Planner, yürüyücülerin yanıtını yalnız eşit veya daha iyi ise gösterir (daha az bozulan kural, sonra daha küçük yayılım + karışım hatası).</p>`,
      { acts: [{ act: "solve", label: "Mevcut kişileri çöz", primary: true }] },
    ],
  },
  {
    id: "t-own", title: "Kendi verileri: bir sınıf ve bir lig", sum: "aynı anda iki yönden adil olan gruplar",
    body: [
      `<p><b>30 kişilik bir sınıf</b>, 6 okuma grubunda. Gruplarda okuma düzeyi dengesi ve cinsiyet karışımı gözetilir. Öğretmen üç kural ekler.</p>`,
      { csv: SAMPLES.classroom.people, title: "people — class", field: "people", label: "Kişiler olarak kullan" },
      { csv: SAMPLES.classroom.pairs, title: "çift kuralları", field: "pairs", label: "Çift kuralları olarak kullan" },
      { acts: [load("Sınıfı yükle ve çöz", SAMPLES.classroom, { solve: true })] },
      `<p><b>5 kişilik bir lig</b>: 20 oyuncu, 4 takım, kaleciler farklı takımlarda. Ad sütunu <code>player</code>; bu, Planner\'ın tanıdığı bir ad değil.
      Bu yüzden Girdiler sekmesini aç ve rol seçicide <b>name → player</b> olarak ayarla. Yapılmazsa adlar kişi 1, 2… olarak görünür.</p>`,
      { csv: SAMPLES.league.people, title: "people — league", field: "people", label: "Kişiler olarak kullan" },
      { acts: [load("Ligi yükle", SAMPLES.league), { act: "tab", args: "inputs", label: "Sütunları haritala" }] },
    ],
  },
];

export const LESSONS = { roster: [...ROSTER, SOLVER], route: [...ROUTE, SOLVER], teams: [...TEAMS, SOLVER] };

// ---------------------------------------------------------------- reference
const R = (k, t, d, sig) => ({ k, t, d, sig });
const SHARED = [
  R("effort", "Efor", `How much work the card does to search. <b>quick</b>: 1.024 gezgin × 1.500\'e kadar tarama, 10 sn\'de durduruldu. <b>normal</b>: 2,048 × 4,000, 25 s. <b>thorough</b>: 4,096 × 20,000, 75 s.
    A sweep tries one change for each decision variable. More effort helps only when the answer still has open slots, broken rules or a gap to the baseline.`),
  R("tpl", "Templates", `Everyday problems, already in the Planner's text format: hospital shifts, team staffing (a role in a week is a shift), fair teams, a delivery route, and visit orders where the cost is time, money, risk or a changeover.
    A template fills the boxes; change the text to your own data. An agent gets the same templates over MCP (problem_templates), and the Console as <code>vf.solve.template(id)</code>.`),
  R("penalty", "Penalty", `Bozulan bir sert kuralın bir biriminin, yürüyücünün enerjisine eklediği değer; amacın birimlerinde.
    Planner bunu her yumuşak hedeften çok yüksek ayarlar (çizelge: 2 × boş yer maliyeti; takımlar: 50). Böylece yürüyücüler yalnız başka hiçbir yanıt işe yaramadığında kural bozar.`, "penalty: <number>"),
  R("res.shown", "shown", `The answer on the screen: <b>walkers</b> (the card), or the baseline (greedy / 2-opt / exact / snake draft) if the baseline has better scores on the checks of the problem.`),
  R("res.broken", "broken", `Gösterilen yanıtın ihlal ettiği sert kurallar, her biri listede. Çizelgeler için: çalışamayacak kişi, çakışma, max\'tan fazla ya da min\'den az. Takımlar için: çift kuralı ya da takım boyutu.`),
  R("dsl.var", "var", `Declares decision variables. <code>var x[K] int 0..P</code> = K whole numbers from 0 to P. <code>var a, b int 1..9</code> = scalars. Also <code>gerçek lo..hi</code>, <code>bool</code> and <code>perm</code>.`, "var name[n] int lo..hi | real lo..hi | bool | perm"),
  R("dsl.perm", "perm", `<code>var t perm N</code>: t is an order of 0…N-1, with each value one time. A walker changes it when it exchanges two positions. Thus it is always a correct order.`, "var t perm N"),
  R("dsl.all", "all( … )", `A hard rule that must be true for each item: <code>all(OK[x[k]][SHIFT[k]] == 1 for k in range(K))</code>. Its violation is the sum of the violations of the items.`, "all(<condition> for i in range(n) [if …])"),
  R("dsl.count", "count( … )", `The number of items that agree with a condition: <code>count(1 for k in range(K) if x[k] == p)</code> = the seats that person p works.`, "count(1 for i in range(n) if <condition>)"),
  R("dsl.sum", "sum( … )", `Adds an expression over items: <code>sum(D[t[i]+1][t[i+1]+1] for i in range(N - 1))</code> = the length of the route.`, "sum(<expr> for i in range(n) [if …])"),
  R("dsl.minimize", "minimize:", `The goal. After the hard rules, the walkers make it as low as possible. Write it on one line. <code>maximize:</code> also works.`, "minimize: <expr>"),
  R("dsl.energy", "energy", `The value that a walker lowers: penalty × (the total violation of the hard rules) + the goal.
    A violation is the distance of a rule from true: |a−b| for ==, the amount over the limit for <=, and 1 for a false yes/no. <code>and</code> adds the violations. <code>or</code> takes the smaller one.`),
];
const ROSTER_REF = [
  R("p.name", "people · name", `The first column with a name that starts with <code>name</code> or <code>person</code>. If it is empty or absent: “person N”. The answer uses it. Pair rules that you write into the model use the position (from 0).`),
  R("p.max", "people · max", `A column that starts with <code>max…</code>. The maximum number of seats for this person (a hard rule). If it is empty or not a number: no limit.`),
  R("p.min", "people · min", `A column that starts with <code>min…</code>. The minimum number of seats (a hard rule; the Planner adds it only if a person has one). If it is empty: 0.
    If the person cannot get to the min, the answer shows it as broken.`),
  R("p.skills", "people · skills", `A column that starts with <code>skill…</code>. Put ; | or / between the tags. A shift with a skill can go only to a person with that exact tag (capitals are not important).`),
  R("p.unavailable", "people · unavailable", `A column that starts with <code>unavail…</code>, <code>off…</code>, <code>cannot…</code> or <code>can't…</code>. Tags. Each tag blocks each shift whose name, day, or “day name” is the same.
    When the days are dates, it also blocks the weekday (<code>fri</code> / <code>friday</code>). The check shows the tags that agree with nothing. Usually, such a tag has a typo.`),
  R("p.prefers", "people · prefers", `A column that starts with <code>prefer…</code> or <code>like…</code>. The same tags as unavailable. Each seat on a shift that agrees lowers the goal by the wishes weight.`),
  R("s.shift", "shifts · shift", `A column that starts with <code>shift…</code> or <code>name…</code>. The name of the shift (Early, Night). If it is empty: “shift N”. The unavailable and prefers tags use these names.`),
  R("s.day", "shifts · day (necessary)", `A column that starts with <code>day…</code> or <code>date…</code>. Any label (Mon) or a date.
    If <b>each</b> day is a date (2026-11-02, 11/02/2026, 2 Nov 2026 …), the Planner measures rest on the calendar.
    If not, it uses the days in the order in which they first show, one day apart. Thus, write them in order.`),
  R("s.start", "shifts · start (necessary)", `A column that starts with <code>start…</code> or <code>from…</code>. <code>07:00</code>, <code>7</code>, <code>7:30pm</code>, <code>12am</code>. Other text gives an error.`),
  R("s.end", "shifts · end (necessary)", `A column that starts with <code>end…</code>, <code>to…</code> or <code>until…</code>. The same format. An end at or before the start continues after midnight (23:00–07:00 = 8 h). An equal end = 24 h.`),
  R("s.needed", "shifts · needed", `A column that starts with <code>need…</code>, <code>people…</code>, <code>staff…</code> or <code>count…</code>. The number of seats on that shift. If it is empty: 1. The maximum is 600 seats in total.`),
  R("s.skill", "shifts · skill", `A column that starts with <code>skill…</code> or <code>requires…</code>. One tag that each person on the shift must have. If it is empty: anyone.`),
  R("rule.rest", "Vardiyalar arası dinlenme (h)", `If one shift ends less than this number of hours before another starts, one person cannot work the two. Each such pair of seats becomes a clash in <code>CONF</code> (a hard rule).
    Shifts that overlap always clash. The Planner refuses more than 20,000 clash pairs. If this occurs, plan one or two weeks at a time.`),
  R("rule.one_a_day", "Günde bir vardiya", `Açıkken: aynı güneki iki vardiya çakışır, araları uzak olsa bile.`),
  R("rule.fair", "Hakkaniyet ağırlığı", `Amaçtaki kişiler üzerinden Σ (koltuklar − adil pay)² toplamını çarpar. 0 = yürüyücüler adaleti gözetmez. Hükümdeki “adaletsizlik”, ağırlık olmadan bu toplamdır.`),
  R("rule.prefer", "Dilek ağırlığı", `Bir kişinin yerine getirdiği her dilek (o kişinin tercih ettiği vardiyadaki bir görev) bu değeri hedeften düşürür.`),
  R("fair_share", "adil pay", `Her kişi için hedef koltuk sayısı. Her kişi aynı L miktarını alır; ancak max\'tan veya kişinin çalışabileceği koltuk sayısından fazlasını asla.
    Planner, hedeflerin toplamı koltuk sayısını verecek şekilde L\'yi seçer. Sonra her hedefi min\'e kadar çıkarır. Yanıt bunu her kişinin sayısının yanında “/ n” olarak gösterir.`),
  R("open_cost", "boş görev maliyeti", `Boş koltuk hedefte 50 × (1 + adalet ağırlığı + istek ağırlığı) maliyetindedir. Bu yüzden her zaman adalet ile istekler arasındaki bir ticaretten fazladır. Hedefin bir parçasıdır, bozulmuş bir kural değil.`),
  R("res.open", "open", `Gösterilen yanıtta kimsenin doldurmadığı görevler.`),
  R("res.unfair", "unfairness", `Σ (koltuklar − adil pay)², kişiler üzerinden. 0 = her kişide tam adil payı kadar var.`),
  R("res.wishes", "wishes", `Bir kişinin tercih ettiği vardiya görevlerinde ona atanan görevler.`),
  R("res.greedy", "açgözlü plan (referans)", `Plan, koltukları kaç kişinin çalışabileceğine göre en az kişiyle çalışılabilenden başlayarak alır (sonra başlangıç saatine göre).
    Her koltuk; çalışabilecek, çakışması olmayan, max\'ın altında kalan ve adil payın en altında olan kişiye verilir. İki kişi eşitse bir istek karar verir.
    Karşılaştırma (bozulan, boş, adaletsizlik, −istekler) sırasını kullanır. Açgözlü plan daha iyiyse Planner onu gösterir, yürüyücülerinkini değil.`),
  R("res.spread", "spread", `Bir kişinin üstlendiği en çok görev ile en az görev arasındaki fark.`),
];
const ROUTE_REF = [
  R("r.name", "stops · name", `A column that starts with <code>name…</code>, <code>stop…</code> or <code>place…</code>. If there is none: the address. If there is no address: “stop N”. The first row is the start.`),
  R("r.latlon", "stops · lat + lon", `The two are necessary: <code>lat…</code> and <code>lon…</code> / <code>lng…</code> / <code>long…</code>, in decimal degrees. The distances are great-circle km. The Planner uses them before x/y and address.`),
  R("r.xy", "stops · x + y", `<code>x…</code> and <code>y…</code> in any unit. The distance is a straight line in that unit (“units”). The Planner uses them when there are no lat/lon columns.`),
  R("r.address", "stops · address", `<code>address…</code>, <code>addr…</code>, <code>location…</code> or <code>where…</code>. The server finds each address on OpenStreetMap Nominatim, one each second, and keeps the result.
    If it cannot find an address, the solve stops and shows its name.`),
  R("r.costs", "maliyet tablosu", `Any cost between stops, in any unit: a matrix (line 1 names the stops, then one line for each stop) or <code>from,to,cost</code> lines.
    One-way costs can differ. A blank, <code>-</code> or <code>x</code> means that the leg is not allowed; a pair missing from the from,to list is not allowed, and a pair given one way costs the same both ways.
    With a cost table the stops box is optional: stops with the same names and lat/lon draw the map. The server checks the table as you type and names the line of an error.`),
  R("rule.round_trip", "Başlangıca dön", `Açıkken: son parça, ilk satıra dönerek sayılır. Kapalıyken: tek yön; rota, en kısa toplamı veren durağında biter.`),
  R("res.length", "length", `Gösterilen sıradaki etapların toplamı (gidiş-dönüşte dönüş yolu dahil), doğru çizgiler olarak.`),
  R("res.nearest", "nearest-nbr", `Referans: başlangıçtan itibaren her zaman ziyaret edilmemiş en yakın durağa gidilir.`),
  R("res.two_opt", "+ 2-opt", `Referans: en yakın komşu rotası. Ardından yöntem, rotayı kısaltan her parçayı, böyle parça kalmayana dek ters çevirir.`),
  R("res.walkers", "walkers", `GPU gezginlerinin bulduğu en iyi rota.`),
  R("res.optimum", "optimum", `The proven shortest route from Held–Karp dynamic programming. The Planner calculates it for 13 stops or fewer. If there are more, it shows “n > 13”.`),
];
const TEAMS_REF = [
  R("t.name", "people · name", `A column that starts with <code>name…</code> or <code>person…</code>. If there is none: “person N”. Pair rules use these names.`),
  R("t.score", "kişi · puan (içerikle bulundu)", `Ad sütunundan sonra, boş olmayan tüm hücreleri sayı olan ilk sütun. Planner bu değerin standardize edilmiş halini takımlar arasında dengeler.
    Böyle bir sütun yoksa denge kapalıdır. Rol seçicide farklı bir sütun seç ya da hiç seçme.`),
  R("t.category", "kişiler · kategori (içerikle bulunur)", `Diğer sütunlardan, 2 ile max(2, n/2) arasında farklı değeri olan ilki (boş hücre bir değer sayılır). Her takım her değerden yaklaşık sayı ÷ k kadar alır.
    Daha çok değeri olan sütun kategori değildir.`),
  R("t.pairs", "Çift kuralları", `One rule on each line. Same team: <code>A + B</code>, <code>A with B</code>, <code>A, B ile birlikte</code>, <code>A == B</code>. Farklı takımlar: <code>A - B</code>, <code>A, B ile olmasın</code>, <code>A, B\'den ayrı</code>, <code>A != B</code>.
    Adlar tabloyla uyuşmalı (büyük-küçük harf önemli değil). <code>#</code> starts a comment. If a name is unknown, the Planner does not use the line and shows it in a list.`),
  R("rule.k", "Ekipler", `k, 2 ile 20 arası. En az 2k kişi gerekir. En fazla 400 kişidir.`),
  R("rule.balance", "Denge ağırlığı", `× Takımlar üzerinden (takımdaki standardize puanların toplamı)² toplamı. Yalnızca bir puan varsa.`),
  R("rule.mix", "Karışım ağırlığı", `× Takımlar ve kategori değerleri üzerinden (sayı − değerin toplamı ÷ k)² toplamı. Yalnızca bir kategori varsa.`),
  R("res.sizes", "takım boyutları", `Sert sınırlar: her takımda ⌊n/k⌋ ile ⌈n/k⌉ arasında kişi.`),
  R("res.spread", "toplam yayılım", `En yüksek takım toplamı ile en düşük takım toplamı farkı, puan birimleriyle.`),
  R("res.mixerr", "karışım hatası", `Σ (sayı − adil sayı)², takımlar ve kategori değerleri üzerinden. 0 = karışım tam eşit.`),
  R("res.snake", "yılan seçimi (referans)", `Puan sırasına göre oyuncular 1, 2 … k takımlarına, ardından k … 1 takımlarına ve böyle devam eder. Karşılaştırma (bozuk, yayılım + karışım hatası) üzerinden yapılır. Yılan seçimi daha iyiyse Planner bunu gösterir.`),
];
export const REF = { roster: [...ROSTER_REF, ...SHARED], route: [...ROUTE_REF, ...SHARED], teams: [...TEAMS_REF, ...SHARED] };
