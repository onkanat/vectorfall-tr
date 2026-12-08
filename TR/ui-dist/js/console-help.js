// Console help content: the step-by-step Guide and the hierarchical Reference.
// A body is a list of blocks: a string is HTML; {code} is a runnable Python block (Open in editor / Run).
// Code is written with String.raw so backslashes reach Python untouched. Every code block here is run by
// tests on the card before shipping — keep them short and self-contained.
const C = String.raw;

// ---------------------------------------------------------------- the Guide: lessons, in order
export const GUIDE = [
  {
    id: "where", title: "Kodunun nerede çalıştığı", sum: "CPU, GPU ve ücretsiz verilen üç ad",
    body: [
      `<p><b>Çalıştır</b>\'a bastığında VectorFall kodunu sunucuya gönderir. Kodu VectorFall konteynerinde <b>yeni bir Python işlemi</b> olarak başlatır.
       O işlem sıradan Python\'dır. <b>Python\'un kendisi her zaman CPU\'da çalışır</b>: her satır, her <code>for</code> döngüsü, her <code>if</code>.</p>
       <p>GPU (<span data-card="name">bu kart</span>), yalnız ondan <b>CuPy</b> üzerinden istediğinde iş yapar. <code>x * 2</code> gibi bir CuPy işlemi, CPU\'nun karta
       küçük bir program (bir <i>çekirdek</i>) göndermesini sağlar. Kart çekirdeği tüm elemanlar üzerinde aynı anda, kendi <span data-card="cores">çok sayıdaki</span> çekirdeğinde çalıştırır. Veri kartın kendi belleğinde kalır (<span data-card="mem">Makine görünümüne bak</span>).</p>
       <div class="hg-cols"><div><b class="cpu">CPU</b> Python satırları, <code>np.</code> dizileri ve matematik, dosyalar, print, indirmeler, PIL imgeleri</div>
       <div><b class="gpu">GPU</b> <code>cp.</code> dizileri ve üzerlerindeki tüm işlemler, kendi CUDA çekirdeklerin</div></div>
       <p>Kural şudur: <b><code>np</code> = CPU, <code>cp</code> = GPU</b>. İki kütüphanenin işlevleri neredeyse aynıdır. CuPy, NumPy arayüzünün bir kopyasıdır.</p>
       <p>Konsol, kısa kod parçaları aktarımsız çalışsın diye üç adı senin için yükler: <code>np</code>, <code>cp</code> ve <code>vf</code> (ayrıca <code>math</code> ve <code>time</code>).
       Konsol başka bir şey eklemez. Aktarımları aşağıdaki gibi kendin yazarsan sonuç aynı olur ve dosyaların daha kolay okunur.</p>`,
      { code: C`import numpy as np      # diziler makine RAM\'inde; matematik CPU\'da
import cupy as cp       # diziler kartın 1 GB belleğinde; matematik GPU\'da
import vf               # VectorFall\'in görüntü yardımcıları (yalnız bu Konsol\'un içindedir)

a = np.arange(5)        # CPU: makine belleğinde oluşturulur
b = cp.arange(5)        # GPU: kart belleğinde oluşturulur
print(type(a))
print(type(b))
print(b.device)         # onu hangi kart tutuyor
print(a + 10)           # CPU matematiği
print(b + 10)           # GPU matematiği (print göstermek için cevabı geri kopyalar)` },
      `<p>Yukarıdaki blokta <b>Çalıştır</b>\'a bas. Yazdırılan iki satır aynı görünür. Ama ikinci dizi, <code>print</code> isteyene kadar kartta kalır.</p>`,
    ],
  },
  {
    id: "move", title: "Veriyi karttan ve karta taşı", sum: "asarray, asnumpy ve görmediğin kopyalar",
    body: [
      `<p>CPU ile GPU\'nun <b>ayrı bellekleri</b> vardır. Bunları PCIe veri yolu bağlar. Veri bu yolu geçmek zorundadır ve bir kopya, bir hesapla kıyasla yavaştır.
       Bu yüzden veriyi bir kez kopyala, kartta çok iş yap ve yalnız cevabı geri kopyala.</p>
       <table class="tbl hg-t"><tr><th>direction</th><th>how</th></tr>
       <tr><td>CPU → GPU</td><td><code>cp.asarray(np_array)</code></td></tr>
       <tr><td>GPU → CPU</td><td><code>cp.asnumpy(x)</code> veya <code>x.get()</code></td></tr>
       <tr><td>GPU → CPU, quietly</td><td><code>float(x)</code>, <code>int(x)</code>, <code>print(x)</code>, <code>x.tolist()</code>, <code>if x &gt; 0:</code>. Her biri veriyi kopyalar ve kartı bekler.</td></tr></table>`,
      { code: C`import numpy as np
import cupy as cp

host = np.random.rand(1_000_000).astype(np.float32)   # CPU: a million numbers in host RAM
dev = cp.asarray(host)            # copy CPU -> GPU (about 4 MB over PCIe)
dev = dev * 2 + 1                 # GPU: two kernels, the data stays on the card
back = cp.asnumpy(dev)            # copy GPU -> CPU (the same as dev.get())
print(type(back), back[:3])
print(float(dev.sum()))           # float() copies one number back, after waiting for the GPU` },
      `<p>İki diz türü tek ifadede karıştırılamaz. CuPy hata vererek durur. Görünmez bir kopya çıkarmaz:</p>`,
      { code: C`import numpy as np
import cupy as cp

try:
    cp.arange(3) + np.arange(3)
except TypeError as e:
    print("bir GPU ve bir CPU dizisi karıştırıldığında:", e)

print(cp.arange(3) + cp.asarray(np.arange(3)))   # copy first, then it works` },
    ],
  },
  {
    id: "whole", title: "Bütün dizilerle düşün", sum: "her işlem = her eleman üzerinde tek bir çekirdek",
    body: [
      `<p>Bir milyon eleman üzerinde Python <code>for</code> döngüsü <b>CPU\'da</b> bir milyon kez koşar. Aynı hesabı tek bir dizi ifadesi olarak yazarsan,
       tek bir kez koşar ve kart o milyon elemanın tamamını paralel işler. GPU için en önemli fikir budur.</p>`,
      { code: C`import math, time
import cupy as cp

x = cp.linspace(0, 2 * math.pi, 1_000_000, dtype=cp.float32)
y = cp.sin(x) ** 2 + cp.cos(x) ** 2; float(y[0])   # warm-up: the first use of each operation loads it

t = time.time()
y = cp.sin(x) ** 2 + cp.cos(x) ** 2     # a few kernels over all million numbers, no Python loop
float(y.max())                           # wait for the answer
whole = time.time() - t
print("bütün dizi, 1.000.000 eleman:", round(whole * 1000, 2), "ms")

t = time.time()
for i in range(1000):                    # the slow way: a CPU loop, copying one element back from the card each step
    v = math.sin(float(x[i])) ** 2 + math.cos(float(x[i])) ** 2
each = (time.time() - t) / 1000
print("birer birer, 1.000 eleman:", round(each * 1000 * 1000, 1), "ms")
print("1.000.000\'un tamamı için tek tek yaklaşık … sürer", round(each * 1_000_000, 1), "s  ->",
      round(each * 1_000_000 / whole), "x slower")` },
      `<p><b>Yayma (broadcasting)</b> ile farklı biçimli diziler birleşir. Bir sütun <code>(4, 1)</code> ile bir satır <code>(1, 5)</code> çarpımı <code>(4, 5)</code> tablosu verir.
       Sütunu oluşturmak için <code>[:, None]</code> uzunluğu 1 olan bir eksen ekler.</p>`,
      { code: C`import cupy as cp

col = cp.arange(4)[:, None]     # biçim (4, 1)
row = cp.arange(5)[None, :]     # biçim (1, 5)
print(col * row)                # biçim (4, 5): kartta kurulan bir çarpım tablosu` },
    ],
  },
  {
    id: "matmul", title: "Matrisler ve @ operatörü", sum: "a @ b ne demek, ve CPU ile GPU arasındaki yarış nasıl işliyor",
    body: [
      `<p><code>@</code>, <b>matris çarpımı</b> için Python operatörüdür (Python 3.5\'ten beri). <code>a @ b</code>, <code>xp.matmul(a, b)</code> ile aynıdır.
       <i>i</i>. satır (<code>a</code>\'da) ile <i>j</i>. sütununun (<code>b</code>\'de) iç çarpımı <i>(i, j)</i> elemanını verir.
       Bu, <b>her elemanın çiftiyle çarpımı değildir</b>. O çarpım <code>a * b</code>\'dir.</p>
       <p>İki n×n matris için <code>@</code>, 2n³ aritmetik işlem yapar. n = 2000\'de bu 16 milyardır. CuPy dizisinde <code>@</code>, kartta NVIDIA cuBLAS kütüphanesini çağırır.</p>`,
      { code: C`import cupy as cp
import vf

a = cp.array([[1, 2], [3, 4]], dtype=cp.float32)
b = cp.array([[5, 6], [7, 8]], dtype=cp.float32)
print("a * b  (element by element)\n", a * b)
print("a @ b  (matrix product)\n", a @ b)

n = 2000
m = cp.random.random((n, n), dtype=cp.float32)
ms = vf.timeit(lambda: m @ m)            # average time on the card, properly synchronised
print(n, "x", n, "matrix product:", round(ms, 1), "ms =", round(2 * n ** 3 / ms / 1e6, 1), "GFLOP/s")` },
      `<p><b>Yarış örneği, satır satır.</b> Its function has a parameter with the name <code>xp</code>. That parameter is a <i>module</i>, not a number.
       Give <code>np</code> to run the function on the CPU. Give <code>cp</code> to run it on the card. The two libraries have the same functions, so one function works for both.
       <code>vf.race(fn, 2000)</code> calls <code>fn(np, 2000)</code>, then <code>fn(cp, 2000)</code>. Her çağrının süresini ölçer ve çubukları çizer.
       CPU tarafı <b>tek makine çekirdeğinde</b> NumPy\'dir. VectorFall, NumPy\'yi tek iş parçacığında tutar; böylece NumPy sunucuyla yarışmaz.</p>`,
      { code: C`import numpy as np
import cupy as cp
import vf

def multiply(xp, n):                     # xp is np (CPU) or cp (GPU)
    a = xp.ones((n, n), dtype=xp.float32)
    return a @ a

on_cpu = multiply(np, 400)               # NumPy: runs on the CPU
on_gpu = multiply(cp, 400)               # CuPy: runs on the card
print(type(on_cpu).__module__, type(on_gpu).__module__)
vf.race(multiply, 2000)                  # both, timed, with a speed-up bar` },
    ],
  },
  {
    id: "async", title: "Kart önden çalışır: gerçekçi süreler", sum: "CuPy çekirdekleri bir kuyruğa koyar, bu yüzden ölçmeden önce eşitle",
    body: [
      `<p>Bir CuPy çağrısı <b>iş kuyruğa girince döner</b>, iş bitince değil. Kart işi yaparken CPU devam eder.
       Bu hız için iyidir. Ama <code>time.time()</code>, önce kartı beklemediğin sürece bir CuPy satırının etrafında neredeyse hiçbir şey ölçmez.</p>`,
      { code: C`import time
import cupy as cp

x = cp.random.random((3000, 3000), dtype=cp.float32)
x @ x; cp.cuda.Device().synchronize()     # warm-up: the first call loads cuBLAS

t = time.time()
y = x @ x                                 # queued...
queued = time.time() - t
cp.cuda.Device().synchronize()            # ...now wait for the card to finish
done = time.time() - t
print("sonra döndü", round(queued * 1000, 2), "ms; sonra bitti", round(done * 1000, 1), "ms")

start, end = cp.cuda.Event(), cp.cuda.Event()   # or time on the card itself
start.record(); y = x @ x; end.record(); end.synchronize()
print("kartta ölçülen:", round(cp.cuda.get_elapsed_time(start, end), 1), "ms")` },
      `<p><code>vf.timeit(fn)</code>, ısınmayı ve senkronizasyonu senin için yapar. Ortalama süreyi milisaniye olarak döndürür.</p>`,
    ],
  },
  {
    id: "dtype", title: "float32 is the card's native speed", sum: "örnekler neden dtype=cp.float32 diyor",
    body: [
      `<p><span data-card="name">bu kart</span> 32-bit floatları tam hızda yapar. 64-bit floatları ise kâğıt üzerinde bu hızın yalnız <b><span data-card="fp64">küçük bir bölümü</span></b> hızında yapar (GeForce ve Quadro kartların çoğu: 1/24 ile 1/64). Aşağıdaki kodla kendi kartında ölç.
       NumPy ve CuPy\'de varsayılan tür <code>float64</code>\'tür. Bu kartta, kesinliği yeterli olduğunda <code>float32</code> iste. Grafik, ses, istatistik ve ML için neredeyse her zaman yeterlidir.</p>`,
      { code: C`import cupy as cp
import vf

for dt in (cp.float32, cp.float64):
    a = cp.random.random((1500, 1500)).astype(dt)
    print(dt.__name__, round(vf.timeit(lambda: a @ a), 1), "ms")

print(cp.random.random(3).dtype, "<- the default")
print(cp.random.random(3, dtype=cp.float32).dtype, "<- what you usually want here")` },
    ],
  },
  {
    id: "memory", title: "1 GB: bellek ve batch'ler", sum: "ne kadar boş olduğu, bellek havuzu ve parçalar hâlinde çalışma",
    body: [
      `<p>Kartın 1&nbsp;GB belleği vardır. Ekran ve VectorFall\'in kendisi de bu belleği kullanır. Bir float32 4 bayttır, yüzden 100 milyonu 400&nbsp;MB doldurur.
       CuPy boş belleği hızlı yeniden kullanım için bir <b>havuzda</b> tutar. <code>free_all_blocks()</code> belleği karta geri verir.</p>`,
      { code: C`import cupy as cp

free, total = cp.cuda.Device().mem_info
print("card:", free // 2**20, "MB boş", total // 2**20, "MB")

pool = cp.get_default_memory_pool()
x = cp.zeros((50, 1024, 1024), cp.float32)          # 200 MB
print("kullanımda:", pool.used_bytes() // 2**20, "MB")
del x                                               # freed, but kept in the pool
print("kullanımda:", pool.used_bytes() // 2**20, "MB; havuzca tutulan:", pool.total_bytes() // 2**20, "MB")
pool.free_all_blocks()                              # give it back to the card
print("havuzca tutulan:", pool.total_bytes() // 2**20, "MB")` },
      `<p>Veri sığmazsa işi <b>batch\'ler</b> hâlinde yap. Batch\'ler arasında yalnız toplamları sakla. "bir milyon rastgele yürüyüş" örneği böyle çalışır.</p>`,
      { code: C`import cupy as cp

try:
    big = cp.zeros((2000, 1024, 1024), cp.float32)   # 8 GB: will not fit
except cp.cuda.memory.OutOfMemoryError as e:
    print("çok büyük:", str(e)[:80])

total, n = 0.0, 0
for batch in range(20):                               # 20 x 10 million numbers, 40 MB at a time
    x = cp.random.random(10_000_000, dtype=cp.float32)
    total += float(x.sum()); n += x.size
print("ortalaması", n, "numbers:", total / n)` },
    ],
  },
  {
    id: "ewk", title: "Kendi çekirdeğin: ElementwiseKernel", sum: "her eleman üzerinde koşan tek satır C",
    body: [
      `<p>Bir formül birkaç CuPy işlemi gerektirebilir. Her işlem bellekte ayrı bir gezintidir. Bu işlemleri <b>tek</b> bir çekirdekte birleştirebilirsin.
       Tek eleman için gövdeyi C ile yazarsın. CuPy döngüyü yazar, bir kez derler (ve önbellekte tutar) ve kartta çalıştırır.</p>
       <p>İmza önce girdileri, sonra türleriyle çıktıları verir. Aşağıda <code>x</code> ve <code>y</code> birer elemandır.</p>`,
      { code: C`import cupy as cp

soft_clip = cp.ElementwiseKernel(
    "float32 x, float32 limit",              # girdiler  (bir skaler her elemana yayılır)
    "float32 y",                             # çıktı
    "y = limit * tanhf(x / limit)",          # C, kartta her eleman için bir kez çalışır
    "soft_clip")

x = cp.linspace(-10, 10, 9, dtype=cp.float32)
print(x)
print(soft_clip(x, cp.float32(3.0)))` },
    ],
  },
  {
    id: "raw", title: "Kendi çekirdeğin: RawKernel ile CUDA C", sum: "iş parçacıkları, bloklar ve kendi indekslerin",
    body: [
      `<p>A <code>RawKernel</code> gerçek bir CUDA C işlevidir. Onu bir ... ile başlatırsın <b>grid</b> of <b>blocks</b>. Each block contains <b>threads</b>.
       Each thread runs the full function one time. It finds its own element from <code>blockIdx</code>, <code>blockDim</code> and <code>threadIdx</code>.</p>
       <p>Başlatma şöyledir: <code>kernel((blocks,), (threads_per_block,), (arguments...))</code>. C imzasıyla eşleşmesi için
       her skalere tam bir tür ver, örneğin <code>cp.int32(n)</code>.</p>`,
      { code: C`import cupy as cp

src = r'''
extern "C" __global__ void saxpy(const float a, const float* x, float* y, const int n) {
    int i = blockIdx.x * blockDim.x + threadIdx.x;   // this thread's element
    if (i < n) y[i] = a * x[i] + y[i];               // the last block may run past the end
}
'''
saxpy = cp.RawKernel(src, "saxpy")

n = 1_000_000
x = cp.ones(n, dtype=cp.float32)
y = cp.arange(n, dtype=cp.float32)
threads = 256                                 # threads per block
blocks = (n + threads - 1) // threads         # enough blocks to cover n
saxpy((blocks,), (threads,), (cp.float32(2.0), x, y, cp.int32(n)))
print(y[:5], "...", y[-1])` },
    ],
  },
  {
    id: "watchdog", title: "İki saniye kuralı", sum: "bir ekranı da süren kart uzun çekirdekleri durdurur",
    body: [
      `<p>Bir kart da ekran sürüyorsa sürücü <b>yaklaşık 2 saniyeden uzun çalışan bir çekirdeği</b> durdurur. <span data-card="watchdog">Makine görünümü, bunun kartın için geçerli olup olmadığını söyler.</span>
       Sonra <code>cudaErrorLaunchTimeout</code> görürsün ve koşunun geri kalanı başarısız olur. Tam bir koşu en fazla 60&nbsp;s sürebilir. Yalnız her başlatma kısa olmalıdır.</p>
       <p>Onarım her zaman aynıdır: <b>işi bir Python döngüsünde birçok kısa başlatmaya böl</b>. Aşağıdaki her satır ayrı ve hızlı bir başlatmadır.</p>`,
      { code: C`import cupy as cp
import vf

w, h = 1200, 800
y, x = cp.mgrid[-1.2:1.2:h * 1j, -1.8:1.8:w * 1j]
z = (x + 1j * y).astype(cp.complex64)
c = cp.complex64(-0.70 + 0.27j)
count = cp.zeros(z.shape, cp.float32)
for i in range(200):              # 200 tiny launches rather than one long one
    z = z * z + c
    count += cp.abs(z) < 2
vf.show(cp.log1p(count), "Julia kümesi: 200 kısa başlatma")` },
    ],
  },
  {
    id: "show", title: "Sonuçları göster", sum: "vf.show, vf.plot, vf.table",
    body: [
      `<p><code>print</code>, Çıktı sekmesine metin gönderir. <code>vf</code> yardımcıları resimleri, grafikleri ve tabloları oraya koyar. CuPy veya NumPy dizilerini kabul eder.
       GPU verisini geri kopyalamayı senin için yaparlar.</p>`,
      { code: C`import cupy as cp
import vf

t = cp.linspace(0, 1, 500, dtype=cp.float32)
vf.plot(t, cp.sin(40 * t) * cp.exp(-3 * t), title="vf.plot: sönümlenen bir dalga")

img = cp.outer(cp.sin(cp.linspace(0, 9, 256)), cp.cos(cp.linspace(0, 9, 384)))
vf.show(img, "vf.show: her 2B dizi gri tonlamalı bir resme dönüşür")

vals = cp.random.normal(size=100_000, dtype=cp.float32)
counts, edges = cp.histogram(vals, 30)
vf.plot(edges[:-1], counts, kind="bar", title="vf.plot kind=\'bar\': bir histogram")
vf.table([["ortalama", float(vals.mean())], ["std", float(vals.std())]], ["istatistik", "değer"])` },
    ],
  },
  {
    id: "data", title: "Kendi dosyalarını ve VectorFall verisini kullan", sum: "~/scripts, indirmeler ve Text Engine",
    body: [
      `<p>İşlemin <b>~/scripts</b> içinde başlar (soldaki Çalışma Alanı). Böylece kodun oradaki dosyaları adlarıyla açabilir. İndirmeler, dosyalar ve PIL CPU\'da çalışır.
       Sonucu kartta işlemek için <code>cp.asarray</code> ile oraya taşı.</p>
       <p><code>vf.text</code>, Text Engine\'deki korpus için VectorFall sunucusuna sorar. Bu iş senin işleminde değil, sunucunun GPU kuyruğunda çalışır.</p>`,
      { code: C`import os
import numpy as np
import cupy as cp
import vf

print("çalışma klasörü:", os.getcwd(), "->", sorted(os.listdir("."))[:8])

with open("guide_demo.csv", "w") as f:              # CPU: write a small file
    f.write("x,y\n" + "\n".join("{},{}".format(i, i * i) for i in range(10)))
data = cp.asarray(np.loadtxt("guide_demo.csv", delimiter=",", skiprows=1))   # CPU reads, then copy to the card
print("kartta y'nin toplamı:", float(data[:, 1].sum()))
os.remove("guide_demo.csv")

try:
    r = vf.text.search("the")
    print("Text Engine modülü:", r["count"], "matches for 'the'")
except Exception as e:
    print("Text Engine'de korpus yüklenmedi:", e)` },
    ],
  },
  {
    id: "outside", title: "Konsol dışında çalıştır", sum: "terminal, sade Python ve nelerin değiştiği",
    body: [
      `<p>Düzenleyicinin altındaki <b>Uçbirim</b>, ~/scripts içinde gerçek kabuk komutları çalıştırır. Orada <code>python3 myfile.py</code> dosyanı
       <b>sade Python</b> olarak çalıştırır, Konsol koşu ortamı olmadan:</p>
       <ul><li>Terminal senin için hiçbir şey yüklemez. <code>numpy</code> ve <code>cupy</code> kütüphanelerini kendin içe aktar (bu kılavuzdaki örnekler böyle yapar).</li>
       <li><code>vf</code> orada kullanılamaz, çünkü Çıktı sekmesine çizer. <code>print</code> kullan.</li>
       <li>Terminal bir komutu 30 saniye sonra durdurur.</li></ul>
       <p>Kartı, belleğini ve onu kullanan işlemleri görmek için terminale <code>nvidia-smi</code> yaz. Komut dosyan koşarken o listede yer alır.</p>
       <p>Koşu ortamının tam olarak ne yaptığını görmek için <b>Referans → Ortam → Çalıştır ne yapar</b> bölümünü aç. Kaynağın tamamını gösterir.</p>`,
    ],
  },
];

