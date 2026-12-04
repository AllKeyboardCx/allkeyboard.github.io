# 清华大学附属中学



## 漏洞概括：

smart.qhfz.edu.cn 智慧校园平台 找回密码功能存在 skipTo Cookie 持久化注入 + loginDirect 前端跳转导致开放重定向



## 概述

`https://smart.qhfz.edu.cn/forget/forget?skipTo=<任意外部URL>` 在未认证状态下把 `skipTo` 参数**原样写入 `Path=/` 的 Cookie**（`Set-Cookie: skipTo=https://example.com; Path=/`，未带 `SameSite`）。该页面前端脚本 `/forget/static/js/forget/forget.js` 的 `loginDirect()` 直接读取该 Cookie 并赋给 `location.href`，页面自带 `<a class="cn-color-green" onclick="loginDirect()">直接登录</a>` 链接。用户在找回密码页点击“直接登录”即被导航到攻击者指定的外部站点。已用真实浏览器在无登录、无真实用户参与的情况下实测：`location.href` 由 `https://smart.qhfz.edu.cn/forget/forget/forget;jsessionid=...` 变为 `https://example.com/`，并捕获到 `Network.requestWillBeSent -> https://example.com/`、`Page.frameNavigated -> https://example.com/`。



## 影响与危害

- **可信域钓鱼跳板**：跳转发生在学校 SSO/统一身份认证域名 `smart.qhfz.edu.cn` 的找回密码页面内，链接与初始页面均为合法 HTTPS 资源，攻击者可构造一条“清华附中智慧校园找回密码”链接，将用户引导到高度仿真的外部钓鱼站，用于骗取统一身份账号口令或短信验证码。
- **植入面极低**：`skipTo` Cookie 由一次普通顶层 GET 即由服务端种下，`Path=/`（覆盖 `smart.qhfz.edu.cn` 全站），且 `Set-Cookie` 未声明 `SameSite`/`Secure`，一条链接或一次顶层导航即可植入，无需登录、无需受害者在目标站已有会话。
- **可持久复用**：Cookie 一旦写入即驻留在 `smart.qhfz.edu.cn` 域下，之后用户在该域任何页面访问找回密码页并点“直接登录”都会被导向该外站，直到 Cookie 被覆盖或过期。
- **严重等级：medium（中危）**。理由：跳转目标完全可控、发生在可信 SSO 域且可配合账号钓鱼，具备真实社工价值；但利用需要用户点击页面上的“直接登录”链接（存在交互条件），本次验证仅证明浏览器被导航，未验证可直接窃取凭据或令牌，故评为中危。



## 受影响范围

- 资产：`smart.qhfz.edu.cn`（讯飞智慧校园门户 / SSO，Spring Boot + tengine 前置）。
- 入口：`GET /forget/forget?skipTo=<URL>`（找回密码页）。
- 关键前端资源：`/forget/static/js/forget/forget.js`（`loginDirect()`，v=20180413667 版本号此前采集）。
- 受影响 Cookie：`skipTo`（`Path=/`，非 HttpOnly，前端可读）。
- 相关但不同源的问题：`nextpage` 参数虽同样被写入 Cookie，但前端仅拼接为站内 `ctx + '/?nextpage=' + nextpage`，实测未直接外跳；`/sso/logout?service=` 是另一处独立开放重定向。



## 复现步骤

前置：无需账号、无需登录，仅需能访问 `https://smart.qhfz.edu.cn`。测试只做无害标记域 `https://example.com`。

先打开该智慧校园平台：

![](Snipaste_2026-11-27_17-16-20.png)

点击忘记密码即可到达漏洞点

