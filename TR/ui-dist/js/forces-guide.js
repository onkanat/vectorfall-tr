// The Particle Lab guide for the force model. Written to ASD-STE100 (see STYLE.md): short sentences, commands for
// instructions, active voice, one term for one thing. Terms: body, world, share, step, force, event, training period,
// tuning period, test period, projection, baseline, the film.

export const LESSONS = [
  {
    id: "what", title: "Bu araç ne yapar", sum: "dört aşama: dünya, öğrenme, test, öngörü",
    body: [
      `<p>Bu araç bir cisim grubunun nasıl büyüdüğünü, hareket ettiğini ve değiştiğini öğrenir. Bir cisim bir şirket ya da bir ülkedir.</p>
       <p>İşin dört aşaması vardır. Bunları bu sırayla yap:</p>
       <table class="hg-t"><tr><th>stage</th><th>ne olduğu</th></tr>
       <tr><td>1 · World</td><td>Şirketleri (S&amp;P 500) ya da ülkeleri seçersin. Araç veriyi ve olayları gösterir.</td></tr>
       <tr><td>2 · Learn</td><td>Araç kuvvetleri eğitim döneminde öğrenir. Test dönemine bakmaz.</td></tr>
       <tr><td>3 · Test</td><td>Araç test dönemi boyunca bir kez koşar. Cevabını gerçekten olanla karşılaştırır.</td></tr>
       <tr><td>4 · Project</td><td>Araç geleceğe doğru koşar. Kendi olaylarını ekleyebilirsin.</td></tr></table>
       <p>Her aşama sonucunu üç basit yöntemle yan yana gösterir. Bunlar referans değerler (baseline). Kuvvetler referansları geçemezse araç bunu söyler.</p>`,
      { acts: [{ act: "stage", args: "world", label: "1. aşamaya git · Dünya", primary: true }] },
    ],
  },
  {
    id: "map", title: "Harita nasıl okunur", sum: "boyut, konum, renk, diskler ve halkalar",
    body: [
      `<table class="hg-t"><tr><th>görürsün</th><th>demektir</th></tr>
       <tr><td>daire boyutu</td><td>Cismin bütün içindeki payı. Dairenin alanı payı gösterir.</td></tr>
       <tr><td>position</td><td>Cismin birlikte hareketi. Birlikte yükselip alçalan cisimler birbirine yakındır. Araç haritayı her adımdan önceki 36 aydan (şirketler) veya 15 yıldan (ülkeler) çizer.</td></tr>
       <tr><td>colour</td><td>Bir şirketin sektörü ya da bir ülkenin bölgesi.</td></tr>
       <tr><td>dolu daire</td><td>Benzetim: tüm geleceklerin ortalaması.</td></tr>
       <tr><td>beyaz halka</td><td>Gerçekte ne olduğu. Halkaları yalnız test döneminde görürsün.</td></tr>
       <tr><td>cross</td><td>Cisim ayrıldı. S&amp;P 500\'den çıktı ya da başka bir şirket onu satın aldı.</td></tr></table>
       <p>Yakınlaşmak için fare tekerleğini çevir. Haritayı taşımak için sürükle. Bir cismi takip etmek için üzerine tıkla.</p>
       <p>Haritanın altındaki kaydırıcı adımlar arasında gezinir. Oynatmak için ▶\'ye bas. Kaydırıcıdaki işaretler olaylar.</p>`,
      { note: "Select <b>Yörünge</b> to see the S&amp;P 500 as a circle. Big companies are near the centre. A company that falls below the 500th place goes out through the edge.", tone: "tip" },
    ],
  },
  {
    id: "forces", title: "Kuvvetler", sum: "verinin ağırlıklandırdığı terimlerden oluşan tek birleşik kuvvet",
    body: [
      `<p>Her adımda bileşik bir kuvvet her cismi iter. Kuvvetin iki parçası vardır.</p>
       <p><b>Büyüme kuvvetleri</b> bir cismin payını değiştirir:</p>
       <ul><li><a data-ref="momentum">İvme</a>: tümünden daha hızlı büyüyen bir cisim o fazla büyümenin bir kısmını korur. Fazla büyüme zamanla küçülür (<a data-ref="halflife">yarı ömür</a>).</li>
       <li><a data-ref="size">Boyut</a>: büyük cisimler daha hızlı büyür ya da küçük cisimler yakalar.</li>
       <li><a data-ref="crowding">Kalabalıklaşma</a>: haritada bir cismin yakınındaki çok kütle onu yavaşlatabilir (rekabet).</li>
       <li><a data-ref="lead">Öncülük</a>: komşularından büyük bir cisim onların payını alabilir.</li>
       <li><a data-ref="contagion">Yayılma</a>: bir cisim, komşuları büyürken büyüyebilir.</li>
       <li><a data-ref="volatility">Oynaklık</a>: çok hareket eden cisimler daha yavaş büyüyebilir.</li>
       <li>Yalnız ülkeler: <a data-ref="catchup">yetişme</a>, <a data-ref="conflict">çatışma</a> ve <a data-ref="nearconflict">yakın çatışma</a>.</li></ul>
       <p><b>Konum kuvvetleri</b> bir cismi haritada hareket ettirir: ağır komşuların <a data-ref="pull">çekimi</a> ve kendi <a data-ref="home">grubuna doğru çekim</a>.</p>
       <p>Bu kuvvetleri sen ayarlamazsın. Araç her kuvvetin ağırlığını eğitim döneminden öğrenir. 0 ağırlık, kuvvetin etkisi olmadığı anlamına gelir.</p>`,
    ],
  },
  {
    id: "learn", title: "Araç nasıl öğrenir", sum: "eğitim dönemi, ayar dönemi ve puan",
    body: [
      `<p>Test dönemi öncesi verinin iki parçası vardır:</p>
       <table class="hg-t"><tr><th>period</th><th>companies</th><th>countries</th><th>use</th></tr>
       <tr><td>training</td><td>2011–2021</td><td>1980–2015</td><td>Araç ağırlıkları burada öğrenir.</td></tr>
       <tr><td>tuning</td><td>2022–2023</td><td>2016–2020</td><td>Araç kurulumu burada seçer. Her kuvvetin ne kattığını da ölçer.</td></tr>
       <tr><td>test</td><td>2024 → verinin sonu</td><td>2021–2025</td><td>Araç burada yalnız bir kez, 3. aşamada koşar.</td></tr></table>
       <p>Öğrenmek için araç benzetimi eğitim döneminde birçok tarihte başlatır. Her başlangıcı 24 ay (şirketler) ya da 5 yıl (ülkeler) ileri koşar. Sonra iki şeyi gerçekten olanla karşılaştırır:</p>
       <ol><li>Kimlerin diğerlerinden daha çok büyüdüğü. Bu, <a data-ref="e_size">büyüme hatası</a>.</li>
       <li>Her cismin haritada nereye gittiği. Bu, <a data-ref="e_pos">konum hatası</a>.</li></ol>
       <p>Araç her hatayı “hiçbir şey değişmez” hatasına böler. Böylece 1.00 puanı, “hiçbir şeyin değişmemesinden iyi değil” demek. Düşük puan daha iyidir.</p>
       <p>Araç GPU\'da (CMA-ES) aynı anda çok sayıda ağırlık kümesi dener. En düşük puanlıyı tutar.</p>`,
      { acts: [{ act: "stage", args: "learn", label: "2. aşamaya git · Öğren", primary: true }] },
    ],
  },
  {
    id: "events", title: "Olaylar", sum: "ani değişimler, olasılıkları ve etkileri",
    body: [
      `<p>Olay ani bir değişimdir. Araç her olayın ne sıklıkta gerçekleştiğini ve neyin olasını artırdığını öğrenir.</p>
       <table class="hg-t"><tr><th>world</th><th>events</th></tr>
       <tr><td>companies</td><td><a data-ref="ev_merger">birleşme</a> · <a data-ref="ev_exit">çıkış</a> · <a data-ref="ev_entry">giriş</a> · <a data-ref="ev_split">bölünme</a> · <a data-ref="ev_collapse">çöküş</a> · <a data-ref="ev_jump">sıçrama</a></td></tr>
       <tr><td>countries</td><td><a data-ref="ev_war">savaş</a> · <a data-ref="ev_civilwar">iç savaş</a> · <a data-ref="ev_uprising">ayaklanma</a> · <a data-ref="ev_coup">darbe</a> · <a data-ref="ev_currency">para çöküşü</a> · ayrılma ve birleşme (yalnız tarih)</td></tr></table>
       <p>Araç her olay için cisim başına adım başına bir <a data-ref="chance">olasılık</a> uydurur. Olasılık o adımdaki olgulara bağlıdır; örneğin bir şirketin boyut sırası ya da bir ülkenin yakınındaki savaş.</p>
       <p>Araç her olay için <a data-ref="effect">etkisini</a> de ölçer: olay gerçekleştiğinde cismin boyutu ne kadar değişmiş.</p>
       <p>In the futures, events happen at their chances. In the S&amp;P 500, a new company takes the place of each company that leaves.</p>`,
      { note: "Araçtan bir sonraki savaşı hangi ülkenin yaşayacağını bilmesini bekleme. Araç savaşların ne sıklıkta olduğunu ve bir savaşın bir ülkeye ne yaptığını bilir. Hepsi bu.", tone: "warn" },
    ],
  },
  {
    id: "test", title: "Testi oku", sum: "puan karnesi ve üç referans",
    body: [
      `<p>Test, ayar döneminin sonunda başlar. Verinin sonuna kadar koşar. Araç bu yılları hiç görmedi.</p>
       <p>Puan kartı dört yöntemi karşılaştırır:</p>
       <table class="hg-t"><tr><th>method</th><th>ne yaptığı</th></tr>
       <tr><td>Kuvvetler</td><td>Öğrenilen tüm kuvvetler.</td></tr>
       <tr><td>Yalnız momentum</td><td>Yalnız momentum ve yarı ömrü, aynı şekilde öğrenilir.</td></tr>
       <tr><td>Yalnız istatistik</td><td>Aynı olgular üzerinde, benzetimsiz düz bir regresyon.</td></tr>
       <tr><td>Hiçbir şey değişmiyor</td><td>Her cisim payını ve yerini korur.</td></tr></table>
       <p>Her satırdaki en iyi değer kalın. Eğer “Kuvvetler” en iyi değilse, kuvvetler bu testte işe yaramıyor demektir. Araç bunu hükümde söyler.</p>
       <p>Olaylar tablosu, gelecek koşularının beklediği ve gerçekten gerçekleşen olayları gösterir.</p>`,
      { acts: [{ act: "stage", args: "test", label: "3. aşamaya git · Test", primary: true }] },
    ],
  },
  {
    id: "project", title: "Geleceği öngör", sum: "öğrenilen olaylar ve kendi senaryoların",
    body: [
      `<p>Öngörü tüm veriyi kullanır, sınama dönemini de. Araç kuvvetleri hepsi üzerinde yeniden öğrenir, sonra 128 gelecek koşar.</p>
       <p>Harita ortalama geleceği gösterir. <b>Olası bir gelecek</b> seçerek olaylarıyla tek bir geleceği gör: birleşmeler, çıkışlar, bölünmeler, yeni şirketler, savaşlar ve darbeler.</p>
       <p>Kendi olayını eklemek için:</p>
       <ol><li>Olayın türünü seç.</li><li>Cismi seç.</li><li>Tarihi yaz.</li><li>İstersen etkinin boyutunu yaz. Yazmazsan araç öğrenilen etkiyi kullanır.</li><li><b>Ekle</b>\'ye tıkla, sonra <b>Öngörüyü çalıştır</b>\'a tıkla.</li></ol>
       <p>Her gelecekte bir senaryo olayı olur. Olaylı koşuyu olayız koşuyla karşılaştır.</p>`,
      { note: "Öngörü yolları zamanla genişler. İlerideki tek bir çizgiye güvenme. Aralığa (p10 ile p90) bak.", tone: "warn" },
      { acts: [{ act: "stage", args: "project", label: "4. aşamaya git · Projeksiyon", primary: true }] },
    ],
  },
  {
    id: "data", title: "Veri nereden geliyor", sum: "tüm ücretsiz kaynaklar ve sınırları",
    body: [
      `<table class="hg-t"><tr><th>data</th><th>source</th></tr>
       <tr><td>S&amp;P 500 üyeleri ve değişiklikleri</td><td>Wikipedia listeleri. Değişiklik günlüğü yaklaşık 2011 öncesinde eksiksiz değildir.</td></tr>
       <tr><td>şirket boyutları</td><td>Fiyatlar (Yahoo) × hisseler (SEC XBRL).</td></tr>
       <tr><td>satın alınan şirketlerin boyutları</td><td>10-K beyannamelerindeki (SEC) halka açık pay. Bu boyutlar tahmindir. Bu şirketlerin fiyatı olmadığı için haritada sektörlerinin ortasında kalırlar.</td></tr>
       <tr><td>ülke boyutları</td><td>Cari dolarla GSYİH (Dünya Bankası). Harita gerçek GSYİH büyümesini kullanır.</td></tr>
       <tr><td>savaşlar, iç savaşlar, isyanlar</td><td>UCDP/PRIO Armed Conflict Dataset, sürüm 25.1.</td></tr>
       <tr><td>coups</td><td>Powell &amp; Thyne darbe verisi (CoupCats).</td></tr>
       <tr><td>döviz çöküşleri</td><td>Dünya Bankası döviz kurları: bir yılda dolar karşısında %30 veya daha fazla kayıp.</td></tr></table>`,
    ],
  },
];

