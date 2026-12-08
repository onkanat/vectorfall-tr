// Particle Lab guide: what the picture means, what every rule's number does (exactly as app/particles.py computes it),
// how runs are scored, what has been found so far, and how to bring your own data. Rendered by guide.js.
// Written to ASD-STE100 (see STYLE.md).

// A made-up wide table to show the shape of "kendi verilerin" (labelled as made-up wherever it is offered).
export function sampleTable() {
  let s = 7;
  const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const names = ["North", "South", "East", "West", "Harbour", "Hills"], grp = ["coast", "inland", "coast", "inland", "coast", "inland"];
  const v = [120, 95, 80, 60, 40, 22];
  const rows = ["month," + names.join(",")];
  for (let m = 0; m < 48; m++) {
    const shock = { coast: (rnd() - 0.5) * 0.06, inland: (rnd() - 0.5) * 0.06 };
    for (let i = 0; i < v.length; i++) v[i] *= Math.exp(0.004 + (i === 4 ? 0.012 : 0) + shock[grp[i]] + (rnd() - 0.5) * 0.04);
    const y = 2021 + Math.floor(m / 12), mo = String((m % 12) + 1).padStart(2, "0");
    rows.push(`${y}-${mo}-28,` + v.map((x) => x.toFixed(1)).join(","));
  }
  return { csv: rows.join("\n"), groups: names.map((n, i) => `${n}: ${grp[i]}`).join("\n") };
}