// ---------------------------------------------------------------- the Reference: a tree of topics
// node: {t, kids:[...]} or a leaf {id, t, sig?, keys?, body}
export const REF = [
  { t: "Environment", kids: [
    { id: "env-names", t: "Önceden yüklenmiş adlar", keys: ["np", "cp", "vf", "math", "time", "numpy", "cupy"], body: [
      `<p>Kodun bu adlarla başlar. Konsol\'un eklediği tek şeyler bunlardır:</p>
       <table class="tbl hg-t"><tr><td><code>np</code></td><td><code>numpy\'yi np olarak içe aktar</code> — <b class="cpu">CPU</b> üzerinde diziler ve matematik</td></tr>
       <tr><td><code>cp</code></td><td><code>cupy\'yi cp olarak içe aktar</code> — <b class="gpu">GPU</b> üzerinde diziler ve matematik</td></tr>
       <tr><td><code>vf</code></td><td>VectorFall görüntü yardımcıları (bkz. <i>vf yardımcıları</i>). <code>vf\'i içe aktar</code> de çalışır.</td></tr>
       <tr><td><code>math</code>, <code>time</code></td><td>standart modüller</td></tr></table>
       <p>Sürümler Python 3.6, NumPy 1.19 ve CuPy 9.6. Pillow (<code>PIL\'den Image\'ı içe aktar</code>) ve <code>cupyx.scipy</code> (imge ve sinyal rutinleri) de kullanılabilir.</p>`] },
    { id: "env-run", t: "Çalıştır ne yapar", keys: ["run", "harness", "vfh"], body: [
      `<ol><li>VectorFall, düzenleyici metnini sunucuda geçici bir dosyaya kaydeder.</li>
       <li>Yeni bir işlem, o dosyada <code>python3 /srv/app/vfh.py</code> çalıştırır. İşlem ~/scripts içinde başlar.</li>
       <li>Koşu ortamı numpy, cupy, math ve time\'ı içe aktarır, <code>vf</code>\'i oluşturur ve <code>print</code> çıktısını Çıktı sekmesine gönderir.</li>
       <li>Kodunu çalıştırır ve kartın tamamlamasını bekler (<code>synchronize</code>). Sonra süreyi ya da hatayı gösterir. Kendi satırlarını hata izinden siler.</li>
       <li>İşlem durur. Tüm kart belleği serbest kalır.</li></ol>
       <p><button class="btn ghost xs" data-harness>Koşu ortamı kaynağını göster</button></p><div class="hg-harness"></div>`] },
    { id: "env-limits", t: "Limits", keys: ["limit", "timeout", "stop"], body: [
      `<table class="tbl hg-t"><tr><td>koşu süresi</td><td>Her Çalıştırma için 60 s. Sonra VectorFall koşuyu durdurur. <b>Durdur</b> hemen bitirir.</td></tr>
       <tr><td>tek çekirdek</td><td>yaklaşık 2 s. Sonrasında ekran sürücüsü onu durdurur (bkz. <i>Zaman ve senkron → İki saniye kuralı</i>).</td></tr>
       <tr><td>kart belleği</td><td>Toplam 1 GB. Ekran ve VectorFall de bunu kullanır. <code>cp.cuda.Device().mem_info</code> ile kontrol et.</td></tr>
       <tr><td>CPU</td><td>2 makine çekirdeği. NumPy yalnız bir iş parçacığı kullanır.</td></tr>
       <tr><td>files</td><td>İşlemin ~/scripts içinde başlar. Oraya kaydettiğin dosyalar Çalışma Alanı\'nda görünür.</td></tr>
       <tr><td>terminal</td><td>komut başına 30 s</td></tr></table>`] },
    { id: "env-where", t: "CPU mu GPU mu? Kurallar", keys: ["cpu", "gpu", "host", "device"], body: [
      `<table class="tbl hg-t"><tr><th>CPU\'da çalışır</th><th>GPU\'da çalışır</th></tr>
       <tr><td>her Python ifadesi, döngüsü ve <code>if</code>\'i</td><td><code>cp</code> dizisi üzerindeki her işlem</td></tr>
       <tr><td>every <code>np</code> function</td><td><code>@</code>, <code>+</code>, <code>cp.sin</code>, <code>.sum()</code> … <code>cp</code> dizileri üzerinde</td></tr>
       <tr><td>dosyalar, indirmeler, PIL, <code>print</code></td><td><code>ElementwiseKernel</code>, <code>RawKernel</code></td></tr>
       <tr><td><code>vf</code> yardımcıları (veriyi geri kopyaladıktan sonra)</td><td><code>cupyx.scipy</code> routines</td></tr></table>
       <p>Hızlı bir sınav: <code>type(x)</code>, <code>cupy.ndarray</code> ise veri karttadır.</p>`] },
  ] },
  { t: "Python söz dizimi", kids: [
    { id: "py-at", t: "@  matris çarpımı", keys: ["@", "matmul"], body: [
      `<p><code>a @ b</code> matris çarpımıdır, <code>xp.matmul(a, b)</code> ile aynıdır (Python 3.5+). <code>a * b</code> eleman eleman çarpar.
       Biçimler uyuşmalı: (m, k) @ (k, n) → (m, n). Vektör için <code>M @ v</code> matrisle vektörü çarpar.</p>`,
      { code: C`import cupy as cp
M = cp.array([[2, 0], [0, 3]], dtype=cp.float32)
v = cp.array([1, 1], dtype=cp.float32)
print(M @ v)       # [2. 3.]
print(M * M)       # eleman eleman` }] },
    { id: "py-broadcast", t: "Broadcasting, None", keys: ["broadcast", "None", "newaxis"], body: [
      `<p>İki dizi, biçimleri sağdan eşleşirse birleşir. 1 boyutu uymak için uzar. <code>x[:, None]</code> (veya <code>x[:, cp.newaxis]</code>) bir satırı sütuna çevirir.</p>`,
      { code: C`import cupy as cp
x = cp.arange(3)
print(x[:, None] + x[None, :] * 10)    # (3,1) + (1,3) -> (3,3)` }] },
    { id: "py-slice", t: "Dilimler ve indeksler", keys: ["slice", "index", "mask"], body: [
      `<p><code>x[a:b:step]</code> bir aralık verir. <code>x[r, c]</code> tek bir eleman verir. <code>x[mask]</code>, True/False dizisinin True olduğu elemanları verir.
       Dilimleme, aynı kart belleğinin bir <b>görünümüdür</b>, kopya değil.</p>`,
      { code: C`import cupy as cp
x = cp.arange(10)
print(x[2:8:2], x[-1])
print(x[x % 3 == 0])     # True/False maskı, kartta hesaplanır
v = x[:3]; v[:] = 99     # bir görünüm: bu x\'i de değiştirir
print(x)` }] },
    { id: "py-lambda", t: "lambda", keys: ["lambda"], body: [
      `<p><code>lambda: a @ a</code> is a small function without a name and without arguments. <code>vf.timeit(lambda: a @ a)</code> gives the <i>work</i> to the timer.
       Thus the timer can run the work several times. Without lambda, Python runs the work one time and gives only the result.</p>`] },
    { id: "py-underscore", t: "1_000_000", keys: ["_"], body: [`<p>Sayılardaki alt çizgiler yalnız okumayı kolaylaştırır: <code>1_000_000 == 1000000</code> (Python 3.6+).</p>`] },
  ] },
  { t: "Arrays", kids: [
    { id: "ar-create", t: "Dizi oluştur", sig: "zeros · ones · full · empty · arange · linspace · mgrid · eye · array", keys: ["zeros", "ones", "full", "empty", "arange", "linspace", "mgrid", "eye", "array"], body: [
      `<p>Bunların tümü diziyi doğrudan kartta oluşturur. 64 bit gerekmedikçe <code>dtype=cp.float32</code> ver.</p>`,
      { code: C`import cupy as cp
print(cp.zeros((2, 3), cp.float32))
print(cp.full(4, 7.5, cp.float32))
print(cp.arange(0, 1, 0.25))
print(cp.linspace(0, 1, 5, dtype=cp.float32))
y, x = cp.mgrid[0:2, 0:3]          # koordinat ızgaraları, imgeler için kullanılır
print(x)
print(cp.eye(3, dtype=cp.float32))` }] },
    { id: "ar-random", t: "Rastgele sayılar", sig: "random · normal · randint · seed · shuffle", keys: ["random", "normal", "randint", "seed", "shuffle", "uniform"], body: [
      `<p>Kart rastgele sayıları hızlı üretir. <b>Varsayılan dtype float64\'tür.</b> <code>dtype=cp.float32</code> değerini <code>random</code> ve <code>normal</code> işlevlerine ver.
       <code>cp.random.seed(n)</code> koşuları yeniden üretilebilir yapar.</p>`,
      { code: C`import cupy as cp
cp.random.seed(1)
print(cp.random.random(4, dtype=cp.float32))            # [0, 1) içinde düzgün
print(cp.random.normal(0, 1, 4, dtype=cp.float32))      # çan eğrisi
print(cp.random.randint(0, 6, 10) + 1)                  # zar` }] },
    { id: "ar-props", t: "Properties", sig: "shape · dtype · size · nbytes · ndim · device", keys: ["shape", "dtype", "size", "nbytes", "ndim"], body: [
      { code: C`import cupy as cp
x = cp.zeros((1000, 1000), cp.float32)
print(x.shape, x.dtype, x.size, x.ndim)
print(x.nbytes // 2**20, "MB, şu kartta:", x.device)` }] },
    { id: "ar-dtype", t: "dtypes", sig: "float32 · float64 · int32 · uint8 · complex64 · astype", keys: ["astype", "float32", "float64", "int32", "uint8", "complex64"], body: [
      `<p>Kartların çoğunda <code>float32</code> ve <code>complex64</code> kullan. 64 bit kat kat daha yavaştır (bu kart için <span data-card="fp64">Makine görünümüne bak</span>). Imgeler genellikle <code>uint8</code>\'dir. <code>x.astype(t)</code> türü dönüştürür. Kartta bir kopya yapar.</p>`] },
    { id: "ar-shape", t: "Yeniden biçimlendir ve birleştir", sig: "reshape · ravel · T · concatenate · stack · where", keys: ["reshape", "ravel", "T", "transpose", "concatenate", "stack", "where"], body: [
      { code: C`import cupy as cp
x = cp.arange(6)
m = x.reshape(2, 3)
print(m, m.T, sep="\n")
print(cp.concatenate([x, x]))
print(cp.stack([x, x * 10]))
print(cp.where(x > 2, x, -1))     # pick per element` }] },
  ] },
  { t: "Veri taşı", kids: [
    { id: "mv-asarray", t: "cp.asarray", sig: "cp.asarray(a, dtype=None)", keys: ["asarray"], body: [
      `<p>Bir NumPy dizisini (veya listeyi) makine belleğinden <b>karta</b> kopyalar. Girdi zaten bir CuPy dizisiyse kopya yapmaz.</p>`] },
    { id: "mv-asnumpy", t: "cp.asnumpy / .get()", sig: "cp.asnumpy(x) · x.get()", keys: ["asnumpy", "get"], body: [
      `<p>Bir CuPy dizisini karttan <b>makine belleğine geri</b>, NumPy dizisi olarak kopyalar. İlk olarak o veri için kuyruktaki tüm işi bekler.</p>`] },
    { id: "mv-hidden", t: "Görmediğin kopyalar", keys: ["float", "int", "print", "tolist", "item", "bool"], body: [
      `<p>Bunların tümü karttan kopyalar ve onu bekler: <code>float(x)</code>, <code>int(x)</code>, <code>x.item()</code>, <code>print(x)</code> ve <code>x.tolist()</code>.
       <code>if</code> ya da <code>while</code> içinde bir GPU değeri de bunu yapar. Bir kopya ucuzdur. Hızlı bir döngünün her yinelemesindeki bir kopya, koşu süresinin çoğunu alabilir.</p>`] },
    { id: "mv-mix", t: "birlikte np ve cp", keys: ["TypeError", "mix"], body: [
      `<p>Bir NumPy dizisi ve bir CuPy dizisi içeren ifade <code>TypeError</code> verir. İlk olarak bir tarafı <code>cp.asarray</code> veya <code>cp.asnumpy</code> ile taşı.</p>`] },
  ] },
  { t: "Maths", kids: [
    { id: "m-elem", t: "Eleman elemana", sig: "İşlem ve işlevler: + − * / ** · sin cos exp log sqrt abs · maximum minimum clip", keys: ["sin", "cos", "exp", "log", "sqrt", "abs", "maximum", "minimum", "clip", "tanh", "hypot", "log1p"], body: [
      `<p>Her biri tüm elemanlar üzerinde tek bir çekirdektir. Her biri kartta yeni bir dizi döndürür.</p>`,
      { code: C`import cupy as cp
x = cp.linspace(0.1, 2, 5, dtype=cp.float32)
print(cp.sqrt(x), cp.exp(x), cp.clip(x, 0.5, 1.5), sep="\n")
# karekök, üstel ve sınırlama` }] },
    { id: "m-reduce", t: "Reductions", sig: "sum · mean · std · min · max · argmax · cumsum · axis=", keys: ["sum", "mean", "std", "min", "max", "argmax", "argmin", "cumsum", "axis"], body: [
      `<p>Bunlar bir diziyi daha az sayıya indirger. <code>axis=0</code> sütunlar boyunca aşağı çalışır. <code>axis=1</code> satırlar boyunca çalışır. Sonuç, üzerine <code>float()</code> çağırana kadar kartta kalır (0-b dizisi olarak).</p>`,
      { code: C`import cupy as cp
m = cp.arange(12, dtype=cp.float32).reshape(3, 4)
print(m.sum(), m.sum(axis=0), m.mean(axis=1), m.argmax(), sep="\n")
# toplam, sütun toplamları, satır ortalamaları, en büyük elemanın indisi` }] },
    { id: "m-sort", t: "Sırala ve say", sig: "sort · argsort · unique · histogram · searchsorted · bincount", keys: ["sort", "argsort", "unique", "histogram", "searchsorted", "bincount"], body: [
      { code: C`import cupy as cp
x = cp.random.randint(0, 10, 20)
print(cp.sort(x))
print(cp.unique(x, return_counts=True))
print(cp.bincount(x))
# sıralı dizi; benzersiz değerler ve sayıları; her değerin sayısı` }] },
    { id: "m-linalg", t: "Lineer cebir", sig: "matmul · dot · linalg.norm · solve · inv · eigh · svd", keys: ["dot", "norm", "solve", "inv", "eigh", "svd", "linalg"], body: [
      `<p>Bunlar cuBLAS ve cuSOLVER kullanır. Matris çarpımları kart için en iyi durumdur. <b>Dikkat:</b> ayrışmaları küçük tut.
       Büyük bir matrisin tam <code>svd</code>\'si bu Kepler kartında yavaştır. 1500×1500\'lük bir <code>svd</code> yaklaşık 40 s sürer.</p>`,
      { code: C`import cupy as cp
A = cp.array([[3, 1], [1, 2]], dtype=cp.float32)
b = cp.array([9, 8], dtype=cp.float32)
x = cp.linalg.solve(A, b)
print(x, A @ x)                    # A @ x == b verir
print(cp.linalg.eigh(A)[0], cp.linalg.norm(b))` }] },
    { id: "m-fft", t: "FFT", sig: "fft.fft · rfft · ifft · irfft · fftfreq", keys: ["fft", "rfft", "ifft", "irfft", "fftfreq"], body: [
      `<p>Kartta cuFFT. <code>rfft</code> gerçek sinyaller içindir. Spektrumun yarısını döndürür.</p>`,
      { code: C`import math
import cupy as cp
sr = 8000
t = cp.arange(sr, dtype=cp.float32) / sr
sig = cp.sin(2 * math.pi * 50 * t) + 0.5 * cp.sin(2 * math.pi * 120 * t)
spec = cp.abs(cp.fft.rfft(sig))
print("en baskın sıklıklar:", sorted(int(i) for i in cp.argsort(spec)[-2:]), "Hz")` }] },
    { id: "m-ndimage", t: "İmajlar ve sinyaller (cupyx.scipy)", sig: "ndimage.sobel · gaussian_filter · convolve · zoom · rotate", keys: ["cupyx", "ndimage", "sobel", "gaussian_filter", "convolve", "zoom", "rotate"], body: [
      `<p>SciPy imge rutinleri, kartta: <code>cupyx.scipy.ndimage\'i ndi olarak içe aktar</code>.</p>`,
      { code: C`import cupy as cp
import cupyx.scipy.ndimage as ndi
import vf
y, x = cp.mgrid[-1:1:300j, -1:1:400j]
img = (x * x + y * y < 0.5).astype(cp.float32)
vf.show(ndi.gaussian_filter(img, 6), "blurred")
vf.show(cp.hypot(ndi.sobel(img, 0), ndi.sobel(img, 1)), "edges")` }] },
  ] },
  { t: "Özel çekirdekler", kids: [
    { id: "k-elem", t: "ElementwiseKernel", sig: "cp.ElementwiseKernel(inputs, outputs, body, name)", keys: ["ElementwiseKernel"], body: [
      `<p>Tek eleman için C gövdesini sen yazarsın. CuPy döngüyü ve yayma kurallarını yazar. Elemanın indisine ihtiyaç duyarsan <code>i</code> kullan.
       CuPy çekirdeği ilk kullanışında derler ve diskteki bir önbellekte tutar.</p>`,
      { code: C`import cupy as cp
dist = cp.ElementwiseKernel("float32 x, float32 y", "float32 d", "d = sqrtf(x * x + y * y)", "dist")
print(dist(cp.array([3, 6], cp.float32), cp.array([4, 8], cp.float32)))` }] },
    { id: "k-red", t: "ReductionKernel", sig: "cp.ReductionKernel(in, out, map, reduce, post, identity, name)", keys: ["ReductionKernel"], body: [
      `<p>Kendi indirmen (reduction), sum veya max ile aynı türde. <i>map</i> her elemanı değiştirir. <i>reduce</i> çiftleri birleştirir (<code>a</code>, <code>b</code>). <i>post</i> toplamı değiştirir.</p>`,
      { code: C`import cupy as cp
l2 = cp.ReductionKernel("float32 x", "float32 y", "x * x", "a + b", "y = sqrtf(a)", "0", "l2norm")
print(l2(cp.array([3, 4], cp.float32)))      # 5.0` }] },
    { id: "k-raw", t: "RawKernel", sig: "cp.RawKernel(cuda_source, name)(grid, block, args)", keys: ["RawKernel", "RawModule", "__global__"], body: [
      `<p>Tam bir CUDA C çekirdeği (<code>extern "C" __global__</code>). Onu bloklardan bir ızgara ve her blok için bir iş parçacığı sayısı ile başlat.
       Her iş parçacığı kendi elemanını <code>blockIdx.x * blockDim.x + threadIdx.x</code> ile bulur. Elemanın aralıkta olduğundan emin olmalı.
       Tam örnek için Kılavuz → <i>RawKernel ile CUDA C</i> bölümüne bak.</p>`] },
    { id: "k-grid", t: "Threads, blocks, grid", keys: ["blockIdx", "blockDim", "threadIdx", "gridDim", "threads", "blocks"], body: [
      `<p>Bir başlatma, <b>bloklardan</b> oluşan bir <b>ızgaradır</b>. Bir blokta en fazla 1024 <b>iş parçacığı</b> vardır. 128–256 iyi bir varsayılandır.
       Her çok işlemcili birim aynı anda 2048\'e kadar iş parçacığı çalıştırır ve <span data-card="name">bu kartın</span> onlardan <span data-card="sms">birkaçını</span> barındırır. Bazı bloklar bitince kart diğerlerini başlatır. Bu yüzden kartı meşgul tutmak için en az birkaç bin iş parçacığı başlat.
       <code>blocks = (n + threads - 1) // threads</code> yukarı yuvarlar, böylece iş parçacıkları tüm elemanları kapsar.</p>`] },
    { id: "k-scalar", t: "Tipli skalerler", keys: ["int32", "scalar"], body: [
      `<p>Bir RawKernel\'in argümanları C türleriyle tam eşleşmelidir. <code>cp.int32(n)</code>, <code>int</code> içindir; <code>cp.float32(a)</code>, <code>float</code> içindir;
       <code>cp.int64</code> ise <code>long long</code> içindir. Sade bir Python <code>2.0</code> değeri 64-bit double olur ve yanlış sonuçlar verir.</p>`] },
  ] },
  { t: "Zaman ve eşitleme", kids: [
    { id: "t-async", t: "Eşzamansız başlatmalar", keys: ["async", "asynchronous"], body: [
      `<p>CuPy calls return when the work goes <b>kuyruğa</b>. Kart çalışırken CPU devam eder. Bir satır sonuç gerektirdiğinde (geri kopya) ya da sen senkronize ettiğinde durur.</p>`] },
    { id: "t-sync", t: "synchronize", sig: "cp.cuda.Device().synchronize()", keys: ["synchronize", "Stream"], body: [
      `<p>Kart, kuyruktaki tüm işi bitirene dek CPU\'yu durdurur. Süre ölçmeden önce kullan. Koşu ortamı ayrıca her koşunun sonunda onu çağırır.</p>`] },
    { id: "t-event", t: "Olaylar", sig: "cp.cuda.Event · record · get_elapsed_time", keys: ["Event", "get_elapsed_time", "record"], body: [
      `<p>Bu süreleri kartın kendisi kaydeder. GPU işini ölçmenin en doğru yolu budur.</p>`,
      { code: C`import cupy as cp
x = cp.random.random(20_000_000, dtype=cp.float32)
a, b = cp.cuda.Event(), cp.cuda.Event()
a.record(); cp.sort(x); b.record(); b.synchronize()
print("sorting 20 million:", round(cp.cuda.get_elapsed_time(a, b), 1), "ms")` }] },
    { id: "t-watchdog", t: "İki saniye kuralı", keys: ["cudaErrorLaunchTimeout", "watchdog", "timeout"], body: [
      `<p>Ekran sürücüsü yaklaşık 2 s\'den uzun çalışan her çekirdeği <code>cudaErrorLaunchTimeout</code> ile durdurur. Sonra o işlem kartı bir daha kullanamaz. Çalıştır\'a yeniden bas.
       Uzun işi daha kısa başlatmalardan oluşan bir döngüye böl; her çağrıda daha az yineleme ya da daha az eleman olsun.</p>`] },
  ] },
  { t: "Bellek", kids: [
    { id: "mem-info", t: "Ne kadar boşta var", sig: "cp.cuda.Device().mem_info", keys: ["mem_info"], body: [
      { code: C`import cupy as cp
free, total = cp.cuda.Device().mem_info
print(free // 2**20, "MB boş, toplam", total // 2**20, "MB")` }] },
    { id: "mem-pool", t: "Bellek havuzu", sig: "cp.get_default_memory_pool() · used_bytes · total_bytes · free_all_blocks", keys: ["get_default_memory_pool", "free_all_blocks", "used_bytes", "total_bytes", "del"], body: [
      `<p>Bir CuPy dizisini serbest bıraktığında (<code>del x</code> ya da ada yeni bir değer), belleği bir havuza döner. CuPy havuzu yeniden kullanır.
       Bu yüzden <code>free_all_blocks()</code> çağrılana kadar kartın boş belleği artmaz. Koşunun sonunda tüm bellek boşalır.</p>`] },
    { id: "mem-oom", t: "Bellek yetersiz", keys: ["OutOfMemoryError"], body: [
      `<p><code>cp.cuda.memory.OutOfMemoryError</code>, ayrılan belleğin sığmadığı anlamına gelir. <code>float32</code> kullan ya da gereksiz dizileri serbest bırak.
       Veriyi batch\'ler hâlinde de işleyebilir, batch\'ler arasında yalnız toplamları saklarsın (Kılavuz → <i>1 GB: bellek ve batch\'ler</i>).</p>`] },
  ] },
  { t: "vf yardımcıları", kids: [
    { id: "vf-show", t: "vf.show", sig: "vf.show(x, title=None)", keys: ["show"], body: [
      `<p>Çıktı\'da bir imge gösterir. İmge bir PIL imgesi, 2B bir dizi (gri tonlamalı, min\'den max\'a ölçeklenmiş) veya (h, w, 3) dizisi (RGB, 0–255) olabilir.
       Yardımcı, CuPy dizilerini geri kopyalamayı senin için yapar. 1600 px\'ten büyük imgeleri küçültür.</p>`] },
    { id: "vf-plot", t: "vf.plot", sig: "vf.plot(y) · vf.plot(x, y, kind='line'|'bar'|'scatter', title=None)", keys: ["plot"], body: [
      `<p>Çıktı\'da bir grafik. 4.000 noktadan fazlaysa grafik eşit bir örnek alır.</p>`] },
    { id: "vf-table", t: "vf.table", sig: "vf.table(rows, columns=None)", keys: ["table"], body: [
      `<p>Çıktı\'da liste-listelerden (isteğe bağlı sütun adlarıyla) ya da sözlük listesinden tablo. En fazla 500 satır.</p>`] },
    { id: "vf-race", t: "vf.race", sig: "vf.race(fn, *args, n=3)", keys: ["race"], body: [
      `<p><code>fn(np, *args)</code> işlevini CPU\'da, <code>fn(cp, *args)</code> işlevini kartta çağırır. Isınmadan sonra her birini <code>n</code> kez çağırır.
       Sonra iki süreyi ve hızlanmayı çizer. GPU sonucunu döndürür. <code>fn</code> işlevini ilk parametresi dizi modülü olacak şekilde yaz (ona <code>xp</code> de).</p>`] },
    { id: "vf-timeit", t: "vf.timeit", sig: "vf.timeit(fn, n=5) → ms", keys: ["timeit"], body: [
      `<p>Isınmak için <code>fn()</code> işlevini bir kez çalıştırır. Sonra <code>fn()</code> işlevini <code>n</code> kez çalıştırır ve kartı senkronize eder. Ortalamayı milisaniye olarak döndürür.</p>`] },
    { id: "vf-machine", t: "vf.machine", sig: "vf.machine() → dict", keys: ["machine"], body: [
      `<p>Makine sayfasının gösterdiği canlı veri: GPU yükü, bellek, sıcaklık, saat hızları, makine CPU\'su ve şu an çalışan işler.</p>`,
      { code: C`import vf
m = vf.machine()
print(sorted(m.keys()))
# makine alan adları` }] },
    { id: "vf-text", t: "vf.text", sig: "search(q) · near(q, side) · generate(seed, order, n) · stats() · retrieve(q) · tokens(text) · predict(context) · pipeline(name, seed, **changes) · score(name) · compare(*names) · pipelines() · model(name, **params)", keys: ["text", "search", "near", "generate", "retrieve", "stats", "tokens", "predict", "pipeline", "compare", "BPE", "perplexity"], body: [
      `<p>Questions to the corpus in the Text Engine. The VectorFall server answers them in its GPU queue, not in your process. Each one returns a dict.
       <code>tokens</code> shows words, BPE and characters; <code>predict</code> her n-gram düzeyini, sinirsel LM\'yi ve bir bağlam için karışımı gösterir;
       <code>pipeline</code> writes text with a saved or built-in generation pipeline (keyword changes go on top of it); <code>compare</code> üretim hatlarını gerçek, tutulan dışı metne göre puanlar.</p>`,
      { code: C`import vf
p = vf.text.predict("Yapmam")
print([w["w"] for w in p["blend"]["top"][:5]], "· blend perplexity", p["scores"]["blend"])
r = vf.text.pipeline("Kneser-Ney 5-gram", seed="Deniz", rs=1, sampling={"temperature": 0.9})
print(r["text"])` }] },
    { id: "vf-data", t: "vf.data", sig: "list() · load(name) → {column: values} · save(name, {column: values}) → id", keys: ["data", "load", "save", "list", "Data Desk"], body: [
      `<p>Data Desk\'i kodundan iki yönde kullan. <code>load</code>, tabloyu kimliğiyle, tam adıyla ya da adının bir parçasıyla bulur.
       Sayı sütunlarını NumPy dizileri olarak (boş hücreler <code>nan</code>) ve metin sütunlarını listeler olarak verir.
       <code>save</code> yeni bir tablo yazar. Diğer tüm araçlar onu kullanabilir: anormallik bekçisi, Simulate, Rezervuar Lab ve Planner.
       Yükleme ve kaydetme sunucu üzerinden (CPU) gider. Sayıları <code>cp.asarray</code> ile kendin karta taşı.</p>`,
      { code: C`import vf
tables = vf.data.list()                         # newest first
print([t["name"] for t in tables])
t = next(t for t in tables if t.get("rows") and any(isinstance(v, np.ndarray) for v in vf.data.load(t["id"]).values()))
d = vf.data.load(t["id"])                       # or vf.data.load("part of a name")
col = next(k for k, v in d.items() if isinstance(v, np.ndarray))
x = cp.asarray(d[col])                          # host -> card
x = x[~cp.isnan(x)]
print(t["name"], "·", col, "· mean", float(x.mean()), "· std", float(x.std()))
vf.plot(cp.asnumpy(x), title=col)
# vf.data.save("sonucum", {"value": x})       # writes a new Data Desk table (uncomment to keep a result)` }] },
  ] },
  { t: "Kart", kids: [
    { id: "k420", t: "Bu kart nedir", keys: ["card", "GPU", "architecture", "hesaplama yeteneği"], body: [
      `<div class="cardfacts"><p class="dim">Sunucu yanıt verince kart bilgileri burada görünür.</p></div>
       <p>İyidir: milyonlarca değer üzerinde aynı küçük hesaplama; örneğin imgeler, fraktaller, ses, rastgele yürüyüşler ve matris çarpımları.
       Kötüdür: her adımı öncekini gerektiren uzun bir adım zinciri, ya da veriyi sürekli ileri geri kopyalayan iş.</p>`] },
  ] },
];

export function refLeaves(nodes = REF, path = []) {
  const out = [];
  for (const n of nodes) {
    if (n.kids) out.push(...refLeaves(n.kids, path.concat(n.t)));
    else out.push({ ...n, path });
  }
  return out;
}
