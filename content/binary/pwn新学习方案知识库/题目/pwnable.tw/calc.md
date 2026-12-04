
# 程序基本信息分析

![Pasted image 20261118083634.png](<../content/binary/pwn新学习方案知识库/图片/Pasted image 20261118083634.png>)

![Pasted image 20261118083651.png](<../content/binary/pwn新学习方案知识库/图片/Pasted image 20261118083651.png>)

这是一个普通的计算器，通过静态分析，可以推断：

```c
int __cdecl parse_expr(int a1, _DWORD *a2)
{
  int v3; // eax 传入了
          //     1+2\x00
          //     和一个v1[100]的空数组
  int v4; // [esp+20h] [ebp-88h]
  int i; // [esp+24h] [ebp-84h]
  int v6; // [esp+28h] [ebp-80h]
  int v7; // [esp+2Ch] [ebp-7Ch]
  char *s1; // [esp+30h] [ebp-78h]
  int v9; // [esp+34h] [ebp-74h]
  char s[100]; // [esp+38h] [ebp-70h] BYREF
  unsigned int v11; // [esp+9Ch] [ebp-Ch]

  v11 = __readgsdword(0x14u);
  v4 = a1;                                      // v4先是等于1+2\x00
  v6 = 0;
  bzero(s, 0x64u);
  for ( i = 0; ; ++i )
  {
    if ( (*(i + a1) - 48) > 9 )                 // 这里就是如果当前字符是操作符的话
    {
      v7 = i + a1 - v4;                         // v7在解析+的时候，现在是1
      s1 = malloc(v7 + 1);
      memcpy(s1, v4, v7);                       // 对s1复制一个字节
      s1[v7] = 0;                               // s1存储的是数字
      if ( !strcmp(s1, "0") )
      {
        puts("prevent division by zero");
        fflush(stdout);
        return 0;
      }
      v9 = atoi(s1);
      if ( v9 > 0 )
      {
        v3 = (*a2)++;                           // v3=a2[0]
        a2[v3 + 1] = v9;
      }
      if ( *(i + a1) && (*(i + 1 + a1) - 48) > 9 )
      {
        puts("expression error!");
        fflush(stdout);
        return 0;
      }
      v4 = i + 1 + a1;
      if ( s[v6] )
      {
        switch ( *(i + a1) )
        {
          case '%':
          case '*':
          case '/':
            if ( s[v6] != 43 && s[v6] != 45 )
              goto LABEL_14;
            s[++v6] = *(i + a1);
            break;
          case '+':
          case '-':
LABEL_14:
            eval(a2, s[v6]);
            s[v6] = *(i + a1);
            break;
          default:
            eval(a2, s[v6--]);
            break;
        }
      }
      else                                      // 如果不是操作符，是数字的话
      {
        s[v6] = *(i + a1);                      // s[0]等于1
      }
      if ( !*(i + a1) )                         // 如果没了，就结束
        break;
    }
  }
  while ( v6 >= 0 )                             // 这里v6是存储的数字的个数
    eval(a2, s[v6--]);
  return 1;
}
```

![Pasted image 20261118090217.png](<../content/binary/pwn新学习方案知识库/图片/Pasted image 20261118090217.png>)

当我们输入 +300+ 时，解析器首先遇到 +，由于它前面没有数字，atoi("")返回0，if (num!=0) 检查失败，所以0不会被加入nums，但是这个运算符会被加入 operations，当接下来遇到数字 300 时，它被当做第二个操作数，然后函数计算：eval()，nums\[nums.count] = nums\[nums.count] + nums.values\[0]，但是 nums.count 并没有被正确递增！

这实际上把nums.count 变成了一个任意值，使我们获得了一个指向栈的越界索引

# 攻击链分析

控制了这个 nums.count 之后，我们就能设置成任意的值。所以我们就能使用数组越界写和越界读

![Pasted image 20261118093328.png](<../content/binary/pwn新学习方案知识库/图片/Pasted image 20261118093328.png>)

结合v1\[0]的地址：是位于ebp-0x5a0，也就是 1440的位置，以这个位置作为基址的话，canary就在 offset + ( 0x5a0 - 0xc) = offset + 1428 的位置，ebp就在 offset + 1432，ret_addr 就在 offset + 1436

所以我们这里要根据nums.count修改的话，比如要泄露canary，就是输入 1428 / 4 = 357

![Pasted image 20261118094008.png](<../content/binary/pwn新学习方案知识库/图片/Pasted image 20261118094008.png>)

![Pasted image 20261118094015.png](<../content/binary/pwn新学习方案知识库/图片/Pasted image 20261118094015.png>)

![Pasted image 20261118094910.png](<../content/binary/pwn新学习方案知识库/图片/Pasted image 20261118094910.png>)

![Pasted image 20261118094932.png](<../content/binary/pwn新学习方案知识库/图片/Pasted image 20261118094932.png>)

经验证，确实泄露的是canary

+360

![Pasted image 20261118095227.png](<../content/binary/pwn新学习方案知识库/图片/Pasted image 20261118095227.png>)

![Pasted image 20261118095305.png](<../content/binary/pwn新学习方案知识库/图片/Pasted image 20261118095305.png>)

确实泄露了ebp的值

这里执行
+357+5
![Pasted image 20261118095440.png](<../content/binary/pwn新学习方案知识库/图片/Pasted image 20261118095440.png>)
可以发现成功修改了canary的低位字节

