
- [[#setbuf|setbuf]]
- [[#mmap|mmap]]
- [[#err|err]]
- [[#clone|clone]]
- [[#waitpid|waitpid]]
- [[#lseek|lseek]]
- [[#prctl|prctl]]
- [[#strchr|strchr]]




# setbuf
void setbuf(FILE *stream, char *buf)

目标：为指定的文件流设置缓冲区，或关闭缓冲机制

参数说明：  
stream：目标文件流指针，通常由fopen函数返回  
buf：指向用户自定义缓冲区的指针，长度为BUFSIZ（标准库定义的缓冲区大小常量）

作用：  
当buf为NULL时，关闭该文件流的缓冲，所有I/O操作立即生效  
当buf指向有效缓冲区时，将该缓冲区关联到文件流，用于后续的I/O操作  
通过关联自定义缓冲区或关闭缓冲来优化I/O性能  
仅支持全缓冲（缓冲区填满时才执行实际I/O）或无缓冲（立即执行）两种模式

注意事项：  
必须在文件流进行任何读写操作之前调用setbuf  
若buf为NULL，关闭缓冲可能导致频繁的系统调用，降低性能  
若buf指向有效缓冲区，该缓冲区必须在文件流关闭或调用setbuf(stream, NULL)之前保持有效  
自定义缓冲区有溢出风险，确保缓冲区大小至少为BUFSIZ  
多线程环境下，对同一文件流同时操作时需考虑线程安全问题，setbuf本身不是线程安全的  
setbuf是setvbuf的简化版本，无法精细控制缓冲模式  
调用setbuf(stream, NULL)后，每次输出都会直接写入文件，适合调试场景  
使用自定义缓冲区时，缓冲区通常应定义为静态数组或全局数组，避免栈缓冲区被提前释放  
标准错误流stderr默认是无缓冲的，标准输入流stdin和标准输出流stdout默认是全缓冲（终端环境下可能是行缓冲）


# calloc

#include <stdlib.h>  
void *calloc(size_t nmemb, size_t size);

目标：在堆区动态分配内存，并将分配的内存全部初始化为零，用于存储指定数量和大小的元素

参数说明：  
nmemb：要分配的元素个数，通常为结构体数组的长度  
size：每个元素的大小（以字节为单位），通常使用sizeof计算

作用：  
在堆上分配一块连续的内存区域，大小为 nmemb * size 字节  
与malloc不同，calloc会将分配的内存区域逐字节清零，确保初始值全部为0  
常用于分配结构体数组或需要初始化为零的数据结构，避免使用未初始化的垃圾数据  
分配成功时返回指向分配内存的指针，失败时返回NULL  
与malloc相比，calloc适合分配需要明确初始状态的敏感数据（如计数器、标志位数组）

注意事项：  
分配总大小 nmemb * size 可能发生整数溢出，导致分配的实际空间小于预期，应检查返回值  
清零操作增加了时间复杂度，对于无需初始化的场景，使用malloc性能更优  
分配的内存需使用free释放，否则会导致内存泄漏  
在CTF的PWN题目中，calloc分配的内存因被清零，可能破坏UAF或堆泄露中的残留指针，增加利用难度  
calloc在分配时优先从tcache或fastbin取块，取出后清零，可能影响堆布局  
分配失败时返回NULL，调用前应检查返回值以避免空指针解引用  
与malloc类似，calloc分配的内存块包含堆元数据（如size字段），溢出可能破坏堆结构  
多线程环境下，calloc是线程安全的，但需确保调用时内存分配器的锁机制正常工作  
在glibc中，calloc对较大内存块（超过阈值）会直接从mmap分配，且清零  
调试时，calloc有助于减少未初始化内存引发的随机错误，使程序行为更可预测

# mmap
void *mmap(void *start, size_t length, int prot, int flags, int fd, off_t offset)

目标：将文件或设备映射到进程的虚拟地址空间中，实现内存与文件的直接交互

参数说明：  
start：映射区的建议起始地址，通常设置为NULL表示由系统自动选择合适的地址  
length：映射区的长度，以字节为单位  
prot：映射区的保护权限，可取PROT_READ（可读）、PROT_WRITE（可写）、PROT_EXEC（可执行）或它们的组合  
flags：影响映射区域的各种特性，常见取值有MAP_SHARED（映射内容可被其他进程共享并写回文件）和MAP_PRIVATE（映射内容仅当前进程可见，修改不会写回文件）  
fd：要映射到内存中的文件描述符，通常由open函数返回  
offset：文件映射的偏移量，通常设置为0表示从文件头开始映射，且必须是页大小的整数倍

作用：  
将文件内容直接映射到内存，使文件读写操作简化为内存访问  
实现进程间共享内存通信（配合MAP_SHARED标志）  
提高大文件操作的效率，避免频繁的read和write系统调用  
映射的页面按需加载，节省物理内存资源

注意事项：  
映射长度不能为0，否则会返回错误  
offset参数必须是系统页大小（通常4096字节）的整数倍  
映射区域不会自动扩展，超出length范围的访问会导致段错误  
使用完毕后必须调用munmap解除映射，否则会造成内存泄漏  
文件描述符fd在mmap调用后可以立即关闭，不影响映射的存在  
映射权限prot不能与文件打开权限冲突（例如文件只读时不能指定PROT_WRITE）  
MAP_SHARED映射对文件的修改不会立即同步到磁盘，需调用msync确保数据持久化  
在fork子进程中，MAP_SHARED映射会继承，MAP_PRIVATE映射则不会继承修改  
mmap可能失败，返回值为MAP_FAILED（通常为-1），需检查errno获取错误原因

# err
void err(int eval, const char *fmt, ...)

目标：格式化输出错误信息到标准错误流（stderr）并终止程序

参数说明：  
eval：退出状态码，通常传入EXIT_FAILURE（值为1）或EXIT_SUCCESS（值为0）  
fmt：格式化字符串，与printf语法相同，后面跟可变参数列表

作用：  
自动在错误信息前添加程序名和冒号  
自动附上全局变量errno对应的系统错误描述（如"No such file or directory"）  
调用后不会返回，程序立即终止

注意事项：  
函数族包含err（附加strerror(errno)）和errx（不附加系统错误信息）  
errx只输出自定义错误信息，不包含errno描述  
属于err.h头文件，主要在BSD系统及Linux中使用，MSVC编译器不支持  
与errno的区别：errno是记录错误码的全局变量，err是输出错误并退出的函数

# clone
void _clone(int (_fn)(void *), void *child_stack, int flags, void *arg, ...)

目标：创建一个新的进程或线程，是Linux下fork的增强版本，允许更精细地控制资源共享

参数说明：  
fn：指向子进程/线程执行函数的指针，当调用clone成功时，子进程从这里开始执行  
child_stack：指向子进程使用的栈空间地址，通常使用malloc分配后加上栈大小  
flags：控制资源共享的标志位，如CLONE_VM（共享内存空间）、CLONE_FILES（共享文件描述符表）、CLONE_SIGHAND（共享信号处理器）等，多个标志用位或组合  
arg：传递给fn函数的参数指针  
...：可变参数，可传递ptid（父线程ID）、tls（线程局部存储）和ctid（子线程ID）等额外参数

作用：  
创建轻量级进程或线程，比fork更灵活，可精确控制哪些资源与父进程共享  
实现POSIX线程库（pthread）的底层基础  
支持创建独立的进程（flags为SIGCHLD）或完全共享资源的线程  
通过flags参数实现不同粒度的资源隔离或共享

注意事项：  
clone是Linux特有的系统调用，不具备可移植性  
子进程结束必须调用_exit或exit，不能通过return返回，否则行为未定义  
child_stack必须指向有效的可写内存区域，且通常从栈顶向下增长，需注意栈溢出  
flags至少需要包含SIGCHLD或CLONE_VM等标志，否则行为不可预测  
使用CLONE_VM时，父子进程共享内存空间，多线程环境需考虑同步问题  
clone创建的子进程与pthread_create创建的线程在使用场景上有所不同  
若fn函数返回，不会自动调用_exit，需显式调用，否则可能导致双重退出  
clone返回值为子进程的PID（在父进程中）或0（在子进程中），失败时返回-1并设置errno  
在glibc封装中，clone的调用方式与原始系统调用有所差异  
使用clone时需要合理管理栈内存，在子进程退出后由父进程负责释放

# waitpid
pid_t waitpid(pid_t pid, int *status, int options)

目标：等待指定子进程的状态发生变化，获取子进程的终止信息

参数说明：  
pid：指定要等待的子进程ID，取值为-1表示等待任意子进程，大于0表示等待特定PID的子进程，等于0表示等待与调用进程同组的所有子进程  
status：指向整数的指针，用于接收子进程的退出状态码或终止原因，可为NULL表示不保存状态信息  
options：控制等待行为的选项，常见取值为WNOHANG（无子进程退出时立即返回0而不阻塞）和WUNTRACED（也返回已停止的子进程状态）

作用：  
阻塞调用进程，直到指定的子进程终止、停止或收到信号  
通过status获取子进程的退出码、终止信号或停止信号  
避免子进程成为僵尸进程（zombie process），回收其资源  
与fork配合使用，实现父进程对子进程生命周期的管理

注意事项：  
调用waitpid时，若子进程尚未结束且options未设置WNOHANG，调用进程会阻塞  
使用WNOHANG可实现非阻塞轮询，定期检查子进程状态  
status可通过WIFEXITED、WEXITSTATUS等宏解析具体的退出信息  
若父进程不调用waitpid回收子进程，子进程结束后会变为僵尸进程，占用系统资源  
waitpid支持捕获子进程被信号终止（通过WIFSIGNALED宏判断）  
对于已停止的子进程，可通过WIFSTOPPED宏检测，并通过WSTOPSIG获取停止信号  
waitpid只能等待由当前进程创建的直接子进程，不能等待其他进程的子进程  
多次调用waitpid等待同一个已终止的子进程，后续调用会返回-1并设置ECHILD错误  
waitpid函数是线程安全的，但多线程环境下需注意信号处理机制对waitpid的影响  
waitpid的pid参数设置为-1时，行为与wait类似，但功能更强大

# lseek
off_t lseek(int fd, off_t offset, int whence)

目标：移动文件读写指针的位置，实现文件的随机访问

参数说明：  
fd：文件描述符，由open、creat等函数返回  
offset：相对于参照点移动的字节偏移量，可为正数（向后移动）、负数（向前移动）或零（不移动）  
whence：参照点位置，可取SEEK_SET（文件开头）、SEEK_CUR（当前文件指针位置）和SEEK_END（文件末尾）

作用：  
将文件读写指针移动到指定位置，后续的read或write操作从新位置开始  
获取当前文件指针位置（whence为SEEK_CUR且offset为0时返回当前位置）  
扩展文件大小（whence为SEEK_END且offset为正值时，文件末尾被扩展）  
实现文件的空洞（hole），offset超过文件末尾时形成稀疏文件，不占用实际磁盘空间  
支持对大文件进行随机读写操作，无需顺序访问

注意事项：  
lseek仅修改文件指针位置，不执行实际的I/O操作，不涉及数据读写  
对于管道、FIFO、socket等不可随机访问的文件类型，lseek调用会失败并返回-1  
whence为SEEK_END且offset为正值时，文件被扩展，扩展部分读操作返回零值字节  
lseek返回值是相对于文件开头的偏移量（以字节为单位），可用于记录当前读写位置  
调用lseek时，文件必须是以可读或可写方式打开的，否则操作无效  
对于大型文件（超过2GB），应使用lseek64或llseek以支持64位偏移量  
lseek错误时返回-1并设置errno，常见错误包括EBADF（无效文件描述符）、ESPIPE（文件不可寻址）和EINVAL（whence非法）  
lseek与ftell类似，但ftell用于标准库的FILE*流，lseek用于系统调用的文件描述符  
在并发环境下，多个进程对同一文件进行lseek操作可能导致竞争条件，需考虑同步机制  
lseek可以用于判断文件类型是否支持随机访问，若不支持会返回错误

# prctl
\#include <sys/prctl.h>  
int prctl(int option, unsigned long arg2, unsigned long arg3, unsigned long arg4, unsigned long arg5);

目标：控制进程的特定属性和行为，实现进程级别的精细化管理

参数说明：  
option：指定要执行的操作类型，如PR_SET_NAME（设置进程名称）、PR_GET_NAME（获取进程名称）、PR_SET_PDEATHSIG（设置父进程死亡时发送的信号）、PR_SET_SECCOMP（设置安全计算模式）等  
arg2~arg5：根据option的不同，作为可选参数传递具体值、地址或标志位，无用时填0

作用：  
设置或读取当前进程的名称（通常用于ps、top等工具显示）  
设置父进程退出时向子进程发送的信号，用于进程生命周期管理  
配置进程的内存管理策略，如禁止内存地址被转储（PR_SET_DUMPABLE）  
启用或禁用进程的安全特性，如seccomp过滤模式以限制系统调用  
获取或设置进程的结束信号（exit signal），控制进程终止时的行为  
管理进程的定时器槽位（timer slack），影响内核定时器的精度和功耗平衡  
控制进程是否可以使用性能事件（perf events）进行监控  
对子进程继承的属性进行配置，如是否继承父进程的结束信号

注意事项：  
prctl是一个高度平台相关的接口，不同操作系统或内核版本支持的option可能不同  
option参数必须正确指定，否则调用失败并返回-1，errno常设为EINVAL  
部分option需要超级用户权限（CAP_SYS_ADMIN），否则返回-1且errno为EPERM  
arg2~arg5的数据类型和含义随option变化，必须严格遵循手册说明，否则可能导致未定义行为  
prctl主要用于进程自身调用，但某些option也允许进程查询或修改其他进程（需要相应权限）  
错误时返回-1并设置errno，常见错误包括EINVAL（非法option或参数）、EFAULT（arg指向无效地址）、EPERM（权限不足）和ENOSYS（内核不支持该option）  
prctl与系统调用直接对应，是glibc封装的内核接口，比procfs文件系统操作更高效  
在多线程环境中，prctl通常影响调用线程或整个进程，需根据具体option确认作用范围  
某些option需要内核配置支持（如CONFIG_SECCOMP），否则即使参数正确也会返回错误  
prctl的返回值因option而异，有的返回0表示成功，有的返回特定值（如PR_GET_NAME返回复制字节数）  
与setrlimit/getrlimit不同，prctl关注进程属性而非资源限制；与fcntl类似但针对进程而非文件描述符  
在容器或沙箱环境中，prctl常用于强化安全性，但需注意与LSM（如SELinux）的交互影响  
使用prctl时建议查阅当前内核版本的文档（man prctl），避免使用已废弃或未实现的option  
对于进程名称设置，长度通常限制为16字节（包括终止符），超出会被截断  
在调试或性能分析场景中，可用prctl禁用或启用某些内核追踪功能以减少干扰

# strchr
#include <string.h>  
char *strchr(const char *s, int c);

目标：在字符串中查找指定字符第一次出现的位置，实现字符级别的快速检索

参数说明：  
s：指向要搜索的以'\0'结尾的C字符串的指针（不可修改）  
c：要搜索的字符，以int类型传递（实际会被转换为char），通常用字符常量如 'a' 或转义字符 '\n'

作用：  
从字符串开头开始，依次比较每个字符，返回第一个匹配字符的指针  
支持在字符串中快速定位特定字符（如分隔符、换行符、特定标记）  
常用于字符串解析场景，如解析文件路径、URL参数、配置文件等  
可作为基础函数实现更复杂的字符串操作，如按字符分割字符串  
返回值指向原字符串内部，可用于后续的字符串处理操作  
搜索范围包括字符串末尾的'\0'终止符（即可以检测到字符串结束位置）

注意事项：  
返回的是指向原字符串的指针，不是新分配的内存，因此不应修改返回值指向的内容（若原字符串为只读）  
如果未找到匹配字符，返回NULL，调用前必须检查返回值以避免空指针访问  
参数c虽然类型为int，但实际只使用低8位（一个字节），传入超出0-255范围的值会被截断  
查找时区分大小写，'a'和'A'被视为不同字符  
字符串必须以'\0'结尾，否则函数会继续向后搜索，导致越界访问  
与strrchr相对，strrchr从字符串末尾开始查找最后一个匹配字符  
与strstr相对，strstr搜索的是子字符串而非单个字符  
对于多字节字符集（如UTF-8），strchr只能正确处理ASCII字符，中文字符可能被拆分，应使用wchar_t版本或mbstowcs  
常见应用：解析路径时查找最后一个'/'（配合strrchr）、解析键值对时查找'='、处理CSV时查找','  
与memchr类似，但memchr需要指定搜索长度，可用于非字符串的二进制数据  
在多线程环境中，若字符串可能被其他线程修改，应加锁保护或使用不可变副本  
部分编译器提供优化版本（如SSE/AVX指令集加速），性能较高  
错误时返回NULL并可能触发段错误（若s为非法指针），建议先检查s是否有效