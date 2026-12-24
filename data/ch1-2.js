/* 《新标准 C++ 程序设计（第2版）》（严悍、陆建峰、衷宜，东南大学出版社）
 * 第 1 章 概述 + 第 2 章 基本类型与变量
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
  // 第 1 章 概述 · 教材精讲
  // ============================================================================
  var ch1 = {
    id: 'ch1',
    number: 1,
    title: '第1章 概述',
    subtitle: 'C++ 程序基本结构、词法规则、编译链接流程与结构化算法思想',
    topic: '第1章 概述',
    paperId: 'paper-ch1',
    examWeight: '约 4~6 分（基础送分必拿）',
    estimatedMinutes: 25,
    summary:
      '本章从程序设计语言演进入手，建立对标准 C++ 源程序基本框架的整体认知：掌握头文件包含、命名空间、`int main()` 唯一入口、`cin`/`cout` 流式输入输出、自定义标识符词法规则，以及「编辑→预处理→编译→链接→运行」的构建流水线与常见错误定位方法。',
    objectives: [
      '熟记标准 C++ 程序的最小完整骨架（`#include <iostream>`、`using namespace std;`、`int main()`、`return 0;`）',
      '准确判断自定义标识符的合法性，区分关键字与大小写敏感规则',
      '理解预处理、编译、链接三个阶段各自的作用及报错特征',
      '掌握算法的五大基本特征及顺序、选择、循环三种结构化控制流程'
    ],
    sections: [
      {
        id: 'ch1-s1',
        sectionNo: '1.1',
        title: '程序设计语言与 C++ 发展简史',
        importance: '了解',
        summary:
          '计算机底层只能直接执行由 `0` 和 `1` 组成的机器指令。程序设计语言经历了机器语言、汇编语言到高级语言的演进；C++ 是在 C 语言基础上发展而来的强类型编译型高级语言，历经 C++98、C++11、C++14、C++17、C++20 等国际标准，本教材围绕现代新标准（C++11 及以上）展开教学。',
        keyPoints: [
          '**机器语言**：二进制指令，执行最快但可读性与可移植性极差。',
          '**汇编语言**：用助记符（如 `MOV`、`ADD`）代替二进制码，仍依赖具体 CPU 架构，需经汇编器翻译。',
          '**高级语言**：贴近数学与自然语言表达，跨平台移植性强；C++ 属于**编译型**高级语言，源码先编译为本地机器码再运行。',
          '**新标准 C++**：教材强调使用标准头文件 `<iostream>`、`int main()`、列表初始化 `{}`、`auto`、范围 `for` 等现代特性，摒弃老旧的 `<iostream.h>` 与 `void main()`。'
        ],
        table: {
          headers: ['语言层次', '典型代表', '翻译方式', '可读性与移植性'],
          rows: [
            ['机器语言', '二进制机器码', 'CPU 直接执行', '极差（强绑定硬件）'],
            ['汇编语言', 'x86 / ARM 汇编', '汇编器（Assembler）', '较差（仍绑定硬件）'],
            ['高级语言（编译型）', 'C、C++', '编译器 + 链接器生成可执行文件', '高（源码可跨平台重编译）'],
            ['高级语言（解释型）', 'Python、JavaScript', '解释器逐行/字节码解释执行', '高（依赖运行环境）']
          ]
        }
      },
      {
        id: 'ch1-s2',
        sectionNo: '1.2',
        title: '标准 C++ 程序的基本结构与输入输出',
        importance: '必考',
        summary:
          '一个独立的 C++ 可执行程序由若干函数和声明组成，**有且仅有一个 `main` 函数**作为执行起点。标准库输入输出对象 `cin`、`cout` 与操纵符 `endl` 均声明在 `<iostream>` 头文件的 `std` 命名空间中。',
        keyPoints: [
          '**预处理指令 `#include <iostream>`**：以 `#` 开头，末尾**不加分号**，作用是在编译前将标准输入输出流头文件内容展开到当前位置。',
          '**命名空间 `std`**：可写 `using namespace std;` 引入整个命名空间，也可在使用处显式加前缀 `std::cout`、`std::cin`、`std::endl`。',
          '**唯一入口 `int main()`**：程序总是从 `main` 的第一条可执行语句开始运行，无论 `main` 写在源文件的头部、中部还是尾部；正常结束应 `return 0;`。',
          '**语句与注释**：可执行语句以英文分号 `;` 结尾；单行注释用 `//`，多行注释用 `/* ... */`，注意**多行注释不能嵌套**。'
        ],
        code: `#include <iostream>
using namespace std;

