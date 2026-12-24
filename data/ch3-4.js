/* 《新标准 C++ 程序设计（第2版）》（严悍、陆建峰、衷宜，东南大学出版社）
 * 第 3 章 运算符与表达式 + 第 4 章 基本语句
 * 包含：教材精讲数据（registerChapter）与分章过关刷题题库（registerPaper）
 */
(function () {
  'use strict';

  if (
    !window.ZHS_BANK ||
    typeof window.ZHS_BANK.registerChapter !== 'function' ||
    typeof window.ZHS_BANK.registerPaper !== 'function'
  ) {
    throw new Error('ZHS_BANK 未初始化，请先加载 js/data-registry.js');
  }

  // ============================================================================
  // 第 3 章 运算符与表达式 · 教材精讲
  // ============================================================================
  var ch3 = {
    id: 'ch3',
    number: 3,
    title: '第3章 运算符与表达式',
    subtitle: '整除取模、自增自减、短路求值、补码位运算、优先级与类型转换',
    topic: '第3章 运算符与表达式',
    paperId: 'paper-ch3',
    examWeight: '约 12~16 分（选择与读程绝对核心）',
    estimatedMinutes: 50,
    summary:
      '本章是 C++ 语法表达能力的核心，也是南理工期末考试「最容易一不留神就掉坑」的失分重灾区。必须彻底吃透整数向零截断除法与负数取模规则、前置与后置自增、`&&`/`||` 短路求值、六大补码位运算符、18 级优先级速记口诀以及有/无符号混合运算的隐式类型转换。',
    objectives: [
      '准确计算整数除法与负数取模，避免将整数除法误当浮点除法',
      '熟练追踪含前置/后置自增及逻辑短路求值的复合表达式变量变化',
      '掌握补码下 `&`、`|`、`^`、`~`、`<<`、`>>` 的运算规律与常见位操作模板',
      '牢记关键优先级陷阱（移位 vs 加减、位与 vs 相等、逗号 vs 赋值）与寻常算术转换规则'
    ],
    sections: [
      {
        id: 'ch3-s1',
        sectionNo: '3.1',
        title: '算术运算、整数除法、负数取模与复合赋值',
        importance: '必考',
        summary:
          '二元算术运算符 `+`、`-`、`*`、`/`、`%` 中，最易出错的是**整数除法向零截断**、**负数取模的符号归属**以及**复合赋值运算符右侧整体加括号**的展开规则。',
        keyPoints: [
          '**整数除法（向零截断）**：两个整数相除结果仍为整数，直接丢弃小数部分（不是向下取整！），例如 `7 / 2 == 3`，`-7 / 2 == -3`（向 0 靠拢）。',
          '**取模 `%` 规则**：要求两侧操作数**必须都是整型**（不能对 `double`/`float` 取模）；C++11 起严格满足 `(a / b) * b + a % b == a`，因此**余数符号与被除数（左操作数）相同**：`(-7) % 3 == -1`，`7 % (-3) == 1`。',
          '**复合赋值展开原则**：`a op= expr` 严格等价于 `a = a op (expr)`，右侧整个表达式自带隐含括号！例如 `a *= b + c` 等价于 `a = a * (b + c)`，而不是 `a = a * b + c`。',
          '**赋值表达式的值**：赋值 `=` 是右结合运算符（`a = b = 5` 等价于 `a = (b = 5)`），整个赋值表达式的值等于赋值后左侧变量的值。'
        ],
        code: `#include <iostream>
using namespace std;

int main() {
    cout << 7 / 2 << " " << -7 / 2 << endl;         // 3 -3（向零截断）
    cout << -7 % 3 << " " << 7 % -3 << endl;        // -1 1（余数符号同被除数）
    int a = 5, b = 3, c = 2;
    a *= b + c;                                     // 等价于 a = a * (b + c) = 25
    cout << a << endl;
    return 0;
}`,
        codeCaption: '整数向零截断、负数取模与复合赋值右侧整体求值',
        table: {
          headers: ['表达式', 'C++11+ 结果', '说明'],
          rows: [
            ['`7 / 2`', '`3`', '两操作数皆为 `int`，执行整除'],
            ['`7.0 / 2`', '`3.5`', '有一侧为浮点，提升为 `double` 除法'],
            ['`-17 / 5`', '`-3`', '商向零截断为 `-3`（而非 `-4`）'],
            ['`-17 % 5`', '`-2`', '余数符号与被除数 `-17` 相同'],
            ['`17 % (-5)`', '`2`', '余数符号与被除数 `17` 相同'],
            ['`a -= b - c`', '`a = a - (b - c)`', '复合赋值右侧整体先计算']
          ]
        },
        traps: [
          '判断整数 `x` 是否为奇数时，切勿只写 `x % 2 == 1`！当 `x` 为负奇数（如 `-3`）时，`-3 % 2 == -1`。正确写法是 **`x % 2 != 0`** 或 **`(x & 1) != 0`**。',
          '求平均值 `(a + b) / 2` 时若需小数结果，必须写成 `(a + b) / 2.0` 或 `static_cast<double>(a + b) / 2`，切忌写成 `double((a + b) / 2)`（括号内已先整除丢了小数！）。'
        ],
        quickCheck: {
          prompt: '在 C++11 及以上标准中，表达式 `-13 % 4` 的值是：',
          options: [
            { key: 'A', text: '3', isCode: true },
            { key: 'B', text: '-3', isCode: true },
            { key: 'C', text: '-1', isCode: true },
            { key: 'D', text: '1', isCode: true }
          ],
          answer: 'C',
          explanation:
            '`-13 / 4` 向零截断得 `-3`，余数 `-13 - (-3) * 4 = -1`，符号与被除数 `-13` 一致，选 C。'
        }
      },
      {
        id: 'ch3-s2',
        sectionNo: '3.2',
        title: '自增自减 `++`/`--` 与左右值规则',
        importance: '必考',
        summary:
          '自增 `++` 与自减 `--` 是单目运算符，区分**前置（先变后用）**与**后置（先用后变）**两种形态，且只能作用于可修改的左值（变量）。',
        keyPoints: [
          '**前置 `++i`**：先将 `i` 加 1，表达式的结果是**加 1 后的新值**（且仍为左值）。',
          '**后置 `i++`**：先取出 `i` 的**原值**作为表达式结果（右值），再使 `i` 加 1。',
          '**左值（lvalue）限制**：`++` 和 `--` 的操作数必须是可修改变量；`++5`、`++(a + b)`、`(i++)++` 均会编译报错。',
          '**避免未定义行为（UB）**：不要在同一条无序子表达式中多次修改同一变量（例如 `int k = (i++) + (++i);` 或 `cout << i << ++i;`），其求值顺序未规定，工程与规范考题应杜绝此类写法。'
        ],
        code: `#include <iostream>
using namespace std;

int main() {
    int i = 5, j = 5;
    int a = ++i;          // i 先变 6，a = 6
    int b = j++;          // b 先取 5，j 再变 6
    cout << a << " " << i << endl;  // 6 6
    cout << b << " " << j << endl;  // 5 6
    return 0;
}`,
        codeCaption: '前置自增与后置自增的值与副作用对比',
        table: {
          headers: ['表达式（初值 `i = 5`）', '表达式本身的值', '执行后 `i` 的值', '能否继续被 `++` 修饰'],
          rows: [
            ['`++i`', '`6`', '`6`', '可以（C++ 中前置返回左值）'],
            ['`i++`', '`5`', '`6`', '不能（后置返回临时右值）'],
            ['`--i`', '`4`', '`4`', '可以'],
            ['`i--`', '`5`', '`4`', '不能']
          ]
        },
        traps: [
          '在循环条件如 `while (x++ < 6)` 中，**即便最后一次条件判定为假退出循环，后置 `x++` 的副作用依然已经执行**，`x` 仍会多加 1！',
          '独立作为语句时（如 `for` 步进部分），`++i` 与 `i++` 效果等价，养成写 `++i` 的习惯更符合现代 C++ 风格。'
        ],
        quickCheck: {
          prompt: '设有 `int a = 4, b;`，执行 `b = (a++) * 2;` 后，`a` 和 `b` 的值分别是：',
          options: [
            { key: 'A', text: 'a=5, b=10', isCode: true },
            { key: 'B', text: 'a=5, b=8', isCode: true },
            { key: 'C', text: 'a=4, b=8', isCode: true },
            { key: 'D', text: 'a=4, b=10', isCode: true }
          ],
          answer: 'B',
          explanation:
            '`a++` 先用旧值 `4` 参与乘法得到 `b = 4 * 2 = 8`，随后副作用使 `a` 自增为 `5`。'
        }
      },
      {
        id: 'ch3-s3',
        sectionNo: '3.3',
        title: '关系、逻辑运算符与短路求值',
        importance: '必考',
        summary:
          '关系运算符（`< <= > >= == !=`）与逻辑运算符（`! && ||`）的结果均为 `bool` 类型（`true`/`false`，转整型为 `1`/`0`）。**逻辑与 `&&` 和逻辑或 `||` 的短路求值机制**是期末读程题与填空题的常驻压轴考点。',
        keyPoints: [
          '**禁止连写不等式**：数学中的 `1 <= x <= 10` 在 C++ 中必须写作 `(1 <= x) && (x <= 10)`。直接写 `1 <= x <= 10` 会按左结合先算出 `0` 或 `1`，再拿 `0`/`1` 与 `10` 比较，结果恒为 `true`！',
          '**`&&` 短路（左假即停）**：先计算左操作数，若为 `false`，则整个 `&&` 必为 `false`，**右操作数完全不执行**（其内部的 `++`、赋值等副作用全部跳过）。',
          '**`||` 短路（左真即停）**：先计算左操作数，若为 `true`，则整个 `||` 必为 `true`，**右操作数完全不执行**。',
          '**优先级层级**：逻辑非 `!`（单目，极高） > 算术 > 关系（`< <= > >=`） > 相等（`== !=`） > `&&` > `||`。'
        ],
        code: `#include <iostream>
using namespace std;

int main() {
    int a = 10, b = 20;
    bool r1 = (a++ || b++);   // 左边 a++ 取 10(真) 且 a->11；|| 短路，b++ 不执行！
    bool r2 = (a < 5) && (++b > 0); // 左边 11<5 为假；&& 短路，++b 不执行！
    cout << a << " " << b << " " << r1 << " " << r2 << endl; // 11 20 1 0
    return 0;
}`,
        codeCaption: '逻辑或 || 与逻辑与 && 的短路求值追踪',
        table: {
          headers: ['表达式', '左操作数结果', '右操作数是否求值', '常见用途'],
          rows: [
            ['`A && B`', '`false`（0）', '**否（短路跳过）**', '安全防除零：`(d != 0) && (x / d > 2)`'],
            ['`A && B`', '`true`（非 0）', '是', '两条件同时满足'],
            ['`A || B`', '`true`（非 0）', '**否（短路跳过）**', '满足其一即提前结束'],
            ['`A || B`', '`false`（0）', '是', '两条件至少满足其一']
          ]
        },
        traps: [
          '千万别把相等比较 `==` 错写成赋值 `=`！例如 `if (a = 0)` 会把 `0` 赋给 `a`，条件恒为假。',
          '短路求值保护了表达式左边先求值：哪怕 `a++` 触发了 `||` 短路，左侧的 `a++` **已经执行**，`a` 会加 1；被跳过不执行的只有右侧！',
          '逻辑运算符 `&&`/`||` 的优先级高于赋值 `=`，但低于关系与算术；另外 `&&` 的优先级**高于** `||`（即 `A || B && C` 等价于 `A || (B && C)`）。'
        ],
        quickCheck: {
          prompt: '设有 `int a = 0, b = 3;`，执行 `bool f = (a++ > 0) || (++b > 3);` 后，`a`、`b`、`f` 的值分别是：',
          options: [
            { key: 'A', text: 'a=1, b=3, f=0', isCode: true },
            { key: 'B', text: 'a=1, b=4, f=1', isCode: true },
            { key: 'C', text: 'a=0, b=4, f=1', isCode: true },
            { key: 'D', text: 'a=1, b=4, f=0', isCode: true }
          ],
          answer: 'B',
          explanation:
            '左侧 `a++ > 0` 用旧值 `0 > 0` 为假，同时 `a` 变为 `1`；由于 `||` 左侧为假，不会短路，继续求值右侧 `++b > 3`：`b` 先变为 `4`，`4 > 3` 为真，故 `f = 1`。最终 `a=1, b=4, f=1`。'
        }
      },
      {
        id: 'ch3-s4',
        sectionNo: '3.4',
        title: '位运算符与补码位操作实战',
        importance: '必考',
        summary:
          '位运算符直接对整数的**二进制补码位**进行操作，仅适用于整型与字符型。包括按位与 `&`、按位或 `|`、按位异或 `^`、按位取反 `~`、左移 `<<` 和右移 `>>`。',
        keyPoints: [
          '**按位与 `&`（有 0 则 0）**：用于取特定位或清零（掩码），如 `x & 1` 取最低位判断奇偶（对正负数均有效！）；**高位清零掩码**如将 16 位 `short x` 的高 6 位置 0、仅保留低 10 位，写作 **`x & 0x03FF`**（或 `x & 0b0000001111111111`）。',
          '**按位或 `|`（有 1 则 1）**：用于将特定位置 1，如 `x | (1 << k)` 将第 `k` 位置 1。',
          '**按位异或 `^`（相同为 0，相异为 1）**：三大黄金性质 `a ^ a == 0`、`a ^ 0 == a`、满足交换律与结合律（可实现不借第三变量的异或交换，或找数组中唯一成单元素）。',
          '**按位取反 `~`**：所有二进制位（含符号位）`0` 变 `1`、`1` 变 `0`。**补码铁律：`~x == -(x + 1)`**，特别地 `~0 == -1`、`~(-1) == 0`。',
          '**左移 `<<` 与右移 `>>`**：对非负整数，`x << k` 相当于 `x * 2^k`（低位补 0），`x >> k` 相当于整除 `2^k`；有符号负数右移在主流平台（x86/GCC/MSVC）为算术右移（高位补符号位 `1`）。'
        ],
        code: `#include <iostream>
using namespace std;

int main() {
    int a = 6, b = 3;                 // 6 = 0110, 3 = 0011
    cout << (a & b) << " "            // 0010 = 2
         << (a | b) << " "            // 0111 = 7
         << (a ^ b) << " "            // 0101 = 5
         << (~a) << endl;             // -(6 + 1) = -7
    cout << (a << 2) << " "           // 6 * 4 = 24
         << (a >> 1) << endl;         // 6 / 2 = 3
    return 0;
}`,
        codeCaption: '六大位运算符在补码下的计算演示',
        table: {
          headers: ['位操作技巧', '标准表达式', '作用说明'],
          rows: [
            ['判断奇偶（含负数）', '`(x & 1) == 1` 或 `x & 1`', '最低位为 1 即奇数，为 0 即偶数'],
            ['读取第 `k` 位（从 0 计）', '`(x >> k) & 1`', '将第 `k` 位移到最低位并屏蔽高位'],
            ['将第 `k` 位置 `1`', '`x | (1 << k)`', '构造只有第 `k` 位为 1 的掩码做按位或'],
            ['将第 `k` 位清 `0`', '`x & (~(1 << k))`', '构造只有第 `k` 位为 0 的掩码做按位与'],
            ['保留低 10 位、高 6 位清 `0`', '`x & 0x03FF`', '`0x03FF` 二进制为 `0000 0011 1111 1111`（10 个 1）'],
            ['将第 `k` 位翻转', '`x ^ (1 << k)`', '与 1 异或翻转，与 0 异或不变'],
            ['快速求反码公式', '`~x == -(x + 1)`', '补码恒等式，如 `~5 == -6`，`~0 == -1`']
          ]
        },
        traps: [
          '**致命优先级陷阱**：`&`、`^`、`|` 的优先级**低于** `==` 和 `!=`！写 `x & 1 == 0` 会被解析为 `x & (1 == 0)` 即 `x & 0 == 0`，务必加括号写作 **`(x & 1) == 0`**！',
          '**移位优先级低于加减**：`1 << x + 1` 等价于 `1 << (x + 1)`，而不是 `(1 << x) + 1`！',
          '切勿混淆按位与 `&` 与逻辑与 `&&`：`5 & 4 == 4`，而 `5 && 4 == 1`。'
        ],
        quickCheck: {
          prompt: '执行 `int a = 5, b = 0; a |= ~b;` 后，`a` 的值是：',
          options: [
            { key: 'A', text: '5', isCode: true },
            { key: 'B', text: '1', isCode: true },
            { key: 'C', text: '-1', isCode: true },
            { key: 'D', text: '-6', isCode: true }
          ],
          answer: 'C',
          explanation:
            '`b = 0` 的二进制全为 `0`，按位取反 `~b` 得到全 `1`（补码表示 `-1`）。任何数与全 `1` 按位或结果仍为全 `1`，即 `-1`。'
        }
      },
      {
        id: 'ch3-s5',
        sectionNo: '3.5',
        title: '条件运算符 `?:`、逗号运算符与 `sizeof`',
        importance: '高频',
        summary:
          '条件运算符 `?:` 是 C++ 唯一的三目运算符；逗号运算符 `,` 拥有全语言最低的优先级；`sizeof` 则在**编译期**求值，绝不执行内部表达式的运行时副作用。',
        keyPoints: [
          '**条件运算符 `cond ? expr1 : expr2`**：先算 `cond`，为真则只算 `expr1`，为假则只算 `expr2`（具有分支短路性）；**结合性为右结合**，如 `a ? b : c ? d : e` 等价于 `a ? b : (c ? d : e)`。',
          '**逗号运算符 `expr1, expr2, ..., exprN`**：严格**从左到右**依次求值，整个逗号表达式的值和类型等于**最右侧 `exprN`** 的值和类型。',
          '**逗号 vs 赋值优先级**：逗号优先级**低于**赋值 `=`！因此 `k = 10, 20, 30;` 等价于 `(k = 10), 20, 30;`，`k` 为 `10`；只有加括号 `k = (10, 20, 30);` 时 `k` 才为 `30`。',
          '**`sizeof` 不求值特性**：`sizeof(a++)` 在编译期仅根据 `a++` 的结果类型 `int` 算出字节数 `4`，**`a++` 根本不会执行**，`a` 的值保持不变！'
        ],
        code: `#include <iostream>
using namespace std;

int main() {
    int a = 3, b = 7, k = 0;
    int sz = sizeof(a++);           // 编译期求值：a 仍为 3！
    int mx = (a > b) ? a : b;       // 7
    k = 10, 20, 30;                 // 等价于 (k = 10), 20, 30 -> k = 10
    int m = (a += 2, a * 4);        // a 变 5，m = 20
    cout << a << " " << mx << " " << k << " " << m << " " << sz << endl;
    return 0;
}`,
        codeCaption: 'sizeof 不产生副作用、三目运算与逗号表达式优先级对比',
        table: {
          headers: ['表达式', '关键规则', '典型易错结果对比'],
          rows: [
            ['`k = 1, 2, 3;`', '`=` 高于 `,`', '`k == 1`（整句值为 `3`）'],
            ['`k = (1, 2, 3);`', '括号内逗号取最右值', '`k == 3`'],
            ['`sizeof(a++)`', '编译期静态推导类型', '`a` **不会自增**'],
            ['`a > b ? a : b > c ? b : c`', '`?:` 为右结合', '等价 `a > b ? a : (b > c ? b : c)`']
          ]
        },
        traps: [
          '不要把函数调用实参列表中的逗号（如 `f(a, b)`）或变量声明中的逗号（`int a = 1, b = 2;`）当成逗号运算符，那里只是语法分隔符。'
        ]
      },
      {
        id: 'ch3-s6',
        sectionNo: '3.6',
        title: '运算符优先级总表与隐式/显式类型转换',
        importance: '必考',
        summary:
          '掌握核心优先级排序口诀，以及不同数值类型混合运算时的**隐式类型转换（寻常算术转换）**与现代 C++ **`static_cast<T>(expr)`** 显式转换，能避开绝大部分表达式求值坑。',
        keyPoints: [
          '**优先级速记口诀（从高到低）**：**括号下标 `() []` > 单目 `! ~ ++ -- (类型) sizeof` > 乘除模 `* / %` > 加减 `+ -` > 移位 `<< >>` > 关系 `< <= > >=` > 相等 `== !=` > 位与 `&` > 位异或 `^` > 位或 `|` > 逻辑与 `&&` > 逻辑或 `||` > 条件 `?:` > 赋值 `= += ...` > 逗号 `,`**。',
          '**三大右结合运算符**：绝大多数二元运算符左结合；唯有**单目运算符**、**三目条件 `?:`**、**所有赋值运算符**是**右结合**的。',
          '**隐式类型转换方向**：① 比 `int` 窄的 `bool`/`char`/`short` 先整型提升为 `int`；② 混合运算向「更宽、更精确」方向提升：`int → unsigned int → long → long long → float → double`。',
          '**有符号与无符号混合陷阱**：当 `int` 与 `unsigned int` 同级运算/比较时，**有符号 `int` 会先转换为 `unsigned int`**！因此 `int a = -1; unsigned int b = 1; a > b` 结果为 **`true`**（`-1` 变成极大正数 `4294967295u`）。',
          '**显式类型转换**：优先使用标准 C++ 的 `static_cast<double>(a) / b`，比 C 风格 `(double)a / b` 更清晰安全；浮点强转整型一律**向零截断**。',
          '**正负数四舍五入陷阱（2026 作业必考）**：正数四舍五入用 `static_cast<int>(x + 0.5)`，但对**负数**（如 `-3.6`）加 `0.5` 得 `-3.1` 截断成 `-3` 是错的！通用写法必须区分符号：**`x >= 0 ? static_cast<int>(x + 0.5) : static_cast<int>(x - 0.5)`**（或 `<cmath>` 的 `lround(x)`）。'
        ],
        code: `#include <iostream>
using namespace std;

int main() {
    int a = -1;
    unsigned int b = 1;
    cout << (a > b) << endl;                      // 输出 1 (true)！-1 转为 unsigned 极大正数
    int x = 5, y = 2;
    cout << static_cast<double>(x) / y << endl;   // 输出 2.5
    double d1 = 3.6, d2 = -3.6;
    int r1 = d1 >= 0 ? static_cast<int>(d1 + 0.5) : static_cast<int>(d1 - 0.5); // 4
    int r2 = d2 >= 0 ? static_cast<int>(d2 + 0.5) : static_cast<int>(d2 - 0.5); // -4
    cout << r1 << " " << r2 << endl;
    return 0;
}`,
        codeCaption: 'int 与 unsigned 隐式转换、static_cast 与正负数四舍五入标准写法',
        table: {
          headers: ['优先级层级（高 → 低）', '代表运算符', '结合性'],
          rows: [
            ['1（最高）', '`()` `[]` 后置 `++` `--`', '左结合'],
            ['2', '单目 `+` `-` `!` `~` 前置 `++` `--` `sizeof` 强转', '**右结合**'],
            ['3 ~ 4', '乘除模 `* / %`  →  加减 `+ -`', '左结合'],
            ['5', '移位 `<<` `>>`（低于加减！）', '左结合'],
            ['6 ~ 7', '关系 `< <= > >=`  →  相等 `== !=`', '左结合'],
            ['8 ~ 10', '位与 `&`  →  位异或 `^`  →  位或 `|`（低于 `==`！）', '左结合'],
            ['11 ~ 12', '逻辑与 `&&`  →  逻辑或 `||`', '左结合'],
            ['13 ~ 14', '条件 `?:`  →  赋值 `=` `+=` `*=` 等', '**右结合**'],
            ['15（最低）', '逗号运算符 `,`', '左结合']
          ]
        },
        traps: [
          '考场记住三个最爱考的反直觉优先级：① `<<`/`>>` 低于 `+`/`-`；② `&`/`^`/`|` 低于 `==`/`!=`；③ `,` 低于 `=`。拿不准时在编程中直接加括号 `()`！',
          '有符号负数与无符号数混用时（例如和 `sizeof(...)` 或 `string.size()` 比较）最容易出现隐式转成超大无符号正数的 Bug。',
          '对可能为负数的浮点数做四舍五入取整时，绝不能一律套用 `(int)(x + 0.5)`，负数必须减 `0.5`（如 `int(-3.6 - 0.5) = int(-4.1) = -4`）。'
        ],
        quickCheck: {
          prompt: '设有 `double x = -2.6;`，表达式 `static_cast<int>(x + 0.5)` 与 `static_cast<int>(x - 0.5)` 的计算结果分别是：',
          options: [
            { key: 'A', text: '-3 和 -3', isCode: true },
            { key: 'B', text: '-2 和 -3', isCode: true },
            { key: 'C', text: '-3 和 -2', isCode: true },
            { key: 'D', text: '-2 和 -2', isCode: true }
          ],
          answer: 'B',
          explanation:
            '`x + 0.5 = -2.1`，强转 `int` 向零截断为 `-2`；`x - 0.5 = -3.1`，强转 `int` 向零截断为 `-3`。因此负数四舍五入必须减 `0.5` 而非加 `0.5`。'
        }
      }
    ]
  };

  // ============================================================================
  // 第 3 章 运算符与表达式 · 分章过关练（16 题，共 45 分）
  // ============================================================================
  var ch3Paper = {
    id: 'paper-ch3',
    chapterId: 'ch3',
    title: '第3章 运算符与表达式 · 章节过关练',
    subtitle: '整除取模、自增、短路求值、补码位掩码、优先级与正负四舍五入专项训练',
    category: 'chapter_drill',
    year: 2026,
    durationMinutes: 45,
    totalScore: 45,
    badge: '第3章 · 16 题',
    note: '对标教材第3章《运算符与表达式》，精选 16 道高频题，全面覆盖负数取模、短路求值、补码位掩码（高位清零）、反直觉优先级、`sizeof` 不求值、正负四舍五入与有/无符号转换。',
    sections: [
      { key: 'single', title: '一、单项选择题', desc: '共 9 题，每题 2 分，共 18 分' },
      { key: 'fill', title: '二、填空题', desc: '共 4 题，每题 3 分，共 12 分' },
      { key: 'reading', title: '三、阅读程序题', desc: '共 3 题，每题 5 分，共 15 分' }
    ]
  };

  var ch3Questions = [
    {
      id: 'ch3-q1',
      paperId: 'paper-ch3',
      sectionKey: 'single',
      number: 1,
      type: 'single',
      score: 2,
      difficulty: '基础',
      topic: '第3章 运算符与表达式',
      tags: ['整除', '负数取模'],
      prompt: '在 C++11 及以上标准中，表达式 `-17 / 5` 与 `-17 % 5` 的值分别是：',
      options: [
        { key: 'A', text: '-4 和 3', isCode: true },
        { key: 'B', text: '-3 和 -2', isCode: true },
        { key: 'C', text: '-3 和 2', isCode: true },
        { key: 'D', text: '-4 和 -2', isCode: true }
      ],
      answer: 'B',
      explanation:
        'C++11 规定整数除法**向零截断**：`-17 / 5 = -3`（而非向下取整的 `-4`）。\n' +
        '由恒等式 `(a / b) * b + a % b == a` 得 `-17 % 5 = -17 - (-3) * 5 = -2`，余数符号与被除数 `-17` 相同。'
    },
    {
      id: 'ch3-q2',
      paperId: 'paper-ch3',
      sectionKey: 'single',
      number: 2,
      type: 'single',
      score: 2,
      difficulty: '基础',
      topic: '第3章 运算符与表达式',
      tags: ['复合赋值', '运算符优先级'],
      prompt: '设有 `int a = 5, b = 3, c = 2;`，执行语句 `a *= b + c;` 后，`a` 的值是：',
      options: [
        { key: 'A', text: '17', isCode: true },
        { key: 'B', text: '25', isCode: true },
        { key: 'C', text: '10', isCode: true },
        { key: 'D', text: '30', isCode: true }
      ],
      answer: 'B',
      explanation:
        '复合赋值运算符优先级低于算术运算符，`a *= b + c` 等价于 `a = a * (b + c) = 5 * (3 + 2) = 25`，而不是 `5 * 3 + 2 = 17`。'
    },
    {
      id: 'ch3-q3',
      paperId: 'paper-ch3',
      sectionKey: 'single',
      number: 3,
      type: 'single',
      score: 2,
      difficulty: '基础',
      topic: '第3章 运算符与表达式',
      tags: ['逻辑短路', '自增运算符'],
      prompt: '设有 `int a = 2, b = 5, c = 0;`，执行 `c = (a > 3) && (++b > 5);` 后，`b` 和 `c` 的值分别是：',
      options: [
        { key: 'A', text: '6 和 0', isCode: true },
        { key: 'B', text: '5 和 0', isCode: true },
        { key: 'C', text: '6 和 1', isCode: true },
        { key: 'D', text: '5 和 1', isCode: true }
      ],
      answer: 'B',
      explanation:
        '逻辑与 `&&` 遵循左假短路原则：先计算 `a > 3`（`2 > 3` 为 `false`），整个表达式已确定为 `false`（`0`），因此右侧 `++b > 5` **被跳过不执行**，`b` 保持 `5`，`c` 为 `0`。'
    },
    {
      id: 'ch3-q4',
      paperId: 'paper-ch3',
      sectionKey: 'single',
      number: 4,
      type: 'single',
      score: 2,
      difficulty: '中等',
      topic: '第3章 运算符与表达式',
      tags: ['位运算', '按位与', '按位异或'],
      prompt: '设有 `int a = 12, b = 10;`，则表达式 `(a & b) + (a ^ b)` 的值是：',
      options: [
        { key: 'A', text: '12', isCode: true },
        { key: 'B', text: '14', isCode: true },
        { key: 'C', text: '18', isCode: true },
        { key: 'D', text: '22', isCode: true }
      ],
      answer: 'B',
      explanation:
        '将两数写为 4 位二进制：`a = 12 = 1100`，`b = 10 = 1010`。\n' +
        '• `a & b = 1000`（十进制 `8`）\n' +
        '• `a ^ b = 0110`（十进制 `6`）\n' +
        '• `(a & b) + (a ^ b) = 8 + 6 = 14`（也恒等于 `a | b = 1110 = 14`）。'
    },
    {
      id: 'ch3-q5',
      paperId: 'paper-ch3',
      sectionKey: 'single',
      number: 5,
      type: 'single',
      score: 2,
      difficulty: '中等',
      topic: '第3章 运算符与表达式',
      tags: ['补码', '按位取反', '左移'],
      prompt: '设有 `int x = 5;`，则表达式 `(~x) + (x << 2)` 的值是：',
      options: [
        { key: 'A', text: '-15', isCode: true },
        { key: 'B', text: '14', isCode: true },
        { key: 'C', text: '15', isCode: true },
        { key: 'D', text: '20', isCode: true }
      ],
      answer: 'B',
      explanation:
        '1. 由补码按位取反恒等式 `~x == -(x + 1)`，得 `~5 = -6`。\n' +
        '2. `x << 2` 将 `5` 左移 2 位，即 `5 * 4 = 20`。\n' +
        '3. 相加：`(-6) + 20 = 14`。',
      pitfall: '不要把 `~5` 误算成 `-5`！按位取反是 `-(x + 1)`，即 `-6`。'
    },
    {
      id: 'ch3-q6',
      paperId: 'paper-ch3',
      sectionKey: 'single',
      number: 6,
      type: 'single',
      score: 2,
      difficulty: '中等',
      topic: '第3章 运算符与表达式',
      tags: ['运算符优先级', '移位', '按位与'],
      prompt: '设有 `int x = 4;`，则表达式 `1 << x - 1` 与 `x & 1 == 0` 的计算结果分别是：',
      options: [
        { key: 'A', text: '15 和 1', isCode: true },
        { key: 'B', text: '8 和 1', isCode: true },
        { key: 'C', text: '8 和 0', isCode: true },
        { key: 'D', text: '15 和 0', isCode: true }
      ],
      answer: 'C',
      explanation:
        '本题专门考查两个最反直觉的 C++ 优先级规则：\n' +
        '1. 减法 `-` 优先级**高于**移位 `<<`，故 `1 << x - 1` 等价于 `1 << (4 - 1) = 1 << 3 = 8`；\n' +
        '2. 相等 `==` 优先级**高于**按位与 `&`，故 `x & 1 == 0` 等价于 `4 & (1 == 0) = 4 & 0 = 0`（若想判断偶数必须加括号写作 `(x & 1) == 0`）。\n' +
        '因此结果为 `8` 和 `0`，选 C。',
      pitfall: '两大必背优先级陷阱：`+ -` 高于 `<< >>`；`== !=` 高于 `& ^ |`！'
    },
    {
      id: 'ch3-q7',
      paperId: 'paper-ch3',
      sectionKey: 'single',
      number: 7,
      type: 'single',
      score: 2,
      difficulty: '中等',
      topic: '第3章 运算符与表达式',
      tags: ['隐式类型转换', 'unsigned'],
      prompt: '设有 `int a = -1; unsigned int b = 1;`，则关系表达式 `a > b` 的结果是：',
      options: [
        { key: 'A', text: 'true（即 1）', isCode: false },
        { key: 'B', text: 'false（即 0）', isCode: false },
        { key: 'C', text: '编译错误，不能比较有符号与无符号整数', isCode: false },
        { key: 'D', text: '运行时溢出崩溃', isCode: false }
      ],
      answer: 'A',
      explanation:
        '根据 C++ 寻常算术转换规则，同字长的 `int` 与 `unsigned int` 参与比较时，有符号 `int` 会隐式转换为 `unsigned int`。\n' +
        '`a = -1` 转为 32 位 `unsigned int` 后变成全 1（即 `4294967295u`），显然 `4294967295u > 1u` 为 `true`（`1`）。',
      pitfall: '切忌直接将可能为负的 `int` 与无符号整型（如 `sizeof` 返回的 `size_t`）混用比较！'
    },
    {
      id: 'ch3-q8',
      paperId: 'paper-ch3',
      sectionKey: 'single',
      number: 8,
      type: 'single',
      score: 2,
      difficulty: '中等',
      topic: '第3章 运算符与表达式',
      tags: ['sizeof', '逗号运算符', '副作用'],
      prompt: '执行以下代码段后，`a` 和 `b` 的值分别是：',
      code: `int a = 3, b = 0;
int sz = sizeof(a++);
b = (a += 2, a * 3);`,
      options: [
        { key: 'A', text: 'a=5, b=15', isCode: true },
        { key: 'B', text: 'a=6, b=18', isCode: true },
        { key: 'C', text: 'a=5, b=5', isCode: true },
        { key: 'D', text: 'a=6, b=6', isCode: true }
      ],
      answer: 'A',
      explanation:
        '1. `sizeof(a++)` 在编译期仅根据 `a++` 的类型推导字节数，**不执行 `a++` 的运行时副作用**，因此 `a` 仍为 `3`；\n' +
        '2. 逗号表达式 `(a += 2, a * 3)` 从左到右依次求值：先执行 `a += 2` 使 `a = 5`，再计算 `a * 3 = 15` 作为整体结果赋给 `b`。\n' +
        '故最终 `a = 5, b = 15`。',
      pitfall: '记住 `sizeof(...)` 括号内部的自增/赋值永远不会真正执行！'
    },
    {
      id: 'ch3-q15',
      paperId: 'paper-ch3',
      sectionKey: 'single',
      number: 9,
      type: 'single',
      score: 2,
      difficulty: '中等',
      topic: '第3章 运算符与表达式',
      tags: ['四舍五入', '负数截断', '条件运算符'],
      prompt: '设有任意浮点变量 `double x;`（可能为正数也可能为负数），不使用 `<cmath>` 库函数，能将 `x` 正确**四舍五入**为最接近整数（如 `3.6 -> 4`，`-3.6 -> -4`）的表达式是：',
      options: [
        { key: 'A', text: 'static_cast<int>(x + 0.5)', isCode: true },
        { key: 'B', text: 'static_cast<int>(x)', isCode: true },
        { key: 'C', text: 'x >= 0 ? static_cast<int>(x + 0.5) : static_cast<int>(x - 0.5)', isCode: true },
        { key: 'D', text: 'static_cast<int>(x - 0.5) + 1', isCode: true }
      ],
      answer: 'C',
      explanation:
        'C++ 浮点数强转 `int` 采用**向零截断**：\n' +
        '• A 对 `-3.6` 得 `static_cast<int>(-3.1) = -3`（错，应为 `-4`）；\n' +
        '• B 直接丢弃小数部分，对 `3.6` 得 `3`；\n' +
        '• C 非负时加 `0.5` 再截断，负数时减 `0.5` 再截断（`-3.6 - 0.5 = -4.1 -> -4`），正负数全部准确；\n' +
        '• D 对 `-3.6` 得 `-4 + 1 = -3`（错）。',
      pitfall: '南理工 2026 作业高频坑：题目输入包含负数求平均值四舍五入时，切忌无脑套用 `int(x + 0.5)`！'
    },
    {
      id: 'ch3-q9',
      paperId: 'paper-ch3',
      sectionKey: 'fill',
      number: 1,
      type: 'fill',
      score: 3,
      difficulty: '基础',
      topic: '第3章 运算符与表达式',
      tags: ['整除', '显式转换', '关系连写'],
      prompt: '设有 `int a = 7, b = 2; double d = 3.6;`：\n(1) `a / b + (int)d` 的值为 {{BLANK_1}}；\n(2) `static_cast<double>(a) / b` 的值为 {{BLANK_2}}；\n(3) `5 > 3 > 1` 的值为 {{BLANK_3}}。',
      blanks: [
        { label: '填空 1（a / b + (int)d）', accepted: ['6'], mode: 'number' },
        { label: '填空 2（static_cast<double>(a) / b）', accepted: ['3.5'], mode: 'number' },
        { label: '填空 3（5 > 3 > 1）', accepted: ['0'], mode: 'number' }
      ],
      explanation:
        '• (1) `7 / 2 = 3`，`(int)3.6 = 3`（截断小数而非四舍五入），故 `3 + 3 = 6`；\n' +
        '• (2) `static_cast<double>(7) / 2 = 7.0 / 2 = 3.5`；\n' +
        '• (3) 关系运算符左结合：`5 > 3 > 1` 即 `(5 > 3) > 1` = `1 > 1` = `0`（`false`）。'
    },
    {
      id: 'ch3-q10',
      paperId: 'paper-ch3',
      sectionKey: 'fill',
      number: 2,
      type: 'fill',
      score: 3,
      difficulty: '中等',
      topic: '第3章 运算符与表达式',
      tags: ['短路求值', '前置自增', '前置自减'],
      prompt: '设有 `int x = 0, y = 4, z = 6;`，执行 `bool r = (++x || ++y) && (--z < 5);` 后，`x` 的值为 {{BLANK_1}}，`y` 的值为 {{BLANK_2}}，`z` 的值为 {{BLANK_3}}。',
      blanks: [
        { label: '填空 1（x 的值）', accepted: ['1'], mode: 'number' },
        { label: '填空 2（y 的值）', accepted: ['4'], mode: 'number' },
        { label: '填空 3（z 的值）', accepted: ['5'], mode: 'number' }
      ],
      explanation:
        '1. 先算 `(++x || ++y)`：`++x` 使 `x` 变为 `1`（真），触发 `||` 短路，右侧 `++y` **跳过不执行**，故 `y` 仍为 `4`，括号结果为 `true`。\n' +
        '2. `&&` 左侧已为 `true`，不能短路，必须继续计算右侧 `--z < 5`：`--z` 使 `z` 变为 `5`，`5 < 5` 为 `false`（`r = false`）。\n' +
        '最终 `x = 1, y = 4, z = 5`。'
    },
    {
      id: 'ch3-q11',
      paperId: 'paper-ch3',
      sectionKey: 'fill',
      number: 3,
      type: 'fill',
      score: 3,
      difficulty: '中等',
      topic: '第3章 运算符与表达式',
      tags: ['条件运算符', '逗号优先级', '位掩码'],
      prompt: '(1) 设有 `int a = 3, b = 5, c = 2;`，表达式 `a > b ? a : b > c ? b : c` 的值为 {{BLANK_1}}；\n(2) 设有 `int k;`，执行语句 `k = 10, 20, 30;` 后，`k` 的值为 {{BLANK_2}}；\n(3) 设有 `int m = 12;`（二进制 `1100`），表达式 `m & (~(1 << 2))` 的值为 {{BLANK_3}}。',
      blanks: [
        { label: '填空 1（三目表达式结果）', accepted: ['5'], mode: 'number' },
        { label: '填空 2（k 的值）', accepted: ['10'], mode: 'number' },
        { label: '填空 3（位清零结果）', accepted: ['8'], mode: 'number' }
      ],
      explanation:
        '• (1) 三目运算符右结合：`a > b ? a : (b > c ? b : c)`，`3 > 5` 为假，进入右侧 `5 > 2 ? 5 : 2`，结果为 `5`；\n' +
        '• (2) 赋值 `=` 优先级高于逗号 `,`，因此等价于 `(k = 10), 20, 30;`，`k = 10`；\n' +
        '• (3) `1 << 2 = 4`（`0100`），`m & (~4)` 将 `12`（`1100`）的第 2 位清零，得到 `1000` 即 `8`。'
    },
    {
      id: 'ch3-q16',
      paperId: 'paper-ch3',
      sectionKey: 'fill',
      number: 4,
      type: 'fill',
      score: 3,
      difficulty: '中等',
      topic: '第3章 运算符与表达式',
      tags: ['位掩码', '高位清零', '正负四舍五入'],
      prompt: '(1) 设 `short x` 为 16 位整数，要将其**高 6 位全部清 0、低 10 位保持不变**，可写为 `x & {{BLANK_1}}`（填写十六进制常量，如 `0x03FF`）；\n(2) 若 `short x = -1;`（16 位补码全 1），执行 `x = x & 0x03FF;` 后，`x` 的十进制值为 {{BLANK_2}}；\n(3) 设有 `double a = 4.6, b = -2.6;`，表达式 `static_cast<int>(a + 0.5) + static_cast<int>(b - 0.5)` 的值为 {{BLANK_3}}。',
      blanks: [
        {
          label: '填空 1（保留低 10 位的十六进制掩码）',
          accepted: ['0x03FF', '0x3FF', '0x03ff', '0x3ff', '0X03FF', '0X3FF', '0b0000001111111111', '0b1111111111', '1023'],
          mode: 'cpp_expr'
        },
        { label: '填空 2（x 的十进制值）', accepted: ['1023'], mode: 'number' },
        { label: '填空 3（四舍五入表达式结果）', accepted: ['2'], mode: 'number' }
      ],
      explanation:
        '• (1) 16 位中高 6 位为 `0`、低 10 位为 `1` 的二进制是 `0000 0011 1111 1111`，每 4 位转十六进制即 `0x03FF`（等价十进制 `1023`）；\n' +
        '• (2) `short x = -1` 补码为 `0xFFFF`，与 `0x03FF` 按位与后得 `0x03FF = 2^10 - 1 = 1023`；\n' +
        '• (3) `static_cast<int>(4.6 + 0.5) = 5`，`static_cast<int>(-2.6 - 0.5) = -3`，相加得 `5 + (-3) = 2`。',
      pitfall: '将 `short` 高位清 0 切忌用右移再左移（有符号负数右移会补符号位 1！），应直接使用按位与掩码 `x & 0x03FF`。'
    },
    {
      id: 'ch3-q12',
      paperId: 'paper-ch3',
      sectionKey: 'reading',
      number: 1,
      type: 'reading',
      score: 5,
      difficulty: '中等',
      topic: '第3章 运算符与表达式',
      tags: ['短路求值', '自增自减', '按位或'],
      prompt: '阅读下列程序，运行后输出的第 1 行为 {{BLANK_1}}，第 2 行为 {{BLANK_2}}。（空格为单个英文半角空格）',
      code: `#include <iostream>
using namespace std;

int main() {
    int a = 6, b = 3, c = 1;
    bool p = (a-- > 6) && (++b > 3);
    bool q = (a == 5) || (c++ > 0);
    cout << a << " " << b << " " << c << endl;
    cout << p << " " << q << " " << (a | b) << endl;
    return 0;
}`,
      blanks: [
        { label: '第 1 行输出', accepted: ['5 3 1'], mode: 'exact_trim' },
        { label: '第 2 行输出', accepted: ['0 1 7'], mode: 'exact_trim' }
      ],
      explanation:
        '1. `p = (a-- > 6) && (++b > 3)`：先算 `a-- > 6`，用旧值 `6 > 6` 为 `false`，同时 `a` 自减为 `5`；因为 `&&` 左侧为假，短路跳过 `++b`，故 `b` 仍为 `3`，`p = 0`。\n' +
        '2. `q = (a == 5) || (c++ > 0)`：此时 `a == 5` 为 `true`，`||` 触发短路跳过 `c++`，故 `c` 仍为 `1`，`q = 1`。\n' +
        '3. 第 1 行输出 `a b c`：`5 3 1`。\n' +
        '4. `a | b = 5 | 3`：二进制 `0101 | 0011 = 0111 = 7`，第 2 行输出 `0 1 7`。',
      pitfall: '第一步中 `a-- > 6` 虽然为假触发了短路，但 `a` 自己依然完成了减 1 变成 `5`，从而让下一步 `a == 5` 成立并再次触发 `||` 短路！'
    },
    {
      id: 'ch3-q13',
      paperId: 'paper-ch3',
      sectionKey: 'reading',
      number: 2,
      type: 'reading',
      score: 5,
      difficulty: '拔高',
      topic: '第3章 运算符与表达式',
      tags: ['异或交换', '按位取反', '右移'],
      prompt: '阅读下列程序，运行后输出的第 1 行为 {{BLANK_1}}，第 2 行为 {{BLANK_2}}。（空格为单个英文半角空格）',
      code: `#include <iostream>
using namespace std;

int main() {
    int x = 9, y = 5;
    x = x ^ y;
    y = x ^ y;
    x = x ^ y;
    cout << x << " " << y << endl;
    int z = (~y) + (x >> 1);
    cout << z << endl;
    return 0;
}`,
      blanks: [
        { label: '第 1 行输出', accepted: ['5 9'], mode: 'exact_trim' },
        { label: '第 2 行输出', accepted: ['-8'], mode: 'exact_trim' }
      ],
      explanation:
        '1. 连续三次异或构成经典的无临时变量交换：\n' +
        '   - `x = 9 ^ 5 = 12`\n' +
        '   - `y = 12 ^ 5 = 9`\n' +
        '   - `x = 12 ^ 9 = 5`\n' +
        '   因此第 1 行输出 `5 9`（此时 `x = 5, y = 9`）。\n' +
        '2. `~y = ~9 = -(9 + 1) = -10`；`x >> 1 = 5 >> 1 = 2`（`0101` 右移 1 位得 `0010`）。\n' +
        '3. `z = -10 + 2 = -8`，第 2 行输出 `-8`。'
    },
    {
      id: 'ch3-q14',
      paperId: 'paper-ch3',
      sectionKey: 'reading',
      number: 3,
      type: 'reading',
      score: 5,
      difficulty: '中等',
      topic: '第3章 运算符与表达式',
      tags: ['类型转换', '逗号表达式', '条件运算符'],
      prompt: '阅读下列程序，运行后输出的第 1 行为 {{BLANK_1}}，第 2 行为 {{BLANK_2}}。（空格为单个英文半角空格）',
      code: `#include <iostream>
using namespace std;

int main() {
    int a = 5, b = 2;
    double r1 = a / b;
    double r2 = static_cast<double>(a) / b;
    int m = (a += 3, b *= 5, a > b ? a - b : b - a);
    cout << r1 << " " << r2 << endl;
    cout << a << " " << b << " " << m << endl;
    return 0;
}`,
      blanks: [
        { label: '第 1 行输出', accepted: ['2 2.5'], mode: 'exact_trim' },
        { label: '第 2 行输出', accepted: ['8 10 2'], mode: 'exact_trim' }
      ],
      explanation:
        '1. `r1 = a / b`：先做整除 `5 / 2 = 2`，再存入 `double`，`cout` 默认输出 `2`（不带 `.0`）；`r2 = 5.0 / 2 = 2.5`，故第 1 行输出 `2 2.5`。\n' +
        '2. 逗号表达式从左到右执行：`a += 3` 使 `a = 8`；`b *= 5` 使 `b = 10`；`8 > 10` 为假，取 `b - a = 10 - 8 = 2` 赋给 `m`。\n' +
        '3. 第 2 行输出 `8 10 2`。',
      pitfall: '不要把 `cout << r1` 误写成 `2.0`：在未设置 `fixed` 与 `showpoint` 时，C++ 默认省略整数值浮点数的 `.0`。'
    }
  ];

  // ============================================================================
  // 第 4 章 基本语句 · 教材精讲
  // ============================================================================
  var ch4 = {
    id: 'ch4',
    number: 4,
    title: '第4章 基本语句',
    subtitle: 'if-else 悬挂匹配、switch 贯穿、三大循环与范围 for、跳转与经典循环算法',
    topic: '第4章 基本语句',
    paperId: 'paper-ch4',
    examWeight: '约 16~22 分（读程、填程与编程核心底座）',
    estimatedMinutes: 55,
    summary:
      '本章系统构建结构化程序设计的流程控制体系，涵盖语句分类与块作用域遮蔽、`if-else` 悬挂匹配、`switch-case` 贯穿规律、`while`/`do-while`/`for` 及 C++11 范围 `for` 循环的边界追踪、`break`/`continue` 在嵌套循环中的精确作用，以及素数判定、辗转相除、数位拆解与数列递推等经典编程模板。',
    objectives: [
      '准确识别悬挂 `else` 匹配关系、空语句 `;` 陷阱与块作用域局部遮蔽行为',
      '精通 `switch` 合法类型限制与无 `break` 导致的 `case` 贯穿追踪',
      '能够零失误逐轮追踪 `while`、`do-while`、`for`、范围 `for` 及 `break`/`continue` 混合读程题',
      '熟练默写素数试除法、辗转相除法（GCD/LCM）、数位拆解与斐波那契数列累加四大经典循环模板'
    ],
    sections: [
      {
        id: 'ch4-s1',
        sectionNo: '4.1',
        title: '语句分类、块作用域与 `if-else` 悬挂匹配',
        importance: '必考',
        summary:
          'C++ 语句分为表达式语句、空语句（`;`）、复合语句（语句块 `{...}`）、选择语句、循环语句和跳转语句。其中**悬挂 `else` 就近匹配**、**`if` 后误加分号**与**块内同名变量遮蔽**是南理工期末必设陷阱。',
        keyPoints: [
          '**悬挂 `else`（Dangling else）规则**：C++ 编译器**无视代码缩进**，每个 `else` 永远与**上方最近的、尚未配对的 `if`** 结合！需要改变配对时必须用大括号 `{}` 显式括起内层 `if`。',
          '**空语句 `;` 陷阱**：`if (x > 0); cout << "ok";` 中 `if` 后的分号构成一条空语句，导致 `cout << "ok";` 无论条件真假都会执行！',
          '**块作用域与变量遮蔽**：在 `{ ... }` 内部定义的局部变量仅在该块内有效；若与外层变量同名，块内访问的是内层新变量（遮蔽外层），离开块后内层销毁、外层原值不变。',
          '**多分支 `else if`**：从上到下依次判断，**只执行第一个条件为真的分支**，其余分支全部跳过。'
        ],
        code: `#include <iostream>
using namespace std;

int main() {
    int a = 0, b = 2;
    if (a == 1)
        if (b == 2) cout << "A";
    else                 // 警告：尽管缩进和外层对齐，它仍与内层 if(b == 2) 配对！
        cout << "B";
    cout << "C" << endl; // 仅输出 C
    return 0;
}`,
        codeCaption: '经典悬挂 else 陷阱：编译器看语法不看缩进',
        table: {
          headers: ['陷阱类型', '错误/迷惑写法', '真实执行效果', '规范防御写法'],
          rows: [
            ['悬挂 `else`', '`if (a) if (b) s1; else s2;`', '`else` 绑定 `if (b)`', '用 `{}` 显式界定分支归属'],
            ['多余空语句', '`if (x > 0); x = 1;`', '`x = 1;` 无条件执行', '禁止在 `if(...)` 括号后加 `;`'],
            ['缺大括号', '`if (x > 0) a++; b++;`', '`b++` 在 `if` 之外，总执行', '多条语句必须用 `{ ... }` 括起'],
            ['块内遮蔽', '`int j=8; if(1){ int j=7; }`', '离开 `if` 块后外层 `j` 仍为 `8`', '避免内层重名，读程时标注内外层']
          ]
        },
        traps: [
          '读程题遇到没有大括号的嵌套 `if-else` 时，先在草稿纸上从内往外给每一对 `if-else` 画括号，千万别被出题人的故意缩进骗了！',
          '判断 `if (x = 5)` 会把 `5` 赋给 `x` 且条件恒为真；写常量判等时仔细检查是否是双等号 `==`。'
        ],
        quickCheck: {
          prompt: '执行以下代码段的输出结果是：',
          code: `int x = 1, y = 0;
if (x > 2)
    if (y == 0) cout << "1";
else
    cout << "2";
cout << "3";`,
          options: [
            { key: 'A', text: '23', isCode: true },
            { key: 'B', text: '13', isCode: true },
            { key: 'C', text: '3', isCode: true },
            { key: 'D', text: '2', isCode: true }
          ],
          answer: 'C',
          explanation:
            '`else` 与内层 `if (y == 0)` 配对；外层 `if (x > 2)` 为假，整个内层 `if-else` 被跳过，只执行最后的 `cout << "3";`，输出 `3`。'
        }
      },
      {
        id: 'ch4-s2',
        sectionNo: '4.2',
        title: '`switch` 多路分支、`case` 贯穿与 C++17 带初始化的选择语句',
        importance: '必考',
        summary:
          '`switch` 语句根据离散整型表达式的值跳转到对应 `case` 标签处执行，缺少 `break` 会引起**贯穿（Fall-through）**。此外，C++17 为选择语句引入了**带初始化语句的 `if (init; cond)` 与 `switch (init; expr)`**，可把临时判断变量精准限定在分支作用域内。',
        keyPoints: [
          '**表达式类型限制**：`switch (expr)` 中的 `expr` 必须是**整型、字符型、布尔型或枚举型**，**绝不能是 `float`/`double` 或字符串**！',
          '**`case` 标签要求**：`case` 后面必须是**编译期常量表达式**（如 `1`、`\'A\'`、`2 + 3`），不能是变量，且同一个 `switch` 内各 `case` 值**互不相同**。',
          '**`case` 贯穿（Fall-through）**：命中某个 `case` 后，会一路向下顺序执行后续所有 `case` 和 `default` 中的语句，直到遇到 **`break;`** 或 `switch` 右花括号 `}` 才停止！',
          '**`default` 位置灵活**：`default` 可省略，也可放在任意位置（不一定在最后）；若 `default` 命中且下方还有 `case` 且无 `break`，同样会继续向下贯穿！',
          '**C++17 带初始化语句的 `if (init; cond)` 与 `switch (init; expr)`**：允许在条件前用分号 `;` 声明局部初始化变量（如 `if (int d = a - b; d > 0) { ... } else { ... }`）。关键作用域规则：**`d` 在整个 `if` 分支和 `else` 分支中都可见**（遮蔽同名外层变量），但**离开 `if-else` 后立即销毁**，不会污染外层作用域！'
        ],
        code: `#include <iostream>
using namespace std;

int main() {
    // 1. switch 贯穿示例
    int k = 1, s = 0;
    switch (k) {
        case 1: s += 10;          // 无 break，继续贯穿到 case 2！
        case 2: s += 20; break;   // 遇到 break 退出 switch
        default: s += 100;
    }
    cout << s << endl;            // 输出 30

    // 2. C++17 带初始化语句的 if (init; cond)
    int d = 99;
    if (int d = 4 - 9; d > 0) {
        cout << d << " ";
    } else {
        cout << -d << " ";        // else 中仍可访问初始化语句定义的 d (-5)，输出 5
    }
    cout << d << endl;            // 离开 if-else 后恢复外层 d，输出 99
    return 0;
}`,
        codeCaption: 'switch 缺少 break 贯穿轨迹与 C++17 if (init; cond) 作用域演示',
        table: {
          headers: ['对比维度', '`switch` 语句', '`if - else if`（含 C++17 `if (init; cond)`）'],
          rows: [
            ['支持条件类型', '仅限离散整型 / `char` / `bool` / 枚举', '任意布尔/浮点/范围区间条件'],
            ['分支隔离方式', '需显式写 `break;` 防止向下贯穿', '天然互斥，不会贯穿'],
            ['多值共用分支', '可刻意省略 `break` 合并多个 `case`', '使用逻辑或 `||` 连接'],
            ['C++17 初始化语句', '`switch (int r = n % 3; r)`，作用域限 `switch` 块', '`if (int d = ...; d > 0)`，**`if` 与 `else` 均可见**，块外销毁']
          ]
        },
        traps: [
          '当 `switch` 嵌套在循环内部时，**`switch` 里的 `break` 只跳出 `switch`，不会跳出外层循环**；而 `switch` 里的 `continue` 会直接作用于外层循环（进入下一轮循环）！',
          '在某个 `case` 分支中若需要定义并初始化局部新变量，必须用 `{ ... }` 将该分支包成语句块，否则会因跳转越过初始化而编译报错。',
          'C++17 `if (int d = ...; d > 0)` 中，`d` 的作用域覆盖**整个 `if-else` 链**（`else` 分支里访问到的仍是新定义的 `d`，不是外层同名变量！），只有在整个 `if-else` 结束后才会销毁。'
        ],
        quickCheck: {
          prompt: '执行以下代码段后，`ans` 的值是：',
          code: `int n = 4, ans = 0;
switch (n) {
    default: ans += 5;
    case 1: ans += 1;
    case 2: ans += 2; break;
    case 3: ans += 3;
}`,
          options: [
            { key: 'A', text: '5', isCode: true },
            { key: 'B', text: '6', isCode: true },
            { key: 'C', text: '8', isCode: true },
            { key: 'D', text: '11', isCode: true }
          ],
          answer: 'C',
          explanation:
            '`n = 4` 不匹配任何 `case`，跳转到 `default` 执行 `ans += 5`（得 5）；由于 `default` 后无 `break`，继续向下贯穿执行 `case 1`（`+1` 得 6）和 `case 2`（`+2` 得 8）后遇 `break` 退出！最终 `ans = 8`。'
        }
      },
      {
        id: 'ch4-s3',
        sectionNo: '4.3',
        title: '`while` 与 `do-while` 循环及边界追踪',
        importance: '必考',
        summary:
          '`while` 是**当型循环**（先判后做，循环体可能 0 次执行），`do-while` 是**直到型循环**（先做后判，循环体**至少执行 1 次**）。读程题最常在循环条件中嵌入 `++`/`--` 或复合赋值来考查退出瞬间的边界值。',
        keyPoints: [
          '**`while (cond) stmt;`**：先计算 `cond`，为真则执行 `stmt` 后再回到 `cond`；若初次 `cond` 即为假，循环体一次也不执行。',
          '**`do { ... } while (cond);`**：先无条件执行一次循环体，再判断 `cond`；特别注意 **`while (cond)` 末尾必须有英文分号 `;`**！',
          '**条件副作用追踪法**：做读程题务必画表格记录每一轮「进入条件前 → 条件判断及副作用后 → 循环体执行后」的精确变量值，绝不跳步心算！',
          '**哨兵循环 / 多组输入**：常用 `while (cin >> x)` 读取直到输入结束（EOF），或 `while (x != 0)` 以特殊哨兵值终止。'
        ],
        code: `#include <iostream>
using namespace std;

int main() {
    int b = 4;
    while (b++ < 10)   // 轮1: 4<10(真,b->5) body->8; 轮2: 8<10(真,b->9) body->12;
        b += 3;        // 轮3: 12<10(假,但b仍自增为13!) 退出
    cout << b << endl; // 输出 13
    return 0;
}`,
        codeCaption: 'while 条件含后置自增时，退出瞬间的边界值追踪',
        table: {
          headers: ['对比项', '`while` 循环', '`do-while` 循环'],
          rows: [
            ['判断时机', '先判断条件，后执行循环体', '先执行循环体，后判断条件'],
            ['最少执行次数', '`0` 次', '`1` 次'],
            ['末尾分号', '循环体 `{}` 后不加分号（加 `;` 会变空循环体！）', '**`while (cond);` 末尾必须加分号**'],
            ['典型适用场景', '未知循环次数且可能无需执行（如数位拆解）', '至少执行一次的菜单交互、输入合法性校验']
          ]
        },
        traps: [
          '`while (cond); { ... }` 在条件括号后误加分号会导致死循环或后面花括号只执行一次！',
          '再次强调：`while (x++ < 10)` 条件为假退出时，`x++` 仍然执行了，所以 `x` 比判断时的值大 1。'
        ],
        quickCheck: {
          prompt: '执行以下代码段的输出结果是：',
          code: `int x = 3;
do {
    cout << (x -= 2) << " ";
} while (!(--x));`,
          options: [
            { key: 'A', text: '1 ', isCode: true },
            { key: 'B', text: '1 -2 ', isCode: true },
            { key: 'C', text: '3 0 ', isCode: true },
            { key: 'D', text: '死循环', isCode: false }
          ],
          answer: 'B',
          explanation:
            '第 1 轮：`x -= 2` 得 `1` 并输出 `1 `；条件 `--x` 使 `x = 0`，`!0` 为真继续循环。\n' +
            '第 2 轮：`x -= 2` 得 `-2` 并输出 `-2 `；条件 `--x` 使 `x = -3`，`!(-3)` 为假退出。输出 `1 -2 `。'
        }
      },
      {
        id: 'ch4-s4',
        sectionNo: '4.4',
        title: '`for` 循环、嵌套循环与 C++11 范围 `for`',
        importance: '必考',
        summary:
          '`for` 循环将初始化、循环条件和步进更新集中在一行，结构最清晰，最适合计数循环与二维嵌套遍历；C++11 新增的**范围 `for`（Range-based for）**让遍历序列元素更加简洁安全。',
        keyPoints: [
          '**`for (init; cond; step) body` 执行时序**：① 执行 `init`（仅 1 次）→ ② 判断 `cond`（若假退出）→ ③ 执行 `body` → ④ 执行 `step` → 回到 ②。',
          '**三个表达式均可省略（但两个分号 `; ;` 绝对不能省）**：省略 `cond` 视为恒为 `true`（如 `for (;;)` 构成无限循环，需配合 `break` 退出）；`init` 和 `step` 可用逗号运算符管理多个变量（如 `for (int i = 0, j = 10; i < j; i++, j--)`）。',
          '**循环变量作用域**：在 `for (int i = 0; ...)` 中定义的 `i` 仅在循环内部有效，循环结束后不可再访问；若循环外需使用 `i`，须在 `for` 之前声明。',
          '**C++11 范围 `for`**：语法为 `for (元素类型 变量名 : 序列)`，自动依次取出序列中的每个元素（值拷贝形式 `for (int x : arr)` 不会修改原序列元素；需原地修改时后续第 8 章可结合引用 `auto&`）。'
        ],
        code: `#include <iostream>
using namespace std;

int main() {
    // 1. 双变量 for 循环
    int sum = 0;
    for (int i = 1, j = 5; i < j; i++, j--) {
        sum += i * j;          // 1*5 + 2*4 = 13
    }
    // 2. C++11 范围 for 遍历序列
    int nums[] = {2, 4, 6, 8};
    int total = 0;
    for (int v : nums) {
        total += v;            // 20
    }
    cout << sum << " " << total << endl; // 13 20
    return 0;
}`,
        codeCaption: '双变量控制 for 循环与 C++11 范围 for 演示',
        table: {
          headers: ['写法形式', '语义特点', '注意事项'],
          rows: [
            ['`for (int i = 0; i < n; ++i)`', '标准左闭右开 `[0, n)`，共执行 `n` 次', '循环外无法访问 `i`'],
            ['`for (;;)`', '条件省略默认为真，无限循环', '两个分号不可省，内部需有 `break`/`return`'],
            ['`for (int x : seq)`', '按值依次遍历 `seq` 每个元素', '修改 `x` 不会影响原序列中的值'],
            ['嵌套 `for`（外 `m` 内 `n`）', '内层完整跑一轮，外层才步进一次', '总执行次数最多 `m × n` 次']
          ]
        },
        traps: [
          '范围 `for (int x : a)` 中 `x` 只是每个元素的**副本**，在循环体内写 `x *= 2;` 不会改变数组 `a` 中的原始数据！',
          '在 `for` 的 `cond` 中用逗号 `for (i = 0, j = 0; i < 3, j < 5; i++, j++)` 时，逗号表达式只看**最右侧 `j < 5`** 的真假，左边的 `i < 3` 根本不起终止作用！'
        ],
        quickCheck: {
          prompt: '以下 `for` 循环中，循环体 `sum += i;` 实际执行的次数是：',
          code: `int sum = 0;
for (int i = 0, j = 0; i < 2, j < 4; i++, j++) {
    sum += i;
}`,
          options: [
            { key: 'A', text: '2 次', isCode: false },
            { key: 'B', text: '3 次', isCode: false },
            { key: 'C', text: '4 次', isCode: false },
            { key: 'D', text: '编译错误', isCode: false }
          ],
          answer: 'C',
          explanation:
            '条件 `i < 2, j < 4` 是逗号表达式，整体真假仅由最右侧 `j < 4` 决定！`j` 依次取 `0, 1, 2, 3`，共执行 `4` 次。'
        }
      },
      {
        id: 'ch4-s5',
        sectionNo: '4.5',
        title: '跳转语句 `break`、`continue` 与 `goto`',
        importance: '必考',
        summary:
          '`break` 用于**提前终止**所在的最内层循环或 `switch`；`continue` 用于**跳过本轮剩余循环体**直接进入下一轮测试。二者在 `for` 和 `while` 中的微小差异是读程题核心考点。',
        keyPoints: [
          '**`break` 精确作用域**：只能跳出**包含它的最内一层**循环或 `switch`；在嵌套循环中想跳出外层循环，需借助布尔标志变量（或函数 `return`）。',
          '**`continue` 在 `for` 中**：跳过循环体剩余语句后，**仍会执行 `for` 的步进表达式 `step`**，然后再判断条件 `cond`！',
          '**`continue` 在 `while` / `do-while` 中**：直接跳回条件判断 `cond`——**如果循环变量更新语句写在 `continue` 之后，就会被跳过导致死循环！**',
          '**`goto` 语句**：可跳转到同一函数内的标签，但会破坏结构化单入口/单出口原则，且不能跳过带初始化的变量定义，除极少数跳出深层嵌套外应避免使用。'
        ],
        code: `#include <iostream>
using namespace std;

int main() {
    int i, sum = 0;
    for (i = 1; i <= 6; i++) {
        if (i % 2 == 0) continue; // 跳过偶数，但依然会执行 i++！
        if (i == 5) break;        // 遇到 5 立即跳出，不再执行 i++！
        sum += i;                 // 仅累加 1 和 3 -> sum = 4
    }
    cout << i << " " << sum << endl; // 输出 5 4
    return 0;
}`,
        codeCaption: 'for 循环中 continue 执行步进、break 跳过步进的关键区别',
        table: {
          headers: ['语句', '在 `for` 循环中', '在 `while` / `do-while` 中', '在 `switch` 中'],
          rows: [
            ['`break;`', '立即终止最内层 `for`（**不执行 `step`**）', '立即终止最内层循环', '跳出 `switch`（不跳出外层循环）'],
            ['`continue;`', '跳过本轮余下语句，**执行 `step` 后**再判 `cond`', '跳过本轮余下语句，直接判 `cond`（小心死循环）', '不作用于 `switch`，直接作用于外层循环']
          ]
        },
        traps: [
          '读程题里看到 `break;` 跳出 `for` 循环后输出循环变量 `i`，切记 **`break` 不会执行 `for` 的 `i++`**，所以 `i` 就停留在触发 `break` 的那个值！',
          '在 `while` 中写 `if (i == 3) continue; i++;` 会永远卡在 `i == 3` 变成死循环。'
        ]
      },
      {
        id: 'ch4-s6',
        sectionNo: '4.6',
        title: '第 4 章必背经典循环算法模板',
        importance: '必考',
        summary:
          '南理工期中、期末编程题与完善程序题反复以第 4 章四大基础算法为母题：**(1) 素数试除法**、**(2) 辗转相除法求 GCD/LCM**、**(3) 整数数位拆解与逆序**、**(4) 递推数列与交错级数求和**。',
        keyPoints: [
          '**素数试除法（时间复杂度 O(sqrt(n))）**：特判 `n < 2` 非素数；循环只需试除 `for (int i = 2; i * i <= n; ++i)`（用 `i * i <= n` 替代 `i <= sqrt(n)`，避免浮点精度误差与重复开方开销）。',
          '**辗转相除法（欧几里得算法）**：`while (n != 0) { int r = m % n; m = n; n = r; }`，循环结束时 `m` 即最大公约数 `gcd`；最小公倍数防溢出写法为 **`1LL * a / m * b`**（先除后乘！）。',
          '**数位拆解模板**：`while (n > 0) { int d = n % 10; ...; n /= 10; }`，可用于水仙花数、各位和、回文数判断（`rev = rev * 10 + d`）。',
          '**数列递推与交错级数**：递推更新两变量（如斐波那契）务必用**临时变量**保存旧值；交错级数用 `int sign = 1;` 每轮 `sign = -sign;` 翻转符号，浮点项用 `1.0` 保证浮点除法。'
        ],
        code: `#include <iostream>
using namespace std;

int main() {
    // 模板 1：素数判定（i * i <= n）
    int n = 29;
    bool isPrime = (n >= 2);
    for (int i = 2; i * i <= n; ++i) {
        if (n % i == 0) { isPrime = false; break; }
    }

    // 模板 2：辗转相除法求 GCD 与 LCM
    int a = 12, b = 18, m = a, k = b;
    while (k != 0) {
        int r = m % k;
        m = k;
        k = r;
    }
    long long lcm = 1LL * a / m * b;

    cout << isPrime << " " << m << " " << lcm << endl; // 1 6 36
    return 0;
}`,
        codeCaption: '素数试除法与欧几里得 GCD/LCM 考场标准写法',
        traps: [
          '素数判定千万别忘记处理 **`n = 1` 不是素数**的边界情况！',
          '求最小公倍数时，先乘后除 `a * b / gcd` 在 `a, b` 较大时可能溢出 `int`，养成**先除后乘并转 `long long`**（`1LL * a / gcd * b`）的好习惯。'
        ]
      }
    ]
  };

  // ============================================================================
  // 第 4 章 基本语句 · 分章过关练（15 题，共 62 分）
  // ============================================================================
  var ch4Paper = {
    id: 'paper-ch4',
    chapterId: 'ch4',
    title: '第4章 基本语句 · 章节过关练',
    subtitle: '悬挂 else、switch 贯穿、C++17 if 初始化语句、循环边界、范围 for 与经典算法实战',
    category: 'chapter_drill',
    year: 2026,
    durationMinutes: 55,
    totalScore: 62,
    badge: '第4章 · 15 题',
    note: '对标教材第4章《基本语句》，完整涵盖单选、读程、完善程序与 2 道标准编程题，精准锤炼流程控制细节、C++17 带初始化语句 if 与基础算法编码能力。',
    sections: [
      { key: 'single', title: '一、单项选择题', desc: '共 8 题，每题 2 分，共 16 分' },
      { key: 'reading', title: '二、阅读程序题', desc: '共 3 题，每题 4 分，共 12 分' },
      { key: 'complete', title: '三、完善程序题', desc: '共 2 题，共 10 分（4 分 + 6 分）' },
      { key: 'coding', title: '四、程序设计题', desc: '共 2 题，共 24 分（12 分 + 12 分）' }
    ]
  };

  var ch4Coding1Refs = [
    {
      title: '参考解法（试除法 i * i <= x，纯第 1~4 章语法）',
      code: `#include <iostream>
using namespace std;

int main() {
    int L, R;
    cin >> L >> R;
    int count = 0;
    long long sum = 0;
    for (int x = L; x <= R; ++x) {
        if (x < 2) continue;
        bool isPrime = true;
        for (int i = 2; i * i <= x; ++i) {
            if (x % i == 0) {
                isPrime = false;
                break;
            }
        }
        if (isPrime) {
            ++count;
            sum += x;
        }
    }
    cout << count << " " << sum << endl;
    return 0;
}`
    }
  ];

  var ch4Coding2Refs = [
    {
      title: '参考解法（双变量递推 + 浮点除法）',
      code: `#include <iostream>
#include <iomanip>
using namespace std;

int main() {
    int n;
    cin >> n;
    double p = 2.0, q = 1.0;
    double sum = 0.0;
    for (int i = 1; i <= n; ++i) {
        sum += p / q;
        double nextP = p + q;
        q = p;
        p = nextP;
    }
    cout << fixed << setprecision(4) << sum << endl;
    return 0;
}`
    },
    {
      title: '参考解法 2（long long 存分子分母 + 1.0 转浮点）',
      code: `#include <iostream>
#include <iomanip>
using namespace std;

int main() {
    int n;
    cin >> n;
    long long p = 2, q = 1;
    double sum = 0.0;
    for (int i = 1; i <= n; ++i) {
        sum += static_cast<double>(p) / q;
        long long nextP = p + q;
        q = p;
        p = nextP;
    }
    cout << fixed << setprecision(4) << sum << endl;
    return 0;
}`
    }
  ];

  var ch4Questions = [
    // -------------------- 一、单项选择题 (8题 × 2分 = 16分) --------------------
    {
      id: 'ch4-q1',
      paperId: 'paper-ch4',
      sectionKey: 'single',
      number: 1,
      type: 'single',
      score: 2,
      difficulty: '基础',
      topic: '第4章 基本语句',
      tags: ['悬挂else', 'if嵌套'],
      prompt: '执行以下代码段的输出结果是：',
      code: `int a = 0, b = 2;
if (a == 1)
    if (b == 2) cout << "A";
else
    cout << "B";
cout << "C";`,
      options: [
        { key: 'A', text: 'BC', isCode: true },
        { key: 'B', text: 'AC', isCode: true },
        { key: 'C', text: 'C', isCode: true },
        { key: 'D', text: 'B', isCode: true }
      ],
      answer: 'C',
      explanation:
        '遵循悬挂 `else` 就近匹配规则：`else` 与内层 `if (b == 2)` 配对，而不是与外层 `if (a == 1)` 配对。\n' +
        '由于 `a == 1`（`0 == 1`）为假，整个内层 `if-else` 均被跳过，仅执行最后的 `cout << "C";`，输出 `C`。',
      pitfall: '编译器完全忽略缩进格式！切勿因为 `else` 与外层 `if` 左对齐就误选 `BC`。'
    },
    {
      id: 'ch4-q2',
      paperId: 'paper-ch4',
      sectionKey: 'single',
      number: 2,
      type: 'single',
      score: 2,
      difficulty: '基础',
      topic: '第4章 基本语句',
      tags: ['switch', 'case贯穿'],
      prompt: '执行以下代码段后，`s` 的值是：',
      code: `int k = 2, s = 0;
switch (k) {
    case 1: s += 1;
    case 2: s += 2;
    case 3: s += 3; break;
    default: s += 10;
}`,
      options: [
        { key: 'A', text: '2', isCode: true },
        { key: 'B', text: '5', isCode: true },
        { key: 'C', text: '15', isCode: true },
        { key: 'D', text: '6', isCode: true }
      ],
      answer: 'B',
      explanation:
        '`k = 2` 直接跳转到 `case 2`，执行 `s += 2`（`s = 2`）；因没有 `break`，继续向下贯穿执行 `case 3` 的 `s += 3`（`s = 5`），随后遇到 `break;` 跳出 `switch`，不执行 `default`。最终 `s = 5`。'
    },
    {
      id: 'ch4-q3',
      paperId: 'paper-ch4',
      sectionKey: 'single',
      number: 3,
      type: 'single',
      score: 2,
      difficulty: '基础',
      topic: '第4章 基本语句',
      tags: ['switch', '语法规则'],
      prompt: '关于 C++ 的 `switch` 语句，下列说法中**错误**的是：',
      options: [
        { key: 'A', text: '`switch` 括号内的控制表达式可以是 `int`、`char` 或 `bool` 类型' },
        { key: 'B', text: '`case` 后的表达式必须是编译期常量，且同一个 `switch` 中各 `case` 值不能重复' },
        { key: 'C', text: '`switch` 括号内的控制表达式可以是 `double` 类型，按数值相等进行匹配' },
        { key: 'D', text: '`default` 分支可以省略，也可以放在 `switch` 语句块中的任意位置' }
      ],
      answer: 'C',
      explanation:
        'C++ 规定 `switch` 控制表达式必须为整型、字符型、布尔型或枚举型，**不允许**使用 `float`/`double` 等浮点类型，故 C 错误。'
    },
    {
      id: 'ch4-q4',
      paperId: 'paper-ch4',
      sectionKey: 'single',
      number: 4,
      type: 'single',
      score: 2,
      difficulty: '中等',
      topic: '第4章 基本语句',
      tags: ['while循环', '后置自增', '边界追踪'],
      prompt: '执行以下语句后，`x` 的值为：',
      code: `int x = 1;
while (x++ < 6)
    x += 2;`,
      options: [
        { key: 'A', text: '6', isCode: true },
        { key: 'B', text: '7', isCode: true },
        { key: 'C', text: '8', isCode: true },
        { key: 'D', text: '10', isCode: true }
      ],
      answer: 'C',
      explanation:
        '逐轮追踪 `x`：\n' +
        '• 第 1 次判断：`x++ < 6` 用 `1 < 6`（真），随后 `x` 变 `2`；循环体 `x += 2` → `x = 4`。\n' +
        '• 第 2 次判断：`x++ < 6` 用 `4 < 6`（真），随后 `x` 变 `5`；循环体 `x += 2` → `x = 7`。\n' +
        '• 第 3 次判断：`x++ < 6` 用 `7 < 6`（假），**判断为假时 `x++` 仍会执行**，`x` 变为 `8` 后退出循环。\n' +
        '最终 `x = 8`。',
      pitfall: '退出循环那一次条件判断 `7 < 6` 虽然为假，但 `x++` 依然把 `x` 从 `7` 变成了 `8`！'
    },
    {
      id: 'ch4-q5',
      paperId: 'paper-ch4',
      sectionKey: 'single',
      number: 5,
      type: 'single',
      score: 2,
      difficulty: '基础',
      topic: '第4章 基本语句',
      tags: ['do-while循环', '边界追踪'],
      prompt: '执行以下代码段的输出是：',
      code: `int n = 5, cnt = 0;
do {
    n -= 2;
    cnt++;
} while (n > 0);
cout << cnt << " " << n;`,
      options: [
        { key: 'A', text: '2 1', isCode: true },
        { key: 'B', text: '3 0', isCode: true },
        { key: 'C', text: '3 -1', isCode: true },
        { key: 'D', text: '2 -1', isCode: true }
      ],
      answer: 'C',
      explanation:
        '`do-while` 先执行循环体再判断条件：\n' +
        '• 第 1 轮：`n = 3, cnt = 1`，`3 > 0` 为真；\n' +
        '• 第 2 轮：`n = 1, cnt = 2`，`1 > 0` 为真；\n' +
        '• 第 3 轮：`n = -1, cnt = 3`，`-1 > 0` 为假，结束循环。\n' +
        '输出 `3 -1`。'
    },
    {
      id: 'ch4-q6',
      paperId: 'paper-ch4',
      sectionKey: 'single',
      number: 6,
      type: 'single',
      score: 2,
      difficulty: '基础',
      topic: '第4章 基本语句',
      tags: ['范围for', 'continue'],
      prompt: '执行以下代码段的输出是：',
      code: `int a[] = {2, 5, 8, 11};
int sum = 0;
for (int v : a) {
    if (v % 2 == 0) continue;
    sum += v;
}
cout << sum;`,
      options: [
        { key: 'A', text: '10', isCode: true },
        { key: 'B', text: '16', isCode: true },
        { key: 'C', text: '26', isCode: true },
        { key: 'D', text: '11', isCode: true }
      ],
      answer: 'B',
      explanation:
        '范围 `for` 依次取出 `2, 5, 8, 11`：\n' +
        '• `2` 和 `8` 为偶数，执行 `continue` 跳过；\n' +
        '• `5` 和 `11` 为奇数，累加到 `sum`，`sum = 5 + 11 = 16`。'
    },
    {
      id: 'ch4-q7',
      paperId: 'paper-ch4',
      sectionKey: 'single',
      number: 7,
      type: 'single',
      score: 2,
      difficulty: '中等',
      topic: '第4章 基本语句',
      tags: ['嵌套循环', 'break', 'continue'],
      prompt: '执行以下代码段后，`cnt` 的值是：',
      code: `int cnt = 0;
for (int i = 1; i <= 3; i++) {
    for (int j = 1; j <= 4; j++) {
        if (j == 2) continue;
        if (j == 4) break;
        cnt++;
    }
}`,
      options: [
        { key: 'A', text: '2', isCode: true },
        { key: 'B', text: '6', isCode: true },
        { key: 'C', text: '9', isCode: true },
        { key: 'D', text: '12', isCode: true }
      ],
      answer: 'B',
      explanation:
        '外层循环 `i` 取 `1, 2, 3` 共 3 轮；每一轮内层 `j` 中：\n' +
        '• `j = 1`：`cnt++`（+1）\n' +
        '• `j = 2`：`continue` 跳过\n' +
        '• `j = 3`：`cnt++`（+1）\n' +
        '• `j = 4`：`break` **仅跳出内层循环**，外层继续。\n' +
        '每轮 `cnt` 加 2，共 `3 × 2 = 6`。'
    },
    {
      id: 'ch4-q15',
      paperId: 'paper-ch4',
      sectionKey: 'single',
      number: 8,
      type: 'single',
      score: 2,
      difficulty: '中等',
      topic: '第4章 基本语句',
      tags: ['C++17', 'if初始化语句', '块作用域'],
      prompt: '在 C++17 标准下，以下程序的运行结果是：',
      code: `#include <iostream>
using namespace std;

int main() {
    int d = 100;
    if (int d = 3 - 8; d > 0) {
        cout << d << " ";
    } else {
        cout << -d << " ";
    }
    cout << d << endl;
    return 0;
}`,
      options: [
        { key: 'A', text: '-5 100', isCode: true },
        { key: 'B', text: '5 100', isCode: true },
        { key: 'C', text: '-100 100', isCode: true },
        { key: 'D', text: '编译错误，else 分支无法访问 if 初始化语句定义的变量 d', isCode: false }
      ],
      answer: 'B',
      explanation:
        '1. C++17 支持带初始化语句的选择结构 `if (int d = 3 - 8; d > 0)`，局部新变量 `d = -5` 遮蔽了外层的 `d = 100`。\n' +
        '2. 条件 `d > 0`（`-5 > 0`）为假，进入 `else` 分支；**初始化语句中定义的 `d` 在整个 `if` 和 `else` 分支中均可见**，故 `cout << -d << " ";` 输出 `-(-5) = 5`。\n' +
        '3. 离开整个 `if-else` 后内层 `d` 销毁，恢复访问外层 `d = 100`，最终输出 `5 100`。',
      pitfall: '不要误以为 `if (init; cond)` 定义的变量只在 `if` 块内有效——它在配套的 `else` / `else if` 分支中同样有效，离开整个 `if-else` 才销毁！'
    },

    // -------------------- 二、阅读程序题 (3题 × 4分 = 12分) --------------------
    {
      id: 'ch4-q8',
      paperId: 'paper-ch4',
      sectionKey: 'reading',
      number: 1,
      type: 'reading',
      score: 4,
      difficulty: '中等',
      topic: '第4章 基本语句',
      tags: ['for循环', 'switch贯穿', 'default'],
      prompt: '阅读下列程序，运行后输出的第 1 行为 {{BLANK_1}}，第 2 行为 {{BLANK_2}}。（空格为单个英文半角空格）',
      code: `#include <iostream>
using namespace std;

int main() {
    int a = 0, b = 0;
    for (int i = 0; i < 5; i++) {
        switch (i % 3) {
            case 0: a += 2; break;
            case 1: b += 1;
            default: a += 1;
        }
        if (i == 2) cout << a << " " << b << endl;
    }
    cout << a << " " << b << endl;
    return 0;
}`,
      blanks: [
        { label: '第 1 行输出', accepted: ['4 1'], mode: 'exact_trim' },
        { label: '第 2 行输出', accepted: ['7 2'], mode: 'exact_trim' }
      ],
      explanation:
        '逐轮追踪 `i = 0..4`（注意 `case 1` 无 `break`，会贯穿进入 `default`）：\n' +
        '• `i = 0`（`0%3=0`）：`case 0` → `a = 2, b = 0`，`break`。\n' +
        '• `i = 1`（`1%3=1`）：`case 1` → `b = 1` → 贯穿 `default` → `a = 3`。\n' +
        '• `i = 2`（`2%3=2`）：`default` → `a = 4, b = 1`；此时 `i == 2`，第 1 行输出 `4 1`。\n' +
        '• `i = 3`（`3%3=0`）：`case 0` → `a = 6, b = 1`，`break`。\n' +
        '• `i = 4`（`4%3=1`）：`case 1` → `b = 2` → 贯穿 `default` → `a = 7`。\n' +
        '循环结束，第 2 行输出 `7 2`。',
      pitfall: '`case 1` 缺少 `break` 会同时让 `b += 1` 和 `a += 1`！'
    },
    {
      id: 'ch4-q9',
      paperId: 'paper-ch4',
      sectionKey: 'reading',
      number: 2,
      type: 'reading',
      score: 4,
      difficulty: '拔高',
      topic: '第4章 基本语句',
      tags: ['块作用域遮蔽', 'continue', 'break'],
      prompt: '阅读下列程序，运行后输出的第 1 行为 {{BLANK_1}}，第 2 行为 {{BLANK_2}}。（空格为单个英文半角空格）',
      code: `#include <iostream>
using namespace std;

int main() {
    int x = 1, s = 0, i;
    for (i = 1; i <= 6; i++) {
        if (i % 2 == 0) {
            int x = 10;
            s += x + i;
            continue;
        }
        x += i;
        if (x > 5) break;
    }
    cout << i << " " << x << endl;
    cout << s << endl;
    return 0;
}`,
      blanks: [
        { label: '第 1 行输出', accepted: ['5 10'], mode: 'exact_trim' },
        { label: '第 2 行输出', accepted: ['26'], mode: 'exact_trim' }
      ],
      explanation:
        '逐步追踪（注意 `if` 块内 `int x = 10;` 遮蔽外层 `x`，且 `break` 不会执行 `i++`）：\n' +
        '• `i = 1`（奇）：外层 `x = 1 + 1 = 2`，`2 > 5` 为假。\n' +
        '• `i = 2`（偶）：内层 `x = 10`，`s = 0 + 10 + 2 = 12`，`continue`（外层 `x` 仍为 `2`，`i++` 变 `3`）。\n' +
        '• `i = 3`（奇）：外层 `x = 2 + 3 = 5`，`5 > 5` 为假（严格大于！）。\n' +
        '• `i = 4`（偶）：内层 `x = 10`，`s = 12 + 10 + 4 = 26`，`continue`（外层 `x` 仍为 `5`，`i++` 变 `5`）。\n' +
        '• `i = 5`（奇）：外层 `x = 5 + 5 = 10`，`10 > 5` 为真，立即 `break`（跳过 `i++`，故 `i` 停留在 `5`）。\n' +
        '第 1 行输出 `5 10`，第 2 行输出 `26`。',
      pitfall: '三大考点叠加：① `if` 块内的 `int x = 10` 不改外层 `x`；② `5 > 5` 为假不会提前退出；③ `break` 退出时不执行 `i++`。'
    },
    {
      id: 'ch4-q10',
      paperId: 'paper-ch4',
      sectionKey: 'reading',
      number: 3,
      type: 'reading',
      score: 4,
      difficulty: '基础',
      topic: '第4章 基本语句',
      tags: ['while循环', '数位拆解', '整数逆序'],
      prompt: '阅读下列程序，运行后输出的第 1 行为 {{BLANK_1}}，第 2 行为 {{BLANK_2}}。',
      code: `#include <iostream>
using namespace std;

int main() {
    int n = 2047, rev = 0, sum = 0;
    while (n > 0) {
        int d = n % 10;
        rev = rev * 10 + d;
        sum += d;
        n /= 10;
    }
    cout << rev << endl;
    cout << sum << endl;
    return 0;
}`,
      blanks: [
        { label: '第 1 行输出（逆序数）', accepted: ['7402'], mode: 'exact_trim' },
        { label: '第 2 行输出（各位数字之和）', accepted: ['13'], mode: 'exact_trim' }
      ],
      explanation:
        '程序通过 `n % 10` 和 `n /= 10` 从低位到高位逐位拆解 `2047`：\n' +
        '• 第 1 轮：`d = 7`，`rev = 7`，`sum = 7`，`n = 204`\n' +
        '• 第 2 轮：`d = 4`，`rev = 74`，`sum = 11`，`n = 20`\n' +
        '• 第 3 轮：`d = 0`，`rev = 740`，`sum = 11`，`n = 2`\n' +
        '• 第 4 轮：`d = 2`，`rev = 7402`，`sum = 13`，`n = 0`（退出）\n' +
        '因此第 1 行输出 `7402`，第 2 行输出 `13`。'
    },

    // -------------------- 三、完善程序题 (2题，共 10分) --------------------
    {
      id: 'ch4-q11',
      paperId: 'paper-ch4',
      sectionKey: 'complete',
      number: 1,
      type: 'complete',
      score: 4,
      difficulty: '基础',
      topic: '第4章 基本语句',
      tags: ['素数判定', 'for循环', 'break'],
      prompt: '以下程序读入一个正整数 `n`，使用试除法判断 `n` 是否为素数，是则输出 `Yes`，否则输出 `No`。\n请补全程序中的两处空白：',
      code: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    bool isPrime = true;
    if (n < 2) {
        isPrime = false;
    } else {
        for (int i = 2; {{BLANK_1}}; i++) {
            if ({{BLANK_2}}) {
                isPrime = false;
                break;
            }
        }
    }
    cout << (isPrime ? "Yes" : "No") << endl;
    return 0;
}`,
      blanks: [
        {
          label: '填空 1（试除上界条件）',
          accepted: ['i * i <= n', 'i <= n / i', 'i < n', 'i <= n - 1', 'i <= sqrt(n)'],
          mode: 'cpp_expr'
        },
        {
          label: '填空 2（整除因子判断）',
          accepted: ['n % i == 0', '!(n % i)', '0 == n % i'],
          mode: 'cpp_expr'
        }
      ],
      explanation:
        '• **填空 1**：试除法只需检查 `2` 到 `sqrt(n)`，推荐写成纯整数形式 `i * i <= n`（或 `i <= n / i`），也可填 `i < n`；\n' +
        '• **填空 2**：若 `n` 能被 `i` 整除（`n % i == 0`），说明找到非平凡因子，立即置 `isPrime = false;` 并 `break;`。',
      pitfall: '用 `i * i <= n` 比 `i <= sqrt(n)` 更优，无需引入 `<cmath>` 且无浮点误差。'
    },
    {
      id: 'ch4-q12',
      paperId: 'paper-ch4',
      sectionKey: 'complete',
      number: 2,
      type: 'complete',
      score: 6,
      difficulty: '中等',
      topic: '第4章 基本语句',
      tags: ['辗转相除法', 'GCD', 'LCM'],
      prompt: '以下程序输入两个正整数 `a` 和 `b`（`1 <= a, b <= 10^9`），使用辗转相除法求它们的最大公约数（GCD）与最小公倍数（LCM），并在一行中输出。\n样例输入：`12 18`\n样例输出：`6 36`\n\n请补全程序中的三处空白：',
      code: `#include <iostream>
using namespace std;

int main() {
    int a, b;
    cin >> a >> b;
    int m = a, n = b;
    while ({{BLANK_1}}) {
        int r = {{BLANK_2}};
        m = n;
        n = r;
    }
    long long lcm = {{BLANK_3}};
    cout << m << " " << lcm << endl;
    return 0;
}`,
      blanks: [
        {
          label: '填空 1（循环继续条件）',
          accepted: ['n != 0', 'n', 'n > 0', '0 != n'],
          mode: 'cpp_expr'
        },
        {
          label: '填空 2（求余数 r）',
          accepted: ['m % n'],
          mode: 'cpp_expr'
        },
        {
          label: '填空 3（计算最小公倍数 lcm）',
          accepted: [
            '1LL * a / m * b',
            '1LL * a * b / m',
            '(long long)a / m * b',
            '(long long)a * b / m',
            'static_cast<long long>(a) / m * b',
            'static_cast<long long>(a) * b / m',
            'a / m * b',
            'a * b / m',
            '(a / m) * b'
          ],
          mode: 'cpp_expr'
        }
      ],
      explanation:
        '• **填空 1**：辗转相除法反复用余数替换除数，直到除数 `n` 变为 `0` 结束，故循环条件为 `n != 0`；\n' +
        '• **填空 2**：每轮求 `m` 除以 `n` 的余数 `r = m % n`，然后令 `m = n; n = r;`；\n' +
        '• **填空 3**：循环结束后 `m` 即最大公约数，利用公式 `lcm = a / gcd * b`，写成 `1LL * a / m * b` 可同时防止 `a * b` 中间结果超出 32 位 `int` 溢出。',
      pitfall: '大整数求最小公倍数时，`a * b / m` 会先算 `a * b`（`int` 溢出），务必用 `1LL * a / m * b` 先除后乘并提升为 `long long`！'
    },

    // -------------------- 四、程序设计题 (2题，共 24分) --------------------
    {
      id: 'ch4-q13',
      paperId: 'paper-ch4',
      sectionKey: 'coding',
      number: 1,
      type: 'coding',
      score: 12,
      difficulty: '基础',
      topic: '第4章 基本语句',
      tags: ['嵌套循环', '素数统计', '累加'],
      prompt: '编写一个完整 C++ 程序：输入两个正整数 `L` 和 `R`（`1 <= L <= R <= 10000`），统计闭区间 `[L, R]` 内所有素数的**个数**以及它们的**总和**，并在一行中用单个空格分隔输出。\n\n要求：仅使用第 1~4 章所学的标准输入输出与基本循环/分支语句完成。',
      inputFormat: '一行，包含两个正整数 `L` 和 `R`（`1 <= L <= R <= 10000`），以空格分隔。',
      outputFormat: '一行，输出两个整数，分别表示区间 `[L, R]` 内素数的个数与总和，中间用一个空格隔开。',
      sampleInput: '1 10',
      sampleOutput: '4 17',
      samples: [
        { input: '1 10', output: '4 17', hint: '区间内素数为 2, 3, 5, 7（注意 1 不是素数），共 4 个，总和 17' },
        { input: '10 20', output: '4 60', hint: '区间内素数为 11, 13, 17, 19，共 4 个，总和 60' },
        { input: '1 1', output: '0 0', hint: '边界测试：1 不是素数，个数与和均为 0' }
      ],
      starterCode: `#include <iostream>
using namespace std;

int main() {
    int L, R;
    cin >> L >> R;
    // 在此编写嵌套循环统计 [L, R] 内的素数个数与总和

    return 0;
}`,
      referenceAnswers: ch4Coding1Refs,
      referenceSolutions: ch4Coding1Refs,
      rubric: [
        '正确读入 L 和 R，外层循环遍历闭区间 [L, R]',
        '正确排除 x < 2（特别是 L = 1 时不能把 1 计为素数）',
        '内层试除循环边界正确（i * i <= x 或 i < x），发现整除即置标记并 break',
        '每次判定新数 x 前正确重置 bool isPrime = true',
        '准确累加个数 count 与总和 sum（推荐 long long）并按格式输出'
      ],
      explanation:
        '外层 `for` 遍历 `x` 从 `L` 到 `R`，跳过 `x < 2` 的非素数；对每个 `x` 先设 `bool isPrime = true;`，再用内层 `for (int i = 2; i * i <= x; ++i)` 试除，一旦 `x % i == 0` 立即标记 `isPrime = false` 并 `break`。若内层结束仍为素数，则 `++count; sum += x;`。',
      pitfall: '两大经典扣分点：① 忘记把 `bool isPrime = true;` 放在外层循环体内每次重置；② 漏判 `1` 不是素数！'
    },
    {
      id: 'ch4-q14',
      paperId: 'paper-ch4',
      sectionKey: 'coding',
      number: 2,
      type: 'coding',
      score: 12,
      difficulty: '中等',
      topic: '第4章 基本语句',
      tags: ['斐波那契数列', '递推求和', '格式化输出'],
      prompt: '已知一个分数数列：`2/1, 3/2, 5/3, 8/5, 13/8, 21/13, ...`\n规律为：第 1 项分子 `p = 2`、分母 `q = 1`；从第 2 项起，每一项的分子等于前一项分子与分母之和，分母等于前一项的分子。\n\n请编写标准 C++ 程序：输入正整数 `n`（`1 <= n <= 30`），计算并输出该数列前 `n` 项的和，结果**四舍五入保留 4 位小数**。',
      inputFormat: '一个正整数 `n`（`1 <= n <= 30`）。',
      outputFormat: '一行，输出前 `n` 项之和，保留 4 位小数。',
      sampleInput: '5',
      sampleOutput: '8.3917',
      samples: [
        { input: '1', output: '2.0000' },
        { input: '3', output: '5.1667', hint: '2/1 + 3/2 + 5/3 = 2 + 1.5 + 1.666666... ≈ 5.1667' },
        { input: '5', output: '8.3917', hint: '前 5 项累加约为 8.3916667，保留 4 位小数为 8.3917' }
      ],
      starterCode: `#include <iostream>
#include <iomanip>
using namespace std;

int main() {
    int n;
    cin >> n;
    // 在此编写递推循环并保留 4 位小数输出

    return 0;
}`,
      referenceAnswers: ch4Coding2Refs,
      referenceSolutions: ch4Coding2Refs,
      rubric: [
        '正确初始化第 1 项分子 p = 2、分母 q = 1 及浮点累加器 sum = 0.0',
        '每轮使用浮点除法（p / q 为 double，或 static_cast<double>(p) / q），不发生整数除法截断',
        '更新下一项分子分母时借助临时变量（nextP = p + q; q = p; p = nextP;），不覆盖原 p 值',
        '使用 fixed << setprecision(4) 准确输出保留 4 位小数'
      ],
      explanation:
        '设置 `p = 2.0, q = 1.0, sum = 0.0`。循环 `n` 次：每轮先累加当前项 `sum += p / q;`，再用临时变量 `nextP = p + q;` 暂存下一项分子，随后依次更新 `q = p; p = nextP;`。最后使用 `<iomanip>` 中的 `fixed << setprecision(4)` 输出。',
      pitfall: '1. 严禁直接写 `p = p + q; q = p;`（这样会把新 `p` 赋给 `q`，导致后续全错）；\n2. 严禁 `int p = 2, q = 1; sum += p / q;`（会执行整数除法丢失小数部分）！'
    }
  ];

  // 注册第 3、4 章教材精讲与分章过关卷
  window.ZHS_BANK.registerChapter(ch3);
  window.ZHS_BANK.registerPaper(ch3Paper, ch3Questions);
  window.ZHS_BANK.registerChapter(ch4);
  window.ZHS_BANK.registerPaper(ch4Paper, ch4Questions);
})();