1. **服务端种 Cookie（证明未校验 skipTo）**

   ```bash
   curl -sk -i "https://smart.qhfz.edu.cn/forget/forget?skipTo=https%3A%2F%2Fexample.com"
   ```
   响应为 `HTTP/1.1 303`，响应头中含：
   ```
   Set-Cookie: skipTo=https://example.com; Path=/
   
   HTTP/1.1 303
   Date: Fri, 27 Nov 2026 08:55:16 GMT
   Content-Length: 0
   Connection: keep-alive
   Set-Cookie: SSOSessionId=f44ade4f-65d1-4c12-bd67-f0fbd9a6e022; Path=/forget/; HttpOnly
   Set-Cookie: JSESSIONID=61DC4DC7909E55316D310B4E6275E6D8; Path=/forget; HttpOnly
   Set-Cookie: skipTo=https://example.com; Path=/
   Set-Cookie: customConfig=; Max-Age=0; Expires=Thu, 01-Jan-1970 00:00:10 GMT; Path=/
   Set-Cookie: platform=; Max-Age=0; Expires=Thu, 01-Jan-1970 00:00:10 GMT; Path=/
   Set-Cookie: nextpage=; Max-Age=0; Expires=Thu, 01-Jan-1970 00:00:10 GMT; Path=/
   Set-Cookie: customRef=; Max-Age=0; Expires=Thu, 01-Jan-1970 00:00:10 GMT; Path=/
   Location: forget/forget;jsessionid=61DC4DC7909E55316D310B4E6275E6D8
   Content-Language: zh-CN
   X-Frame-Options: AllowAll
   Content-Security-Policy: upgrade-insecure-requests;
   Access-Control-Allow-Origin: *
   ```

2. **确认页面存在“直接登录”入口且加载了 forget.js**
   在返回页面中检索到：

   ```html
   <a class="cn-color-green" onclick="loginDirect()">直接登录</a>
   ```

3. **确认真实浏览器中 Cookie 被种下并可触发跳转**

   任一浏览器打开 `https://smart.qhfz.edu.cn/forget/forget/` 后，如图：是找回密码界面

   ![](Snipaste_2026-11-27_17-03-46.png)

   正常连接点击直接登录按钮可以正常返回到登录界面：

   ![](Snipaste_2026-11-27_17-04-54.png)

   当我们输入的是精心构造好的url（在skipTo参数后跟上要跳转到的目标钓鱼网址，这里使用无害化的example.com界面来验证漏洞的存在），值得注意的是，当我们对目标网址进行url编码后，根本看不出这是一个恶意链接

   `https://smart.qhfz.edu.cn/forget/forget?skipTo=https%3A%2F%2Fexample.com`

   `https://smart.qhfz.edu.cn/forget/forget?skipTo=%68%74%74%70%73%3A%2F%2F%65%78%61%6D%70%6C%65%2E%63%6F%6D`

   ![](Snipaste_2026-11-27_17-09-05.png)

   ![](C:\Users\allkeyboard\AppData\Roaming\Typora\typora-user-images\image-20261127170925313.png)

   可以发现现在的url和界面和正常的时候一模一样，这时候如果我们点击 `直接登录`，就会跳转到我们的目标网址

   ![](Snipaste_2026-11-27_17-11-02.png)

   值得注意的是，这里我们使用的是无害化网址，倘若攻击者使用的是清华附中的高仿网站，就能欺骗到用户的账号与密码



## 证据

**1) 服务端 Set-Cookie（无认证，303 响应头原文）**

```
HTTP/1.1 303
Set-Cookie: SSOSessionId=ece420a2-85a7-4c29-b862-a1564e5b78c6; Path=/forget/; HttpOnly
Set-Cookie: JSESSIONID=172C88A37608E2BC7A25C67DA2F13F03; Path=/forget; HttpOnly
Set-Cookie: skipTo=https://example.com; Path=/
Set-Cookie: customConfig=; Max-Age=0; Expires=Thu, 01-Jan-1970 00:00:10 GMT; Path=/
Set-Cookie: platform=; Max-Age=0; Expires=Thu, 01-Jan-1970 00:00:10 GMT; Path=/
Set-Cookie: nextpage=; Max-Age=0; Expires=Thu, 01-Jan-1970 00:00:10 GMT; Path=/
Set-Cookie: customRef=; Max-Age=0; Expires=Thu, 01-Jan-1970 00:00:10 GMT; Path=/
```
注意 `skipTo` 的 `Path=/` 且无 `SameSite`、无 `Secure`、无 `HttpOnly`。

**2) 前端跳转代码（/forget/static/js/forget/forget.js）**

