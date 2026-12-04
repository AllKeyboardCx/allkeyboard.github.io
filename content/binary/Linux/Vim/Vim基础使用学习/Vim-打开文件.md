- [[#安装与配置fzf（模糊文件查找器）|安装与配置fzf（模糊文件查找器）]]
	- [[#安装与配置fzf（模糊文件查找器）#配置|配置]]
	- [[#安装与配置fzf（模糊文件查找器）#使用：在Vim编辑器中输入：`:FZF`   (终端输入`vim`即可进入)|使用：在Vim编辑器中输入：`:FZF`   (终端输入`vim`即可进入)]]
- [[#映射FZF快捷键：|映射FZF快捷键：]]
	- [[#映射FZF快捷键：#vimrc解释：  （打开方式：`vim ~/.vimrc`）|vimrc解释：  （打开方式：`vim ~/.vimrc`）]]
- [[#通过指定文件名打开文件|通过指定文件名打开文件]]
		- [[#vimrc解释：  （打开方式：`vim ~/.vimrc`）#这里有几个重要的命令（用于将窗口分割成两个）|这里有几个重要的命令（用于将窗口分割成两个）]]
		- [[#vimrc解释：  （打开方式：`vim ~/.vimrc`）#但是这里不够简单，如果路径复杂的话要写很多，可以TAB简化一下|但是这里不够简单，如果路径复杂的话要写很多，可以TAB简化一下]]
		- [[#vimrc解释：  （打开方式：`vim ~/.vimrc`）#但是还是不够简单，于是可以用FZF进行模糊匹配打开文件夹|但是还是不够简单，于是可以用FZF进行模糊匹配打开文件夹]]
	- [[#通过指定文件名打开文件#通过模糊匹配文件名打开文件|通过模糊匹配文件名打开文件]]

- 模糊文件查找器(**fuzzle finder**)

# 安装与配置fzf（模糊文件查找器）

```Linux
sudo apt update
sudo apt install fzf
```

## 配置

- 测试：`fzf --version`

1. **安装 vim-plug 插件管理器**：
```
curl -fLo ~/.vim/autoload/plug.vim --create-dirs \
    https://raw.githubusercontent.com/junegunn/vim-plug/master/plug.vim
```

 2. **编辑 ~/.vimrc 配置文件**
 ```
 vim ~/.vimrc
 ```

3. 在文件里添加并保存：
```
call plug#begin('~/.vim/plugged')
Plug 'junegunn/fzf'
call plug#end()
```

4. 在终端执行：`vim +PlugInstall +qall`

## 使用：在Vim编辑器中输入：`:FZF`   (终端输入`vim`即可进入)

---
# 映射FZF快捷键：

## vimrc解释：  （打开方式：`vim ~/.vimrc`）
![Pasted image 20260101185622.png](<../content/binary/Linux/图片/Pasted image 20260101185622.png>)
- 接着输入`nnoremap <C-p> :<C-u>FZF<CR>`
**作用：将快捷键Crtl + P映射到:FZF命令上（在vim内）**

---
# 通过指定文件名打开文件

### 这里有几个重要的命令（用于将窗口分割成两个）
```
:edit 路径/文件名
:vsplit 路径/文件名
```
### 但是这里不够简单，如果路径复杂的话要写很多，可以TAB简化一下
```
:e a<Tab>com<Tab>t<Tab>
:vs a<Tab>t<Tab>co<Tab>t<Tab>
```
- 这里要说一下，a，com这些的是下级目录的略写，比如app简化为a，components简化为com
### 但是还是不够简单，于是可以用FZF进行模糊匹配打开文件夹

## 通过模糊匹配文件名打开文件
1. 先使用 :FZF 调用模糊匹配器的交互界面，或者 快捷键
2. 输入tocj 再按回车即可（这里的tocj是想打开的文件名的其中任意字母即可）
3. 打开第二个文件时，按 Ctrl + V 可以进行 垂直分割