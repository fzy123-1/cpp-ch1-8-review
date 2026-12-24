/* 《新标准 C++ 程序设计（第2版）》（严悍、陆建峰、衷宜，东南大学出版社）
 * 第 5 章：函数和编译预处理
 * 第 6 章：数组与字符串
 * 包含：教材精讲（各 6 小节） + 章节过关练（第5章 19 题 68 分，第6章 20 题 74 分）
 */

(function () {
  if (
    !window.ZHS_BANK ||
    typeof window.ZHS_BANK.registerChapter !== 'function' ||
    typeof window.ZHS_BANK.registerPaper !== 'function'
  ) {
    throw new Error('ZHS_BANK 未初始化，请先加载 js/data-registry.js');
  }

  // =========================================================================
  // 第 5 章：函数和编译预处理 — 教材精讲
  // =========================================================================
  var ch5 = {
    id: 'ch5',
    number: 5,
    title: '第5章 函数和编译预处理',
    subtitle: '模块化函数设计、重载二义性、递归调用栈、存储类别与宏替换陷阱',
    topic: '第5章 函数和编译预处理',
    paperId: 'paper-ch5',
    examWeight: '核心必考（期末约占 18%~22%）',
    estimatedMinutes: 45,
    summary:
      '本章是南理工《程序设计基础 I》期末读程与单选的头号失分重灾区。必须精准掌握函数默认参数与重载二义性、递归“递去/归来”调用栈追踪、C++14 的 inline/constexpr/auto 返回推导、static 静态局部变量与运行期内存分区，以及 #define 纯文本替换陷阱与 #ifndef 头文件保护机制。',
    objectives: [
      '掌握函数原型声明、值传递机制与默认实参“从右向左连续设置”规则',
      '准确判断函数重载合法性，识别“重载 + 默认参数”在调用点引发的二义性',
      '能够手工绘制调用栈追踪递归函数的递去与归来过程，并编写标准递归程序',
      '理解 inline、constexpr 与 auto 尾随返回类型的语义及适用场景',
      '区分代码区、全局静态区、栈区与堆区，掌握 static 静态局部变量与 extern 声明',
      '彻底避开 #define 有参宏缺少括号的优先级陷阱，理解 #undef 与 #ifndef 头文件保护'
    ],
    sections: [
      {
        id: 'ch5-s1',
        sectionNo: '5.1',
        title: '函数定义、原型声明、值传递与默认参数',
        importance: '必考',
        summary:
          'C++ 程序通过函数实现“自顶向下、逐步求精”的模块化分解。函数必须遵循“先声明、后调用”原则；普通形参采用值传递（单向拷贝）；默认参数必须从右向左连续指定且不得在同一作用域内重复给出。',
        keyPoints: [
          '函数原型声明只需给出返回类型、函数名和形参类型列表（形参名可省略），末尾必须加分号，例如 `int power(int, int = 2);`。',
          '标准 C++ 支持函数嵌套调用，但**不允许**在函数体内部嵌套定义另一个普通函数。',
          '值传递（Call by Value）：调用时将实参的值复制一份赋给形参，形参在栈上独立分配空间，函数内修改形参不会影响主调函数的实参。',
          '默认参数（缺省参数）必须从形参列表最右端开始连续设置，默认参数的右侧不能再出现没有默认值的形参。',
          '默认参数通常只写在函数原型声明中，**函数定义处不能再次重复写同一参数的默认值**（即使值相同也会报重定义错误）。'
        ],
        code: `#include <iostream>
using namespace std;

// 函数原型声明：默认参数从右向左连续设置，且只写在声明处
int calcScore(int base, int bonus = 10, int factor = 2);

void trySwap(int x, int y) {
    int tmp = x;
    x = y;
    y = tmp; // 仅修改形参副本，不影响实参
}

int main() {
    int a = 3, b = 7;
    trySwap(a, b);
    cout << "a=" << a << ", b=" << b << endl;       // 输出 a=3, b=7
    cout << calcScore(50) << endl;                  // 等价 calcScore(50, 10, 2) -> 120
    cout << calcScore(50, 20) << endl;              // 等价 calcScore(50, 20, 2) -> 140
    cout << calcScore(50, 20, 3) << endl;           // 210
    return 0;
}

// 定义处不再重复写默认值
int calcScore(int base, int bonus, int factor) {
    return (base + bonus) * factor;
}`,
        codeCaption: '值传递不改变实参 + 默认参数的规范声明与调用',
        table: {
          headers: ['声明写法', '是否合法', '原因说明'],
          rows: [
            ['int f(int a, int b = 1, int c = 2);', '合法', '默认参数从右向左连续设置'],
            ['int f(int, int = 1);', '合法', '函数原型声明中允许省略形参名'],
            ['int f(int a = 1, int b, int c = 2);', '非法', '默认参数 a 右侧出现了无默认值的 b'],
            ['int f(int a, int b = a);', '非法', '默认实参不能依赖同函数的其他形参'],
            ['声明写 int f(int x = 1); 定义又写 int f(int x = 1)', '非法', '同一作用域中不得重复指定默认实参']
          ]
        },
        traps: [
          '调用带默认参数的函数时，实参是从左向右依次匹配的，不能写 `calcScore(50, , 3)` 来跳过中间参数。',
          '默认参数在编译期按静态位置补全，且不能用局部自动变量或同函数形参作为默认值（可用常量或全局变量）。',
          '初学者常误以为 `trySwap(a, b)` 能交换两个变量；若要修改实参，需使用第 8 章的引用或指针，或第 6 章的数组传参。'
        ],
        quickCheck: {
          prompt: '以下函数默认参数的声明中，符合 C++ 语法规范的是：',
          options: [
            { key: 'A', text: 'int f(int a = 1, int b, int c = 3);', isCode: true },
            { key: 'B', text: 'int f(int a, int b = 2, int c = 3);', isCode: true },
            { key: 'C', text: 'int f(int a = 1, int b = 2, int c);', isCode: true },
            { key: 'D', text: 'int f(int a, int b = a);', isCode: true }
          ],
          answer: 'B',
          explanation:
            '默认参数必须从形参列表最右端开始连续设置，因此 A、C 非法；D 中默认实参使用了同函数的形参 `a`，同样非法。只有 B 合法。'
        }
      },
      {
        id: 'ch5-s2',
        sectionNo: '5.2',
        title: '函数重载与调用二义性陷阱',
        importance: '必考',
        summary:
          'C++ 允许同一作用域内多个函数共享同一个函数名（函数重载），编译器根据调用时的实参列表自动匹配最佳版本。期末高频考法集中在“仅返回值不同不构成重载”与“重载 + 默认参数在调用点产生二义性”。',
        keyPoints: [
          '构成重载的充要条件：函数名相同，且形参列表在**参数个数、参数类型或类型顺序**上至少有一项不同。',
          '**仅返回值类型不同不能构成函数重载**（因为调用时可以忽略返回值，编译器无法区分），直接导致编译重定义错误。',
          '值传递的顶层 `const` 不影响重载签名：`void f(int x)` 与 `void f(const int x)` 被视为同一函数。',
          '**南理工高频考点**：同时声明 `void show(int a, int b = 5);` 与 `void show(int a);` 时，**声明本身完全合法**；只有当调用 `show(3)` 时才会因两者都能匹配而产生**调用二义性**编译错误。',
          '当不存在精确匹配而需要隐式类型转换时，若多个重载版本转换等级相同（如同时存在 `void g(float)` 与 `void g(double)`，调用 `g(10)`），同样报调用二义性错误。',
          '**C++11 `nullptr` 消除 `f(int)` 与 `f(int*)` 重载歧义**：传统宏 `NULL` 本质是整型常量（如 `0` 或 `0L`），当同时重载 `void f(int)` 与 `void f(int*)` 时，调用 `f(NULL)` 会意外匹配 `f(int)` 甚至引发二义性编译错误；使用空指针字面量 `nullptr`（类型 `std::nullptr_t`）调用 `f(nullptr)` 可唯一精确匹配指针版本 `f(int*)`。'
        ],
        code: `#include <iostream>
using namespace std;

int add(int a, int b) { return a + b; }
double add(double a, double b) { return a + b; }       // 合法：参数类型不同
int add(int a, int b, int c) { return a + b + c; }     // 合法：参数个数不同
// double add(int a, int b);                           // 错误：仅返回类型不同不能重载！

void check(int x)  { cout << "int"; }
void check(int* p) { cout << "ptr"; }

void show(int a, int b = 5);
void show(int a) { cout << "One: " << a << endl; }
void show(int a, int b) { cout << "Two: " << a << "," << b << endl; }

int main() {
    cout << add(2, 3) << " " << add(1.5, 2.5) << endl; // 5 4
    check(0); cout << " "; check(nullptr); cout << endl; // int ptr
    show(3, 4);    // 合法：唯一匹配 show(int, int)，输出 Two: 3,4
    // show(3);    // 编译错误：call of overloaded 'show(int)' is ambiguous!
    return 0;
}`,
        codeCaption: '合法函数重载、nullptr 消除空指针重载歧义与“重载 + 默认参数”调用二义性',
        table: {
          headers: ['函数签名组合', '判定结果', '核心原因'],
          rows: [
            ['int f(int); 与 int f(double);', '合法重载', '形参类型不同'],
            ['int f(int, double); 与 int f(double, int);', '合法重载', '形参类型顺序不同'],
            ['int f(int); 与 double f(int);', '编译报错', '仅返回类型不同，不能构成重载'],
            ['void f(int); 与 void f(const int);', '编译报错', '顶层 const 在按值传递时被忽略，签名相同'],
            ['void f(int); 与 void f(int, int = 0);', '声明合法，调 f(1) 报错', 'f(1) 既可匹配 1 参版也可匹配缺省 2 参版，调用二义性'],
            ['void f(int); 与 void f(int*); 调 f(nullptr)', '合法，精确匹配 f(int*)', 'nullptr 为 std::nullptr_t 类型，彻底避免 NULL(0) 的歧义']
          ]
        },
        traps: [
          '选择题若同时出现“重载与缺省参数冲突”和“调用 func(5) 二义性”，务必选后者！声明并不冲突，调用点才产生二义性。',
          '现代 C++ 表示空指针一律使用 `nullptr`，不要再用 `0` 或 `NULL` 传给重载函数，否则 `f(NULL)` 可能匹配 `f(int)` 或报二义性。',
          '浮点字面量 `3.14` 默认是 `double` 类型，若重载了 `f(float)` 和 `f(double)`，`f(3.14)` 匹配 `double`；只有 `f(3.14f)` 匹配 `float`。',
          '实参为字符 `\'A\'` 时，若没有 `f(char)`，会优先整型提升匹配 `f(int)` 而非 `f(double)`。'
        ],
        quickCheck: {
          prompt: '已知程序中有以下重载与默认参数定义，若 `main()` 中仅执行 `show(3, 4);`，则编译与运行结果是：',
          code: `void show(int a, int b = 5);
void show(int a) { cout << "One"; }
void show(int a, int b) { cout << "Two"; }`,
          options: [
            { key: 'A', text: '编译错误，声明阶段重载与默认参数冲突' },
            { key: 'B', text: '编译错误，调用 show(3, 4) 产生二义性' },
            { key: 'C', text: '编译通过，输出 Two' },
            { key: 'D', text: '编译通过，输出 One' }
          ],
          answer: 'C',
          explanation:
            '这两个重载函数的声明本身合法。`show(3, 4)` 传入两个实参，只能匹配 `show(int, int)`，不存在二义性，编译通过并输出 `Two`。（只有调用单参数的 `show(3)` 才会报二义性错误。）'
        }
      },
      {
        id: 'ch5-s3',
        sectionNo: '5.3',
        title: '嵌套调用与递归追踪（调用栈分析）',
        importance: '必考',
        summary:
          '递归是指函数直接或间接调用自身。每发生一次函数调用，系统就在运行时栈（Call Stack）上压入一个新的栈帧保存局部变量与返回地址；阅读递归程序的关键是分清“递去（压栈前）”与“归来（弹栈后）”两条执行路径。',
        keyPoints: [
          '正确递归必须具备两大要素：① 明确的**递归出口（基例）**，不再继续递归；② **递推关系**，每次递归调用必须使问题规模严格向出口逼近。',
          '执行顺序黄金法则：写在递归调用语句**之前**的代码按“递去”顺序执行；写在递归调用语句**之后**的代码按“归来（后进先出 LIFO）”逆序执行。',
          '缺少终止条件或规模未缩小会导致无限压栈，最终引发**栈溢出（Stack Overflow）**运行崩溃。',
          '经典必背递归模型：阶乘 `n!`、欧几里得最大公约数 `gcd(a, b)`、十进制转任意进制输出、斐波那契数列与汉诺塔（Hanoi）。'
        ],
        code: `#include <iostream>
using namespace std;

// 经典示例：十进制正整数转二进制（利用归来逆序打印余数）
void printBinary(int n) {
    if (n > 1) {
        printBinary(n / 2); // 先递去：不断整除 2 压栈
    }
    cout << (n % 2);        // 再归来：从最高位到最低位依次输出
}

int main() {
    printBinary(13);        // 13 -> 6 -> 3 -> 1，归来输出 1101
    cout << endl;
    return 0;
}`,
        codeCaption: '利用递归栈“先递去、后归来”自然实现十进制转二进制',
        table: {
          headers: ['维度', '递归实现', '迭代（循环）实现'],
          rows: [
            ['代码可读性', '直观贴近数学递推定义（如树/汉诺塔/分治）', '需手动维护状态变量或显式栈'],
            ['空间开销', '每次调用占用栈帧空间，深度大易栈溢出', '通常仅需 O(1) 常数栈空间'],
            ['时间效率', '有函数调用开销，朴素斐波那契存在指数级重复计算', '无额外调用开销，线性递推高效']
          ]
        },
        traps: [
          '读程题中务必拿草稿纸画出调用树或逐层缩进表，切忌凭直觉心算多层递归。',
          '区分 `cout << n; f(n - 1);`（输出 `3 2 1`）与 `f(n - 1); cout << n;`（输出 `1 2 3`），以及两者同时存在时的对称回文输出。',
          '每一层递归调用的普通局部变量和形参各自独立存在于不同栈帧中，互不干扰；唯有 `static` 局部变量与全局变量在所有递归层之间共享！'
        ],
        quickCheck: {
          prompt: '阅读下面的递归函数，执行 `trace(3);` 后的输出结果是：',
          code: `void trace(int n) {
    if (n <= 0) return;
    cout << n;
    trace(n - 1);
    cout << n;
}`,
          options: [
            { key: 'A', text: '321', isCode: true },
            { key: 'B', text: '123321', isCode: true },
            { key: 'C', text: '321123', isCode: true },
            { key: 'D', text: '32123', isCode: true }
          ],
          answer: 'C',
          explanation:
            '递去过程依次执行前一句 `cout << n` 输出 `3`、`2`、`1`；当 `n == 0` 返回后，逐层弹栈执行后一句 `cout << n` 输出 `1`、`2`、`3`。拼接结果为 `321123`。'
        }
      },
      {
        id: 'ch5-s4',
        sectionNo: '5.4',
        title: 'inline、constexpr、auto 尾随返回与特殊参数（argc/argv、initializer_list）',
        importance: '高频',
        summary:
          '现代 C++（C++11/14/17）引入了更安全高效的 `inline`/`constexpr` 与 `auto` 返回推导机制；同时教材 5.8 节强调了两类特殊参数：主函数命令行参数 `int main(int argc, char* argv[])` 与同类型可变参数 `std::initializer_list<T>`。',
        keyPoints: [
          '`inline` 内联函数：向编译器提出在调用处直接展开函数体代码的**建议**（非强制命令）。适合代码简短、频繁调用、不含复杂循环或递归的函数。',
          '相比 `#define` 有参宏，`inline` 函数享有完整的编译期类型检查、作用域保护，且实参只求值一次，彻底避免优先级与副作用陷阱。',
          '`constexpr` 函数（C++11/14/17）：当传入编译期常量实参时，可在**编译期求值**（结果可用于定长数组长度、`case` 标签等）；当传入运行期变量时，仍可作为普通函数在运行期执行。C++14 起允许 `constexpr` 函数内部包含局部变量与简单循环/分支。',
          'C++11 尾随返回类型：`auto add(int a, double b) -> double`；C++14 进一步支持省略 `->` 直接用 `auto` 自动推导返回类型，但函数内**所有 `return` 分支推导出的类型必须完全一致**。',
          '**主函数命令行参数 `int main(int argc, char* argv[])`**：`argc` 表示命令行参数总个数（含程序名本身，故 `argc >= 1`）；`argv` 是指向各参数 C 字符串的指针数组，`argv[0]` 为程序名，`argv[1] .. argv[argc - 1]` 为用户传入的各参数字符串（数字须用 `std::stoi`/`atoi` 转换），且 C++ 标准保证 `argv[argc] == nullptr`。',
          '**C++11 同类型可变参数 `std::initializer_list<T>`**（需 `#include <initializer_list>`）：接收花括号列表（如 `sum({1, 2, 3})` 或空列表 `{}`）传入任意个同类型实参；支持 `.size()` 与范围 `for` 遍历，但**内部元素恒为只读 `const T`**，不可在函数内原地修改。'
        ],
        code: `#include <iostream>
#include <string>
#include <initializer_list>
using namespace std;

// 1. inline 内联函数 & constexpr 函数
inline int square(int x) { return x * x; }
constexpr int fact(int n) {
    int res = 1;
    for (int i = 2; i <= n; ++i) res *= i;
    return res;
}

// 2. C++11 尾随返回类型 & C++11 std::initializer_list 可变同类型参数
auto avg2(int a, int b) -> double { return (a + b) / 2.0; }
int sumAll(initializer_list<int> nums) {
    int s = 0;
    for (int x : nums) s += x; // nums 中元素为 const int，只读
    return s;
}

// 3. 带命令行参数的 main：例如终端运行 ./app -n 100
int main(int argc, char* argv[]) {
    int arr[fact(4)]; // 编译期求出 fact(4)=24，合法定义定长数组
    cout << sizeof(arr) / sizeof(arr[0]) << " " << square(2 + 3) << " " << avg2(3, 4) << endl;
    cout << "sum=" << sumAll({10, 20, 30}) << ", empty=" << sumAll({}) << endl;
    cout << "argc=" << argc << ", prog=" << argv[0] << endl;
    for (int i = 1; i < argc; ++i) {
        cout << "argv[" << i << "]=" << argv[i] << endl;
    }
    return 0;
}`,
        codeCaption: 'inline、constexpr、auto 尾随返回、std::initializer_list 与 main(argc, argv)',
        table: {
          headers: ['机制 / 特殊参数', '求值时机或含义', '类型特性', '典型用途与注意'],
          rows: [
            ['#define 有参宏', '预处理阶段纯文本替换', '无类型检查', '条件编译（现代 C++ 不推荐替代函数）'],
            ['inline 函数', '编译阶段由编译器决定是否内联', '严格类型检查', '替代短小工具宏，消除调用开销'],
            ['constexpr 函数', '常量实参编译期求值；变量运行期求值', '严格类型检查', '数组大小、编译期查表与常量计算'],
            ['argc / argv[]', '运行期由操作系统传入命令行实参', 'int / char*[]（均是 C 字符串）', 'argv[0] 为程序名，argv[argc] 为 nullptr'],
            ['std::initializer_list<T>', '接收花括号列表 {a, b, c} 传参', '元素恒为 const T（只读）', '轻量级同类型可变个数参数，支持 .size() 与范围 for']
          ]
        },
        traps: [
          '`inline` 只是“建议”而非“命令”，对包含递归或代码量庞大的函数，编译器通常会自动忽略 `inline` 请求。',
          'C++14 用 `auto` 推导返回类型时，若一条分支写 `return 1;`（`int`），另一条写 `return 1.5;`（`double`），会导致推导冲突而编译报错。',
          '`argv[i]` 永远是 `char*` 字符串而非整数！若命令行传入 `./app 20`，不能直接写 `argv[1] + 5` 做数学加法（那是指针偏移），必须先用 `stoi(argv[1])` 转为 `int`。',
          '`initializer_list<T>` 中的元素永远是只读常量，写成 `for (int& x : nums) x++;` 会直接编译报错！且列表内所有元素类型必须一致（或可无窄化转换为 `T`）。'
        ],
        quickCheck: {
          prompt: '关于 C++14 中的 `inline`、`constexpr` 与 `auto` 返回类型，下列说法**错误**的是：',
          options: [
            { key: 'A', text: 'inline 只是向编译器发出的内联建议，编译器有权忽略' },
            { key: 'B', text: 'constexpr 函数在传入运行期变量时，仍可作为普通函数运行' },
            { key: 'C', text: 'C++14 用 auto 推导函数返回类型时，多条 return 语句可分别返回 int 和 double' },
            { key: 'D', text: '与带参宏相比，inline 函数具有参数类型检查且无运算符优先级替换陷阱' }
          ],
          answer: 'C',
          explanation:
            'C++14 规定，返回类型为 `auto` 的函数如果包含多条 `return` 语句，所有分支推导出的返回类型必须完全一致，否则编译报错。因此 C 错。'
        }
      },
      {
        id: 'ch5-s5',
        sectionNo: '5.5',
        title: '作用域、运行期内存分区与存储类别（static / extern）',
        importance: '必考',
        summary:
          '理解变量的“作用域（哪里能看见）”与“生存期（什么时候生和死）”是攻克多函数、递归与 `static` 读程题的核心。未初始化的全局/静态变量默认清零，而栈上的普通局部变量则是未定义的随机垃圾值。',
        keyPoints: [
          '作用域：局部变量具有**块作用域**（`{}` 内有效），全局变量具有**文件作用域**。当内层块定义同名变量时会**屏蔽（隐藏）**外层变量，可使用作用域解析运算符 `::x` 显式访问全局变量 `x`。',
          '运行期四大内存分区：① **代码区**（存放机器指令）；② **全局/静态存储区**（存放全局变量、`static` 变量与字符串字面量，程序结束时释放，未初始化默认清 `0`）；③ **栈区（Stack）**（存放普通局部变量、函数形参，随函数进入/退出自动分配与回收，未初始化为垃圾值）；④ **堆区（Heap）**（动态内存分配，第 8 章详解）。',
          '**静态局部变量**（`static int cnt = 0;`）：作用域仍局限在函数内部，但存储在全局/静态区、生存期贯穿整个程序运行期；**初始化仅在第一次进入该函数时执行一次**，后续调用直接保留上次离开时的值。',
          '**文件内静态**（`static` 修饰全局变量或函数）：将其链接属性限制为内部链接，仅当前 `.cpp` 源文件可见，避免多文件命名冲突。',
          '**外部声明 `extern`**：`extern int gVal;` 声明一个在其他源文件（或本文件后方）定义的全局变量，本身不分配内存（注意：若写成 `extern int gVal = 5;` 带初值则会变成定义）。'
        ],
        code: `#include <iostream>
using namespace std;

int x = 100; // 全局变量（全局静态区，默认初始化为 0，此处显式为 100）

int counter() {
    int local = 0;        // 栈区普通局部变量：每次调用都重新创建并置 0
    static int total = 0; // 静态局部变量：仅首次调用初始化为 0，后续保留
    local += 1;
    total += 10;
    return local + total;
}

int main() {
    int x = 5;            // 屏蔽全局变量 x
    cout << x << " " << ::x << endl; // 输出 5 100
    for (int i = 0; i < 3; ++i) {
        cout << counter() << " ";    // 依次输出 11 21 31
    }
    cout << endl;
    return 0;
}`,
        codeCaption: '作用域屏蔽（::x）与普通局部变量 vs static 静态局部变量对比',
        table: {
          headers: ['变量类别', '作用域', '生存期', '内存分区', '未显式初始化默认初值'],
          rows: [
            ['普通局部变量 / 形参', '所在函数/代码块内', '进入块创建，退出块销毁', '栈区（Stack）', '随机垃圾值（未定义）'],
            ['静态局部变量（static）', '所在函数/代码块内', '整个程序运行期（只初始化一次）', '全局/静态存储区', '自动清零（0）'],
            ['普通全局变量', '定义点至本文件尾（extern 可跨文件）', '整个程序运行期', '全局/静态存储区', '自动清零（0）'],
            ['静态全局变量（static）', '仅限当前源文件可见', '整个程序运行期', '全局/静态存储区', '自动清零（0）']
          ]
        },
        traps: [
          '千万不要看到函数里写着 `static int cnt = 1;` 就以为每次调用都会把 `cnt` 重置为 `1`！它只在第一次执行到该行时初始化一次。',
          '函数内的普通局部数组或局部整型变量若未初始化，其内容不是 `0` 而是栈上残留的随机值，直接累加会导致答案错误。',
          '静态局部变量虽然在函数退出后依然存活，但在函数外部依然无法直接按名字访问它（生存期变长，作用域不变）。'
        ],
        quickCheck: {
          prompt: '阅读下列代码，连续两次调用 `step()` 并输出返回值，结果依次为：',
          code: `int x = 10;
int step() {
    static int x = 2;
    x += 3;
    return x + ::x;
}`,
          options: [
            { key: 'A', text: '15 和 15', isCode: false },
            { key: 'B', text: '15 和 18', isCode: false },
            { key: 'C', text: '10 和 16', isCode: false },
            { key: 'D', text: '15 和 21', isCode: false }
          ],
          answer: 'B',
          explanation:
            '第 1 次调用：静态局部变量 `x` 初始化为 `2`，执行 `x += 3` 后变为 `5`，`::x` 访问全局变量 `10`，返回 `5 + 10 = 15`；第 2 次调用：静态变量 `x` 保持 `5`，加 `3` 变为 `8`，返回 `8 + 10 = 18`。'
        }
      },
      {
        id: 'ch5-s6',
        sectionNo: '5.6',
        title: '编译预处理：#define 宏替换陷阱、#undef 与多文件头文件保护',
        importance: '必考',
        summary:
          '编译预处理发生在正式语法编译之前，所有以 `#` 开头的预处理指令末尾**不加分号**。南理工期末历年必考两道预处理题：一道考 `#define` 有参宏纯文本替换引发的运算符优先级错乱，一道考多文件/二次 `#include` 下 `#ifndef`、`#undef`、`#define` 的联动生效范围。',
        keyPoints: [
          '宏定义 `#define` 只是预处理阶段的**纯文本机械替换**，不做表达式求值，也不做任何语法或类型检查。',
          '编写有参宏必须遵守**双括号原则**：每个形参外层都要加括号，整个替换体最外层也要加括号，如 `#define SQR(x) ((x) * (x))`。',
          '有参宏的宏名与左括号 `(` 之间**绝对不能有空格**！若写成 `#define SQR (x) ((x)*(x))`，会被解析成无参宏，替换文本以 `(x)` 开头。',
          '严禁向有参宏传入带副作用的实参（如 `SQR(i++)` 会展开成 `((i++) * (i++))`，导致未定义行为或多次自增）。',
          '`#undef NAME` 用于提前取消宏 `NAME` 的定义；之后可以重新 `#define NAME ...` 而不会报重定义警告。',
          '**多文件/二次 `#include` 与头文件保护联动**：`#ifndef HEADER_H` / `#define HEADER_H` / `...` / `#endif` 仅作用于当前编译单元（`.cpp`）。① 若只 `#undef` 内部宏（如 `MAX`）而不 `#undef HEADER_H`，再次 `#include` 同一头文件会被完全跳过；② 若同时 `#undef HEADER_H`（和内部宏），则再次 `#include` 时头文件内容会重新展开生效；③ 不同 `.cpp` 文件各自独立预处理，故头文件应放声明（原型/`extern`/`inline`），不要放普通非内联函数定义，否则多文件链接报重定义错。',
          '`#include <iostream>` 从系统标准头文件目录查找；`#include "myhead.h"` 优先从当前源文件所在目录查找，找不到再查系统目录。'
        ],
        code: `// ===== 1. 头文件保护标准范式 (math_util.h) =====
#ifndef MATH_UTIL_H
#define MATH_UTIL_H
#define SCALE 10
#define SAFE_SQR(x) ((x) * (x))   // 双括号原则：形参和整体均加括号
#endif

// ===== 2. 危险宏 vs 安全宏对比 =====
#include <iostream>
using namespace std;

#define BAD_SQR(x) x * x

int main() {
    // BAD_SQR(2 + 3) * 2 展开为: 2 + 3 * 2 + 3 * 2 = 2 + 6 + 6 = 14 !
    cout << BAD_SQR(2 + 3) * 2 << endl;  // 输出 14（非预期的 50）
    // SAFE_SQR(2 + 3) * 2 展开为: ((2 + 3) * (2 + 3)) * 2 = 50
    cout << SAFE_SQR(2 + 3) * 2 << endl; // 输出 50
    return 0;
}`,
        codeCaption: '有参宏的纯文本替换陷阱、双括号修正与 #ifndef 头文件保护',
        table: {
          headers: ['错误宏写法', '调用表达式', '实际文本展开', '正确修复写法'],
          rows: [
            ['#define N 10;', 'int a[N];', 'int a[10;];（编译报错）', '#define N 10（不加分号）'],
            ['#define SQR(x) x*x', 'SQR(2+3)', '2+3*2+3 = 11', '#define SQR(x) ((x)*(x))'],
            ['#define ADD(a,b) (a)+(b)', 'ADD(1,2)*3', '(1)+(2)*3 = 7', '#define ADD(a,b) ((a)+(b))'],
            ['#define MUL (a,b) ((a)*(b))', 'MUL(2,3)', '(a,b) ((a)*(b))(2,3)（报错）', '#define MUL(a,b) ((a)*(b))（名与括号间无空格）']
          ]
        },
        traps: [
          '做宏展开选择题时，**一定要一字不差地手工写出原样替换后的完整表达式**，再按 C++ 运算符优先级计算，切忌脑补括号！',
          '预处理指令末尾不要加分号：`#define PI 3.14;` 在 `double s = PI * r * r;` 中会展开成 `3.14; * r * r;` 直接语法错。',
          '`#undef MAX` 只会取消 `MAX`，不会取消头文件保护宏（如 `_HEADER_H`），因此之后再次 `#include` 同一头文件不会恢复 `MAX`。',
          '现代 C++ 中，常量应优先使用 `const`/`constexpr`，带参逻辑应优先使用 `inline` 函数代替 `#define` 宏。'
        ],
        quickCheck: {
          prompt: '已知宏定义如下，执行 `cout << MUL(ADD(1, 2), 3 + 1);` 的输出结果是：',
          code: `#define ADD(a, b) a + b
#define MUL(a, b) a * b`,
          options: [
            { key: 'A', text: '12', isCode: true },
            { key: 'B', text: '8', isCode: true },
            { key: 'C', text: '10', isCode: true },
            { key: 'D', text: '9', isCode: true }
          ],
          answer: 'B',
          explanation:
            '先将实参展开：`ADD(1, 2)` 替换为 `1 + 2`，再整体代入 `MUL` 展开为 `1 + 2 * 3 + 1`。按乘法优先于加法计算：`1 + (2 * 3) + 1 = 1 + 6 + 1 = 8`。'
        }
      }
    ]
  };

  // =========================================================================
  // 第 5 章：章节过关练（19 题，总分 68 分）
  // =========================================================================
  var paperCh5 = {
    id: 'paper-ch5',
    chapterId: 'ch5',
    title: '第5章 函数和编译预处理 · 章节过关练',
    subtitle: '函数重载与 nullptr、特殊参数、递归调用栈、static 存储类别与多文件宏保护专项刷题',
    category: 'chapter_drill',
    year: 2026,
    durationMinutes: 50,
    totalScore: 68,
    badge: '第5章 · 19题 · 68分',
    note: '全面对标南理工期末第 5 章高频题型与新标准特性：含 10 道单选（含命令行参数、多文件头文件保护联动、nullptr 重载解析与 initializer_list）、2 道填空、3 道读程、2 道填程与 2 道编程题，全部通过 C++17 编译验证。',
    sections: [
      { key: 'single', title: '一、单项选择题', desc: '共 10 题，每题 2 分，共 20 分' },
      { key: 'fill', title: '二、填空题', desc: '共 2 题，每题 3 分，共 6 分' },
      { key: 'reading', title: '三、阅读程序', desc: '共 3 题，每题 5 分，共 15 分' },
      { key: 'complete', title: '四、完善程序', desc: '共 2 题（5 分 + 6 分），共 11 分' },
      { key: 'coding', title: '五、程序设计', desc: '共 2 题（8 分 + 8 分），共 16 分' }
    ]
  };

  var p5P1Refs = [
    {
      title: '标准 C++14 模块化参考答案',
      code: `#include <iostream>
using namespace std;

bool isPrime(int n) {
    if (n < 2) return false;
    for (int i = 2; i * i <= n; ++i) {
        if (n % i == 0) return false;
    }
    return true;
}

int reverseNum(int n) {
    int rev = 0;
    while (n > 0) {
        rev = rev * 10 + n % 10;
        n /= 10;
    }
    return rev;
}

int main() {
    int a, b;
    cin >> a >> b;
    int count = 0;
    for (int x = a; x <= b; ++x) {
        if (isPrime(x) && isPrime(reverseNum(x))) {
            if (count > 0) cout << ' ';
            cout << x;
            ++count;
        }
    }
    if (count == 0) cout << "None";
    cout << endl << count << endl;
    return 0;
}`
    }
  ];

  var p5P2Refs = [
    {
      title: '标准 C++14 递归实现（返回总步数）',
      code: `#include <iostream>
using namespace std;

int hanoi(int n, char from, char aux, char to) {
    if (n == 1) {
        cout << from << "->" << to << endl;
        return 1;
    }
    int steps = 0;
    steps += hanoi(n - 1, from, to, aux);
    cout << from << "->" << to << endl;
    steps += 1;
    steps += hanoi(n - 1, aux, from, to);
    return steps;
}

int main() {
    int n;
    cin >> n;
    int total = hanoi(n, 'A', 'B', 'C');
    cout << "Total: " << total << endl;
    return 0;
}`
    },
    {
      title: '参考解法 2（使用 static 局部计数器）',
      code: `#include <iostream>
using namespace std;

int moveDisks(int n, char from, char aux, char to) {
    static int cnt = 0;
    if (n == 0) return cnt;
    moveDisks(n - 1, from, to, aux);
    cout << from << "->" << to << endl;
    ++cnt;
    moveDisks(n - 1, aux, from, to);
    return cnt;
}

int main() {
    int n;
    cin >> n;
    int total = moveDisks(n, 'A', 'B', 'C');
    cout << "Total: " << total << endl;
    return 0;
}`
    }
  ];

  var questionsCh5 = [
    // ---- 一、单项选择题 (6题 × 2分 = 12分) ----
    {
      id: 'p5-s1',
      paperId: 'paper-ch5',
      sectionKey: 'single',
      number: 1,
      type: 'single',
      score: 2,
      difficulty: '基础',
      topic: '第5章 函数和编译预处理',
      tags: ['函数原型', '默认参数', '值传递'],
      prompt: '关于 C++ 函数的声明、定义与参数传递，下列说法**正确**的是：',
      options: [
        { key: 'A', text: '若函数原型中写有 `void f(int a, int b = 1);`，则函数定义处必须再次写出 `b = 1`' },
        { key: 'B', text: '默认实参必须从形参列表最右端开始连续设置，且原型声明中可省略形参名写成 `void f(int, int = 1);`' },
        { key: 'C', text: '标准 C++ 允许在 `main` 函数内部直接嵌套定义另一个普通函数' },
        { key: 'D', text: '按值传递时，修改形参的值会同步改变主调函数中对应实参的值' }
      ],
      answer: 'B',
      explanation:
        '• A 错：同一作用域内不能在声明和定义两处重复指定同一形参的默认值；\n• B 对：默认参数必须从右向左连续设置，原型声明中形参名可省略；\n• C 错：标准 C++ 只允许嵌套调用函数，不允许嵌套定义普通函数；\n• D 错：值传递仅拷贝实参副本，修改形参不影响实参。',
      pitfall: '区分“嵌套调用”（允许）与“嵌套定义”（标准 C++ 不允许）。'
    },
    {
      id: 'p5-s2',
      paperId: 'paper-ch5',
      sectionKey: 'single',
      number: 2,
      type: 'single',
      score: 2,
      difficulty: '基础',
      topic: '第5章 函数和编译预处理',
      tags: ['函数重载', '函数签名'],
      prompt: '在同一作用域中，下列哪组函数声明**不能**构成合法的函数重载？',
      options: [
        { key: 'A', text: 'int f(int a);  与  double f(double a);', isCode: true },
        { key: 'B', text: 'int f(int a);  与  int f(int a, int b);', isCode: true },
        { key: 'C', text: 'int f(int a, double b);  与  int f(double a, int b);', isCode: true },
        { key: 'D', text: 'int f(int a);  与  double f(int a);', isCode: true }
      ],
      answer: 'D',
      explanation:
        '函数重载要求参数个数、参数类型或类型顺序至少有一项不同。A 项参数类型不同、B 项参数个数不同、C 项参数类型顺序不同，均构成合法重载；D 项两个函数形参列表完全一致，仅返回值类型不同，**不能构成重载**，会引发编译错误。',
      pitfall: '牢记铁律：返回值类型不参与函数重载决议！'
    },
    {
      id: 'p5-s3',
      paperId: 'paper-ch5',
      sectionKey: 'single',
      number: 3,
      type: 'single',
      score: 2,
      difficulty: '基础',
      topic: '第5章 函数和编译预处理',
      tags: ['值传递', '作用域屏蔽', '::运算符'],
      prompt: '以下程序的输出结果是：',
      code: `#include <iostream>
using namespace std;
int g = 5;
void calc(int g) {
    g += 10;
    ::g += 2;
}
int main() {
    int a = 3;
    calc(a);
    cout << a << " " << g;
    return 0;
}`,
      options: [
        { key: 'A', text: '13 7', isCode: true },
        { key: 'B', text: '3 7', isCode: true },
        { key: 'C', text: '3 17', isCode: true },
        { key: 'D', text: '13 17', isCode: true }
      ],
      answer: 'B',
      explanation:
        '1. `calc(a)` 按值传递，将 `3` 拷贝给形参 `g`，因此 `a` 的值始终为 `3`。\n2. 在 `calc` 内部，形参 `g` 屏蔽了全局变量 `g`，所以 `g += 10` 只改变形参（变为 `13`），不影响全局变量。\n3. `::g += 2` 通过全局作用域解析符 `::` 修改了全局变量 `g`（从 `5` 变为 `7`）。\n4. 最终输出 `3 7`。',
      pitfall: '不要把 `g += 10` 错算到全局变量 `g` 上，形参同名时必须带 `::` 才能访问全局。'
    },
    {
      id: 'p5-s4',
      paperId: 'paper-ch5',
      sectionKey: 'single',
      number: 4,
      type: 'single',
      score: 2,
      difficulty: '中等',
      topic: '第5章 函数和编译预处理',
      tags: ['constexpr', 'inline', '尾随返回类型'],
      prompt: '对于下面两段符合 C++14 标准的函数定义，说法**正确**的是：',
      code: `constexpr int cube(int x) { return x * x * x; }
auto add(int a, double b) -> double { return a + b; }`,
      options: [
        { key: 'A', text: '`int arr[cube(3)];` 在标准 C++14 中合法，因为 `cube(3)` 是编译期常量表达式 27' },
        { key: 'B', text: '若变量 `n` 由 `cin >> n;` 读入，则调用 `cube(n)` 会导致编译错误' },
        { key: 'C', text: '`add` 函数的返回值类型被推导为 `int`' },
        { key: 'D', text: '只要加上 `inline` 关键字，任何递归函数都会被编译器强制完全展开' }
      ],
      answer: 'A',
      explanation:
        '• A 对：`cube(3)` 实参为编译期常量，因此可在编译期求出常量 `27`，合法用作数组维度；\n• B 错：`constexpr` 函数传入运行期变量时退化为普通函数正常调用；\n• C 错：尾随返回类型 `-> double` 明确指定 `add` 返回 `double`；\n• D 错：`inline` 只是对编译器的内联建议而非强制命令。'
    },
    {
      id: 'p5-s5',
      paperId: 'paper-ch5',
      sectionKey: 'single',
      number: 5,
      type: 'single',
      score: 2,
      difficulty: '中等',
      topic: '第5章 函数和编译预处理',
      tags: ['有参宏', '纯文本替换', '运算符优先级'],
      prompt: '以下程序的输出结果是：',
      code: `#include <iostream>
using namespace std;
#define DOUBLE(x) x + x
#define K 3
int main() {
    cout << K * DOUBLE(2 + 1) * 2;
    return 0;
}`,
      options: [
        { key: 'A', text: '36', isCode: true },
        { key: 'B', text: '11', isCode: true },
        { key: 'C', text: '18', isCode: true },
        { key: 'D', text: '15', isCode: true }
      ],
      answer: 'B',
      explanation:
        '宏展开是纯文本替换，不自动补任何括号！\n`K * DOUBLE(2 + 1) * 2` 原样展开为：\n`3 * 2 + 1 + 2 + 1 * 2`\n按乘法优先于加法计算：\n`(3 * 2) + 1 + 2 + (1 * 2) = 6 + 1 + 2 + 2 = 11`。',
      pitfall: '必须把 `DOUBLE(2 + 1)` 严格写成 `2 + 1 + 2 + 1` 再嵌回原表达式，切勿手滑先算出 `2 + 1 = 3`！'
    },
    {
      id: 'p5-s6',
      paperId: 'paper-ch5',
      sectionKey: 'single',
      number: 6,
      type: 'single',
      score: 2,
      difficulty: '中等',
      topic: '第5章 函数和编译预处理',
      tags: ['头文件保护', '#ifndef', '#undef'],
      prompt: '有两个文件 `config.h` 和 `main.cpp`，代码如下，程序的编译与运行结果是：',
      code: `// file: config.h
#ifndef CONFIG_H
#define CONFIG_H
#define LIMIT 50
#endif

// file: main.cpp
#include "config.h"
#undef LIMIT
#include "config.h"
#ifndef LIMIT
#define LIMIT 80
#endif
#include <iostream>
int main() {
    std::cout << LIMIT;
    return 0;
}`,
      options: [
        { key: 'A', text: '50', isCode: true },
        { key: 'B', text: '80', isCode: true },
        { key: 'C', text: '编译错误，LIMIT 未定义' },
        { key: 'D', text: '编译错误，重复包含 config.h' }
      ],
      answer: 'B',
      explanation:
        '1. 第一次 `#include "config.h"` 定义了保护宏 `CONFIG_H` 和 `LIMIT`（50）。\n2. `#undef LIMIT` 仅取消了 `LIMIT`，保护宏 `CONFIG_H` 仍然处于已定义状态。\n3. 第二次 `#include "config.h"` 时，`#ifndef CONFIG_H` 为假，整个头文件被跳过，故 `LIMIT` 仍未定义。\n4. 紧接着的 `#ifndef LIMIT` 为真，执行 `#define LIMIT 80`，最终输出 `80`。',
      pitfall: '理解头文件保护宏与内部业务宏是相互独立的两个宏名！'
    },
    {
      id: 'p5-s7',
      paperId: 'paper-ch5',
      sectionKey: 'single',
      number: 7,
      type: 'single',
      score: 2,
      difficulty: '基础',
      topic: '第5章 函数和编译预处理',
      tags: ['main命令行参数', 'argc', 'argv'],
      prompt: '某 C++ 程序的主函数定义为 `int main(int argc, char* argv[])`。在终端输入命令 `./calc -m 16 data.txt` 运行该程序时，下列说法**错误**的是：',
      options: [
        { key: 'A', text: '`argc` 的值为 `4`' },
        { key: 'B', text: '`argv[0]` 指向表示程序名的 C 风格字符串 `"./calc"`' },
        { key: 'C', text: '`argv[2]` 的类型是 `int`，可直接当作整数 `16` 参与算术运算' },
        { key: 'D', text: '标准 C++ 保证 `argv[argc]`（即 `argv[4]`）为空指针 `nullptr`' }
      ],
      answer: 'C',
      explanation:
        '• A 对：命令行参数共有 4 项（`./calc`、`-m`、`16`、`data.txt`），含程序名本身故 `argc == 4`；\n• B 对：`argv[0]` 为程序名；\n• C 错：`argv` 的所有元素类型均为 `char*`（C 风格字符串），`argv[2]` 指向字符串 `"16"` 而非整数，必须调用 `std::stoi(argv[2])` 或 `atoi(argv[2])` 转换后才能按整数计算；\n• D 对：C++ 标准明确规定 `argv[argc]` 为空指针。',
      pitfall: '牢记两点：`argc` 包含程序名 `argv[0]`；所有 `argv[i]` 都是字符串而非数字！'
    },
    {
      id: 'p5-s8',
      paperId: 'paper-ch5',
      sectionKey: 'single',
      number: 8,
      type: 'single',
      score: 2,
      difficulty: '中等',
      topic: '第5章 函数和编译预处理',
      tags: ['头文件保护', '#ifndef', '#undef', '多次包含'],
      prompt: '有两个文件 `util.h` 和 `main.cpp`，代码如下，程序的编译与运行结果是：',
      code: `// file: util.h
#ifndef UTIL_H
#define UTIL_H
#define STEP 10
#endif

// file: main.cpp
#include "util.h"
#undef STEP
#define STEP 25
#include "util.h"
#undef UTIL_H
#undef STEP
#include "util.h"
#include <iostream>
int main() {
    std::cout << STEP;
    return 0;
}`,
      options: [
        { key: 'A', text: '10', isCode: true },
        { key: 'B', text: '25', isCode: true },
        { key: 'C', text: '编译错误，STEP 重复定义' },
        { key: 'D', text: '编译错误，STEP 未定义' }
      ],
      answer: 'A',
      explanation:
        '按预处理从上到下顺序追踪：\n1. 第 1 次 `#include "util.h"`：定义保护宏 `UTIL_H` 和 `STEP = 10`。\n2. `#undef STEP` + `#define STEP 25`：此时 `STEP = 25`，`UTIL_H` 仍已定义。\n3. 第 2 次 `#include "util.h"`：`#ifndef UTIL_H` 为假，整份头文件被跳过，`STEP` 保持 `25`。\n4. `#undef UTIL_H` 与 `#undef STEP` 同时取消了保护宏和 `STEP`！\n5. 第 3 次 `#include "util.h"`：`#ifndef UTIL_H` 重新为真，头文件再次展开生效，定义 `UTIL_H` 并将 `STEP` 设为 `10`。故输出 `10`。',
      pitfall: '对比第 6 题与第 8 题：未 `#undef` 保护宏时二次 `#include` 被忽略；一旦 `#undef` 保护宏，再次 `#include` 就会重新生效！'
    },
    {
      id: 'p5-s9',
      paperId: 'paper-ch5',
      sectionKey: 'single',
      number: 9,
      type: 'single',
      score: 2,
      difficulty: '基础',
      topic: '第5章 函数和编译预处理',
      tags: ['nullptr', '函数重载', 'C++11新标准'],
      prompt: '以下符合 C++11/17 标准的程序运行后，输出结果为：',
      code: `#include <iostream>
using namespace std;

void check(int x)  { cout << "int"; }
void check(int* p) { cout << "ptr"; }

int main() {
    check(0);
    cout << " ";
    check(nullptr);
    return 0;
}`,
      options: [
        { key: 'A', text: 'ptr ptr', isCode: true },
        { key: 'B', text: 'int ptr', isCode: true },
        { key: 'C', text: 'int int', isCode: true },
        { key: 'D', text: '编译错误，check(nullptr) 产生二义性' }
      ],
      answer: 'B',
      explanation:
        '1. 字面量 `0` 的类型为 `int`，因此 `check(0)` 精确匹配 `void check(int)`，输出 `int`。\n2. `nullptr` 是 C++11 引入的空指针字面量（类型 `std::nullptr_t`），可隐式转换为任意指针类型但**不能隐式转换为 `int`**，因此 `check(nullptr)` 唯一精确匹配 `void check(int*)`，输出 `ptr`。\n3. 最终输出 `int ptr`。',
      pitfall: '对比传统 `NULL`：在部分编译器中 `NULL` 展开为 `0`（意外命中 `check(int)`），在另一些编译器中展开为 `0L`（触发二义性报错），因此现代 C++ 传空指针务必使用 `nullptr`。'
    },
    {
      id: 'p5-s10',
      paperId: 'paper-ch5',
      sectionKey: 'single',
      number: 10,
      type: 'single',
      score: 2,
      difficulty: '基础',
      topic: '第5章 函数和编译预处理',
      tags: ['initializer_list', '特殊参数', 'C++11新标准'],
      prompt: '阅读以下使用 `std::initializer_list` 的程序，其输出结果为：',
      code: `#include <iostream>
#include <initializer_list>
using namespace std;

int sumList(initializer_list<int> nums) {
    int total = 0;
    for (int x : nums) total += x;
    return total + static_cast<int>(nums.size());
}

int main() {
    cout << sumList({2, 4, 6}) << " " << sumList({}) << endl;
    return 0;
}`,
      options: [
        { key: 'A', text: '12 0', isCode: true },
        { key: 'B', text: '15 0', isCode: true },
        { key: 'C', text: '15 1', isCode: true },
        { key: 'D', text: '编译错误，不能传入空列表 {}' }
      ],
      answer: 'B',
      explanation:
        '• `sumList({2, 4, 6})`：`total = 2 + 4 + 6 = 12`，`nums.size() = 3`，返回 `12 + 3 = 15`；\n• `sumList({})`：允许传入空初始化列表，`total = 0`，`nums.size() = 0`，返回 `0`。\n因此输出 `15 0`。',
      pitfall: '注意 `std::initializer_list<T>` 内部元素恒为只读 `const T`，不能通过引用修改其元素值。'
    },

    // ---- 二、填空题 (2题 × 3分 = 6分) ----
    {
      id: 'p5-f1',
      paperId: 'paper-ch5',
      sectionKey: 'fill',
      number: 1,
      type: 'fill',
      score: 3,
      difficulty: '基础',
      topic: '第5章 函数和编译预处理',
      tags: ['static', '静态局部变量', '生存期'],
      prompt:
        '阅读下列程序，循环依次输出的 3 个整数分别为 {{BLANK_1}}、{{BLANK_2}}、{{BLANK_3}}。',
      code: `#include <iostream>
using namespace std;
int counter(int step) {
    int a = 1;
    static int b = 1;
    a += step;
    b += step;
    return a + b;
}
int main() {
    for (int i = 1; i <= 3; i++)
        cout << counter(i) << " ";
    return 0;
}`,
      blanks: [
        { label: '第 1 个输出值', accepted: ['4'], mode: 'number' },
        { label: '第 2 个输出值', accepted: ['7'], mode: 'number' },
        { label: '第 3 个输出值', accepted: ['11'], mode: 'number' }
      ],
      explanation:
        '普通局部变量 `a` 每次进入都重新初始化为 `1`，而静态局部变量 `b` 只在首次进入时初始化为 `1`：\n• `i = 1`：`a = 1 + 1 = 2`，`b = 1 + 1 = 2`，返回 `4`；\n• `i = 2`：`a = 1 + 2 = 3`，`b = 2 + 2 = 4`，返回 `7`；\n• `i = 3`：`a = 1 + 3 = 4`，`b = 4 + 3 = 7`，返回 `11`。'
    },
    {
      id: 'p5-f2',
      paperId: 'paper-ch5',
      sectionKey: 'fill',
      number: 2,
      type: 'fill',
      score: 3,
      difficulty: '中等',
      topic: '第5章 函数和编译预处理',
      tags: ['宏展开', '双括号原则', '整数除法'],
      prompt:
        '以下程序运行后输出结果为 {{BLANK_1}}；为彻底消除宏展开优先级错误，应将 `#define SQ(x)` 后的替换体修改为 {{BLANK_2}}。',
      code: `#include <iostream>
using namespace std;
#define SQ(x) x * x
int main() {
    int a = 3, b = 1;
    cout << 100 / SQ(a + b);
    return 0;
}`,
      blanks: [
        { label: '当前程序输出结果', accepted: ['37'], mode: 'number' },
        {
          label: '安全宏替换体（不含 #define SQ(x)）',
          accepted: ['((x)*(x))', '((x) * (x))'],
          mode: 'cpp_expr'
        }
      ],
      explanation:
        '1. `100 / SQ(a + b)` 原样展开为 `100 / a + b * a + b`，代入 `a = 3, b = 1` 得 `100 / 3 + 1 * 3 + 1`。\n2. 整数除法 `100 / 3 = 33`，故 `33 + 3 + 1 = 37`。\n3. 遵循“双括号原则”，形参外与整体外均需加括号，改为 `((x)*(x))` 后展开为 `100 / ((a + b) * (a + b)) = 100 / 16 = 6`。',
      pitfall: '若只给形参加括号写成 `(x)*(x)`，则 `100 / (a + b) * (a + b)` 仍会因同级从左到右结合算成 `(100 / 4) * 4 = 100`，外层大括号同样不能少！'
    },

    // ---- 三、阅读程序 (3题 × 5分 = 15分) ----
    {
      id: 'p5-r1',
      paperId: 'paper-ch5',
      sectionKey: 'reading',
      number: 1,
      type: 'reading',
      score: 5,
      difficulty: '基础',
      topic: '第5章 函数和编译预处理',
      tags: ['递归', '分支递推', '调用栈'],
      prompt: '阅读以下程序，写出运行后的输出：第 1 行为 {{BLANK_1}}，第 2 行为 {{BLANK_2}}。',
      code: `#include <iostream>
using namespace std;

int f(int n) {
    if (n <= 1) return 1;
    if (n % 2 == 0)
        return f(n / 2) + 2;
    else
        return f(n - 1) * 2;
}

int main() {
    cout << f(5) << endl;
    cout << f(6) << endl;
    return 0;
}`,
      blanks: [
        { label: '第 1 行输出', accepted: ['10'], mode: 'exact_trim' },
        { label: '第 2 行输出', accepted: ['8'], mode: 'exact_trim' }
      ],
      explanation:
        '逐层展开递推：\n• 计算 `f(5)`：\n  `f(5)`（奇）= `f(4) * 2`\n  `f(4)`（偶）= `f(2) + 2`\n  `f(2)`（偶）= `f(1) + 2 = 1 + 2 = 3`\n  回代得 `f(4) = 3 + 2 = 5`，`f(5) = 5 * 2 = 10`。\n• 计算 `f(6)`：\n  `f(6)`（偶）= `f(3) + 2`\n  `f(3)`（奇）= `f(2) * 2 = 3 * 2 = 6`\n  回代得 `f(6) = 6 + 2 = 8`。'
    },
    {
      id: 'p5-r2',
      paperId: 'paper-ch5',
      sectionKey: 'reading',
      number: 2,
      type: 'reading',
      score: 5,
      difficulty: '中等',
      topic: '第5章 函数和编译预处理',
      tags: ['递归树', 'static计数器', '全局变量'],
      prompt:
        '阅读以下程序，写出运行后的输出：第 1 行为 {{BLANK_1}}，第 2 行为 {{BLANK_2}}，第 3 行为 {{BLANK_3}}。',
      code: `#include <iostream>
using namespace std;

int calls = 0;

int fib(int n) {
    static int hit = 0;
    calls++;
    if (n <= 2) {
        hit++;
        return 1;
    }
    int a = fib(n - 1);
    int b = fib(n - 2);
    int res = a + b;
    if (n == 4) cout << hit << endl;
    return res;
}

int main() {
    cout << fib(5) << endl;
    cout << calls << endl;
    return 0;
}`,
      blanks: [
        { label: '第 1 行输出（fib(4) 结束时的 hit）', accepted: ['3'], mode: 'exact_trim' },
        { label: '第 2 行输出（fib(5) 返回值）', accepted: ['5'], mode: 'exact_trim' },
        { label: '第 3 行输出（总调用次数 calls）', accepted: ['9'], mode: 'exact_trim' }
      ],
      explanation:
        '绘制 `fib(5)` 的递归调用树（按先左子树 `n-1` 后右子树 `n-2` 顺序）：\n1. `fib(5)` (`calls=1`) 先调用左子树 `fib(4)` (`calls=2`)：\n   - `fib(4)` 调 `fib(3)` (`calls=3`) → 调 `fib(2)` (`calls=4, hit=1`) 与 `fib(1)` (`calls=5, hit=2`)，返回 `2`；\n   - `fib(4)` 调 `fib(2)` (`calls=6, hit=3`)，返回 `1`；\n   - `fib(4)` 算出 `res = 3`，满足 `n == 4`，**首先输出第 1 行 `3`**，返回 `3`。\n2. `fib(5)` 再调右子树 `fib(3)` (`calls=7`) → 调 `fib(2)` (`calls=8, hit=4`) 与 `fib(1)` (`calls=9, hit=5`)，返回 `2`。\n3. `fib(5)` 返回 `3 + 2 = 5`，`main` 输出第 2 行 `5`，随后输出第 3 行总调用次数 `calls = 9`。',
      pitfall: '注意输出顺序！`fib(4)` 内部的 `cout << hit` 在 `fib(5)` 返回之前就已执行，所以 `3` 在第 1 行而非第 2 行。'
    },
    {
      id: 'p5-r3',
      paperId: 'paper-ch5',
      sectionKey: 'reading',
      number: 3,
      type: 'reading',
      score: 5,
      difficulty: '中等',
      topic: '第5章 函数和编译预处理',
      tags: ['嵌套宏展开', '运算符优先级', '默认参数'],
      prompt: '阅读以下程序，写出运行后的输出：第 1 行为 {{BLANK_1}}，第 2 行为 {{BLANK_2}}。',
      code: `#include <iostream>
using namespace std;

#define F(x, y) x + y * 2
#define G(x) F(x, x + 1)

int calc(int a, int b = 4) {
    return a * b;
}

int main() {
    int m = 2;
    cout << G(m + 1) << endl;
    cout << calc(F(1, 2)) << endl;
    return 0;
}`,
      blanks: [
        { label: '第 1 行输出', accepted: ['8'], mode: 'exact_trim' },
        { label: '第 2 行输出', accepted: ['20'], mode: 'exact_trim' }
      ],
      explanation:
        '1. 第 1 行展开 `G(m + 1)`：\n   `G(m + 1)` → `F(m + 1, m + 1 + 1)` → `m + 1 + m + 1 + 1 * 2`。\n   代入 `m = 2`：`2 + 1 + 2 + 1 + (1 * 2) = 8`。\n2. 第 2 行展开 `calc(F(1, 2))`：\n   `F(1, 2)` → `1 + 2 * 2 = 5`；\n   调用 `calc(5)` 使用默认参数 `b = 4`，返回 `5 * 4 = 20`。',
      pitfall: '嵌套宏 `G(m + 1)` 展开成 `F(m + 1, m + 1 + 1)` 时，只有最末尾的 `1` 与 `* 2` 相乘，千万别误算成 `(m + 1 + 1) * 2`！'
    },

    // ---- 四、完善程序 (2题，5分 + 6分 = 11分) ----
    {
      id: 'p5-c1',
      paperId: 'paper-ch5',
      sectionKey: 'complete',
      number: 1,
      type: 'complete',
      score: 5,
      difficulty: '基础',
      topic: '第5章 函数和编译预处理',
      tags: ['欧几里得算法', '递归', 'GCD与LCM'],
      prompt:
        '补全下面的递归函数 `gcd(int a, int b)`，利用欧几里得辗转相除法求两个正整数的最大公约数，并进而计算最小公倍数。\n输入样例：`12 18`\n输出样例：`6 36`',
      code: `#include <iostream>
using namespace std;

int gcd(int a, int b) {
    if ({{BLANK_1}}) return a;
    return {{BLANK_2}};
}

int lcm(int a, int b) {
    return a / gcd(a, b) * b;
}

int main() {
    int x, y;
    cin >> x >> y;
    cout << gcd(x, y) << " " << lcm(x, y) << endl;
    return 0;
}`,
      blanks: [
        {
          label: '填空 1（递归终止条件）',
          accepted: ['b == 0', '0 == b', '!b'],
          mode: 'cpp_expr'
        },
        {
          label: '填空 2（辗转相除递归调用）',
          accepted: ['gcd(b, a % b)'],
          mode: 'cpp_expr'
        }
      ],
      explanation:
        '欧几里得算法核心性质：`gcd(a, b) = gcd(b, a % b)`，当余数 `b == 0` 时，当前的 `a` 即为最大公约数。另外 `lcm` 写作 `a / gcd(a, b) * b`（先除后乘）可有效防止 `a * b` 中间结果整型溢出。'
    },
    {
      id: 'p5-c2',
      paperId: 'paper-ch5',
      sectionKey: 'complete',
      number: 2,
      type: 'complete',
      score: 6,
      difficulty: '中等',
      topic: '第5章 函数和编译预处理',
      tags: ['递归', '进制转换', '归来输出'],
      prompt:
        '补全下面的递归函数 `printBase(int n, int base)`，将非负十进制整数 `n` 转换为 `base` 进制（`2 <= base <= 16`）并输出（10~15 用大写字母 `A~F` 表示）。\n输入样例：`26 16`\n输出样例：`1A`',
      code: `#include <iostream>
using namespace std;

void printBase(int n, int base) {
    if ({{BLANK_1}}) {
        printBase({{BLANK_2}}, base);
    }
    int rem = n % base;
    if (rem < 10)
        cout << rem;
    else
        cout << char({{BLANK_3}});
}

int main() {
    int n, base;
    cin >> n >> base;
    printBase(n, base);
    cout << endl;
    return 0;
}`,
      blanks: [
        {
          label: '填空 1（是否还有更高位需递归）',
          accepted: ['n >= base', 'n / base != 0', 'n / base > 0', 'n / base'],
          mode: 'cpp_expr'
        },
        {
          label: '填空 2（传递给下一层的高位商）',
          accepted: ['n / base'],
          mode: 'cpp_expr'
        },
        {
          label: '填空 3（将 10~15 转为字符 A~F）',
          accepted: [
            "'A' + rem - 10",
            "rem - 10 + 'A'",
            "'A' + (rem - 10)",
            'rem + 55',
            '55 + rem'
          ],
          mode: 'cpp_expr'
        }
      ],
      explanation:
        '• 填空 1：当 `n >= base`（等价于 `n / base > 0`）时说明还有更高位，需要先递归处理高位；写成 `n >= base` 还能自然兼容 `n == 0` 输出 `0`。\n• 填空 2：高位商为 `n / base`。\n• 填空 3：当余数 `rem` 在 `10~15` 时，对应字符 ASCII 码为 `\'A\' + rem - 10`（强制转 `char` 避免输出整数）。',
      pitfall: '注意 `cout << \'A\' + rem - 10` 会发生整型提升直接打印数字 65~70，因此代码外层必须套 `char(...)`！'
    },

    // ---- 五、程序设计 (2题，8分 + 8分 = 16分) ----
    {
      id: 'p5-p1',
      paperId: 'paper-ch5',
      sectionKey: 'coding',
      number: 1,
      type: 'coding',
      score: 8,
      difficulty: '基础',
      topic: '第5章 函数和编译预处理',
      tags: ['模块化编程', '素数判定', '数字逆序'],
      prompt:
        '如果一个正整数本身是素数，且将其十进制各位数字逆序后得到的新数仍然是素数（例如 `13` 与 `31` 都是素数，`11` 逆序后仍为 `11` 也是素数），则称其为**绝对素数**。\n请采用函数模块化思想，分别编写 `bool isPrime(int n)` 和 `int reverseNum(int n)` 函数，求出闭区间 `[a, b]` 内的所有绝对素数及其个数。',
      inputFormat: '一行输入两个正整数 a 和 b（2 <= a <= b <= 10000）。',
      outputFormat:
        '第一行按升序输出区间 [a, b] 内所有绝对素数，相邻两数用一个空格分隔（行末无多余空格）；若不存在任何绝对素数，则第一行输出 `None`。\n第二行输出绝对素数的总个数。',
      samples: [
        { input: '10 35', output: '11 13 17 31\n4', hint: '19 逆序为 91=7×13，不是绝对素数' },
        { input: '20 30', output: 'None\n0' }
      ],
      starterCode: `#include <iostream>
using namespace std;

bool isPrime(int n) {
    // 判断 n 是否为素数
}

int reverseNum(int n) {
    // 返回 n 各位逆序后的整数
}

int main() {
    int a, b;
    cin >> a >> b;
    // 遍历 [a, b] 调用上述函数并按要求输出
    return 0;
}`,
      referenceAnswers: p5P1Refs,
      referenceSolutions: p5P1Refs,
      rubric: [
        '正确实现 isPrime(int n)，处理 n < 2 边界并循环检查到 i * i <= n',
        '正确实现 reverseNum(int n)，利用 % 10 与 / 10 构造逆序整数',
        '在 main 中遍历 [a, b] 判断 isPrime(x) && isPrime(reverseNum(x))',
        '输出格式准确：空格分隔无多余尾空格，个数为 0 时输出 None，第二行输出总个数'
      ],
      explanation:
        '将问题拆分为两个职责单一的纯函数：`isPrime` 负责素数判定，`reverseNum` 负责十进制反转。主函数按顺序遍历区间并利用 `count > 0` 控制前置空格，即可避免行末多余空格。',
      pitfall: '注意 `isPrime` 中循环条件写成 `i * i <= n`（不要漏掉等号，否则完全平方数如 `9`、`25` 会被误判为素数）。'
    },
    {
      id: 'p5-p2',
      paperId: 'paper-ch5',
      sectionKey: 'coding',
      number: 2,
      type: 'coding',
      score: 8,
      difficulty: '中等',
      topic: '第5章 函数和编译预处理',
      tags: ['递归', '汉诺塔', '分治思想'],
      prompt:
        '编写递归程序求解经典**汉诺塔（Hanoi）问题**：有三根柱子 `A`、`B`、`C`，初始时 `A` 柱上从上到下按从小到大顺序摞着 `n` 个圆盘。要求将全部圆盘借助 `B` 柱移动到 `C` 柱，每次只能移动最顶端的 1 个圆盘，且任何时候大盘不能压在小盘之上。\n请输出每一步的移动路径，并在最后一行输出总移动步数。',
      inputFormat: '输入一个正整数 n（1 <= n <= 10）。',
      outputFormat:
        '前 2^n - 1 行，每行按 `起点->终点` 的格式输出一步移动（如 `A->C`）；\n最后一行输出 `Total: X`，其中 `X` 为总移动步数。',
      samples: [
        { input: '2', output: 'A->B\nA->C\nB->C\nTotal: 3' },
        { input: '1', output: 'A->C\nTotal: 1' }
      ],
      starterCode: `#include <iostream>
using namespace std;

int hanoi(int n, char from, char aux, char to) {
    // 将 n 个盘子从 from 借助 aux 移动到 to，返回移动总步数
}

int main() {
    int n;
    cin >> n;
    int total = hanoi(n, 'A', 'B', 'C');
    cout << "Total: " << total << endl;
    return 0;
}`,
      referenceAnswers: p5P2Refs,
      referenceSolutions: p5P2Refs,
      rubric: [
        '正确设置递归出口（n == 1 直接输出 from->to 并返回 1，或 n == 0 返回 0）',
        '三步递归顺序完全正确：n-1 个 from->aux（借 to）、最大盘 from->to、n-1 个 aux->to（借 from）',
        '正确统计总步数（通过返回值累加或 static 计数）',
        '输出格式严格匹配 `A->C` 与 `Total: X`'
      ],
      explanation:
        '汉诺塔将 `n` 盘问题分解为 3 步：① 递归将上面 `n - 1` 个盘子从 `from` 移到 `aux`（借助 `to`）；② 将最底层最大盘直接从 `from` 移到 `to`；③ 递归将 `aux` 上的 `n - 1` 个盘子移到 `to`（借助 `from`）。总步数满足 $T(n) = 2T(n-1) + 1 = 2^n - 1$。',
      pitfall: '切勿把三根柱子形参 `from, aux, to` 的位置传反！第一次递归目标是 `aux`，第二次递归起点是 `aux`。'
    }
  ];

  // =========================================================================
  // 第 6 章：数组与字符串 — 教材精讲
  // =========================================================================
  var ch6 = {
    id: 'ch6',
    number: 6,
    title: '第6章 数组与字符串',
    subtitle: '一维/二维数组内存布局、数组传参退化、经典排序查找、C++11 容器与字符串处理',
    topic: '第6章 数组与字符串',
    paperId: 'paper-ch6',
    examWeight: '核心必考（期末约占 22%~26%）',
    estimatedMinutes: 50,
    summary:
      '数组与字符串是期末卷面占比最高、编程题出现最频繁的核心章节。本章精讲全面覆盖一维/二维数组初始化与行主序存储、数组形参退化与列宽必写、冒泡/选择排序与二分查找、C++11 新标准容器 vector/map 入门，以及字符数组转义字符长度、strlen/sizeof 对比、std::string 与 getline 换行符陷阱。',
    objectives: [
      '掌握一维数组的编译期定长规则、部分初始化自动清零机制与 sizeof 求长度公式',
      '理解二维数组按行主序（Row-Major）连续存储，牢记“可省第一维、必写第二维”规则',
      '理解数组作为函数参数时的退化机制与修改原数组效应，避免在函数内误用 sizeof(形参)',
      '熟练默写冒泡排序、选择排序、闭区间二分查找与方阵原地转置算法',
      '掌握 C++11 新标准容器 std::vector 与 std::map 的基础声明、增查遍历与频次统计',
      '准确计算含转义字符与 \\0 的 strlen/sizeof，熟练使用 <cstring>、std::string 并避开 getline 换行符陷阱'
    ],
    sections: [
      {
        id: 'ch6-s1',
        sectionNo: '6.1',
        title: '一维数组的定义、初始化与 sizeof 运算',
        importance: '必考',
        summary:
          '数组是相同类型元素的连续内存集合，支持 O(1) 随机下标访问。标准 C++ 要求原生数组长度为编译期常量；部分初始化会自动将剩余元素清零，而未初始化的局部数组包含随机垃圾值。',
        keyPoints: [
          '标准 C++14 规定原生数组大小必须是**编译期常量表达式**（如 `const int N = 100;` 或 `constexpr int N = 100;`），不要依赖非标准变长数组 `int a[n];`。',
          '下标范围严格为 `0` 到 `N - 1`，C++ 不做数组越界检查，访问 `a[N]` 或 `a[-1]` 属于未定义行为（UB）。',
          '**初始化规律**：① 提供完整初值时可省略长度 `int a[] = {1, 2, 3};`；② **部分初始化**（如 `int a[5] = {1, 2};` 或全零写法 `int a[5] = {};`）会自动把未显式给出的元素置为 `0`；③ 完全不初始化的局部数组元素值随机。',
          '原生数组**不支持整体赋值**（`b = a;` 非法），也**不支持用 `==` 直接比较内容**（比较的是首地址），必须逐元素循环操作。',
          '在定义数组的同一作用域内，元素个数可用 `sizeof(a) / sizeof(a[0])` 精确求得（`sizeof(a)` 返回整个数组占用的总字节数）。'
        ],
        code: `#include <iostream>
using namespace std;

int main() {
    constexpr int N = 5;
    int a[N] = {2, 4};        // 部分初始化：实际内容为 {2, 4, 0, 0, 0}
    int b[] = {10, 20, 30};   // 自动推导长度为 3
    int zeros[N] = {};        // C++11/14 统一全清零写法

    int lenB = sizeof(b) / sizeof(b[0]); // 12 / 4 = 3（假设 sizeof(int)==4）
    cout << "sizeof(a)=" << sizeof(a) << ", a[3]=" << a[3] << endl;
    cout << "lenB=" << lenB << ", zeros[4]=" << zeros[4] << endl;

    // C++11 范围 for 遍历（只读遍历）
    for (int x : b) cout << x << " ";
    cout << endl;
    return 0;
}`,
        codeCaption: '一维数组的编译期定长、部分初始化清零与 sizeof 计算',
        table: {
          headers: ['局部数组定义写法', '数组长度', '各元素内存内容'],
          rows: [
            ['int a[4];', '4', '随机垃圾值（未初始化）'],
            ['int a[4] = {}; 或 {0};', '4', '0, 0, 0, 0（全清零）'],
            ['int a[4] = {1};', '4', '1, 0, 0, 0（注意：不是全为 1！）'],
            ['int a[] = {3, 6, 9};', '3', '3, 6, 9（由初值个数决定）']
          ]
        },
        traps: [
          '`int a[5] = {1};` 只把 `a[0]` 设为 `1`，后面 4 个元素全是 `0`，绝不是把所有元素都设为 `1`！',
          '循环遍历长度为 `n` 的数组时，条件应为 `i < n` 而非 `i <= n`，否则 `a[n]` 越界。',
          '不要用 `b = a;` 企图复制数组，数组名是不可修改的地址常量。'
        ],
        quickCheck: {
          prompt: '在 `sizeof(int) == 4` 的环境中，执行 `int a[5] = {2, 4};` 后，`sizeof(a)` 与 `a[3]` 的值分别为：',
          options: [
            { key: 'A', text: '5 和 0', isCode: false },
            { key: 'B', text: '20 和 0', isCode: false },
            { key: 'C', text: '20 和 随机值', isCode: false },
            { key: 'D', text: '8 和 0', isCode: false }
          ],
          answer: 'B',
          explanation:
            '数组 `a` 有 5 个 `int` 元素，总字节数 `sizeof(a) = 5 * 4 = 20`；因为使用了列表部分初始化，未显式赋值的 `a[2]`、`a[3]`、`a[4]` 全部自动初始化为 `0`。'
        }
      },
      {
        id: 'ch6-s2',
        sectionNo: '6.2',
        title: '二维数组：按行主序存储、省略第一维与 5 种地址等价形式',
        importance: '必考',
        summary:
          '二维数组逻辑上是矩阵表格，在物理内存中严格按照**行主序（Row-Major）**拉平为一段连续空间。初始化二维数组时可以省略行数（第一维），但**绝不能省略列数（第二维）**；同时必须精准区分行地址与元素地址的 5 种等价表示。',
        keyPoints: [
          '内存布局：`T a[M][N]` 先依次存放第 0 行的 `N` 个元素，再存第 1 行的 `N` 个元素…… 元素 `a[i][j]` 相对首元素的偏移量为 `i * N + j`。',
          '初始化方式：① 按行分组初始化 `int a[2][3] = {{1, 2}, {3}};`（每行不足处自动补 `0`）；② 平铺顺序初始化 `int a[2][3] = {1, 2, 3, 4};`（依次填满第 0 行再填第 1 行，不足补 `0`）。',
          '**维度省略铁律**：提供初值列表时，**第一维（行数）可以省略**，编译器自动向上取整推导行数；但**第二维（列数）必须显式写出**，否则无法确定每行跨度。',
          '**南理工高频考点 — 二维数组元素 `a[i][j]` 地址的 5 种等价形式**（设 `int a[M][N];`）：① `&a[i][j]`；② `a[i] + j`；③ `*(a + i) + j`；④ `&a[0][0] + i * N + j`；⑤ `&(*(a + i))[j]`。对以上任意地址解引用 `*` 均等价于元素值 `a[i][j]`（如 `*(*(a + i) + j)`、`*(a[i] + j)`）。',
          '**行地址 vs 元素地址步长差异**：`a` 与 `a + i`、 `&a[i]` 是**行地址**（类型 `int (*)[N]`），`+ 1` 跨一整行 `N * sizeof(int)` 字节；而 `a[i]`、`*(a + i)`、`&a[i][0]` 是**元素地址**（类型 `int*`），`+ 1` 仅跨 1 个元素 `sizeof(int)` 字节！'
        ],
        code: `#include <iostream>
using namespace std;

int main() {
    // 省略第一维（行数），每行 3 列，5 个初值 -> 自动推导为 2 行 3 列
    int m[][3] = {1, 2, 3, 4, 5}; // 实际内容：{{1, 2, 3}, {4, 5, 0}}

    int rows = sizeof(m) / sizeof(m[0]);        // 总字节 / 单行字节 = 2
    int cols = sizeof(m[0]) / sizeof(m[0][0]);  // 单行字节 / 单元素字节 = 3

    // 验证元素 m[1][1]（值为 5）的 5 种等价地址表示完全相同
    int i = 1, j = 1;
    bool allSame = (&m[i][j] == m[i] + j)
                && (&m[i][j] == *(m + i) + j)
                && (&m[i][j] == &m[0][0] + i * 3 + j)
                && (&m[i][j] == &(*(m + i))[j]);
    cout << "rows=" << rows << ", cols=" << cols << ", allSame=" << allSame << endl;
    cout << "*(*(m+1)+1)=" << *(*(m + 1) + 1) << endl; // 5
    return 0;
}`,
        codeCaption: '二维数组省略第一维、sizeof 行列数计算与 5 种地址等价形式验证',
        table: {
          headers: ['表达式（设 int a[M][N]）', '含义与步长类型', '是否等价于 &a[i][j]'],
          rows: [
            ['&a[i][j] / a[i] + j', '第 i 行第 j 列元素地址（int*）', '是（最常用两种形式）'],
            ['*(a + i) + j', '先取第 i 行首元素地址再右移 j 列（int*）', '是（解引用一次降维为元素地址）'],
            ['&a[0][0] + i * N + j', '按行主序从首元素线性偏移 i*N+j（int*）', '是（物理内存按行拉平本质）'],
            ['&(*(a + i))[j]', '等价于 &a[i][j]（int*）', '是'],
            ['a + i + j', '第 i + j 行的行首地址（int (*)[N]）', '否！未降维，+j 跨了 j 整行']
          ]
        },
        traps: [
          '切勿把 `a + i + j` 误当作 `&a[i][j]`！`a` 是行地址，必须先解引用 `*(a + i)` 或写成 `a[i]` 降维为元素地址后，`+ j` 才是列偏移。',
          '访问二维数组元素必须写成 `a[i][j]`，切勿受数学或 MATLAB 影响写成 `a[i, j]`（在 C++ 中 `i, j` 是逗号表达式，等价于访问整行 `a[j]`！）。',
          '求二维数组行数公式是 `sizeof(a) / sizeof(a[0])`，列数公式是 `sizeof(a[0]) / sizeof(a[0][0])`。'
        ],
        quickCheck: {
          prompt: '若有定义 `int m[][3] = {1, 2, 3, 4, 5};`，则数组 `m` 的行数及元素 `m[1][2]` 的值分别为：',
          options: [
            { key: 'A', text: '2 和 0', isCode: false },
            { key: 'B', text: '2 和 5', isCode: false },
            { key: 'C', text: '3 和 0', isCode: false },
            { key: 'D', text: '编译错误，行数未指定', isCode: false }
          ],
          answer: 'A',
          explanation:
            '二维数组初始化允许省略第一维。每行 3 列，5 个初值填满第 0 行 `{1, 2, 3}` 后，第 1 行为 `{4, 5, 0}`，故总行数为 `2`，`m[1][2]` 自动补零为 `0`。'
        }
      },
      {
        id: 'ch6-s3',
        sectionNo: '6.3',
        title: '数组作为函数参数：地址退化与列宽必写',
        importance: '必考',
        summary:
          '与普通变量的值传递不同，数组名作为实参传递给函数时不会拷贝整个数组，而是自动**退化（decay）为首元素地址**。因此函数内修改数组元素会直接作用于原数组，且二维数组形参必须显式写出第二维列宽。',
        keyPoints: [
          '一维数组形参：`void f(int a[], int n)`、`void f(int a[10], int n)` 均会退化为传递首元素地址，方括号中的大小 `10` 会被编译器直接忽略，**必须额外传入元素个数 `n`**。',
          '因为传递的是首元素地址，**在被调函数内修改 `a[i]` 会直接修改主调函数的原数组**；如果函数只需读取数组，应在形参前加 `const` 保护：`void print(const int a[], int n)`。',
          '**致命陷阱**：在被调函数内部对数组形参做 `sizeof(a)`，得到的是**地址（指针）本身的字节数（64 位环境为 8，32 位为 4）**，绝不是原数组总字节数！',
          '**二维数组传参**：形参必须显式指定第二维（列宽），如 `void process(int a[][4], int rows)` 或 `void process(int a[3][4], int rows)`；因为计算 `a[i][j]` 的偏移 `i * COLS + j` 必须依赖列宽 `COLS`。',
          '将二维数组的一行 `m[i]` 传给接收一维数组的函数 `void work(int row[], int cols)` 完全合法（南理工 2025 真题考法！）。'
        ],
        code: `#include <iostream>
using namespace std;

const int COLS = 3;

// 一维数组传参：修改 row[i] 直接改变实参数组；建议只读函数加 const
void scaleRow(int row[], int len, int factor) {
    for (int i = 0; i < len; ++i) {
        row[i] *= factor;
    }
}

// 二维数组传参：必须显式写明第二维 COLS
int sumMatrix(const int m[][COLS], int rows) {
    int total = 0;
    for (int i = 0; i < rows; ++i) {
        for (int j = 0; j < COLS; ++j) {
            total += m[i][j];
        }
    }
    return total;
}

int main() {
    int mat[2][COLS] = {{1, 2, 3}, {4, 5, 6}};
    scaleRow(mat[0], COLS, 10); // 只将第 0 行放大 10 倍 -> {10, 20, 30}
    cout << sumMatrix(mat, 2) << endl; // (10+20+30) + (4+5+6) = 75
    return 0;
}`,
        codeCaption: '一维/二维数组传参规则与逐行传参技巧',
        table: {
          headers: ['场景 / 写法', '效果或合法性', '注意事项'],
          rows: [
            ['主调函数中 sizeof(arr) / sizeof(arr[0])', '准确得到元素个数', '仅对真数组名有效'],
            ['被调函数中 sizeof(arr) / sizeof(arr[0])', '逻辑错误！', '形参 arr 已退化为地址，sizeof(arr) 恒为 4 或 8'],
            ['void f(int a[][4], int rows)', '合法', '省略第一维，显式指定列宽 4'],
            ['void f(int a[3][], int rows)', '非法（编译报错）', '二维数组形参绝不能省略第二维']
          ]
        },
        traps: [
          '永远不要在被调函数内部用 `sizeof(a) / sizeof(a[0])` 计算传入数组的长度！',
          '二维数组形参写 `void f(int a[][], int r, int c)` 无法通过编译，必须指明常量列宽。',
          '注意数组元素单个值传参（如 `func(a[0])`）仍然是普通**值传递**，只有传整个数组名 `func(a)` 才会退化为地址修改原数组。'
        ],
        quickCheck: {
          prompt: '已定义二维数组 `int mat[3][4];`，下列函数原型中**不能**正确接收 `mat` 作为实参的是：',
          options: [
            { key: 'A', text: 'void f(int a[3][4], int r);', isCode: true },
            { key: 'B', text: 'void f(int a[][4], int r);', isCode: true },
            { key: 'C', text: 'void f(int a[3][], int r);', isCode: true },
            { key: 'D', text: 'void f(const int a[][4], int r);', isCode: true }
          ],
          answer: 'C',
          explanation:
            '二维数组作为函数参数时，第一维（行数）可以省略或写出，但第二维（列数）必须显式写明以便编译器计算行跨度。C 项省略了第二维，编译直接报错。'
        }
      },
      {
        id: 'ch6-s4',
        sectionNo: '6.4',
        title: '经典数组算法：冒泡/选择排序、二分查找、秦九韶求值与矩阵操作',
        importance: '必考',
        summary:
          '南理工期末完善程序题、程序设计题与平时作业极爱考查基础数组算法：冒泡排序、选择排序、有序数组二分查找、**秦九韶（Horner）多项式求值**以及方阵原地转置。熟练背诵循环边界是拿满分的关键。',
        keyPoints: [
          '**冒泡排序（Bubble Sort）**：相邻元素两两比较，逆序则交换，每趟将未排序区间的最大值“冒”到末尾。外层 `i = 0 .. n - 2`（最多 `n - 1` 趟），内层 `j = 0 .. n - 2 - i`；加入 `swapped` 标志在某趟无交换时可提前结束。时间复杂度 $O(n^2)$，稳定排序。',
          '**选择排序（Selection Sort）**：第 `i` 趟在区间 `[i, n - 1]` 中扫描找到最小元素的下标 `minIdx`，一趟结束仅做一次交换 `swap(a[i], a[minIdx])`。交换次数少（最多 $n - 1$ 次），时间复杂度 $O(n^2)$。',
          '**二分查找（Binary Search）**：要求数组**必须事先有序**！采用闭区间 `[left, right]`，循环条件为 `left <= right`，中点写 `mid = left + (right - left) / 2`（防 `left + right` 溢出）；每次比较后将区间收缩为 `left = mid + 1` 或 `right = mid - 1`，时间复杂度 $O(\log n)$。',
          '**秦九韶（Horner）多项式求值**（南理工 2026 作业必练）：求 $P(x) = a_n x^n + a_{n-1} x^{n-1} + \dots + a_1 x + a_0$ 时，改写为嵌套形式 $(((a_n x + a_{n-1})x + \dots)x + a_1)x + a_0$。从最高次系数 `res = a[n]` 出发，逆序循环 `res = res * x + a[i]`，仅需 $n$ 次乘法和 $n$ 次加法（$O(n)$），彻底省去低效的 `pow(x, i)`！',
          '**方阵原地转置**：交换 `a[i][j]` 与 `a[j][i]` 时，内层循环必须只遍历上三角 `j = i + 1 .. n - 1`（或下三角 `j = 0 .. i - 1`），如果写 `j = 0 .. n - 1` 会把每对元素交换两次导致恢复原状！'
        ],
        code: `#include <iostream>
using namespace std;

// 1. 选择排序（升序）
void selectionSort(int a[], int n) {
    for (int i = 0; i < n - 1; ++i) {
        int minIdx = i;
        for (int j = i + 1; j < n; ++j) {
            if (a[j] < a[minIdx]) minIdx = j;
        }
        if (minIdx != i) {
            int tmp = a[i]; a[i] = a[minIdx]; a[minIdx] = tmp;
        }
    }
}

// 2. 闭区间二分查找（数组必须升序）
int binarySearch(const int a[], int n, int target) {
    int left = 0, right = n - 1;
    while (left <= right) {
        int mid = left + (right - left) / 2;
        if (a[mid] == target) return mid;
        else if (a[mid] < target) left = mid + 1;
        else right = mid - 1;
    }
    return -1;
}

// 3. 秦九韶（Horner）多项式求值：P(x) = a[0] + a[1]*x + ... + a[n]*x^n
double horner(const double a[], int n, double x) {
    double res = a[n];
    for (int i = n - 1; i >= 0; --i) {
        res = res * x + a[i];
    }
    return res;
}`,
        codeCaption: '标准选择排序、闭区间二分查找与秦九韶（Horner）多项式求值模板',
        table: {
          headers: ['算法', '前提条件', '平均时间复杂度', '核心边界要点'],
          rows: [
            ['冒泡排序', '任意数组', 'O(n^2)（有序优化后 O(n)）', '内层 j < n - 1 - i，访问 a[j] 与 a[j+1]'],
            ['选择排序', '任意数组', 'O(n^2)', '内层找 minIdx，外层每趟最多交换 1 次'],
            ['二分查找', '数组必须单调有序', 'O(log n)', '闭区间 while (left <= right)，left=mid+1，right=mid-1'],
            ['秦九韶（Horner）求值', '系数存入数组 a[0..n]', 'O(n)（仅 n 次乘法）', '从最高次 a[n] 逆序递推 res = res * x + a[i]']
          ]
        },
        traps: [
          '二分查找中若把 `while (left <= right)` 错写成 `left < right`，当目标恰好落在最后剩下的单个元素上时会漏查返回 `-1`！',
          '二分查找若把 `left = mid + 1` 错写成 `left = mid`，当 `left == right` 时会陷入死循环！',
          '冒泡排序内层如果写成 `j < n - i`，访问 `a[j + 1]` 在 `i = 0, j = n - 1` 时会越界访问 `a[n]`。',
          '方阵原地转置一定要写 `for (int j = i + 1; j < n; ++j)`，不要从 `j = 0` 开始。'
        ],
        quickCheck: {
          prompt: '对数组 `{5, 1, 4, 2, 8}` 进行升序冒泡排序（相邻比较，将最大值沉底），第 1 趟结束后数组元素依次为：',
          options: [
            { key: 'A', text: '1 4 2 5 8', isCode: true },
            { key: 'B', text: '1 2 4 5 8', isCode: true },
            { key: 'C', text: '1 5 4 2 8', isCode: true },
            { key: 'D', text: '1 4 5 2 8', isCode: true }
          ],
          answer: 'A',
          explanation:
            '第 1 趟逐对比较交换：\n(5,1) 交换 → `{1,5,4,2,8}`；\n(5,4) 交换 → `{1,4,5,2,8}`；\n(5,2) 交换 → `{1,4,2,5,8}`；\n(5,8) 不交换 → `{1,4,2,5,8}`。选 A。'
        }
      },
      {
        id: 'ch6-s5',
        sectionNo: '6.5',
        title: 'C++11/17 容器入门：vector、map 隐式插零陷阱与结构化绑定',
        importance: '高频',
        summary:
          '《新标准 C++ 程序设计（第2版）》第 6 章专门引入了标准库容器 `std::vector` 和 `std::map`，彻底解决原生数组定长与拷贝难题；同时务必掌握 `map[k]` 的**隐式插零陷阱**及 C++17 **结构化绑定**遍历写法。',
        keyPoints: [
          '**`std::vector<T>`**（头文件 `<vector>`）：动态变长顺序数组。常用初始化：`vector<int> v = {1, 2, 3};`、`vector<int> v(n, 0);`（`n` 个 `0`）；常用操作：`push_back`、`pop_back`、`size()`、`empty()`、`v[i]`/`v.at(i)`、`v2 = v1`、`sort(v.begin(), v.end())`。',
          '**`std::map<K, V>`**（头文件 `<map>`）：按键 `K` **自动升序排列**的键值对有序关联容器（键唯一）。常用操作：`mp[key] = val`、`mp[key]++`、`mp.count(key)`（存在返 `1`，否则返 `0`）、`mp.find(key) != mp.end()`。',
          '**超级易错：`map[k]` 不存在时自动插零陷阱**：哪怕只是“读取”判断 `if (mp["x"] == 0)` 或 `cout << mp["x"]`，只要键 `"x"` 尚不在 `mp` 中，`[]` 运算符就会**静默插入新键值对 `{"x", 0}`**，导致 `mp.size()` 意外增加并污染后续遍历！仅查询是否存在时必须用 `mp.count(k)` 或 `mp.find(k) != mp.end()`。',
          '**C++17 结构化绑定 + 范围 `for` 引用防拷贝**：遍历 `map` 推荐写作 `for (const auto& [k, v] : freq)`，直接将键值对解包为键 `k` 和值 `v`（取代繁琐的 `kv.first`/`kv.second`）；加 `const auto&` 可避免每次迭代深拷贝字符串；若需原地修改值可写 `for (auto& [k, v] : freq) v += 1;`（注意键 `k` 始终只读）。'
        ],
        code: `#include <iostream>
#include <vector>
#include <map>
#include <string>
#include <algorithm>
using namespace std;

int main() {
    // 1. vector 动态数组 + sort 排序
    vector<int> scores = {88, 95, 72, 95};
    scores.push_back(80);
    sort(scores.begin(), scores.end()); // 升序：72 80 88 95 95
    for (int s : scores) cout << s << " ";
    cout << endl;

    // 2. map 频次统计 + C++17 结构化绑定遍历 + count 防隐式插零
    map<string, int> freq;
    vector<string> words = {"cpp", "array", "cpp", "map"};
    for (const string& w : words) freq[w]++;

    // 用 count() 安全查询不存在的键，不会改变 freq.size()
    cout << "has rust? " << freq.count("rust") << ", size=" << freq.size() << endl;

    // C++17 结构化绑定：const auto& 避免深拷贝
    for (const auto& [word, cnt] : freq) {
        cout << word << ":" << cnt << " "; // array:1 cpp:2 map:1
    }
    cout << endl;
    return 0;
}`,
        codeCaption: 'vector 排序、map.count() 防隐式插零与 C++17 结构化绑定遍历',
        table: {
          headers: ['操作 / 写法', '键不存在时的行为', '是否改变 mp.size()', '推荐场景'],
          rows: [
            ['mp[k]++ 或 mp[k] = v', '自动插入 {k, 0} 再修改', '是（size + 1）', '频次累加、显式插入或覆盖更新'],
            ['if (mp[k] == 0)（陷阱！）', '自动插入 {k, 0} 并返回 0', '是（意外污染 map！）', '严禁用于单纯判存！'],
            ['mp.count(k) / mp.find(k)', '仅查找，返回 0 / mp.end()', '否（只读安全）', '判断键是否存在、安全只读查询'],
            ['for (const auto& [k, v] : mp)', 'C++17 结构化绑定按引用遍历', '否（零拷贝）', '推荐的现代 C++17 遍历写法']
          ]
        },
        traps: [
          '`v.size()` 的返回类型是无符号整数 `size_t`！当 `v` 为空（`size() == 0`）时，`v.size() - 1` 会发生无符号下溢变成极大正数，循环写 `i < (int)v.size() - 1` 更安全。',
          '查询 `map` 中某个键是否存在时，**绝不要写 `if (mp[k] == 0)`**！`mp[k]` 会在键不存在时自动插零导致 `mp.size()` 增大，请改用 `mp.count(k)` 或 `mp.find(k) != mp.end()`。',
          'C++17 结构化绑定遍历 `map` 时务必加引用 `const auto& [k, v]`（防止拷贝 `string`）；且 `map` 的键 `k` 本身带有底层 `const`，不能在遍历中直接修改 `k`。'
        ],
        quickCheck: {
          prompt: '执行下列代码段后，范围 `for` 循环依次输出的 `kv.first` 顺序是：',
          code: `map<string, int> mp;
mp["pear"] = 2;
mp["apple"] = 5;
mp["banana"] = 3;
for (const auto& kv : mp) cout << kv.first << " ";`,
          options: [
            { key: 'A', text: 'pear apple banana', isCode: true },
            { key: 'B', text: 'apple banana pear', isCode: true },
            { key: 'C', text: 'pear banana apple', isCode: true },
            { key: 'D', text: 'apple pear banana', isCode: true }
          ],
          answer: 'B',
          explanation:
            '`std::map` 内部始终按照键（`key`）的升序（此处为 `string` 字典序）自动维护顺序，与插入先后及对应值 `value` 的大小无关，因此输出 `apple banana pear`。'
        }
      },
      {
        id: 'ch6-s6',
        sectionNo: '6.6',
        title: '字符数组、C 字符串函数与 std::string / getline 换行陷阱',
        importance: '必考',
        summary:
          'C++ 同时支持源自 C 的以 `\'\\0\'` 结尾的字符数组和现代安全字符串 `std::string`。南理工期末高频考点包括：转义字符长度与 `strlen`/`sizeof` 辨析、`strcmp` 字典序比较，以及 `cin >> n` 后直接 `getline` 读出空串的经典输入陷阱。',
        keyPoints: [
          '**C 风格字符串**：以空字符 `\'\\0\'`（ASCII 值为 `0`）作为结束标志。`char s1[] = "abc";` 长度为 **4**（含末尾 `\'\\0\'`）；而 `char s2[] = {\'a\',\'b\',\'c\'};` 长度为 **3**，**不含 `\'\\0\'`**，不是合法 C 字符串（传给 `strlen` 或 `cout << s2` 会越界乱码）。',
          '**转义字符计数与 `strlen` vs `sizeof`**：每个转义字符（`\\n`、`\\t`、`\\\\`、`\\\'`、`\\"`、最多 3 位八进制 `\\101`、十六进制 `\\x41`）都只占 **1 个字节**。`strlen(s)` 遇到**第一个 `\'\\0\'`** 即停止且不计 `\'\\0\'`；`sizeof(s)` 计算整个数组所占的总字节数（含 `\'\\0\'` 及后面所有空间）。',
          '**`<cstring>` 四大高频函数与手写 `strcpy` 陷阱**：`strlen(s)` 求有效长度、`strcpy(dst, src)` 拷贝、`strcat(dst, src)` 拼接、`strcmp(s1, s2)` 按 ASCII 码逐字符比较（相等返回 `0`，`s1 < s2` 返回负数，`s1 > s2` 返回正数；**绝不能用 `s1 == s2` 比较两个字符数组内容**）。注意：自己手写字符串拷贝循环 `while (src[i] != \'\\0\') { dst[i] = src[i]; i++; }` 时，循环结束后**必须手动补一句 `dst[i] = \'\\0\';`**，否则 `dst` 尾部残留旧字符导致输出错误或越界乱码！',
          '**`std::string`**（头文件 `<string>`）：支持 `=` 赋值、`+` 拼接、`==`/`<` 直接比较内容、`s.size()`/`s.length()`、`s.substr(pos, len)` 截取子串、`s.find(sub)` 查找（找不到返回 `string::npos`）。',
          '**`getline` 换行符陷阱（编程题第一高频错）**：`cin >> s` 遇到空格/制表符/换行就停止；读取含空格整行必须用 `getline(cin, s)`（或字符数组 `cin.getline(buf, size)`）。**如果前面刚执行过 `cin >> n;`，输入流里会残留一个换行符 `\'\\n\'`，必须先调用 `cin.ignore()`（或 `cin.get()`）吞掉该换行符，再调用 `getline`！**'
        ],
        code: `#include <iostream>
#include <cstring>
#include <string>
using namespace std;

int main() {
    // 1. strlen vs sizeof 与转义字符
    char s[] = "a\\t\\\\b\\0cd";
    cout << sizeof(s) << " " << strlen(s) << endl; // 8 4

    // 2. strcmp 比较（大写 'D'=68 < 小写 'd'=100）
    cout << (strcmp("DeG", "dEg") < 0 ? "less" : "not less") << endl;

    // 3. cin >> n 后接 getline 的标准防坑写法
    int n;
    cin >> n;
    cin.ignore(); // 关键！吞掉行尾残留的 '\\n'，否则下一句 getline 会读成空串
    string line;
    getline(cin, line);
    cout << "len=" << line.size() << ", content=" << line << endl;
    return 0;
}`,
        codeCaption: '转义字符长度、strlen/sizeof 辨析与 cin >> 后接 getline 防坑范式',
        table: {
          headers: ['字符串操作', 'C 风格字符数组 (<cstring>)', 'std::string (<string>)'],
          rows: [
            ['求有效字符数', 'strlen(s)（不含 \\0）', 's.size() 或 s.length()'],
            ['字符串拷贝/赋值', 'strcpy(dst, src)（不能 dst = src）', 's2 = s1'],
            ['字符串拼接', 'strcat(dst, src)（须确保 dst 够大）', 's1 + s2 或 s1 += s2'],
            ['内容字典序比较', 'strcmp(s1, s2) == 0 / < 0 / > 0', 's1 == s2 / s1 < s2 / s1 > s2'],
            ['读取含空格整行', 'cin.getline(buf, sizeof(buf))', 'getline(cin, s)']
          ]
        },
        traps: [
          '看到 `"ab\\\\0cd"` 别被迷惑！`\\\\` 是一个反斜杠字符，后面的 `0` 是普通数字字符 `\'0\'`，这里并**没有**字符串结束符 `\'\\0\'`！',
          '八进制转义 `\\ddd` 最多识别 3 位 `0~7` 的数字，若遇到 `8`、`9` 或非数字字符会立即截断（例如 `\\08` 是 `\'\\0\'` 和 `\'8\'` 两个字符）。',
          'C++ 中 `char s[3] = "abc";` 是**编译错误**（空间不够放下末尾 `\'\\0\'`），必须至少开 `char s[4] = "abc";`。',
          '`cin >> n;` 后若紧接着 `getline(cin, s)`，忘记 `cin.ignore()` 会导致第一行读到空串 `""`，整题数据全部错位！',
          '手写 `strcpy` 或原地过滤字符数组时，循环以 `src[i] != \'\\0\'` 结束会导致 `\'\\0\'` 本身未被拷贝，**务必在循环外补写 `dst[i] = \'\\0\';`**！'
        ],
        quickCheck: {
          prompt: '已知定义 `char s[] = "a\\t\\\\b\\0cd";`，执行 `cout << sizeof(s) << " " << strlen(s);` 的输出结果为：',
          options: [
            { key: 'A', text: '8 4', isCode: true },
            { key: 'B', text: '7 4', isCode: true },
            { key: 'C', text: '8 6', isCode: true },
            { key: 'D', text: '10 4', isCode: true }
          ],
          answer: 'A',
          explanation:
            '逐字符拆解 `"a\\t\\\\b\\0cd"`：`\'a\'`(1)、`\'\\t\'`(2)、`\'\\\\\'`(3)、`\'b\'`(4)、`\'\\0\'`(5)、`\'c\'`(6)、`\'d\'`(7)，加上字符串字面量末尾隐含的 `\'\\0\'`(8)。因此 `sizeof(s)` 为 `8`，而 `strlen(s)` 遇到第 5 个字符 `\'\\0\'` 即停止，返回 `4`。'
        }
      }
    ]
  };

  // =========================================================================
  // 第 6 章：章节过关练（20 题，总分 74 分）
  // =========================================================================
  var paperCh6 = {
    id: 'paper-ch6',
    chapterId: 'ch6',
    title: '第6章 数组与字符串 · 章节过关练',
    subtitle: '二维数组地址等价、排序二分与秦九韶、map 隐式插零与 C++17 结构化绑定综合刷题',
    category: 'chapter_drill',
    year: 2026,
    durationMinutes: 55,
    totalScore: 74,
    badge: '第6章 · 20题 · 74分',
    note: '全面覆盖第 6 章高频考点与现代 C++17 特性：含 9 道单选（含二维数组 5 种地址等价、手写 strcpy 漏 \\0、map[] 隐式插零）、2 道填空、4 道读程（含 C++17 结构化绑定）、3 道填程（二分/字符串/秦九韶）与 2 道标准 C++17 编程题。',
    sections: [
      { key: 'single', title: '一、单项选择题', desc: '共 9 题，每题 2 分，共 18 分' },
      { key: 'fill', title: '二、填空题', desc: '共 2 题，每题 3 分，共 6 分' },
      { key: 'reading', title: '三、阅读程序', desc: '共 4 题，每题 4 分，共 16 分' },
      { key: 'complete', title: '四、完善程序', desc: '共 3 题（6 分 + 6 分 + 4 分），共 16 分' },
      { key: 'coding', title: '五、程序设计', desc: '共 2 题（9 分 + 9 分），共 18 分' }
    ]
  };

  var p6P1Refs = [
    {
      title: '标准 C++14 参考答案（预处理每行最大值与每列最小值）',
      code: `#include <iostream>
using namespace std;

int main() {
    int m, n;
    cin >> m >> n;
    int a[20][20];
    int rowMax[20], colMin[20];

    for (int i = 0; i < m; ++i) {
        for (int j = 0; j < n; ++j) {
            cin >> a[i][j];
        }
    }

    for (int i = 0; i < m; ++i) {
        rowMax[i] = a[i][0];
        for (int j = 1; j < n; ++j) {
            if (a[i][j] > rowMax[i]) rowMax[i] = a[i][j];
        }
    }

    for (int j = 0; j < n; ++j) {
        colMin[j] = a[0][j];
        for (int i = 1; i < m; ++i) {
            if (a[i][j] < colMin[j]) colMin[j] = a[i][j];
        }
    }

    bool found = false;
    for (int i = 0; i < m; ++i) {
        for (int j = 0; j < n; ++j) {
            if (a[i][j] == rowMax[i] && a[i][j] == colMin[j]) {
                cout << i << " " << j << " " << a[i][j] << endl;
                found = true;
            }
        }
    }
    if (!found) cout << "None" << endl;
    return 0;
}`
    }
  ];

  var p6P2Refs = [
    {
      title: '参考答案 1（getline + 手动切分单词 + std::map）',
      code: `#include <iostream>
#include <string>
#include <map>
#include <cctype>
using namespace std;

int main() {
    int n;
    cin >> n;
    cin.ignore(); // 吸收数字 n 后的换行符

    map<string, int> freq;
    for (int i = 0; i < n; ++i) {
        string line;
        getline(cin, line);
        string word;
        for (size_t j = 0; j <= line.size(); ++j) {
            if (j < line.size() && line[j] != ' ') {
                word += static_cast<char>(tolower(static_cast<unsigned char>(line[j])));
            } else if (!word.empty()) {
                freq[word]++;
                word.clear();
            }
        }
    }

    for (const auto& kv : freq) {
        cout << kv.first << " " << kv.second << endl;
    }
    return 0;
}`
    },
    {
      title: '参考答案 2（getline + istringstream 切分 + std::map）',
      code: `#include <iostream>
#include <string>
#include <sstream>
#include <map>
#include <cctype>
using namespace std;

int main() {
    int n;
    cin >> n;
    cin.ignore();

    map<string, int> freq;
    for (int i = 0; i < n; ++i) {
        string line, word;
        getline(cin, line);
        istringstream iss(line);
        while (iss >> word) {
            for (char& ch : word) {
                ch = static_cast<char>(tolower(static_cast<unsigned char>(ch)));
            }
            freq[word]++;
        }
    }

    for (const auto& kv : freq) {
        cout << kv.first << " " << kv.second << endl;
    }
    return 0;
}`
    }
  ];

  var questionsCh6 = [
    // ---- 一、单项选择题 (6题 × 2分 = 12分) ----
    {
      id: 'p6-s1',
      paperId: 'paper-ch6',
      sectionKey: 'single',
      number: 1,
      type: 'single',
      score: 2,
      difficulty: '基础',
      topic: '第6章 数组与字符串',
      tags: ['一维数组', '初始化', '数组名'],
      prompt: '关于标准 C++14 中一维数组的定义与使用，下列说法**错误**的是：',
      options: [
        { key: 'A', text: '`int a[] = {1, 2, 3};` 合法，数组长度由初值个数自动确定为 3' },
        { key: 'B', text: '`int a[4] = {1};` 合法，其余 3 个未指定元素自动初始化为 0' },
        { key: 'C', text: '可以用 `int b[4]; b = a;` 将数组 `a` 的全部元素一次性复制到数组 `b`' },
        { key: 'D', text: '`constexpr int N = 10; int a[N] = {};` 合法，且所有元素均初始化为 0' }
      ],
      answer: 'C',
      explanation:
        'C++ 原生数组不支持整体赋值操作，数组名代表首元素地址常量，不能作为赋值运算符 `=` 的左值，因此 `b = a;` 编译错误。需用循环逐元素复制（或改用 `std::vector`）。'
    },
    {
      id: 'p6-s2',
      paperId: 'paper-ch6',
      sectionKey: 'single',
      number: 2,
      type: 'single',
      score: 2,
      difficulty: '基础',
      topic: '第6章 数组与字符串',
      tags: ['二维数组', '部分初始化', '省略第一维'],
      prompt: '若有二维数组定义 `int a[][3] = {{1}, {2, 3}, {4, 5, 6}};`，则表达式 `a[0][2] + a[1][2] + a[2][1]` 的值为：',
      options: [
        { key: 'A', text: '5', isCode: true },
        { key: 'B', text: '8', isCode: true },
        { key: 'C', text: '11', isCode: true },
        { key: 'D', text: '编译错误', isCode: false }
      ],
      answer: 'A',
      explanation:
        '按行分组初始化时，每行未指定的元素自动补 0：\n• 第 0 行：`{1, 0, 0}` → `a[0][2] = 0`；\n• 第 1 行：`{2, 3, 0}` → `a[1][2] = 0`；\n• 第 2 行：`{4, 5, 6}` → `a[2][1] = 5`。\n三者之和为 `0 + 0 + 5 = 5`。'
    },
    {
      id: 'p6-s3',
      paperId: 'paper-ch6',
      sectionKey: 'single',
      number: 3,
      type: 'single',
      score: 2,
      difficulty: '基础',
      topic: '第6章 数组与字符串',
      tags: ['数组传参', '退化'],
      prompt: '以下程序的输出结果是：',
      code: `#include <iostream>
using namespace std;
void addOne(int arr[], int n) {
    for (int i = 0; i < n; i++) arr[i] += 1;
}
int main() {
    int a[4] = {1, 2, 3, 4};
    addOne(a, 4);
    cout << a[0] << " " << a[3];
    return 0;
}`,
      options: [
        { key: 'A', text: '1 4', isCode: true },
        { key: 'B', text: '2 4', isCode: true },
        { key: 'C', text: '2 5', isCode: true },
        { key: 'D', text: '1 5', isCode: true }
      ],
      answer: 'C',
      explanation:
        '数组作为实参传递给函数时会自动退化为首元素地址，因此 `addOne` 内部修改 `arr[i]` 直接修改了主调函数的原数组 `a`，执行后 `a` 变为 `{2, 3, 4, 5}`，故输出 `2 5`。'
    },
    {
      id: 'p6-s4',
      paperId: 'paper-ch6',
      sectionKey: 'single',
      number: 4,
      type: 'single',
      score: 2,
      difficulty: '中等',
      topic: '第6章 数组与字符串',
      tags: ['转义字符', 'strlen', 'sizeof'],
      prompt: '设有定义 `char str[] = "NJUST\\n\\101\\\\0";`，执行 `cout << strlen(str) << " " << sizeof(str);` 的输出结果是：',
      options: [
        { key: 'A', text: '7 10', isCode: true },
        { key: 'B', text: '9 10', isCode: true },
        { key: 'C', text: '7 9', isCode: true },
        { key: 'D', text: '10 11', isCode: true }
      ],
      answer: 'B',
      explanation:
        '逐字符拆解 `"NJUST\\n\\101\\\\0"`：\n1~5：`N`、`J`、`U`、`S`、`T`（5 个字符）；\n6：`\\n`（换行转义符，1 个字符）；\n7：`\\101`（三位八进制转义，ASCII 65 即 `\'A\'`，1 个字符）；\n8：`\\\\`（反斜杠转义，1 个字符）；\n9：`0`（普通数字字符 `\'0\'`，因为前面的反斜杠已被 `\\\\` 配对消耗，**不是 `\'\\0\'`**！）；\n10：末尾隐含结束符 `\'\\0\'`。\n因此 `strlen(str) = 9`，`sizeof(str) = 10`。',
      pitfall: '超级经典陷阱：`\\\\0` 是“反斜杠 + 字符 0”两个普通字符，并非空字符 `\\0`！'
    },
    {
      id: 'p6-s5',
      paperId: 'paper-ch6',
      sectionKey: 'single',
      number: 5,
      type: 'single',
      score: 2,
      difficulty: '中等',
      topic: '第6章 数组与字符串',
      tags: ['strcmp', 'getline', '字符数组边界'],
      prompt: '关于 C 风格字符串与 `std::string`，下列说法**正确**的是：',
      options: [
        { key: 'A', text: '若有 `char s1[] = "hi", s2[] = "hi";`，则表达式 `s1 == s2` 的值恒为 `true`' },
        { key: 'B', text: '`strcmp("Apple", "apple")` 的返回值大于 `0`' },
        { key: 'C', text: '执行 `cin >> n;` 后若紧接着执行 `getline(cin, line);`，需先用 `cin.ignore()` 或 `cin.get()` 吸收缓冲区残留的换行符' },
        { key: 'D', text: '`char s[3] = "abc";` 在标准 C++ 中合法，会自动丢弃末尾的 `\'\\0\'`' }
      ],
      answer: 'C',
      explanation:
        '• A 错：`s1 == s2` 比较的是两个数组不同的首地址，恒为 `false`，比较内容须用 `strcmp(s1, s2) == 0`；\n• B 错：ASCII 中 `\'A\'`(65) < `\'a\'`(97)，故 `strcmp("Apple", "apple") < 0`；\n• C 对：`cin >> n` 不会消耗行尾换行符，必须先清除否则 `getline` 直接读到空串；\n• D 错：C++ 要求初始化字符数组必须留出存放末尾 `\'\\0\'` 的空间，`char s[3] = "abc";` 编译报错。'
    },
    {
      id: 'p6-s6',
      paperId: 'paper-ch6',
      sectionKey: 'single',
      number: 6,
      type: 'single',
      score: 2,
      difficulty: '基础',
      topic: '第6章 数组与字符串',
      tags: ['vector', 'map', 'C++11容器'],
      prompt: '以下程序段的输出结果是：',
      code: `vector<int> v(3, 5);
v.push_back(2);
map<int, int> cnt;
for (int x : v) cnt[x]++;
cout << v.size() << " " << cnt.size() << " " << cnt[5];`,
      options: [
        { key: 'A', text: '3 2 3', isCode: true },
        { key: 'B', text: '4 4 3', isCode: true },
        { key: 'C', text: '4 2 3', isCode: true },
        { key: 'D', text: '4 2 5', isCode: true }
      ],
      answer: 'C',
      explanation:
        '1. `vector<int> v(3, 5)` 初始化为 3 个 `5`：`{5, 5, 5}`；`v.push_back(2)` 后变为 `{5, 5, 5, 2}`，故 `v.size() == 4`。\n2. 循环统计频次后，`cnt` 中只有 2 个不同键：`2 -> 1` 和 `5 -> 3`，故 `cnt.size() == 2`，`cnt[5] == 3`。\n3. 最终输出 `4 2 3`。'
    },
    {
      id: 'p6-s7',
      paperId: 'paper-ch6',
      sectionKey: 'single',
      number: 7,
      type: 'single',
      score: 2,
      difficulty: '中等',
      topic: '第6章 数组与字符串',
      tags: ['二维数组', '地址等价形式', '行地址与元素地址'],
      prompt: '设有二维数组 `int a[3][4];` 且 `0 <= i < 3, 0 <= j < 4`，下列 4 个表达式中**不表示**元素 `a[i][j]` 地址的是：',
      options: [
        { key: 'A', text: 'a[i] + j', isCode: true },
        { key: 'B', text: '*(a + i) + j', isCode: true },
        { key: 'C', text: '&a[0][0] + i * 4 + j', isCode: true },
        { key: 'D', text: 'a + i + j', isCode: true }
      ],
      answer: 'D',
      explanation:
        '对于 `int a[3][4]`，元素 `a[i][j]` 的地址有以下等价形式：`&a[i][j]`、`a[i] + j`、`*(a + i) + j`、`&a[0][0] + i * 4 + j`、`&(*(a + i))[j]`，它们的类型都是元素地址 `int*`。\n而选项 D 中的 `a` 退化为**行指针** `int (*)[4]`，`a + i + j` 表示的是第 `i + j` 行的行首地址（每次 `+1` 跨 4 个 `int`），绝非 `a[i][j]` 的地址！',
      pitfall: '区分 `*(a + i) + j`（正确：先解引用降维成元素地址再加列偏移）与 `a + i + j`（错误：未降维，全按整行偏移）。'
    },
    {
      id: 'p6-s8',
      paperId: 'paper-ch6',
      sectionKey: 'single',
      number: 8,
      type: 'single',
      score: 2,
      difficulty: '中等',
      topic: '第6章 数组与字符串',
      tags: ['strcpy', '结束符\\0', '字符数组'],
      prompt: '以下程序因手写 `badCopy` 漏掉关键步骤而产生缺陷，其实际输出结果是：',
      code: `#include <iostream>
using namespace std;

void badCopy(char dst[], const char src[]) {
    int i = 0;
    while (src[i] != '\\0') {
        dst[i] = src[i];
        i++;
    }
    // 漏写了 dst[i] = '\\0';
}

int main() {
    char dst[10] = "ABCDEFGH";
    badCopy(dst, "hi");
    cout << dst << endl;
    return 0;
}`,
      options: [
        { key: 'A', text: 'hi', isCode: true },
        { key: 'B', text: 'hiCDEFGH', isCode: true },
        { key: 'C', text: 'hiABCDEFGH', isCode: true },
        { key: 'D', text: 'ABCDEFGH', isCode: true }
      ],
      answer: 'B',
      explanation:
        '1. `dst` 初始内容为 `\'A\',\'B\',\'C\',\'D\',\'E\',\'F\',\'G\',\'H\',\'\\0\',\'\\0\'`。\n2. `badCopy(dst, "hi")` 仅把 `dst[0]` 改写为 `\'h\'`、`dst[1]` 改写为 `\'i\'`，遇到 `"hi"` 末尾的 `\'\\0\'` 就退出循环，**没有把 `\'\\0\'` 写入 `dst[2]`**！\n3. 因此 `dst[2..7]` 仍保留原来的 `"CDEFGH"`，直到 `dst[8]` 才遇到 `\'\\0\'`，最终输出 `hiCDEFGH`。',
      pitfall: '手写 `strcpy` 务必在循环结束后补上 `dst[i] = \'\\0\';`（或用 `do { dst[i] = src[i]; } while (src[i++] != \'\\0\');` 连同 `\'\\0\'` 一并拷贝）。'
    },
    {
      id: 'p6-s9',
      paperId: 'paper-ch6',
      sectionKey: 'single',
      number: 9,
      type: 'single',
      score: 2,
      difficulty: '中等',
      topic: '第6章 数组与字符串',
      tags: ['std::map', '隐式插零陷阱', 'count'],
      prompt: '以下程序段执行后的输出结果为：',
      code: `#include <iostream>
#include <map>
#include <string>
using namespace std;

int main() {
    map<string, int> mp = {{"a", 1}, {"b", 2}};
    int c1 = static_cast<int>(mp.count("c"));
    int s1 = static_cast<int>(mp.size());
    int v1 = mp["c"];
    int s2 = static_cast<int>(mp.size());
    cout << c1 << " " << s1 << " " << v1 << " " << s2 << endl;
    return 0;
}`,
      options: [
        { key: 'A', text: '0 2 0 2', isCode: true },
        { key: 'B', text: '0 2 0 3', isCode: true },
        { key: 'C', text: '0 3 0 3', isCode: true },
        { key: 'D', text: '运行时抛出越界异常' }
      ],
      answer: 'B',
      explanation:
        '1. `mp` 初始含 2 个键值对（`"a"`、`"b"`）。\n2. `mp.count("c")` 为只读查找，未找到返回 `0` 且**不会修改容器**，故 `c1 = 0, s1 = 2`。\n3. 执行 `mp["c"]` 时，由于键 `"c"` 不存在，下标运算符会自动插入 `{"c", 0}` 并返回 `0`（`v1 = 0`），此时 `mp.size()` 增长为 `3`（`s2 = 3`）。\n4. 最终输出 `0 2 0 3`。',
      pitfall: '牢记 `mp[k]` 具有“查无则插零”的写副作用；只读判存必须用 `mp.count(k)` 或 `mp.find(k) != mp.end()`！'
    },

    // ---- 二、填空题 (2题 × 3分 = 6分) ----
    {
      id: 'p6-f1',
      paperId: 'paper-ch6',
      sectionKey: 'fill',
      number: 1,
      type: 'fill',
      score: 3,
      difficulty: '基础',
      topic: '第6章 数组与字符串',
      tags: ['二维数组', 'sizeof', '部分初始化'],
      prompt:
        '在 `sizeof(int) == 4` 的环境中，设有定义 `int grid[3][4] = {{1, 2}, {3, 4, 5}};`，则 `sizeof(grid)` 为 {{BLANK_1}}，`grid[1][2]` 为 {{BLANK_2}}，`grid[2][0]` 为 {{BLANK_3}}。',
      code: `int grid[3][4] = {{1, 2}, {3, 4, 5}};
// sizeof(grid) = {{BLANK_1}}, grid[1][2] = {{BLANK_2}}, grid[2][0] = {{BLANK_3}}`,
      blanks: [
        { label: 'sizeof(grid)（字节数）', accepted: ['48'], mode: 'number' },
        { label: 'grid[1][2] 的值', accepted: ['5'], mode: 'number' },
        { label: 'grid[2][0] 的值', accepted: ['0'], mode: 'number' }
      ],
      explanation:
        '• `grid` 共有 `3 × 4 = 12` 个 `int` 元素，`sizeof(grid) = 12 × 4 = 48` 字节；\n• 第 1 行 `{3, 4, 5, 0}`，故 `grid[1][2] = 5`；\n• 第 2 行未给出初值，整行自动清零为 `{0, 0, 0, 0}`，故 `grid[2][0] = 0`。'
    },
    {
      id: 'p6-f2',
      paperId: 'paper-ch6',
      sectionKey: 'fill',
      number: 2,
      type: 'fill',
      score: 3,
      difficulty: '中等',
      topic: '第6章 数组与字符串',
      tags: ['十六进制转义', 'strlen', 'sizeof'],
      prompt:
        '设有定义 `char s[12] = "Hi\\x41\\0End";`，则 `sizeof(s)` 的值为 {{BLANK_1}}，`strlen(s)` 的值为 {{BLANK_2}}。',
      code: `char s[12] = "Hi\\x41\\0End";
// sizeof(s) = {{BLANK_1}}, strlen(s) = {{BLANK_2}}`,
      blanks: [
        { label: 'sizeof(s) 的值', accepted: ['12'], mode: 'number' },
        { label: 'strlen(s) 的值', accepted: ['3'], mode: 'number' }
      ],
      explanation:
        '• `s` 显式声明为长度 `12` 的 `char` 数组，因此 `sizeof(s) = 12`（与初始化字符串实际多长无关）；\n• `strlen(s)` 扫描字符：`\'H\'`(1)、`\'i\'`(2)、`\'\\x41\'`(3，十六进制 0x41 即 `\'A\'`)，紧接着遇到 `\'\\0\'` 立即停止，返回 `3`。',
      pitfall: '注意 `sizeof(s)` 看的是数组声明容量 `12`，而不是字面量字符个数！'
    },

    // ---- 三、阅读程序 (3题 × 4分 = 12分) ----
    {
      id: 'p6-r1',
      paperId: 'paper-ch6',
      sectionKey: 'reading',
      number: 1,
      type: 'reading',
      score: 4,
      difficulty: '基础',
      topic: '第6章 数组与字符串',
      tags: ['数组传参', '循环左移', '原地修改'],
      prompt:
        '阅读以下程序，写出运行后的输出：第 1 行为 {{BLANK_1}}，第 2 行为 {{BLANK_2}}。（数字之间用单个英文空格分隔）',
      code: `#include <iostream>
using namespace std;

void shiftLeft(int a[], int n, int k) {
    k %= n;
    for (int t = 0; t < k; t++) {
        int first = a[0];
        for (int i = 0; i < n - 1; i++) a[i] = a[i + 1];
        a[n - 1] = first;
    }
}

int main() {
    int a[5] = {10, 20, 30, 40, 50};
    shiftLeft(a, 5, 2);
    for (int i = 0; i < 5; i++) cout << a[i] << (i < 4 ? " " : "\\n");
    shiftLeft(a, 5, 6);
    for (int i = 0; i < 5; i++) cout << a[i] << (i < 4 ? " " : "\\n");
    return 0;
}`,
      blanks: [
        { label: '第 1 行输出', accepted: ['30 40 50 10 20'], mode: 'exact_trim' },
        { label: '第 2 行输出', accepted: ['40 50 10 20 30'], mode: 'exact_trim' }
      ],
      explanation:
        '`shiftLeft` 将数组原地循环左移 `k % n` 位：\n1. 初态 `{10, 20, 30, 40, 50}` 左移 `2` 位 → `{30, 40, 50, 10, 20}`，输出第 1 行。\n2. 第二次调用传入 `k = 6`，`6 % 5 = 1`，在上一次已修改的数组基础上继续左移 `1` 位 → `{40, 50, 10, 20, 30}`，输出第 2 行。',
      pitfall: '注意数组传参修改原数组！第二次左移是在 `30 40 50 10 20` 而不是初始数组上进行的。'
    },
    {
      id: 'p6-r2',
      paperId: 'paper-ch6',
      sectionKey: 'reading',
      number: 2,
      type: 'reading',
      score: 4,
      difficulty: '中等',
      topic: '第6章 数组与字符串',
      tags: ['二维数组传参', '方阵转置', '对角线求和'],
      prompt:
        '阅读以下程序，写出运行后的输出：第 1 行为 {{BLANK_1}}，第 2 行为 {{BLANK_2}}。',
      code: `#include <iostream>
using namespace std;

void transpose(int a[][3], int n) {
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            int tmp = a[i][j];
            a[i][j] = a[j][i];
            a[j][i] = tmp;
        }
    }
}

int main() {
    int m[3][3] = {{1, 2, 3}, {4, 5, 6}, {7, 8, 9}};
    transpose(m, 3);
    cout << m[0][1] << " " << m[1][2] << " " << m[2][0] << endl;
    int sum = 0;
    for (int i = 0; i < 3; i++) sum += m[i][i] + m[i][2 - i];
    cout << sum << endl;
    return 0;
}`,
      blanks: [
        { label: '第 1 行输出', accepted: ['4 8 3'], mode: 'exact_trim' },
        { label: '第 2 行输出', accepted: ['30'], mode: 'exact_trim' }
      ],
      explanation:
        '1. `transpose` 对 3×3 方阵原地转置，转置后的矩阵 `m` 为：\n   第 0 行：`1 4 7`\n   第 1 行：`2 5 8`\n   第 2 行：`3 6 9`\n2. 第 1 行输出 `m[0][1]=4`、`m[1][2]=8`、`m[2][0]=3`，即 `4 8 3`。\n3. 循环累加主副对角线元素：\n   • `i = 0`：`m[0][0] + m[0][2] = 1 + 7 = 8`\n   • `i = 1`：`m[1][1] + m[1][1] = 5 + 5 = 10`（中心元素 `5` 被累加两次！）\n   • `i = 2`：`m[2][2] + m[2][0] = 9 + 3 = 12`\n   总和 `sum = 8 + 10 + 12 = 30`。',
      pitfall: '奇数阶方阵的主、副对角线交点 `m[1][1]` 在 `m[i][i] + m[i][2 - i]` 中会被加上两次，切勿擅自扣掉一个 5！'
    },
    {
      id: 'p6-r3',
      paperId: 'paper-ch6',
      sectionKey: 'reading',
      number: 3,
      type: 'reading',
      score: 4,
      difficulty: '基础',
      topic: '第6章 数组与字符串',
      tags: ['std::string', 'std::map', '范围for'],
      prompt:
        '阅读以下程序，写出运行后的输出：第 1 行为 {{BLANK_1}}，第 2 行为 {{BLANK_2}}。（注意冒号与空格均为英文半角，忽略行尾空格）',
      code: `#include <iostream>
#include <string>
#include <map>
using namespace std;

int main() {
    string s = "cpp2026cpp";
    map<char, int> freq;
    for (char c : s) {
        if (c >= 'a' && c <= 'z') freq[c]++;
    }
    cout << freq.size() << endl;
    for (const auto& kv : freq) {
        cout << kv.first << ":" << kv.second << " ";
    }
    cout << endl;
    return 0;
}`,
      blanks: [
        { label: '第 1 行输出', accepted: ['2'], mode: 'exact_trim' },
        { label: '第 2 行输出', accepted: ['c:2 p:4'], mode: 'exact_trim' }
      ],
      explanation:
        '1. 遍历 `"cpp2026cpp"`，仅统计小写字母 `a~z`（数字 `2026` 被过滤）：`\'c\'` 出现 2 次，`\'p\'` 出现 4 次。\n2. `freq` 中共有 2 个键，第 1 行输出 `2`。\n3. `map` 按键升序输出（`\'c\' < \'p\'`），第 2 行输出 `c:2 p:4`。'
    },
    {
      id: 'p6-r4',
      paperId: 'paper-ch6',
      sectionKey: 'reading',
      number: 4,
      type: 'reading',
      score: 4,
      difficulty: '中等',
      topic: '第6章 数组与字符串',
      tags: ['C++17结构化绑定', 'std::map', '隐式插零陷阱'],
      prompt:
        '阅读以下符合 C++17 标准的程序，写出运行后的输出：第 1 行为 {{BLANK_1}}，第 2 行为 {{BLANK_2}}。（注意等号与空格均为英文半角，忽略行尾空格）',
      code: `#include <iostream>
#include <map>
#include <string>
using namespace std;

int main() {
    map<string, int> score = {{"math", 90}, {"cpp", 95}};
    if (score["eng"] == 0) {
        score["cpp"] += 5;
    }
    cout << score.size() << endl;
    for (const auto& [k, v] : score) {
        cout << k << "=" << v << " ";
    }
    cout << endl;
    return 0;
}`,
      blanks: [
        { label: '第 1 行输出', accepted: ['3'], mode: 'exact_trim' },
        { label: '第 2 行输出', accepted: ['cpp=100 eng=0 math=90'], mode: 'exact_trim' }
      ],
      explanation:
        '1. 初始 `score` 中只有 `"cpp"`（95）和 `"math"`（90）两个键。\n2. 执行 `if (score["eng"] == 0)` 时，由于 `"eng"` 不存在，`score["eng"]` 自动插入 `{"eng", 0}` 并返回 `0`，条件 `0 == 0` 成立，执行 `score["cpp"] += 5` 使 `"cpp"` 变为 `100`。\n3. 此时 `score` 共有 **3** 个键，第 1 行输出 `3`。\n4. C++17 结构化绑定 `for (const auto& [k, v] : score)` 按键字典序升序（`"cpp" < "eng" < "math"`）遍历，第 2 行输出 `cpp=100 eng=0 math=90`。',
      pitfall: '两个高频考点叠加：① `if (score["eng"] == 0)` 悄悄往 `map` 里塞进了 `eng=0`；② `map` 始终按键字典序升序输出，与初始化列表书写顺序无关！'
    },

    // ---- 四、完善程序 (2题，6分 + 6分 = 12分) ----
    {
      id: 'p6-c1',
      paperId: 'paper-ch6',
      sectionKey: 'complete',
      number: 1,
      type: 'complete',
      score: 6,
      difficulty: '基础',
      topic: '第6章 数组与字符串',
      tags: ['二分查找', '闭区间边界'],
      prompt:
        '补全升序数组的二分查找函数 `binarySearch`，若找到 `target` 返回其下标，否则返回 `-1`。\n本程序运行应输出：`5`',
      code: `#include <iostream>
using namespace std;

int binarySearch(const int a[], int n, int target) {
    int left = 0, right = n - 1;
    while ({{BLANK_1}}) {
        int mid = left + (right - left) / 2;
        if (a[mid] == target) return mid;
        else if (a[mid] < target)
            {{BLANK_2}};
        else
            {{BLANK_3}};
    }
    return -1;
}

int main() {
    int a[] = {2, 5, 8, 12, 16, 23, 38, 56};
    int n = sizeof(a) / sizeof(a[0]);
    cout << binarySearch(a, n, 23) << endl;
    return 0;
}`,
      blanks: [
        {
          label: '填空 1（闭区间循环条件）',
          accepted: ['left <= right', 'right >= left'],
          mode: 'cpp_expr'
        },
        {
          label: '填空 2（目标在右半区时更新左边界）',
          accepted: ['left = mid + 1'],
          mode: 'cpp_expr'
        },
        {
          label: '填空 3（目标在左半区时更新右边界）',
          accepted: ['right = mid - 1'],
          mode: 'cpp_expr'
        }
      ],
      explanation:
        '标准闭区间 `[left, right]` 二分模板：\n• 填空 1：`left <= right` 保证区间剩单元素时也能检查；\n• 填空 2：`a[mid] < target` 说明目标一定在 `mid` 右侧，收缩为 `left = mid + 1`；\n• 填空 3：`a[mid] > target` 说明目标一定在 `mid` 左侧，收缩为 `right = mid - 1`。'
    },
    {
      id: 'p6-c2',
      paperId: 'paper-ch6',
      sectionKey: 'complete',
      number: 2,
      type: 'complete',
      score: 6,
      difficulty: '基础',
      topic: '第6章 数组与字符串',
      tags: ['字符数组', '双下标压缩', '结束符'],
      prompt:
        '补全函数 `removeChar(char s[], char ch)`，原地删除 C 风格字符串 `s` 中出现的所有字符 `ch`。\n本程序运行将输出：`bnns`',
      code: `#include <iostream>
using namespace std;

void removeChar(char s[], char ch) {
    int k = 0;
    for (int i = 0; {{BLANK_1}}; i++) {
        if ({{BLANK_2}}) {
            s[k++] = s[i];
        }
    }
    {{BLANK_3}};
}

int main() {
    char str[100] = "bananas";
    removeChar(str, 'a');
    cout << str << endl;
    return 0;
}`,
      blanks: [
        {
          label: '填空 1（字符串遍历终止条件）',
          accepted: ["s[i] != '\\0'", 's[i]', 's[i] != 0', 'i < strlen(s)'],
          mode: 'cpp_expr'
        },
        {
          label: '填空 2（保留非目标字符的条件）',
          accepted: ['s[i] != ch', 'ch != s[i]'],
          mode: 'cpp_expr'
        },
        {
          label: '填空 3（写入新字符串结束符）',
          accepted: ["s[k] = '\\0'", 's[k] = 0'],
          mode: 'cpp_expr'
        }
      ],
      explanation:
        '经典的快慢双下标原地过滤算法：\n• 填空 1：遍历直到遇到 C 字符串结束符 `\'\\0\'`；\n• 填空 2：凡是不等于 `ch` 的字符都拷贝到慢下标 `s[k++]` 处；\n• 填空 3：**务必在末尾补上结束符 `s[k] = \'\\0\'`**，否则输出时会把原字符串尾部的残留字符一并打印出来！',
      pitfall: '忘记写 `s[k] = \'\\0\'` 会导致 `"bananas"` 删除 `\'a\'` 后输出 `"bnnsnas"`！'
    },
    {
      id: 'p6-c3',
      paperId: 'paper-ch6',
      sectionKey: 'complete',
      number: 3,
      type: 'complete',
      score: 4,
      difficulty: '基础',
      topic: '第6章 数组与字符串',
      tags: ['秦九韶算法', 'Horner法则', '多项式求值'],
      prompt:
        '补全函数 `horner(const double a[], int n, double x)`，利用**秦九韶（Horner）算法**在 $O(n)$ 时间内计算 $n$ 次多项式 $P(x) = a_0 + a_1 x + a_2 x^2 + \\dots + a_n x^n$ 的值（其中 `a[i]` 对应 $x^i$ 的系数）。\n本程序计算 $P(2) = 1 + 2\\times 2 + 3\\times 2^2$，应输出：`17`',
      code: `#include <iostream>
using namespace std;

double horner(const double a[], int n, double x) {
    double res = {{BLANK_1}};
    for (int i = n - 1; i >= 0; --i) {
        res = {{BLANK_2}};
    }
    return res;
}

int main() {
    double coef[] = {1.0, 2.0, 3.0}; // P(x) = 1 + 2x + 3x^2
    cout << horner(coef, 2, 2.0) << endl;
    return 0;
}`,
      blanks: [
        {
          label: '填空 1（初始化为最高次项系数）',
          accepted: ['a[n]'],
          mode: 'cpp_expr'
        },
        {
          label: '填空 2（秦九韶递推更新公式）',
          accepted: ['res * x + a[i]', 'x * res + a[i]', 'a[i] + res * x', 'a[i] + x * res'],
          mode: 'cpp_expr'
        }
      ],
      explanation:
        '秦九韶算法将多项式写成嵌套乘法：$P(x) = (((a_n x + a_{n-1})x + \\dots)x + a_1)x + a_0$。\n• 填空 1：初值取最高次项系数 `a[n]`；\n• 填空 2：每轮将当前累积结果乘以 `x` 再加上低一次项系数 `a[i]`，即 `res = res * x + a[i]`。\n代入样例：`res = 3` → `i=1`: `3*2+2 = 8` → `i=0`: `8*2+1 = 17`。',
      pitfall: '必须从最高次 `a[n]` 往最低次 `a[0]` 逆序递推，若从 `a[0]` 正序算会得到完全错误的结果！'
    },

    // ---- 五、程序设计 (2题，9分 + 9分 = 18分) ----
    {
      id: 'p6-p1',
      paperId: 'paper-ch6',
      sectionKey: 'coding',
      number: 1,
      type: 'coding',
      score: 9,
      difficulty: '中等',
      topic: '第6章 数组与字符串',
      tags: ['二维数组', '矩阵鞍点', '行列极值'],
      prompt:
        '给定一个 `m × n` 的整数矩阵（行下标 `0 ~ m-1`，列下标 `0 ~ n-1`）。如果矩阵中某个元素 `a[i][j]` 同时满足：**它是第 `i` 行的最大值（允许并列最大），且是第 `j` 列的最小值（允许并列最小）**，则称位置 `(i, j)` 为该矩阵的一个**鞍点**。\n请编写程序找出矩阵中的所有鞍点。',
      inputFormat:
        '第一行输入两个正整数 m 和 n（1 <= m, n <= 20）；\n接下来 m 行，每行输入 n 个整数，表示矩阵元素。',
      outputFormat:
        '按行优先顺序（行下标从小到大，同行按列下标从小到大）每行输出一个鞍点，格式为 `row col val`；\n如果矩阵中不存在任何鞍点，则输出 `None`。',
      samples: [
        { input: '3 3\n1 2 3\n4 5 6\n7 8 9', output: '0 2 3', hint: '第 0 行最大值为 3，第 2 列最小值为 3' },
        { input: '2 2\n1 4\n3 2', output: 'None' }
      ],
      starterCode: `#include <iostream>
using namespace std;

int main() {
    int m, n;
    cin >> m >> n;
    int a[20][20];
    // 读入矩阵并寻找所有鞍点
    return 0;
}`,
      referenceAnswers: p6P1Refs,
      referenceSolutions: p6P1Refs,
      rubric: [
        '使用标准定长二维数组（如 int a[20][20]）正确读入 m × n 矩阵',
        '正确求出每行的最大值（rowMax）与每列的最小值（colMin），初值设为该行/列首元素而非写死 0',
        '正确判断 a[i][j] == rowMax[i] && a[i][j] == colMin[j]（兼容同行或同列存在并列极值的情况）',
        '按行优先格式输出 `row col val`，无鞍点时正确输出 `None`'
      ],
      explanation:
        '预先用一维数组 `rowMax[20]` 统计每行最大值、`colMin[20]` 统计每列最小值，随后再二重循环检查 `a[i][j] == rowMax[i] && a[i][j] == colMin[j]`。这样不仅时间复杂度最优（$O(mn)$），而且天然兼容同行有多个相同最大值的边界情况。',
      pitfall: '初始化最大值/最小值时切忌硬编码 `0`（矩阵可能全为负数或全为大正数），应初始化为该行/列的第一个元素 `a[i][0]` / `a[0][j]`。'
    },
    {
      id: 'p6-p2',
      paperId: 'paper-ch6',
      sectionKey: 'coding',
      number: 2,
      type: 'coding',
      score: 9,
      difficulty: '中等',
      topic: '第6章 数组与字符串',
      tags: ['getline换行陷阱', 'std::string', 'std::map', '词频统计'],
      prompt:
        '输入 `n` 行由英文字母和空格组成的短句（每行首尾及单词之间可能存在多个连续空格）。请将所有单词**不区分大小写**（统一转为小写）进行全局词频统计，并按单词的**字典序升序**输出每个不同单词及其总出现次数。',
      inputFormat:
        '第一行输入正整数 n（1 <= n <= 20）；\n接下来 n 行，每行是一句包含英文字母和空格的字符串（长度不超过 200）。',
      outputFormat: '按单词字典序升序输出，每行格式为 `word count`（均为小写单词，中间一个空格）。',
      samples: [
        {
          input: '2\n  Cpp   is   Fun\nfun is   cpp',
          output: 'cpp 2\nfun 2\nis 2',
          hint: '注意 cin >> n 后必须先用 cin.ignore() 吞掉换行符，再循环调用 getline！'
        }
      ],
      starterCode: `#include <iostream>
#include <string>
#include <map>
#include <cctype>
using namespace std;

int main() {
    int n;
    cin >> n;
    cin.ignore(); // 清除残留换行符
    // 逐行读取、切分单词、转小写并用 map 统计输出
    return 0;
}`,
      referenceAnswers: p6P2Refs,
      referenceSolutions: p6P2Refs,
      rubric: [
        '在 cin >> n 后正确调用 cin.ignore() 或 cin.get() 清除行尾换行符',
        '使用 getline(cin, line) 逐行读取含空格短句，并正确处理首尾/词间多个连续空格',
        '将所有字母统一转为小写（使用 tolower 或 ASCII 偏移 +32）',
        '使用 std::map<string, int> 统计词频并按字典序准确输出 `word count`'
      ],
      explanation:
        '本题综合考查第 6 章三大现代 C++14 高频技能：① `cin >> n` 后接 `cin.ignore()` 再 `getline`；② 利用 `istringstream` 或手动扫描跳过连续空格提取单词并统一 `tolower`；③ 利用 `std::map<string, int>` 自动按键字典序维护词频。',
      pitfall: '若手动循环扫描 `line`，循环结束时（行尾不以空格结尾时）别忘了把最后一个累积的 `word` 也计入 `freq`！参考答案 1 用 `j <= line.size()` 统一触发收尾，非常简洁防漏。'
    }
  ];

  // 注册第 5 章与第 6 章的精讲数据及章节过关练
  window.ZHS_BANK.registerChapter(ch5);
  window.ZHS_BANK.registerPaper(paperCh5, questionsCh5);
  window.ZHS_BANK.registerChapter(ch6);
  window.ZHS_BANK.registerPaper(paperCh6, questionsCh6);
})();
