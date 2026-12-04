


# 看的部分：

malloc.h、malloc.c、malloc-internal.h、arena.c




# malloc_chunk

![Pasted image 20260525145122.png](<../pictures/Pasted image 20260525145122.png>)


# 申请的堆块布局图

![Pasted image 20260525150207.png](<../pictures/Pasted image 20260525150207.png>)

![Pasted image 20260525151208.png](<../pictures/Pasted image 20260525151208.png>)




# unlink源码

	## 宏 vs 函数 最关键区别
	
	### 函数
	
	- 调用时跳过去执行
	- 有独立栈
	- 执行完回来
	- 运行时才执行
	
	### 宏（预编译）
	
	- **编译前就直接替换成代码**
	- 不跳转
	- 不占栈
	- 就是纯文本展开
	
	## 为什么 unlink 要用宏？
	
	因为**堆管理代码要求超级快**，不能有函数调用开销。
	
	所以 ptmalloc 大量使用宏来提速。



![Pasted image 20260525154514.png](<../pictures/Pasted image 20260525154514.png>)



## 第一个if语句处

![Pasted image 20260525161919.png](<../pictures/Pasted image 20260525161919.png>)

chunksize：
![Pasted image 20260525161952.png](<../pictures/Pasted image 20260525161952.png>)

chunksize_nomask：直接取出堆块p的mchunk_size原始值（包含末尾3个标志位：PREV_INUSE、IS_MMAPED、NON_MAIN_ARENA）
chunksize：把末尾3个标志位清零，得到堆块真正的内存大小
__builtin_expect：__builtin_expect(条件, 期望的值)，告诉编译器：这个条件大概率不成立（因为期望值是0），你优化一下速度。

- 检查当前堆块 P 的大小，是否和下一个块记录的前块大小一致
- 不一致 → 直接崩溃（printerr）
- 否则
- 把 P 的前向指针 fd 存到 FD
- 把 P 的后向指针 bk 存到 BK



## 第二个if

![Pasted image 20260525163010.png](<../pictures/Pasted image 20260525163010.png>)

- 如果P的前向指针的后向指针不等于P，P的后向指针的前向指针不指向P，就报错
- 否则
- P的前向指针的后向指针等于P的后向指针，同理（把P脱链）

- 后续进行if判断，有两个判断：
- 第一个，满足脱链下来的P不在smallbin的大小范围内  或  P的下一个堆块不为空
- 第二个，不满足P的下一个largebin的上一个largebin不是P  与  P的上一个largebin的下一个largebin不是P




## 第三个if（针对largebin的处理）（以上if均判断为假即可到这一步）

![Pasted image 20260525163930.png](<../pictures/Pasted image 20260525163930.png>)

如果P的下一个堆块的下一个堆块为空，就进行下一步：
如果P的下一个堆块是P，则：
P的下一个堆块的下一个堆块为P的下一个堆块的上一个堆块即P的下一个堆块

否则：
P的下一个堆块的下一个堆块为P的下一个堆块，P的下一个堆块的上一个堆块为P的上一个堆块
P的下一个堆块的上一个堆块为P的下一个堆块，P的上一个堆块的下一个堆块为P的下一个堆块


否则：
P的下一个堆块的上一个堆块为P的上一个堆块
P的上一个堆块的下一个堆块为P的下一个堆块
