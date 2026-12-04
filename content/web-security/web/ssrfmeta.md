
# 寻找漏洞

![Pasted image 20261129110555.png](<../pictures/Pasted image 20261129110555.png>)

![Pasted image 20261129110627.png](<../pictures/Pasted image 20261129110627.png>)

发现这个网站会自动抓取我们指定链接的内容，这里大概率是 SSRF服务器请求伪造 漏洞，并且远程主机上还有对象存储服务（OSS），我们试试 `file协议` 发现被拦截了

![Pasted image 20261129114826.png](<../pictures/Pasted image 20261129114826.png>)

我们知道这台是一台云主机，云主机+SSRF，第一反应就是实例元数据服务：

`http://169.254.169.254`，这是各大云厂商通用的元数据地址，元数据里有实例ID、用户数据，以及最关键的——绑定的IAM角色临时凭据

# 解题流程

## 1. 列角色

- 把元数据地址填进输入框，就会抓取它并导入对象存储
- `http://169.254.169.254/latest/meta-data/iam/security-credentials/`

![Pasted image 20261129115514.png](<../content/binary/question ctf 2026/img/Pasted image 20261129115514.png>)

![Pasted image 20261129115533.png](<../content/binary/question ctf 2026/img/Pasted image 20261129115533.png>)

说明这台实例绑定了一个 ctf-role 的角色

## 2. 取临时凭据

`http://169.254.169.254/latest/meta-data/iam/security-credentials/ctf-role`

![Pasted image 20261129120556.png](<../content/binary/question ctf 2026/img/Pasted image 20261129120556.png>)

可以发现得到 JSON ，⾥⾯有 AccessKeyId 、 SecretAccessKey 、 —— 它直接给出了 /sts 和 Token ，以及⼀个⾃定义字段 ServiceEndpoints /oss 两个代理路径。到这⾥， SSRF 已经完成了它的使命：拿到了云账号的临时 ⾝份。

## 3. ⽤ AK/SK 换票据

STS ⼊⼝是 `http://<TARGET>/sts` 。真实云⾥这⼀步是  AssumeRole：⽤⻓期或临时凭据换⼀个权限更小、有效期更短的会话票据。我们先请求得到 ak和sk，再把它们放进 post 请求体，用BP来重放，**凭借现有的身份凭证，向系统申请临时借用另一个‘角色’的权限。**

![Pasted image 20261129121937.png](<../content/binary/question ctf 2026/img/Pasted image 20261129121937.png>)

成功拿到 ticket和expiresAt

```json
HTTP/1.1 200 OK
Date: Sun, 29 Nov 2026 04:18:54 GMT
Content-type: application/json
Content-length: 127

{"ticket": "eyJzY29wZSI6ImZsYWciLCJleHAiOjE3OTU5MjYyMzR9.lg-im93nf8kfpO-Ebq7y0HnBn4IRrnmMd6jIUIy9qnE", "expiresAt": 1795926234}
```

## 4. 用票据换flag

对象存储⼊⼝是 http://<\target>/oss，我们重放攻击看看能拿到什么

![Pasted image 20261129122410.png](<../content/binary/question ctf 2026/img/Pasted image 20261129122410.png>)

发现有个flag文件，但是是私有属性的，这时候我们就能使用刚刚拿到的临时身份去访问它

这里得注意票据只有5min，我们的已经过期了所以得重新申请

![Pasted image 20261129123625.png](<../content/binary/question ctf 2026/img/Pasted image 20261129123625.png>)

最终获得 flag: `XSWCTF{86c2afb0-bdb8-480e-9ec3-969a8e91218a}`

# 关键点

1. **业务功能就是 SSRF**
   入口：一个“导入外链”的预览功能就够了，不需要多复杂的参数。

2. **OSS 地址是自然线索**
   应用本来就把抓取结果写进对象存储，返回的地址直接暴露了 OSS 的存在；但 `flag` 在私有对象里，必须换票才能读。

3. **元数据路径是固定结构**
   `/latest/meta-data/iam/security-credentials/` 先列角色，再拼角色名取凭据。

4. **URL 编码**
   内层 URL 作为外层查询参数的值，必须整段编码，否则 `&`、`#` 等字符会破坏请求。

5. **SSRF 的能力边界**
   只能发 `GET`，打不到 STS 的 `POST`；STS 这一步必须把凭据拿出来用。

6. **票据有作用域和有效期**
   `scope` 限定为 `flag`，过期时间 5 分钟，拿到票据要尽快用。