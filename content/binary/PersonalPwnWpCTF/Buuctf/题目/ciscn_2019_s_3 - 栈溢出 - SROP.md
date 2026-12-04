

- [[#前言：|前言：]]
- [[#SROP学习：|SROP学习：]]
	- [[#SROP学习：#Sigreturn Oriented Programming 信号返回导向编程|Sigreturn Oriented Programming 信号返回导向编程]]
		- [[#Sigreturn Oriented Programming 信号返回导向编程#与ROP Return-Oriented Programming 返回导向编程的区别|与ROP Return-Oriented Programming 返回导向编程的区别]]
- [[#IDA 反汇编|IDA 反汇编]]
- [[#SROP可利用条件：|SROP可利用条件：]]
- [[#SROP利用步骤：|SROP利用步骤：]]
- [[#本题正向切入：|本题正向切入：]]
	- [[#本题正向切入：#main函数：|main函数：]]
	- [[#本题正向切入：#既然了解了可以利用sigreturn，这个frame构造如下：|既然了解了可以利用sigreturn，这个frame构造如下：]]
	- [[#本题正向切入：#明确当前还缺少的部分|明确当前还缺少的部分]]
	- [[#本题正向切入：#完整利用链：|完整利用链：]]
- [[#接着第二段payload|接着第二段payload]]
- [[#附注：|附注：]]
	- [[#附注：#1，为什么有 mov rax, 0Fh，基本就能确定思路是 SROP？|1，为什么有 mov rax, 0Fh，基本就能确定思路是 SROP？]]
		- [[#1，为什么有 mov rax, 0Fh，基本就能确定思路是 SROP？#为什么 `mov rax, 0Fh` 很特殊？|为什么 `mov rax, 0Fh` 很特殊？]]
		- [[#1，为什么有 mov rax, 0Fh，基本就能确定思路是 SROP？#判断是否 SROP 的完整思路：|判断是否 SROP 的完整思路：]]
			- [[#判断是否 SROP 的完整思路：#1️⃣ **看上下文是否是系统调用序列**|1️⃣ **看上下文是否是系统调用序列**]]
		- [[#1，为什么有 mov rax, 0Fh，基本就能确定思路是 SROP？#2️⃣ **检查前面是否有伪造的 ucontext_t**|2️⃣ **检查前面是否有伪造的 ucontext_t**]]
		- [[#1，为什么有 mov rax, 0Fh，基本就能确定思路是 SROP？#3️⃣ **对比其他可能使用 rax=15 的场景**|3️⃣ **对比其他可能使用 rax=15 的场景**]]
		- [[#1，为什么有 mov rax, 0Fh，基本就能确定思路是 SROP？#4️⃣ **结合漏洞类型判断**|4️⃣ **结合漏洞类型判断**]]
	- [[#附注：#实际分析案例：|实际分析案例：]]
	- [[#附注：#结论：|结论：]]
- [[#0x118怎么算出来的|0x118怎么算出来的]]





# 前言：

前面我尝试普通的二次栈溢出与系统调用都无果，二次栈溢出是因为缺少gadget，所以做不了，而__libc_csu_init 是由于没碰到过实战题目，所以一筹莫展。

csu_init标准题目见：[[jarvisoj_level3_x64 - csu_init - 栈迁移]]

这里去网上搜了一下别人的wp，有两种思路，一种是SROP，一种是csu_init，这里主要是考察的SROP，csu_init 只是另一种解法

---




# SROP学习：

## Sigreturn Oriented Programming 信号返回导向编程

### 与ROP Return-Oriented Programming 返回导向编程的区别

---

>[!IMPORTANT]
>`SROP` 是一种利用 Unix 信号机制的攻击技术。攻击者通过伪造信号上下文( ucontext_t ) 并触发 sigreturn 系统调用，能一次性劫持多个寄存器（如 rip、rsp、rax等），从而绕过常规限制执行任意代码。常用于可控制栈且能调用sigreturn的场景。

---




# IDA 反汇编

![Pasted image 20260423183548.png](<../pictures/Pasted image 20260423183548.png>)

有溢出点，可惜都是系统调用

这里wp作者提到一点，可以先看 .text 段，因为里面或许会有关键信息

这里能发现有个gadgets函数：

![Pasted image 20260423184013.png](<../pictures/Pasted image 20260423184013.png>)

有 mov rax, 0Fh，基本可以确定思路是 SROP  [^1]
[[#1，为什么有 mov rax, 0Fh，基本就能确定思路是 SROP？]] ^35f4ba

---

# SROP可利用条件：

1. 足够大的溢出空间(至少200字节)
2. 存在系统调用指令syscall
3. rax可控
4. 字符串/bin/sh 的地址已知（可有可无，若无可泄露）


# SROP利用步骤：

SROP（Sigreturn-Oriented Programming）的典型利用步骤如下：

1. **泄露信号栈地址（可选但常见）**：若能获取 `sigreturn` 使用的信号栈地址（如通过泄露内核或libc地址），可简化后续伪造工作。若栈地址已知或可预测，可省略此步。
    
2. **布置伪造的 `ucontext_t` 结构体**：在可写的内存（如栈或堆）上，伪造一个完整的 `ucontext_t` 结构体。关键是要设置：
    
    - `rip`：设为目标代码地址（如 `execve` 系统调用指令、shellcode或ROP链起点）。
        
    - `rsp`：指向可控的、包含参数或后续指令的内存区。
        
    - `rax`：通常设为 15（即 `SYS_rt_sigreturn` 的系统调用号）。
        
    - 其它寄存器：根据需求设置（如 `rdi`, `rsi`, `rdx` 用作系统调用参数）。
        
3. **触发 `sigreturn` 系统调用**：利用程序中的某条 `syscall` 指令或通过ROP链调用 `rt_sigreturn`。关键是使 `rax` 为 15 时执行 `syscall`。常见方法：
    
    - 直接执行 `syscall` 且 `rax` 恰为 15（可能通过之前ROP链控制 `rax`）。
        
    - 利用某些能设置 `rax` 为固定值后调用 `syscall` 的 gadget。
        
4. **劫持执行流**：执行 `sigreturn` 后，内核根据伪造的 `ucontext_t` 恢复所有寄存器，包括将 `rip` 和 `rsp` 切换到攻击者设定的值，从而执行任意代码（如调用 `execve("/bin/sh", NULL, NULL)`）。
    

**简化的示例流程**（x86-64）：

- 控制栈指针（如通过溢出）。
    
- 在栈上依次布置：`pop rax; ret` gadget（令 `rax = 15`）+ `syscall` gadget 地址 + 伪造的 `ucontext_t`。
    
- `syscall` 执行后触发 `sigreturn`，CPU跳转到 `ucontext_t` 中 `rip` 指定的代码（如 `execve` 系统调用指令）。
    

**关键前提**：程序需能执行 `syscall` 指令（现代系统大多如此），且攻击者能控制足够大的内存区域来存放伪造的 `ucontext_t`。

---



# 本题正向切入：

## main函数：

在main函数这里只有一个简短的vuln函数，一般思路是直接点进去去看vuln函数，然后发现根本没辙，路全被堵死了。但是在 **gadgets**函数 asm中发现了 mov rax, 0Fh。0xF 是 15，而 x86-64 的系统调用号中，15是  **`rt_sigreturn`** 的 系统调用号，所以极有可能存在 信号机制 的利用

## 既然了解了可以利用sigreturn，这个frame构造如下：

```python
frame = SigreturnFrame()
frame.rax = constants.SYS_execve 或者 59
frame.rdi = binsh
frame.rsi = 0
frame.rdx = 0
frame.rip = syscall
```

而标准的触发流程是，
```python
/bin/sh + mov_15_to_rax + syscall + frame
```
（/bin/sh向栈写入数据，方便后续读取，mov和syscall调用 sigreturn，触发机制恢复栈布局，于是伪造的frame被恢复到栈上）


## 明确当前还缺少的部分

1. /bin/sh字符串即read输入地址与rbp之间的距离
   注意这里：
   ![Pasted image 20260423193619.png](<../pictures/Pasted image 20260423193619.png>)
2. 只有 retn，没有leave，所以push rbp入栈后，mov 让rbp等于rsp后，返回的其实是rbp
3. 不知道syscall地址

---




## 完整利用链：

syscall地址好找，![Pasted image 20260423193933.png](<../pictures/Pasted image 20260423193933.png>)
![Pasted image 20260423194011.png](<../pictures/Pasted image 20260423194011.png>)

![Pasted image 20260423194033.png](<../pictures/Pasted image 20260423194033.png>)

read函数这里，读取和存储都是同一个buf数组，我们想伪造frame，但是没地方写binsh，便可以考虑将binsh存储在buf数组中，然后通过后续sys_write泄露出buf数组（write也存在溢出，0x30>16），就能泄露出rbp（得到了一个栈地址）

程序回显的这个栈上地址减去固定偏移0x118就能得到/bin/sh的地址

>[!CAUTION] 
>在Linux信号处理机制中：
>程序收到信号时，内核会把所有寄存器压到栈上，信号处理完后用sigreturn恢复寄存器，
>SROP攻击的原理就是：伪造这一堆寄存器的值，让sigreturn把我们想要的值加载到CPU中


# 接着第二段payload

栈溢出覆盖返回地址，跳转到mov rax, 15;ret
syscall发现rax=15，就会执行sigreturn

接着从栈上读取伪造的sigreturnFrame

最后执行rip=syscall（Frame中的），此时rax=59，触发提权





---
# 附注：

## 1，为什么有 mov rax, 0Fh，基本就能确定思路是 SROP？

[[#^35f4ba]]

### 为什么 `mov rax, 0Fh` 很特殊？

在 x86-64 Linux 中，**系统调用号 15 只有两个用途**：

1. **`rt_sigreturn`**（99% 的情况）
    
2. **`sys_sigreturn`**（已废弃的 32 位旧接口）
    

而正常程序**几乎永远不会主动调用** `rt_sigreturn`——它是由内核在信号处理完成后自动调用的。如果攻击者手动构造 `rax=15` 并执行 `syscall`，**99.9% 是在进行 SROP 攻击**。

### 判断是否 SROP 的完整思路：

看到 `mov rax, 0Fh` 后，需要进一步确认：

#### 1️⃣ **看上下文是否是系统调用序列**

asm

mov rax, 0Fh    ; 可疑！正常代码不会这样写
syscall         ; 触发 sigreturn

- 正常程序：`rax=15` 只会出现在内核代码或极罕见的底层库
    
- 用户态普通程序出现这组合 → **极可能是 SROP**
    

### 2️⃣ **检查前面是否有伪造的 ucontext_t**

SROP 的关键是：必须有一个伪造的 `ucontext_t` 结构体在内存中。如果反编译发现：

c

// 攻击者在栈上布局
栈顶: pop_rax_gadget
栈顶+8: 15
栈顶+16: syscall_gadget
栈顶+24: 伪造的 ucontext_t (包含 rip, rsp, rdi...)

→ 确认是 SROP

### 3️⃣ **对比其他可能使用 rax=15 的场景**

|场景|rax=15 的可能|SROP 特征|
|---|---|---|
|正常程序编译|几乎为 0|无|
|漏洞利用中调用 `sigreturn`|**高**|有伪造 ucontext|
|内核代码|可能存在|但权限不同|
|混淆/加壳代码|极低|需进一步分析|

### 4️⃣ **结合漏洞类型判断**

- 如果是**栈溢出** + 可以控制大量数据 + 程序中存在 `syscall` 指令 → SROP 概率极高
    
- 如果是其他漏洞（如 UAF、格式化字符串）也可能用 SROP
    

## 实际分析案例：

假设你在 IDA 中看到：

asm

pop rax; ret    ; gadget1
mov rax, 0Fh    ; 不是 gadget，而是数据
syscall         ; gadget2

如果利用脚本这样写：

python

payload = p64(pop_rax) + p64(15) + p64(syscall) + fake_sigframe

虽然在汇编层面看是 `mov rax, 15`（通过 pop 实现），但**最终效果等于** `mov rax, 0Fh` + `syscall`。

## 结论：

|判断依据|置信度|
|---|---|
|看到 `mov rax, 0Fh; syscall` 连续出现|**极高** (95%+)|
|看到 `pop rax; ret` + 常量 15 + `syscall`|**高** (90%)|
|配合栈上有大型伪造结构体|**确认** (100%)|

**一句话总结**：`mov rax, 0Fh` 本身不是决定性证据，但加上后面的 `syscall` 和攻击者能控制栈/堆内存的上下文，**基本就能断定是 SROP**。正常程序不会主动执行 `sigreturn` 系统调用。





# 0x118怎么算出来的

0x118 = leak_addr - binsh_addr

也就是说是泄露地址和/bin/sh的栈距离

这里泄露的是vuln函数的地址，在main的asm中，有以下几行asm

![Pasted image 20260424204320.png](<../pictures/Pasted image 20260424204320.png>)

可以看到在调用vuln前，有让rbp+var_4 = edi ,   rbp+var_10 = rsi

也就是 rbp-0x4=edi, rbp-0x10=rsi

rbp-0x10存储的就是binsh：

![Pasted image 20260424205118.png](<../pictures/Pasted image 20260424205118.png>)

第一个payload的地方，写完后栈结构是这样的：

![Pasted image 20260424205518.png](<../pictures/Pasted image 20260424205518.png>)

```asm
binsh  第一个8字节
A*8     0x10
vuln_addr   0x18
下部python数组取的[32:40]   0x20
```

所以取的是rsp+0x20的地址的值


按理说泄露地址和binsh的距离是0x30，但是忽略了一个很重要的地方！

> [!ERROR]
> 这里是两个payload，rsp和rbp完全不同！！！




