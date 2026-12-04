
> 注：本实验室的假设条件为，你已在本地网络或虚拟机监控程序上部署了存在安全漏洞的应用程序。

# 目录

- [第一步，使用 netdiscover 侦查靶机地址](#%E7%AC%AC%E4%B8%80%E6%AD%A5%EF%BC%8C%E4%BD%BF%E7%94%A8%20netdiscover%20%E4%BE%A6%E6%9F%A5%E9%9D%B6%E6%9C%BA%E5%9C%B0%E5%9D%80)
	- [核心特点](#%E6%A0%B8%E5%BF%83%E7%89%B9%E7%82%B9)
- [第二步，针对易受攻击的主机IP，用 Nmap 识别虚拟服务和端口](#%E7%AC%AC%E4%BA%8C%E6%AD%A5%EF%BC%8C%E9%92%88%E5%AF%B9%E6%98%93%E5%8F%97%E6%94%BB%E5%87%BB%E7%9A%84%E4%B8%BB%E6%9C%BAIP%EF%BC%8C%E7%94%A8%20Nmap%20%E8%AF%86%E5%88%AB%E8%99%9A%E6%8B%9F%E6%9C%8D%E5%8A%A1%E5%92%8C%E7%AB%AF%E5%8F%A3)
- [第三步，使用 nikto 对靶场安全性进行检测](#%E7%AC%AC%E4%B8%89%E6%AD%A5%EF%BC%8C%E4%BD%BF%E7%94%A8%20nikto%20%E5%AF%B9%E9%9D%B6%E5%9C%BA%E5%AE%89%E5%85%A8%E6%80%A7%E8%BF%9B%E8%A1%8C%E6%A3%80%E6%B5%8B)
	- [Nikto简介](#Nikto%E7%AE%80%E4%BB%8B)
		- [核心功能](#%E6%A0%B8%E5%BF%83%E5%8A%9F%E8%83%BD)
		- [关键特点](#%E5%85%B3%E9%94%AE%E7%89%B9%E7%82%B9)
	- [我们先来看看 nikto 扫描出来的信息：](#%E6%88%91%E4%BB%AC%E5%85%88%E6%9D%A5%E7%9C%8B%E7%9C%8B%20nikto%20%E6%89%AB%E6%8F%8F%E5%87%BA%E6%9D%A5%E7%9A%84%E4%BF%A1%E6%81%AF%EF%BC%9A)
	- [根据当前问题修改命令进行进一步探测](#%E6%A0%B9%E6%8D%AE%E5%BD%93%E5%89%8D%E9%97%AE%E9%A2%98%E4%BF%AE%E6%94%B9%E5%91%BD%E4%BB%A4%E8%BF%9B%E8%A1%8C%E8%BF%9B%E4%B8%80%E6%AD%A5%E6%8E%A2%E6%B5%8B)
		- [当前问题详解](#%E5%BD%93%E5%89%8D%E9%97%AE%E9%A2%98%E8%AF%A6%E8%A7%A3)
	- [先验收第一次扫描的成功](#%E5%85%88%E9%AA%8C%E6%94%B6%E7%AC%AC%E4%B8%80%E6%AC%A1%E6%89%AB%E6%8F%8F%E7%9A%84%E6%88%90%E5%8A%9F)
		- [访问 /ftp/](#%E8%AE%BF%E9%97%AE%20/ftp/)
		- [访问 /public/](#%E8%AE%BF%E9%97%AE%20/public/)
		- [访问 /.psql_history](#%E8%AE%BF%E9%97%AE%20/.psql_history)
	- [第二次扫描结果：](#%E7%AC%AC%E4%BA%8C%E6%AC%A1%E6%89%AB%E6%8F%8F%E7%BB%93%E6%9E%9C%EF%BC%9A)
- [第四步，使用 Burp Suite 寻找 API](#%E7%AC%AC%E5%9B%9B%E6%AD%A5%EF%BC%8C%E4%BD%BF%E7%94%A8%20Burp%20Suite%20%E5%AF%BB%E6%89%BE%20API)

# 第一步，使用 netdiscover 侦查靶机地址

netdiscover 是一款基于 ARP 协议的**主动/被动网络地址侦察工具**，主要用于发现局域网中的存活主机

## 核心特点

- **工作原理**：基于 libnet 和 libpcap 构建。主动模式下发送 ARP 请求寻找主机；被动模式下仅嗅探网络中的 ARP 流量而不发送数据包。[](https://packages.debian.org/sid/netdiscover?pow_referer=)[](https://manpages.debian.org/trixie/netdiscover/netdiscover.8.en.html#1)
    
- **主要用途**：最初为无 DHCP 服务器的无线网络（如 Wardriving）设计，也适用于交换网络。常用于安全检查和渗透测试，能通过 OUI 表显示 MAC 地址对应的厂商。

输入 `sudo netdiscover`  （这里需要注意的是，我们得用另一台内网的虚拟机才能扫描到我们当前运行的juice网站）

![Pasted image 20261129210609.png](<../content/security/API攻防 Web API 安全指南/img/Pasted image 20261129210609.png>)

- 此时已经探测到了我们的juice实验室

# 第二步，针对易受攻击的主机IP，用 Nmap 识别虚拟服务和端口

输入 `nmap <ip>`，可以侦查到目标机开放的端口

![Pasted image 20261129210814.png](<../content/security/API攻防 Web API 安全指南/img/Pasted image 20261129210814.png>)

输入 `nmap -sC -sV <ip>`  可以进行服务枚举，看跑的什么服务，什么版本，并顺带做一次基础的安全检查

![Pasted image 20261129211210.png](<../content/security/API攻防 Web API 安全指南/img/Pasted image 20261129211210.png>)

- 这里已经探测到我们的目标机子是 linux 服务器了，不过识别到我们这里的 3000 端口 可能是点对点服务，并且确定了网站的名字是 `OWASP Juice Shop`

![Pasted image 20261129211630.png](<../content/security/API攻防 Web API 安全指南/img/Pasted image 20261129211630.png>)

可以看到这里开发组还留了一个小彩蛋， X-Recruiting 字段这里放上了这个开发组的招聘信息

# 第三步，使用 nikto 对靶场安全性进行检测

---
## Nikto简介

Nikto 是一款开源的 Web 服务器安全扫描器。它和你之前用的 Nmap 不同，Nmap 侧重于发现开放端口和服务，而 Nikto 专门针对 Web 服务本身，进行更深入、更具体的安全检查。

### 核心功能

它通过内置的庞大数据库，对目标 Web 服务器执行全面测试，主要检查以下几类问题：
- **危险文件与程序**：检查是否存在超过 7000 种潜在危险的文件或 CGI 程序。
- **过时软件版本**：识别超过 1250 种服务器软件的过时版本，以及超过 270 种服务器的特定版本问题。
- **配置错误**：检测服务器配置问题，例如是否存在多个索引文件、不安全的 HTTP 选项等。
### 关键特点

- **不隐蔽**：Nikto 的设计目标不是隐蔽，它会以最快速度进行测试，因此在目标服务器的日志或入侵检测系统（IDS）中会留下非常明显的痕迹。
- **易于更新**：其扫描规则和插件库可以自动更新，以应对新的漏洞。
- **输出灵活**：支持将报告导出为纯文本、HTML 或 CSV 格式。

结合当前的环境，用 Nmap 发现 Juice Shop 运行在 3000 端口后，就可以用 Nikto 对这个具体的 Web 服务（例如 `nikto -h http://192.168.232.167:3000`）进行扫描，查找它可能存在哪些具体的 Web 层安全问题。

---

![Pasted image 20261129212448.png](<../content/security/API攻防 Web API 安全指南/img/Pasted image 20261129212448.png>)

发现扫描着扫描着，扫描器突然崩了，并且网站也不能访问了

![Pasted image 20261129212529.png](<../content/security/API攻防 Web API 安全指南/img/Pasted image 20261129212529.png>)

![Pasted image 20261129212521.png](<../content/security/API攻防 Web API 安全指南/img/Pasted image 20261129212521.png>)

- 看一下运行这个网站的服务器这边，发现报了一大堆错误，看来网站被我们的扫描器给扫崩了，引发了拒绝服务攻击

下面是浏览器网站的反应：

![Pasted image 20261130113424.png](<../content/security/API攻防 Web API 安全指南/img/Pasted image 20261130113424.png>)

---
## 我们先来看看 nikto 扫描出来的信息：

![Pasted image 20261130112021.png](<../content/security/API攻防 Web API 安全指南/img/Pasted image 20261130112021.png>)

- 首先也是和用nmap扫的时候一样，扫出了 `x-recruiting` 头，还有，`access-control-allow-origin: *` 代表着跨域资源共享（CORS）配置为允许任意来源，这在安全测试中是一个值得留意的配置点

![Pasted image 20261130112225.png](<../content/security/API攻防 Web API 安全指南/img/Pasted image 20261130112225.png>)

![Pasted image 20261130112241.png](<../content/security/API攻防 Web API 安全指南/img/Pasted image 20261130112241.png>)

- 此外，还探查到了/robots.txt，里面有一条 `Disallow: /ftp/` 规则，就是不让爬虫访问 /ftp/ 这个路径。既然不让访问，往往说明这里有敏感文件，并且 对其访问并返回了 200，代表可以访问
- /.psql_history 是 PostgreSQL 数据库的历史命令记录文件。如果存在，可能泄露数据库操作历史
- /public/，是一个公开目录，可能包含不该被直接访问的文件

![Pasted image 20261130112629.png](<../content/security/API攻防 Web API 安全指南/img/Pasted image 20261130112629.png>)

- Nikto提示缺少三个安全头，不过只是属于配置加固层面的问题，真实渗透中用来测试安全规范，一般问题都不是太大，我们不必太关注

---

## 根据当前问题修改命令进行进一步探测

### 当前问题详解

> 在Nikto的报文里有两处ERROR：
> 1. **`Error limit (20) reached... can't connect (timeout)`**：Nikto 默认使用了一些比较激进的扫描插件（比如探测罕见的 CGI 路径、畸形请求等）。Juice Shop 作为现代 Node.js 应用，对这些不规范请求直接不响应或断开，导致 Nikto 积累了大量超时错误。达到设定的 20 次上限后，它就主动放弃了。
> 2. **`Consider using mitmproxy...`**：提示如果遇到 TLS 指纹拦截，可以配合代理工具使用。

- ==🔴针对这个问题，我们可以加上 `-Tuning` 参数跳过那些容易导致超时的测试比如 `-Tuning x6`，或者加上 `-maxtime` 限制总时长，避免它一直卡住==

> Nikto扫描引发了DOS攻击，导致服务器崩溃
> 根据服务端信息，简单来说，是Nikto扫描成功触发了Juice Shop 靶场故意设计的错误处理机制，解开了靶场的一个 1 星挑战，并且因为请求太密集，把Juice Shop这个 Node.js应用的运行内存给撑爆了，导致其崩溃。
> 
> 这里的 1星挑战指的是，只要有人访问了一个不存在的异常路径，靶场就会自动判定 “你触发了错误处理挑战”
> 
> 在 `URIError: Failed to decode param '/%NETHOOD%'` 中，Nikto发送了包含特殊字符的畸形请求，导致 Node.js 报了解码错误
> 
>  最后 Juice Shop 靶场崩溃的原因是：
> **`FATAL ERROR: Reached heap limit Allocation failed - JavaScript heap out of memory`**
> 这是典型的 Node.js 内存溢出 (OOM) 错误。Node.js 默认的内存限制大概在 1GB 左右，用Nikto扫描时，Nikto并发发送了大量畸形请求，Juice Shop 的 Express 框架在处理这些请求时，不断抛出错误、记录日志堆栈。由于报错太多，太快，且可能有内存泄露，服务器来不及垃圾回收，直接撑爆了内存，进程崩溃

- ==🔴针对这个问题，我们可以使用 `-Tuning x6` 来跳过那些容易让应用报错或超时的测试项==

## 先验收第一次扫描的成功

### 访问 /ftp/

![Pasted image 20261130114843.png](<../content/security/API攻防 Web API 安全指南/img/Pasted image 20261130114843.png>)

![Pasted image 20261130114937.png](<../content/security/API攻防 Web API 安全指南/img/Pasted image 20261130114937.png>)

![Pasted image 20261130115150.png](<../content/security/API攻防 Web API 安全指南/img/Pasted image 20261130115150.png>)

- 访问 /ftp/，发现了好多文件，有一个 legal.md ，打开后发现是机密文件，靶场自动判定我们访问了机密文件，又得一颗星！此外下面的 `Jump to related coding challenge` 是用于挑战如何修补这个漏洞的，由于我们现在主要是攻击，防御留到以后再说

### 访问 /public/

![Pasted image 20261130115323.png](<../content/security/API攻防 Web API 安全指南/img/Pasted image 20261130115323.png>)

- 就是我们的主界面

### 访问 /.psql_history

![Pasted image 20261130115454.png](<../content/security/API攻防 Web API 安全指南/img/Pasted image 20261130115454.png>)

- 我们的输入被修改了，估计是不让访问

## 第二次扫描结果：

- 第二次扫描又把靶场扫崩了！

![Pasted image 20261130115911.png](<../content/security/API攻防 Web API 安全指南/img/Pasted image 20261130115911.png>)

- 可以发现我们的 Nikto 在短短 83 秒内就发送了 6493 次请求，并且包含很多畸形参数，所以我们结束这里的扫描，至少我们得到了一些有用的信息

---


# 第四步，使用 Burp Suite 寻找 API

鉴于我们知道 API 在图形用户界面之外运行

- 打开BurpSuite，配置好代理后，刷新 Juice Shop 网页

![Pasted image 20261130125128.png](<../content/security/API攻防 Web API 安全指南/img/Pasted image 20261130125128.png>)

此时并未找到 API，所以我们点击forward，一个个去看

![Pasted image 20261130125417.png](<../content/security/API攻防 Web API 安全指南/img/Pasted image 20261130125417.png>)

这里我们已经抓到了很多api（都是REST风格的API）：
这里判断是否是api的依据是根据应答报文里的内容，如果都是json的话结合网址名称大概率就能推断出是api了

```
/api/Challenges/?name=Score%20Board：这是获取“计分板”数据的 API。
/api/Quantities/：这是获取商品数量（比如购物车、库存）的 API。
/rest/languages：这是 RESTful 风格的接口，用于获取网站支持的语言列表。

/rest/admin/application-version 和 /rest/admin/application-configuration：
这两个是提供给后台管理或前端初始化使用的 API（注意路径里有 admin 和 configuration
```

这里我们找到了这个靶场的第二个彩蛋：计分板，我们访问它就能得到我们当前对这个靶场的渗透情况

![Pasted image 20261130125915.png](<../content/security/API攻防 Web API 安全指南/img/Pasted image 20261130125915.png>)

- 通过这个json数据我们知道了这个网站存在隐藏的html，路径附加 `/score-board` 即可前往：

![Pasted image 20261130130017.png](<../content/security/API攻防 Web API 安全指南/img/Pasted image 20261130130017.png>)

至此，我们完成了对该靶场的易受攻击的API的所有探测步骤