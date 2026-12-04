
查看反汇编后的代码：

![Pasted image 20260909125056.png](<../content/binary/pwn新学习方案知识库/图片/Pasted image 20260909125056.png>)

可以看到关闭了输出和错误流，这样子的话即使我们有shell，也无法获得flag

这时候输入 exec 1>&0，即可

也就是把标准输出重定向到标准输入