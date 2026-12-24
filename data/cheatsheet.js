/* 《新标准 C++ 程序设计（第2版）》第1~8章 考前高频速查宝典
 * 紧扣南理工《程序设计基础 I》教材前 8 章全部核心考点与高频易错陷阱，绝不超纲至第9章面向对象。
 */

(function () {
  if (!window.ZHS_BANK || typeof window.ZHS_BANK.registerCheatsheet !== 'function') {
    throw new Error('ZHS_BANK 未初始化，请先加载 js/data-registry.js');
  }

  var sections = [
    {
      id: 'cs-ch1',
      title: '第1章 概述 · 程序结构与编译流程',
      subtitle: '构建四阶段、main 入口与标准流输入输出',
      badge: '入门基石',
      items: [
        {
          title: 'C++ 构建四阶段：预处理 → 编译 → 汇编 → 链接',
          summary: '预处理展开 `#include`/`#define` 并删除注释；编译进行语法与类型检查生成汇编；汇编生成目标文件 `.o`/`.obj`；链接合并多个目标文件与标准库生成可执行程序。',
          traps: [
            '函数“只声明未定义”会在**链接阶段**报错（undefined reference），而不是编译阶段。',
            '注释（`//` 与 `/* ... */`）在预处理阶段就会被替换为空格，`/* ... */` 不支持嵌套。'
          ]
        },
        {
          title: '最小标准程序骨架与命名空间',
          summary: '一个完整 C++ 程序有且仅有一个全局 `int main()` 入口函数。标准库组件（`cin`、`cout`、`endl`、`string`）均位于 `std` 命名空间中。',
          code:
`#include <iostream>
using namespace std;   // 或使用 std::cout / std::cin

int main() {
    int a, b;
    cin >> a >> b;
    cout << a + b << endl;
    return 0;          // 0 表示正常退出
}`,
          traps: [
            '`cin >>` 默认跳过前导空白字符（空格、制表符、换行），遇到下一个空白停止读取；读整行含空格文本须用 `getline(cin, str)`。'
          ]
        },
        {
          title: '流格式控制与 unsetf 恢复默认精度（<iomanip>）',
          summary: '使用 `fixed << setprecision(n)` 可固定保留 `n` 位小数；若后续要恢复默认的“共 6 位有效数字”输出模式，必须调用 `cout.unsetf(ios::fixed)` 并重设 `setprecision(6)`。进制读写可用 `oct`/`hex`/`dec`。',
          code:
`#include <iomanip>
cout << fixed << setprecision(3) << 3.14159 << "\\n"; // 3.142
cout.unsetf(ios::fixed);                              // 取消 fixed 状态！
cout << setprecision(6) << 3.14159 << "\\n";          // 恢复默认 6 位有效数字
cout << setw(6) << setfill('0') << 42;                // 000042`,
          traps: [
            '`setw(n)` 只对紧随其后的**下一次**输出生效，而 `fixed`、`setprecision`、`setfill`、`hex`/`oct` 会一直保持到显式取消或重设！',
            '用 `cin >> hex >> x;` 读入十六进制后，若后续要读十进制需切回 `cin >> dec >> y;`。'
          ]
        }
      ]
    },
    {
      id: 'cs-ch2',
      title: '第2章 基本类型与变量 · 标识、字面量与溢出',
      subtitle: '标识符规则、进制字面量、补码回绕与 const / auto',
      badge: '必考基础',
      items: [
        {
          title: '合法自定义标识符速判',
          summary: '只能由英文字母、数字和下划线 `_` 组成，不能以数字开头，不能与 C++ 关键字（如 `int`、`float`、`do`、`goto`、`struct`、`const`）重名，严格区分大小写。',
          traps: [
            '`INT`、`Float`、`_var1` 均为合法标识符（区分大小写且未重名）。',
            '`3num`、`a-b`、`#tag`、`double`、`goto` 全部非法。'
          ]
        },
        {
          title: '整型、浮点、原始字符串 R"(...)" 与数字分隔符',
          summary: '八进制以 `0` 开头（仅 `0~7`）；十六进制以 `0x`/`0X` 开头；科学计数法 `e`/`E` 前必须有数字、后必须为整数。C++14 支持单引号数字分隔符（如 `1\'000\'000`）；C++11 原始字符串 `R"(...)"` 内部反斜杠**不做转义**。',
          code:
`017            // 合法：八进制 15；078 非法
0x2F           // 合法：十六进制 47
1'000'000      // 合法（C++14）：等价 1000000，仅增强可读性
const char *p = R"(a\\nb\\tc)"; // 原始串：'\\n'算2字符，strlen(p)==7`,
          traps: [
            '`\'a\'`（1 字节 `char`）与 `"a"`（2 字节 `const char[2]`，含 `\'\\0\'`）类型完全不同；`e-5` 非法（缺底数）。',
            '在原始字符串 `R"(...)"` 中 `\\n`、`\\t`、`\\0` 都只是普通两个字符，不会转义成换行、制表或空字符！'
          ]
        },
        {
          title: '有符号/无符号整型范围与补码溢出',
          summary: '8 位 `signed char` 范围为 `-128 ~ 127`，`unsigned char` 为 `0 ~ 255`；32 位 `int` 约 `±2.1×10^9`。参与算术运算时小于 `int` 的类型会先**整型提升**为 `int`，赋值写回小类型时才会截断回绕。',
          code:
`char c = 127;
cout << c + 2;     // 整型提升为 int：输出 129
c = 127 + 2;       // 写回 8 位 signed char 截断为 -127
unsigned char u = 250;
u = u + 10;        // 260 % 256 = 4`,
          traps: [
            '判断大数相乘（如 `100000 * 100000`）时要将至少一个操作数写成 `long long`（如 `1LL * a * b`），避免 32 位 `int` 溢出。'
          ]
        },
        {
          title: 'auto vs decltype(x) vs decltype((x)) 推导与不求值规则',
          summary: '`auto` 按初始值推导类型，默认**忽略顶层 `const` 与引用**；`decltype(expr)` 在编译期分析表达式类型并**不真正执行求值**，保留顶层 `const` 与引用。对变量名多加一层括号 `decltype((x))` 会被视为左值表达式，必然推导出**左值引用 `T&`**！',
          code:
`int x = 10;
const int cx = 20;
auto a = cx;              // int（auto 丢弃顶层 const）
decltype(cx) b = 5;       // const int（decltype 保留顶层 const）
decltype(x) c = x;        // int（独立拷贝）
decltype((x)) r = x;      // int&（双括号必为左值引用！改 r 会改 x）
decltype(++x) y = x;      // int&，且 ++x 根本不执行，x 仍为 10！`,
          traps: [
            '高频坑：`decltype((x))` 多一层括号就变成引用，声明时必须初始化，且对它的修改会同步改变 `x`！',
            '`decltype(++x)` 与 `sizeof(++x)` 一样只在编译期推导类型，绝不会在运行期执行 `++x` 的副作用。'
          ]
        }
      ]
    },
    {
      id: 'cs-ch3',
      title: '第3章 运算符与表达式 · 优先级、短路与位运算',
      subtitle: '整除取模、&&/|| 短路、补码位运算与逗号表达式',
      badge: '高频陷阱',
      items: [
        {
          title: '高频优先级速查（由高到低）',
          summary: '后缀 `() [] . -> ++ --` > 一元 `! ~ ++ -- * & (类型)` > 乘除模 `* / %` > 加减 `+ -` > 移位 `<< >>` > 关系 `< <= > >=` > 相等 `== !=` > 按位 `&` > `^` > `|` > 逻辑 `&&` > `||` > 条件 `?:` > 赋值 `= +=` > 逗号 `,`。',
          traps: [
            '移位 `<< >>` 优先级**低于**加减 `+ -`；按位 `& ^ |` 优先级**低于**关系 `== !=`！写位判断务必加括号：`(x & 1) == 0`。',
            '连不等式 `1 < x < 10` 在 C++ 中恒为真（先算 `1 < x` 得 `0` 或 `1`，再 `< 10`），必须写 `1 < x && x < 10`。'
          ]
        },
        {
          title: '整除、负数取模与正负数四舍五入',
          summary: '两整数相除执行**向零截断整除**（`7 / 2 == 3`，`-7 / 2 == -3`）；取模结果符号与**被除数**相同（`-7 % 2 == -1`）。浮点四舍五入取整时，**正数加 `0.5`、负数减 `0.5`**（或使用 `<cmath>` 的 `round()`）。',
          code:
`double d1 = 7 / 2;        // 3.0（先整除再转 double）
double d2 = 7.0 / 2;      // 3.5
int r = -5 % 2;           // -1（负数取模可能为负！）
// 正负数通用四舍五入取整：
double v = -3.6;
int ans = (v >= 0) ? (int)(v + 0.5) : (int)(v - 0.5); // -4`,
          traps: [
            '判断整数 `x` 为奇数切勿只写 `x % 2 == 1`（会漏掉负奇数 `-1, -3`），应写 `x % 2 != 0` 或 `(x & 1) != 0`。',
            '对负数直接写 `(int)(v + 0.5)` 会错（例如 `-3.6 + 0.5 = -3.1` 截断成 `-3` 而非 `-4`），负数必须减 `0.5`！'
          ]
        },
        {
          title: '逻辑短路求值与混合表达式',
          summary: '`&&` 优先级高于 `||`：`A && B` 当 `A` 为假时跳过 `B`；`A || B` 当 `A` 为真时跳过 `B`。被跳过的右侧副作用（如 `++b`）不会发生。',
          code:
`int a = 0, b = 1, c = 2;
bool r = a++ && ++b || c--;
// 等价于 (a++ && ++b) || c--
// a++ 取 0（a变1）-> 短路跳过 ++b（b仍为1）-> 算 c-- 取 2（c变1）-> r=true`,
          traps: [
            '不要把 `if (a == b)` 误写成赋值 `if (a = b)`；也不要混淆逻辑运算符 `&& || !` 与按位运算符 `& | ~`。'
          ]
        },
        {
          title: '补码位运算核心恒等式',
          summary: '按位取反 `~x == -(x + 1)`；异或满足 `x ^ x == 0`、`x ^ 0 == x`；左移 1 位等价乘 2，非负整数右移 1 位等价整除 2。',
          code:
`~0 == -1;                 // 全 1 补码表示 -1
~(-6) == 5;               // -(-6 + 1) = 5
int lowbit = x & (-x);    // 取 x 最低位的 1
bool isPow2 = x > 0 && (x & (x - 1)) == 0;`,
          traps: [
            '同一表达式中对同一变量多次无序修改（如 `i++ + ++i`）属于未定义行为（UB），规范编程应拆成多条语句。'
          ]
        }
      ]
    },
    {
      id: 'cs-ch4',
      title: '第4章 基本语句 · 分支与循环控制陷阱',
      subtitle: '悬挂 else、switch 贯穿、循环边界与 break / continue',
      badge: '核心必考',
      items: [
        {
          title: '悬挂 else 配对规则',
          summary: 'C++ 语法忽略缩进，`else` 永远与**上面最近且尚未配对的 `if`** 结合。为避免逻辑歧义，嵌套分支务必加上花括号 `{}`。',
          code:
`if (a > 0)
    if (b > 0) cout << "A";
else               // 实际与内层 if (b > 0) 配对！
    cout << "B";   // a <= 0 时什么都不输出`,
          traps: [
            '`if (cond);` 末尾多写了一个分号会导致空语句，后面的语句块变为无条件执行！'
          ]
        },
        {
          title: 'switch 贯穿（fall-through）与常量标签',
          summary: '`switch` 表达式必须为整型或枚举类型，`case` 后必须为整型常量表达式且不能重复。命中某个 `case` 后会一直向下执行直到遇到 `break` 或右花括号 `}`。',
          code:
`switch (x) {
    case 1: sum += 1;        // 无 break，继续贯穿执行 case 2！
    case 2: sum += 2; break;
    default: sum += 10;
}`,
          traps: [
            '`default` 不必一定放在最后，且若前一个 `case` 没有 `break`，同样会贯穿进入紧邻的 `default`。'
          ]
        },
        {
          title: 'while / do-while / for 与 continue 差异',
          summary: '`do-while` 至少执行一次循环体且末尾有分号 `;`。`break` 仅跳出**最内层**循环或 `switch`；`continue` 跳过本轮剩余语句进入下一轮。',
          code:
`int b = 4;
while (b++ < 10) b += 3;  // 注意：条件为假时 b++ 仍会执行 1 次！
// 4<10(b=5)->8; 8<10(b=9)->12; 12<10假(b=13)退出`,
          traps: [
            '在 `for (init; cond; step)` 中执行 `continue` 会先执行 `step` 再判 `cond`；而在 `while` 中执行 `continue` 会直接跳回 `cond`（若步进写在后面容易死循环）。'
          ]
        },
        {
          title: 'C++11 范围 for 循环',
          summary: '用于顺序遍历原生数组或 `std::string` 的每个元素；若要修改原元素，循环变量必须声明为引用 `&`。',
          code:
`int a[4] = {1, 2, 3, 4};
for (int &x : a) x *= 2;       // 修改原数组：{2, 4, 6, 8}
for (const int &x : a) cout << x << " ";`,
          traps: [
            '数组作为普通形参 `int a[]` 传入函数后会退化为指针 `int*`，函数内**不能**再对其使用范围 `for`（除非传数组引用 `int (&a)[4]`）。'
          ]
        },
        {
          title: 'C++17 带初始化语句的 if (init; cond)',
          summary: 'C++17 允许在 `if`（及 `switch`）条件前直接声明并初始化临时变量，用分号 `;` 与条件隔开。该变量的作用域覆盖整个 `if` 和配套的 `else if` / `else` 分支，但离开整条 `if-else` 语句后即销毁。',
          code:
`int x = 15;
if (int r = x % 4; r == 0) {
    cout << "整除";
} else {
    cout << "余数=" << r; // else 分支内依然可以访问 r！
}
// cout << r;             // 编译错误！r 在 if-else 外部已超出作用域`,
          traps: [
            '注意 `init` 变量在 `else` 分支里**仍然可见**，只有走出整个 `if-else` 结构后才失效；不要把分号 `;` 误写成逗号 `,`。'
          ]
        }
      ]
    },
    {
      id: 'cs-ch5',
      title: '第5章 函数和编译预处理 · 宏、static、递归与重载',
      subtitle: '文本替换陷阱、头文件保护、作用域遮蔽与重载二义性',
      badge: '重难点',
      items: [
        {
          title: '带参宏的机械文本替换陷阱',
          summary: '`#define` 在预处理阶段做纯文本替换，既不先计算实参值，也不自动添加括号。做题必须原样代入再按运算符优先级求值。',
          code:
`#define SQR(x) x * x
// SQR(2 + 3) * 5 展开为：2 + 3 * 2 + 3 * 5 = 2 + 6 + 15 = 23

#define SAFE_SQR(x) ((x) * (x))  // 正确：参数和整体都加括号`,
          traps: [
            '带副作用的实参传入宏（如 `SAFE_SQR(i++)`）会导致 `i++` 被求值两次，优先使用 `inline` 函数替代复杂宏。'
          ]
        },
        {
          title: '#ifndef 头文件保护与 #undef 二次包含联动',
          summary: '头文件通过 `#ifndef _H_GUARD / #define _H_GUARD / ... / #endif` 防止重复包含。首次包含后保护宏即永久处于已定义状态，即使主文件随后 `#undef MAX` 再 `#define MAX 200` 并再次 `#include` 同一头文件，头文件整段内容也会被跳过。',
          code:
`// header.h:
#ifndef _HEADER_H
#define _HEADER_H
#define MAX 100
#endif

// main.cpp:
#include "header.h" // 定义 _HEADER_H 与 MAX=100
#undef MAX          // 仅取消 MAX，_HEADER_H 仍已定义！
#define MAX 200
#include "header.h" // _HEADER_H 已存在，整段跳过，MAX 仍是 200`,
          traps: [
            '`#undef MAX` 不会撤销头文件保护宏 `_HEADER_H`，因此第二次 `#include "header.h"` 不会把 `MAX` 改回 `100`，也不会触发重定义错误。'
          ]
        },
        {
          title: 'static 静态局部变量与全局变量遮蔽',
          summary: '`static` 局部变量存放在静态存储区，仅在首次执行到定义处时初始化一次，函数返回后保留其值（但作用域仍限于函数内部）。同名局部变量遮蔽全局变量时，可用 `::var` 访问全局变量。',
          code:
`int x = 10;
int f(int a) {
    static int x = 2;  // 仅初始化一次，跨调用保持状态
    x += a;
    return x + ::x;    // ::x 访问全局 x (10)
}`,
          traps: [
            '递归函数中若含 `static` 局部变量，所有递归层共享**同一份**变量，切勿按普通栈帧局部变量逐层独立计算！'
          ]
        },
        {
          title: '函数重载、默认实参与递归三要素',
          summary: '重载由形参的个数、类型或顺序区分（仅返回值不同或值参数的顶层 `const` 不能重载）。默认实参必须从右向左连续指定。递归必须有明确基线条件和收敛子问题。',
          code:
`void g(int a, int b = 10);
void g(int a);
// g(5); -> 编译错误！调用二义性（ambiguous）

void h(int x);
void h(const int x); // 非重载！属于同一函数重复声明`,
          traps: [
            '重载函数配合默认实参时，声明本身可能不报错，但在省略参数调用点会触发调用二义性编译错误。'
          ]
        },
        {
          title: 'nullptr 消除重载二义性与 std::initializer_list',
          summary: '传统 `NULL` 在 C++ 中常定义为整数 `0`，调用重载函数 `f(int)` 与 `f(int*)` 时容易匹配成 `int` 或引发二义性；C++11 的 `nullptr` 类型为 `std::nullptr_t`，精准匹配指针版本。`std::initializer_list<T>`（`<initializer_list>`）用于接收花括号同类型可变实参。',
          code:
`#include <initializer_list>
void f(int x)  { cout << "int"; }
void f(int *p) { cout << "ptr"; }
// f(0) -> int；f(nullptr) -> 精准调用 ptr！

int sumAll(initializer_list<int> lst) {
    int s = 0;
    for (int v : lst) s += v;   // 元素均为只读 const int
    return s;
}
// 调用：sumAll({10, 20, 30}) -> 60`,
          traps: [
            '`std::initializer_list<T>` 中的元素永远是只读常量，不能通过遍历修改（如 `for (int &v : lst)` 编译报错），且所有实参类型必须一致。'
          ]
        }
      ]
    },
    {
      id: 'cs-ch6',
      title: '第6章 数组与字符串 · 维度、转义与 string',
      subtitle: '二维数组缺省行、sizeof vs strlen、C 串函数与 std::string',
      badge: '必考重点',
      items: [
        {
          title: '一维/二维数组声明、传参与 5 种地址等价式',
          summary: '二维数组声明/形参中可省略第一维（行数），但**绝不能省略第二维（列数）**。对于 `int a[3][5]`，元素 `a[i][j]` 的地址（`int*`）共有 5 种经典等价写法，切记步长差异：`a + i` 跨一整行（5 个 `int`），`a[i] + j` 跨单个元素。',
          code:
`int a[3][5];
// a[i][j] 的 5 种等价地址（类型均为 int*）：
// 1) &a[i][j]     2) a[i] + j       3) *(a + i) + j
// 4) &a[0][0] + i * 5 + j           5) a[0] + i * 5 + j
// 对应 5 种取值：在上面各式外再加一层解引用 *（或直接 a[i][j]、(*(a+i))[j]）`,
          traps: [
            '数组名是地址常量，不能做 `arr = b;` 或 `arr++`；函数形参 `int a[]` 退化为指针，`sizeof(a)` 得指针大小（4 或 8）。',
            '高危考题陷阱：`*(&a[0] + i) + j` 只有一层 `*`，结果仍是地址 `int*` 而非元素值！'
          ]
        },
        {
          title: 'sizeof vs strlen 与转义字符计数',
          summary: '`sizeof(s)` 计算整个字符数组占用字节数（含末尾及中间所有 `\'\\0\'`）；`strlen(s)` 遇到第一个 `\'\\0\'` 即停且不含 `\'\\0\'`。八进制 `\\ddd`（最多 3 位 0~7）和十六进制 `\\xhh` 各算 1 个字符。',
          code:
`char s[] = "A\\\\t\\x42\\0CD";
// 元素依次为：'A', '\\\\', 't', '\\x42', '\\0', 'C', 'D', '\\0'
// sizeof(s) == 8，strlen(s) == 4`,
          traps: [
            '注意 `\\\\t` 是反斜杠 `\'\\\\\'` 加普通字母 `\'t\'`（2 个字符），不是制表符 `\'\\t\'`！'
          ]
        },
        {
          title: 'C 风格字符串库函数（<cstring>）',
          summary: '`strcmp(s1, s2)` 按 ASCII 字典序比较（相等返回 `0`，`s1 < s2` 返回负数）；`strcpy(dst, src)` 拷贝整个串含 `\'\\0\'`；`strcat(dst, src)` 拼接到 `dst` 末尾。',
          code:
`char a[20] = "NJUST", b[] = "2026";
strcat(a, b);               // a 变为 "NJUST2026"，需保证 a 容量足够
if (strcmp(a, "NJUST2026") == 0) cout << "Equal";`,
          traps: [
            '判断两 C 风格字符串相等不能写 `s1 == s2`（那是在比较地址！），必须用 `strcmp(s1, s2) == 0`。',
            '`strcmp` 接收的是 `const char*` 指针，不能传解引用后的 `char`（如 `strcmp(*p, *q)` 错误）。'
          ]
        },
        {
          title: 'std::string 高频操作（<string>）',
          summary: '支持 `=`、`+`、`==`、`<`、`size()`/`length()`、`substr(pos, len)`、`find(sub)`（未找到返回 `string::npos`）、`getline(cin, s)` 读整行。',
          code:
`int n; cin >> n;
cin.get();                   // 关键！吞掉数字后的换行符
string line;
getline(cin, line);          // 读取含空格整行
string sub = line.substr(2, 4); // 从下标 2 起截取长度为 4 的子串`,
          traps: [
            '`cin >> n` 后紧跟 `getline(cin, s)` 必须先用 `cin.get()` 或 `cin.ignore()` 吸收行尾换行符，否则会读成空串！',
            '`substr(pos, len)` 第二参数是**长度**而非结束下标；两 C 字面量不能直接相加（`"a" + "b"` 非法），须至少有一侧是 `string`。'
          ]
        },
        {
          title: 'std::map 隐式插零陷阱与 C++17 结构化绑定遍历',
          summary: '`std::map<K, V>` 按键升序存储键值对。若用下标 `mp[k]` 访问**不存在的键**，`map` 会自动插入 `{k, 0}`（值类型默认值）并使 `mp.size()` 增 1！仅查询是否存在应使用 `mp.count(k)` 或 `mp.find(k) != mp.end()`。',
          code:
`#include <map>
map<string, int> mp = {{"cpp", 95}};
if (mp["java"] == 0) {}      // 陷阱！已偷偷插入 {"java", 0}，size 变成 2！
bool hasPy = (mp.count("py") > 0); // 安全查询，不改变 size

// C++17 结构化绑定遍历（const auto& 避免字符串拷贝）：
for (const auto &[k, v] : mp) {
    cout << k << ":" << v << "\\n";
}`,
          traps: [
            '千万不要用 `if (mp[k] > 0)` 判断键是否存在，这会污染 `map` 并导致后续遍历多出值为 `0` 的无效键！'
          ]
        }
      ]
    },
    {
      id: 'cs-ch7',
      title: '第7章 结构、枚举与联合体 · 对齐、union 与 enum class',
      subtitle: '结构体传参、内存自然对齐、联合体共享内存与强类型枚举',
      badge: '高频大题',
      items: [
        {
          title: '结构体定义、访问与高效传参',
          summary: '结构体 `struct` 末尾必须有分号 `;`。普通结构体变量用 `.` 访问成员，结构体指针用 `->`（等价于 `(*p).member`）。结构体支持整体同类型赋值。',
          code:
`struct Student {
    string id;
    int score;
};                           // 末尾分号不可漏！
void show(const Student &s) { cout << s.id << " " << s.score; }
Student a = {"202601", 95}, *p = &a;
p->score += 5;               // 等价于 (*p).score += 5`,
          traps: [
            '`*p.score` 语法错误！点号 `.` 优先级高于 `*`，必须写 `(*p).score` 或 `p->score`。',
            '传递较大结构体优先用 `const Student &s`（常引用），既避免拷贝开销又防止误改原数据。'
          ]
        },
        {
          title: '结构体内存自然对齐速算',
          summary: '两条铁律：① 每个成员的起始偏移量必须是其自身对齐值（基本类型通常为自身 `sizeof`）的整数倍；② 结构体总大小必须是所有成员最大对齐值的整数倍。',
          code:
`struct A { char c1; int x; char c2; }; // 0 | pad(3) | 4..7 | 8 | pad(3) => sizeof = 12
struct B { char c1; char c2; int x; }; // 0 | 1 | pad(2) | 4..7          => sizeof = 8`,
          traps: [
            '合理按成员大小从大到小（或从小到大紧凑）排列结构体成员，可以显著减少内存填充空洞！'
          ]
        },
        {
          title: '联合体（union）内存共用特性',
          summary: '`union` 的所有成员共享同一块起始地址相同的内存，总大小为最大成员尺寸向上对齐到最大对齐值的倍数。同一时刻仅最后写入的成员有效。',
          code:
`union Data {
    int i;       // 4 字节
    double d;    // 8 字节
    char c[6];   // 6 字节
};               // sizeof(Data) == 8`,
          traps: [
            '写入联合体的一个成员会直接覆盖其他成员的底层字节，不能同时保存多个独立成员值。'
          ]
        },
        {
          title: '传统 enum 与 C++11 enum class 对比',
          summary: '未显式赋值的枚举项默认从 `0` 开始或在前一项基础上加 `1`。传统 `enum` 会向外部作用域暴露名称且可隐式转为 `int`；`enum class` 具有作用域隔离且**禁止隐式转为整型**。',
          code:
`enum Color { RED = 2, GREEN, BLUE = 10, YELLOW }; // 2, 3, 10, 11
int v1 = GREEN;                                   // 合法：3

enum class Status { OK = 0, ERR = 1 };
// int v2 = Status::OK;                           // 编译错！禁止隐式转换
int v2 = static_cast<int>(Status::OK);            // 合法：显式转换`,
          traps: [
            '枚举常量属于编译期整型常量，可直接用于 `switch` 的 `case` 标签，但不可对枚举常量本身赋值。'
          ]
        },
        {
          title: 'C++17 结构体结构化绑定（值绑定 vs 引用绑定）',
          summary: 'C++17 可用 `auto [a, b] = stu;` 将结构体的各成员按声明顺序一次性拆解绑定到新标识符。**值绑定**拷贝原结构体，修改不影响原变量；**引用绑定 `auto&`** 直接别名原成员，修改会同步写回原结构体。',
          code:
`struct Score { int id; int pts; };
Score s{101, 80};

auto [id1, p1] = s;          // 值拷贝绑定：p1 += 10 不影响 s.pts
p1 += 10;                    // s.pts 仍为 80

auto &[id2, p2] = s;         // 引用绑定：p2 直接指向 s.pts
p2 += 10;                    // s.pts 变为 90！`,
          traps: [
            '结构化绑定的标识符个数必须与结构体数据成员个数**严格相等**，且按成员声明顺序一一对应，不能跳过中间成员。',
            '只读拆包含 `std::string` 的结构体时推荐 `const auto &[name, score] = stu;`，零拷贝且防误改。'
          ]
        }
      ]
    },
    {
      id: 'cs-ch8',
      title: '第8章 指针与引用 · 优先级、const、动态内存与链表',
      subtitle: '全卷区分度最高模块：数组指针、函数指针、引用与链表模板',
      badge: '王牌压轴',
      items: [
        {
          title: '复杂声明「右左法则」与 typedef / using 组合指针数组',
          summary: '解读复杂声明牢记**右左法则**：从标识符出发，先向右看 `[]`/`()`，再向左看 `*`，遇括号先出括号。`typedef`/`using` 定义的是**完整类型别名**，绝不能像 `#define` 那样机械展开！',
          code:
`int *p1[4];                    // 指针数组：含 4 个 int*
int (*p2)[4];                  // 数组指针：指向含 4 个 int 的数组
int (*arr[3])(int);            // 函数指针数组：含 3 个 int(*)(int)
int* f(int* (*g)(int*, int));  // 函数 f 返回 int*，形参 g 为函数指针

typedef int* INT;
INT a, *b, c[3];               // a: int*, b: int**, c: int*[3]
using Row = int[10];
Row *rp;                       // 等价于 int (*rp)[10]（数组指针）`,
          traps: [
            '`*p++` 等价于 `*(p++)`（先取值再移指针）；`(*p)++` 是值加 1、指针不动；`*++p` 是先移指针再取值。',
            '`int *fp(int, int)` 缺少括号是返回 `int*` 的函数声明，不是函数指针；对比 `#define PINT int*` 写 `PINT a, b;` 时 `b` 只是普通 `int`！'
          ]
        },
        {
          title: 'const 与指针（左定值，右定向）及引用规则',
          summary: '`const` 在 `*` 左边保护**指向的内容**不可改；`const` 在 `*` 右边保护**指针指向本身**不可改。引用是原变量的别名，定义时必须初始化且终身不可改绑；常引用 `const T&` 可绑定右值临时量。',
          code:
`const int *p1 = &a;          // *p1 不可改，p1 可改指向
int * const p2 = &a;         // p2 不可改指向，*p2 可改
const int * const p3 = &a;   // 指向与内容均不可改
const int &cr = a + 10;      // 合法：const 引用可绑定右值`,
          traps: [
            '函数返回局部变量的地址或引用是严重悬空错误！返回引用只能绑定静态变量、全局变量、堆内存或调用方传入的引用参数。'
          ]
        },
        {
          title: '动态内存分配 new / delete 配对铁律',
          summary: '`new T` 配 `delete p`；`new T[n]` 必须配 `delete[] p`。释放后立即置 `p = nullptr` 可避免悬空指针与重复释放（`delete nullptr` 是安全的）。',
          code:
`int *arr = new int[n]();     // 动态分配并零初始化
// ... 使用 arr ...
delete[] arr;                // 必须带 []
arr = nullptr;               // 防止悬空指针`,
          traps: [
            '对 `new[]` 分配的数组用不带方括号的 `delete` 属于未定义行为；丢失指向堆内存的唯一指针会导致内存泄漏。'
          ]
        },
        {
          title: '单向链表高频考题核心模板（尾插 / 删除 / 反转 / 释放）',
          summary: '凡是可能修改头指针 `head` 的操作（头删、删除首结点、链表反转），形参必须用**指针引用 `Node* &head`**！断链或释放前务必先保存 `cur->next`。',
          code:
`struct Node { int data; Node *next; };

// 1. 原地反转单向链表（三指针法）：
void reverseList(Node* &head) {
    Node *prev = nullptr, *cur = head;
    while (cur != nullptr) {
        Node *nxt = cur->next;
        cur->next = prev;
        prev = cur;
        cur = nxt;
    }
    head = prev;
}

// 2. 删除满足条件的结点（含首结点处理）：
void removeVal(Node* &head, int target) {
    Node *prev = nullptr, *cur = head;
    while (cur != nullptr) {
        if (cur->data == target) {
            Node *del = cur;
            if (prev) prev->next = cur->next;
            else head = cur->next;
            cur = cur->next;
            delete del;
        } else { prev = cur; cur = cur->next; }
    }
}

// 3. 安全释放整条链表：
void freeList(Node* &head) {
    while (head) { Node *t = head; head = head->next; delete t; }
}`,
          traps: [
            '遍历释放链表绝不能写成 `delete head; head = head->next;`（释放后再访问 `head->next` 是经典野指针崩溃！）。'
          ]
        },
        {
          title: 'Lambda 表达式、捕获列表与 mutable 速查（C++11/14）',
          summary: '语法：`[捕获列表](形参) mutable -> 返回类型 { 函数体 }`。`[]` 不捕获；`[=]`/`[x]` 按值捕获（创建 Lambda 时拍快照，**默认只读**）；`[&]`/`[&y]` 按引用捕获（实时同步）；加 `mutable` 允许修改值捕获的**内部副本**，但不改变外层原变量！C++14 支持泛型参数 `[](auto a, auto b)`。',
          code:
`int x = 10, y = 20;
auto f = [x, &y]() mutable {
    x += 5;   // 合法（因有 mutable）：只改副本，外层 x 仍为 10！
    y += 5;   // 引用捕获：外层 y 直接变为 25！
    return x + y;
};
x = 100;      // 不影响 f 内部已拍快照的 x (10)
int r = f();  // x副本: 10->15, y: 20->25, r == 40（外层 x=100, y=25）

auto add = [](auto a, auto b) { return a + b; }; // C++14 泛型 Lambda`,
          traps: [
            '按值捕获的变量在 Lambda **定义那一刻**就已经拷贝定格，后续外层修改 `x` 不会影响 Lambda 内的快照值！',
            '无 `mutable` 时修改值捕获变量直接编译错误；带 `mutable` 时即使形参为空也**不能省略圆括号 `()`**！'
          ]
        }
      ]
    }
  ];

  window.ZHS_BANK.registerCheatsheet(sections);
})();