const ref = (k, t, d, sig) => ({ k, t, d, sig });
export const REF = [
  ref("momentum", "İvme", "Her adımda cisim, ek büyümesinin bu kısmını alır. Ek büyüme, bütünün üzerindeki yıllık büyümedir. Araç bunu başlangıçtan önceki 12 ay (şirketler) ya da 5 yıl (ülkeler) üzerinden ölçer. 0.3 değeri, ek büyümenin %30\'unun sürdüğü anlamına gelir.", "öğrenilmiş · büyüme kuvveti"),
  ref("halflife", "Momentum yarı ömrü", "Ek büyümenin yarısının yok olduğu süre. Araç bunu momentumla öğrenir.", "learned · years"),
  ref("size", "Boyut", "Ortalamadan bir standart sapma büyük olan cisimde yıllık büyüme değişimi. 0\'ın üzerinde: büyükler büyür. 0\'ın altında: küçükler yetişir.", "öğrenilmiş · büyüme kuvveti"),
  ref("crowding", "Sıkışma", "Haritada cismin yakınında bir standart sapma fazla kütle için yıllık büyüme değişimi. 0\'ın altı rekabet anlamına gelir.", "öğrenilmiş · büyüme kuvveti"),
  ref("lead", "Komşulara üstünlük", "Komşularından bir standart sapma büyük olan cisimde yıllık büyüme değişimi. 0\'ın üzerinde: onlardan pay alır.", "öğrenilmiş · büyüme kuvveti"),
  ref("contagion", "Bulaşma", "Cismin komşularının ek büyümesinden de aldığı pay. Komşular yakın ve büyük olduğunda daha ağır basar.", "öğrenilmiş · büyüme kuvveti"),
  ref("volatility", "Oynaklık", "Diğerlerinden bir standart sapma fazla hareket eden cisimde yıllık büyüme değişimi.", "öğrenilmiş · büyüme kuvveti"),
  ref("catchup", "Catch-up (countries)", "Kişi başına GSYİH\'si bir standart sapma fazla olan ülkede yıllık büyüme değişimi. 0\'ın altında: yoksul ülkeler daha hızlı büyür.", "öğrenilmiş · büyüme kuvveti"),
  ref("conflict", "Conflict (countries)", "Ülkede çatışma sürerken yıllık büyüme değişimi. Tam ölçekli savaş 1, iç savaş 2/3, ayaklanma 1/3 sayılır.", "öğrenilmiş · büyüme kuvveti"),
  ref("nearconflict", "Yakındaki çatışma (ülkeler)", "Bir ülkenin tüm komşularında tam ölçekli savaş varken yıllık büyüme değişimi. Komşuluk haritada yakınlık, coğrafyada yakınlık ya da ikisi birden olabilir.", "öğrenilmiş · büyüme kuvveti"),
  ref("pull", "Ağır komşuların çekimi", "Cismin haritada her yıl yakınındaki kütleye olan uzaklığın ne kadarını kat ettiği.", "öğrenilmiş · konum kuvveti"),
  ref("home", "Kendi grubuna çekim", "Cismin haritada her yıl kendi sektörünün veya bölgesinin merkezine olan uzaklığın ne kadarını kat ettiği.", "öğrenilmiş · konum kuvveti"),
  ref("blend", "Harita ve coğrafya (ülkeler)", "Ülkeler için cismin komşuları haritadan, coğrafyadan ya da ikisinden birden gelir. Araç %100 harita, 50/50 ve %100 coğrafyayı dener; en iyi ayar puanını veren korunur.", "ayar döneminde seçilenler"),
  ref("e_size", "Büyüme hatası", "Her cismin diğerlerine kıyasla ne kadar büyüdüğündeki ortalama hata. Büyük cisimler daha çok sayılır (ağırlık, payın karekökü). Araç bunu “hiçbir şey değişmez” için aynı hataya böler."),
  ref("e_pos", "Konum hatası", "Benzetimdeki yer ile haritadaki gerçek yer arasındaki ortalama uzaklık. Araç önce benzetim haritasını gerçek haritaya uydurmak için döndürür."),
  ref("e_group", "Grup hatası", "Benzetimin yanlış sektöre ya da bölgeye koyduğu, bütüne ait pay. Farkların toplamının yarısıdır."),
  ref("rank", "Sıra korelasyonu", "Benzetimin cisimleri en hızlı büyümeden en yavaş büyümeye ne kadar iyi sıraladığı. 1 mükemmel. 0 beceri yok."),
  ref("contrib", "Bir kuvvetin katkısı", "Araç bir kuvveti 0\'a sabitler ve ayar puanını yeniden ölçer. Puan kötüleşirse kuvvet işe yarıyor demektir."),
  ref("chance", "Bir olayın olasılığı", "Eğitim dönemi üzerindeki lojistik model, her cisim için adım başına olasılık verir. 8\'den az olay varsa araç tüm cisimler için tek oran kullanır."),
  ref("effect", "Bir olayın etkisi", "Cismin bütüne göre boyutunun, olaydan önceki adımdan olaydan sonraki adıma değişimi. Öngörü yolları eğitim döneminden gerçek etkiler kullanır."),
  ref("ev_merger", "Merger", "Başka bir şirket, şirketi satın alır. Öngörü yollarında alıcı daha büyük bir şirkettir, büyük olasılıkla yakındakilerden biridir. Alıcı, satın aldığı şirketin boyutunu devralır."),
  ref("ev_exit", "Exit", "Şirket boyutu ya da başka bir nedenle S&P 500\'den ayrılır. Film dışında var olmayı sürdürür."),
  ref("ev_entry", "Entry", "Yeni bir şirket S&P 500\'e girer. Öngörü yollarında ayrılan her şirketin yerini yeni bir şirket alır."),
  ref("ev_split", "Split", "Bir şirket, kendisinin bir parçasından yeni bir şirket oluşturur (spin-off)."),
  ref("ev_collapse", "Collapse", "Şirket iflas eder ve ayrılır."),
  ref("ev_jump", "Jump", "Boyut bir ayda 5 standart sapma veya daha fazla değişir."),
  ref("ev_war", "War", "Devletler arasında yılda 25 veya daha fazla ölüme yol açan silahlı çatışma (UCDP). Yalnızca ana taraflar sayılır."),
  ref("ev_civilwar", "İç savaş", "Bir devlet içinde yılda 1.000 veya daha fazla ölüme yol açan silahlı çatışma (UCDP)."),
  ref("ev_uprising", "Uprising", "Bir devlet içinde yılda 25 veya daha fazla ölüme yol açan yeni bir silahlı çatışma (UCDP)."),
  ref("ev_coup", "Coup", "Hükümeti zorla ele geçirme girişimi, başarılı olsun ya da olmasın (Powell & Thyne)."),
  ref("ev_currency", "Döviz çöküşü", "Para birimi bir yılda ABD doları karşısında %30 veya daha fazla değer kaybeder ve bir önceki yıldan 10 puan fazla düşer."),
  ref("film", "Film", "S&P 500, daha büyük bir şirket grubuna açılan bir penceredir. Pencereden düşen şirket çıkar; yok olmuş olmaz."),
  ref("orbit", "Yörünge görünümü", "Merkeze uzaklık boyut sırasını gösterir. Açı haritadan gelir. Şirketler için çember S&P 500\'ün sınırıdır."),
  ref("sample", "Bir olası gelecek", "Öngörü yollarından biri, kendi olaylarıyla. Olabilecekleri gösterir. Bir öngörü değildir."),
];
