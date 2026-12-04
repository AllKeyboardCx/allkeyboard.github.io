
> [!TIP]
> 一样，拿到程序后先file一下，然后再checksec一下。发现只开启了NX保护
> 然后直接IDA64逆向

![Pasted image 20260103193753.png](<../pictures/Pasted image 20260103193753.png>)
![Pasted image 20260103193804.png](<../pictures/Pasted image 20260103193804.png>)
> [!IMPORTANT]
> 可以看到，这道题用户自定义函数非常多，而且主程序的代码很少。
> 如果只是单看这个程序的反汇编代码应该看不出什么。
> 大致快速浏览完逆向软件后，发现没什么病毒和问题，先跑一下看看


![Pasted image 20260103193951.png](<../pictures/Pasted image 20260103193951.png>)

- **是一个相当复杂的一款小游戏**，看来出题者是想让我们玩这个游戏，然后达成游戏目的后或者在游玩中间给我们flag

能大概知道这款程序的功能，先试试adventure，发现说我们状态不够，要先升状态。
唔，先看看状态吧。
![Pasted image 20260103194134.png](<../pictures/Pasted image 20260103194134.png>)
![Pasted image 20260103194145.png](<../pictures/Pasted image 20260103194145.png>)

- 这里得有一个惯性思维，就是要达到什么样的一个状态才能去冒险。直接看IDA，这道题作者也是好心，没有太多反逆向措施，函数名称都是清晰明了

![Pasted image 20260103194300.png](<../pictures/Pasted image 20260103194300.png>)
**诶！** 直接 可以 看到冒险后就可以拿到flag。
先看看这个check函数是什么内容

![Pasted image 20260103194347.png](<../pictures/Pasted image 20260103194347.png>)

这里是一个判断的语句，那大概是要三个什么变量同时满足这里的数值条件才行

估计就是自己的状态吧。
可能会想到栈溢出修改变量？？？不切实际

先去看看购买系统

![Pasted image 20260103194501.png](<../pictures/Pasted image 20260103194501.png>)
看不出什么，很正常

### 那就再看看equip函数吧

```C
int equip_equipment()
{
  __int64 v1; // rsi
  __int64 v2; // [rsp+0h] [rbp-70h]
  __int64 v3; // [rsp+10h] [rbp-60h]
  __int64 v4; // [rsp+18h] [rbp-58h]
  int v5; // [rsp+2Ch] [rbp-44h] BYREF
  char s[64]; // [rsp+30h] [rbp-40h] BYREF

  puts("Enter the number of the item you want to equip (1-3): ");
  __isoc99_scanf("%d", &v5);
  getchar();
  if ( v5 <= 0 || v5 > 3 )
    return puts("Invalid choice. Returning to main menu.");
  v1 = 32LL * (v5 - 1);
  v2 = *(_QWORD *)((char *)&items + v1);
  v3 = *(_QWORD *)((char *)&items + v1 + 16);
  v4 = *(_QWORD *)((char *)&items + v1 + 24);
  dword_404090 += v3;
  dword_404094 += HIDWORD(v3);
  dword_404098 += v4;
  switch ( (_DWORD)v2 )
  {
    case 1:
      --inventory;
      break;
    case 2:
      --dword_404144;
      break;
    case 3:
      --dword_404148;
      break;
  }
  puts("You have successfully equipped the item.");
  puts("You want to say something to the village chief: ");
  return (unsigned int)fgets(s, PurchaseCount + 64, stdin);
}
```

> [!CAUTION]
> 注意！！！
> 这里可以发现这个equip函数并没有检查我们在buy函数里面的装备变量
> ![Pasted image 20260103194849.png](<../pictures/Pasted image 20260103194849.png>)
> 感觉可以直接零元购

直接equip提升状态。。。。

![Pasted image 20260103195032.png](<../pictures/Pasted image 20260103195032.png>)

### 一波下来后，直接冒险即可得到flag