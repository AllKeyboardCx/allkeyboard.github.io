

# 关于第一个fastbin的查看以及相关额外测试

在没有释放chunk的时候，这时候的堆布局是这样的：

![Pasted image 20260430130918.png](<../pictures/Pasted image 20260430130918.png>)

![Pasted image 20260430131146.png](<../pictures/Pasted image 20260430131146.png>)

free 1 2 后可以看到二者的fd，并且是被分配到fastbin的




# 堆结构

![Pasted image 20260430131921.png](<../pictures/Pasted image 20260430131921.png>)

![Pasted image 20260430131950.png](<../pictures/Pasted image 20260430131950.png>)





# p8，低地址一字节

![Pasted image 20260430132147.png](<../pictures/Pasted image 20260430132147.png>)

这里用p8去覆盖的时候，是覆盖的最低地址的一字节，而这里一个字节就是两个字符，所以最低地址一字节便是96020的20





# 申请 5 个堆块后的堆布局：


![Pasted image 20260430170312.png](<../pictures/Pasted image 20260430170312.png>)

| 内存地址范围                 | 对应 chunk | 程序索引    | 状态  | glibc chunk 大小 | 归属 bin（free 后） |
| ---------------------- | -------- | ------- | --- | -------------- | -------------- |
| heap_base ~ heap+0x20  | chunk 0  | index 0 | 已分配 | 0x20           | fastbin (0x20) |
| heap+0x20 ~ heap+0x40  | chunk 1  | index 1 | 已分配 | 0x20           | fastbin (0x20) |
| heap+0x40 ~ heap+0x60  | chunk 2  | index 2 | 已分配 | 0x20           | fastbin (0x20) |
| heap+0x60 ~ heap+0x80  | chunk 3  | index 3 | 已分配 | 0x20           | fastbin (0x20) |
| heap+0x80 ~ heap+0x110 | chunk 4  | index 4 | 已分配 | 0x90           | unsorted_bin   |









# 堆分配、UAF与堆重叠、索引重叠前期工作解释

原本一开始申请了5个堆块的，这5个堆块被分配的索引如下：

chunk0 chunk1 chunk2 chunk3 chunk4
    0         1           2         3            4

接着由于我们free了1和2号索引，所以现在是这样的

chunk0                          chunk3    chunk4
    0         1           2         3            4

而由于chunk1和2都比 64\*8/4 = 128 = 0x80     （MAX_FAST_SIZE = 64 × SIZE_SZ / 4）
也就是当前系统的fastbin最大上限值小，所以free便进入了fastbin单向链表。
指向关系如下：

chunk2 -> chunk1（因为满足LIFO）

后来我们通过篡改chunk2的fd，使其指向chunk4，现在是：

接着我们继续从chunk3开始篡改chunk4的size，使其小于fastbin的最大上限，并同时将其flag修改为0，现在glibc判定为空闲的fastbin chunk，伪造成功。glibc会把它放进fastbin链，而由于之前chunk2的fd是chunk4的地址，所以现在chunk2指向chunk4：

chunk2 -> chunk4

接着我们又申请 两 个小的fastbin堆块，由于malloc的分配优先级如下：

fastbin -> unsorted bin -> small bin -> 拓展堆顶

并且由于之前是LIFO，chunk2是最后进来的，所以chunk2是这条fastbin链的链头，

分配两次也就是先分配chunk2，由于chunk2指向chunk4，所以chunk4也被分配（chunk4的size和前面都一样，能完美保证被分配）

现在堆块索引如下：

chunk0 chunk2  chunk4 chunk3 chunk4
    0         1           2         3            4

现在chunk4实现了双指，拥有两个索引

---







# 自己查看vmmap的结果

![Pasted image 20260430175711.png](<../pictures/Pasted image 20260430175711.png>)

![Pasted image 20260430175718.png](<../pictures/Pasted image 20260430175718.png>)

![Pasted image 20260430175727.png](<../pictures/Pasted image 20260430175727.png>)

![Pasted image 20260430175942.png](<../pictures/Pasted image 20260430175942.png>)

![Pasted image 20260430180157.png](<../pictures/Pasted image 20260430180157.png>)






# 