export const LESSONS = [
  {
    id: "look", title: "Haritanın gösterdiği", sum: "cisimler, boyut, konum ve renk",
    body: [
      `<p><b>Dünya</b>, zaman içinde büyüyen, rekabet eden ve değişen cisimler grubudur. İki yerleşik dünya vardır:</p>
       <ul><li><b>S&amp;P 500</b>: şirketler, piyasa değerleriyle ay ay.</li>
       <li><b>Ülkeler</b>: Cari ABD dolarıyla GSYİH, yıl yıl, Dünya Bankası\'ndan.</li></ul>
       <p>Bir dünyanın her üyesi haritada bir <b>cisim</b>dir.</p>
       <table class="hg-t"><tr><th>görürsün</th><th>demektir</th></tr>
       <tr><td>size</td><td>Cismin o andaki <b>bütün içindeki payı</b>. Dairenin alanı payı gösterir. Araç yalnızca payları öngörür; çünkü pazarın ya da dünya ekonomisinin gelecek düzeyini kimse bilmez.</td></tr>
       <tr><td>position</td><td>Cismin <b>birlikte hareketi</b>. Başlangıçtan önce birlikte inip çıkan cisimler birbirine yakındır. Mesafe, aylık (veya yıllık) değişimlerinin √(2(1 − korelasyon)) değeridir; 2B\'de düzleştirilmiş hâliyle. Araç haritaya grupları söylemez. Sektörler veya bölgeler kendiliğinden küme olur. <a data-ref="purity">“aynı sektörden komşular”</a> olgusu kümelerin şansa göre ne kadar güçlü olduğunu söyler.</td></tr>
       <tr><td>colour</td><td>Cismin grubu (sektör veya bölge). <a data-ref="colour">Renk: büyüme</a> ile renk, payın başlangıçtan bu yana ne kadar büyüdüğünü (yeşil) veya küçüldüğünü (kırmızı) gösterir.</td></tr></table>`,
      { acts: [{ act: "world", args: "sp500", label: "S&P 500'ü çalıştır", primary: true }, { act: "world", args: "gdp", label: "Ülkeleri çalıştır" }] },
      `<p>Yakınlaşmak için fare tekerleğini çevir veya + ve − düğmelerine tıkla. Haritayı taşımak için sürükle. Bir noktaya yakınlaşmak için üzerine çift tıkla. Bir grubun kümesine gitmek için açıklamada grubuna tıkla.</p>
       <p>Bir cismi izlemek için tıkla. Verileri <b>Cisimler</b> sekmesinde görünür.</p>`,
    ],
  },
  {
    id: "time", title: "Zaman: başlangıç, benzetim, olanlar", sum: "kaydırıcı, iki katman ve değişime göre harita",
    body: [
      `<p>Bir koşu geçmiş bir tarihte başlar, <b>T0</b>. Koşu yalnızca T0\'a kadarki veriyi kullanır.</p>
       <p>T0\'dan itibaren koşu bir dizi <b>adımda</b> ileri gider. Bir adım S&amp;P 500 için bir ay, ülkeler için bir yıldır.
       Kart aynı anda <b>128 olası gelecek</b> çalıştırır.</p>
       <p>Araç her adımı saklar. Haritanın altındaki kaydırıcı tüm koşu boyunca ilerler. Oynatmak için ▶ simgesine tıkla.</p>
       <table class="hg-t"><tr><th>layer</th><th>gördüğün şey</th></tr>
       <tr><td>Benzetimsel</td><td>Dolu daire: o adımdaki 128 geleceğin ortalama payı.</td></tr>
       <tr><td>Ne oldu</td><td>Gerçek pay, aynı adımda, veriden.</td></tr>
       <tr><td>İkisi de</td><td>Disk benzetimdir. Halka gerçek paydır. Halkanın kendi diskinin dışına çıkması cismin benzetimden fazla büyüdüğünü, içine girmesi daha az büyüdüğünü gösterir. Çarpı işareti ayrılan bir cismi gösterir.</td></tr></table>
       <p>Haritanın iki düzeni var:</p>
       <ul><li><b>Başlangıç haritası</b> T0\'daki birlikte hareket haritasını korur. Cisimler yalnızca <a data-ref="Gx">yerçekimi</a> açıksa hareket eder.</li>
       <li><b>Gelişirken</b> birlikte hareket haritasını her adımda yeniden çizer; o adımdan önceki penceredeki gerçek veriden. Araç her yeni haritayı bir öncekine uyacak şekilde çevirir. Böylece kümelerin oluşması ve dağılması görülür. Örneğin bir çöküşte tüm cisimler birlikte hareket eder.</li></ul>`,
      { acts: [{ act: "layer", args: "both", label: "İki katmanı da göster", primary: true }, { act: "layout", args: "evolved", label: "Gelişim haritası" }, { act: "play", label: "Koşuyu oynat", icon: "play" }] },
      `<p>Haritanın altındaki <b>Gruplar</b> şeridi kaydırıcıyı izler. Her grup için başlangıçtaki payı, benzetimdeki payı ve gerçek payı gösterir. Küçük bir grafik tüm yolu gösterir.</p>
       <p><b>Puan</b> sekmesi her adımdaki hatayı “hiçbir şey değişmez” yanında gösterir. Kuralların yanlış gitmeye başladığı adımı bulmak için kullan.</p>`,
    ],
  },
  {
    id: "rules", title: "Kurallar kuvvetlerdir: her sayı ne yapar", sum: "her kaydırıcı, kendi biriminde",
    body: [
      `<p>Her kural bir katmandır. Açıp kapatabilirsin. Bir kural kapalıyken araç onun nötr değerini gönderir (örneğin boyut etkisi için 0).</p>
       <p>Tüm kurallar bir cismin <b>log paylaşımını</b> adım başına bir kez değiştirir. Bu yüzden küçük sayılar önemlidir: aylık veride adım başına +0.01, yılda yaklaşık +%12 demektir.</p>
       <table class="hg-t"><tr><th>rule</th><th>number</th><th>her adımda ne yaptığı</th></tr>
       <tr><td>Büyüme sürer</td><td><a data-ref="beta">β</a> 0…1.5</td><td>Her cisim, pazarın büyümesi artı β × T0\'dan önceki kendi ek büyümesiyle başlar. 0 = tüm cisimler aynı hızda büyür. 1 = her cisim ek büyümesinin tamamını korur.</td></tr>
       <tr><td></td><td><a data-ref="kappa">κ</a> 0…0.2</td><td>Ek büyüme adım başına κ oranında küçülür. Yarı ömür yaklaşık 0.69/κ adımdır (κ = 0.028 → yaklaşık 25 adım).</td></tr>
       <tr><td>Boyut etkisi</td><td><a data-ref="alpha">α</a> −0.01…0.01</td><td>α × (kendi log paylaşımı − ortalama log paylaşımı) kadar ekler. 0 üstünde büyükler büyür. 0 altında küçükler yakalar.</td></tr>
       <tr><td>Komşu ele geçirmesi</td><td><a data-ref="G">G</a>, <a data-ref="h">h</a></td><td>Bir cisim, G × Σ<sub>komşular</sub> çekirdek × onların payı × (log paylaşımı cinsinden ne kadar büyük olduğu) kadar alır. Çekirdek yaklaşık h harita birimine kadar uzanır.</td></tr>
       <tr><td>Yerçekimi sürüklenmesi</td><td><a data-ref="Gx">Gx</a>, <a data-ref="fric">friction</a></td><td>Haritadaki cisimleri ağır komşulara doğru hareket ettirir (yumuşak bir 1/r² çekimi). Sürtünme hızı düşürür. Kütleçekimi yalnız konumları değiştirir. Boyutlar değişmez; ancak devralma ya da birleşmeler yeni mesafeleri kullanırsa değişir.</td></tr>
       <tr><td>Birleşmeler</td><td><a data-ref="merge_r">radius</a>, <a data-ref="merge_q">ratio</a></td><td>Bir cisim iki koşulda daha büyük bir cisme katılır. Cisimler arası alışılmış mesafenin yarıçap × katından daha yakındır. Büyük cisim onun boyutunun 1/oran katından büyüktür. Büyük cisim kendi payını alır.</td></tr>
       <tr><td>Doğum ve ölüm</td><td><a data-ref="drop">drop</a>, <a data-ref="entrants">arrivals</a>, <a data-ref="noise">noise</a></td><td>Başlangıç paylarının en küçüğünün yaklaşık yarısının altına düşen cisim ayrılır. Yeni cisimler T0 öncesindeki hızla gelir. Her cisim kendi geçmiş oynaklığında rastgele şoklar alır.</td></tr></table>`,
      { note: "Each rule label has a <b>?</b>. It opens the exact definition in the Reference. When you change a rule, the world runs again. To stop this, set the switch under the Run button to off.", tone: "tip" },
    ],
  },
  {
    id: "fit", title: "Geçmişten bir kural oturt", sum: "“fit” kutuları ve pencerenin neden başlangıçtan önceki olduğu",
    body: [
      `<p>Bir sayının yanındaki <b>fit</b> kutusunu işaretle. Böylece koşu önce o sayıyı <b>öğrenir</b>:</p>
       <ol><li>T0\'da biten pencere üzerinde küçük bir değer ızgarası dener. Pencere koşuyla aynı uzunluktadır. Örneğin 60 adımlık bir koşu, T0\'dan önceki 60 adımdan öğrenir.</li>
       <li>Her değeri o anda gerçekten olanla karşılaştırır.</li>
       <li>En iyi değeri tutar.</li></ol>
       <p>Koşu T0\'dan sonra veri kullanmaz. Bu yüzden uydurulan değer gerçekçidir.</p>
       <table class="hg-t"><tr><th>number</th><th>denenen değerler</th></tr>
       <tr><td>β</td><td>0, 0.5, 1</td></tr><tr><td>κ</td><td>0, 1/36</td></tr><tr><td>α</td><td>−0.004, 0, +0.004</td></tr><tr><td>G</td><td>−0.25, 0, +0.25</td></tr></table>
       <p>“En iyi” en düşük <a data-ref="loss">kayıp</a> demektir: yanlış gruptaki pay − ¼ × kimin büyüdüğünün sıra korelasyonu. Araç uydurulan değerleri kaydırıcılara koyar.</p>`,
    ],
  },
  {
    id: "score", title: "Ne kadar iyi? Puanlar", sum: "üç soru, iki referans ve geçmiş tarihli test",
    body: [
      `<p>Bir koşunun sonu veride olduğunda araç koşuyu gerçekten olanla karşılaştırır:</p>
       <table class="hg-t"><tr><th>score</th><th>meaning</th><th>yetenek yok</th></tr>
       <tr><td><a data-ref="sector_l1">Yanlış grup</a></td><td>Koşunun yanlış sektöre veya bölgeye koyduğu, bütün içindeki pay (|benzetim − gerçek| grup payları toplamının yarısı).</td><td>—</td></tr>
       <tr><td><a data-ref="rank_rho">Kimler büyüdü</a></td><td>Kalan cisimlerde benzetim ile gerçek büyümenin sıra korelasyonu.</td><td>0</td></tr>
       <tr><td><a data-ref="leave_auc">Kimler ayrıldı</a></td><td>Ayrılma olasılığı, gerçekten ayrılan cisimleri ne kadar iyi bulur.</td><td>0.5</td></tr>
       <tr><td><a data-ref="top10">Top 10</a></td><td>Gerçek en büyük on cisimden kaçını buldu.</td><td>—</td></tr></table>
       <p>Araç, puanın yanında her zaman iki referans gösterir:</p>
       <ul><li><b>Hiçbir şey değişmez</b>: başlangıç görüntüsü, değişim yok.</li>
       <li><b>Etkileşim yok</b>: aynı büyüme kuralları; boyut, ele geçirme, yerçekimi ve birleşmeler kapalı.</li></ul>
       <p>Bir kural ancak her iki referanstan da iyiyse işe yarar.</p>
       <p>Tek pencere şans olabilir. <b>Geçmiş tarihlerde test et</b> tüm işlemi bazı geçmiş başlangıç tarihlerinde yeniden yapar. Her seferinde yalnızca o başlangıçtan önceki pencereye uydurur. Sonra kuralların ne sıklıkla kazandığını söyler. Bir koşuyu haritaya yüklemek için tabloda penceresine tıkla.</p>`,
      { acts: [{ act: "tab", args: "score", label: "Puan sekmesini aç" }, { act: "backtest", label: "Geçmiş tarihlerde test et" }] },
    ],
  },
  {
    id: "found", title: "Şimdiye kadar ne buldu", sum: "geçmiş tarihli testlerden gerçekçi sonuçlar",
    body: [
      `<p>Bu sonuçlar geçmiş tarihlerdeki testlerden gelir. Her uydurma yalnız geçmişi kullandı:</p>
       <ul><li><b>S&amp;P 500, beş pencere 2016→2025:</b> momentum, kimin büyüdüğünü +0.15, +0.26, +0.28 ve +0.17 ile, son pencerede −0.18 ile sıralar.
       Uydurma, ele geçirmeyi (G) hiç seçmedi. Sektör paylarında “hiçbir şey değişmez”den iyisi çıkmadı (5 pencerenin 1\'inde). Hiçbir kural en büyük şirketlerin büyümesini gerçekleşmeden önce görmedi (ilk 10 payı %25 → %40%).</li>
       <li><b>Boyut etkisi döneme göre değişir</b>: 2011–16\'da −0.26, 2019–24\'te yaklaşık 0.</li>
       <li><b>Birleşmeleri denetleyemezsin</b> ücretsiz verilerle. Başka bir şirketin satın aldığı şirketler fiyat geçmişinde yer almaz. Pencere başına 26–66 satın almanın yalnız 0–4\'ü benzetimde var.</li>
       <li><b>Ülkeler:</b> yakalama (α &lt; 0, küçükler daha hızlı büyür) ülke büyümesini +0.17 ile +0.24 arasında sıralar. Ama bölgesel payları kötüleştirir.</li></ul>
       <p>Böylece momentum gerçek bir sinyaldir ama küçüktür ve değişir. Etkileşim kuralları denenmesi gereken fikirlerdir. Bilinen kuvvetler değildir.</p>`,
    ],
  },
  {
    id: "own", title: "Kendi verilerin", sum: "boyutların zaman içindeki herhangi bir tablosu",
    body: [
      `<p>Dünya altında <b>Tablon</b> seç. Her satır bir tarihse ve sayılar birer boyutsa (ciro, kullanıcı, nüfus, satış) Data Desk tablosu da kullanılabilir.</p>
       <table class="hg-t"><tr><th>shape</th><th>columns</th></tr>
       <tr><td>wide</td><td>Bir tarih sütunu + varlık başına bir sayısal sütun (sütunları seç ya da tümünü kullan). Gruplar: satır başına bir <code>entity: group</code>.</td></tr>
       <tr><td>long</td><td>Tarih, varlık ve değer sütunları; her varlık için tarih başına bir satır. Bir grup sütunu isteğe bağlıdır.</td></tr></table>
       <p>Tablo en az 3 varlık ve 4 tarih içermeli, boyutlar 0\'ın üstünde olmalı. Boş hücre, varlığın o tarihte yok olduğu demek.</p>
       <p>Başlangıçtan önce 6\'dan az adım varsa bir bağıntı için geçmiş çok azdır. O zaman araç cisimleri gruplarına göre bir çember üstüne yerleştirir.</p>`,
      { note: "The example below has <b>uydurma sayılar</b>. It only shows the shape: the monthly sales of six towns in two groups. One town (Harbour) grows faster.", tone: "warn" },
      { csv: sampleTable().csv, title: "geniş · uydurma sayılar", act: "sample", label: "Data Desk tablosu olarak yükle ve çalıştır" },
    ],
  },
];

