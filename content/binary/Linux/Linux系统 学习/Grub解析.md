
**GRUB** = **GR**and **U**nified **B**ootloader  
Linux系统**主流引导加载器**，负责启动操作系统的**第一段程序**。

---

### **核心作用**
1. **加载内核** - 读取`/boot/vmlinuz-xxx`
2. **传递参数** - 如`root=`指定根分区
3. **提供菜单** - 多系统选择界面
4. **应急修复** - 单用户模式/恢复模式入口

---

### **重要文件位置**
```
/boot/grub/grub.cfg      # 主配置文件（勿直接编辑）
/etc/default/grub        # 用户配置（修改后运行update-grub）
/boot/grub/grubenv       # 环境变量
```

---

### **实用命令**
```bash
sudo update-grub        # 更新配置（检测新内核）
sudo grub-install /dev/sda  # 安装GRUB到磁盘
grub-rescue>            # 修复模式（系统无法启动时）
```

---

### **渗透测试相关**
1. **单用户模式提权**  
   在GRUB菜单按`e`编辑，在`linux`行末尾加：
   ```
   init=/bin/bash
   ```
   或
   ```
   single
   ```

2. **绕过全盘加密**（某些情况）  
   如果加密LUKS的`/boot`未加密，可修改内核直接加载到内存。

3. **密码保护**  
   GRUB可设密码防未授权编辑（但物理接触可破）。

---

### **注意**
- UEFI系统用**GRUB2** + `.efi`文件
- 新趋势：**systemd-boot**（更简单）在部分发行版取代GRUB
- **云环境/容器**通常无GRUB

**一句话**：GRUB是系统启动的“开关菜单”，安全人员需知道如何用它应急/取证。