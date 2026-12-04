
- [[#Stack Camaries|Stack Camaries]]
	- [[#Stack Camaries#主要分为3类：|主要分为3类：]]
		- [[#主要分为3类：#1，Terminator|1，Terminator]]
		- [[#主要分为3类：#2，Random|2，Random]]
		- [[#主要分为3类：#3，Random XOR|3，Random XOR]]
	- [[#Stack Camaries#gcc参数：|gcc参数：]]
- [[#No-eXecute|No-eXecute]]
	- [[#No-eXecute#gcc参数：|gcc参数：]]
- [[#ASLR|ASLR]]
	- [[#ASLR#PIE：|PIE：]]
		- [[#PIE：#gcc参数：|gcc参数：]]
	- [[#ASLR#ASLR和PIE主要影响程序、PLT、Stack、Heap和Libc地址|ASLR和PIE主要影响程序、PLT、Stack、Heap和Libc地址]]
- [[#RELRO|RELRO]]
	- [[#RELRO#RELRO有两种形式：|RELRO有两种形式：]]
	- [[#RELRO#gcc参数：|gcc参数：]]



# Stack Camaries

- 对抗栈溢出攻击，SSP(Security Support Provider)安全机制
- 初始化栈帧时在栈底设置一个随机Canary值，由于栈溢出攻击需要覆盖函数的返回指针，因此一定会覆盖Canary
- 在销毁栈帧前测试该值是否改变，若改变则说明发生栈溢出攻击，程序走另一个流程结束，达到保护栈的目的
## 主要分为3类：

### 1，Terminator
- 将低位设置为"\x00"，可以防止泄露和伪造
### 2，Random
- 为了防止Canaries被攻击者猜到，在程序初始化的时候随机生成一个Canary，并保存在安全的地方
### 3，Random XOR
- 增加了XOR操作，Canaries和与之XOR的控制数据被篡改，都会发生错误，从而增加了攻击难度

## gcc参数：

1. -fstack-protector   为局部变量中含有char数组的函数启用保护
2. -fstack-protector-all    为所有函数启用保护
3. -fno-stack-protector     禁用保护

---


# No-eXecute

- NX将数据所在的内存也标识为不可执行，当程序溢出成功并转入shellcode时，会尝试在数据所在的页面上执行指令，此时CPU就会抛出异常，而不是执行恶意指令。
- 在Linux中，程序载入内存后，会将.text节标记为可执行，而.data、.bss和堆栈等标记为不可执行，但是可用ret2libc实施漏洞利用。

## gcc参数：

1. -z execstack   禁用NX保护
2. -z noexecstack    开启NX保护

---


# ASLR

- 地址空间布局随机化

## PIE：

- 位置无关可执行文件
- 将程序编译为位置无关代码，使程序可以加载到任意位置
- 在应用层的编译器上实现
- 在一定程度上影响代码性能，仅用于对安全要求较高的程序

### gcc参数：

1. -fpic：为共享库生成位置无关代码
2. -pie：生成动态链接的位置无关可执行文件，一般和-fpie联合使用
3. -no-pie：与-pie相反，一般和-fno-pie联合使用

## ASLR和PIE主要影响程序、PLT、Stack、Heap和Libc地址

---


# RELRO

- 重定位只读
- 解决延迟绑定的安全问题
- 启用延迟绑定后，首次使用时通过PLT解析，解析完成后，GOT表被修改为正确的函数首地址，在这个过程中，.got.plt是可写的，攻击者可以利用.got.plt劫持程序。
- RELRO将符号重定向表设置为只读，或者在程序启动时就解析并绑定所有符号，从而避免GOT表被篡改

## RELRO有两种形式：

1. Partial RELRO：设置符号重定向表为只读，或在程序启动时就解析并绑定所有动态符号，在Linux中，默认开启
2. Full RELRO：支持Partial模式的所有功能，整个GOT表为只读

## gcc参数：

1. -norelro：关闭
2. -z lazy：Partial
3. -z now：Full

