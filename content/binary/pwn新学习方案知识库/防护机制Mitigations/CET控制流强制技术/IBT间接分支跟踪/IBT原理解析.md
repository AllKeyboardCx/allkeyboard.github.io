
# 概念

**IBT（Indirect Branch Tracking，间接分支跟踪）** 是 Intel CET（Control-flow Enforcement Technology）中和 SHSTK 并列的另一项核心硬件防护机制，专门用来防御**面向跳转/调用的攻击（如 JOP/COP）** 

# 防护原理

所有**间接跳转/调用**（如 `call rax`、`jmp [rbx]`），目标地址的**第一条指令必须是 `ENDBR`**，否则 CPU 抛异常（#CP）

| 指令                    | 作用                  |             |
| --------------------- | ------------------- | ----------- |
| `ENDBR64` / `ENDBR32` | 标记合法入口点（着陆图）        |             |
| `#CP 异常`              | 不合法就触发，程序崩溃         |             |
|                       | **SHSTK**           | ** IBT**    |
| 防什么                   | `CALL` / `JMP`（跳进去） | `RET`（返回来）  |
| 怎么防                   | 检查入口有无 `ENDBR`      | 检查返回地址是否被篡改 |