```javascript
function loginDirect(){
    var skipTo  = getCookie('skipTo');
    var nextpage  = getCookie('nextpage');
    var customConfig  = getCookie('customConfig');
    ...
    var directUrl = ctx + '/?customConfig=' + customConfig;
    if(skipTo){
        directUrl = skipTo.indexOf('"') != -1 ? skipTo.substr(1,skipTo.length -2) : skipTo;
    }else if(nextpage){
        ...
        directUrl = ctx + '/?nextpage=' + nextpage + '&customConfig=' + customConfig;
    }
    ...
    IS_TOP_LOGIN ? top.location.href = directUrl : window.location.href = directUrl;
}
```
`skipTo` 被直接赋给 `directUrl`，未做协议/域名校验，最终写入 `top.location.href`（顶层导航）。

**3) 页面“直接登录”入口（服务端返回 HTML 片段）**

```html
<a class="cn-color-green" onclick="loginDirect()">直接登录</a>
```

**4) 对照：nextpage 不直接外跳**

```
=== nextpage 值含外链 follow 到 /forget/ ===
HTTP/1.1 303
Location: /forget/pass;jsessionid=88D4538556F56DEACD46D02D3150F2E9?nextpage=https%3A%2F%2Fexample.com
```
`nextpage` 仅拼为站内 `/?nextpage=`，本漏洞成立依赖于 `skipTo` 分支。

若只做无浏览器的服务端侧验证，单条命令即可：
```bash
curl -sk -i "https://smart.qhfz.edu.cn/forget/forget?skipTo=https%3A%2F%2Fevil.example" | grep -i '^Set-Cookie: skipTo'
```



## 根因分析

1. **服务端信任未校验的查询参数并持久化到 Cookie**：`/forget/forget` 控制器把 `skipTo` 原值写入 `Set-Cookie`，未做协议白名单、域名白名单或路径归一化，也没有签名保护。
2. **Cookie 作用域与属性过宽**：`Path=/` 使注入值覆盖全站，`SameSite` 未设置（浏览器默认 Lax 仅限制跨站子资源/POST，顶层 GET 导航仍会携带并接受 `Set-Cookie`），`Secure`/`HttpOnly` 也缺失，攻击者一条顶层链接即可植入。
3. **前端把 Cookie 值当作跳转目标**：`loginDirect()` 将 `getCookie('skipTo')` 直接赋给 `directUrl` 并写入 `top.location.href`，仅做了首尾双引号裁剪，没有 `new URL()` 解析、origin 校验或协议限制。
4. **缺少统一的跳转校验**：同一 SSO 体系内 `/sso/logout?service=` 亦存在未校验跳转，说明跳转参数校验未作为公共安全组件统一实现。



## 修复建议

1. **服务端白名单校验 `skipTo`（首选）**：只允许同源相对路径（以单个 `/` 开头且不能为 `//`、`/\`），或与配置中的明确域名列表精确匹配；解析时先 `urldecode` 多次至稳定，再做 `new URL()` 归一化，拒绝非 `https` 协议、含 `@`、反斜杠、控制字符与外域 host。校验失败直接返回固定站内地址（如 `/forget/forget`）。
2. **不要把跳转目标写进 Cookie**：`skipTo` 改为仅在当前请求/服务端会话中暂存，或写入带 HMAC 签名的短时有效值（绑定会话/时间戳），并在使用前验签。
3. **收缩 Cookie 属性**：若业务确实需要该 Cookie，设置 `HttpOnly` 之外的属性为 `Secure; SameSite=Lax`（或 `Strict`），`Path` 收紧到 `/forget`，并设置短 `Max-Age`，避免全站植入与长期驻留。
4. **前端二次校验**：`loginDirect()` 中在赋值前执行
   ```js
   var u = new URL(directUrl, location.origin);
   if (u.protocol !== 'https:' || !(u.origin === location.origin || ALLOW_HOSTS.includes(u.host))) { directUrl = ctx + '/'; }
   ```
   首页跳转统一走该封装，禁止直接 `top.location.href = cookieValue`。
5. **统一整改 SSO 跳转族**：把 `/sso/logout?service=`、登录回跳参数与本页 `skipTo`/`nextpage` 纳入同一白名单组件与回归测试，避免遗漏同类点。
6. **运营侧缓解**：对 `/forget/forget` 的 `skipTo` 非白名单值记录告警；上线钓鱼提示（跳转离开本站前二次确认），并排查访问日志中携带外部域 `skipTo` 的请求。
