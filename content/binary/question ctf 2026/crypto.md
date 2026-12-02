
# 目录

- [简单的RSA](#%E7%AE%80%E5%8D%95%E7%9A%84RSA)
	- [exp](#exp)
- [Certificate](#Certificate)
	- [恢复 p](#%E6%81%A2%E5%A4%8D%20p)
	- [解 AES key](#%E8%A7%A3%20AES%20key)
	- [处理 GCM 的 tag 被截掉](#%E5%A4%84%E7%90%86%20GCM%20%E7%9A%84%20tag%20%E8%A2%AB%E6%88%AA%E6%8E%89)
	- [exp](#exp)
- [RSA](#RSA)
	- [题目](#%E9%A2%98%E7%9B%AE)
	- [关键：h 在 span{A, B} 里](#%E5%85%B3%E9%94%AE%EF%BC%9Ah%20%E5%9C%A8%20span%7BA,%20B%7D%20%E9%87%8C)
	- [LLL 求 w](#LLL%20%E6%B1%82%20w)
	- [求 A、B](#%E6%B1%82%20A%E3%80%81B)
	- [求 t](#%E6%B1%82%20t)
	- [flag](#flag)
	- [小结](#%E5%B0%8F%E7%BB%93)
	- [exp](#exp)



# 简单的RSA

![Snipaste_2026-10-27_16-38-01.png](<../content/binary/question ctf 2026/img/Snipaste_2026-10-27_16-38-01.png>)

根据RSA的加密原理即可得出解密程序

1. n 非常接近 21922192，提示两个因子接近 296296；
2. 两个因子接近 的话，用Fermat 分解高效；
3. 题目是“初探 RSA”，模数只有 192 位，属于弱 RSA 练习；

## exp

```python
from math import isqrt
from Crypto.Util.number import long_to_bytes

n = 6277101735386680763835789512893946382249585600355786358579
e = 65537
c = 1464504621428573518146796322459017865530248645483047228185

def fermat_factor(n):
    a = isqrt(n)
    if a * a < n:
        a += 1
    while True:
        b2 = a * a - n
        b = isqrt(b2)
        if b * b == b2:
            return a - b, a + b
        a += 1

p, q = fermat_factor(n)
print("p =", p)
print("q =", q)
assert p * q == n

phi = (p - 1) * (q - 1)
d = pow(e, -1, phi)
m = pow(c, d, n)

plaintext = long_to_bytes(m)
print("plaintext =", plaintext)
```





# Certificate

这题其实不算复杂，核心是私钥虽然被破坏，但 `n`、`e`、`dP` 还完好，尤其是 `dP` 留下来了，这就够恢复 `p` 了。

`encrypt.py` 的逻辑是：随机生成 32 字节 AES key，用 RSA 公钥加密成 `wrapped_key`，再用 AES-GCM 加密 flag。所以只要能把 RSA 私钥恢复出来，解出 key，flag 就出来了。

## 恢复 p

`dP` 的定义是：

```
dP ≡ d (mod p-1)
```

而 `e*d ≡ 1 (mod φ(n))`，又因为 `p-1 | φ(n)`，所以：

```
e*dP ≡ 1 (mod p-1)
```

也就是：

```
e*dP - 1 = k*(p-1)
```

令 `M = e*dP - 1`，那么 `p-1` 整除 `M`。根据费马小定理，对任意和 `p` 互素的 `a`：

```
a^(p-1) ≡ 1 (mod p)
```

所以：

```
a^M ≡ 1 (mod p)
```

即 `p | a^M - 1`。又因为 `p | n`，所以：

```
p = gcd(n, a^M - 1)
```

实际跑的时候 `a=2` 就直接出了 `p`。有了 `p`，`q = n // p`，再算 `d = e^{-1} mod φ(n)`，私钥就完整了。

## 解 AES key

`wrapped_key = key^e mod n`，所以：

```python
key = pow(wrapped_key, d, n).to_bytes(32, "big")
```

## 处理 GCM 的 tag 被截掉

`encrypt.py` 里写的是：

```
sealed = AESGCM(key).encrypt(nonce, flag, None)
"ciphertext": sealed[:-16].hex()
```

它把 GCM 最后 16 字节的 tag 截掉了，所以不能用 `AESGCM.decrypt` 直接解。但 GCM 的密文部分本质上就是 AES-CTR，初始 counter 是：

```
nonce || 0x00000002
```

所以拿 `key` 和 `nonce` 做 AES-CTR 解密就能还原 flag。



## exp

```python
import json, re
from math import gcd
from cryptography.hazmat.primitives.ciphers import Cipher, algorithms, modes

n = 16191600848385972264914016791149399735244668184328103652674972059185293406701937554641817361051175997521575669315945094995869859171012758651730899373708909421481980941500454940925423870950354288646575131322754697921523935348482468481281233687622382816294070391504888881691698964260871056911649830662821553339343025411508365974884925256541058666311909383045686105431230956644401401371987951421279297896611897523272475543598756301167697629767159451555371152033250694098667625290494750091755486475798506867245721606511051291212688592347254286842339736227345034876271279656685774776689002591288873423561142379083775600057
e = 68560593319357761049776014030993777089527046123519635077915658403998940377119
dP = 50793261885158470944658366350988636195119711607117853727318601609563198519740803781537627694919568483518218968159152472934309871289791234701753378833937798406564661884257072270772122538666131064382618395067878335757724426795896330266311110244957016472246366286980812864110462780602900709145379798733389028501

M = e * dP - 1
for a in [2, 3, 5, 7, 11]:
    p = gcd(n, pow(a, M, n) - 1)
    if 1 < p < n:
        break

q = n // p
d = pow(e, -1, (p - 1) * (q - 1))

with open("encrypted.txt") as f:
    enc = json.loads(re.sub(r',(\s*})', r'\1', f.read()))

key = pow(int(enc["wrapped_key"]), d, n).to_bytes(32, "big")
nonce = bytes.fromhex(enc["nonce"])
ct = bytes.fromhex(enc["ciphertext"])

dec = Cipher(algorithms.AES(key), modes.CTR(nonce + b"\x00\x00\x00\x02")).decryptor()
print((dec.update(ct) + dec.finalize()).decode())
```





# RSA

## 题目

给了 2048 位的 n、加密指数 e=547（素数），三组密文：

    c[i] = (a[i]*t + b[i])^e mod n

其中 t 是 flag，a[i], b[i] 是 200 位随机数——每次加密都被随机"污染"了，
光靠 RSA 本身没法解。

但还附带三组：

    h[i] = r*a[i] + s*b[i]

其中 r, s 是 1024 位随机数。这才是突破口。

## 关键：h 在 span{A, B} 里

把 `(h1,h2,h3)` 看成三维向量 h，`(a1,a2,a3)` 看成 A，`(b1,b2,b3)` 看成 B，
那么：

    h = r·A + s·B

也就是说 **h 落在二维子空间 span{A, B} 中**。

取叉积 w = A × B，那么 w 垂直于 A 和 B，自然垂直于 h：

    w · h = 0

并且 |A|, |B| 都只有 2^200 量级，所以 |w| = |A|·|B|·sinθ ≈ 2^400。

而格 L = {x ∈ Z³ : h·x = 0} 是秩 2 格，其他方向的长度都至少 2^612 量级。
所以 **w 就是 L 的最短向量**。

## LLL 求 w

先构造 L 的完整整数基。这里有个坑：如果用
    (h1, -h0, 0), (0, h2, -h1)
这种"看起来正交"的基，实际上只是 L 的一个子格，行列式 ~ 2^2446，
LLL 出来最短也得 2^1223，根本看不到 w。

正确做法是用两次扩展欧几里得（Smith 标准型），才能拿到 L 的完整整数基，
再做 LLL 就顺手拿到 w（~2^400）。

## 求 A、B

有了 w，A、B 所在的平面就确定了：P = {x : w·x = 0}。

P 上的整点构成秩 2 格 L_P。A、B 都在 L_P 里，长度 2^200，是短向量。
对 L_P 做 LLL，得到两个短基 U、V（实测 195–200 bit）。

由于 A、B 与 U、V 只差一个 GL(2,Z) 小变换，枚举：

    A = p*U + q*V
    B = r*U + s*V

其中 |p|,|q|,|r|,|s| ≤ 6，再要求每个分量 ∈ [1, 2^200]，能迅速把候选压到个位数。

## 求 t

拿到 A、B 后就是常规套路：

    f1(x) = (a1 x + b1)^e − c1
    f2(x) = (a2 x + b2)^e − c2

在 Z_n[x] 上求 GCD。

为什么两个 GCD 一定是一次式？
因为 e=547 是素数，gcd(e, p−1) = gcd(e, q−1) = 1 的概率 ≈ 1 − 2/547 ≈ 99.6%。
此时 RSA 映射 x ↦ x^e 在 Z_n^* 上是双射，每个 c_i 恰好对应唯一的 547 次根 t_i，
所以 f1、f2 的公共根只有 t 一个，gcd 必为一次式 g1·x + g0，
直接 t = −g0·g1^{-1} mod n。

最后拿 t 回代三组等式验证。

## flag

    flag{1_cr3473_4_11n34r_w0r1d_d0_y0u_11k3_7h15?}

## 小结

这道题的关键是两条小向量思路叠加：

1. h 是 A、B 的"大系数"线性组合 → A×B 是 h 正交格里的超短向量。
2. A、B 是平面正交格里的超短向量 → 小整数系数还原。

典型的多维 LLL 应用：先用一个正交条件确定平面，再用一个长度约束确定平面内的点。
e 取素数 547 是另一个善意设计：多项式 GCD 结果必为一次式，直接线性求解。



## exp

```python
from sympy import Matrix
from math import comb
from time import time

# 读数据
G = {}
for l in open('output.txt'):
    if '=' in l:
        k, v = l.split('=', 1)
        G[k.strip()] = eval(v.strip())
n, h, c = G['n'], G['h'], G['c']
e = 547
print('n bits', n.bit_length())

# 扩展gcd
def ex(a, b):
    if b == 0: return a, 1, 0
    g, x, y = ex(b, a % b)
    return g, y, x - a // b * y

# 求 {x: h·x=0} 的二维整数基
def ker(h):
    h0, h1, h2 = h
    g, p, q = ex(h0, h1)
    if g < 0: g, p, q = -g, -p, -q
    if h2 == 0: return [[-h1 // g, h0 // g, 0], [0, 0, 1]]
    g2, u, v = ex(g, h2)
    if g2 < 0: g2, u, v = -g2, -u, -v
    U1 = [[p, q, 0], [-h1 // g, h0 // g, 0], [0, 0, 1]]
    U2 = [[u, 0, v], [0, 1, 0], [-h2 // g2, 0, g // g2]]
    U = [[sum(U2[i][k] * U1[k][j] for k in range(3)) for j in range(3)] for i in range(3)]
    return [U[1], U[2]]

# LLL
def L2(M):
    R = Matrix(M).lll()
    return [[int(x) for x in R.row(i)] for i in range(2)]

# (a*x+b)^e - c 的系数
def mk(a, b, cc):
    f = [comb(e, k) * pow(b, e - k, n) * pow(a, k, n) % n for k in range(e + 1)]
    f[0] = (f[0] - cc) % n
    return f

# 模 n 多项式 gcd
def pgcd(f, g):
    def trim(f):
        while f and f[-1] == 0: f.pop()
        return f
    trim(f); trim(g)
    while g:
        try: iv = pow(g[-1], -1, n)
        except ValueError: return None
        while len(f) >= len(g) and g:
            k = f[-1] * iv % n
            d = len(f) - len(g)
            for i in range(len(g)): f[i + d] = (f[i + d] - k * g[i]) % n
            trim(f)
        f, g = g, f
        trim(g)
    return f

def get_t(A, B):
    g = pgcd(mk(A[0], B[0], c[0]), mk(A[1], B[1], c[1]))
    if not g or len(g) != 2: return None
    try: t = -g[0] * pow(g[1], -1, n) % n
    except ValueError: return None
    for i in range(3):
        if pow(A[i] * t + B[i], e, n) != c[i]: return None
    return t

T0 = time()

# 1) 求 w = A×B
w = min(L2(ker(h)), key=lambda v: sum(x * x for x in v))
print('w bits', [abs(x).bit_length() for x in w])

# 2) 平面 {w·x=0} 的 LLL 基
U, V = L2(ker(w))
print('U,V bits', [abs(x).bit_length() for x in U], [abs(x).bit_length() for x in V])

# 3) A,B 都是 pU+qV 小系数组合
L = []
for p in range(-6, 7):
    for q in range(-6, 7):
        if not (p or q): continue
        v = [p * U[i] + q * V[i] for i in range(3)]
        if all(1 <= x <= 2**200 for x in v): L.append(v)
print('cands', len(L))

# 4) 试
for A in L:
    for B in L:
        t = get_t(A, B)
        if t is not None:
            print('t =', t)
            print('flag =', t.to_bytes((t.bit_length() + 7) // 8, 'big'))
            print('time', round(time() - T0, 2))
            raise SystemExit
print('failed')
```