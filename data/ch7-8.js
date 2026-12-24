/* 《新标准 C++ 程序设计（第2版）》（严悍、陆建峰、衷宜，东南大学出版社）
 * 第 7 章 结构、枚举与联合体 & 第 8 章 指针与引用
 * 教材精讲数据 + 分章过关练题库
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

  // =========================================================================
  // 第 7 章：结构、枚举与联合体（教材精讲 · 5 小节）
  // =========================================================================
  var ch7 = {
    id: 'ch7',
    number: 7,
    title: '第7章 结构、枚举与联合体',
    subtitle: '自定义复合数据类型、内存对齐 sizeof、位域、作用域枚举与类型别名',
    topic: '第7章 结构、枚举与联合体',
    paperId: 'paper-ch7',
    examWeight: '高频核心 · 期末约占 12%~15%',
    estimatedMinutes: 45,
    summary:
      '本章系统讲解面向过程阶段最核心的用户自定义数据类型：将不同类型数据打包的结构体 struct（含嵌套结构、结构体数组、传参方式及必考的内存对齐 sizeof 计算）、按位压缩存储的位域、提高可读性的传统 enum 与 C++11 强类型作用域枚举 enum class、共享内存的联合体 union，以及 typedef 与 C++11 using 类型别名。',
    objectives: [
      '熟练定义结构体、进行聚合初始化与成员访问，掌握嵌套结构体与结构体数组操作',
      '精准掌握结构体值传递、const 引用传递与指针传递的开销与修改语义差异',
      '熟练运用自然对齐规则手算含基本类型、数组及嵌套结构体的 sizeof 大小',
      '区分传统 enum 与 C++11 enum class 的作用域与类型安全差异，掌握 union 共享内存与大小对齐规则',
      '理解位域的基本语法与限制，区分 typedef / using 与 #define 宏替换的本质差异'
    ],
    sections: [
      {
        id: 'ch7-s1',
        sectionNo: '7.1',
        title: '结构体 struct 定义、初始化、成员访问、嵌套结构体与 C++17 结构化绑定',
        importance: '必考',
        summary:
          '结构体（struct）允许把多个不同类型的数据成员组合成一个逻辑整体（如学生档案、平面坐标、日期）。在 C++ 中，结构体名本身就是合法的类型名；C++17 还引入了结构体**结构化绑定（Structured Bindings）**，可一行将成员解包为独立变量或引用。',
        keyPoints: [
          '定义语法：`struct 类型名 { 成员列表 };`，**末尾分号 `;` 绝对不能漏**；仅定义类型时不分配内存，定义变量时才分配空间。',
          '聚合初始化：支持 `Point p = {3, 4};` 或 C++11 列表初始化 `Point p{3, 4};`；若只提供部分初值（如 `Point p{3};`），剩余未指定成员自动零初始化为 `0`；C++11 起允许在定义时给成员写默认初始值（如 `int score = 0;`）。',
          '成员访问与嵌套结构体：结构体变量用 `.` 访问成员；一个结构体可嵌套另一已定义结构体，链式访问如 `s.birth.month`。同类型结构体**支持整体赋值**（`s2 = s1;`），但**不支持直接 `==` 比较或直接 `cin >> s` / `cout << s`**。',
          '**C++17 结构体结构化绑定（教材新标准必会）**：\n  • **值拷贝绑定** `auto [id, score] = stu;`：先拷贝一份结构体副本，修改 `score` **不会**影响原结构体 `stu`；\n  • **引用绑定** `auto &[id, score] = stu;`：`id` 和 `score` 直接绑定到原成员，修改 `score` 会**同步改写** `stu.score`；\n  • **只读常量引用绑定** `const auto &[id, score] = stu;`：零拷贝且防误改；\n  • **数量匹配规则**：方括号中声明的名字个数必须与结构体全部非静态成员个数**严格相等**（不能多也不能少），且必须用 `auto`（不可直接写具体类型 `int [a, b]`）。'
        ],
        code: `#include <iostream>
#include <string>
using namespace std;

struct Date {
    int year;
    int month;
    int day;
};

struct Student {
    int id;
    string name;
    Date birth;        // 嵌套结构体成员
    double gpa = 0.0;  // C++11 默认成员初始值
};

int main() {
    Student s1 = {202501, "Lin", {2006, 9, 1}, 3.85};
    Student s2 = {202502, "Chen", {2006, 10, 15}}; // gpa 自动采用 0.0
    Student s3 = s1;   // 同类型结构体允许整体赋值
    s3.birth.day = 18; // 链式访问嵌套成员，不影响 s1

    // C++17 结构化绑定：值绑定 vs 引用绑定
    auto [idCopy, nameCopy, birthCopy, gpaCopy] = s1;
    gpaCopy = 4.0;     // 只改副本，s1.gpa 仍为 3.85

    auto &[idRef, nameRef, birthRef, gpaRef] = s2;
    gpaRef = 3.9;      // 引用绑定，直接修改 s2.gpa 为 3.9

    cout << s1.name << " gpa=" << s1.gpa << " s2.gpa=" << s2.gpa << endl;
    cout << s3.name << " day=" << s3.birth.day << endl;
    return 0;
}`,
        codeCaption: '嵌套结构体初始化、整体赋值与 C++17 结构化绑定（值绑定 vs 引用绑定）示例',
        table: {
          headers: ['C++17 结构化绑定写法', '底层语义', '修改绑定变量是否影响原结构体', '典型适用场景'],
          rows: [
            ['auto [a, b] = stu;', '按值拷贝整个结构体到隐藏临时副本', '否（只改副本，原结构体不变）', '需要独立副本进行计算或修改'],
            ['auto &[a, b] = stu;', '左值引用直接绑定原结构体各成员', '是（直接修改 `stu` 对应成员）', '原地批量修改结构体多个字段'],
            ['const auto &[a, b] = stu;', '只读常量引用绑定原结构体各成员', '编译报错（禁止修改）', '只读解包大结构体（零拷贝最推荐）']
          ]
        },
        traps: [
          '结构体定义右大括号后忘记写分号 `;`，会引发后续 `int main()` 报一连串莫名编译错误。',
          'C++17 结构化绑定必须使用 `auto`（不能写 `int [a, b] = p;`），且绑定变量个数必须与结构体成员总数严格一致，否则直接编译报错。',
          '不能在结构体内部直接包含**自身类型的实体成员**（如 `struct Node { Node next; };` 大小无限大，编译报错），只能包含指向自身类型的指针 `Node *next;`（第 8 章单向链表核心）。'
        ],
        quickCheck: {
          prompt: '设有定义 `struct Point { int x; int y; }; Point a = {3, 4}, b;`。在未编写任何额外代码的前提下，下列语句**非法**的是：',
          options: [
            { key: 'A', text: 'b = a;', isCode: true },
            { key: 'B', text: 'Point c{5};', isCode: true },
            { key: 'C', text: 'if (a == b) cout << "same";', isCode: true },
            { key: 'D', text: 'Point arr[2] = {{1, 2}, {3, 4}};', isCode: true }
          ],
          answer: 'C',
          explanation:
            '同类型结构体支持整体赋值（A 合法）、C++11 部分列表初始化（B 合法，`c.y` 为 `0`）以及结构体数组初始化（D 合法）；但结构体默认不支持 `==` 比较运算（C 非法，需逐成员比较 `a.x == b.x && a.y == b.y`）。'
        }
      },
      {
        id: 'ch7-s2',
        sectionNo: '7.2',
        title: '结构体数组、传参方式与内存对齐（sizeof 计算必考）',
        importance: '必考',
        summary:
          '批量记录通常存放在结构体数组中。函数间传递结构体有值传递、指针传递和引用传递三种方式；而结构体在内存中并非简单无缝拼接，必须遵循硬件内存对齐规则，因此 `sizeof(struct)` 往往大于各成员大小之和。',
        keyPoints: [
          '结构体数组：`Stu a[3] = {{101, 90}, {102, 85}, {103, 95}};`，访问第 `i` 个元素成员写作 `a[i].score`。数组传参时同样退化为指向首元素的指针 `Stu *`。',
          '结构体传参三原则：① **值传递** `void f(Stu s)` 会拷贝整个结构体，不修改实参，结构体较大时开销高；② **只读推荐 `const Stu &s`**（零拷贝且防止误改）；③ **需要修改实参用 `Stu &s` 或 `Stu *p`**。',
          '**内存对齐三大规则（主流 32/64 位默认自然对齐）**：\n  1) 第一个成员位于偏移量 `0` 处；\n  2) 每个后续成员的起始偏移量必须是其**自身对齐值**（基本类型即 `sizeof(类型)`）的整数倍，不足则在其前填充空白字节（padding）；\n  3) 结构体**总大小**必须是所有成员中**最大对齐值**的整数倍（末尾补齐）。',
          '嵌套结构体对齐：内层结构体整体按其**内部最大成员的对齐值**对齐（而非按内层结构体总大小对齐！）。',
          '空间优化：按成员类型**从大到小**（如 `double -> int -> short -> char`）或从小到大集中排列，可显著减少中间填充字节。C++ 中空结构体 `struct Empty {};` 占 `1` 字节（确保不同变量地址唯一）。'
        ],
        code: `#include <iostream>
using namespace std;

// 主流自然对齐：char(1), short(2), int(4), double(8)
struct BadOrder {
    char c1;   // offset 0 (1B), 填充 1..3 (3B)
    int x;     // offset 4..7 (4B)
    char c2;   // offset 8 (1B), 尾补齐 9..11 (3B) -> 共 12B
};

struct GoodOrder {
    int x;     // offset 0..3 (4B)
    char c1;   // offset 4 (1B)
    char c2;   // offset 5 (1B), 尾补齐 6..7 (2B) -> 共 8B
};

void addBonus(GoodOrder &g, int delta) { // 引用传参可修改实参
    g.x += delta;
}

int main() {
    cout << "sizeof(BadOrder)  = " << sizeof(BadOrder) << endl;
    cout << "sizeof(GoodOrder) = " << sizeof(GoodOrder) << endl;
    GoodOrder item{80, 'A', 'B'};
    addBonus(item, 5);
    cout << "item.x = " << item.x << endl;
    return 0;
}`,
        codeCaption: '结构体成员排列对 sizeof 的影响与引用传参示例',
        table: {
          headers: ['结构体定义（常规自然对齐）', '各成员偏移量分布', '最大对齐值', 'sizeof 结果'],
          rows: [
            ['struct { char a; int b; char c; }', 'a@0, pad(1..3), b@4..7, c@8, pad(9..11)', '4', '12 字节'],
            ['struct { int b; char a; char c; }', 'b@0..3, a@4, c@5, pad(6..7)', '4', '8 字节'],
            ['struct { char a; short b; int c; }', 'a@0, pad(1), b@2..3, c@4..7', '4', '8 字节'],
            ['struct { char a; double d; char c; }', 'a@0, pad(1..7), d@8..15, c@16, pad(17..23)', '8', '24 字节'],
            ['struct { double d; int b; char a; }', 'd@0..7, b@8..11, a@12, pad(13..15)', '8', '16 字节']
          ]
        },
        traps: [
          '千万不要直接把各成员的 `sizeof` 简单相加！例如 `{char, int, char}` 是 `12` 而不是 `6`。',
          '容易漏掉“第 3 条规则（末尾补齐）”：例如 `{int, char}` 中 `int@0..3`, `char@4`，不补齐是 5，但必须向上补齐到最大对齐值 4 的倍数，结果是 `8`！',
          '若结构体中含数组 `char name[5]`，数组的对齐值等于其**元素类型**的对齐值（`char` 为 `1`），而不是数组总长度 `5`。'
        ],
        quickCheck: {
          prompt: '在常规自然对齐环境（`char` 占 1 字节、`short` 占 2 字节、`int` 占 4 字节）下，以下结构体的 `sizeof(S)` 为：',
          code: `struct S {
    char a;
    short b;
    int c;
    char d;
};`,
          options: [
            { key: 'A', text: '8', isCode: true },
            { key: 'B', text: '9', isCode: true },
            { key: 'C', text: '12', isCode: true },
            { key: 'D', text: '16', isCode: true }
          ],
          answer: 'C',
          explanation:
            '逐字节推演：`a` 在偏移 0（1B）；`b` 需 2 字节对齐，填充偏移 1 后放在 2..3（2B）；`c` 需 4 字节对齐，恰好放在 4..7（4B）；`d` 放在偏移 8（1B）。当前共 9 字节，最大成员对齐值为 4，尾补齐到 4 的倍数得 `12` 字节。'
        }
      },
      {
        id: 'ch7-s3',
        sectionNo: '7.3',
        title: '位域（Bit-field）基础与内存压缩',
        importance: '了解',
        summary:
          '当某些状态标志只需要几个二进制位（如 0/1 开关、0~7 的状态码）时，可在结构体中使用位域，将多个字段紧凑打包到同一个整型存储单元中，节省内存空间。',
        keyPoints: [
          '声明语法：`整型类型 成员名 : 位宽;`（如 `unsigned int flag : 1;`），类型必须为整型（如 `unsigned int`、`int`、`unsigned char`、`bool`）或枚举类型，不能是 `float`/`double`。',
          '表示范围：无符号 `k` 位位域可表示 `0 ~ (2^k - 1)`；有符号 `k` 位位域通常占 1 位符号位，表示 `-2^(k-1) ~ 2^(k-1)-1`，工程与考试中推荐优先使用 `unsigned` 类型避免符号扩展陷阱。',
          '无名位域：`unsigned int : 3;` 表示空出 3 位不用作占位填充；**0 宽度无名位域** `unsigned int : 0;` 表示强制下一个位域从下一个存储单元的边界重新开始对齐。',
          '位域的严格限制：因为最小可寻址单位是字节（byte），所以**不能对位域取地址 `&`**，不能定义指向位域的指针，不能绑定非 `const` 引用，也不能定义位域数组。'
        ],
        code: `#include <iostream>
using namespace std;

struct StatusReg {
    unsigned int ready : 1;   // 1 位：0~1
    unsigned int mode  : 3;   // 3 位：0~7
    unsigned int       : 4;   // 无名位域：填充跳过 4 位
    unsigned int err   : 2;   // 2 位：0~3
};

int main() {
    StatusReg reg = {1, 5, 2}; // 跳过无名位域依次初始化 ready, mode, err
    cout << "ready=" << reg.ready << " mode=" << reg.mode << " err=" << reg.err << endl;
    cout << "sizeof(StatusReg) = " << sizeof(StatusReg) << endl; // 10 位全部装入 1 个 unsigned int (4 字节)
    return 0;
}`,
        codeCaption: '位域打包多个标志位与无名填充位域示例',
        traps: [
          '给位域赋超出位宽范围的值会发生低位截断（例如 3 位无符号位域存入 `9` 即二进制 `1001`，实际只保留低 3 位 `001` 即 `1`）。',
          '试图写 `&reg.ready` 或 `unsigned int *p = &reg.mode;` 必然编译报错，因为位域没有独立的字节地址。',
          '有符号 1 位位域 `int flag : 1;` 只能表示 `0` 和 `-1`（不能表示 `+1`！），因此 1 位开关务必写成 `unsigned int` 或 `bool`。'
        ]
      },
      {
        id: 'ch7-s4',
        sectionNo: '7.4',
        title: '枚举类型：传统 enum 与 C++11 作用域枚举 enum class',
        importance: '必考',
        summary:
          '枚举用于为一组有限的离散整型常量赋予见名知意的符号名。传统无作用域 `enum` 容易造成名字污染和隐式类型转换隐患，C++11 引入了更安全的强类型作用域枚举 `enum class`（或 `enum struct`）。',
        keyPoints: [
          '枚举值递增规则：若首个枚举量未指定值，默认从 `0` 开始；后续每个未显式赋值的枚举量等于**前一个枚举量的值加 1**。不同枚举量**允许拥有相同的整数值**。',
          '传统 `enum` 特点：枚举量直接暴露在定义所在的外层作用域中（易产生命名冲突）；枚举值可**隐式转换为 `int`** 参与算术或比较运算，但 `int` **不能隐式转换为枚举类型**（需显式强转 `static_cast<Color>(2)`）。',
          'C++11 作用域枚举 `enum class`（`enum struct` 完全等价）：① 访问成员必须加作用域限定符 `类型名::成员名`；② **禁止隐式转换为 `int`**（必须用 `static_cast<int>(...)`）；③ 不同 `enum class` 可以安全使用同名成员。',
          '指定底层整型（C++11）：支持 `enum class Level : unsigned char { LOW, HIGH };`，明确指定枚举占用的字节数（此处固定为 `1` 字节），消除跨平台大小不确定性。'
        ],
        code: `#include <iostream>
using namespace std;

// 1. 传统无作用域枚举
enum Weekday { MON = 1, TUE, WED = 10, THU }; // MON=1, TUE=2, WED=10, THU=11

// 2. C++11 作用域枚举 + 指定底层类型
enum class TrafficLight : unsigned char { RED = 1, YELLOW, GREEN = 5 };
enum class AlertLevel   : unsigned char { RED = 10, ORANGE, GREEN = 20 }; // 同名 RED/GREEN 无冲突

int main() {
    Weekday d = THU;
    cout << "TUE + THU = " << (TUE + d) << endl; // 传统 enum 可隐式转 int：2 + 11 = 13

    TrafficLight tl = TrafficLight::YELLOW;      // 必须加作用域前缀
    cout << "tl = " << static_cast<int>(tl) << endl;         // 输出 2
    cout << "sizeof(TrafficLight) = " << sizeof(tl) << endl; // 底层为 unsigned char -> 1
    return 0;
}`,
        codeCaption: '传统 enum 递增规则与 C++11 enum class 强类型作用域对比',
        table: {
          headers: ['对比维度', '传统枚举 enum', 'C++11 作用域枚举 enum class'],
          rows: [
            ['成员作用域', '暴露在外层作用域，易重名冲突', '限定在枚举内，必须用 `Type::Item` 访问'],
            ['隐式转为 int', '允许（如 `int x = MON;` 合法）', '禁止（必须 `static_cast<int>(Type::Item)`）'],
            ['int 隐式转为枚举', '禁止（必须显式强转）', '禁止（必须显式强转）'],
            ['指定底层类型', 'C++11 起可选 `: 整型`', '支持 `: 整型`（默认底层类型为 `int`）'],
            ['同名成员共存', '同一作用域下两 enum 不能有同名项', '不同 `enum class` 可自由使用同名项']
          ]
        },
        traps: [
          '切勿以为枚举量只能单调递增或不能重复：`enum E { A = 5, B, C = 5, D };` 完全合法，值为 `A=5, B=6, C=5, D=6`！',
          '传统 `enum` 中不能直接对枚举变量做 `d = 2;` 或 `d++;`（整数不能隐式转回枚举类型，编译报错）。',
          '在 `enum class` 语境下，直接写 `cout << TrafficLight::RED;` 会编译报错，因为无法隐式转 `int`，必须强转 `static_cast<int>(TrafficLight::RED)`。'
        ],
        quickCheck: {
          prompt: '已知定义 `enum class Mode : unsigned char { FAST = 1, NORMAL, SAFE = 5 };`，下列语句在标准 C++11 及以上能**正常编译通过**的是：',
          options: [
            { key: 'A', text: 'int x = Mode::NORMAL;', isCode: true },
            { key: 'B', text: 'int x = SAFE;', isCode: true },
            { key: 'C', text: 'int x = static_cast<int>(Mode::NORMAL);', isCode: true },
            { key: 'D', text: 'Mode m = 5;', isCode: true }
          ],
          answer: 'C',
          explanation:
            '`enum class` 是强类型作用域枚举：不能省略作用域直接写 `SAFE`（B 错），不能隐式转换为 `int`（A 错），也不能由整数隐式构造（D 错）。必须使用 `static_cast<int>(Mode::NORMAL)` 显式转换（值为 `2`），故选 C。'
        }
      },
      {
        id: 'ch7-s5',
        sectionNo: '7.5',
        title: '联合体 union（共享内存）与类型别名 typedef / using 组合声明陷阱',
        importance: '必考',
        summary:
          '联合体（union，又称共用体）的所有成员共享同一块起始地址相同的内存区域，同一时刻仅有一个成员有效；类型别名 `typedef` 与 C++11 `using` 可为复杂类型起简洁新名字，二者与指针、数组、`const` 组合时的等价展开是南理工连续多年期末必考压轴点。',
        keyPoints: [
          '联合体共享内存特性：所有成员的起始地址相同（`&u.a == &u.b`）。向新成员写入数据会**覆盖**原有成员的字节内容；常用于互斥字段省内存或按字节拆解整型（注意 x86/x64 主流平台为**小端字节序**：低位字节存放在低地址 `bytes[0]`）。',
          '联合体 `sizeof` 计算规则：`sizeof(union)` 必须**同时满足**两个条件：① 大于等于最大成员的字节数；② 是所有成员中**最大对齐值的整数倍**（因此含 `char raw[9]` 与 `int code` 的联合体大小是 `12` 而非 `9`！）。',
          '联合体初始化：聚合初始化时默认只能初始化**第一个成员**（如 `U u = {10};`）。',
          '**`typedef` / `using` 组合指针与数组声明核心规则（必考）**：类型别名是一个不可拆分的整体类型！\n  • `typedef int* INT; INT a, *b, c[3];` → `a` 是 `int*`，`b` 是指向 `INT` 的指针即 **`int**`**，`c` 是含 3 个 `INT` 的指针数组即 **`int* c[3]`**；\n  • `const INT d = &x;` → `const` 修饰的是整个别名 `INT`（指针本身），故等价于 **`int* const d`**（指针常量：可改 `*d`，不可改 `d`），**绝不是** `const int* d`！\n  • `using Row = int[10]; Row *p; Row m[3];` → `p` 是指向 `int[10]` 的数组指针 **`int (*p)[10]`**，`m` 是二维数组 **`int m[3][10]`**！',
          '`typedef` / `using` vs `#define`：类型别名由编译器在语法分析阶段处理，绑定完整类型；而 `#define` 仅在预处理阶段做纯文本替换，对指针声明会产生致命陷阱！定义数组指针或函数指针别名时，`using` 直观可读性远胜 `typedef`（例如 `using Fn = int(*)(int, int);`）。'
        ],
        code: `#include <iostream>
using namespace std;

union Reg32 {
    unsigned int all;
    unsigned char byte[4]; // 与 all 共享同一块 4 字节内存
};

typedef int* INT;          // 整体类型别名：指向 int 的指针
using   Row = int[3];      // C++11 数组类型别名：含 3 个 int 的数组

int main() {
    Reg32 r;
    r.all = 0x12345678;
    // 在小端序平台（x86/x64）：低字节 0x78 存于低地址 byte[0]
    cout << hex << (int)r.byte[0] << " " << (int)r.byte[3] << dec << endl; // 78 12

    int x = 10, y = 20;
    INT a = &x, *b = &a, c[2] = {&x, &y}; // a:int*, b:int**, c:int*[2]
    const INT d = &x;                     // 等价于 int* const d（右定向！）
    *d = 35;                              // 合法：修改 x 为 35（若写 d=&y 则报错）
    cout << **b << " " << *c[1] << endl;  // 35 20

    Row m[2] = {{1, 2, 3}, {4, 5, 6}};    // 等价于 int m[2][3]
    Row *p = m;                           // 等价于 int (*p)[3]（数组指针）
    cout << p[1][2] << endl;              // 6
    return 0;
}`,
        codeCaption: 'union 小端序共享内存与 typedef / using 组合指针/数组/const 声明演示',
        table: {
          headers: ['别名定义与声明语句', '等价原生 C++ 声明', '精准类型含义与高频陷阱'],
          rows: [
            ['typedef int* INT; INT a, *b;', 'int *a; int **b;', '`a` 为一级指针，`b` 为二级指针 `int**`'],
            ['typedef int* INT; INT c[3];', 'int *c[3];', '指针数组（3 个 `int*`），**不是**数组指针'],
            ['typedef int* INT; const INT p = &x;', 'int * const p = &x;', '指针常量（可改 `*p`、不可改 `p`），切勿文本替换成 `const int*`'],
            ['using Row = int[10]; Row *p;', 'int (*p)[10];', '数组指针（指向含 10 个 `int` 的一维数组）'],
            ['using Row = int[10]; Row m[3];', 'int m[3][10];', '3 行 10 列的二维数组，可安全赋给 `Row *p = m;`'],
            ['#define PINT int*; PINT a, b;', 'int *a, b;', '宏纯文本替换陷阱：`a` 是 `int*`，但 `b` 只是 `int`！']
          ]
        },
        traps: [
          '联合体大小极易漏掉对齐补齐：若成员为 `char s[10]`（10B，对齐 1）和 `int x`（4B，对齐 4），总大小不是 `10`，而是向上对齐到 4 的倍数 `12`！',
          '**`const` + `typedef` 必考陷阱**：给定 `typedef int* INT;`，绝不能用“文本代入”把 `const INT p` 误解为 `const int* p`！`const` 修饰的是整个 `INT` 指针变量，因此等价于 `int* const p`。',
          '`using Row = int[10]; Row *p;` 一定要把 `Row` 当作一个完整单元看：`p` 是指向 `Row`（即 `int[10]`）的指针，即数组指针 `int (*p)[10]`，而非指针数组 `int *p[10]`。'
        ],
        quickCheck: {
          prompt: '在常规自然对齐环境（`char` 占 1 字节、`int` 占 4 字节）下，以下联合体的 `sizeof(Packet)` 为：',
          code: `union Packet {
    char raw[9];
    int code;
};`,
          options: [
            { key: 'A', text: '9', isCode: true },
            { key: 'B', text: '10', isCode: true },
            { key: 'C', text: '12', isCode: true },
            { key: 'D', text: '16', isCode: true }
          ],
          answer: 'C',
          explanation:
            '`raw[9]` 占 9 字节（对齐值 1），`code` 占 4 字节（对齐值 4）。联合体大小须 >= 最大成员大小 `9`，同时是最大对齐值 `4` 的整数倍，因此向上取整为 `12` 字节。'
        }
      }
    ]
  };

  // =========================================================================
  // 第 7 章：章节过关练（paper-ch7 · 17 题 · 总分 70 分）
  // =========================================================================
  var paperCh7 = {
    id: 'paper-ch7',
    chapterId: 'ch7',
    title: '第7章 结构、枚举与联合体 · 章节过关练',
    subtitle: '结构体对齐 sizeof、C++17 结构化绑定、嵌套结构与传参、位域、enum/enum class、union 与 typedef/using 组合声明',
    category: 'chapter_drill',
    year: 2026,
    durationMinutes: 55,
    totalScore: 70,
    badge: '第7章 · 17 题 · 70 分',
    note: '全面对标南理工期末风格，涵盖 8 道单选（16 分，含 typedef/using 组合指针数组压轴辨析）、3 道填空（12 分）、4 道读程（24 分，含 C++17 结构体结构化绑定）、1 道完善程序（6 分）与 1 道结构体综合编程题（12 分）。所有涉及内存对齐或字节序的题目均已明确注明环境前提。',
    sections: [
      { key: 'single', title: '一、单项选择题', desc: '共 8 题，每题 2 分，共 16 分' },
      { key: 'fill', title: '二、填空题', desc: '共 3 题，每题 4 分，共 12 分' },
      { key: 'reading', title: '三、阅读程序', desc: '共 4 题，每题 6 分，共 24 分' },
      { key: 'complete', title: '四、完善程序', desc: '共 1 题，共 6 分' },
      { key: 'coding', title: '五、程序设计', desc: '共 1 题，共 12 分' }
    ]
  };

  var ch7CodingRefs = [
    {
      title: '参考解法 1：std::sort + 比较函数（考场推荐）',
      code: `#include <iostream>
#include <string>
#include <algorithm>
#include <iomanip>
using namespace std;

struct Student {
    int id;
    string name;
    int math;
    int eng;
    int cpp;
    int total;
    double avg;
};

bool cmp(const Student &a, const Student &b) {
    if (a.total != b.total) return a.total > b.total; // 总分降序
    if (a.cpp != b.cpp) return a.cpp > b.cpp;         // C++ 成绩降序
    return a.id < b.id;                               // 学号升序
}

int main() {
    int n;
    cin >> n;
    Student stu[105];
    int failCount = 0;

    for (int i = 0; i < n; i++) {
        cin >> stu[i].id >> stu[i].name >> stu[i].math >> stu[i].eng >> stu[i].cpp;
        stu[i].total = stu[i].math + stu[i].eng + stu[i].cpp;
        stu[i].avg = stu[i].total / 3.0;
        if (stu[i].math < 60 || stu[i].eng < 60 || stu[i].cpp < 60) {
            failCount++;
        }
    }

    sort(stu, stu + n, cmp);

    cout << "FailCount: " << failCount << endl;
    cout << fixed << setprecision(1);
    for (int i = 0; i < n; i++) {
        cout << stu[i].id << " " << stu[i].name << " "
             << stu[i].total << " " << stu[i].avg << endl;
    }
    return 0;
}`
    },
    {
      title: '参考解法 2：手写选择排序（不依赖 <algorithm>）',
      code: `#include <iostream>
#include <string>
#include <iomanip>
using namespace std;

struct Student {
    int id;
    string name;
    int math, eng, cpp, total;
    double avg;
};

bool isBefore(const Student &a, const Student &b) {
    if (a.total != b.total) return a.total > b.total;
    if (a.cpp != b.cpp) return a.cpp > b.cpp;
    return a.id < b.id;
}

int main() {
    int n;
    cin >> n;
    Student stu[105];
    int failCount = 0;

    for (int i = 0; i < n; i++) {
        cin >> stu[i].id >> stu[i].name >> stu[i].math >> stu[i].eng >> stu[i].cpp;
        stu[i].total = stu[i].math + stu[i].eng + stu[i].cpp;
        stu[i].avg = stu[i].total / 3.0;
        if (stu[i].math < 60 || stu[i].eng < 60 || stu[i].cpp < 60) {
            failCount++;
        }
    }

    for (int i = 0; i < n - 1; i++) {
        int best = i;
        for (int j = i + 1; j < n; j++) {
            if (isBefore(stu[j], stu[best])) best = j;
        }
        if (best != i) {
            Student tmp = stu[i];
            stu[i] = stu[best];
            stu[best] = tmp;
        }
    }

    cout << "FailCount: " << failCount << endl;
    cout << fixed << setprecision(1);
    for (int i = 0; i < n; i++) {
        cout << stu[i].id << " " << stu[i].name << " "
             << stu[i].total << " " << stu[i].avg << endl;
    }
    return 0;
}`
    }
  ];

  var ch7Questions = [
    // -------------------- 一、单项选择题 (6题 × 2分 = 12分) --------------------
    {
      id: 'ch7-q1',
      paperId: 'paper-ch7',
      sectionKey: 'single',
      number: 1,
      type: 'single',
      score: 2,
      difficulty: '基础',
      topic: '第7章 结构、枚举与联合体',
      tags: ['结构体定义', '嵌套结构体', '初始化', '整体运算'],
      prompt: '设有如下结构体定义与变量初始化，以下说法**错误**的是：',
      code: `struct Date { int y, m, d; };
struct Student {
    int id;
    Date birth;
    double gpa;
};
Student s1 = {101, {2006, 9, 1}, 3.8};
Student s2 = {102};`,
      options: [
        { key: 'A', text: 's2.birth.y 和 s2.gpa 的初值均为 0', isCode: false },
        { key: 'B', text: 's2 = s1; 合法，会将 s1 的所有成员拷贝给 s2', isCode: false },
        { key: 'C', text: 'cout << s1.birth.m; 会输出 9', isCode: false },
        { key: 'D', text: 'if (s1 == s2) 合法，会自动逐成员比较是否相等', isCode: false }
      ],
      answer: 'D',
      explanation:
        '• A 正确：聚合初始化中仅提供前部分初值时，剩余成员（包括嵌套结构体成员）均自动零初始化为 `0`。\n' +
        '• B 正确：同类型结构体允许整体赋值 `s2 = s1;`。\n' +
        '• C 正确：嵌套结构体用链式 `.` 访问成员，`s1.birth.m` 为 `9`。\n' +
        '• D 错误：C++ 结构体默认不支持直接用 `==`、`!=` 比较整体相等性，必须逐成员比较。',
      pitfall: '同类型结构体允许 `=` 整体赋值，但**不允许**直接 `==` 比较或直接 `cout << s1` 输出！'
    },
    {
      id: 'ch7-q2',
      paperId: 'paper-ch7',
      sectionKey: 'single',
      number: 2,
      type: 'single',
      score: 2,
      difficulty: '中等',
      topic: '第7章 结构、枚举与联合体',
      tags: ['内存对齐', 'sizeof', '成员顺序'],
      prompt: '在常规自然对齐环境（`char` 占 1 字节，`int` 占 4 字节）下，执行以下程序片段的输出是：',
      code: `struct A { char c1; int x; char c2; };
struct B { char c1; char c2; int x; };
cout << sizeof(A) << " " << sizeof(B);`,
      options: [
        { key: 'A', text: '6 6', isCode: true },
        { key: 'B', text: '12 8', isCode: true },
        { key: 'C', text: '8 8', isCode: true },
        { key: 'D', text: '12 12', isCode: true }
      ],
      answer: 'B',
      explanation:
        '按自然对齐规则计算：\n' +
        '• `A`：`c1` 偏移 0（1B），填充 1..3（3B）；`x` 偏移 4..7（4B）；`c2` 偏移 8（1B），末尾按最大对齐值 4 补齐 9..11（3B），故 `sizeof(A) = 12`。\n' +
        '• `B`：`c1` 偏移 0（1B），`c2` 偏移 1（1B），填充 2..3（2B）；`x` 偏移 4..7（4B），总长 8 已是 4 的倍数，故 `sizeof(B) = 8`。\n' +
        '因此输出 `12 8`。',
      pitfall: '成员完全相同但声明顺序不同，结构体占用字节数可能不同！'
    },
    {
      id: 'ch7-q3',
      paperId: 'paper-ch7',
      sectionKey: 'single',
      number: 3,
      type: 'single',
      score: 2,
      difficulty: '基础',
      topic: '第7章 结构、枚举与联合体',
      tags: ['枚举', 'enum', '递增规则'],
      prompt: '已知枚举定义如下，则表达式 `READY + PAUSED + FAILED` 的值为：',
      code: `enum Status { INIT = 2, READY, RUNNING = 10, PAUSED, DONE = 3, FAILED };`,
      options: [
        { key: 'A', text: '15', isCode: true },
        { key: 'B', text: '17', isCode: true },
        { key: 'C', text: '18', isCode: true },
        { key: 'D', text: '编译错误，DONE 与 READY 取值重复', isCode: false }
      ],
      answer: 'C',
      explanation:
        '未显式赋值的枚举量等于前一个枚举量值加 1，且 C++ 允许同一枚举中不同枚举量取相同整数值：\n' +
        '`INIT = 2`，`READY = 3`，`RUNNING = 10`，`PAUSED = 11`，`DONE = 3`，`FAILED = 4`。\n' +
        '传统枚举可隐式转为 `int` 参与运算：`3 + 11 + 4 = 18`。',
      pitfall: '不要误以为枚举值不能重复！枚举量名字不能重复，但对应的整数值完全允许重复。'
    },
    {
      id: 'ch7-q4',
      paperId: 'paper-ch7',
      sectionKey: 'single',
      number: 4,
      type: 'single',
      score: 2,
      difficulty: '中等',
      topic: '第7章 结构、枚举与联合体',
      tags: ['enum class', '作用域枚举', 'C++11'],
      prompt: '关于 C++11 引入的作用域枚举 `enum class`，下列说法**正确**的是：',
      options: [
        { key: 'A', text: 'enum class 的枚举量可以直接隐式转换为 int 参与加减运算', isCode: false },
        { key: 'B', text: '同一作用域下两个不同的 enum class 中不能定义同名的枚举量', isCode: false },
        { key: 'C', text: '可以为 enum class 指定底层整型（如 : unsigned char），访问成员必须加作用域前缀', isCode: false },
        { key: 'D', text: '可以将整数 0 直接隐式赋值给 enum class 类型的变量', isCode: false }
      ],
      answer: 'C',
      explanation:
        '• A 错误：`enum class` 禁止隐式转为 `int`，需显式 `static_cast<int>(...)`。\n' +
        '• B 错误：正是因为枚举量作用域被限制在各自枚举内，不同 `enum class` 可以安全定义同名成员。\n' +
        '• C 正确：`enum class Flag : unsigned char { OK, ERR };` 合法，访问时必须写 `Flag::OK`。\n' +
        '• D 错误：整数不能隐式转换为枚举类型。'
    },
    {
      id: 'ch7-q5',
      paperId: 'paper-ch7',
      sectionKey: 'single',
      number: 5,
      type: 'single',
      score: 2,
      difficulty: '中等',
      topic: '第7章 结构、枚举与联合体',
      tags: ['联合体', 'union', 'sizeof', '内存对齐'],
      prompt: '在常规自然对齐环境（`char` 占 1 字节，`short` 占 2 字节，`int` 占 4 字节）下，以下联合体的 `sizeof(Mix)` 为：',
      code: `union Mix {
    char buf[10];
    int num;
    short tag;
};`,
      options: [
        { key: 'A', text: '10', isCode: true },
        { key: 'B', text: '12', isCode: true },
        { key: 'C', text: '14', isCode: true },
        { key: 'D', text: '16', isCode: true }
      ],
      answer: 'B',
      explanation:
        '联合体总大小须满足：① >= 最大成员大小 `max(10, 4, 2) = 10`；② 是最大成员对齐值 `max(1, 4, 2) = 4` 的整数倍。\n' +
        '大于等于 10 的最小 4 的倍数是 `12`，因此 `sizeof(Mix) == 12`。',
      pitfall: '高频坑点！联合体不是简单取 `max(sizeof(成员))` 得到 10，还必须对齐到最大对齐值 4 的倍数！'
    },
    {
      id: 'ch7-q6',
      paperId: 'paper-ch7',
      sectionKey: 'single',
      number: 6,
      type: 'single',
      score: 2,
      difficulty: '中等',
      topic: '第7章 结构、枚举与联合体',
      tags: ['typedef', 'using', '#define', '指针别名'],
      prompt: '设有以下三行定义，随后声明变量 `P_INT a, b; T_INT c, d; U_INT e, f;`，关于这 6 个变量的类型，说法正确的是：',
      code: `#define P_INT int*
typedef int* T_INT;
using U_INT = int*;`,
      options: [
        { key: 'A', text: 'a, b, c, d, e, f 全部是 int* 类型', isCode: false },
        { key: 'B', text: '只有 a, c, e 是 int*，b, d, f 是 int', isCode: false },
        { key: 'C', text: '只有 b 是 int，其余 5 个变量均为 int*', isCode: false },
        { key: 'D', text: 'using 不能用来定义指针类型别名，编译失败', isCode: false }
      ],
      answer: 'C',
      explanation:
        '• `#define P_INT int*` 仅做文本替换，`P_INT a, b;` 展开为 `int* a, b;`，其中 `*` 只修饰 `a`，故 `a` 是 `int*` 而 `b` 是 `int`。\n' +
        '• `typedef int* T_INT;` 和 C++11 `using U_INT = int*;` 都是真正的类型别名，因此 `c, d, e, f` 全部为 `int*`。\n' +
        '综上，只有 `b` 是 `int`，其余 5 个变量都是 `int*`，选 C。',
      pitfall: '绝对不要用 `#define` 给指针起别名！应统一使用 `using` 或 `typedef`。'
    },
    {
      id: 'ch7-q15',
      paperId: 'paper-ch7',
      sectionKey: 'single',
      number: 7,
      type: 'single',
      score: 2,
      difficulty: '拔高',
      topic: '第7章 结构、枚举与联合体',
      tags: ['typedef', '组合指针声明', '二级指针', '指针数组', 'const陷阱'],
      prompt: '已知如下声明与初始化，关于变量 `a, b, c, d` 的类型及合法操作，说法**错误**的是：',
      code: `typedef int* INT;
int x = 10;
INT a = &x, *b = &a, c[3];
const INT d = &x;`,
      options: [
        { key: 'A', text: 'a 的类型为 int*，b 的类型为二级指针 int**', isCode: false },
        { key: 'B', text: 'c 是包含 3 个 int* 元素的指针数组，等价于 int *c[3];', isCode: false },
        { key: 'C', text: 'd 等价于 const int *d，因此不能执行 *d = 20;', isCode: false },
        { key: 'D', text: '表达式 **b 的值为 10', isCode: false }
      ],
      answer: 'C',
      explanation:
        '把 `typedef int* INT;` 当作整体类型 `int*` 逐一分析：\n' +
        '• A 正确：`a` 是 `INT`（`int*`），`*b` 表示指向 `INT` 的指针，即 `int**`。\n' +
        '• B 正确：`c[3]` 是含 3 个 `INT` 元素的数组，等价于指针数组 `int *c[3];`。\n' +
        '• C 错误：`const INT d` 中 `const` 修饰的是整个指针类型 `INT`，因此 `d` 等价于**指针常量 `int * const d`**（右定向）！可以通过 `*d = 20;` 修改 `x`，真正禁止的是改指向 `d = nullptr;`。\n' +
        '• D 正确：`b` 指向 `a`，`a` 指向 `x`，故 `**b == 10`。',
      pitfall: '南理工连续多年必考陷阱：绝不能像宏一样把 `const INT d` 文本替换成 `const int* d`！`typedef` 绑定的是完整类型，`const INT` 永远是 `int* const`。'
    },
    {
      id: 'ch7-q16',
      paperId: 'paper-ch7',
      sectionKey: 'single',
      number: 8,
      type: 'single',
      score: 2,
      difficulty: '中等',
      topic: '第7章 结构、枚举与联合体',
      tags: ['using', '数组别名', '数组指针', '二维数组'],
      prompt: '在 C++11 及以上标准中，已知以下 `using` 类型别名声明，说法**正确**的是：',
      code: `using Row = int[10];
Row *p;
Row m[3];`,
      options: [
        { key: 'A', text: 'Row *p; 等价于 int *p[10];（指针数组）', isCode: false },
        { key: 'B', text: 'Row *p; 等价于 int (*p)[10];（数组指针），且赋值 p = m; 合法', isCode: false },
        { key: 'C', text: 'Row m[3]; 等价于 int m[10][3];', isCode: false },
        { key: 'D', text: 'sizeof(Row) 等于单个 int* 指针的大小', isCode: false }
      ],
      answer: 'B',
      explanation:
        '`Row` 代表完整类型“含 10 个 `int` 的一维数组”（`int[10]`）：\n' +
        '• `Row *p;` 是指向 `int[10]` 的指针，完全等价于数组指针 `int (*p)[10];`（A 错）。\n' +
        '• `Row m[3];` 是含 3 个 `Row` 元素的数组，完全等价于二维数组 `int m[3][10];`（C 错），其数组名 `m` 退化为 `int (*)[10]`，可直接赋值给 `p = m;`（B 正确）。\n' +
        '• `sizeof(Row) == sizeof(int[10]) == 10 * sizeof(int)`（40 字节，D 错）。',
      pitfall: '用 `using Row = int[10];` 拆解复杂声明时，把 `Row` 视为原子类型即可秒分清数组指针 `Row *p` 与二维数组 `Row m[3]`。'
    },

    // -------------------- 二、填空题 (3题 × 4分 = 12分) --------------------
    {
      id: 'ch7-q7',
      paperId: 'paper-ch7',
      sectionKey: 'fill',
      number: 9,
      type: 'fill',
      score: 4,
      difficulty: '中等',
      topic: '第7章 结构、枚举与联合体',
      tags: ['嵌套结构体', '内存对齐', 'sizeof'],
      prompt:
        '在常规自然对齐环境（`char` 占 1 字节，`double` 占 8 字节）下，已知以下嵌套结构体定义：\n' +
        '`sizeof(Inner)` = {{BLANK_1}}，`sizeof(Outer)` = {{BLANK_2}}。',
      code: `struct Inner {
    char a;
    double d;
};
struct Outer {
    char tag;
    Inner in;
    char tail;
};`,
      blanks: [
        { label: '填空 1（sizeof(Inner)）', accepted: ['16'], mode: 'number' },
        { label: '填空 2（sizeof(Outer)）', accepted: ['32'], mode: 'number' }
      ],
      explanation:
        '1. `Inner`：`a` 在偏移 0（1B），填充 1..7（7B），`d` 在偏移 8..15（8B），总大小 16 是最大对齐值 8 的倍数 → `sizeof(Inner) = 16`（其整体对齐值为 `8`）。\n' +
        '2. `Outer`：`tag` 在偏移 0（1B），`in` 按内部最大对齐值 8 对齐，填充 1..7（7B），`in` 占偏移 8..23（16B）；`tail` 在偏移 24（1B）；`Outer` 最大对齐值为 8，末尾补齐 25..31（7B）→ `sizeof(Outer) = 32`。',
      pitfall: '计算嵌套结构体时，内层 `Inner` 整体按 `8` 字节对齐（不是按 `16` 字节对齐），且 `Outer` 末尾别忘记补齐到 `8` 的倍数。'
    },
    {
      id: 'ch7-q8',
      paperId: 'paper-ch7',
      sectionKey: 'fill',
      number: 10,
      type: 'fill',
      score: 4,
      difficulty: '基础',
      topic: '第7章 结构、枚举与联合体',
      tags: ['结构体传参', '值传递', '引用传递'],
      prompt: '执行以下程序后，输出的两个整数依次为 `p.x` = {{BLANK_1}}，`p.y` = {{BLANK_2}}。',
      code: `#include <iostream>
using namespace std;

struct Vec { int x, y; };

void shiftVal(Vec v, int dx) {
    v.x += dx;
    v.y -= dx;
}
void shiftRef(Vec &v, int dy) {
    v.x *= 2;
    v.y += dy;
}

int main() {
    Vec p = {3, 5};
    shiftVal(p, 4);
    shiftRef(p, 2);
    cout << p.x << " " << p.y << endl;
    return 0;
}`,
      blanks: [
        { label: '填空 1（p.x 的值）', accepted: ['6'], mode: 'number' },
        { label: '填空 2（p.y 的值）', accepted: ['7'], mode: 'number' }
      ],
      explanation:
        '1. `shiftVal(p, 4)` 是按值传递，函数内修改的是形参副本 `v`，调用结束后实参 `p` 依然是 `{3, 5}`。\n' +
        '2. `shiftRef(p, 2)` 是按引用传递，`v` 即 `p` 本身：`p.x = 3 * 2 = 6`，`p.y = 5 + 2 = 7`。\n' +
        '故输出 `6 7`。'
    },
    {
      id: 'ch7-q9',
      paperId: 'paper-ch7',
      sectionKey: 'fill',
      number: 11,
      type: 'fill',
      score: 4,
      difficulty: '拔高',
      topic: '第7章 结构、枚举与联合体',
      tags: ['enum class', '底层类型', '位域', 'sizeof'],
      prompt:
        '在常规环境（`unsigned char` 占 1 字节，`unsigned int` 占 4 字节）下，已知以下定义：\n' +
        '1. `sizeof(Code) + static_cast<int>(Code::WARN)` 的值为 {{BLANK_1}}；\n' +
        '2. `sizeof(Bits)` 的值为 {{BLANK_2}}。',
      code: `enum class Code : unsigned char { OK = 1, WARN, ERR = 5 };

struct Bits {
    unsigned int a : 3;
    unsigned int b : 5;
};`,
      blanks: [
        { label: '填空 1（表达式值）', accepted: ['3'], mode: 'number' },
        { label: '填空 2（sizeof(Bits)）', accepted: ['4'], mode: 'number' }
      ],
      explanation:
        '1. `Code` 显式指定底层类型为 `unsigned char`，故 `sizeof(Code) = 1`；`OK = 1`，后续 `WARN` 递增为 `2`，因此 `1 + 2 = 3`。\n' +
        '2. `Bits` 中两个同类型位域 `a`（3 位）与 `b`（5 位）共占 8 位，小于单个 `unsigned int`（32 位），被紧凑打包进同一个 `unsigned int` 存储单元，故 `sizeof(Bits) = 4`。',
      pitfall: '不要把位域的 8 位直接误算成 1 字节——位域的存储单元类型是 `unsigned int`（4 字节），所以整个结构体占 4 字节。'
    },

    // -------------------- 三、阅读程序 (3题 × 6分 = 18分) --------------------
    {
      id: 'ch7-q10',
      paperId: 'paper-ch7',
      sectionKey: 'reading',
      number: 12,
      type: 'reading',
      score: 6,
      difficulty: '中等',
      topic: '第7章 结构、枚举与联合体',
      tags: ['结构体对齐', 'sizeof', '成员重排'],
      prompt:
        '在常规自然对齐环境（`char` 占 1 字节，`short` 占 2 字节，`int` 占 4 字节，`double` 占 8 字节）下运行以下程序，输出的第 1 行为 {{BLANK_1}}，第 2 行为 {{BLANK_2}}，第 3 行为 {{BLANK_3}}。',
      code: `#include <iostream>
using namespace std;

struct S1 { char a; int b; short c; };
struct S2 { int b; short c; char a; };
struct S3 { short c; double d; char a; };

int main() {
    cout << sizeof(S1) << endl;
    cout << sizeof(S2) << endl;
    cout << sizeof(S3) << endl;
    return 0;
}`,
      blanks: [
        { label: '第 1 行输出', accepted: ['12'], mode: 'exact_trim' },
        { label: '第 2 行输出', accepted: ['8'], mode: 'exact_trim' },
        { label: '第 3 行输出', accepted: ['24'], mode: 'exact_trim' }
      ],
      explanation:
        '逐个按自然对齐规则计算：\n' +
        '• `S1`：`a`@0，填充 1..3，`b`@4..7，`c`@8..9，最大对齐值 4，尾补齐 10..11 → `12`。\n' +
        '• `S2`：`b`@0..3，`c`@4..5，`a`@6，最大对齐值 4，尾补齐 7 → `8`。\n' +
        '• `S3`：`c`@0..1，填充 2..7，`d`@8..15，`a`@16，最大对齐值 8，尾补齐 17..23 → `24`。',
      pitfall: '`S3` 中 `short`（2B）后紧跟 `double`（8B），需要填充 6 字节，且 `char a` 之后还需尾补齐 7 字节，共 24 字节。'
    },
    {
      id: 'ch7-q11',
      paperId: 'paper-ch7',
      sectionKey: 'reading',
      number: 13,
      type: 'reading',
      score: 6,
      difficulty: '拔高',
      topic: '第7章 结构、枚举与联合体',
      tags: ['联合体', 'union', '小端字节序', 'hex输出'],
      prompt:
        '在主流 x86/x64 **小端字节序**环境（`unsigned int` 占 4 字节，`unsigned char` 占 1 字节）下运行以下程序，输出的第 1 行为 {{BLANK_1}}，第 2 行为 {{BLANK_2}}，第 3 行为 {{BLANK_3}}。（提示：`cout << hex` 默认输出小写十六进制且不含前缀 `0x`）',
      code: `#include <iostream>
using namespace std;

union Box {
    unsigned int val;
    unsigned char bytes[4];
};

int main() {
    Box u;
    u.val = 0x12345678;
    cout << hex << (int)u.bytes[0] << " " << (int)u.bytes[1] << endl;
    u.bytes[0] = 0xAB;
    u.bytes[3] = 0x00;
    cout << hex << u.val << endl;
    cout << dec << sizeof(Box) << endl;
    return 0;
}`,
      blanks: [
        { label: '第 1 行输出', accepted: ['78 56'], mode: 'exact_trim' },
        { label: '第 2 行输出', accepted: ['3456ab', '3456AB'], mode: 'exact_trim' },
        { label: '第 3 行输出', accepted: ['4'], mode: 'exact_trim' }
      ],
      explanation:
        '小端序（Little-Endian）将整数的低位字节放在低地址：\n' +
        '1. `u.val = 0x12345678` 在内存中依次存放为：`bytes[0]=0x78`、`bytes[1]=0x56`、`bytes[2]=0x34`、`bytes[3]=0x12`。第 1 行以十六进制输出 `bytes[0]` 和 `bytes[1]`，得 `78 56`。\n' +
        '2. 修改 `bytes[0] = 0xAB`（最低字节）和 `bytes[3] = 0x00`（最高字节）后，内存变为 `[0xAB, 0x56, 0x34, 0x00]`，对应 `u.val = 0x003456AB`。`cout << hex` 不输出前导 0 且默认小写，故第 2 行输出 `3456ab`。\n' +
        '3. 切回十进制 `dec`，`sizeof(Box) = 4`，第 3 行输出 `4`。',
      pitfall: '① 小端序口诀“低低高高”（低字节在低地址 `bytes[0]`）；② `cout << hex` 会持续生效直到遇到 `dec`，且不打印前导 `00`。'
    },
    {
      id: 'ch7-q12',
      paperId: 'paper-ch7',
      sectionKey: 'reading',
      number: 14,
      type: 'reading',
      score: 6,
      difficulty: '中等',
      topic: '第7章 结构、枚举与联合体',
      tags: ['结构体数组', '枚举', '遍历统计'],
      prompt: '运行以下程序后，输出的第 1 行为 {{BLANK_1}}，第 2 行为 {{BLANK_2}}，第 3 行为 {{BLANK_3}}。',
      code: `#include <iostream>
using namespace std;

enum Level { LOW = 1, MID = 2, HIGH = 3 };

struct Job {
    int id;
    Level lv;
    int cost;
};

int main() {
    Job jobs[4] = {
        {1, LOW, 5},
        {2, HIGH, 12},
        {3, MID, 8},
        {4, HIGH, 7}
    };
    int highCnt = 0, total = 0;
    for (int i = 0; i < 4; i++) {
        if (jobs[i].lv == HIGH) {
            highCnt++;
            jobs[i].cost += jobs[i].lv;
        }
        total += jobs[i].cost;
    }
    cout << highCnt << endl;
    cout << jobs[1].cost << " " << jobs[3].cost << endl;
    cout << total << endl;
    return 0;
}`,
      blanks: [
        { label: '第 1 行输出', accepted: ['2'], mode: 'exact_trim' },
        { label: '第 2 行输出', accepted: ['15 10'], mode: 'exact_trim' },
        { label: '第 3 行输出', accepted: ['38'], mode: 'exact_trim' }
      ],
      explanation:
        '逐轮追踪 `for` 循环（注意 `HIGH` 隐式转为整数 `3`）：\n' +
        '• `i = 0`：`lv = LOW`，`cost = 5`，`total = 5`。\n' +
        '• `i = 1`：`lv = HIGH`，`highCnt = 1`，`jobs[1].cost = 12 + 3 = 15`，`total = 5 + 15 = 20`。\n' +
        '• `i = 2`：`lv = MID`，`cost = 8`，`total = 20 + 8 = 28`。\n' +
        '• `i = 3`：`lv = HIGH`，`highCnt = 2`，`jobs[3].cost = 7 + 3 = 10`，`total = 28 + 10 = 38`。\n' +
        '因此 3 行依次输出：`2`、`15 10`、`38`。'
    },
    {
      id: 'ch7-q17',
      paperId: 'paper-ch7',
      sectionKey: 'reading',
      number: 15,
      type: 'reading',
      score: 6,
      difficulty: '中等',
      topic: '第7章 结构、枚举与联合体',
      tags: ['C++17', '结构化绑定', '值绑定', '引用绑定'],
      prompt: '在 C++17 标准下运行以下程序，输出的第 1 行为 {{BLANK_1}}，第 2 行为 {{BLANK_2}}，第 3 行为 {{BLANK_3}}。',
      code: `#include <iostream>
using namespace std;

struct Record {
    int id;
    int score;
};

int main() {
    Record r{101, 80};
    auto [id1, sc1] = r;
    sc1 += 10;
    cout << r.id << " " << r.score << endl;

    auto &[id2, sc2] = r;
    id2 = 102;
    sc2 += 15;
    cout << r.id << " " << r.score << endl;

    const auto &[id3, sc3] = r;
    cout << id3 + sc3 << endl;
    return 0;
}`,
      blanks: [
        { label: '第 1 行输出', accepted: ['101 80'], mode: 'exact_trim' },
        { label: '第 2 行输出', accepted: ['102 95'], mode: 'exact_trim' },
        { label: '第 3 行输出', accepted: ['197'], mode: 'exact_trim' }
      ],
      explanation:
        '1. `auto [id1, sc1] = r;` 是**按值拷贝**的结构化绑定，`sc1 += 10` 只修改了隐藏副本，原结构体 `r` 仍为 `{101, 80}`，第 1 行输出 `101 80`。\n' +
        '2. `auto &[id2, sc2] = r;` 是**引用绑定**，`id2` 与 `sc2` 直接别名 `r.id` 与 `r.score`，执行 `id2 = 102; sc2 += 15;` 后 `r` 变为 `{102, 95}`，第 2 行输出 `102 95`。\n' +
        '3. `const auto &[id3, sc3] = r;` 只读引用绑定 `r`，`102 + 95 = 197`，第 3 行输出 `197`。',
      pitfall: '牢记有没有 `&` 决定是否修改原结构体：`auto [a, b]` 拷贝副本，`auto &[a, b]` 直接操作原成员！'
    },

    // -------------------- 四、完善程序 (1题 × 6分 = 6分) --------------------
    {
      id: 'ch7-q13',
      paperId: 'paper-ch7',
      sectionKey: 'complete',
      number: 16,
      type: 'complete',
      score: 6,
      difficulty: '中等',
      topic: '第7章 结构、枚举与联合体',
      tags: ['结构体数组', '多关键字排序', '选择排序'],
      prompt:
        '下面程序将学生结构体数组按**总分从高到低**排序；若总分相同，则按**学号从小到大**排序。\n' +
        '运行后将依次输出：\n' +
        '`103 187`\n`101 175`\n`102 175`\n\n请补全程序中的三处空白：',
      code: `#include <iostream>
using namespace std;

struct Stu {
    int id;
    int math, cpp, total;
};

// 若 a 应排在 b 前面，返回 true
bool better(const Stu &a, const Stu &b) {
    if (a.total != b.total)
        return {{BLANK_1}};
    return {{BLANK_2}};
}

void sortStu(Stu a[], int n) {
    for (int i = 0; i < n - 1; i++) {
        int best = i;
        for (int j = i + 1; j < n; j++) {
            if (better(a[j], a[best]))
                best = j;
        }
        if (best != i) {
            {{BLANK_3}};
        }
    }
}

int main() {
    Stu s[3] = {{102, 85, 90, 0}, {101, 90, 85, 0}, {103, 92, 95, 0}};
    for (int i = 0; i < 3; i++) s[i].total = s[i].math + s[i].cpp;
    sortStu(s, 3);
    for (int i = 0; i < 3; i++)
        cout << s[i].id << " " << s[i].total << endl;
    return 0;
}`,
      blanks: [
        {
          label: '填空 1（总分降序比较）',
          accepted: ['a.total > b.total', 'b.total < a.total'],
          mode: 'cpp_expr'
        },
        {
          label: '填空 2（学号升序比较）',
          accepted: ['a.id < b.id', 'b.id > a.id'],
          mode: 'cpp_expr'
        },
        {
          label: '填空 3（交换两个结构体元素）',
          accepted: [
            'swap(a[i], a[best])',
            'std::swap(a[i], a[best])',
            'swap(a[best], a[i])',
            'Stu tmp = a[i]; a[i] = a[best]; a[best] = tmp',
            'Stu t = a[i]; a[i] = a[best]; a[best] = t',
            'Stu temp = a[i]; a[i] = a[best]; a[best] = temp'
          ],
          mode: 'cpp_expr'
        }
      ],
      explanation:
        '• **填空 1**：主关键字为总分降序，当 `a.total != b.total` 时，`a` 总分更高则排前面，返回 `a.total > b.total`。\n' +
        '• **填空 2**：总分相同时按学号升序，`a` 学号更小则排前面，返回 `a.id < b.id`。\n' +
        '• **填空 3**：结构体支持整体赋值，直接写 `swap(a[i], a[best])` 或借助临时变量 `Stu tmp = a[i]; a[i] = a[best]; a[best] = tmp;` 交换整个结构体。',
      pitfall: '交换结构体数组元素时，应交换整个结构体变量，不要只交换其中的某个分数成员导致学号与分数错位！'
    },

    // -------------------- 五、程序设计 (1题 × 12分 = 12分) --------------------
    {
      id: 'ch7-q14',
      paperId: 'paper-ch7',
      sectionKey: 'coding',
      number: 17,
      type: 'coding',
      score: 12,
      difficulty: '中等',
      topic: '第7章 结构、枚举与联合体',
      tags: ['结构体数组', '多关键字排序', '统计与格式化输出'],
      prompt:
        '设计结构体 `Student` 存储学生信息（学号 `id`、姓名 `name`、高数 `math`、英语 `eng`、`C++` 成绩 `cpp`、总分 `total`、平均分 `avg`）。\n' +
        '读入 `n` 名学生信息后，完成以下两项任务：\n' +
        '1. 统计至少有一门课不及格（`< 60` 分）的学生人数；\n' +
        '2. 将全部学生按以下规则排序输出：**总分降序**；若总分相同按 **C++ 成绩降序**；若仍相同按**学号升序**。平均分保留 1 位小数。',
      inputFormat:
        '第一行输入正整数 n（1 <= n <= 100）；\n' +
        '接下来 n 行，每行依次输入：学号（整数）、姓名（不含空格字符串）、高数、英语、C++ 成绩（均为整数）。',
      outputFormat:
        '第一行输出 `FailCount: X`（X 为至少一门不及格的人数）；\n' +
        '接下来 n 行，按排序结果每行输出 `学号 姓名 总分 平均分`（以单个空格分隔，平均分保留 1 位小数）。',
      samples: [
        {
          input: '3\n102 Wang 80 85 90\n101 Li 85 80 90\n103 Zhao 55 95 95',
          output: 'FailCount: 1\n101 Li 255 85.0\n102 Wang 255 85.0\n103 Zhao 245 81.7',
          hint: 'Li 和 Wang 总分均为 255 且 C++ 均为 90，按学号升序 Li(101) 在前；Zhao 高数 55 不及格，计入 FailCount'
        }
      ],
      starterCode: `#include <iostream>
#include <string>
#include <algorithm>
#include <iomanip>
using namespace std;

struct Student {
    int id;
    string name;
    int math, eng, cpp, total;
    double avg;
};

int main() {
    int n;
    cin >> n;
    // 在此完成读入、统计、多关键字排序与格式化输出

    return 0;
}`,
      referenceAnswers: ch7CodingRefs,
      referenceSolutions: ch7CodingRefs,
      rubric: [
        '正确定义包含学号、姓名、三科成绩、总分与平均分的 Student 结构体',
        '正确计算总分与浮点平均分（除以 3.0 而非整除 3），并准确统计至少一科 < 60 的人数（使用逻辑或 ||）',
        '正确实现三级关键字排序（总分降序 -> C++ 降序 -> 学号升序），排序参数采用 const 引用避免拷贝',
        '严格按格式输出 FailCount 与保留 1 位小数（fixed << setprecision(1)）'
      ],
      explanation:
        '本题综合考察第 7 章结构体定义、结构体数组存储、`const` 引用比较函数与多关键字排序。注意判断不及格时，只要有一门 `< 60` 即算 1 人（不能按课程次数重复累加），且计算平均分必须用 `total / 3.0`。',
      pitfall: '常见失分点：① 写成 `total / 3` 发生整数除法截断；② 把“至少一科不及格的人数”误算成“不及格的总科次数”；③ 比较函数 `cmp` 忘记满足严格弱序（相等时误用 `>=` 导致 `std::sort` 越界崩溃）。'
    }
  ];

  // =========================================================================
  // 第 8 章：指针与引用（教材精讲 · 7 小节）
  // =========================================================================
  var ch8 = {
    id: 'ch8',
    number: 8,
    title: '第8章 指针与引用',
    subtitle: '指针运算与优先级、数组指针/指针数组、const 指针、动态内存、左值引用、单向链表与 Lambda 入门',
    topic: '第8章 指针与引用',
    paperId: 'paper-ch8',
    examWeight: '压轴核心 · 期末约占 25%~30%',
    estimatedMinutes: 65,
    summary:
      '指针与引用是《新标准 C++ 程序设计（第2版）》面向过程篇的绝对重难点与考试拉分王。本章系统梳理指针基础与算术、四大自增优先级陷阱与结构体指针、一维/二维数组指针辨析、函数指针与返回指针悬空陷阱、void* 与 const 指针、new/delete 动态内存管理，以及左值引用、单向链表核心模板与 C++11 Lambda 表达式入门。',
    objectives: [
      '彻底辨析 *p++、(*p)++、*++p、++*p 以及 p->m 与 *p.m 的优先级与求值顺序',
      '精准区分数组指针 int (*p)[N] 与指针数组 int *p[N]，熟练使用二维数组指针与字符指针',
      '熟练掌握 const 指针“左定值、右定向”口诀、void* 限制、函数指针与返回局部指针的悬空陷阱',
      '规范使用 new/delete 与 new[]/delete[] 管理堆内存，杜绝内存泄漏、重复释放与悬空指针',
      '掌握左值引用、返回引用作左值、数组引用、单向链表增删改查/反转/释放模板及 Lambda 基础语法'
    ],
    sections: [
      {
        id: 'ch8-s1',
        sectionNo: '8.1',
        title: '指针基础、& / * / nullptr 与指针算术运算',
        importance: '必考',
        summary:
          '指针是用来存储内存地址的变量。理解“指针自身的值（所存地址）”与“解引用得到的值（所指对象）”两层含义，以及指针按所指类型大小进行步进的算术规则，是一切指针题的根基。',
        keyPoints: [
          '定义与初始化：`int a = 10; int *p = &a;`。注意 **`int *p, q;` 中 `p` 是 `int*`，而 `q` 是普通 `int`**！声明多个指针需在每个变量前加 `*`（`int *p, *q;`）。',
          '取地址 `&` 与解引用 `*`：`&a` 获取变量 `a` 的首字节地址；`*p` 访问 `p` 所指向的内存单元（可作为左值修改原变量 `*p = 20;`）。',
          '空指针 `nullptr`（C++11 强烈推荐）：未初始化的局部指针是**野指针**，绝不能解引用！C++11 用关键字 `nullptr`（类型为 `std::nullptr_t`）取代传统宏 `NULL`（本质为整数 `0`），避免调用重载函数 `f(int)` 与 `f(int*)` 时的二义性。',
          '指针变量大小：在同一平台下，无论指向 `char`、`int`、`double` 还是大结构体，**所有数据指针大小完全相同**（32 位系统均为 `4` 字节，64 位系统均为 `8` 字节）。',
          '指针算术：① `p + n` 的实际地址偏移量为 `n * sizeof(*p)` 字节（而非简单加 `n` 字节！）；② 指向**同一数组**的两个指针相减 `q - p`，结果是二者相差的**元素个数**（`ptrdiff_t`）；③ 两个指针之间**不能相加、相乘或相除**。'
        ],
        code: `#include <iostream>
using namespace std;

int main() {
    int arr[5] = {10, 20, 30, 40, 50};
    int *p = arr;        // 指向 arr[0]
    int *q = &arr[4];    // 指向 arr[4]
    int *nullp = nullptr;

    cout << "q - p = " << (q - p) << endl;          // 相差元素个数：4
    cout << "*(p + 2) = " << *(p + 2) << endl;      // arr[2]：30
    *p += 5;                                        // 修改 arr[0] 为 15
    cout << "arr[0] = " << arr[0] << endl;
    cout << "nullp is null? " << (nullp == nullptr) << endl;
    return 0;
}`,
        codeCaption: '指针初始化、nullptr 判空、指针偏移与两指针相减示例',
        traps: [
          '`double *dp` 在 64 位系统下占 8 字节，在 32 位系统下占 4 字节——不要把 `sizeof(dp)` 与 `sizeof(*dp)`（8 字节）混淆！考试看到 `sizeof(指针)` 务必先确认题目给出的 32 位还是 64 位前提。',
          '对 `nullptr` 或未初始化的野指针执行 `*p` 解引用会直接引发程序崩溃（段错误 / 访问违例）。',
          '`p + 1` 不是地址值加 1 字节，而是前进 `1 * sizeof(所指类型)` 字节！例如 `int *p` 加 1，地址前进 4 字节。'
        ],
        quickCheck: {
          prompt: '已知 `int a[5] = {10, 20, 30, 40, 50}; int *p = a + 1, *q = a + 4;`，则 `q - p` 与 `*(p + 2)` 的值依次为：',
          options: [
            { key: 'A', text: '12 和 30', isCode: false },
            { key: 'B', text: '3 和 40', isCode: false },
            { key: 'C', text: '3 和 30', isCode: false },
            { key: 'D', text: '12 和 40', isCode: false }
          ],
          answer: 'B',
          explanation:
            '`p` 指向 `a[1]`（20），`q` 指向 `a[4]`（50）。同数组两指针相减得元素间隔 `4 - 1 = 3`（不是字节差 12）；`p + 2` 指向 `a[1 + 2] = a[3]`，解引用得 `40`。故选 B。'
        }
      },
      {
        id: 'ch8-s2',
        sectionNo: '8.2',
        title: '指针自增优先级专题与结构体指针（-> vs . 陷阱）',
        importance: '必考',
        summary:
          '指针与自增 `++`、解引用 `*`、成员访问 `.` / `->` 的组合是南理工期末单选与读程的“王牌拉分题”。死记优先级层次和结合方向（后缀高于前缀、前缀单目右结合），就能百发百中。',
        keyPoints: [
          '核心优先级阶梯（从高到低）：\n  ① **后缀级（左结合）**：`()`、`[]`、`->`、`.`、后缀 `p++` / `p--`\n  ② **单目/前缀级（右结合）**：解引用 `*`、取地址 `&`、前缀 `++p` / `--p`',
          '四大指针自增金刚（必背）：\n  • `*p++` ≡ `*(p++)`：取当前 `*p`，**指针 `p` 后移 1 位**（原元素值不变）；\n  • `(*p)++`：取当前 `*p`，**所指元素值加 1**（指针 `p` 不动）；\n  • `*++p` ≡ `*(++p)`：**先指针 `p` 后移 1 位**，再取新位置的值；\n  • `++*p` ≡ `++(*p)`：**先所指元素值加 1**，再取新值（指针 `p` 不动）。',
          '结构体指针访问成员：`p->member` 完全等价于 `(*p).member`。',
          '**`*p.m` 经典报错陷阱**：`.` 的优先级高于 `*`，所以 `*p.m` 被解析为 `*(p.m)`——试图对指针 `p` 使用 `.` 运算符，直接编译报错！必须加括号 `(*p).m` 或用 `p->m`。',
          '结构体指针自增组合：`++p->age` 中 `->` 高于前置 `++`，等价于 `++(p->age)`（成员 `age` 加 1，指针不动）；`(p++)->age` 先取当前 `age`，然后 `p` 指向下一个结构体；`(++p)->age` 先移动指针到下一个结构体，再取其 `age`。'
        ],
        code: `#include <iostream>
using namespace std;

struct Node { int id; int score; };

int main() {
    int a[4] = {10, 20, 30, 40};
    int *p = a;
    cout << *p++ << " ";   // 输出 10，p 移到 a[1]
    cout << (*p)++ << " "; // 输出 20，a[1] 变为 21，p 仍在 a[1]
    cout << ++*p << " ";   // a[1] 变为 22 并输出 22，p 仍在 a[1]
    cout << *++p << endl;  // p 移到 a[2] 并输出 30

    Node arr[2] = {{1, 80}, {2, 95}};
    Node *np = arr;
    cout << ++np->score << " ";   // ++(np->score) -> 81，np 仍指 arr[0]
    cout << (++np)->score << endl; // np 移到 arr[1] -> 95
    return 0;
}`,
        codeCaption: '指针四大自增组合与结构体指针优先级对比演示',
        table: {
          headers: ['表达式', '等价加括号形式', '表达式求值结果', '副作用（谁变了？）'],
          rows: [
            ['*p++', '*(p++)', '原位置的值 *p', '指针 p 后移 1 个元素'],
            ['(*p)++', '(*p)++', '原位置的值 *p', '所指元素 *p 值加 1，p 不动'],
            ['*++p', '*(++p)', '下一位置的新值 *(p+1)', '指针 p 先后移 1 个元素'],
            ['++*p', '++(*p)', '所指元素加 1 后的新值', '所指元素 *p 值加 1，p 不动'],
            ['++p->age', '++(p->age)', '成员 age 加 1 后的新值', '当前结构体成员 age 加 1，p 不动'],
            ['(p++)->age', '(p++)->age', '当前结构体的 age', '指针 p 后移指向下一结构体']
          ]
        },
        traps: [
          '看到 `*p++` 绝不要把它当成“值加 1”！后缀 `++` 优先级高于 `*`，所以先绑定在 `p` 上，移动的是指针！',
          '切记同一条语句中不要对同一变量做多次无序自增（如 `*p++ + *p++` 属于未定义行为），考试标准题会保证分号或序列点隔开。',
          '区分 `++p->age`（改成员值）与 `(++p)->age`（改指针指向）——有无括号天差地别！'
        ],
        quickCheck: {
          prompt: '执行以下程序片段后，`x`、`y`、`a[1]` 的值依次为：',
          code: `int a[3] = {5, 10, 15};
int *p = a;
int x = *p++;
int y = (*p)++;`,
          options: [
            { key: 'A', text: '5, 10, 11', isCode: true },
            { key: 'B', text: '6, 10, 10', isCode: true },
            { key: 'C', text: '5, 11, 11', isCode: true },
            { key: 'D', text: '10, 10, 11', isCode: true }
          ],
          answer: 'A',
          explanation:
            '初始 `p` 指向 `a[0]`（5）。\n1. `x = *p++`：先取 `*p` 得 `x = 5`，随后 `p` 移动到 `a[1]`（10）。\n2. `y = (*p)++`：先取 `*p` 得 `y = 10`，随后将 `a[1]` 的值自增为 `11`（`p` 保持指向 `a[1]`）。\n因此依次为 `5, 10, 11`。'
        }
      },
      {
        id: 'ch8-s3',
        sectionNo: '8.3',
        title: '指针与一维/二维数组、数组指针 vs 指针数组、字符指针',
        importance: '必考',
        summary:
          '数组与指针关系极为紧密但并非同一概念。本节彻底理清数组退化规则、二维数组两级解引用模型、数组指针 `int (*p)[N]` 与指针数组 `int *p[N]` 的区分，以及只读字符指针与可修改字符数组的本质差异。',
        keyPoints: [
          '一维数组退化规则：数组名 `a` 在绝大多数表达式中自动退化为指向首元素的指针 `&a[0]`（类型 `T*`），但有两个重要例外：① `sizeof(a)` 得到整个数组字节数；② `&a` 得到指向整个数组的指针 `T (*)[N]`。数组名是**不可修改的地址常量**，`a++` 编译报错！',
          '下标等价公式：`a[i]` ≡ `*(a + i)` ≡ `*(p + i)` ≡ `p[i]`（甚至指针支持负下标 `p[-1]`，只要不越界）。',
          '二维数组 `int m[3][4]` 的两级地址模型：\n  • `m`、`&m[0]`、`m + i` 是**行指针**（类型 `int (*)[4]`），`+ 1` 跨越整行（16 字节）；\n  • `m[i]`、`*(m + i)`、`&m[i][0]` 是第 `i` 行首元素的**列指针**（类型 `int*`），`+ 1` 跨越 1 个 `int`（4 字节）；\n  • 访问元素 `m[i][j]` ≡ `*(m[i] + j)` ≡ `*(*(m + i) + j)`。',
          '**数组指针 vs 指针数组**：因 `[]` 优先级高于 `*`：\n  • `int (*p)[4]`（有括号）：`p` 先与 `*` 结合，是**数组指针**（1 个指针，指向含 4 个 `int` 的数组，常用于接收二维数组 `p = m;` 或 `new int[3][4]`）；\n  • `int *p[4]`（无括号）：`p` 先与 `[4]` 结合，是**指针数组**（含 4 个 `int*` 指针的数组，常用于存放多个字符串 `const char *names[3]` 或命令行参数 `char *argv[]`）。',
          '字符指针 vs 字符数组：`const char *s = "hello";` 指向只读字符串字面量区，**严禁通过 `*s = \'H\'` 修改内容**（C++11 起建议必须加 `const`）；而 `char arr[] = "hello";` 在栈上拷贝了一份副本，可以自由修改字符内容。'
        ],
        code: `#include <iostream>
using namespace std;

int main() {
    int m[2][3] = {{1, 2, 3}, {4, 5, 6}};
    int (*rowPtr)[3] = m;            // 数组指针：指向含 3 个 int 的行
    int *ptrArr[2] = {m[0], m[1]};   // 指针数组：存两个 int* 首地址
    int **pp = ptrArr;               // 二级指针可指向指针数组首元素

    cout << rowPtr[1][2] << " " << *(*(rowPtr + 1) + 2) << endl; // 6 6
    cout << *(ptrArr[1] + 1) << " " << *(*(pp + 1) + 1) << endl; // 5 5

    char buf[] = "NJUST";            // 栈上可修改副本
    const char *lit = "NJUST";       // 只读字面量指针
    buf[0] = 'n';                    // 合法
    cout << buf << " / " << lit << endl;
    return 0;
}`,
        codeCaption: '数组指针、指针数组、二级指针与字符数组/字符指针对比',
        table: {
          headers: ['声明写法', '中文名称', '本质类型', '典型赋值与用途'],
          rows: [
            ['int (*p)[4]', '数组指针（行指针）', '单个指针，指向 int[4]', '`int m[3][4]; p = m;` 或 `new int[3][4]`'],
            ['int *p[4]', '指针数组', '含 4 个 int* 的数组', '`int *p[4] = {&a, &b, &c, &d};`'],
            ['int **pp', '二级指针', '指向 int* 的指针', '`pp = ptrArr;`（**不能**直接赋二维数组 `m`！）'],
            ['char s[] = "hi"', '字符数组', '3 字节栈数组，可改内容', '可写 `s[0] = \'H\'`，不可写 `s++`'],
            ['const char *s = "hi"', '字符指针', '指向只读字面量，可改指向', '可写 `s++` 或 `s = "ok"`，不可改 `*s`']
          ]
        },
        traps: [
          '**超级易错**：二维数组名 `int m[3][4]` 退化为 `int (*)[4]`，**绝不能**赋给二级指针 `int **pp = m;`！编译直接报错。',
          '不要漏掉第二次解引用：对于 `int m[3][4]`，`*(m + i) + j` 的类型仍是 `int*` 地址，只有 `*(*(m + i) + j)` 才是 `int` 元素值！',
          '`cout << charPtr` 输出的是从该地址开始直到 `\'\\0\'` 的整个字符串，而不是打印十六进制地址（若要打印字符指针地址需转为 `static_cast<const void*>(charPtr)`）。'
        ],
        quickCheck: {
          prompt: '下列声明中，定义了一个“指向包含 5 个 `int` 元素的一维数组的指针”的是：',
          options: [
            { key: 'A', text: 'int *p[5];', isCode: true },
            { key: 'B', text: 'int (*p)[5];', isCode: true },
            { key: 'C', text: 'int (*p)(5);', isCode: true },
            { key: 'D', text: 'int &p[5];', isCode: true }
          ],
          answer: 'B',
          explanation:
            'A 是包含 5 个 `int*` 的指针数组；B 用括号让 `*` 先与 `p` 结合，使 `p` 成为指向 `int[5]` 的数组指针；C、D 均为非法声明（C++ 不允许引用数组）。故选 B。'
        }
      },
      {
        id: 'ch8-s4',
        sectionNo: '8.4',
        title: '指针与函数：指针形参、悬空陷阱、复杂声明「右左法则」与函数指针',
        importance: '必考',
        summary:
          '指针既能作为函数参数实现跨函数修改实参或传递数组，也能作为函数返回值，甚至可以指向函数本身实现回调与函数指针数组。掌握“绝不返回局部变量地址”红线、复杂声明「右左法则」及指针边界防护（如峰值 `peak` 防 `n<=1` 越界、`findChar` 含空格查找），即可稳拿期末压轴分。',
        keyPoints: [
          '指针形参：传递 `&x` 后，函数内通过 `*p = ...` 可修改主调函数的变量 `x`。但指针参数本身仍是**值传递**（拷贝了一份地址）：在函数内仅修改 `p = nullptr;` 不会改变实参指针，若想修改实参指针本身，必须传二级指针 `int **pp` 或指针引用 `int *&p`。',
          '**返回指针的悬空陷阱（必考红线）**：函数返回后其栈帧上的普通局部变量立即销毁，因此**绝对不能返回普通局部变量或局部数组的地址**（成为悬空指针 dangling pointer）。允许安全返回：`static` 静态局部变量地址、全局变量地址、`new` 堆内存地址、调用者传入的指针参数（如 `findChar`、`findMax`、`trim`）。',
          '函数指针与函数指针数组：单函数指针 `int (*fp)(int, int) = add;`；函数指针数组 `int (*ops[3])(int, int) = {add, sub, mul};`，调用写作 `ops[i](x, y)`，常借助 `using Op = int(*)(int, int);` 简化。',
          '**复杂声明「右左法则（Right-Left Rule）」四步拆解法（压轴必考）**：\n  1) 找到最内层的**标识符名称**（如 `f`、`arr`）；\n  2) **先向右看**：遇 `[N]` 读作“含 N 个元素的数组”，遇 `(参数表)` 读作“接收...参数的函数”；\n  3) 遇到 `)` 或末尾时**折返向左看**：遇 `*` 读作“指向...的指针”；\n  4) 跳出当前括号后继续“先右后左”循环直到最外层基本类型！\n  例如：`int* f(int* (*g)(int*, int))` → `f` 是函数，参数 `g` 是指向 `int*(int*, int)` 函数的指针，`f` 返回 `int*`；`int (*arr[3])(int)` → `arr` 是含 3 个元素的数组，每个元素是指向 `int(int)` 函数的指针！',
          '南理工指针编程实操两大赛点：① 数组峰值函数 `peak(int *a, int *p, int n)` 必须先守卫 **`n <= 1`**，防止访问 `a[1]` / `a[n-2]` 越界；② 指针查找字符 `char* findChar(char *s, char c)` 配合 `cin.getline` 读取含空格字符串时，需用 `cin.get()` 吃掉残留换行符或读取目标空格字符，未找到务必返回 `nullptr`。'
        ],
        code: `#include <iostream>
using namespace std;

int add(int a, int b) { return a + b; }
int sub(int a, int b) { return a - b; }
int mul(int a, int b) { return a * b; }

// 右左法则实战：f 是函数，形参 g 是“接收 (int*, int) 返回 int* 的函数指针”，f 返回 int*
int* firstElem(int *a, int n) { return (n > 0) ? a : nullptr; }
int* applyPick(int* (*g)(int*, int), int *arr, int n) {
    return g(arr, n);
}

// 2026 南理工作业高频坑：findChar 返回首次匹配指针，未找到返回 nullptr
const char* findChar(const char *s, char c) {
    while (s != nullptr && *s != '\\0') {
        if (*s == c) return s;
        s++;
    }
    return nullptr;
}

int main() {
    // 函数指针数组：ops 先与 [3] 结合为数组，元素是指向 int(int,int) 的指针
    int (*ops[3])(int, int) = {add, sub, mul};
    cout << ops[0](6, 2) << " " << ops[2](6, 2) << endl; // 8 12

    int a[3] = {15, 25, 35};
    int *p = applyPick(firstElem, a, 3);
    if (p != nullptr) cout << *p << endl;                // 15

    const char *msg = "hello C++";
    const char *pos = findChar(msg, ' ');
    cout << (pos ? (pos - msg) : -1) << endl;            // 5
    return 0;
}`,
        codeCaption: '函数指针数组、高阶指针回调与 findChar 指针查字符实战示例',
        table: {
          headers: ['复杂声明表达式', '右左法则拆解路径', '最终准确中文含义'],
          rows: [
            ['int *f(int)', 'f → 右 (int) → 左 * → int', '返回 `int*` 的普通函数（指针函数）'],
            ['int (*f)(int)', 'f → 左 * → 右 (int) → int', '指向 `int(int)` 函数的指针（函数指针）'],
            ['int (*arr[3])(int)', 'arr → 右 [3] → 左 * → 右 (int) → int', '含 3 个函数指针的数组，每个指针指向 `int(int)` 函数'],
            ['int* f(int* (*g)(int*, int))', 'f → 右 (g) → 左 * → int（g 内部：g→*→(int*,int)→int*）', '函数 `f`，形参 `g` 为指向 `int*(int*,int)` 的函数指针，返回 `int*`'],
            ['int (*(*p)(int))[5]', 'p → 左 * → 右 (int) → 左 * → 右 [5] → int', '函数指针 `p`，指向接收 `int` 并返回“指向 `int[5]` 的数组指针”的函数']
          ]
        },
        traps: [
          '经典反例：`int* bad() { int x = 42; return &x; }` 或 `char* badStr() { char s[] = "hi"; return s; }`——返回栈局部变量地址必然产生悬空指针！',
          '区别**函数指针** `int (*f)(int)` 与**指针函数**（返回指针的函数）`int* f(int)`：看 `*` 是否与函数名用括号括在一起。',
          '写 `peak(int *a, int *p, int n)` 时若未提前判断 `if (n <= 1) return 0;`，当测试样例输入 `n = 1` 时访问 `a[1]` 直接越界崩溃；写 `findChar` 时若前面用了 `cin >>` 后接 `cin.getline`，切记先用 `cin.get()` 吸收回车符。'
        ],
        quickCheck: {
          prompt: '运用复杂声明「右左法则」解析 `int (*arr[3])(int);`，`arr` 的准确类型含义是：',
          options: [
            { key: 'A', text: '指向包含 3 个 int 元素的一维数组的指针', isCode: false },
            { key: 'B', text: '包含 3 个元素的数组，每个元素是指向 int(int) 函数的指针', isCode: false },
            { key: 'C', text: '接收 int 参数并返回 int[3] 数组的函数', isCode: false },
            { key: 'D', text: '指向接收 int 参数并返回 int* 的函数的指针', isCode: false }
          ],
          answer: 'B',
          explanation:
            '按右左法则从标识符 `arr` 出发：① 先向右遇到 `[3]`，说明 `arr` 是**含 3 个元素的数组**；② 遇右括号折返向左遇到 `*`，说明每个元素都是**指针**；③ 跳出括号向右遇到 `(int)`，说明指针指向**接收 `int` 参数的函数**；④ 向左到 `int`，说明函数返回 `int`。故选 B。'
        }
      },
      {
        id: 'ch8-s5',
        sectionNo: '8.5',
        title: 'void* 通用指针与 const 指针（左定值、右定向）',
        importance: '必考',
        summary:
          '`void*` 可存放任意类型对象的地址，实现泛用内存接口；而 `const` 修饰指针时位置不同含义迥异，牢记“以 `*` 为界，左定值、右定向”即可秒杀所有考题。',
        keyPoints: [
          '`void*` 通用指针：任何非 `const` 数据指针都可隐式转换为 `void*`（如 `int x = 5; void *vp = &x;`）；但因为不知道所指对象的类型与字节大小，**不能直接解引用 `*vp`，也不能直接做指针算术 `vp++`**，必须先强转回具体类型指针（如 `*static_cast<int*>(vp)`）。',
          '**`const` 指针记忆口诀（以 `*` 为分界线）**：\n  • **`const` 在 `*` 左侧（左定值）**：`const int *p` 与 `int const *p` 完全等价，称为**指向常量的指针**——**不能通过 `*p` 改值**，但**可以修改指针 `p` 指向别处**；\n  • **`const` 在 `*` 右侧（右定向）**：`int * const p = &x;` 称为**指针常量**——定义时必须初始化，**不能修改 `p` 的指向**，但**可以通过 `*p` 修改所指变量的值**；\n  • **`*` 左右两侧都有 `const`**：`const int * const p = &x;`——既不能改指向，也不能通过 `*p` 改值。',
          '权限匹配原则：**权限可以收窄，绝不能放大**！普通 `int*` 可以赋给 `const int*`（合法，只读承诺更严格）；但 `const int` 的地址或 `const int*` **不能**直接赋给普通 `int*`（编译报错）。'
        ],
        code: `#include <iostream>
using namespace std;

int main() {
    int a = 10, b = 20;

    const int *p1 = &a;     // 左定值：不能 *p1 = 30，但可改指向
    p1 = &b;                // 合法
    cout << *p1 << endl;    // 20

    int * const p2 = &a;    // 右定向：不能 p2 = &b，但可改值
    *p2 = 99;               // 合法，a 变为 99
    cout << a << endl;      // 99

    void *vp = &a;          // void* 接收任意对象地址
    cout << *static_cast<int*>(vp) << endl; // 必须先强转再解引用 -> 99
    return 0;
}`,
        codeCaption: 'const 指针左定值/右定向与 void* 强转解引用演示',
        table: {
          headers: ['声明形式', '称呼', '能否改指向 (p = &b)', '能否改值 (*p = 5)', '声明时是否必须初始化'],
          rows: [
            ['int *p', '普通指针', '可以', '可以', '否（但建议置 nullptr）'],
            ['const int *p / int const *p', '指向常量的指针（左定值）', '可以', '不可以', '否'],
            ['int * const p', '指针常量（右定向）', '不可以', '可以', '是（必须初始化）'],
            ['const int * const p', '指向常量的指针常量', '不可以', '不可以', '是（必须初始化）']
          ]
        },
        traps: [
          '`const int *p` 与 `int const *p` 完全等价（`const` 都在 `*` 的左边），不要误以为 `int const *p` 是指针常量！',
          '用 `const int *p = &a;` 只是限制“不能通过 `p` 去修改 `a`”，并不代表变量 `a` 本身变成常量——直接写 `a = 50;` 依然完全合法！',
          '在 C++ 中，`void*` 不能隐式转回 `int*`（这与 C 语言不同！），必须显式写 `static_cast<int*>(vp)` 或 `(int*)vp`。'
        ],
        quickCheck: {
          prompt: '已知 `int x = 10, y = 20; int * const p = &x;`，以下语句中合法的是：',
          options: [
            { key: 'A', text: 'p = &y;', isCode: true },
            { key: 'B', text: '*p = 30;', isCode: true },
            { key: 'C', text: 'p++;', isCode: true },
            { key: 'D', text: 'int * const q;', isCode: true }
          ],
          answer: 'B',
          explanation:
            '`const` 位于 `*` 右侧（右定向），`p` 是指针常量：定义时必须初始化（D 错），初始化后不能修改 `p` 的指向（A、C 错），但可以通过 `*p` 修改所指变量 `x` 的值（B 合法）。'
        }
      },
      {
        id: 'ch8-s6',
        sectionNo: '8.6',
        title: '动态内存管理：new / delete / new[] / delete[] 与防泄漏',
        importance: '必考',
        summary:
          '栈上局部数组长度在标准 C++ 中必须是编译期常量；当数据规模需在运行时由用户输入决定，或对象需跨函数存活时，必须使用 `new` 在堆区（自由存储区）动态申请内存，并在使用完毕后用配对的 `delete` 释放。',
        keyPoints: [
          '单对象动态分配：`int *p = new int(42);`（或 `new int{42}`），释放用 `delete p;`；分配默认初始化 `new int` 值未确定，值初始化 `new int()` 为 `0`。',
          '动态一维数组：`int *arr = new int[n];`（或值初始化全 0：`new int[n]()` / `new int[n]{}`），释放**必须用 `delete[] arr;`**！',
          '动态二维数组两种常见写法：\n  • 列数 `C` 为编译期常量时：`int (*m)[5] = new int[rows][5];`，释放用 `delete[] m;`；\n  • 行列均运行时确定时：先 `int **m = new int*[rows];`，再循环 `m[i] = new int[cols]{};`，释放时**先循环 `delete[] m[i]`，最后再 `delete[] m`**！',
          '**成对匹配铁律**：`new` 配 `delete`，`new[]` 配 `delete[]`，混用属于未定义行为。',
          '五大高频内存事故与防线：① **内存泄漏**（忘记 `delete` 或中途覆盖指针丢失地址）；② **重复释放 double free**（连续两次 `delete p`）；③ **悬空指针**（`delete p` 后未置空仍访问）；④ **释放栈地址**（`int x; delete &x;` 必崩）；⑤ **安全好习惯**：`delete p; p = nullptr;`（C++ 标准保证 `delete nullptr;` 与 `delete[] nullptr;` 是完全安全的空操作！）。'
        ],
        code: `#include <iostream>
using namespace std;

int main() {
    int n = 4;
    int *arr = new int[n]{10, 20, 30, 40}; // 动态数组初始化
    int sum = 0;
    for (int i = 0; i < n; i++) sum += arr[i];
    cout << "sum = " << sum << endl;
    delete[] arr;     // 必须与 new[] 配对使用 delete[]
    arr = nullptr;    // 释放后立即置空，防悬空指针与重复释放

    // 动态二维数组（列宽固定）
    int (*mat)[3] = new int[2][3]{{1, 2, 3}, {4, 5, 6}};
    cout << "mat[1][2] = " << mat[1][2] << endl;
    delete[] mat;
    mat = nullptr;
    return 0;
}`,
        codeCaption: '动态一维/二维数组分配、初始化、配对释放与置空规范',
        table: {
          headers: ['错误类型', '典型错误代码', '危害与正确修复'],
          rows: [
            ['配对错用', '`int *p = new int[5]; delete p;`', '未定义行为；必须改为 `delete[] p;`'],
            ['内存泄漏', '`int *p = new int(1); p = new int(2);`', '首块堆内存永远丢失；重分配前须先 `delete p;`'],
            ['重复释放', '`delete p; delete p;`', '破坏堆管理器崩溃；释放后立即 `p = nullptr;`'],
            ['释放栈内存', '`int a = 5; int *p = &a; delete p;`', '崩溃；`delete` 只能用于 `new` 返回的堆地址或 `nullptr`'],
            ['悬空解引用', '`delete p; cout << *p;`', '读取已回收垃圾/崩溃；释放后置 `nullptr` 并判空']
          ]
        },
        traps: [
          '对空指针执行 `delete nullptr;` 是标准明确允许的安全空操作，绝不会崩溃！',
          '释放 `int **m` 动态二维数组时，千万不能先 `delete[] m;` 再释放 `m[i]`——顺序反了会导致访问已释放内存并全部泄漏子数组！必须**先子后父**。',
          '`int *p = new int[5];` 中 `sizeof(p)` 是指针大小（64 位下 8B），不是数组总大小 20B，动态数组长度需由程序员另存变量 `n` 记录。'
        ],
        quickCheck: {
          prompt: '关于 C++ 动态内存管理，下列说法**正确**的是：',
          options: [
            { key: 'A', text: 'int *p = new int[10]; delete p; 与 delete[] p; 完全等价', isCode: false },
            { key: 'B', text: '对值为 nullptr 的指针执行 delete 操作会导致程序运行时崩溃', isCode: false },
            { key: 'C', text: '执行 delete p; 后将 p = nullptr; 可有效防止悬空指针与二次释放风险', isCode: false },
            { key: 'D', text: '可以用 delete 提前释放函数内的普通局部栈变量', isCode: false }
          ],
          answer: 'C',
          explanation:
            'A 错：`new[]` 必须配 `delete[]`；B 错：`delete nullptr;` 是标准规定的安全空操作；D 错：`delete` 只能释放堆内存；C 正确，释放后立即置空是最重要的防御性习惯。'
        }
      },
      {
        id: 'ch8-s7',
        sectionNo: '8.7',
        title: '左值引用、单向链表核心操作与 Lambda 表达式捕获专题',
        importance: '必考',
        summary:
          '左值引用是已存在对象的别名，兼具指针的高效与普通变量的简洁；结构体自引用指针与 `new`/`delete` 结合构成期末压轴的单向链表；而 C++11/14 Lambda 表达式（捕获列表、`mutable` 与泛型 Lambda）则是《新标准 C++》第 8 章的现代特性核心。',
        keyPoints: [
          '左值引用核心规则与指针对比：`int &r = a;` 定义时**必须初始化**、绑定后**终身不可改绑**、无空引用、无引用数组、`&r == &a`（区别于指针可置 `nullptr`、可改指向、支持二级指针与指针数组）。常量引用 `const T&` 可绑定右值与临时对象（`const int &r = 10 + 5;` 合法）。',
          '返回引用作左值 & 数组引用 & 指针引用：① `int& at(int a[], int i) { return a[i]; }` 支持 `at(arr, 2) = 99;`（**严禁返回局部变量引用**！）；② 数组引用 `void f(int (&a)[5])` 不退化为指针，`sizeof(a) == 20`；③ 指针引用 `void delNode(Node* &head)` 可直接修改外部链表头指针 `head`。',
          '**单向链表核心五连招**（`struct Node { int data; Node *next; };`）：① **头插法** `p->next = head; head = p;`；② **尾插法** `tail->next = p; tail = p;`；③ **删除结点** 区分首结点（`head = cur->next;`）与非首结点（`prev->next = cur->next;`）并 `delete`；④ **三指针原地反转** `nxt = cur->next; cur->next = prev; prev = cur; cur = nxt;` 结束返回 `prev`；⑤ **安全释放整链** 先暂存 `tmp = head; head = head->next;` 再 `delete tmp;`。',
          '**C++11/14 Lambda 表达式捕获列表与 `mutable` 专题（必考新标准）**：语法 `[捕获列表](参数列表) mutable -> 返回类型 { 函数体 }`。\n  • **按值捕获 `[x]` / `[=]`**：在**创建 Lambda 那一刻**拷贝快照，后续外层改 `x` 不影响 Lambda 内部；且副本**默认只读**，在函数体内改写 `x` 会直接编译报错；\n  • **按引用捕获 `[&y]` / `[&]`**：与外层变量共享同一内存，实时同步且可直接修改外层 `y`（若 Lambda 存活超过局部变量生命周期会产生悬空引用！）；\n  • **`mutable` 关键字**：加在参数列表后（`[x]() mutable { x++; }`），允许修改**按值捕获的内部副本**，副本状态在多次调用间持续保留，但**绝不影响外层原变量**！\n  • **C++14 泛型 Lambda**：形参使用 `auto`（如 `auto add = [](auto a, auto b) { return a + b; };`），编译器按调用实参类型自动推导；无捕获 `[]` Lambda 还可隐式转换为同签名函数指针。'
        ],
        code: `#include <iostream>
#include <algorithm>
using namespace std;

struct Node { int data; Node *next; };

int& pickMax(int &a, int &b) { return (a >= b) ? a : b; } // 返回引用作左值

void freeList(Node* &head) {
    while (head != nullptr) { Node *tmp = head; head = head->next; delete tmp; }
}

int main() {
    int a = 10, b = 25;
    pickMax(a, b) = 100; // b 变为 100

    // Lambda 捕获列表 + mutable + C++14 泛型 Lambda 演示
    int x = 10, y = 20;
    auto step = [x, &y](int d) mutable {
        x += d;   // 合法（因有 mutable）：仅修改内部副本，外层 x 不受影响
        y += x;   // 引用捕获：直接修改外层 y
        return x;
    };
    x = 100;      // 不影响 step 内已快照的副本 x(10)
    int r1 = step(5); // 副本 x:10->15, 外层 y:20->35
    int r2 = step(3); // 副本 x:15->18, 外层 y:35->53
    cout << r1 << " " << r2 << " x=" << x << " y=" << y << endl;

    auto genericAdd = [](auto u, auto v) { return u + v; }; // C++14 泛型 Lambda
    cout << genericAdd(3, 4) << " " << genericAdd(1.5, 2.0) << endl;

    int nums[4] = {3, 1, 4, 2};
    sort(nums, nums + 4, [](int p, int q) { return p > q; }); // 无捕获排序回调
    cout << "max=" << nums[0] << endl;
    return 0;
}`,
        codeCaption: '返回引用作左值、Lambda [x, &y] mutable 状态追踪与 C++14 泛型 Lambda 示例',
        table: {
          headers: ['Lambda 捕获 / 语法形式', '捕获方式与可变性', '是否影响外层原变量', '关键注意事项'],
          rows: [
            ['`[]`', '不捕获任何外部局部变量', '无', '可隐式转换为同签名普通函数指针（适合传给回调形参）'],
            ['`[x]` / `[=]`', '按值拷贝快照，**默认只读**', '否', '创建瞬间定格值；无 `mutable` 时修改 `x` 编译报错'],
            ['`[x]() mutable`', '按值拷贝快照，**副本可改**', '否（只改内部副本）', '副本在多次调用间持续保留状态，绝不改外层 `x`'],
            ['`[&y]` / `[&]`', '按引用直接绑定外层变量', '是（实时双向同步）', '无需 `mutable` 即可改 `y`；警惕局部销毁导致悬空引用'],
            ['`[x, &y]` / `[=, &y]`', '混合捕获（值+引用组合）', '仅引用捕获项会改外层', '默认捕获 `=` 或 `&` 必须写在捕获列表最前面'],
            ['`[](auto a, auto b)`', 'C++14 泛型 Lambda', '视捕获列表而定', '可同时适配 `int`、`double`、`string` 等不同实参类型']
          ]
        },
        traps: [
          '链表释放最致命错误：`for (p = head; p; p = p->next) delete p;` 属于释放后使用！修改链表头指针的函数形参务必写 `Node* &head`。',
          '**`mutable` 两大常见误解**：① 误以为 `[x]() mutable { x++; }` 会把外层 `x` 也加 1（错！只改内部副本）；② 误以为 `[x]` 不加 `mutable` 也能在函数体内修改 `x`（错！编译报错）。',
          '若 Lambda 写 `[x]` 后外部又改了 `x = 100`，Lambda 内部保存的仍是创建那一刻的旧快照值；且有捕获的 Lambda 不能隐式转换为普通函数指针。'
        ],
        quickCheck: {
          prompt: '以下关于 C++ 左值引用的说法中，**错误**的是：',
          options: [
            { key: 'A', text: '引用在定义时必须初始化', isCode: false },
            { key: 'B', text: 'const int &r = 100; 是合法的常量引用', isCode: false },
            { key: 'C', text: '引用初始化后可以重新绑定到另一个同类型变量', isCode: false },
            { key: 'D', text: '在函数 void f(int (&a)[4]) 内部，sizeof(a) 等于 4 * sizeof(int)', isCode: false }
          ],
          answer: 'C',
          explanation:
            '左值引用一旦初始化绑定到某个对象，终身不可更改绑定目标（赋值操作修改的是被绑定对象的值，而非改绑引用）。A、B、D 均完全正确，故选 C。'
        }
      }
    ]
  };

  // =========================================================================
  // 第 8 章：章节过关练（paper-ch8 · 22 题 · 总分 94 分）
  // =========================================================================
  var paperCh8 = {
    id: 'paper-ch8',
    chapterId: 'ch8',
    title: '第8章 指针与引用 · 章节过关练',
    subtitle: '指针运算与优先级、复杂声明右左法则、const 指针、动态内存、左值引用、单向链表与 Lambda 捕获实战',
    category: 'chapter_drill',
    year: 2026,
    durationMinutes: 75,
    totalScore: 94,
    badge: '第8章 · 22 题 · 94 分',
    note: '全书含金量最高的压轴专项卷：10 道单选（20 分，含复杂声明右左法则与 Lambda 捕获/mutable 规则）、2 道填空（8 分）、6 道高密度读程（30 分，含 peak/findChar 边界与 [x, &y] mutable 追踪）、2 道经典单向链表完善程序（12 分）与 2 道综合程序设计题（24 分）。所有涉及指针字节数的题目均明确注明 64 位环境前提。',
    sections: [
      { key: 'single', title: '一、单项选择题', desc: '共 10 题，每题 2 分，共 20 分' },
      { key: 'fill', title: '二、填空题', desc: '共 2 题，每题 4 分，共 8 分' },
      { key: 'reading', title: '三、阅读程序', desc: '共 6 题，每题 5 分，共 30 分' },
      { key: 'complete', title: '四、完善程序', desc: '共 2 题，每题 6 分，共 12 分' },
      { key: 'coding', title: '五、程序设计', desc: '共 2 题，每题 12 分，共 24 分' }
    ]
  };

  var ch8Coding1Refs = [
    {
      title: '参考解法：纯指针双指针压缩空格 + 原地逐词反转',
      code: `#include <iostream>
using namespace std;

// 使用左右指针原地反转 [l, r] 区间内的字符
void reverseRange(char *l, char *r) {
    while (l < r) {
        char tmp = *l;
        *l = *r;
        *r = tmp;
        l++;
        r--;
    }
}

// 仅使用指针操作：去首尾空格、压缩连续空格、原地反转每个单词
void normalizeAndReverseWords(char *str) {
    if (str == nullptr) return;

    // 1. 快慢双指针原地清理多余空格
    char *r = str;
    char *w = str;
    while (*r == ' ') r++; // 跳过前导空格
    while (*r != '\\0') {
        if (*r != ' ') {
            *w++ = *r++;
        } else {
            while (*r == ' ') r++;
            if (*r != '\\0') *w++ = ' '; // 仅当后面还有单词时保留 1 个空格
        }
    }
    *w = '\\0';

    // 2. 逐单词原地反转
    char *p = str;
    while (*p != '\\0') {
        char *start = p;
        while (*p != '\\0' && *p != ' ') p++;
        reverseRange(start, p - 1);
        if (*p == ' ') p++;
    }
}

int main() {
    char s[205];
    cin.getline(s, 205);
    normalizeAndReverseWords(s);
    cout << s << endl;
    return 0;
}`
    }
  ];

  var ch8Coding2Refs = [
    {
      title: '参考解法：单向链表模块化实现（尾插 + 删值 + 反转 + 释放）',
      code: `#include <iostream>
using namespace std;

struct Node {
    int data;
    Node *next;
};

void appendTail(Node* &head, Node* &tail, int val) {
    Node *node = new Node{val, nullptr};
    if (head == nullptr) {
        head = tail = node;
    } else {
        tail->next = node;
        tail = node;
    }
}

void deleteAllVal(Node* &head, int x) {
    Node *prev = nullptr;
    Node *cur = head;
    while (cur != nullptr) {
        if (cur->data == x) {
            Node *del = cur;
            if (prev == nullptr) {
                head = cur->next; // 删除首结点时更新 head
            } else {
                prev->next = cur->next;
            }
            cur = cur->next;
            delete del;
        } else {
            prev = cur;
            cur = cur->next;
        }
    }
}

void reverseList(Node* &head) {
    Node *prev = nullptr;
    Node *cur = head;
    while (cur != nullptr) {
        Node *nxt = cur->next;
        cur->next = prev;
        prev = cur;
        cur = nxt;
    }
    head = prev;
}

void printList(const Node *head) {
    if (head == nullptr) {
        cout << "EMPTY" << endl;
        return;
    }
    for (const Node *p = head; p != nullptr; p = p->next) {
        cout << p->data << (p->next ? " " : "\\n");
    }
}

void freeList(Node* &head) {
    while (head != nullptr) {
        Node *tmp = head;
        head = head->next;
        delete tmp;
    }
}

int main() {
    int n, x;
    if (!(cin >> n >> x)) return 0;

    Node *head = nullptr, *tail = nullptr;
    for (int i = 0; i < n; i++) {
        int v;
        cin >> v;
        appendTail(head, tail, v);
    }

    deleteAllVal(head, x);
    reverseList(head);
    printList(head);
    freeList(head);
    return 0;
}`
    }
  ];

  var ch8Questions = [
    // -------------------- 一、单项选择题 (8题 × 2分 = 16分) --------------------
    {
      id: 'ch8-q1',
      paperId: 'paper-ch8',
      sectionKey: 'single',
      number: 1,
      type: 'single',
      score: 2,
      difficulty: '基础',
      topic: '第8章 指针与引用',
      tags: ['sizeof', '指针大小', '数组退化', '64位环境'],
      prompt: '在 **64 位系统**下（`int` 占 4 字节，所有数据指针占 8 字节），执行以下定义后，`sizeof(arr)`、`sizeof(p)`、`sizeof(dp)` 的值依次为：',
      code: `int arr[5] = {1, 2, 3, 4, 5};
int *p = arr;
double *dp = nullptr;`,
      options: [
        { key: 'A', text: '20 4 8', isCode: true },
        { key: 'B', text: '20 8 8', isCode: true },
        { key: 'C', text: '8 8 8', isCode: true },
        { key: 'D', text: '20 4 4', isCode: true }
      ],
      answer: 'B',
      explanation:
        '• `arr` 是真正的数组名，在 `sizeof(arr)` 中不退化为指针，占 `5 * 4 = 20` 字节。\n' +
        '• `p`（`int*`）和 `dp`（`double*`）都是指针变量，在 64 位平台下所有数据指针大小均为 `8` 字节（与指向类型及是否为 `nullptr` 无关）。\n' +
        '故依次为 `20 8 8`。'
    },
    {
      id: 'ch8-q2',
      paperId: 'paper-ch8',
      sectionKey: 'single',
      number: 2,
      type: 'single',
      score: 2,
      difficulty: '中等',
      topic: '第8章 指针与引用',
      tags: ['指针自增', '运算符优先级', '解引用'],
      prompt: '执行以下程序片段后，`cout << r1 << " " << r2 << " " << r3;` 的输出为：',
      code: `int a[4] = {10, 20, 30, 40};
int *p = a;
int r1 = *p++;
int r2 = ++*p;
int r3 = *++p;`,
      options: [
        { key: 'A', text: '10 21 30', isCode: true },
        { key: 'B', text: '20 21 30', isCode: true },
        { key: 'C', text: '10 20 30', isCode: true },
        { key: 'D', text: '11 21 31', isCode: true }
      ],
      answer: 'A',
      explanation:
        '初始 `p` 指向 `a[0]`（10）：\n' +
        '1. `r1 = *p++`：等价于 `*(p++)`，先取 `a[0]` 得 `r1 = 10`，然后 `p` 移至 `a[1]`（20）。\n' +
        '2. `r2 = ++*p`：等价于 `++(*p)`，先将 `a[1]` 自增为 `21` 再取出，得 `r2 = 21`（`p` 仍指 `a[1]`）。\n' +
        '3. `r3 = *++p`：等价于 `*(++p)`，先将 `p` 移至 `a[2]`（30）再解引用，得 `r3 = 30`。\n' +
        '因此输出 `10 21 30`。',
      pitfall: '紧盯每一步之后 `p` 指向哪里，以及原数组元素是否被改写！'
    },
    {
      id: 'ch8-q3',
      paperId: 'paper-ch8',
      sectionKey: 'single',
      number: 3,
      type: 'single',
      score: 2,
      difficulty: '中等',
      topic: '第8章 指针与引用',
      tags: ['结构体指针', '运算符优先级', '->与.'],
      prompt: '设有以下定义与初始化，下列各独立表达式中，合法且求值结果为 `81` 的是：',
      code: `struct Item { int id; int price; };
Item list[3] = {{101, 50}, {102, 80}, {103, 95}};
Item *p = list;`,
      options: [
        { key: 'A', text: '*p.price + 1', isCode: true },
        { key: 'B', text: '(p++)->price + 1', isCode: true },
        { key: 'C', text: '++(++p)->price', isCode: true },
        { key: 'D', text: '(++p)->price++', isCode: true }
      ],
      answer: 'C',
      explanation:
        '初始 `p` 指向 `list[0]`（`price=50`）：\n' +
        '• A `*p.price + 1`：`.` 优先级高于 `*`，等价于 `*(p.price) + 1`，对指针用 `.` 编译报错。\n' +
        '• B `(p++)->price + 1`：先取 `list[0].price`(50) 再 `+1` 得 `51`（随后 `p` 移向 `list[1]`）。\n' +
        '• C `++(++p)->price`：先 `++p` 使 `p` 指向 `list[1]`，再取 `list[1].price`(80)，前置 `++` 将其增为 `81` 并返回 `81`！\n' +
        '• D `(++p)->price++`：先 `++p` 指向 `list[1]`，后置 `price++` 返回旧值 `80`（随后才变为 81）。\n' +
        '故选 C。',
      pitfall: '区分 C（前置自增返回新值 81）与 D（后置自增返回旧值 80），同时记住 `*p.price` 一定编译报错！'
    },
    {
      id: 'ch8-q4',
      paperId: 'paper-ch8',
      sectionKey: 'single',
      number: 4,
      type: 'single',
      score: 2,
      difficulty: '中等',
      topic: '第8章 指针与引用',
      tags: ['二维数组指针', '数组指针', '指针数组', '二级指针'],
      prompt: '已知 `int m[3][4] = {{1,2,3,4},{5,6,7,8},{9,10,11,12}};`，以下说法或语句**错误**的是：',
      options: [
        { key: 'A', text: 'int (*p)[4] = m; 合法，且 p[1][2] 的值为 7', isCode: false },
        { key: 'B', text: 'int *q[3] = {m[0], m[1], m[2]}; 合法，且 *(q[2] + 1) 的值为 10', isCode: false },
        { key: 'C', text: '*(*(m + 1) + 3) 与 m[1][3] 的值均为 8', isCode: false },
        { key: 'D', text: 'int **pp = m; 合法，且 pp[1][2] 的值为 7', isCode: false }
      ],
      answer: 'D',
      explanation:
        '• A 正确：`m` 退化为指向一维数组 `int[4]` 的数组指针 `int (*)[4]`，与 `p` 类型完全一致。\n' +
        '• B 正确：`q` 是指针数组，分别保存三行首地址，`*(q[2] + 1)` 即 `m[2][1] = 10`。\n' +
        '• C 正确：两级解引用等价于下标访问 `m[1][3] = 8`。\n' +
        '• D 错误：二维数组名 `m` 的退化类型是 `int (*)[4]`，与二级指针 `int **` 类型不兼容，直接赋值会编译报错！',
      pitfall: '南理工期末高频杀手题：“二维数组名 ≠ 二级指针”！只有指针数组 `int *q[3]` 才会退化为 `int **`。'
    },
    {
      id: 'ch8-q5',
      paperId: 'paper-ch8',
      sectionKey: 'single',
      number: 5,
      type: 'single',
      score: 2,
      difficulty: '基础',
      topic: '第8章 指针与引用',
      tags: ['const指针', 'void*', '左定值右定向'],
      prompt: '关于 `const` 指针与 `void*`，下列代码段能通过编译的是：',
      options: [
        { key: 'A', text: 'const int a = 5; int *p = &a;', isCode: true },
        { key: 'B', text: 'int a = 5, b = 6; const int *p = &a; p = &b;', isCode: true },
        { key: 'C', text: 'int a = 5; void *vp = &a; cout << *vp;', isCode: true },
        { key: 'D', text: 'int a = 5, b = 6; int * const p = &a; p = &b;', isCode: true }
      ],
      answer: 'B',
      explanation:
        '• A 错：不能将 `const int*` 赋给普通 `int*`（权限放大被禁止）。\n' +
        '• B 正确：`const int *p` 属“左定值”，限制 `*p` 不可写，但允许修改指针 `p` 本身的指向 `p = &b;`。\n' +
        '• C 错：`void*` 不含类型大小信息，不能直接解引用 `*vp`，必须先强转为 `int*`。\n' +
        '• D 错：`int * const p` 属“右定向”，初始化后不允许再修改 `p` 的指向。'
    },
    {
      id: 'ch8-q6',
      paperId: 'paper-ch8',
      sectionKey: 'single',
      number: 6,
      type: 'single',
      score: 2,
      difficulty: '中等',
      topic: '第8章 指针与引用',
      tags: ['返回指针', '悬空指针', 'static'],
      prompt: '下列函数中，返回指针**安全且不会产生悬空指针风险**的是：',
      options: [
        { key: 'A', text: 'int* f1() { int x = 10; return &x; }', isCode: true },
        { key: 'B', text: 'char* f2() { char s[] = "abc"; return s; }', isCode: true },
        { key: 'C', text: 'int* f3() { static int x = 10; return &x; }', isCode: true },
        { key: 'D', text: 'int* f4(int n) { int a[5] = {n}; return a + 1; }', isCode: true }
      ],
      answer: 'C',
      explanation:
        'A、B、D 中 `x`、`s`、`a` 均为函数内的普通局部栈变量/数组，函数返回时其栈内存立即回收，返回它们的地址全部成为悬空指针。\n' +
        'C 中 `static int x` 存放在静态存储区，生命周期贯穿整个程序运行期，返回其地址安全有效。故选 C。'
    },
    {
      id: 'ch8-q7',
      paperId: 'paper-ch8',
      sectionKey: 'single',
      number: 7,
      type: 'single',
      score: 2,
      difficulty: '中等',
      topic: '第8章 指针与引用',
      tags: ['动态内存', 'new/delete', '内存泄漏', 'nullptr'],
      prompt: '下列动态内存管理代码段中，**完全安全且无内存泄漏或未定义行为**的是：',
      options: [
        { key: 'A', text: 'int *p = new int[5]; delete p;', isCode: true },
        { key: 'B', text: 'int *p = new int(10); delete p; delete p;', isCode: true },
        { key: 'C', text: 'int *p = new int(10); p = new int(20); delete p;', isCode: true },
        { key: 'D', text: 'int *p = new int[5]{1, 2, 3}; delete[] p; p = nullptr; delete[] p;', isCode: true }
      ],
      answer: 'D',
      explanation:
        '• A 错：`new[]` 与 `delete` 不配对，属于未定义行为。\n' +
        '• B 错：未置空即连续释放同一指针，引发重复释放（double free）。\n' +
        '• C 错：将 `p` 重新指向 `new int(20)` 前未释放 `new int(10)`，导致第一块堆内存泄漏。\n' +
        '• D 正确：`new[]` 配 `delete[]`，释放后置 `nullptr`，而对 `nullptr` 再次 `delete[]` 是 C++ 标准明确保证的安全空操作。'
    },
    {
      id: 'ch8-q8',
      paperId: 'paper-ch8',
      sectionKey: 'single',
      number: 8,
      type: 'single',
      score: 2,
      difficulty: '中等',
      topic: '第8章 指针与引用',
      tags: ['左值引用', 'const引用', '数组引用'],
      prompt: '关于 C++ 引用机制，下列说法**错误**的是：',
      options: [
        { key: 'A', text: 'int a = 10; int &r = a; r = 20; 执行后 a 的值为 20', isCode: false },
        { key: 'B', text: 'const int &r = 10 + 20; 合法，常量引用可以绑定临时右值', isCode: false },
        { key: 'C', text: 'int a[4] = {1,2,3,4}; int (&ref)[4] = a; 合法，且 sizeof(ref) 等于 4 * sizeof(int)', isCode: false },
        { key: 'D', text: 'int a = 1, b = 2; int &r = a; &r = b; 可以让引用 r 重新绑定到变量 b', isCode: false }
      ],
      answer: 'D',
      explanation:
        '• A、B、C 均完全符合 C++ 标准（数组引用保留数组长度信息，不退化为指针）。\n' +
        '• D 错误：引用一旦初始化绑定后永远无法改绑；而且 `&r` 是取地址表达式（纯右值），根本不能作为左值被赋值，直接编译报错。'
    },
    {
      id: 'ch8-q19',
      paperId: 'paper-ch8',
      sectionKey: 'single',
      number: 9,
      type: 'single',
      score: 2,
      difficulty: '拔高',
      topic: '第8章 指针与引用',
      tags: ['复杂声明', '右左法则', '函数指针', '指针函数'],
      prompt: '运用 C++ 复杂声明「右左法则」，关于声明 `int* f(int* (*g)(int*, int));` 的准确解读是：',
      options: [
        { key: 'A', text: 'f 是一个函数指针，指向返回 int* 的函数', isCode: false },
        { key: 'B', text: 'f 是一个返回 int* 的函数，其形参 g 是指向“接收 (int*, int) 返回 int* 的函数”的指针', isCode: false },
        { key: 'C', text: 'f 是一个返回 int 的函数，其形参 g 是一个指针数组', isCode: false },
        { key: 'D', text: 'f 是一个函数指针数组，元素个数由 g 决定', isCode: false }
      ],
      answer: 'B',
      explanation:
        '从最内层标识符 `f` 出发应用右左法则：\n' +
        '1. `f` 未被 `(*f)` 括起，向右直接遇到 `(...)`，故 `f` 是一个**函数**（排除 A、D）；\n' +
        '2. 拆解形参 `int* (*g)(int*, int)`：`g` 先向左与 `*` 结合成指针，再向右遇 `(int*, int)` 指向接收 `(int*, int)` 的函数，再向左得该函数返回 `int*`；\n' +
        '3. 回到外层 `f`，向左遇到 `int*`，说明函数 `f` 的返回类型是 `int*`。\n' +
        '完全吻合选项 B！',
      pitfall: '区分 `int* f(...)`（返回 `int*` 的函数）与 `int (*f)(...)`（指向返回 `int` 的函数的指针），关键在于 `f` 外侧有没有括号包住 `*f`。'
    },
    {
      id: 'ch8-q21',
      paperId: 'paper-ch8',
      sectionKey: 'single',
      number: 10,
      type: 'single',
      score: 2,
      difficulty: '中等',
      topic: '第8章 指针与引用',
      tags: ['Lambda表达式', '捕获列表', 'mutable', '泛型Lambda'],
      prompt: '关于 C++11/14 Lambda 表达式的捕获列表与 `mutable` 关键字，下列说法**错误**的是：',
      options: [
        { key: 'A', text: '按值捕获 [x] 在创建 Lambda 时拷贝 x，未加 mutable 时在 Lambda 体内修改 x 会编译报错', isCode: false },
        { key: 'B', text: '加上 mutable 后（如 [x]() mutable { x++; }），执行该 Lambda 会同步修改外层原变量 x 的值', isCode: false },
        { key: 'C', text: '混合捕获 [x, &y] 表示按值捕获 x、按引用捕获 y，修改 y 会直接作用于外层变量 y', isCode: false },
        { key: 'D', text: 'C++14 支持泛型 Lambda（如 auto add = [](auto a, auto b) { return a + b; };），可适配多种实参类型', isCode: false }
      ],
      answer: 'B',
      explanation:
        '• A 正确：按值捕获的副本默认具有只读属性，不写 `mutable` 不能在函数体内修改。\n' +
        '• B 错误：`mutable` 只是允许修改 Lambda 内部保存的那份**按值捕获副本**，绝不会修改外层原变量 `x`！若要修改外层 `x` 必须使用引用捕获 `[&x]`。\n' +
        '• C、D 均完全符合 C++11/14 标准。故选 B。',
      pitfall: '切记：`[x]() mutable` 修改的是“Lambda 私有副本”，且下次再调用该 Lambda 时会接着上次修改后的副本继续变，但外层原变量 `x` 纹丝不动！'
    },

    // -------------------- 二、填空题 (2题 × 4分 = 8分) --------------------
    {
      id: 'ch8-q9',
      paperId: 'paper-ch8',
      sectionKey: 'fill',
      number: 11,
      type: 'fill',
      score: 4,
      difficulty: '中等',
      topic: '第8章 指针与引用',
      tags: ['指针算术', '二维数组步长', '地址计算', '64位环境'],
      prompt:
        '在 **64 位系统**（`int` 占 4 字节，指针占 8 字节）下，设有二维数组 `int a[3][4];`，若首元素地址 `&a[0][0]` 为十六进制 `0x1000`，则：\n' +
        '1. 指针表达式 `a + 2` 对应的十六进制地址为 {{BLANK_1}}；\n' +
        '2. 指针减法表达式 `&a[2][3] - &a[0][1]` 的十进制整数值为 {{BLANK_2}}。',
      blanks: [
        { label: '填空 1（a + 2 的十六进制地址）', accepted: ['0x1020', '0X1020'], mode: 'exact_trim' },
        { label: '填空 2（元素间隔个数）', accepted: ['10'], mode: 'number' }
      ],
      explanation:
        '1. `a` 退化为行指针 `int (*)[4]`，步长为一行大小 `4 * 4 = 16` 字节（十六进制 `0x10`）。因此 `a + 2` 偏移 `2 * 0x10 = 0x20`，地址为 `0x1000 + 0x20 = 0x1020`。\n' +
        '2. 二维数组按行主序连续存储：`a[2][3]` 是第 `2 * 4 + 3 = 11` 个元素（从 0 起），`a[0][1]` 是第 `1` 个元素，两个 `int*` 指针相减得相差元素个数 `11 - 1 = 10`。',
      pitfall: '两处易错：① 别忘了换算成十六进制（`32 = 0x20` 而非 `0x32`！）；② 指针相减结果是**元素个数**（10），不是字节差（40）！'
    },
    {
      id: 'ch8-q10',
      paperId: 'paper-ch8',
      sectionKey: 'fill',
      number: 12,
      type: 'fill',
      score: 4,
      difficulty: '中等',
      topic: '第8章 指针与引用',
      tags: ['函数指针', 'Lambda表达式', '回调'],
      prompt: '补全以下程序，使 `pickBest` 通过函数指针参数 `cmp` 接收比较规则，并在 `main` 中传入一个 C++11 **Lambda 表达式**找出数组最小值 `7`：',
      code: `#include <iostream>
using namespace std;

int pickBest(const int a[], int n, {{BLANK_1}}) {
    int best = a[0];
    for (int i = 1; i < n; i++) {
        if (cmp(a[i], best)) best = a[i];
    }
    return best;
}

int main() {
    int a[4] = {12, 7, 25, 19};
    cout << pickBest(a, 4, {{BLANK_2}}) << endl;
    return 0;
}`,
      blanks: [
        {
          label: '填空 1（函数指针形参 cmp）',
          accepted: [
            'bool (*cmp)(int, int)',
            'bool (*cmp)(int a, int b)',
            'bool (*cmp)(int x, int y)',
            'bool (*cmp)(const int, const int)'
          ],
          mode: 'cpp_expr'
        },
        {
          label: '填空 2（找最小值的 Lambda 表达式）',
          accepted: [
            '[](int x, int y) { return x < y; }',
            '[](int a, int b) { return a < b; }',
            '[](int x, int y) -> bool { return x < y; }',
            '[](int a, int b) -> bool { return a < b; }',
            '[](int x, int y){return x<y;}',
            '[](int a, int b){return a<b;}'
          ],
          mode: 'cpp_expr'
        }
      ],
      explanation:
        '• **填空 1**：`cmp` 接收两个 `int` 并返回 `bool`，函数指针形参写作 `bool (*cmp)(int, int)`（星号与名字必须加括号）。\n' +
        '• **填空 2**：当 `a[i]` 比当前 `best` 更小时更新 `best`，传入无捕获 Lambda `[](int x, int y) { return x < y; }`，C++11 支持无捕获 Lambda 隐式转换为同签名函数指针。',
      pitfall: '注意 `bool *cmp(int, int)` 缺少括号会被解析成“返回 `bool*` 的函数”，不是函数指针！'
    },

    // -------------------- 三、阅读程序 (4题 × 5分 = 20分) --------------------
    {
      id: 'ch8-q11',
      paperId: 'paper-ch8',
      sectionKey: 'reading',
      number: 13,
      type: 'reading',
      score: 5,
      difficulty: '拔高',
      topic: '第8章 指针与引用',
      tags: ['指针自增', '二级指针', '运算符优先级'],
      prompt: '运行以下程序后，输出的第 1 行为 {{BLANK_1}}，第 2 行为 {{BLANK_2}}，第 3 行为 {{BLANK_3}}。',
      code: `#include <iostream>
using namespace std;

int main() {
    int a[5] = {2, 4, 6, 8, 10};
    int *p = a + 1;
    int **pp = &p;
    cout << *(*pp)++ << endl;
    cout << ++(**pp) << endl;
    cout << *(p - 1) << " " << *p << " " << *(p + 1) << endl;
    return 0;
}`,
      blanks: [
        { label: '第 1 行输出', accepted: ['4'], mode: 'exact_trim' },
        { label: '第 2 行输出', accepted: ['7'], mode: 'exact_trim' },
        { label: '第 3 行输出', accepted: ['4 7 8'], mode: 'exact_trim' }
      ],
      explanation:
        '初始：`a = {2, 4, 6, 8, 10}`，`p` 指向 `a[1]`（4），`pp` 指向 `p`。\n' +
        '1. `*(*pp)++`：后缀 `++` 优先级高于外层 `*`！`(*pp)` 就是变量 `p`，`(*pp)++` 先返回旧 `p`（`&a[1]`）同时把 `p` 移向 `&a[2]`，外层 `*` 解引用旧 `p` 得到 `4`。第 1 行输出 `4`。\n' +
        '2. `++(**pp)`：此时 `*pp` 为 `p`（`&a[2]`），`**pp` 即 `a[2]`（6），前置 `++` 将 `a[2]` 改为 `7` 并返回 `7`。第 2 行输出 `7`。\n' +
        '3. 此时 `a = {2, 4, 7, 8, 10}` 且 `p = &a[2]`，故 `*(p - 1)=4`、`*p=7`、`*(p + 1)=8`，第 3 行输出 `4 7 8`。',
      pitfall: '`*(*pp)++` 移动的是一级指针 `p`（不是 `pp`，也不是给 `a[1]` 加 1）！'
    },
    {
      id: 'ch8-q12',
      paperId: 'paper-ch8',
      sectionKey: 'reading',
      number: 14,
      type: 'reading',
      score: 5,
      difficulty: '中等',
      topic: '第8章 指针与引用',
      tags: ['结构体指针', '链式访问', '链表遍历'],
      prompt: '运行以下程序后，输出的第 1 行为 {{BLANK_1}}，第 2 行为 {{BLANK_2}}，第 3 行为 {{BLANK_3}}。',
      code: `#include <iostream>
using namespace std;

struct Node {
    int v;
    Node *next;
};

int main() {
    Node n3{30, nullptr}, n2{20, &n3}, n1{10, &n2};
    Node *p = &n1;
    cout << p->next->v << endl;
    p->next->v += (*p).v;
    Node *q = p->next;
    q->next->v -= 5;
    for (Node *cur = &n1; cur != nullptr; cur = cur->next) {
        cout << cur->v << (cur->next ? "->" : "\\n");
    }
    cout << n2.v + n3.v << endl;
    return 0;
}`,
      blanks: [
        { label: '第 1 行输出', accepted: ['20'], mode: 'exact_trim' },
        { label: '第 2 行输出', accepted: ['10->30->25'], mode: 'exact_trim' },
        { label: '第 3 行输出', accepted: ['55'], mode: 'exact_trim' }
      ],
      explanation:
        '初始链表：`n1(10) -> n2(20) -> n3(30) -> nullptr`，`p` 指向 `n1`。\n' +
        '1. `p->next->v` 即 `n2.v`，第 1 行输出 `20`。\n' +
        '2. `p->next->v += (*p).v` 使 `n2.v = 20 + 10 = 30`。\n' +
        '3. `q = p->next`（指向 `n2`），`q->next->v -= 5` 使 `n3.v = 30 - 5 = 25`。\n' +
        '4. 循环遍历链表，第 2 行输出 `10->30->25`。\n' +
        '5. `n2.v + n3.v = 30 + 25 = 55`，第 3 行输出 `55`。'
    },
    {
      id: 'ch8-q13',
      paperId: 'paper-ch8',
      sectionKey: 'reading',
      number: 15,
      type: 'reading',
      score: 5,
      difficulty: '中等',
      topic: '第8章 指针与引用',
      tags: ['左值引用', '返回引用作左值', '引用绑定'],
      prompt: '运行以下程序后，输出的第 1 行为 {{BLANK_1}}，第 2 行为 {{BLANK_2}}，第 3 行为 {{BLANK_3}}。',
      code: `#include <iostream>
using namespace std;

int& choose(int &x, int &y) {
    return (x >= y) ? x : y;
}

int main() {
    int a = 8, b = 12;
    choose(a, b) -= 6;
    cout << a << " " << b << endl;
    choose(a, b) = 20;
    cout << a << " " << b << endl;
    int &r = choose(a, b);
    r += a;
    cout << a << " " << b << endl;
    return 0;
}`,
      blanks: [
        { label: '第 1 行输出', accepted: ['8 6'], mode: 'exact_trim' },
        { label: '第 2 行输出', accepted: ['20 6'], mode: 'exact_trim' },
        { label: '第 3 行输出', accepted: ['40 6'], mode: 'exact_trim' }
      ],
      explanation:
        '`choose(a, b)` 返回 `a` 和 `b` 中较大者的引用（相等时返回 `a`）：\n' +
        '1. 初始 `a = 8, b = 12`：`choose(a, b)` 返回 `b` 的引用，`b -= 6` 得 `b = 6`。第 1 行输出 `8 6`。\n' +
        '2. 此时 `a = 8 >= b = 6`：`choose(a, b)` 返回 `a` 的引用，`a = 20`。第 2 行输出 `20 6`。\n' +
        '3. 此时 `a = 20 >= b = 6`：`int &r = choose(a, b);` 将 `r` 绑定到 `a`；`r += a` 等价于 `a += a`，得 `a = 40`。第 3 行输出 `40 6`。'
    },
    {
      id: 'ch8-q14',
      paperId: 'paper-ch8',
      sectionKey: 'reading',
      number: 16,
      type: 'reading',
      score: 5,
      difficulty: '中等',
      topic: '第8章 指针与引用',
      tags: ['动态数组', 'new[]/delete[]', 'Lambda按值捕获', 'Lambda按引用捕获'],
      prompt: '运行以下程序后，输出的第 1 行为 {{BLANK_1}}，第 2 行为 {{BLANK_2}}，第 3 行为 {{BLANK_3}}。',
      code: `#include <iostream>
using namespace std;

int main() {
    int n = 4;
    int *arr = new int[n]{2, 5, 8, 11};
    int base = 10, sum = 0;

    auto addByVal = [base](int x) { return x + base; };
    auto accByRef = [&sum](int x) { sum += x; };

    base = 100;
    for (int i = 0; i < n; i++) {
        *(arr + i) = addByVal(*(arr + i));
        accByRef(arr[i]);
    }
    cout << arr[0] << " " << arr[3] << endl;
    cout << sum << endl;
    cout << base << endl;
    delete[] arr;
    arr = nullptr;
    return 0;
}`,
      blanks: [
        { label: '第 1 行输出', accepted: ['12 21'], mode: 'exact_trim' },
        { label: '第 2 行输出', accepted: ['66'], mode: 'exact_trim' },
        { label: '第 3 行输出', accepted: ['100'], mode: 'exact_trim' }
      ],
      explanation:
        '关键点在于区分 Lambda 的按值捕获 `[base]` 与按引用捕获 `[&sum]`：\n' +
        '1. `addByVal` 定义时 `base = 10`，按值捕获把 `10` 拷贝进了 Lambda 内部；随后的 `base = 100;` **不会**改变 `addByVal` 内部保存的值！\n' +
        '2. 循环将 `arr` 每个元素加 `10`，得到 `{12, 15, 18, 21}`，同时 `accByRef` 按引用直接累加外层 `sum = 12 + 15 + 18 + 21 = 66`。\n' +
        '3. 故 3 行依次输出：`12 21`、`66`、`100`。',
      pitfall: '超级高频陷阱：按值捕获 `[base]` 捕获的是**定义 Lambda 瞬间**的 `10`，而不是调用时的 `100`！'
    },
    {
      id: 'ch8-q20',
      paperId: 'paper-ch8',
      sectionKey: 'reading',
      number: 17,
      type: 'reading',
      score: 5,
      difficulty: '中等',
      topic: '第8章 指针与引用',
      tags: ['指针边界防护', '严格峰值peak', '字符指针findChar', 'nullptr'],
      prompt:
        '以下程序融合南理工高频指针实操题（严格峰值查找 `peak` 与字符指针查找 `findChar`）。运行后，输出的第 1 行为 {{BLANK_1}}，第 2 行为 {{BLANK_2}}，第 3 行为 {{BLANK_3}}。',
      code: `#include <iostream>
using namespace std;

// 严格峰值：首元素 > a[1]、中间元素严格大于左右邻居、尾元素 > a[n-2]
int peak(const int *a, int *p, int n) {
    if (a == nullptr || p == nullptr || n <= 1) return 0; // 防 n<=1 越界
    int cnt = 0;
    if (*a > *(a + 1)) p[cnt++] = *a;
    for (int i = 1; i < n - 1; i++) {
        if (*(a + i) > *(a + i - 1) && *(a + i) > *(a + i + 1))
            p[cnt++] = *(a + i);
    }
    if (*(a + n - 1) > *(a + n - 2)) p[cnt++] = *(a + n - 1);
    return cnt;
}

const char* findChar(const char *s, char c) {
    while (s != nullptr && *s != '\\0') {
        if (*s == c) return s;
        s++;
    }
    return nullptr;
}

int main() {
    int one[1] = {9}, out[10];
    cout << peak(one, out, 1) << endl;

    int a[6] = {7, 3, 8, 5, 5, 9};
    int k = peak(a, out, 6);
    cout << k << ":";
    for (int i = 0; i < k; i++) cout << " " << out[i];
    cout << endl;

    const char *str = "C++ 17 pointer";
    const char *pos = findChar(str, ' ');
    cout << (pos ? (pos - str) : -1) << " " << (findChar(str, 'z') == nullptr) << endl;
    return 0;
}`,
      blanks: [
        { label: '第 1 行输出', accepted: ['0'], mode: 'exact_trim' },
        { label: '第 2 行输出', accepted: ['3: 7 8 9'], mode: 'exact_trim' },
        { label: '第 3 行输出', accepted: ['3 1'], mode: 'exact_trim' }
      ],
      explanation:
        '1. `peak(one, out, 1)` 命中 `n <= 1` 保护直接返回 `0`（避免访问 `*(a+1)` 越界），第 1 行输出 `0`。\n' +
        '2. 数组 `{7, 3, 8, 5, 5, 9}`：\n' +
        '   • 左端 `7 > 3` 是峰值；\n' +
        '   • 中间仅 `8`（`8 > 3 && 8 > 5`）是严格峰值（相邻 `5, 5` 不满足严格大于）；\n' +
        '   • 右端 `9 > 5` 是峰值。\n' +
        '   共 `k = 3` 个峰值 `{7, 8, 9}`，第 2 行输出 `3: 7 8 9`。\n' +
        '3. `"C++ 17 pointer"` 首个空格位于下标 `3`（`str + 3`），故 `pos - str = 3`；查找 `\'z\'` 返回 `nullptr`，`nullptr == nullptr` 输出 `1`。第 3 行输出 `3 1`。',
      pitfall: '2026 南理工作业两大实战坑：① `peak` 忘记 `n <= 1` 判界会直接越界读 `a[1]`；② 编写 `findChar` 完整交互程序时，若用 `cin.getline(s, 100)` 读含空格行且目标字符也可能为空格，需用 `cin.get(c)` 而不能用跳过空白的 `cin >> c`！'
    },
    {
      id: 'ch8-q22',
      paperId: 'paper-ch8',
      sectionKey: 'reading',
      number: 18,
      type: 'reading',
      score: 5,
      difficulty: '拔高',
      topic: '第8章 指针与引用',
      tags: ['Lambda表达式', 'mutable', '混合捕获', '泛型Lambda'],
      prompt: '在 C++14/17 标准下运行以下程序，输出的第 1 行为 {{BLANK_1}}，第 2 行为 {{BLANK_2}}，第 3 行为 {{BLANK_3}}。',
      code: `#include <iostream>
using namespace std;

int main() {
    int x = 10, y = 20;
    auto fn = [x, &y](int d) mutable {
        x += d;
        y += x;
        return x;
    };
    x = 100;
    int r1 = fn(5);
    cout << r1 << " " << x << " " << y << endl;
    int r2 = fn(3);
    cout << r2 << " " << x << " " << y << endl;

    auto add = [](auto a, auto b) { return a + b; };
    cout << add(3, 4) << " " << add(1.5, 2.0) << endl;
    return 0;
}`,
      blanks: [
        { label: '第 1 行输出', accepted: ['15 100 35'], mode: 'exact_trim' },
        { label: '第 2 行输出', accepted: ['18 100 53'], mode: 'exact_trim' },
        { label: '第 3 行输出', accepted: ['7 3.5'], mode: 'exact_trim' }
      ],
      explanation:
        '追踪 `fn` 内部副本 `x_copy`（创建时定格为 `10`）与外层引用 `y`（初始 `20`）：\n' +
        '1. `x = 100;` 只修改外层 `x`，不影响 `fn` 内部的 `x_copy = 10`。\n' +
        '2. `r1 = fn(5)`：`x_copy` 由 `10` 变为 `15`（因 `mutable` 允许修改副本）；外层 `y += 15` 变为 `35`；返回 `15`。第 1 行输出 `15 100 35`。\n' +
        '3. `r2 = fn(3)`：同一 Lambda 内部副本状态持续保留，`x_copy` 由 `15` 变为 `18`；外层 `y += 18` 变为 `53`；返回 `18`。第 2 行输出 `18 100 53`。\n' +
        '4. C++14 泛型 Lambda `add` 分别推导为 `int` 与 `double` 加法，`3 + 4 = 7`，`1.5 + 2.0 = 3.5`，第 3 行输出 `7 3.5`。',
      pitfall: '三大连环考点：① `[x]` 在创建瞬间定格 `10`（不受后面 `x = 100` 影响）；② `mutable` 副本在第二次调用 `fn(3)` 时接着 `15` 累加到 `18`；③ 外层 `x` 全程保持 `100`。'
    },

    // -------------------- 四、完善程序 (2题 × 6分 = 12分) --------------------
    {
      id: 'ch8-q15',
      paperId: 'paper-ch8',
      sectionKey: 'complete',
      number: 19,
      type: 'complete',
      score: 6,
      difficulty: '中等',
      topic: '第8章 指针与引用',
      tags: ['单向链表', '有序插入', '指针引用', '释放链表'],
      prompt:
        '下面程序实现了向**升序单向链表**中按值有序插入新结点（`insertSorted`），并在打印后安全释放整条链表（`freeList`）。\n' +
        '运行后将输出：`10 15 20 30`\n\n请补全程序中的三处空白：',
      code: `#include <iostream>
using namespace std;

struct Node {
    int data;
    Node *next;
};

void insertSorted(Node* &head, int val) {
    Node *node = new Node{val, nullptr};
    // 情况 1：空链表或新值小于当前首结点，执行头插
    if (head == nullptr || val < head->data) {
        node->next = head;
        {{BLANK_1}};
        return;
    }
    // 情况 2：找到插入位置的前驱结点 cur
    Node *cur = head;
    while (cur->next != nullptr && cur->next->data < val) {
        cur = cur->next;
    }
    {{BLANK_2}};
    cur->next = node;
}

void freeList(Node* &head) {
    while (head != nullptr) {
        Node *tmp = head;
        {{BLANK_3}};
        delete tmp;
    }
}

int main() {
    Node *head = nullptr;
    int a[] = {20, 10, 30, 15};
    for (int x : a) insertSorted(head, x);
    for (Node *p = head; p != nullptr; p = p->next)
        cout << p->data << " ";
    cout << endl;
    freeList(head);
    return 0;
}`,
      blanks: [
        {
          label: '填空 1（头插后更新 head）',
          accepted: ['head = node'],
          mode: 'cpp_expr'
        },
        {
          label: '填空 2（新结点接上后继链）',
          accepted: ['node->next = cur->next'],
          mode: 'cpp_expr'
        },
        {
          label: '填空 3（释放前先推进 head）',
          accepted: ['head = head->next', 'head = tmp->next'],
          mode: 'cpp_expr'
        }
      ],
      explanation:
        '• **填空 1**：头插时已让 `node->next = head;`，接下来将 `head` 指向新首结点：`head = node`。\n' +
        '• **填空 2**：在 `cur` 之后插入 `node`，必须**先**让 `node->next = cur->next` 接住后半截链表，再执行 `cur->next = node;`（顺序反了会断链丢失后续结点！）。\n' +
        '• **填空 3**：安全释放链表时，先暂存 `tmp = head`，再推进 `head = head->next`（或 `head = tmp->next`），最后 `delete tmp;`，循环结束时 `head` 自动变为 `nullptr`。',
      pitfall: '链表中间插入口诀：“先连后，再连前”（先 `node->next = cur->next`，后 `cur->next = node`），绝不能颠倒！'
    },
    {
      id: 'ch8-q16',
      paperId: 'paper-ch8',
      sectionKey: 'complete',
      number: 20,
      type: 'complete',
      score: 6,
      difficulty: '拔高',
      topic: '第8章 指针与引用',
      tags: ['单向链表', '链表反转', '三指针'],
      prompt:
        '下面程序使用经典三指针迭代法（`prev`、`cur`、`nxt`）将单向链表**原地反转**并返回新的头指针。\n' +
        '运行后将输出：`40 30 20 10`\n\n请补全程序中的三处空白：',
      code: `#include <iostream>
using namespace std;

struct Node {
    int data;
    Node *next;
};

Node* reverseList(Node *head) {
    Node *prev = nullptr;
    Node *cur = head;
    while (cur != nullptr) {
        Node *nxt = {{BLANK_1}};
        {{BLANK_2}};
        prev = cur;
        cur = nxt;
    }
    return {{BLANK_3}};
}

int main() {
    Node *head = nullptr, *tail = nullptr;
    for (int i = 1; i <= 4; i++) {
        Node *p = new Node{i * 10, nullptr};
        if (!head) head = tail = p;
        else { tail->next = p; tail = p; }
    }
    head = reverseList(head);
    for (Node *p = head; p != nullptr; p = p->next)
        cout << p->data << (p->next ? " " : "\\n");
    while (head) { Node *t = head; head = head->next; delete t; }
    return 0;
}`,
      blanks: [
        {
          label: '填空 1（暂存原后继结点）',
          accepted: ['cur->next'],
          mode: 'cpp_expr'
        },
        {
          label: '填空 2（反转当前结点的 next 指针）',
          accepted: ['cur->next = prev'],
          mode: 'cpp_expr'
        },
        {
          label: '填空 3（返回反转后的新头结点）',
          accepted: ['prev'],
          mode: 'cpp_expr'
        }
      ],
      explanation:
        '三指针反转四步曲：\n' +
        '1. `Node *nxt = cur->next;` —— 在改写 `cur->next` 前先备份原后继，防止链表断裂；\n' +
        '2. `cur->next = prev;` —— 将当前结点的指针反向指向前驱；\n' +
        '3. `prev = cur; cur = nxt;` —— 双指针整体后移一步；\n' +
        '4. 循环结束时 `cur == nullptr`，`prev` 恰好停在原尾结点（即反转后的新首结点），故 `return prev;`。',
      pitfall: '常见错误是在结尾写成 `return cur;`（此时 `cur` 已经是 `nullptr`！）或 `return head;`（反转后原 `head` 已成为尾结点！）。'
    },

    // -------------------- 五、程序设计 (2题 × 12分 = 24分) --------------------
    {
      id: 'ch8-q17',
      paperId: 'paper-ch8',
      sectionKey: 'coding',
      number: 21,
      type: 'coding',
      score: 12,
      difficulty: '中等',
      topic: '第8章 指针与引用',
      tags: ['字符指针', '双指针', '原地算法', '字符串反转'],
      prompt:
        '编程实现函数 `void normalizeAndReverseWords(char *str)` 及测试主函数：\n' +
        '对输入的 C 风格字符串 `str` 进行**原地处理**：\n' +
        '1. 去除首尾全部空格，并将单词之间的连续多个空格压缩为单个空格；\n' +
        '2. 将清理后的每个单词各自**原地字符反转**（单词顺序保持不变）。\n\n' +
        '**硬性要求**：在 `normalizeAndReverseWords` 及辅助函数中**仅允许使用指针算术与解引用操作（禁止使用下标 `[]` 和 `std::string`）**。',
      inputFormat: '输入一行长度不超过 200 的字符串（可能含前导空格、尾随空格、多个连续空格，甚至全空格）。',
      outputFormat: '输出处理后的字符串（若原串全为空格，则输出空行）。',
      samples: [
        {
          input: '   hello   C++   world  ',
          output: 'olleh ++C dlrow',
          hint: '先原地规范化为 "hello C++ world"，再逐词反转得 "olleh ++C dlrow"'
        },
        {
          input: '     ',
          output: '',
          hint: '全空格字符串应输出空串 ""，注意不要越界访问 str - 1'
        }
      ],
      starterCode: `#include <iostream>
using namespace std;

void reverseRange(char *l, char *r) {
    // 仅使用指针原地反转 [l, r]
}

void normalizeAndReverseWords(char *str) {
    // 仅使用指针：去首尾空格、压缩中间空格、逐单词反转
}

int main() {
    char s[205];
    cin.getline(s, 205);
    normalizeAndReverseWords(s);
    cout << s << endl;
    return 0;
}`,
      referenceAnswers: ch8Coding1Refs,
      referenceSolutions: ch8Coding1Refs,
      rubric: [
        '使用 cin.getline(s, 205) 正确读取包含空格的整行字符串',
        '核心函数完全使用指针（如 *w++ = *r++、l++、r--），未使用数组下标 []',
        '正确去除首尾空格、压缩中间连续空格，并在新串结尾写入 \'\\0\'（含全空格边界安全）',
        '正确定位每个单词首尾指针并调用双指针函数原地反转，无越界访问'
      ],
      explanation:
        '采用“两阶段纯指针原地算法”：第一阶段用读写双指针 `r`/`w` 跳过前导空格，遇非空字符直接 `*w++ = *r++`，遇空格跳过整段并在后续仍有非空字符时补 1 个 `\' \'`，最后补 `\'\\0\'`；第二阶段扫描每个单词 `[start, p - 1]` 并用双指针首尾交换反转。时间复杂度 $O(n)$，额外空间 $O(1)$。',
      pitfall: '1. 千万别忘记在新字符串末尾写入 `*w = \'\\0\'`！\n2. 遇到尾随空格时不能多写一个空格，必须判断 `if (*r != \'\\0\') *w++ = \' \';`。\n3. 遇到全空格输入时，第一阶段结束后 `*str == \'\\0\'`，第二阶段循环不进入，避免 `p - 1` 越界。'
    },
    {
      id: 'ch8-q18',
      paperId: 'paper-ch8',
      sectionKey: 'coding',
      number: 22,
      type: 'coding',
      score: 12,
      difficulty: '拔高',
      topic: '第8章 指针与引用',
      tags: ['单向链表', '尾插建表', '删除结点', '链表反转', '动态内存释放'],
      prompt:
        '综合运用结构体、指针、引用与动态内存管理，完成以下单向链表综合操作：\n' +
        '1. 按输入顺序用**尾插法**建立包含 `n` 个整数结点的单向链表；\n' +
        '2. 删除链表中**所有数据域等于 `x`** 的结点（并及时 `delete` 释放被删结点内存）；\n' +
        '3. 将剩余链表**原地反转**；\n' +
        '4. 输出最终链表元素（若链表为空则输出 `EMPTY`），并在程序退出前**彻底释放全部剩余堆内存**。',
      inputFormat:
        '第一行输入两个整数 n 和 x（1 <= n <= 1000）；\n' +
        '第二行输入 n 个整数，表示依次插入链表的结点值。',
      outputFormat:
        '输出一行：剩余链表反转后的各结点值，以单个空格分隔（行末无多余空格）；若所有结点均被删除，输出 `EMPTY`。',
      samples: [
        {
          input: '6 3\n3 1 3 2 4 3',
          output: '4 2 1',
          hint: '原链表 3->1->3->2->4->3，删除全部 3 后剩 1->2->4，原地反转得 4->2->1'
        },
        {
          input: '3 5\n5 5 5',
          output: 'EMPTY',
          hint: '连续删除首结点直至空表，应输出 EMPTY 且不能对空指针解引用'
        }
      ],
      starterCode: `#include <iostream>
using namespace std;

struct Node {
    int data;
    Node *next;
};

// 请设计并实现尾插建表、删除所有等于 x 的结点、原地反转、打印与释放函数

int main() {
    int n, x;
    cin >> n >> x;
    // 在此完成建表、删值、反转、输出与内存释放

    return 0;
}`,
      referenceAnswers: ch8Coding2Refs,
      referenceSolutions: ch8Coding2Refs,
      rubric: [
        '正确定义链表结点结构体 Node，并按输入顺序实现尾插建表（维护 head 与 tail）',
        '删除函数采用指针引用 Node* &head（或返回新 head），正确处理首结点被删、连续多个目标值被删及全删成空表的边界，并 delete 被删结点',
        '正确使用三指针法原地反转单向链表，无断链或成环错误',
        '空链表时准确输出 EMPTY，非空时格式无多余尾空格，程序退出前安全释放所有剩余动态结点（先存 next 再 delete）'
      ],
      explanation:
        '本题将单向链表最常考的四大操作（尾插、按值全删、三指针反转、安全释放）融为一体。所有可能修改头指针的函数均采用指针引用 `Node* &head`，逻辑清晰不易出错；删除结点时区分 `prev == nullptr`（删首结点）与非首结点两种情形，并注意删结点时不更新 `prev`，仅推进 `cur`。',
      pitfall: '1. 删除连续多个目标值时，若错误地在删结点分支里写了 `prev = cur;`，`prev` 会变成已释放的悬空指针！\n2. 释放链表绝不能写成 `delete cur; cur = cur->next;`。\n3. 勿忘处理全部结点均被删除后 `head == nullptr` 的 `EMPTY` 分支。'
    }
  ];

  // =========================================================================
  // 注册到全局题库中心 window.ZHS_BANK
  // =========================================================================
  window.ZHS_BANK.registerChapter(ch7);
  window.ZHS_BANK.registerPaper(paperCh7, ch7Questions);

  window.ZHS_BANK.registerChapter(ch8);
  window.ZHS_BANK.registerPaper(paperCh8, ch8Questions);
})();
