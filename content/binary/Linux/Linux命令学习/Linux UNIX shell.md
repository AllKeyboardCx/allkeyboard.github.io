
- 登录后，系统启动一个与系统内核交互界面的程序，这个程序就叫shell

## Linux中最流行的shell
1. Bourne Again shell(Bash)
2. TC shell(Teesh)
3. Z shell(Zsh)

## 查看 该shell的搜索路径
1. Bash: echo $PATH
2. Teesh: echo $path

## 要临时改变当前会话的搜索路径
- 可以相似命令行改变PATH的内容，并使用export PATH命令让以后访问该变量的PATH变量的新值生效。
- ```
  PATH=~/bin:$PATH:.
  export PATH
  ```
## 各种shell位置
可以用 `chsh -l` 或 `cat /etc/shells` 命令来了解系统中各种可用shell的位置

## 查看shell信息
1. whereis bash tcsh
2. echo $SHELL

## 改变shell的方式
1. 为系统中后续的登录会话使用一个新的默认shell
2. 创建附加的shell会话，使之运行在默认shell的基础上或与之同时运行
3. 只改变当前登录会话使用的shell
- `echo $SHELL` 可以显示当前的shell类型
- tcsh可以进入Teesh。bash可以进入Bash，zsh可以进入Zsh

## 不同shell的提示符：
1. bash：$
2. Teesh：%
3. Zsh：$

## shell简易操作
- 要退出当前shell，返回到默认shell，快捷键Ctrl + D，或者 exit 命令
-  ps 命令可以显示当前shell进程