int main() {
    int a = 0, b = 0;         // 定义两个整型变量
    cout << "请输入两个整数: ";
    cin >> a >> b;            /* 连续从键盘读入两个整数 */
    cout << "两数之和 = " << a + b << endl;
    return 0;
}`,
        codeCaption: '标准 C++ 程序骨架：头文件、命名空间、int main() 与流式 I/O',
        table: {
          headers: ['语法要素', '标准写法', '核心作用与说明'],
          rows: [
            ['头文件包含', '`#include <iostream>`', '引入标准流对象，预处理阶段生效，行尾无分号'],
            ['命名空间', '`using namespace std;` 或 `std::`', '避免不同库中同名标识符发生命名冲突'],
            ['主函数入口', '`int main()`', '每个可执行程序唯一入口，返回 `0` 表示正常退出'],
            ['标准输出流', '`cout << 表达式 << endl;`', '`<<` 为插入运算符，支持链式输出；`endl` 换行并刷新缓冲区'],
            ['标准输入流', '`cin >> 变量1 >> 变量2;`', '`>>` 为提取运算符，自动跳过前导空格、制表符和换行']
          ]
        },
        traps: [
          '千万不要把 `#include <iostream>;` 末尾误加分号，也不要使用已淘汰的 `<iostream.h>` 或 `void main()`。',
          '多行注释 `/* ... /* ... */ ... */` 会在遇到**第一个** `*/` 时就提前结束，导致后面的 `*/` 引发编译语法错误。',
          '流运算符方向易写反：`cout` 用左移箭 `<<`（数据流向屏幕），`cin` 用右移箭 `>>`（数据流向变量）。'
        ],
        quickCheck: {
          prompt: '以下关于标准 C++ 程序基本结构的说法，正确的是：',
          options: [
            { key: 'A', text: '`main` 函数必须写在源程序文件的最开头', isCode: false },
            { key: 'B', text: '预处理指令 `#include <iostream>` 末尾必须加分号', isCode: false },
            { key: 'C', text: '一个可执行的 C++ 程序有且仅有一个 `main` 函数作为执行入口', isCode: false },
            { key: 'D', text: '多行注释 `/* ... */` 内部可以再嵌套一对 `/* ... */`', isCode: false }
          ],
          answer: 'C',
          explanation:
            '`main` 函数可以出现在源文件的任意位置，且每个程序有且仅有一个作为执行起点；预处理指令末尾不加分号；多行注释不支持嵌套。'
        }
      },
      {
        id: 'ch1-s3',
        sectionNo: '1.3',
        title: '词法元素：关键字与自定义标识符规则',
        importance: '必考',
        summary:
          '编译器在词法分析阶段将源代码拆分为关键字、标识符、字面量、运算符和分隔符五类记号（token）。**自定义标识符命名规则**几乎是南理工每年期末单选题第 1 题的必考考点。',
        keyPoints: [
          '**组成字符**：自定义标识符只能由**英文字母（`A-Z`/`a-z`）、数字（`0-9`）和下划线（`_`）**组成。',
          '**首字符限制**：必须以**字母或下划线**开头，**绝对不能以数字开头**。',
          '**关键字冲突**：不能与 C++ 关键字（如 `int`、`double`、`for`、`while`、`return`、`const`、`auto`、`sizeof` 等）完全相同。',
          '**严格区分大小写**：所有 C++ 关键字均为**全小写**，因此 `Int`、`Double`、`For`、`Case` 在语法上都属于合法的自定义标识符（尽管工程上不推荐这样命名）。'
        ],
        table: {
          headers: ['示例名称', '是否合法', '判定理由'],
          rows: [
            ['`_score_1`', '合法', '以下划线开头，仅含字母、数字、下划线，非关键字'],
            ['`Int` / `Main`', '合法', 'C++ 严格区分大小写，与关键字 `int` 不同；`main` 也不是关键字'],
            ['`3num`', '非法', '以数字 `3` 开头'],
            ['`student-id`', '非法', '包含减号 `-`（会被词法分析器当成减法运算符）'],
            ['`a b`', '非法', '包含空格（空格是词法分隔符）'],
            ['`double` / `sizeof`', '非法', '与 C++ 保留关键字重名']
          ]
        },
        traps: [
          '`sizeof` 是 C++ **关键字兼运算符**（不是库函数！），因此不能用作变量名。',
          '`cout`、`cin`、`main` 在语言语法层面**不是关键字**（只是标准库对象名或约定入口名），但考场及实际编程中切忌拿来当作普通变量名造成遮蔽。',
          '双下划线开头（如 `__val`）或单下划线加大写字母开头（如 `_Max`）虽符合词法规则，但 C++ 标准保留给编译器和标准库使用，工程中应避免。'
        ],
        quickCheck: {
          prompt: '以下 4 个选项中，能作为 C++ 合法自定义标识符的是：',
          options: [
            { key: 'A', text: '2_value', isCode: true },
            { key: 'B', text: 'float', isCode: true },
            { key: 'C', text: '_Total9', isCode: true },
            { key: 'D', text: 'my.name', isCode: true }
          ],
          answer: 'C',
          explanation:
            'A 以数字开头非法；B `float` 是关键字非法；D 含有非法字符 `.`；C `_Total9` 以下划线开头，仅含字母、数字、下划线且非关键字，合法。'
        }
      },
      {
        id: 'ch1-s4',
        sectionNo: '1.4',
        title: '从源码到可执行文件：构建流程与错误分类',
        importance: '高频',
        summary:
          '编写好的 `.cpp` 文本文件不能直接交给操作系统执行，必须依次经历**预处理 → 编译 → 链接**三个核心阶段，最终生成可执行文件（Windows 下为 `.exe`）。不同阶段暴露出的错误性质截然不同。',
        keyPoints: [
          '**预处理（Preprocessing）**：处理所有 `#` 开头的指令（展开 `#include`、替换 `#define` 宏、剔除注释），产出纯净的翻译单元代码。',
          '**编译（Compilation）**：对单个源文件做词法、语法、语义检查，并翻译为包含机器指令但尚未解析外部引用的**目标文件**（`.obj` 或 `.o`）。',
          '**链接（Linking）**：将多个目标文件及标准库/第三方库合并，解析跨文件函数与变量引用，最终生成**可执行文件**（`.exe`）。',
          '**四类错误区分**：语法错误（编译期拦截）、链接错误（缺少函数定义或重复定义 `main`）、运行时错误（除 0、非法内存访问崩溃）、逻辑错误（能正常运行但结果不对）。'
        ],
        table: {
          headers: ['阶段 / 错误类型', '输入 → 输出', '典型表现示例'],
          rows: [
            ['预处理', '`.cpp` + `.h` → 展开后的源码', '找不到 `#include` 的头文件'],
            ['编译（语法/语义错误）', '展开后源码 → `.obj` / `.o` 目标文件', '漏写分号、类型不匹配、使用未声明变量'],
            ['链接（链接错误）', '多个 `.obj` + 库文件 → `.exe`', '调用了只声明未定义的函数、缺失 `main` 函数'],
            ['运行（运行时 / 逻辑错误）', '执行 `.exe` → 运行结果', '整型除以 0 崩溃；循环少算一次导致答案偏差']
          ]
        },
        traps: [
          '单个 `.cpp` 文件通过编译只生成目标文件（`.obj`/`.o`），**不会**直接得到可执行文件，必须经过链接器链接标准库后才能生成 `.exe`。',
          '逻辑错误最隐蔽：编译器和链接器均不会报错，程序也能正常退出，只能靠测试用例与单步调试排查。'
        ],
        quickCheck: {
          prompt: '在 C++ 程序开发流程中，将编译生成的多个目标文件（`.obj`/`.o`）与标准库合并生成可执行文件的步骤称为：',
          options: [
            { key: 'A', text: '预处理（Preprocessing）', isCode: false },
            { key: 'B', text: '编译（Compilation）', isCode: false },
            { key: 'C', text: '链接（Linking）', isCode: false },
            { key: 'D', text: '调试（Debugging）', isCode: false }
          ],
          answer: 'C',
          explanation:
            '编译阶段将源文件翻译为目标文件（`.obj`/`.o`），链接（Linking）阶段负责把各目标文件与所需库文件组装成最终可执行文件。'
        }
      },
      {
        id: 'ch1-s5',
        sectionNo: '1.5',
        title: '算法特征与结构化程序设计方法',
        importance: '了解',
        summary:
          '著名计算机科学家 N. Wirth 提出「程序 = 算法 + 数据结构」。算法是解决特定问题的有限、明确步骤集合；结构化程序设计强调**自顶向下、逐步求精、模块化**，并证明任何程序逻辑都可以仅由三种基本控制结构组合表达。',
        keyPoints: [
          '**算法的五大特征**：**有穷性**（有限步内终止）、**确定性**（每步含义唯一无歧义）、**可行性**（每步可执行且在有限时间完成）、**输入**（0 个或多个）、**输出**（至少 1 个）。',
          '**算法的常用描述工具**：自然语言、传统流程图、N-S 盒图、伪代码以及具体编程语言代码。',
          '**三种基本控制结构**：**顺序结构**、**选择（分支）结构**、**循环结构**，均具有「单入口、单出口」特性，避免滥用 `goto` 造成的面条式代码。'
        ],
        table: {
          headers: ['核心维度', '关键要点', '易混淆辨析'],
          rows: [
            ['输入 vs 输出', '0 个或多个输入；≥ 1 个输出', '算法可以没有输入，但不能没有输出'],
            ['有穷性 vs 确定性', '有限步结束 vs 每步无二义性', '死循环违背有穷性；模糊指令违背确定性'],
            ['三种基本结构', '顺序、选择、循环', '三者足以描述任意可计算算法逻辑']
          ]
        }
      }
    ]
  };

  // ============================================================================
  // 第 1 章 概述 · 分章过关练（10 题，共 20 分）
  // ============================================================================
  var ch1Paper = {
    id: 'paper-ch1',
    chapterId: 'ch1',
    title: '第1章 概述 · 章节过关练',
    subtitle: '程序基本结构、词法标识符、编译链接与算法概念基础巩固',
    category: 'chapter_drill',
    year: 2026,
    durationMinutes: 20,
    totalScore: 20,
    badge: '第1章 · 10 题',
    note: '对标教材第1章《概述》，覆盖南理工期末基础必拿考点：标识符词法规则、程序入口与注释、编译链接阶段划分及错误辨析。',
    sections: [
      { key: 'single', title: '一、单项选择题', desc: '共 8 题，每题 2 分，共 16 分' },
      { key: 'fill', title: '二、填空题', desc: '共 2 题，每题 2 分，共 4 分' }
    ]
  };

  var ch1Questions = [
    {
      id: 'ch1-q1',
      paperId: 'paper-ch1',
      sectionKey: 'single',
      number: 1,
      type: 'single',
      score: 2,
      difficulty: '基础',
      topic: '第1章 概述',
      tags: ['标识符', '词法规则'],
      prompt: '以下能作为 C++ 合法自定义标识符的是：',
      options: [
        { key: 'A', text: '2sum', isCode: true },
        { key: 'B', text: '_sum_2', isCode: true },
        { key: 'C', text: 'double', isCode: true },
        { key: 'D', text: 'sum-1', isCode: true }
      ],
      answer: 'B',
      explanation:
        'C++ 自定义标识符只能由字母、数字和下划线组成，不能以数字开头，也不能与关键字重名。\n' +
        '• A `2sum` 以数字开头，非法；\n' +
        '• B `_sum_2` 以下划线开头，字符全部合法且非关键字，正确；\n' +
        '• C `double` 是 C++ 关键字，非法；\n' +
        '• D `sum-1` 含有非法字符 `-`（减号运算符），非法。',
      pitfall: '区分下划线 `_` 与减号 `-`：下划线合法且可作为首字符，减号在标识符中绝对非法。'
    },
    {
      id: 'ch1-q2',
      paperId: 'paper-ch1',
      sectionKey: 'single',
      number: 2,
      type: 'single',
      score: 2,
      difficulty: '基础',
      topic: '第1章 概述',
      tags: ['main函数', '程序结构'],
      prompt: '关于标准 C++ 程序中的 `main` 函数，下列说法正确的是：',
      options: [
        { key: 'A', text: '`main` 函数必须写在整个源程序的最前面' },
        { key: 'B', text: '一个 C++ 程序可以包含多个 `main` 函数以支持多入口' },
        { key: 'C', text: '一个可执行 C++ 程序有且仅有一个 `main` 函数，程序总是从它开始执行' },
        { key: 'D', text: '标准 C++ 规定 `main` 函数的返回类型必须是 `void`' }
      ],
      answer: 'C',
      explanation:
        '• A 错：`main` 函数可位于文件任意位置，程序执行时总是由运行时系统调用 `main` 作为入口；\n' +
        '• B 错：一个独立程序只能有一个全局 `main` 函数，多个会导致链接冲突；\n' +
        '• C 对：符合 C++ 国际标准规定；\n' +
        '• D 错：标准 C++ 规定 `main` 函数返回类型必须为 `int`（而非 `void`）。'
    },
    {
      id: 'ch1-q3',
      paperId: 'paper-ch1',
      sectionKey: 'single',
      number: 3,
      type: 'single',
      score: 2,
      difficulty: '基础',
      topic: '第1章 概述',
      tags: ['注释', '语法细节'],
      prompt: '关于 C++ 中的注释，以下说法**错误**的是：',
      options: [
        { key: 'A', text: '`//` 表示单行注释，从 `//` 开始直到当前行末尾均被忽略' },
        { key: 'B', text: '`/* ... */` 可用于跨越多行的块注释' },
        { key: 'C', text: '字符串字面量 `"/* not comment */"` 中的 `/*` 不会启动注释' },
        { key: 'D', text: '多行注释 `/* ... */` 内部可以自由嵌套另一对 `/* ... */`' }
      ],
      answer: 'D',
      explanation:
        'C++ 的块注释 `/* ... */` **不允许嵌套**：编译器从第一个 `/*` 开始扫描，遇到第一个 `*/` 即结束注释，若内部再嵌 `/* ... */`，外层剩余的 `*/` 会触发编译语法错误。双引号字符串内的 `//` 和 `/*` 只是普通字符，不具备注释效果。',
      pitfall: '单行注释 `//` 可以安全出现在 `/* ... */` 内部，但 `/* ... */` 之间绝不能互相嵌套。'
    },
    {
      id: 'ch1-q4',
      paperId: 'paper-ch1',
      sectionKey: 'single',
      number: 4,
      type: 'single',
      score: 2,
      difficulty: '基础',
      topic: '第1章 概述',
      tags: ['编译流程', '构建阶段'],
      prompt: '将一个 C++ 源程序（`.cpp`）转化为可直接运行的可执行程序，通常依次经历的正确阶段顺序是：',
      options: [
        { key: 'A', text: '编辑 → 预处理 → 编译 → 链接' },
        { key: 'B', text: '编辑 → 链接 → 编译 → 预处理' },
        { key: 'C', text: '预处理 → 编辑 → 链接 → 编译' },
        { key: 'D', text: '编辑 → 编译 → 预处理 → 链接' }
      ],
      answer: 'A',
      explanation:
        '构建顺序固定为：**编辑**源码 `.cpp` → **预处理**（展开 `#include`、替换宏、去注释）→ **编译**（生成目标文件 `.obj`/`.o`）→ **链接**（合并目标文件与库文件生成 `.exe`）。'
    },
    {
      id: 'ch1-q5',
      paperId: 'paper-ch1',
      sectionKey: 'single',
      number: 5,
      type: 'single',
      score: 2,
      difficulty: '中等',
      topic: '第1章 概述',
      tags: ['链接错误', '错误分类'],
      prompt: '以下 4 种程序问题中，属于**链接错误（Linker Error）**的是：',
      options: [
        { key: 'A', text: '在某条赋值语句末尾漏写了英文分号 `;`' },
        { key: 'B', text: '在表达式中使用了尚未声明的变量 `total`' },
        { key: 'C', text: '声明了函数原型 `int calc(int);` 并在 `main` 中调用，但全工程未编写其函数体定义' },
        { key: 'D', text: '程序运行过程中用输入值 `0` 作为整型除数导致崩溃' }
      ],
      answer: 'C',
      explanation:
        '• A、B 均在**编译阶段**被编译器直接拦截（语法错误 / 未声明标识符错误）；\n' +
        '• C 在编译阶段因为有原型声明可以通过，但到了**链接阶段**链接器找不到 `calc` 的目标代码实现，报「未解析的外部符号」链接错误；\n' +
        '• D 属于**运行时错误**。',
      pitfall: '分清「编译期检查语法和类型」与「链接期寻找函数/全局变量的真实定义」。'
    },
    {
      id: 'ch1-q6',
      paperId: 'paper-ch1',
      sectionKey: 'single',
      number: 6,
      type: 'single',
      score: 2,
      difficulty: '基础',
      topic: '第1章 概述',
      tags: ['命名空间', 'cout', 'iostream'],
      prompt: '若源文件开头只写了 `#include <iostream>` 而**没有**写 `using namespace std;`，则在 `main` 函数中合法输出 `"NJUST"` 并换行的语句是：',
      options: [
        { key: 'A', text: 'cout << "NJUST" << endl;', isCode: true },
        { key: 'B', text: 'std::cout << "NJUST" << std::endl;', isCode: true },
        { key: 'C', text: 'std::cout >> "NJUST" >> std::endl;', isCode: true },
        { key: 'D', text: 'std.cout << "NJUST" << std.endl;', isCode: true }
      ],
      answer: 'B',
      explanation:
        '未引入 `std` 命名空间时，必须使用作用域解析运算符 `::` 显式指明 `std::cout` 和 `std::endl`，且输出流使用插入运算符 `<<`。C 方向相反，D 误用成员点号 `.`。'
    },
    {
      id: 'ch1-q7',
      paperId: 'paper-ch1',
      sectionKey: 'single',
      number: 7,
      type: 'single',
      score: 2,
      difficulty: '中等',
      topic: '第1章 概述',
      tags: ['大小写敏感', '关键字', '标识符'],
      prompt: 'C++ 严格区分大小写。以下 4 组名称中，**全部**可作为合法自定义标识符的一组是：',
      options: [
        { key: 'A', text: 'Int, Main, _case', isCode: true },
        { key: 'B', text: 'void, _a, x1', isCode: true },
        { key: 'C', text: 'for_1, 2nd, sum', isCode: true },
        { key: 'D', text: 'sizeof, x_y, A1', isCode: true }
      ],
      answer: 'A',
      explanation:
        '• A 组中：`Int` 首字母大写不是关键字 `int`，`Main` 合法，`_case` 以下划线开头不是关键字 `case`，**全部合法**；\n' +
        '• B 组 `void` 是关键字；\n' +
        '• C 组 `2nd` 以数字开头；\n' +
        '• D 组 `sizeof` 是 C++ 关键字（兼运算符），不可作为变量名。',
      pitfall: '牢记两件事：① C++ 所有关键字均为全小写；② `sizeof` 是关键字，不是库函数！'
    },
    {
      id: 'ch1-q8',
      paperId: 'paper-ch1',
      sectionKey: 'single',
      number: 8,
      type: 'single',
      score: 2,
      difficulty: '基础',
      topic: '第1章 概述',
      tags: ['算法特征', '结构化程序设计'],
      prompt: '下列关于算法与结构化程序设计的说法，**错误**的是：',
      options: [
        { key: 'A', text: '算法必须满足有穷性，即在执行有限步之后能够终止' },
        { key: 'B', text: '一个算法可以有 0 个或多个输入，但至少要有 1 个输出' },
        { key: 'C', text: '任何复杂程序都可以通过顺序、选择、循环三种基本控制结构组合实现' },
        { key: 'D', text: '算法只能用 C++ 源代码表示，不能用流程图或伪代码描述' }
      ],
      answer: 'D',
      explanation:
        '算法独立于具体编程语言，可以用自然语言、流程图、N-S 盒图、伪代码或任意程序设计语言描述，因此 D 说法错误。'
    },
    {
      id: 'ch1-q9',
      paperId: 'paper-ch1',
      sectionKey: 'fill',
      number: 1,
      type: 'fill',
      score: 2,
      difficulty: '基础',
      topic: '第1章 概述',
      tags: ['iostream', 'std', '头文件'],
      prompt: '在标准 C++ 程序中，使用 `cin` 和 `cout` 前需通过 `#include` 包含标准头文件 {{BLANK_1}}（含尖括号），且它们均位于标准命名空间 {{BLANK_2}} 中。',
      blanks: [
        { label: '填空 1（标准流头文件）', accepted: ['<iostream>', 'iostream'], mode: 'cpp_expr' },
        { label: '填空 2（标准命名空间）', accepted: ['std'], mode: 'cpp_expr' }
      ],
      explanation:
        '标准输入输出流对象 `cin`、`cout` 与操纵符 `endl` 声明于 `<iostream>` 头文件的 `std` 命名空间中。'
    },
    {
      id: 'ch1-q10',
      paperId: 'paper-ch1',
      sectionKey: 'fill',
      number: 2,
      type: 'fill',
      score: 2,
      difficulty: '基础',
      topic: '第1章 概述',
      tags: ['cout输出', '注释忽略'],
      prompt: '阅读下列标准 C++ 程序，运行后的输出结果是 {{BLANK_1}}（不含末尾换行符）。',
      code: `#include <iostream>
using namespace std;

int main() {
    int a = 3, b = 5;
    // a = 10;
    /* b = a + 20; */
    cout << "a+b=" << a + b << endl;
    return 0;
}`,
      blanks: [
        { label: '填空 1（程序输出结果）', accepted: ['a+b=8'], mode: 'exact_trim' }
      ],
      explanation:
        '`// a = 10;` 与 `/* b = a + 20; */` 均为注释，在预处理阶段被移除，不会改变 `a=3` 和 `b=5`。\n' +
        '字符串 `"a+b="` 原样输出，紧接着输出表达式 `a + b` 的值 `8`，合起来输出 `a+b=8`。'
    }
  ];

  // ============================================================================
  // 第 2 章 基本类型与变量 · 教材精讲
  // ============================================================================
  var ch2 = {
    id: 'ch2',
    number: 2,
    title: '第2章 基本类型与变量',
    subtitle: '基本数据类型、补码溢出、ASCII 与转义字符、常量字面量与 I/O 格式化',
    topic: '第2章 基本类型与变量',
    paperId: 'paper-ch2',
    examWeight: '约 8~10 分（高频基础+细节陷阱）',
    estimatedMinutes: 40,
    summary:
      '本章深入 C++ 的数据表示核心：理解各类整型、字符型、布尔型与浮点型的内存字节数及表示范围，掌握补码编码、`char` 整型提升与溢出截断规律、ASCII 码与转义字符计数、各进制字面量与 `const`/`auto`/列表初始化，以及浮点精度误差和 `iomanip` 格式化输出。',
    objectives: [
      '熟记常见基本类型的典型字节数（`sizeof`）及 `signed`/`unsigned` 取值范围规律',
      '能够独立手算 8 位补码、判断 `char` 整型提升与溢出截断结果',
      '准确识别合法的八/十/十六/二进制整型常量、科学计数法浮点常量与转义字符长度',
      '掌握 `const`、`constexpr`、`auto`、C++11 列表初始化 `{}` 与浮点近似比较方法'
    ],
    sections: [
      {
        id: 'ch2-s1',
        sectionNo: '2.1',
        title: '基本数据类型、`signed`/`unsigned` 与 `sizeof`',
        importance: '必考',
        summary:
          'C++ 内置基本类型分为**布尔型（`bool`）、字符型（`char`）、整型（`short`/`int`/`long`/`long long`）、浮点型（`float`/`double`/`long double`）**以及空类型 `void`。除 `bool` 和浮点型外，整型与字符型均可用 `signed`（有符号，默认）或 `unsigned`（无符号）修饰。',
        keyPoints: [
          '**`sizeof` 是编译期运算符**：可用于类型名 `sizeof(double)` 或表达式 `sizeof x`，结果单位为**字节（Byte，1 字节 = 8 bit）**。',
          '**`bool` 类型**：仅取值 `false`（输出 `0`）与 `true`（输出 `1`），占 1 字节；任何**非 0 数值**转 `bool` 均为 `true`，仅 `0` 为 `false`。',
          '**平台字长规律**：C++ 标准保证 `1 == sizeof(char) <= sizeof(short) <= sizeof(int) <= sizeof(long) <= sizeof(long long)`；在常见 32/64 位桌面 Windows（MSVC / MinGW）环境下，`short` 为 2B、`int` 为 4B、`long long` 为 8B、`float` 为 4B、`double` 为 8B。',
          '**`char` 的符号性**：标准未强制规定裸 `char` 是否有符号（x86 GCC/MSVC 下默认为有符号 `-128~127`），需要明确符号时应写 `signed char` 或 `unsigned char`。'
        ],
        code: `#include <iostream>
using namespace std;

int main() {
    cout << "bool: " << sizeof(bool) << " B" << endl;
    cout << "char: " << sizeof(char) << " B" << endl;
    cout << "short: " << sizeof(short) << " B" << endl;
    cout << "int: " << sizeof(int) << " B" << endl;
    cout << "long long: " << sizeof(long long) << " B" << endl;
    cout << "float: " << sizeof(float) << " B, double: " << sizeof(double) << " B" << endl;
    return 0;
}`,
        codeCaption: '用 sizeof 查看常见基本类型在当前平台的内存占用',
        table: {
          headers: ['类型', '典型字节数（Win 64位）', '取值范围 / 有效精度', '典型备注'],
          rows: [
            ['`bool`', '1 字节', '`false(0)` / `true(1)`', '非 0 赋给 `bool` 一律变为 `1`'],
            ['`signed char`', '1 字节（8 位）', '`-128 ~ 127`', '即 -2^7 ~ 2^7 - 1'],
            ['`unsigned char`', '1 字节（8 位）', '`0 ~ 255`', '即 0 ~ 2^8 - 1'],
            ['`short`', '2 字节（16 位）', '`-32768 ~ 32767`', '无符号为 `0 ~ 65535`'],
            ['`int`', '4 字节（32 位）', '约 `-2.14e9 ~ 2.14e9`', '-2^31 ~ 2^31 - 1'],
            ['`long long`', '8 字节（64 位）', '约 `-9.22e18 ~ 9.22e18`', '大数阶乘/累加防溢出首选'],
            ['`float`', '4 字节', '约 6~7 位有效十进制数字', '字面量后加 `f`/`F`，如 `3.14f`'],
            ['`double`', '8 字节', '约 15~17 位有效十进制数字', '浮点字面量默认类型']
          ]
        },
        traps: [
          'C++ 中字符字面量 `\'A\'` 类型是 `char`，所以 `sizeof(\'A\') == 1`（不同于 C 语言中为 `sizeof(int) == 4`）；而字符串 `"A"` 含末尾 `\'\\0\'`，`sizeof("A") == 2`。',
          '两个超过 `50000` 的 `int` 相乘就可能超出 `2.14e9` 发生溢出，此时应至少把其中一个操作数转为 `long long`（如 `1LL * a * b`）。'
        ],
        quickCheck: {
          prompt: '在标准 C++ 中，表达式 `sizeof(\'A\')` 与 `sizeof("A")` 的值分别是：',
          options: [
            { key: 'A', text: '1 和 1', isCode: true },
            { key: 'B', text: '1 和 2', isCode: true },
            { key: 'C', text: '4 和 2', isCode: true },
            { key: 'D', text: '4 和 1', isCode: true }
          ],
          answer: 'B',
          explanation:
            'C++ 中 `\'A\'` 是 `char` 类型占 1 字节；`"A"` 是包含字符 `\'A\'` 与结束符 `\'\\0\'` 的字符数组 `const char[2]`，占 2 字节。'
        }
      },
      {
        id: 'ch2-s2',
        sectionNo: '2.2',
        title: '整数补码编码、溢出截断与整型提升',
        importance: '必考',
        summary:
          '现代计算机一律采用**二进制补码（Two\'s Complement）**存储有符号整数。理解补码编码规则，就能瞬间秒杀期末考试中高频出现的 `char` 溢出、负数赋给 `unsigned` 以及按位取反题。',
        keyPoints: [
          '**补码编码规则**：正数与 `0` 的补码等于其原码本身；负数的补码等于其绝对值二进制**按位取反再加 1**（最高位符号位为 `1`，权值为 `-2^(n-1)`）。',
          '**8 位有符号范围不对称**：`00000000` 为 `0`，`01111111` 为 `+127`，`11111111` 为 `-1`，`10000000` 专门用来表示 `-128`（没有 `-0`）。',
          '**无符号模运算回绕**：无符号整数超出范围时严格按 `2^n` 取模，例如 8 位 `unsigned char u = -1;` 得到 `255`，`u = 256` 回绕为 `0`。',
          '**整型提升（Integral Promotion）**：凡是比 `int` 窄的 `bool`、`char`、`short` 参与算术表达式（如 `c + 2`）时，会**先提升为 `int` 再计算**，此时不会在 8 位溢出；**只有把结果重新写回 `char` 变量时**才会截取低 8 位并按补码重新解释！'
        ],
        code: `#include <iostream>
using namespace std;

int main() {
    signed char c = 127;
    cout << c + 2 << endl;       // 先提升为 int: 127 + 2 = 129（不溢出）
    c = c + 2;                   // 129 = 0x81 = 10000001(补码) -> 截断写入 8 位 = -127
    cout << (int)c << endl;      // 输出 -127
    unsigned char u = -1;        // -1 mod 256 = 255
    cout << (int)u << endl;      // 输出 255
    return 0;
}`,
        codeCaption: '南理工期末高频考点：char 整型提升 vs 写回 8 位补码截断',
        table: {
          headers: ['8 位二进制', '作为 `signed char`（补码）', '作为 `unsigned char`', '速算关系'],
          rows: [
            ['`0000 0000`', '`0`', '`0`', '全 0'],
            ['`0111 1111`', '`127`', '`127`', '8 位有符号最大值'],
            ['`1000 0000`', '`-128`', '`128`', '128 - 256 = -128'],
            ['`1000 0001`', '`-127`', '`129`', '129 - 256 = -127'],
            ['`1111 1111`', '`-1`', '`255`', '全 1 即有符号 `-1`']
          ]
        },
        traps: [
          '千万别以为 `char c = 127; cout << c + 2;` 会输出 `-127`！`c + 2` 的类型已经是 `int`，值为 `129`，只有赋值回 `c` 之后才会变成 `-127`。',
          '速算口诀：超出 `127` 的正数存入 `signed char`，直接**减 256**（如 `130 → 130 - 256 = -126`）；小于 `-128` 的负数存入 `signed char`，直接**加 256**（如 `-130 → -130 + 256 = 126`）。'
        ],
        quickCheck: {
          prompt: '执行 `unsigned char u = -3; cout << (int)u;` 的输出结果是：',
          options: [
            { key: 'A', text: '-3', isCode: true },
            { key: 'B', text: '3', isCode: true },
            { key: 'C', text: '252', isCode: true },
            { key: 'D', text: '253', isCode: true }
          ],
          answer: 'D',
          explanation:
            '`unsigned char` 按 256 取模：`-3 + 256 = 253`（二进制 `11111101`）。强制转换为 `int` 后输出 `253`。'
        }
      },
      {
        id: 'ch2-s3',
        sectionNo: '2.3',
        title: '字符型、ASCII 码与转义字符',
        importance: '必考',
        summary:
          '字符型变量本质上存储的是字符对应的整数编码（ASCII 码），因此字符可以直接参与整数加减运算；无法直接键入或具有特殊含义的控制字符需用反斜杠 `\\` 开头的**转义字符**表示。',
        keyPoints: [
          '**必背三个 ASCII 锚点**：`\'0\'` = **48**，`\'A\'` = **65**，`\'a\'` = **97**；同一字母大小写相差 **32**（大写字母码值**小于**小写字母）。',
          '**大小写与数字互转公式**：小写转大写 `ch - \'a\' + \'A\'`（或 `ch - 32`）；数字字符转数值 `ch - \'0\'`。',
          '**常用转义字符**：`\\n`（换行）、`\\t`（水平制表）、`\\\\`（反斜杠）、`\\\'`（单引号）、`\\"`（双引号）、`\\0`（空字符，ASCII 为 0）。',
          '**八/十六进制转义**：`\\ddd`（1~3 位八进制数字，如 `\\101` = 65 = `\'A\'`）与 `\\xhh`（1~2 位十六进制数字，如 `\\x41` = 65 = `\'A\'`），**无论写了几位，整个转义序列都只算 1 个字符**！'
        ],
        code: `#include <iostream>
using namespace std;

int main() {
    char c1 = 'a';
    char c2 = c1 - 'a' + 'A';     // 'A' (65)
    char c3 = '7';
    int digit = c3 - '0';         // 整数 7
    cout << c2 << " " << (int)c2 << " " << digit << endl;
    cout << sizeof("A\\t\\x41\\\\") << endl; // 4 个有效字符 + '\\0' = 5
    return 0;
}`,
        codeCaption: 'ASCII 字符运算与转义字符内存长度示例',
        table: {
          headers: ['转义序列 / 字符', '含义', 'ASCII 码（十进制）', '占字符数'],
          rows: [
            ['`\'\\0\'`', '空字符（字符串结束标记）', '`0`', '1'],
            ['`\'\\n\'`', '换行符（LF）', '`10`', '1'],
            ['`\'\\t\'`', '水平制表符（Tab）', '`9`', '1'],
            ['`\' \'`（空格）', '空格字符', '`32`', '1'],
            ['`\'0\' ~ \'9\'`', '数字字符', '`48 ~ 57`', '各 1'],
            ['`\'A\' ~ \'Z\'`', '大写英文字母', '`65 ~ 90`', '各 1'],
            ['`\'a\' ~ \'z\'`', '小写英文字母', '`97 ~ 122`', '各 1'],
            ['`\'\\101\'` / `\'\\x41\'`', '八进制 / 十六进制转义表示 `\'A\'`', '`65`', '各 1']
          ]
        },
        traps: [
          '八进制转义 `\\ddd` 遇到**非 0~7 的数字**（如 `8`、`9`）或满 3 位就立即停止！例如 `"\\18"` 是 2 个字符：`\'\\1\'` 和 `\'8\'`，而不是一个八进制转义。',
          '切勿混淆 `\'0\'`（ASCII 码 48）与 `\'\\0\'`（ASCII 码 0）以及整数 `0`：`\'0\'` 为真（非零），`\'\\0\'` 为假（零）。'
        ],
        quickCheck: {
          prompt: '以下关于字符与转义序列的说法，正确的是：',
          options: [
            { key: 'A', text: 'ASCII 码表中，小写字母 `\'a\'` 的编码值小于大写字母 `\'A\'`', isCode: false },
            { key: 'B', text: '字符串 `"\\x41\\n\\\\"` 使用 `sizeof` 测得的字节数为 `4`', isCode: false },
            { key: 'C', text: '字符 `\'0\'` 与转义字符 `\'\\0\'` 的 ASCII 码值完全相等', isCode: false },
            { key: 'D', text: '转义字符 `\'\\08\'` 表示十进制 ASCII 码为 8 的退格符', isCode: false }
          ],
          answer: 'B',
          explanation:
            '`"\\x41\\n\\\\"` 包含 `\\x41`、`\\n`、`\\\\` 共 3 个有效字符加上末尾隐藏的 `\\0`，总共占 4 字节，故 B 正确。A 反了（65 < 97）；C 中 `\'0\'`=48 而 `\'\\0\'`=0；D 中八进制不含数字 8。'
        }
      },
      {
        id: 'ch2-s4',
        sectionNo: '2.4',
        title: '进制字面量、浮点常量与 `const`/`constexpr`',
        importance: '高频',
        summary:
          '字面量（Literal）是直接写在代码中的固定值，编译器通过前缀与后缀识别其进制与类型；符号常量推荐使用 C++ 的 **`const` / `constexpr`**，相比 C 风格 `#define` 具备类型检查与作用域保护。',
        keyPoints: [
          '**整型进制前缀与数字分隔符（C++14）**：十进制无前缀；**八进制以 `0` 开头**（仅允许 `0~7`）；**十六进制以 `0x`/`0X` 开头**（`0~9, a~f, A~F`）；**二进制以 `0b`/`0B` 开头**（C++14 起，仅 `0/1`）。C++14 还允许用单引号作**数字分隔符**（如 `1\'000\'000`、`0b1010\'0101`、`3.141\'592`），编译器自动忽略，仅增强可读性。',
          '**整型后缀**：`u`/`U` 表示 `unsigned`，`l`/`L` 表示 `long`，`ll`/`LL` 表示 `long long`（可组合如 `100ULL`）。',
          '**浮点字面量**：小数形式（如 `3.14`、`.5`、`5.`，小数点两侧至少一侧有数字）或指数形式（如 `1.2e-3`、`5E4`，**`e`/`E` 前必须有数字，后必须为整数**）；默认为 `double`，加 `f`/`F` 为 `float`。',
          '**原始字符串字面量 `R"(...)"`（C++11）**：以 `R"(` 开头、`)` 加 `"` 结尾，括号内部所有反斜杠 `\\`、双引号与换行均按**字面原样保存，不发生转义**！例如 `R"(C:\\new\\test)"` 无需双写反斜杠，`sizeof(R"(a\\nb)")` 含 `a`、`\\`、`n`、`b` 与 `\\0` 共 **5** 字节（而非 4 字节）。',
          '**`const` 与 `constexpr`**：`const` 常量**必须在定义时初始化**，此后不可修改；`constexpr`（C++11）进一步要求初值在**编译期即可确定**（可用作数组维度与 `case` 标签）。'
        ],
        code: `#include <iostream>
using namespace std;

int main() {
    const int MAX_N = 1'000'000;  // C++14 数字分隔符，等价于 1000000
    constexpr double PI = 3.14159;
    int decVal = 26;
    int octVal = 032;             // 八进制: 3*8 + 2 = 26
    int hexVal = 0x1A;            // 十六进制: 1*16 + 10 = 26
    int binVal = 0b1'1010;        // 二进制 + 分隔符 = 26
    // C++11 原始字符串：\\n 不转义，sizeof(R"(a\\nb)") == 5
    cout << MAX_N << " " << binVal << " " << sizeof(R"(a\\nb)") << endl;
    return 0;
}`,
        codeCaption: '四种进制字面量、C++14 数字分隔符、C++11 原始字符串 R"(...)" 与 constexpr',
        table: {
          headers: ['分类', '合法示例', '非法示例', '出错原因 / 易错点'],
          rows: [
            ['八进制整型', '`075`、`010`', '`078`、`08`', '出现超出 `0~7` 的数字 `8`'],
            ['十六进制整型', '`0x1F`、`0xab`', '`0x1G`、`0x`', '`G` 非十六进制数字 / 缺少数字'],
            ['浮点指数形式', '`1.5e-2`、`.5e3`、`2E0`', '`e3`、`1.2e2.5`、`3e`', '缺尾数 / 指数为小数 / 缺指数'],
            ['数字分隔符（C++14）', '`1\'000\'000`、`0xFF\'00`', '`\'100`、`100\'`', '单引号不能位于数字首尾或紧邻进制前缀'],
            ['原始字符串（C++11）', '`R"(a\\nb)"`', '`R"a\\nb"`', '必须包含外层定界圆括号 `(...)`，且内部不转义'],
            ['符号常量', '`const int k = 5;`', '`const int k; k = 5;`', '`const` 定义时未初始化']
          ]
        },
        traps: [
          '以 `0` 开头的整数（如 `012`）不是十进制的 `12`，而是**八进制的 `10`**！切勿为了对齐在十进制数前补 `0`。',
          '科学计数法 `1e5` 的类型是 **`double`**，而不是 `int`！'
        ],
        quickCheck: {
          prompt: '以下 C++ 字面量中，写法**完全合法**的是：',
          options: [
            { key: 'A', text: '089', isCode: true },
            { key: 'B', text: '2.5e1.5', isCode: true },
            { key: 'C', text: '.25e-3', isCode: true },
            { key: 'D', text: '0x2G', isCode: true }
          ],
          answer: 'C',
          explanation:
            'A 以 `0` 开头为八进制却出现 `8`、`9` 非法；B 指数 `1.5` 不是整数非法；D 十六进制出现 `G` 非法；C `.25e-3` 等价于 `0.25 × 10^-3 = 0.00025`，完全合法。'
        }
      },
      {
        id: 'ch2-s5',
        sectionNo: '2.5',
        title: '变量初始化、`auto`/`decltype` 与类型别名',
        importance: '高频',
        summary:
          '变量是命名的内存存储单元。新标准 C++ 提供了统一的大括号列表初始化 `{}` 来防范隐式精度丢失，同时引入 `auto`、`decltype` 和 `using` 类型别名来提升代码安全性与可读性。',
        keyPoints: [
          '**三种初始化形式**：拷贝初始化 `int a = 5;`、直接初始化 `int b(5);`、**列表初始化 `int c{5};`**（空括号 `int d{};` 自动零初始化为 `0`）。',
          '**列表初始化防窄化**：`int x = 3.9;` 允许隐式截断为 `3`，但 **`int x{3.9};` 会被编译器直接报错拦截**（禁止窄化转换 narrowing conversion）。',
          '**局部变量未初始化陷阱**：函数内部的普通局部变量若未初始化，其初始值是**未定义的内存垃圾值**，读取它是未定义行为（全局变量才默认初始化为 `0`）。',
          '**`auto` 自动推导**：`auto x = 3.14;` 根据初值在编译期推导类型（**必须初始化**，且默认忽略顶层 `const` 和引用）。',
          '**`decltype` 精确推导（C++11 必考细节）**：① `decltype(x)` 直接得到变量 `x` 的声明类型（**保留**顶层 `const` 与引用）；② **`decltype((x))` 给变量加一层括号变成左值表达式，推导结果一定是左值引用 `T&`**（必须绑定初始化，修改它即修改原变量 `x`）；③ **`decltype` 编译期不求值**，例如 `decltype(x++) y = 0;` 只取类型 `int`，**绝不执行 `x++`！**',
          '**类型别名**：C++11 推荐用 `using LL = long long;` 替代传统 `typedef long long LL;`。'
        ],
        code: `#include <iostream>
using namespace std;

int main() {
    int a = 3.8;          // 允许，截断为 3
    int b{};              // 列表零初始化，b == 0
    // int c{3.8};        // 编译错误：double 到 int 的窄化转换被禁止
    int x = 10;
    decltype(x++) y = 20; // 编译期不求值！y 为 int，x 仍为 10
    decltype((x)) r = x;  // 双括号 -> int& 左值引用，绑定到 x！
    r += 5;               // 同步修改 x 为 15
    using LL = long long; // C++11 类型别名
    cout << a << " " << b << " " << x << " " << y << endl; // 3 0 15 20
    return 0;
}`,
        codeCaption: '列表初始化、decltype(x++) 不求值、decltype((x)) 左值引用与 using 别名',
        table: {
          headers: ['写法', '推导/语义规则', '关键细节与陷阱'],
          rows: [
            ['`int x = 3.8;` / `int x(3.8);`', '拷贝 / 直接初始化', '允许 `double -> int` 截断为 `3`'],
            ['`int x{3.8};` / `int x{};`', 'C++11 列表初始化', '**禁止窄化（编译报错）**；空 `{}` 零初始化'],
            ['`auto y = ci;`（`const int ci=1;`）', '推导为 `int`', '必须初始化；忽略顶层 `const` 与引用'],
            ['`decltype(ci) z = 1;`', '推导为 `const int`', '**完整保留**变量声明中的 `const` 与引用'],
            ['`decltype((x)) r = x;`', '推导为 **`int&`**', '变量名外加括号视为左值表达式，必为左值引用！'],
            ['`decltype(x++) y = 0;`', '推导为 `int`', '**编译期不求值**，`x++` 副作用绝不执行']
          ]
        },
        traps: [
          '一条 `auto` 声明多个变量时，所有初值推导出的基础类型必须一致，如 `auto a = 1, b = 2.5;` 会编译报错。',
          '`decltype(x)` 与 `decltype((x))` 天壤之别：单层括号是变量声明类型 `int`，双层括号 `(x)` 是左值表达式，结果为引用 `int&`——若不写初始化器（`decltype((x)) r;`）会因引用未绑定直接编译报错！',
          '与 `sizeof(x++)` 相同，`decltype(x++)` 括号内的自增/函数调用仅用于推导类型，**永远不会在运行时执行**。'
        ],
        quickCheck: {
          prompt: '设有 `int x = 5;`，关于语句 `decltype((x)) r = x; r = 9;` 的说法正确的是：',
          options: [
            { key: 'A', text: '`r` 的类型为 `int`，执行后 `x` 仍为 `5`', isCode: false },
            { key: 'B', text: '`r` 的类型为 `int&`，执行后 `x` 变为 `9`', isCode: false },
            { key: 'C', text: '`r` 的类型为 `const int`，`r = 9;` 编译错误', isCode: false },
            { key: 'D', text: '双括号 `((x))` 语法非法，直接编译错误', isCode: false }
          ],
          answer: 'B',
          explanation:
            '在 C++11 中，`decltype((x))` 将带括号的变量 `(x)` 视为左值表达式，因此推导结果为左值引用 `int&`。`r` 绑定到 `x`，执行 `r = 9;` 会把 `x` 同步修改为 `9`。'
        }
      },
      {
        id: 'ch2-s6',
        sectionNo: '2.6',
        title: '浮点数精度规律与标准 I/O 格式化',
        importance: '高频',
        summary:
          '十进制小数（如 `0.1`）在二进制 IEEE 754 浮点表示中往往是无限循环小数，存在舍入误差；同时，南理工作业与考试经常考查按指定进制输入输出（`cin >> oct/hex`、`cout << dec`）以及在 `fixed` 定点输出后恢复默认 6 位有效数字（`cout.unsetf(ios::fixed)`）。',
        keyPoints: [
          '**浮点数不能直接用 `==` 判等**：由于二进制舍入误差，`0.1 + 0.2 == 0.3` 往往为 `false`，规范做法是包含 `<cmath>` 后比较 **`fabs(a - b) < 1e-6`**（或 `1e-9`）。',
          '**定点小数精度与恢复默认**：`cout << fixed << setprecision(3) << x;` 表示固定输出小数点后 3 位（持久生效）；若后续需要恢复默认的「最多 6 位有效数字且省略末尾 0」格式，必须调用 **`cout.unsetf(ios::fixed);`**（或 C++11 `cout << defaultfloat;`）并配合 **`setprecision(6)`**！',
          '**流进制读入与输出切换**：`dec`（十进制）、`oct`（八进制）、`hex`（十六进制）**既可用于 `cout` 也可用于 `cin`**！例如 `cin >> oct >> a >> hex >> b;` 可直接把输入的八进制和十六进制文本解析存入整型变量，再用 `cout << dec` 以十进制输出；它们均为**持久状态**。',
          '**布尔文字与域宽**：`boolalpha` 使 `bool` 输出 `true`/`false`；`setw(n)` 设置最小输出宽度（**仅对紧接着的下一次输出生效**，非持久！）。'
        ],
        code: `#include <iostream>
#include <iomanip>
#include <cmath>
using namespace std;

int main() {
    double a = 0.1 + 0.2, b = 0.3;
    cout << boolalpha << (fabs(a - b) < 1e-9) << endl; // true
    double x = 12.34567, y = 12.3;
    cout << fixed << setprecision(3) << x << " " << y << endl; // 12.346 12.300
    cout.unsetf(ios::fixed);                                   // 取消 fixed 状态
    cout << setprecision(6) << x << " " << y << endl;          // 12.3457 12.3
    // 进制读入与输出（如输入 25 1f，则按八进制得 21、十六进制得 31）
    int n = 26;
    cout << hex << n << " " << oct << n << " " << dec << n << endl; // 1a 32 26
    return 0;
}`,
        codeCaption: '浮点近似判等、fixed 与 unsetf(ios::fixed) 恢复默认及进制 I/O',
        table: {
          headers: ['流操纵符 / 成员函数', '作用对象', '是否持久', '核心效果'],
          rows: [
            ['`dec` / `oct` / `hex`', '`cin` 与 `cout`', '持久', '切换十/八/十六进制解析或输出（`hex` 默认小写）'],
            ['`fixed`', '`cout`', '持久', '强制定点小数输出，`setprecision(n)` 变为小数点后 `n` 位'],
            ['`cout.unsetf(ios::fixed)`', '`cout`', '持久', '清除定点标志，配合 `setprecision(6)` 恢复默认 6 位有效数字'],
            ['`setprecision(n)`', '`cout`', '持久', '默认控制总有效位数；与 `fixed` 联用控制小数位数'],
            ['`setw(n)`', '`cout`', '**仅一次**', '仅对紧跟其后的下一个输出项设置最小域宽']
          ]
        },
        traps: [
          '`setprecision(n)` 单独使用时控制的是**总有效数字位数**，只有与 `fixed` 联用时才控制**小数点后的位数**！',
          '南理工作业经典坑：开启 `cout << fixed << setprecision(3)` 后，若后面只需改回默认 6 位有效数字，**只写 `setprecision(6)` 是不够的**（会输出 6 位小数！），必须先调用 **`cout.unsetf(ios::fixed)`**（或 `cout << defaultfloat`）再写 `setprecision(6)`！',
          '`cin >> oct >> a` 后流仍停留在八进制状态，后续如需按十进制读入必须显式切回 `cin >> dec`；`setw(n)` 则是一次性的，不会影响再下一个输出项。'
        ],
        quickCheck: {
          prompt: '执行 `cout << fixed << setprecision(3) << 12.3;` 后，若想让后续 `cout` 恢复为「默认 6 位有效数字（不强制补零）」的输出格式，正确的做法是：',
          options: [
            { key: 'A', text: '仅执行 `cout << setprecision(6);` 即可', isCode: false },
            { key: 'B', text: '执行 `cout.unsetf(ios::fixed); cout << setprecision(6);`', isCode: false },
            { key: 'C', text: '执行 `cout << fixed << setprecision(6);`', isCode: false },
            { key: 'D', text: '无需任何操作，`fixed` 只对紧接着的一次输出生效', isCode: false }
          ],
          answer: 'B',
          explanation:
            '`fixed` 是持久格式标志，不会自动失效（排除 D）；如果不清除 `ios::fixed`，`setprecision(6)` 会按「固定 6 位小数」输出（排除 A、C）；必须用 `cout.unsetf(ios::fixed)`（或 `defaultfloat`）清除定点模式并重设 `setprecision(6)`，选 B。'
        }
      }
    ]
  };

  // ============================================================================
  // 第 2 章 基本类型与变量 · 分章过关练（18 题，共 54 分）
  // ============================================================================
  var ch2Paper = {
    id: 'paper-ch2',
    chapterId: 'ch2',
    title: '第2章 基本类型与变量 · 章节过关练',
    subtitle: '类型字节数、补码与溢出、ASCII 转义、现代 C++11/14 字面量与 decltype、I/O 格式化全覆盖',
    category: 'chapter_drill',
    year: 2026,
    durationMinutes: 45,
    totalScore: 54,
    badge: '第2章 · 18 题',
    note: '对标教材第2章《基本类型与变量》，重点演练南理工高频失分点：char 整型提升与补码溢出、转义字符与原始字符串 R"(...)"、decltype((x)) 不求值与左值引用、进制读入及 fixed / unsetf(ios::fixed) 格式恢复。',
    sections: [
      { key: 'single', title: '一、单项选择题', desc: '共 10 题，每题 2 分，共 20 分' },
      { key: 'fill', title: '二、填空题', desc: '共 3 题，每题 3 分，共 9 分' },
      { key: 'reading', title: '三、阅读程序题', desc: '共 5 题，每题 5 分，共 25 分' }
    ]
  };

  var ch2Questions = [
    {
      id: 'ch2-q1',
      paperId: 'paper-ch2',
      sectionKey: 'single',
      number: 1,
      type: 'single',
      score: 2,
      difficulty: '基础',
      topic: '第2章 基本类型与变量',
      tags: ['整型字面量', '八进制', '十六进制'],
      prompt: '在 C++14 及以上标准中，下列整型常量表示法**非法**的是：',
      options: [
        { key: 'A', text: '0x1A', isCode: true },
        { key: 'B', text: '078', isCode: true },
        { key: 'C', text: '0b1010', isCode: true },
        { key: 'D', text: '100ULL', isCode: true }
      ],
      answer: 'B',
      explanation:
        '• A `0x1A` 为合法十六进制常量（十进制 26）；\n' +
        '• B `078` 以 `0` 开头表示八进制，八进制仅允许数字 `0~7`，出现 `8` 编译报错；\n' +
        '• C `0b1010` 为 C++14 起支持的二进制常量（十进制 10）；\n' +
        '• D `100ULL` 为合法的无符号长长整型（`unsigned long long`）常量。',
      pitfall: '看到前导 `0` 立刻警觉是否为八进制，检查其中是否混入了 `8` 或 `9`！'
    },
    {
      id: 'ch2-q2',
      paperId: 'paper-ch2',
      sectionKey: 'single',
      number: 2,
      type: 'single',
      score: 2,
      difficulty: '基础',
      topic: '第2章 基本类型与变量',
      tags: ['浮点常量', '科学计数法'],
      prompt: '以下 4 个 C++ 浮点型字面量中，写法**合法**的是：',
      options: [
        { key: 'A', text: 'e3', isCode: true },
        { key: 'B', text: '1.5e2.5', isCode: true },
        { key: 'C', text: '.5e-2', isCode: true },
        { key: 'D', text: '2e', isCode: true }
      ],
      answer: 'C',
      explanation:
        '科学计数法浮点常量规则：`e`/`E` 之前必须有数字，之后必须为整数（可带正负号）。\n' +
        '• A 缺少尾数；\n' +
        '• B 指数 `2.5` 不是整数；\n' +
        '• C `.5e-2` 表示 `0.5 × 10^-2 = 0.005`，合法；\n' +
        '• D 缺少指数部分。'
    },
    {
      id: 'ch2-q3',
      paperId: 'paper-ch2',
      sectionKey: 'single',
      number: 3,
      type: 'single',
      score: 2,
      difficulty: '基础',
      topic: '第2章 基本类型与变量',
      tags: ['sizeof', '字符常量', '字符串常量'],
      prompt: '在标准 C++ 中，表达式 `sizeof(\'A\')` 与 `sizeof("A")` 的值分别是：',
      options: [
        { key: 'A', text: '1 和 1', isCode: true },
        { key: 'B', text: '1 和 2', isCode: true },
        { key: 'C', text: '4 和 2', isCode: true },
        { key: 'D', text: '4 和 1', isCode: true }
      ],
      answer: 'B',
      explanation:
        '在 C++ 中，字符字面量 `\'A\'` 的类型为 `char`，占 `1` 字节；字符串字面量 `"A"` 末尾自动附加结束符 `\'\\0\'`，类型为 `const char[2]`，占 `2` 字节。',
      pitfall: '注意 C 与 C++ 的区别：C 语言中 `sizeof(\'A\')` 等于 `sizeof(int)`（通常为 4），而 C++ 明确规定字符字面量类型为 `char`（固定为 1）。'
    },
    {
      id: 'ch2-q4',
      paperId: 'paper-ch2',
      sectionKey: 'single',
      number: 4,
      type: 'single',
      score: 2,
      difficulty: '中等',
      topic: '第2章 基本类型与变量',
      tags: ['转义字符', 'sizeof'],
      prompt: '表达式 `sizeof("A\\t\\x41\\\\\\n")` 的值是：',
      options: [
        { key: 'A', text: '5', isCode: true },
        { key: 'B', text: '6', isCode: true },
        { key: 'C', text: '9', isCode: true },
        { key: 'D', text: '10', isCode: true }
      ],
      answer: 'B',
      explanation:
        '逐个拆分字符串中的字符：\n' +
        '1. `\'A\'`（1 字节）\n' +
        '2. `\'\\t\'` 水平制表符（1 字节）\n' +
        '3. `\'\\x41\'` 十六进制转义表示 `\'A\'`（1 字节）\n' +
        '4. `\'\\\\\'` 反斜杠字符（1 字节）\n' +
        '5. `\'\\n\'` 换行符（1 字节）\n' +
        '6. 字符串末尾隐含结束符 `\'\\0\'`（1 字节）\n' +
        '共占用 `5 + 1 = 6` 字节。',
      pitfall: '求字符串字面量的 `sizeof` 永远别忘加末尾的 `\'\\0\'`！'
    },
    {
      id: 'ch2-q5',
      paperId: 'paper-ch2',
      sectionKey: 'single',
      number: 5,
      type: 'single',
      score: 2,
      difficulty: '中等',
      topic: '第2章 基本类型与变量',
      tags: ['整型提升', 'char溢出', '补码'],
      prompt: '设有声明 `signed char c = 125;`，执行以下语句后的输出为：',
      code: `cout << c + 5 << " ";
c = c + 5;
cout << (int)c;`,
      options: [
        { key: 'A', text: '130 130', isCode: true },
        { key: 'B', text: '-126 -126', isCode: true },
        { key: 'C', text: '130 -126', isCode: true },
        { key: 'D', text: '-126 130', isCode: true }
      ],
      answer: 'C',
      explanation:
        '1. `c + 5` 计算时，`c` 先发生整型提升转为 `int`（125），故 `125 + 5 = 130`（`int` 类型，不溢出），第一处输出 `130`。\n' +
        '2. `c = c + 5;` 将 `130`（二进制 `10000010`）写入 8 位 `signed char` 中，按 8 位补码解释为 `130 - 256 = -126`。\n' +
        '3. `(int)c` 输出 `-126`，故总输出为 `130 -126`。',
      pitfall: '表达式内发生整型提升不溢出，写回 `signed char` 时才发生 8 位截断。'
    },
    {
      id: 'ch2-q6',
      paperId: 'paper-ch2',
      sectionKey: 'single',
      number: 6,
      type: 'single',
      score: 2,
      difficulty: '基础',
      topic: '第2章 基本类型与变量',
      tags: ['const', 'auto', '列表初始化'],
      prompt: '在 C++11 及以上标准中，下列变量定义语句能够正常通过编译的是：',
      options: [
        { key: 'A', text: 'const int n;', isCode: true },
        { key: 'B', text: 'int x{3.14};', isCode: true },
        { key: 'C', text: 'auto y;', isCode: true },
        { key: 'D', text: 'const double pi{3.14159};', isCode: true }
      ],
      answer: 'D',
      explanation:
        '• A 错：`const` 常量必须在定义时初始化；\n' +
        '• B 错：列表初始化 `{}` 禁止 `double` 到 `int` 的窄化转换；\n' +
        '• C 错：`auto` 必须根据初始化表达式推导类型，不能缺少初值；\n' +
        '• D 对：类型匹配且完成了初始化。'
    },
    {
      id: 'ch2-q7',
      paperId: 'paper-ch2',
      sectionKey: 'single',
      number: 7,
      type: 'single',
      score: 2,
      difficulty: '中等',
      topic: '第2章 基本类型与变量',
      tags: ['unsigned', '补码回绕'],
      prompt: '执行 `unsigned char u = -5; cout << (int)u;` 后，输出的值是：',
      options: [
        { key: 'A', text: '-5', isCode: true },
        { key: 'B', text: '5', isCode: true },
        { key: 'C', text: '250', isCode: true },
        { key: 'D', text: '251', isCode: true }
      ],
      answer: 'D',
      explanation:
        '8 位无符号类型 `unsigned char` 取值范围是 `0 ~ 255`（模 `256`）。将 `-5` 赋给 `u` 时结果为 `-5 + 256 = 251`（8 位二进制 `11111011`），转为 `int` 输出 `251`。'
    },
    {
      id: 'ch2-q8',
      paperId: 'paper-ch2',
      sectionKey: 'single',
      number: 8,
      type: 'single',
      score: 2,
      difficulty: '基础',
      topic: '第2章 基本类型与变量',
      tags: ['浮点数精度', 'fabs'],
      prompt: '设有 `double a = 0.1 + 0.2;` 与 `double b = 0.3;`，在包含 `<cmath>` 的前提下，判断 `a` 与 `b` 数值近似相等最规范的表达式是：',
      options: [
        { key: 'A', text: 'a == b', isCode: true },
        { key: 'B', text: 'a - b == 0', isCode: true },
        { key: 'C', text: 'fabs(a - b) < 1e-6', isCode: true },
        { key: 'D', text: '(int)a == (int)b', isCode: true }
      ],
      answer: 'C',
      explanation:
        '十进制 `0.1`、`0.2`、`0.3` 在二进制浮点下均有微小舍入误差，直接用 `==` 或 `a - b == 0` 往往得到 `false`；`(int)` 截断会丢弃全部小数部分；规范做法是判断两数之差的绝对值小于极小阈值，即 `fabs(a - b) < 1e-6`。'
    },
    {
      id: 'ch2-q15',
      paperId: 'paper-ch2',
      sectionKey: 'single',
      number: 9,
      type: 'single',
      score: 2,
      difficulty: '中等',
      topic: '第2章 基本类型与变量',
      tags: ['cin进制读入', 'oct', 'hex', 'dec'],
      prompt: '若有程序段如下，运行程序时从键盘输入 `25 1f` 并回车，则输出结果是：',
      code: `int a, b;
cin >> oct >> a >> hex >> b;
cout << dec << a << " " << b;`,
      options: [
        { key: 'A', text: '25 1f', isCode: true },
        { key: 'B', text: '21 31', isCode: true },
        { key: 'C', text: '21 15', isCode: true },
        { key: 'D', text: '37 31', isCode: true }
      ],
      answer: 'B',
      explanation:
        '1. `cin >> oct >> a` 按八进制解析输入的 `25`：`2 × 8 + 5 = 21`，故 `a = 21`。\n' +
        '2. `>> hex >> b` 切换为十六进制解析输入的 `1f`：`1 × 16 + 15 = 31`，故 `b = 31`。\n' +
        '3. `cout << dec` 按十进制输出 `a` 和 `b`，结果为 `21 31`。',
      pitfall: '`oct`/`hex`/`dec` 不仅控制 `cout` 输出进制，同样控制 `cin` 读取输入文本时的进制解析！'
    },
    {
      id: 'ch2-q17',
      paperId: 'paper-ch2',
      sectionKey: 'single',
      number: 10,
      type: 'single',
      score: 2,
      difficulty: '中等',
      topic: '第2章 基本类型与变量',
      tags: ['原始字符串', '数字分隔符', 'sizeof'],
      prompt: '在 C++14 及以上标准中，设有 `int big = 1\'000\'000;`，则 `sizeof(R"(A\\tB\\n)")` 与 `big` 的值分别是：',
      options: [
        { key: 'A', text: '5 和 1000000', isCode: true },
        { key: 'B', text: '7 和 1000000', isCode: true },
        { key: 'C', text: '6 和 1000000', isCode: true },
        { key: 'D', text: '编译错误，单引号不能出现在整型字面量中', isCode: false }
      ],
      answer: 'B',
      explanation:
        '1. C++14 支持用单引号 `\'` 作为数字分隔符，`1\'000\'000` 合法且等价于 `1000000`。\n' +
        '2. C++11 原始字符串 `R"(A\\tB\\n)"` 内部**不解析任何转义字符**，按字面存储 6 个字符：`A`、`\\`、`t`、`B`、`\\`、`n`，加上字符串末尾隐藏结束符 `\'\\0\'`，共占 `6 + 1 = 7` 字节（而普通字符串 `"A\\tB\\n"` 才占 5 字节）。',
      pitfall: '求原始字符串 `R"(...)"` 的 `sizeof` 时，反斜杠 `\\` 与后面的字母算作 **2 个独立字符**，且不要忘记末尾的 `\'\\0\'`！'
    },
    {
      id: 'ch2-q9',
      paperId: 'paper-ch2',
      sectionKey: 'fill',
      number: 1,
      type: 'fill',
      score: 3,
      difficulty: '基础',
      topic: '第2章 基本类型与变量',
      tags: ['进制转换', 'ASCII码'],
      prompt: '八进制字面量 `025` 对应的十进制整数为 {{BLANK_1}}；十六进制字面量 `0x2F` 对应的十进制整数为 {{BLANK_2}}；已知字符 `\'A\'` 的 ASCII 码为 `65`，则字符 `\'F\'` 的 ASCII 码为 {{BLANK_3}}。',
      blanks: [
        { label: '填空 1（025 的十进制值）', accepted: ['21'], mode: 'number' },
        { label: '填空 2（0x2F 的十进制值）', accepted: ['47'], mode: 'number' },
        { label: '填空 3（字符 F 的 ASCII 码）', accepted: ['70'], mode: 'number' }
      ],
      explanation:
        '• `025`（八进制）= `2 × 8 + 5 = 21`；\n' +
        '• `0x2F`（十六进制）= `2 × 16 + 15 = 47`；\n' +
        '• `\'F\'` 比 `\'A\'` 靠后 5 位：`65 + 5 = 70`。'
    },
    {
      id: 'ch2-q10',
      paperId: 'paper-ch2',
      sectionKey: 'fill',
      number: 2,
      type: 'fill',
      score: 3,
      difficulty: '中等',
      topic: '第2章 基本类型与变量',
      tags: ['补码', 'signed char', '取值范围'],
      prompt: '8 位有符号整型（`signed char`）的取值范围为 {{BLANK_1}} 到 {{BLANK_2}}；十进制负数 `-18` 的 8 位二进制补码为 {{BLANK_3}}（直接填写 8 位 `0`/`1` 序列，不含空格）。',
      blanks: [
        { label: '填空 1（最小值）', accepted: ['-128'], mode: 'number' },
        { label: '填空 2（最大值）', accepted: ['127'], mode: 'number' },
        { label: '填空 3（-18 的 8 位补码）', accepted: ['11101110'], mode: 'exact_trim' }
      ],
      explanation:
        '• 8 位补码范围固定为 `-128 ~ 127`；\n' +
        '• `+18` 的 8 位原码为 `00010010`，按位取反得 `11101101`，再加 `1` 得 `11101110`。\n' +
        '验算：`-128 + 64 + 32 + 8 + 4 + 2 = -128 + 110 = -18`。'
    },
    {
      id: 'ch2-q11',
      paperId: 'paper-ch2',
      sectionKey: 'fill',
      number: 3,
      type: 'fill',
      score: 3,
      difficulty: '基础',
      topic: '第2章 基本类型与变量',
      tags: ['大小写转换', 'bool', 'sizeof'],
      prompt: '设有 `char ch = \'d\'; bool flag = -3;`，则 `char(ch - \'a\' + \'A\')` 得到的字符是 {{BLANK_1}}（填单个字母即可）；以默认整数形式输出 `flag` 的值是 {{BLANK_2}}；`sizeof(bool)` 的值是 {{BLANK_3}}。',
      blanks: [
        { label: '填空 1（转换后的字符）', accepted: ['D', "'D'"], mode: 'exact_trim' },
        { label: '填空 2（flag 的输出值）', accepted: ['1'], mode: 'number' },
        { label: '填空 3（sizeof(bool)）', accepted: ['1'], mode: 'number' }
      ],
      explanation:
        '• `\'d\' - \'a\' + \'A\'` 将小写 `\'d\'` 转换为大写 `\'D\'`；\n' +
        '• 任意非 0 数（包括负数 `-3`）转为 `bool` 均为 `true`，默认输出 `1`；\n' +
        '• `bool` 占 `1` 字节，故 `sizeof(bool) == 1`。'
    },
    {
      id: 'ch2-q12',
      paperId: 'paper-ch2',
      sectionKey: 'reading',
      number: 1,
      type: 'reading',
      score: 5,
      difficulty: '基础',
      topic: '第2章 基本类型与变量',
      tags: ['进制字面量', 'ASCII码', '强制类型转换'],
      prompt: '阅读下列程序，运行后输出的第 1 行为 {{BLANK_1}}，第 2 行为 {{BLANK_2}}。（空格为单个英文半角空格）',
      code: `#include <iostream>
using namespace std;

int main() {
    int a = 017;
    int b = 0x1A;
    char c = 'B' + 3;
    cout << a << " " << b << endl;
    cout << c << " " << (int)c << endl;
    return 0;
}`,
      blanks: [
        { label: '第 1 行输出', accepted: ['15 26'], mode: 'exact_trim' },
        { label: '第 2 行输出', accepted: ['E 69'], mode: 'exact_trim' }
      ],
      explanation:
        '• `a = 017`（八进制）= `1 × 8 + 7 = 15`；\n' +
        '• `b = 0x1A`（十六进制）= `1 × 16 + 10 = 26`，故第 1 行输出 `15 26`；\n' +
        '• `\'B\'` 的 ASCII 码为 `66`，加 `3` 得 `69`，对应字符 `\'E\'`，故第 2 行输出 `E 69`。'
    },
    {
      id: 'ch2-q13',
      paperId: 'paper-ch2',
      sectionKey: 'reading',
      number: 2,
      type: 'reading',
      score: 5,
      difficulty: '中等',
      topic: '第2章 基本类型与变量',
      tags: ['bool', '补码下溢', 'unsigned回绕'],
      prompt: '阅读下列程序，运行后输出的第 1 行为 {{BLANK_1}}，第 2 行为 {{BLANK_2}}。（空格为单个英文半角空格）',
      code: `#include <iostream>
using namespace std;

int main() {
    bool b1 = 0, b2 = -5;
    signed char s = -127;
    unsigned char u = 254;
    s = s - 3;
    u = u + 4;
    cout << b1 << " " << b2 << endl;
    cout << (int)s << " " << (int)u << endl;
    return 0;
}`,
      blanks: [
        { label: '第 1 行输出', accepted: ['0 1'], mode: 'exact_trim' },
        { label: '第 2 行输出', accepted: ['126 2'], mode: 'exact_trim' }
      ],
      explanation:
        '1. `b1 = 0` 为 `false`（输出 `0`），`b2 = -5` 非零转为 `true`（输出 `1`），第 1 行输出 `0 1`。\n' +
        '2. `s - 3` 先整型提升为 `int` 得 `-130`，写回 8 位 `signed char` 按 256 补码回绕：`-130 + 256 = 126`。\n' +
        '3. `u + 4` 得 `258`，写回 8 位 `unsigned char` 取模：`258 % 256 = 2`。\n' +
        '因此第 2 行输出 `126 2`。',
      pitfall: '负数 `-127` 继续减 `3` 越过 `-128` 后会从正端 `127` 往下回绕到 `126`。'
    },
    {
      id: 'ch2-q14',
      paperId: 'paper-ch2',
      sectionKey: 'reading',
      number: 3,
      type: 'reading',
      score: 5,
      difficulty: '中等',
      topic: '第2章 基本类型与变量',
      tags: ['iomanip', 'hex/oct/dec', 'setprecision'],
      prompt: '阅读下列程序，运行后输出的第 1 行为 {{BLANK_1}}，第 2 行为 {{BLANK_2}}。（注意字母大小写与空格）',
      code: `#include <iostream>
#include <iomanip>
using namespace std;

int main() {
    int n = 26;
    double x = 3.14159;
    cout << hex << n << " " << oct << n << " " << dec << n << endl;
    cout << fixed << setprecision(2) << x << " " << (int)x << endl;
    return 0;
}`,
      blanks: [
        { label: '第 1 行输出', accepted: ['1a 32 26'], mode: 'exact_trim' },
        { label: '第 2 行输出', accepted: ['3.14 3'], mode: 'exact_trim' }
      ],
      explanation:
        '1. `n = 26`：`hex` 默认以**小写**十六进制输出 `1a`（`1×16+10`）；`oct` 以八进制输出 `32`（`3×8+2`）；`dec` 恢复十进制输出 `26`。第 1 行输出 `1a 32 26`。\n' +
        '2. `fixed << setprecision(2)` 将浮点数 `3.14159` 四舍五入保留两位小数输出 `3.14`；`(int)x` 截断小数输出 `3`。第 2 行输出 `3.14 3`。',
      pitfall: '`cout << hex` 在未加 `uppercase` 时默认输出小写字母 `a~f`，所以是 `1a` 而不是 `1A`！'
    },
    {
      id: 'ch2-q16',
      paperId: 'paper-ch2',
      sectionKey: 'reading',
      number: 4,
      type: 'reading',
      score: 5,
      difficulty: '中等',
      topic: '第2章 基本类型与变量',
      tags: ['fixed', 'unsetf', 'setprecision', '有效数字'],
      prompt: '阅读下列程序，运行后输出的第 1 行为 {{BLANK_1}}，第 2 行为 {{BLANK_2}}。（空格为单个英文半角空格）',
      code: `#include <iostream>
#include <iomanip>
using namespace std;

int main() {
    double x = 12.34567, y = 12.3;
    cout << fixed << setprecision(3) << x << " " << y << endl;
    cout.unsetf(ios::fixed);
    cout << setprecision(6) << x << " " << y << endl;
    return 0;
}`,
      blanks: [
        { label: '第 1 行输出', accepted: ['12.346 12.300'], mode: 'exact_trim' },
        { label: '第 2 行输出', accepted: ['12.3457 12.3'], mode: 'exact_trim' }
      ],
      explanation:
        '1. 第 1 行开启 `fixed << setprecision(3)`，表示强制保留小数点后 3 位（四舍五入且不足补 0）：`12.34567` 输出 `12.346`，`12.3` 补零输出 `12.300`。\n' +
        '2. 调用 `cout.unsetf(ios::fixed)` 清除定点标志后，`setprecision(6)` 恢复为「最多 6 位**有效数字**且省略末尾无效 0」：`12.34567` 四舍五入为 6 位有效数字 `12.3457`，`12.3` 输出 `12.3`。',
      pitfall: '若没有 `cout.unsetf(ios::fixed);`，第 2 行会输出 6 位小数 `12.345670 12.300000`！南理工 2026 作业高频考点。'
    },
    {
      id: 'ch2-q18',
      paperId: 'paper-ch2',
      sectionKey: 'reading',
      number: 5,
      type: 'reading',
      score: 5,
      difficulty: '拔高',
      topic: '第2章 基本类型与变量',
      tags: ['decltype', '不求值语境', '左值引用'],
      prompt: '阅读下列 C++17 程序，运行后输出的第 1 行为 {{BLANK_1}}，第 2 行为 {{BLANK_2}}。（空格为单个英文半角空格）',
      code: `#include <iostream>
using namespace std;

int main() {
    int x = 10;
    decltype(x++) a = 20;
    decltype((x)) b = x;
    b += 5;
    cout << x << " " << a << endl;
    cout << b << endl;
    return 0;
}`,
      blanks: [
        { label: '第 1 行输出', accepted: ['15 20'], mode: 'exact_trim' },
        { label: '第 2 行输出', accepted: ['15'], mode: 'exact_trim' }
      ],
      explanation:
        '1. `decltype(x++) a = 20;`：`decltype` 与 `sizeof` 一样属于**编译期不求值语境**，`x++` 仅用于推导类型为 `int`（右值），**不会执行自增副作用**，因此 `x` 保持 `10`，`a` 为 `20`。\n' +
        '2. `decltype((x)) b = x;`：给变量 `x` 加双层括号 `((x))` 构成左值表达式，C++11 规定 `decltype((x))` 推导结果为**左值引用 `int&`**，故 `b` 是 `x` 的引用。\n' +
        '3. `b += 5;` 通过引用把 `x` 从 `10` 修改为 `15`，此时 `x = 15, a = 20, b = 15`。\n' +
        '第 1 行输出 `15 20`，第 2 行输出 `15`。',
      pitfall: '双坑叠加：① 误以为 `decltype(x++)` 会把 `x` 变成 `11`；② 误以为 `decltype((x))` 只是 `int` 值拷贝，忽略了双括号产生左值引用 `int&`！'
    }
  ];

  // 注册第 1、2 章教材精讲与分章过关卷
  window.ZHS_BANK.registerChapter(ch1);
  window.ZHS_BANK.registerPaper(ch1Paper, ch1Questions);
  window.ZHS_BANK.registerChapter(ch2);
  window.ZHS_BANK.registerPaper(ch2Paper, ch2Questions);
})();