const ref = (k, t, d, sig) => ({ k, t, d, sig });
export const REF = [
  ref("beta", "β — büyüme sürer", "The start growth of each body per step = g<sub>m</sub> + β × (g<sub>i</sub> − g<sub>m</sub>). Here g<sub>i</sub> geriye bakış penceresinde adım başına logaritmik büyümesidir (T0\'dan en fazla 36 adım önce). g<sub>m</sub> is the average, where bigger bodies count more. 0 = all bodies grow at the average. 1 = each body keeps its own rate.", "0 … 1.5 · varsayılan 0.5 · uydurabilirsin"),
  ref("kappa", "κ — büyüme söner", "At each step: g ← g − κ (g − g<sub>m</sub>). The extra growth becomes smaller by the same fraction at each step. The half-life is ln 2 / −ln(1 − κ) ≈ 0.69/κ steps. 0 = it never becomes smaller.", "0 … 0.2 · varsayılan 1/36 · sığdırabilirsin"),
  ref("alpha", "α — boyut etkisi", "Her adımda, kalan her cismin log paylaşımı α × (kendi log paylaşımı − kalan cisimlerin ortalama log paylaşımı) kadar alır. α = 0.004 ile geometrik ortalamadan e kat (2.7×) büyük bir cisim adım başına %0.4 fazla pay alır. 0 üstte: zenginler zenginleşir. 0 altta: cisimler boyutça birbirine yaklaşır.", "−0.01 … 0.01 · varsayılan 0 · uydurulabilir"),
  ref("G", "G — komşu ele geçirmesi", "At each step, body i gets G × Σ<sub>j</sub> K<sub>ij</sub> w<sub>j</sub> (ℓ<sub>i</sub> − ℓ<sub>j</sub>). Burada ℓ = log pay, w = pay ve K<sub>ij</sub> = exp(−d<sub>ij</sub>² / 2h²). Above 0, the bigger body grows and its neighbours lose. Below 0, the neighbours come nearer in size.", "−2 … 2 · varsayılan 0 · uydurulabilir"),
  ref("h", "h — komşuluk boyutu", "Ele geçirme çekirdeği harita birimiyle ne kadar uzanır. Araç haritayı, normal cisim merkeze yaklaşık 1 birim uzakta olacak şekilde ölçekler.", "0.05 … 1.5 · default 0.35"),
  ref("Gx", "Gx — yerçekimi sürüklenmesi", "At each step, the velocity of a body gets Gx × Σ<sub>j</sub> w<sub>j</sub> (x<sub>j</sub> − x<sub>i</sub>) / (d² + s²)<sup>3/2</sup>. Here s = 0.15 × the mean distance to the nearest neighbour (this makes the pull soft). Gravity moves positions only.", "0 … 0.01 · default 0"),
  ref("fric", "Friction", "Her adımda: hız ← (1 − sürtünme) × hız + yerçekimi çekimi.", "0 … 0.6 · default 0.15"),
  ref("merge_r", "Yakalama yarıçapı", "Bir cisim, iki koşul doğru olduğunda daha büyük bir cisme katılır. Mesafe, yarıçap × en yakın komşuya ortalama mesafeden azdır. Büyük cismin payı × oran, cismin payından fazladır. 0 = birleşme yok.", "0 … 1.5 · default 0"),
  ref("merge_q", "Birleşme için boyut oranı", "Yalnızca oran × alıcının paylaşımından küçük cisimler ona katılabilir (0.2 = boyutunun beşte biri veya daha azı).", "0.02 … 0.6 · default 0.2"),
  ref("drop", "Tabanın altına düş", "Bir cisim bir gelecekte, log paylaşımı log(başlangıç payının yaklaşık 1. yüzde dilimi) − 0.7 altına düşerse ayrılır. Bu, en küçük üyenin yaklaşık yarısıdır. “Kimler ayrıldı” puanı, cismin geleceklerde ne sıklıkla ayrıldığını kullanır."),
  ref("entrants", "Yeni gelenler (Oort bulutu)", "Adım başına gelenler = T0\'dan önceki geriye bakıştaki oran (en çok 36 adım, Poisson). Her yeni cisim, gerçek bir geçmiş katılımcının göreli boyutunu ve grubunu kopyalar. Bütün göreli olarak geçmiş katılımcıların medyan büyümesiyle büyür. Grubunun merkezine yakın başlar. Tüm yeni cisimler birlikte bütünün yarısından azını tutar."),
  ref("noise", "Her cismin gürültüsü", "At each step: log share += σ<sub>i</sub> ε − σ<sub>i</sub>²/2. Here σ<sub>i</sub> is the volatility of the body before T0, and ε is a new normal value in each future. The 128 futures give the p10–p90 ranges."),
  ref("loss", "Uydurma için kayıp", "Yanlış grup payı − 0.25 × kimin büyüdüğünün sıra korelasyonu, T0\'dan önceki pencerede. Düşük olan daha iyi."),
  ref("sector_l1", "Yanlış grup", "½ Σ<sub>groups</sub> |simulated share − real share|. New bodies count on both sides. 0 = the share of each group is correct."),
  ref("rank_rho", "Kimler büyüdü", "Sonda da olan başlangıç cisimleri için, benzetimdeki ile gerçek pay değişimi arasındaki Spearman sıra korelasyonu. 0 = beceri yok. “Hiçbir şey değişmez”in sıralaması olmadığından — gösterir."),
  ref("leave_auc", "Kimler ayrıldı", "Her cismin ayrılma olasılığının ROC eğrisi altındaki alan, gerçekten olana karşı. Olasılık, cismin ayrıldığı geleceklerin payıdır. 0.5 = şans. “Hiçbir şey değişmez” satırı en küçük cisimleri öne koyar."),
  ref("top10", "Top 10", "Sondaki en büyük on cismin kaçı kendi ilk onunda."),
  ref("purity", "Aynı grup komşuları", "Her cisim için, başlangıç haritasındaki en yakın 5 komşusundan kendi grubunda olanların payı. “Şans”, rastgele konumlardaki değerdir (Σ grup payı²). Şansın çok üstündeki bir değer, birlikte hareket haritasının grupları gerçekten ayırdığı anlamına gelir."),
  ref("persistence", "Hiçbir şey değişmiyor", "Referans: başlangıç resmi, hiçbir değişiklik yok. Araç onu aynı şekilde puanlar."),
  ref("nointeract", "Etkileşim yok", "Referans: kendi büyüme kuralların (β, κ, gürültü, doğum ve ölüm); boyut, ele geçirme, yerçekimi ve birleşmeler kapalı. Etkileşimlerin bir şey katıp katmadığını gösterir."),
  ref("layer", "Layers", "Benzetim = gelecekler boyunca ortalama pay (bir daire). Ne oldu = aynı adımdaki gerçek pay. İkisi de = daire ve bir halka."),
  ref("layout", "Başlangıç haritası / Gelişirken", "Başlangıç haritası: T0\'daki birlikte hareket haritası. Yalnız yerçekimi onu hareket ettirir. Gelişirken: araç her adımda haritayı yeniden çizer. O adımdan önceki penceredeki gerçek verileri kullanır (T0 öncesiyle aynı uzunlukta). Her haritayı öncekine oturtur. Böylece bir cisim yalnız birlikte hareketi değiştiğinde hareket eder."),
  ref("colour", "Colour: group / growth", "Grup = sektör veya bölge. Büyüme = log(şimdiki pay ÷ başlangıçtaki pay), gördüğün katmanda. Yeşil = büyüdü. Kırmızı = küçüldü. Gri = yaklaşık aynı."),
  ref("horizon", "Çalıştırılacak adım sayısı", "Koşu ne kadar ileri gider. Son veri içindeyse araç koşuyu puanlar. Verinin sonundan sonra koşu bir projeksiyondur ve karşılaştırılacak bir şey yoktur."),
  ref("t0", "Start", "Koşu yalnızca bu tarihe kadarki veriyi kullanır. “Sonuç içeren en yeni” = sonu veride bulunan son başlangıç."),
];
