/* 《新标准 C++ 程序设计（第2版）》第1~8章 综合通关模拟卷（100分 · 120分钟）
 * 严格对标南京理工大学《程序设计基础 I》期末试卷题型与分值结构，全原创高质量编排，绝不超纲至第9章面向对象。
 */

(function () {
  if (!window.ZHS_BANK || typeof window.ZHS_BANK.registerPaper !== 'function') {
    throw new Error('ZHS_BANK 未初始化，请先加载 js/data-registry.js');
  }

  var paper = {
    id: 'exam-ch1-8',
    title: '第1~8章 综合通关模拟卷',
    subtitle: '对标南理工《程序设计基础 I》期末结构（满分100分 · 120分钟）',
    category: 'mock_exam',
    year: 2026,
    durationMinutes: 120,
    totalScore: 100,
    badge: '全8章综合模考 · 100分',
    note: '依据《新标准 C++ 程序设计（第2版）》第1~8章核心大纲原创命制，严格对标南理工《程序设计基础 I》期末卷面（单选 40 分 + 读程 20 分 + 完善程序 10 分 + 程序设计 30 分），全面检验前 8 章实战通关能力。',
    sections: [
      { key: 'single', title: '一、单项选择题', desc: '每小题 2 分，共 40 分' },
      { key: 'reading', title: '二、阅读程序', desc: '每小题 5 分，共 20 分' },
      { key: 'complete', title: '三、完善程序', desc: '共 10 分（4 分 + 6 分）' },
      { key: 'coding', title: '四、程序设计', desc: '共 30 分（10 分 + 10 分 + 10 分）' }
    ]
  };

  var p1Solutions = [
    {
      title: '参考解法 1（整数反转判回文 · 零额外空间，推荐）',
      code: `#include <iostream>
using namespace std;

bool isPrime(int x) {
    if (x < 2) return false;
    for (int i = 2; i <= x / i; i++) {
        if (x % i == 0) return false;
    }
    return true;
}

bool isPalindrome(int x) {
    if (x < 0) return false;
    int orig = x, rev = 0;
    while (x > 0) {
        rev = rev * 10 + x % 10;
        x /= 10;
    }
    return rev == orig;
}

int main() {
    int L, R;
    cin >> L >> R;
    int cnt = 0;
    for (int x = L; x <= R; x++) {
        if (isPalindrome(x) && isPrime(x)) {
            if (cnt > 0) cout << " ";
            cout << x;
            cnt++;
        }
    }
    if (cnt == 0) cout << "None";
    cout << endl << cnt << endl;
    return 0;
}`
    },
    {
      title: '参考解法 2（字符串双指针判回文）',
      code: `#include <iostream>
#include <string>
using namespace std;

bool isPrime(int x) {
    if (x < 2) return false;
    if (x == 2) return true;
    if (x % 2 == 0) return false;
    for (int i = 3; i <= x / i; i += 2) {
        if (x % i == 0) return false;
    }
    return true;
}

bool isPalindrome(int x) {
    string s = to_string(x);
    int i = 0, j = (int)s.size() - 1;
    while (i < j) {
        if (s[i] != s[j]) return false;
        i++;
        j--;
    }
    return true;
}

int main() {
    int L, R;
    cin >> L >> R;
    int cnt = 0;
    for (int x = L; x <= R; x++) {
        if (isPalindrome(x) && isPrime(x)) {
            if (cnt > 0) cout << " ";
            cout << x;
            cnt++;
        }
    }
    if (cnt == 0) cout << "None";
    cout << "\\n" << cnt << "\\n";
    return 0;
}`
    }
  ];

  var p2Solutions = [
    {
      title: '参考解法 1（std::string 双指针扫描，推荐）',
      code: `#include <iostream>
#include <string>
using namespace std;

string compressStr(const string &s) {
    string res;
    int n = (int)s.size();
    int i = 0;
    while (i < n) {
        int j = i + 1;
        while (j < n && s[j] == s[i]) {
            j++;
        }
        int cnt = j - i;
        res.push_back(s[i]);
        if (cnt > 1) {
            res += to_string(cnt);
        }
        i = j;
    }
    return res;
}

int main() {
    string s;
    if (cin >> s) {
        cout << compressStr(s) << endl;
    }
    return 0;
}`
    },
    {
      title: '参考解法 2（C 风格字符数组 + 指针实现）',
      code: `#include <iostream>
#include <cstring>
using namespace std;

void compressCStr(const char *src, char *dst) {
    const char *p = src;
    char *q = dst;
    while (*p != '\\0') {
        char ch = *p;
        int cnt = 0;
        while (*p == ch) {
            cnt++;
            p++;
        }
        *q++ = ch;
        if (cnt > 1) {
            char digits[16];
            int len = 0;
            while (cnt > 0) {
                digits[len++] = char('0' + cnt % 10);
                cnt /= 10;
            }
            for (int k = len - 1; k >= 0; k--) {
                *q++ = digits[k];
            }
        }
    }
    *q = '\\0';
}

int main() {
    char s[1005], out[2010];
    if (cin >> s) {
        compressCStr(s, out);
        cout << out << endl;
    }
    return 0;
}`
    }
  ];

  var p3Solutions = [
    {
      title: '参考解法 1（new[] 动态结构体数组 + 排序赋跳号名次 + 原序号还原，推荐）',
      code: `#include <iostream>
#include <string>
#include <algorithm>
using namespace std;

struct Student {
    int origIdx;
    string name;
    int math;
    int cpp;
    int eng;
    int total;
    int rank;
};

bool cmpTotalDesc(const Student &a, const Student &b) {
    return a.total > b.total;
}

bool cmpOrigIdxAsc(const Student &a, const Student &b) {
    return a.origIdx < b.origIdx;
}

int main() {
    int n;
    cin >> n;
    Student *stu = new Student[n];
    for (int i = 0; i < n; i++) {
        stu[i].origIdx = i;
        cin >> stu[i].name >> stu[i].math >> stu[i].cpp >> stu[i].eng;
        stu[i].total = stu[i].math + stu[i].cpp + stu[i].eng;
        stu[i].rank = 1;
    }
    sort(stu, stu + n, cmpTotalDesc);
    for (int i = 0; i < n; i++) {
        if (i > 0 && stu[i].total == stu[i - 1].total) {
            stu[i].rank = stu[i - 1].rank;
        } else {
            stu[i].rank = i + 1;
        }
    }
    sort(stu, stu + n, cmpOrigIdxAsc);
    for (int i = 0; i < n; i++) {
        cout << stu[i].name << " " << stu[i].total << " " << stu[i].rank << endl;
    }
    delete[] stu;
    stu = nullptr;
    return 0;
}`
    },
    {
      title: '参考解法 2（new[] 动态结构体数组 + 严格更高分计数法 · 天然保序）',
      code: `#include <iostream>
#include <string>
using namespace std;

struct Student {
    string name;
    int math;
    int cpp;
    int eng;
    int total;
};

int main() {
    int n;
    cin >> n;
    Student *stu = new Student[n];
    for (int i = 0; i < n; i++) {
        cin >> stu[i].name >> stu[i].math >> stu[i].cpp >> stu[i].eng;
        stu[i].total = stu[i].math + stu[i].cpp + stu[i].eng;
    }
    for (int i = 0; i < n; i++) {
        int higher = 0;
        for (int j = 0; j < n; j++) {
            if (stu[j].total > stu[i].total) {
                higher++;
            }
        }
        cout << stu[i].name << " " << stu[i].total << " " << (higher + 1) << endl;
    }
    delete[] stu;
    stu = nullptr;
    return 0;
}`
    }
  ];

  var questions = [
    // ==================== 一、单项选择题 (20题 × 2分 = 40分) ====================
    {
      id: 'ex-s1',
      paperId: 'exam-ch1-8',
      sectionKey: 'single',
      number: 1,
      type: 'single',
      score: 2,
      difficulty: '基础',
      topic: '第1章 概述',
      tags: ['编译链接流程', 'main函数', '注释'],
      prompt: '关于 C++ 源程序从编写到生成可执行文件的过程，下列说法**正确**的是：',
      options: [
        { key: 'A', text: '预处理器负责将 C++ 源代码直接翻译为二进制目标文件（`.obj` / `.o`）', isCode: false },
        { key: 'B', text: '链接器（Linker）负责将多个目标文件及所用标准库合并为最终的可执行文件', isCode: false },
        { key: 'C', text: '一个完整的 C++ 程序可以定义多个全局 `main` 函数，运行时按出现顺序依次执行', isCode: false },
        { key: 'D', text: '`//` 单行注释与 `/* ... */` 多行注释是在链接阶段才被删除的', isCode: false }
      ],
      answer: 'B',
      explanation: 'C++ 构建经典四阶段为：预处理 -> 编译 -> 汇编 -> 链接。\n• A 错误：预处理只负责展开 `#include`、替换 `#define`、删除注释与处理条件编译，不生成二进制目标文件；\n• B 正确：链接器把各个目标文件及标准库中的函数实现组装并解析符号地址，生成可执行文件；\n• C 错误：一个独立 C++ 程序有且仅有一个全局入口函数 `main`；\n• D 错误：注释在预处理阶段即被替换为空白字符，不会留到链接阶段。',
      pitfall: '区分“编译错误”（语法/类型错误，发生在编译期）与“链接错误”（如函数只有声明没有定义，发生在链接期）。'
    },
    {
      id: 'ex-s2',
      paperId: 'exam-ch1-8',
      sectionKey: 'single',
      number: 2,
      type: 'single',
      score: 2,
      difficulty: '基础',
      topic: '第2章 基本类型与变量',
      tags: ['字面量', '八进制', '十六进制', '科学计数法'],
      prompt: '以下四组 C++ 常量（字面量）中，**全部合法**的一组是：',
      options: [
        { key: 'A', text: '0x3A、078、2.5e-3', isCode: true },
        { key: 'B', text: "017、1e+4、'\\x41'", isCode: true },
        { key: 'C', text: "0X1F、e-5、'\\08'", isCode: true },
        { key: 'D', text: '123UL、3.14f、""a""', isCode: true }
      ],
      answer: 'B',
      explanation: '• A 中 `078` 以 `0` 开头表示八进制，但出现了非法数字 `8`；\n• B 中 `017` 是合法八进制（十进制 `15`），`1e+4` 是合法科学计数法（`10000.0`），`\'\\x41\'` 是合法十六进制转义字符（即 `\'A\'`），全部合法；\n• C 中 `e-5` 缺少底数（必须写 `1e-5`），`\'\\08\'` 中八进制不能含 `8`；\n• D 中 `""a""` 中间未加引号的 `a` 不是合法字符串字面量写法。',
      pitfall: '科学计数法 `e`/`E` 前面必须有数字，后面必须有整数（不可为小数，如 `2e1.5` 非法）。'
    },
    {
      id: 'ex-s3',
      paperId: 'exam-ch1-8',
      sectionKey: 'single',
      number: 3,
      type: 'single',
      score: 2,
      difficulty: '中等',
      topic: '第2章 基本类型与变量',
      tags: ['无符号溢出', '有符号补码', '类型截断'],
      prompt: '在 8 位 `char`（`unsigned char` 范围 `0~255`，`signed char` 范围 `-128~127`）环境下，执行以下代码后的输出结果为：',
      code: `unsigned char u = 250;
signed char s = -126;
u = u + 10;
s = s - 5;
cout << (int)u << " " << (int)s;`,
      options: [
        { key: 'A', text: '260 -131', isCode: true },
        { key: 'B', text: '4 125', isCode: true },
        { key: 'C', text: '4 -125', isCode: true },
        { key: 'D', text: '5 125', isCode: true }
      ],
      answer: 'B',
      explanation: '1. `u = 250 + 10 = 260`，写回 8 位 `unsigned char` 时对 `256` 取模：`260 % 256 = 4`，故 `(int)u` 输出 `4`。\n2. `s = -126 - 5 = -131`，写回 8 位补码 `signed char` 时低 8 位为 `-131 + 256 = 125`（二进制 `0111 1101`，符号位为 `0`，表示正数 `125`），故 `(int)s` 输出 `125`。\n（也可沿数轴回绕验证：`-126 -> -127 -> -128 -> 127 -> 126 -> 125`。）',
      pitfall: '写回 8 位变量时发生截断回绕：`-128` 再减 1 会绕到正最大值 `127`，而不是 `-129`。'
    },
    {
      id: 'ex-s4',
      paperId: 'exam-ch1-8',
      sectionKey: 'single',
      number: 4,
      type: 'single',
      score: 2,
      difficulty: '中等',
      topic: '第3章 运算符与表达式',
      tags: ['短路求值', '逻辑优先级', '自增自减'],
      prompt: '执行以下 C++ 代码片段后的输出结果是：',
      code: `int a = 0, b = 1, c = 2;
bool r = a++ && ++b || c--;
cout << a << " " << b << " " << c << " " << r;`,
      options: [
        { key: 'A', text: '1 2 1 1', isCode: true },
        { key: 'B', text: '1 1 1 1', isCode: true },
        { key: 'C', text: '1 1 2 1', isCode: true },
        { key: 'D', text: '0 1 1 1', isCode: true }
      ],
      answer: 'B',
      explanation: '逻辑与 `&&` 优先级高于逻辑或 `||`，原式等价于 `(a++ && ++b) || c--`。\n1. 先算 `a++`：表达式值为 `0`（假），随后 `a` 变为 `1`；\n2. 由于 `&&` 左侧为假，发生**短路**，右侧 `++b` 根本不执行，`b` 保持 `1`，整个 `(a++ && ++b)` 结果为 `false`；\n3. `||` 左侧为假，不会短路，继续求值右侧 `c--`：表达式值为 `2`（非零即真），随后 `c` 变为 `1`；\n4. 最终 `r` 为 `true`（输出 `1`），因此输出 `1 1 1 1`。',
      pitfall: '遇到 `&&` 与 `||` 混排，第一步永远是先给 `&&` 加括号，再严格从左到右判断短路。'
    },
    {
      id: 'ex-s5',
      paperId: 'exam-ch1-8',
      sectionKey: 'single',
      number: 5,
      type: 'single',
      score: 2,
      difficulty: '中等',
      topic: '第3章 运算符与表达式',
      tags: ['位运算', '补码', '按位取反'],
      prompt: '已知 `int x = 12, y = 10;`，则表达式 `(x ^ y) + ((x & y) << 1)` 与 `~(-6)` 的值分别是：',
      options: [
        { key: 'A', text: '22 和 5', isCode: false },
        { key: 'B', text: '22 和 6', isCode: false },
        { key: 'C', text: '14 和 5', isCode: false },
        { key: 'D', text: '20 和 -5', isCode: false }
      ],
      answer: 'A',
      explanation: '1. `x = 12`（二进制 `1100`），`y = 10`（二进制 `1010`）：\n   • 异或 `x ^ y` = `0110` = `6`（无进位加法）；\n   • 按位与 `x & y` = `1000` = `8`，左移 1 位 `(x & y) << 1` = `16`（进位项）；\n   • 相加得 `6 + 16 = 22`（恰好等于 `x + y`）。\n2. 补码环境下按位取反恒满足 `~n == -(n + 1)`，故 `~(-6) = -(-6 + 1) = 5`。',
      pitfall: '移位运算符 `<<` 的优先级低于加减 `+`，因此写位运算加法时外层括号 `((x & y) << 1)` 绝不能省略。'
    },
    {
      id: 'ex-s6',
      paperId: 'exam-ch1-8',
      sectionKey: 'single',
      number: 6,
      type: 'single',
      score: 2,
      difficulty: '基础',
      topic: '第3章 运算符与表达式',
      tags: ['整除', '逗号运算符', '条件运算符'],
      prompt: '执行以下语句后，变量 `ans` 的值为：',
      code: `int a = 7, b = 2;
double d = a / b + 1.5;
int ans = (a = 3, b = a + 4, a > b ? a * 2 : b + (int)d);`,
      options: [
        { key: 'A', text: '11', isCode: true },
        { key: 'B', text: '12', isCode: true },
        { key: 'C', text: '6', isCode: true },
        { key: 'D', text: '3', isCode: true }
      ],
      answer: 'A',
      explanation: '1. `a / b` 为两个 `int` 相除，执行整数除法得 `3`（不是 `3.5`），故 `d = 3 + 1.5 = 4.5`，`(int)d` 截断为 `4`。\n2. 逗号表达式从左到右依次求值，以最后一个子表达式的值作为整个表达式的结果：\n   • `a = 3`；\n   • `b = a + 4 = 7`；\n   • `a > b` 即 `3 > 7` 为假，取冒号后的 `b + (int)d = 7 + 4 = 11`。',
      pitfall: '不要因为左侧变量 `d` 是 `double` 就误以为 `a / b` 会自动按浮点相除——除法类型仅由除号两侧操作数决定。'
    },
    {
      id: 'ex-s7',
      paperId: 'exam-ch1-8',
      sectionKey: 'single',
      number: 7,
      type: 'single',
      score: 2,
      difficulty: '中等',
      topic: '第4章 基本语句',
      tags: ['switch贯穿', 'break', 'for循环'],
      prompt: '执行以下程序片段后，输出的结果为：',
      code: `int x = 2, sum = 0;
for (int i = 1; i <= 3; i++) {
    switch (x + i) {
        case 3: sum += 1;
        case 4: sum += 2; break;
        case 5: sum += 4;
        default: sum += 8;
    }
}
cout << sum;`,
      options: [
        { key: 'A', text: '15', isCode: true },
        { key: 'B', text: '17', isCode: true },
        { key: 'C', text: '9', isCode: true },
        { key: 'D', text: '7', isCode: true }
      ],
      answer: 'B',
      explanation: '逐轮追踪 `switch`（无 `break` 会继续向下贯穿执行）：\n• `i = 1`：`x + i = 3`，进入 `case 3`（`sum += 1` → `1`），无 `break` 贯穿到 `case 4`（`sum += 2` → `3`），遇 `break` 跳出；\n• `i = 2`：`x + i = 4`，进入 `case 4`（`sum += 2` → `5`），遇 `break` 跳出；\n• `i = 3`：`x + i = 5`，进入 `case 5`（`sum += 4` → `9`），无 `break` 贯穿到 `default`（`sum += 8` → `17`）。\n最终输出 `17`。',
      pitfall: '不仅 `case` 之间会贯穿，`case` 末尾缺少 `break` 时同样会贯穿进紧随其后的 `default` 分支！'
    },
    {
      id: 'ex-s8',
      paperId: 'exam-ch1-8',
      sectionKey: 'single',
      number: 8,
      type: 'single',
      score: 2,
      difficulty: '基础',
      topic: '第4章 基本语句',
      tags: ['do-while', 'continue', 'break'],
      prompt: '执行以下循环代码后，输出的结果是：',
      code: `int n = 0, s = 0;
do {
    n++;
    if (n % 2 == 0) continue;
    s += n;
    if (s > 8) break;
} while (n < 7);
cout << n << " " << s;`,
      options: [
        { key: 'A', text: '5 9', isCode: true },
        { key: 'B', text: '7 16', isCode: true },
        { key: 'C', text: '6 9', isCode: true },
        { key: 'D', text: '5 8', isCode: true }
      ],
      answer: 'A',
      explanation: '逐轮追踪：\n• 第 1 轮：`n = 1`（奇），`s = 1`（`<= 8`），`1 < 7` 继续；\n• 第 2 轮：`n = 2`（偶），`continue` 跳过本次剩余语句直接判断 `2 < 7`；\n• 第 3 轮：`n = 3`（奇），`s = 1 + 3 = 4`，`3 < 7` 继续；\n• 第 4 轮：`n = 4`（偶），`continue`，`4 < 7` 继续；\n• 第 5 轮：`n = 5`（奇），`s = 4 + 5 = 9`，满足 `s > 8`，执行 `break` 立即结束循环。\n最终输出 `5 9`。',
      pitfall: '`do-while` 中的 `continue` 会直接跳转到末尾的 `while (条件)` 进行下一次循环条件判断。'
    },
    {
      id: 'ex-s9',
      paperId: 'exam-ch1-8',
      sectionKey: 'single',
      number: 9,
      type: 'single',
      score: 2,
      difficulty: '中等',
      topic: '第5章 函数和编译预处理',
      tags: ['带参宏', '文本替换', '优先级陷阱'],
      prompt: '设有如下宏定义，则执行 `cout << MUL(1 + 2, 3 + 4) + ADD(2, 3) * 2;` 的输出结果是：',
      code: `#define MUL(a, b) a * b
#define ADD(a, b) a + b`,
      options: [
        { key: 'A', text: '31', isCode: true },
        { key: 'B', text: '19', isCode: true },
        { key: 'C', text: '21', isCode: true },
        { key: 'D', text: '29', isCode: true }
      ],
      answer: 'B',
      explanation: '预处理宏只做机械文本替换，绝不自动加括号：\n• `MUL(1 + 2, 3 + 4)` 原样替换为 `1 + 2 * 3 + 4`；\n• `ADD(2, 3)` 原样替换为 `2 + 3`；\n• 整个表达式展开为：`1 + 2 * 3 + 4 + 2 + 3 * 2`。\n按乘法优先于加法计算：`1 + 6 + 4 + 2 + 6 = 19`。',
      pitfall: '安全写法必须同时给每个形参和整体都加括号：`#define MUL(a, b) ((a) * (b))` 与 `#define ADD(a, b) ((a) + (b))`。'
    },
    {
      id: 'ex-s10',
      paperId: 'exam-ch1-8',
      sectionKey: 'single',
      number: 10,
      type: 'single',
      score: 2,
      difficulty: '中等',
      topic: '第5章 函数和编译预处理',
      tags: ['函数重载', '默认实参', '顶层const'],
      prompt: '下列关于 C++ 函数重载与默认实参的说法中，**错误**的是：',
      options: [
        { key: 'A', text: '同一作用域内，仅返回值类型不同而形参列表完全相同的两个函数不能构成重载', isCode: false },
        { key: 'B', text: '若函数形参表中有多个参数，带默认值的参数必须连续放在形参表的最右侧', isCode: false },
        { key: 'C', text: '同名函数 `void f(int x)` 与 `void f(const int x)` 在 C++ 中属于合法的函数重载', isCode: false },
        { key: 'D', text: '重载函数的调用匹配在编译阶段根据实参的个数与类型自动确定', isCode: false }
      ],
      answer: 'C',
      explanation: '• A 正确：函数重载仅看形参的个数、类型或顺序，不能仅靠返回值类型区分；\n• B 正确：默认实参必须从右向左连续设置；\n• C 错误：值传递形参的顶层 `const` 在函数签名中会被忽略，`void f(int x)` 与 `void f(const int x)` 表示同一个函数签名，不能构成重载（同时定义会导致重定义错误）；\n• D 正确：重载解析在编译期完成。',
      pitfall: '区分顶层 `const` 与底层 `const`：`void f(int*)` 与 `void f(const int*)`（或 `int&` 与 `const int&`）可以重载，但 `void f(int)` 与 `void f(const int)` 不能重载。'
    },
    {
      id: 'ex-s11',
      paperId: 'exam-ch1-8',
      sectionKey: 'single',
      number: 11,
      type: 'single',
      score: 2,
      difficulty: '中等',
      topic: '第5章 函数和编译预处理',
      tags: ['static局部变量', '全局变量', '作用域解析符'],
      prompt: '以下完整程序片段运行后的输出结果是：',
      code: `int x = 10;
int foo(int a) {
    static int x = 2;
    x += a;
    return x + ::x;
}
int main() {
    int x = 100;
    int r1 = foo(3);
    int r2 = foo(4);
    cout << r1 << " " << r2 << " " << x;
    return 0;
}`,
      options: [
        { key: 'A', text: '15 19 100', isCode: true },
        { key: 'B', text: '15 14 100', isCode: true },
        { key: 'C', text: '105 109 100', isCode: true },
        { key: 'D', text: '15 19 10', isCode: true }
      ],
      answer: 'A',
      explanation: '1. 全局变量 `::x = 10`；`main` 中的局部变量 `x = 100` 只在 `main` 内部遮蔽全局 `x`，不影响 `::x`。\n2. 第 1 次调用 `foo(3)`：静态局部变量 `x` 首次初始化为 `2`，`x += 3` 得 `5`，返回 `5 + ::x = 5 + 10 = 15`。\n3. 第 2 次调用 `foo(4)`：静态局部变量 `x` 保留上次的 `5`，`x += 4` 得 `9`，返回 `9 + 10 = 19`。\n4. `main` 最后输出自己的局部变量 `x` 即 `100`。故输出 `15 19 100`。',
      pitfall: '`::x` 永远访问全局作用域的 `x`，与调用者 `main` 内部的局部变量 `x` 无关。'
    },
    {
      id: 'ex-s12',
      paperId: 'exam-ch1-8',
      sectionKey: 'single',
      number: 12,
      type: 'single',
      score: 2,
      difficulty: '基础',
      topic: '第6章 数组与字符串',
      tags: ['二维数组', '数组初始化', '缺省补零'],
      prompt: '下列二维数组定义与初始化语句中，**语法合法**且元素 `a[1][2]` 的值等于 `0` 的是：',
      options: [
        { key: 'A', text: 'int a[2][] = {1, 2, 3, 4, 5};', isCode: true },
        { key: 'B', text: 'int a[][3] = {{1, 2}, {3, 4}};', isCode: true },
        { key: 'C', text: 'int a[][3] = {1, 2, 3, 4, 5, 6};', isCode: true },
        { key: 'D', text: 'int a[2][3] = {{1, 2, 3}, {4, 5, 6, 7}};', isCode: true }
      ],
      answer: 'B',
      explanation: '• A 非法：二维数组初始化时只能省略第一维（行数），绝不能省略第二维（列数）；\n• B 合法：推导为 2 行 3 列，第 0 行为 `{1, 2, 0}`，第 1 行为 `{3, 4, 0}`，未给出的元素自动补 `0`，因此 `a[1][2] == 0`；\n• C 合法：第 1 行为 `{4, 5, 6}`，`a[1][2] == 6`；\n• D 非法：第 1 行初始值个数为 4，超出列数 3。',
      pitfall: '记住口诀：“行数可省，列数必写；部分初始化，其余全补零。”'
    },
    {
      id: 'ex-s13',
      paperId: 'exam-ch1-8',
      sectionKey: 'single',
      number: 13,
      type: 'single',
      score: 2,
      difficulty: '中等',
      topic: '第6章 数组与字符串',
      tags: ['转义字符', 'sizeof', 'strlen'],
      prompt: '设有声明 `char s[] = "A\\\\t\\x42\\0CD";`，则 `sizeof(s)` 与 `strlen(s)` 的值分别是：',
      options: [
        { key: 'A', text: '9 和 4', isCode: false },
        { key: 'B', text: '8 和 4', isCode: false },
        { key: 'C', text: '8 和 7', isCode: false },
        { key: 'D', text: '7 和 3', isCode: false }
      ],
      answer: 'B',
      explanation: '逐字符拆解字符串字面量 `"A\\\\t\\x42\\0CD"`：\n1. `\'A\'`（下标 0）\n2. `\'\\\\\'`（双反斜杠转义为一个反斜杠字符，下标 1）\n3. `\'t\'`（普通字母 `t`，因为前面的 `\\\\` 已配对，不是制表符 `\\t`！下标 2）\n4. `\'\\x42\'`（十六进制转义字符 `\'B\'`，下标 3）\n5. `\'\\0\'`（显式空字符，下标 4）\n6. `\'C\'`（下标 5）\n7. `\'D\'`（下标 6）\n8. 字符串字面量末尾编译器自动追加的 `\'\\0\'`（下标 7）\n因此数组总长度 `sizeof(s) = 8`；`strlen(s)` 在下标 4 遇到第一个 `\'\\0\'` 即停止计数，返回 `4`。',
      pitfall: '两大常见错点：① 误把 `\\\\t` 当成反斜杠+制表符或单个制表符；② 忘记字符串字面量末尾还会额外自动附带一个 `\'\\0\'`。'
    },
    {
      id: 'ex-s14',
      paperId: 'exam-ch1-8',
      sectionKey: 'single',
      number: 14,
      type: 'single',
      score: 2,
      difficulty: '中等',
      topic: '第6章 数组与字符串',
      tags: ['std::string', 'find', 'substr', 'npos'],
      prompt: '已知 `string s = "NJUST_2026_CPP";`，执行以下语句后的输出是：',
      code: `size_t pos = s.find('_');
string sub = s.substr(pos + 1, 4);
cout << sub << " " << (s.find("Java") == string::npos);`,
      options: [
        { key: 'A', text: '2026 1', isCode: true },
        { key: 'B', text: '_202 1', isCode: true },
        { key: 'C', text: '2026 0', isCode: true },
        { key: 'D', text: '2026_ 1', isCode: true }
      ],
      answer: 'A',
      explanation: '1. 字符串 `"NJUST_2026_CPP"` 中，第 1 个下划线 `\'_\'` 位于下标 `5`（`N(0) J(1) U(2) S(3) T(4) _(5)`），故 `pos = 5`。\n2. `s.substr(pos + 1, 4)` 即 `s.substr(6, 4)`：从下标 `6` 开始截取**长度为 4** 的子串，得到 `"2026"`。\n3. `s.find("Java")` 查找失败返回 `string::npos`，故比较表达式为 `true`（输出 `1`）。最终输出 `2026 1`。',
      pitfall: '`substr(start, len)` 的第二个参数是**截取长度**，不是结束下标！'
    },
    {
      id: 'ex-s15',
      paperId: 'exam-ch1-8',
      sectionKey: 'single',
      number: 15,
      type: 'single',
      score: 2,
      difficulty: '中等',
      topic: '第7章 结构、枚举与联合体',
      tags: ['结构体内存对齐', 'sizeof'],
      prompt: '在主流编译环境（`char` 占 1 字节，`int` 占 4 字节，按默认自然对齐规则）下，以下两个结构体的 `sizeof(A)` 与 `sizeof(B)` 分别是：',
      code: `struct A {
    char c1;
    int x;
    char c2;
};
struct B {
    char c1;
    char c2;
    int x;
};`,
      options: [
        { key: 'A', text: '6 和 6', isCode: false },
        { key: 'B', text: '12 和 8', isCode: false },
        { key: 'C', text: '8 和 8', isCode: false },
        { key: 'D', text: '12 和 12', isCode: false }
      ],
      answer: 'B',
      explanation: '按结构体自然对齐规则（成员偏移量为自身对齐值的整数倍，总大小为最大成员对齐值的整数倍）：\n• `struct A`：`c1` 占偏移 `0`（1 字节）→ 填充 3 字节（`1~3`）→ `x` 占 `4~7`（4 字节）→ `c2` 占 `8`（1 字节）→ 尾部填充 3 字节（`9~11`）使总大小为 4 的倍数，故 `sizeof(A) = 12`。\n• `struct B`：`c1` 占 `0`，`c2` 占 `1` → 填充 2 字节（`2~3`）→ `x` 占 `4~7`，总大小为 8（已是 4 的倍数），故 `sizeof(B) = 8`。',
      pitfall: '不要忘记“结构体总大小必须是最大成员对齐值的整数倍”，因此 `struct A` 末尾必须补齐 3 字节到 12，而不是 9。'
    },
    {
      id: 'ex-s16',
      paperId: 'exam-ch1-8',
      sectionKey: 'single',
      number: 16,
      type: 'single',
      score: 2,
      difficulty: '中等',
      topic: '第7章 结构、枚举与联合体',
      tags: ['联合体', 'union', '内存共享'],
      prompt: '关于如下联合体 `Data`（设 `int` 占 4 字节，`double` 占 8 字节，`char` 占 1 字节），下列说法**正确**的是：',
      code: `union Data {
    int i;
    double d;
    char c[6];
};`,
      options: [
        { key: 'A', text: '`sizeof(Data)` 等于 `4 + 8 + 6 = 18` 字节', isCode: false },
        { key: 'B', text: '`sizeof(Data)` 等于 `8` 字节，所有成员共用同一段起始地址相同的内存', isCode: false },
        { key: 'C', text: '可以对同一 `Data` 变量的 `i` 和 `d` 成员同时保存不同数值并互不覆盖', isCode: false },
        { key: 'D', text: '`union` 中不允许包含数组成员，`char c[6]` 会导致编译错误', isCode: false }
      ],
      answer: 'B',
      explanation: '• A 错误：联合体不是各成员字节数之和，而是至少容纳最大成员并满足最大对齐要求，此处 `max(4, 8, 6) = 8` 且 8 是 8 的倍数，故 `sizeof(Data) = 8`；\n• B 正确：所有成员首地址相同，共享同一块 8 字节内存；\n• C 错误：同一时刻只能有效存储一个成员的值，写入新成员会覆盖旧成员；\n• D 错误：基本类型数组完全可以作为 `union` 成员。',
      pitfall: '若联合体中最大成员是 `char c[9]` 且另含 `int i`（对齐 4），则 `sizeof` 需向上对齐为 4 的倍数（`12` 字节）。'
    },
    {
      id: 'ex-s17',
      paperId: 'exam-ch1-8',
      sectionKey: 'single',
      number: 17,
      type: 'single',
      score: 2,
      difficulty: '基础',
      topic: '第7章 结构、枚举与联合体',
      tags: ['enum', 'enum class', '强类型枚举'],
      prompt: '设有如下枚举定义，下列说法**错误**的是：',
      code: `enum Color { RED = 2, GREEN, BLUE = 10, YELLOW };
enum class Status { OK = 0, ERR = 1 };`,
      options: [
        { key: 'A', text: '`GREEN` 的整数值为 `3`，`YELLOW` 的整数值为 `11`', isCode: false },
        { key: 'B', text: '可以直接写出 `int x = BLUE;`（传统 `enum` 可隐式转换为整型）', isCode: false },
        { key: 'C', text: '可以直接写出 `int y = Status::OK;`（`enum class` 也可隐式转换为整型）', isCode: false },
        { key: 'D', text: '访问强类型枚举常量时必须带上作用域前缀，如 `Status::ERR`', isCode: false }
      ],
      answer: 'C',
      explanation: '• A 正确：未显式赋值的枚举项依次在前一项基础上加 1（`RED=2, GREEN=3, BLUE=10, YELLOW=11`）；\n• B 正确：传统非限定枚举可直接隐式转为 `int`；\n• C 错误：C++11 强类型枚举 `enum class` **禁止隐式转换为整数**，必须显式使用 `static_cast<int>(Status::OK)`；\n• D 正确：`enum class` 的枚举项受作用域限定，可有效避免命名冲突。',
      pitfall: 'C++11 引入 `enum class` 的两大核心动机就是：作用域隔离 + 禁止隐式整型转换。'
    },
    {
      id: 'ex-s18',
      paperId: 'exam-ch1-8',
      sectionKey: 'single',
      number: 18,
      type: 'single',
      score: 2,
      difficulty: '中等',
      topic: '第8章 指针与引用',
      tags: ['const指针', '指针常量', '常引用'],
      prompt: '设有声明 `int a = 10, b = 20;`，以下四组代码片段中，**能通过编译**的是：',
      options: [
        { key: 'A', text: 'const int *p = &a; *p = 30;', isCode: true },
        { key: 'B', text: 'int * const p = &a; p = &b;', isCode: true },
        { key: 'C', text: 'int &r; r = a;', isCode: true },
        { key: 'D', text: 'int * const p = &a; *p = 30; const int &cr = a + b;', isCode: true }
      ],
      answer: 'D',
      explanation: '口诀“左定值，右定向”：\n• A 编译错：`const` 在 `*` 左侧，表示指向的内容只读，不能通过 `*p = 30` 修改；\n• B 编译错：`const` 在 `*` 右侧，表示指针本身指向不可更改，不能执行 `p = &b`；\n• C 编译错：引用在定义时必须立刻初始化，不能先声明再绑定；\n• D 正确：`int * const p = &a` 允许修改目标值 `*p = 30`；`const int &cr = a + b` 合法，因为**常引用可以绑定右值临时表达式**。',
      pitfall: '普通左值引用 `int &r = a + b;` 非法，但加了 `const` 的 `const int &cr = a + b;` 完全合法！'
    },
    {
      id: 'ex-s19',
      paperId: 'exam-ch1-8',
      sectionKey: 'single',
      number: 19,
      type: 'single',
      score: 2,
      difficulty: '拔高',
      topic: '第8章 指针与引用',
      tags: ['数组指针', '二维数组地址', '指针算术'],
      prompt: '执行以下 C++ 代码片段后的输出结果是：',
      code: `int a[2][3] = {{10, 20, 30}, {40, 50, 60}};
int (*p)[3] = a;
int *q = a[0];
cout << *(*(p + 1) + 2) << " " << *(q + 4);`,
      options: [
        { key: 'A', text: '60 50', isCode: true },
        { key: 'B', text: '50 50', isCode: true },
        { key: 'C', text: '60 40', isCode: true },
        { key: 'D', text: '30 50', isCode: true }
      ],
      answer: 'A',
      explanation: '二维数组在内存中按行连续存放：`10, 20, 30, 40, 50, 60`。\n1. `p` 是数组指针 `int (*)[3]`，指向第 0 行；`p + 1` 跨越整整一行（3 个 `int`）指向第 1 行；`*(p + 1)` 退化为指向 `a[1][0]` 的 `int*`；再 `+ 2` 指向 `a[1][2]`，解引用得 `60`。\n2. `q = a[0]` 是指向 `a[0][0]` 的 `int*`，`q + 4` 偏移 4 个 `int`，恰好指向第 5 个元素 `a[1][1]`，解引用得 `50`。\n故输出 `60 50`。',
      pitfall: '区分步长：`p + 1` 跨 1 行（`3 * sizeof(int)` 字节），而 `q + 1` 只跨 1 个元素（`sizeof(int)` 字节）。'
    },
    {
      id: 'ex-s20',
      paperId: 'exam-ch1-8',
      sectionKey: 'single',
      number: 20,
      type: 'single',
      score: 2,
      difficulty: '中等',
      topic: '第8章 指针与引用',
      tags: ['动态内存', 'delete[]', '函数指针'],
      prompt: '设有函数 `int add(int x, int y) { return x + y; }`，以下关于动态内存与函数指针的说法中，**正确**的是：',
      options: [
        { key: 'A', text: '用 `int *p = new int[10];` 分配的动态数组，应使用 `delete p;` 释放以防内存泄漏', isCode: false },
        { key: 'B', text: '执行 `delete p;` 释放堆内存后，系统会自动将指针 `p` 置为 `nullptr`', isCode: false },
        { key: 'C', text: '`int (*fp)(int, int) = add;` 定义了函数指针 `fp`，调用 `fp(3, 4)` 返回 `7`', isCode: false },
        { key: 'D', text: '`int *fp(int, int) = add;` 定义了指向函数 `add` 的函数指针 `fp`', isCode: false }
      ],
      answer: 'C',
      explanation: '• A 错误：`new[]` 分配的动态数组必须配对使用 `delete[] p;` 释放；\n• B 错误：`delete p;` 只回收堆内存，不会修改 `p` 本身存储的地址，若不手动写 `p = nullptr;`，`p` 会成为悬空指针（野指针）；\n• C 正确：`int (*fp)(int, int)` 明确声明 `fp` 是指向“接收两个 `int`、返回 `int` 的函数”的指针，可用函数名 `add` 初始化并直接调用 `fp(3, 4)`；\n• D 错误：缺少括号时 `()` 优先级高于 `*`，`int *fp(int, int)` 表示返回 `int*` 的函数声明，不是函数指针。',
      pitfall: '函数指针声明的括号 `(*fp)` 绝不能漏，否则就变成了返回指针的函数！'
    },

    // ==================== 二、阅读程序 (4题 × 5分 = 20分) ====================
    {
      id: 'ex-r1',
      paperId: 'exam-ch1-8',
      sectionKey: 'reading',
      number: 1,
      type: 'reading',
      score: 5,
      difficulty: '基础',
      topic: '第4章 基本语句',
      tags: ['for循环', '斐波那契递推', '状态追踪'],
      prompt: '阅读以下程序，写出其运行后第 1 行输出 {{BLANK_1}}，第 2 行输出 {{BLANK_2}}。（英文半角空格分隔，不含多余首尾空格）',
      code: `#include <iostream>
using namespace std;

int main() {
    int a = 1, b = 1, cnt = 0;
    for (int i = 1; i <= 5; i++) {
        int next = a + b;
        if (next % 2 == 0) {
            cnt++;
            cout << next << " ";
        }
        a = b;
        b = next;
    }
    cout << endl << cnt << " " << b << endl;
    return 0;
}`,
      blanks: [
        { label: '第 1 行输出', accepted: ['2 8'], mode: 'exact_trim' },
        { label: '第 2 行输出', accepted: ['2 13'], mode: 'exact_trim' }
      ],
      explanation: '初始 `a = 1, b = 1, cnt = 0`，循环共执行 5 轮：\n• `i = 1`：`next = 2`（偶数）→ `cnt = 1`，输出 `2 `；更新 `a = 1, b = 2`\n• `i = 2`：`next = 3`（奇数）→ 更新 `a = 2, b = 3`\n• `i = 3`：`next = 5`（奇数）→ 更新 `a = 3, b = 5`\n• `i = 4`：`next = 8`（偶数）→ `cnt = 2`，输出 `8 `；更新 `a = 5, b = 8`\n• `i = 5`：`next = 13`（奇数）→ 更新 `a = 8, b = 13`\n循环结束后换行，第 1 行为 `2 8`，第 2 行输出 `cnt` 与 `b` 即 `2 13`。',
      pitfall: '注意 `i` 从 1 循环到 5 共生成 5 个 `next`（2, 3, 5, 8, 13），最后输出的是 `b`（13）而不是 `a`（8）。'
    },
    {
      id: 'ex-r2',
      paperId: 'exam-ch1-8',
      sectionKey: 'reading',
      number: 2,
      type: 'reading',
      score: 5,
      difficulty: '中等',
      topic: '第5章 函数和编译预处理',
      tags: ['递归', 'static局部变量', '调用追踪'],
      prompt: '阅读以下程序，写出其运行后第 1 行输出 {{BLANK_1}}，第 2 行输出 {{BLANK_2}}。',
      code: `#include <iostream>
using namespace std;

int step(int n) {
    static int calls = 0;
    calls++;
    if (n <= 1) return calls;
    if (n % 2 == 0) return step(n / 2) + 1;
    return step(n - 1) + 2;
}

int main() {
    int r1 = step(4);
    int r2 = step(3);
    cout << r1 << endl;
    cout << r2 << endl;
    return 0;
}`,
      blanks: [
        { label: '第 1 行输出', accepted: ['5'], mode: 'exact_trim' },
        { label: '第 2 行输出', accepted: ['9'], mode: 'exact_trim' }
      ],
      explanation: '静态局部变量 `calls` 在整个程序生命周期内跨递归、跨调用持续累加：\n1. 计算 `r1 = step(4)`：\n   • `step(4)`：`calls = 1`，偶 → `step(2) + 1`\n   • `step(2)`：`calls = 2`，偶 → `step(1) + 1`\n   • `step(1)`：`calls = 3`，满足 `n <= 1` 返回 `3`\n   • 回溯：`step(2)` 返回 `3 + 1 = 4` → `step(4)` 返回 `4 + 1 = 5`。故 `r1 = 5`。\n2. 计算 `r2 = step(3)`（此时 `calls` 仍为 `3`！）：\n   • `step(3)`：`calls = 4`，奇 → `step(2) + 2`\n   • `step(2)`：`calls = 5`，偶 → `step(1) + 1`\n   • `step(1)`：`calls = 6`，满足 `n <= 1` 返回 `6`\n   • 回溯：`step(2)` 返回 `6 + 1 = 7` → `step(3)` 返回 `7 + 2 = 9`。故 `r2 = 9`。',
      pitfall: '计算 `step(3)` 时切勿把 `static int calls` 重置为 0，它会接着上次的 `3` 继续递增到 `4 -> 5 -> 6`！'
    },
    {
      id: 'ex-r3',
      paperId: 'exam-ch1-8',
      sectionKey: 'reading',
      number: 3,
      type: 'reading',
      score: 5,
      difficulty: '中等',
      topic: '第6章 数组与字符串',
      tags: ['双指针', 'C风格字符串', '字符原地过滤'],
      prompt: '阅读以下程序，写出其运行后第 1 行输出 {{BLANK_1}}，第 2 行输出 {{BLANK_2}}。',
      code: `#include <iostream>
using namespace std;

int transform(char *s) {
    char *p = s, *q = s;
    int removed = 0;
    while (*p != '\\0') {
        if (*p >= '0' && *p <= '9') {
            removed++;
        } else {
            if (*p >= 'a' && *p <= 'z') {
                *q = *p - 'a' + 'A';
            } else {
                *q = *p;
            }
            q++;
        }
        p++;
    }
    *q = '\\0';
    return removed;
}

int main() {
    char buf[] = "C2p0p26!";
    int k = transform(buf);
    cout << buf << endl;
    cout << k << endl;
    return 0;
}`,
      blanks: [
        { label: '第 1 行输出', accepted: ['CPP!'], mode: 'exact_trim' },
        { label: '第 2 行输出', accepted: ['4'], mode: 'exact_trim' }
      ],
      explanation: '`transform` 使用快指针 `p` 扫描原串、慢指针 `q` 原地覆写结果：删除所有数字字符并计数 `removed`，同时将小写字母转为大写字母，其他非数字字符原样保留，最后补结束符 `\'\\0\'`。\n对 `"C2p0p26!"` 逐字符处理：\n• 数字字符为 `\'2\', \'0\', \'2\', \'6\'`，共删除 `4` 个；\n• 保留并转换后的字符依次为 `\'C\', \'P\', \'P\', \'!\'`，即 `"CPP!"`。\n故第 1 行输出 `CPP!`，第 2 行输出 `4`。',
      pitfall: '注意标点符号 `\'!\'` 不是数字也不是小写字母，会原样保留到结果字符串中，不要遗漏。'
    },
    {
      id: 'ex-r4',
      paperId: 'exam-ch1-8',
      sectionKey: 'reading',
      number: 4,
      type: 'reading',
      score: 5,
      difficulty: '拔高',
      topic: '第7章 结构、枚举与联合体',
      tags: ['结构体数组', '引用返回值', '结构体指针'],
      prompt: '阅读以下程序，写出其运行后第 1 行输出 {{BLANK_1}}，第 2 行输出 {{BLANK_2}}。（英文半角空格分隔，不含多余首尾空格）',
      code: `#include <iostream>
using namespace std;

struct Item {
    int id;
    int score;
};

int& pickHigher(Item &a, Item *b) {
    if (a.score >= b->score) return a.score;
    return b->score;
}

int main() {
    Item arr[3] = {{1, 75}, {2, 82}, {3, 80}};
    pickHigher(arr[0], &arr[1]) += 10;
    pickHigher(arr[2], arr) -= 5;
    for (int i = 0; i < 3; i++) {
        cout << arr[i].id << ":" << arr[i].score << " ";
    }
    cout << endl;
    cout << (arr + 1)->score - arr[2].score << endl;
    return 0;
}`,
      blanks: [
        { label: '第 1 行输出', accepted: ['1:75 2:92 3:75'], mode: 'exact_trim' },
        { label: '第 2 行输出', accepted: ['17'], mode: 'exact_trim' }
      ],
      explanation: '`pickHigher` 比较 `a.score` 与 `b->score`，返回较大者的 `score` 成员的**引用**（可作为左值被直接修改）：\n1. 初始：`arr[0]={1,75}`, `arr[1]={2,82}`, `arr[2]={3,80}`。\n2. `pickHigher(arr[0], &arr[1]) += 10`：`75 < 82`，返回 `arr[1].score` 的引用并加 `10`，`arr[1].score` 变为 `92`。\n3. `pickHigher(arr[2], arr) -= 5`：数组名 `arr` 退化为 `&arr[0]`，`80 >= 75`，返回 `arr[2].score` 的引用并减 `5`，`arr[2].score` 变为 `75`。\n4. 循环输出第 1 行：`1:75 2:92 3:75`。\n5. `(arr + 1)->score` 等价于 `arr[1].score`（`92`），减去 `arr[2].score`（`75`）得 `17`。',
      pitfall: '返回引用的函数调用可以直接放在赋值号或复合赋值号左侧修改原变量；另外注意实参 `arr` 传入 `Item*` 时指向首元素 `arr[0]`。'
    },

    // ==================== 三、完善程序 (2题，共 10分：4分 + 6分) ====================
    {
      id: 'ex-c1',
      paperId: 'exam-ch1-8',
      sectionKey: 'complete',
      number: 1,
      type: 'complete',
      score: 4,
      difficulty: '基础',
      topic: '第6章 数组与字符串',
      tags: ['进制转换', '十六进制', 'C风格字符串', '非法判别'],
      prompt: '完善 `long long hexToDec(const char *s)` 函数，将合法的无符号十六进制字符串（允许包含 `0~9`、大写 `A~F` 和小写 `a~f`）转换为十进制非负整数；若遇到空串或任何非法十六进制字符，则返回 `-1`。\n本程序运行后应输出：`431 -1`\n\n请补全程序中的两处空白：',
      code: `#include <iostream>
using namespace std;

long long hexToDec(const char *s) {
    if (s == nullptr || *s == '\\0') return -1;
    long long res = 0;
    for (const char *p = s; *p != '\\0'; p++) {
        int digit = 0;
        if (*p >= '0' && *p <= '9') {
            digit = *p - '0';
        } else if (*p >= 'A' && *p <= 'F') {
            digit = *p - 'A' + 10;
        } else if (*p >= 'a' && *p <= 'f') {
            digit = {{BLANK_1}};
        } else {
            return -1;
        }
        res = {{BLANK_2}};
    }
    return res;
}

int main() {
    cout << hexToDec("1aF") << " " << hexToDec("2G") << endl;
    return 0;
}`,
      blanks: [
        {
          label: '填空 1（小写字母 a~f 对应的十六进制位值 10~15）',
          accepted: ["*p - 'a' + 10", "10 + *p - 'a'", "*p - 87"],
          mode: 'cpp_expr'
        },
        {
          label: '填空 2（按权累加更新十进制结果）',
          accepted: ['res * 16 + digit', 'digit + res * 16', '(res << 4) + digit'],
          mode: 'cpp_expr'
        }
      ],
      explanation: '• **填空 1**：小写字母 `\'a\'~\'f\'` 对应数值 `10~15`，通过 `*p - \'a\' + 10` 求得当前位值（例如 `\'a\'` 得 `10`，`\'f\'` 得 `15`）。\n• **填空 2**：采用秦九韶/按权展开递推，每读入一位将原结果乘以基数 `16` 再加上当前位值：`res = res * 16 + digit`。\n验证 `"1aF"`：`0 -> 1 -> 1*16+10=26 -> 26*16+15=431`；`"2G"` 遇到非法字符 `\'G\'` 直接返回 `-1`。',
      pitfall: '1. 字母转位值切勿漏掉 `+ 10`，否则 `\'a\'` 会错算成 `0`；\n2. 十六进制合法字母只到 `\'F\'`/`\'f\'`，不能误写成 `*p <= \'Z\'` 或 `*p <= \'z\'`，否则会漏判 `\'G\'` 等非法字符！'
    },
    {
      id: 'ex-c2',
      paperId: 'exam-ch1-8',
      sectionKey: 'complete',
      number: 2,
      type: 'complete',
      score: 6,
      difficulty: '中等',
      topic: '第8章 指针与引用',
      tags: ['单向链表', '删除奇数节点', '负数取模陷阱', '指针引用'],
      prompt: '完善 `void delOdd(Node* &head)` 函数，将单向链表 `head` 中所有**数据域为奇数（含负奇数）的结点**删除并释放内存，保留其余偶数结点的相对顺序。\n本程序运行后应输出：`2 0 -4 12`\n\n请补全程序中的三处空白：',
      code: `#include <iostream>
using namespace std;

struct Node {
    int data;
    Node *next;
};

Node* buildList(const int a[], int n) {
    Node *head = nullptr, *tail = nullptr;
    for (int i = 0; i < n; i++) {
        Node *p = new Node{a[i], nullptr};
        if (head == nullptr) head = p;
        else tail->next = p;
        tail = p;
    }
    return head;
}

void delOdd(Node* &head) {
    Node *prev = nullptr;
    Node *cur = head;
    while (cur != nullptr) {
        if ({{BLANK_1}}) {
            Node *del = cur;
            if (prev == nullptr) {
                {{BLANK_2}};
            } else {
                prev->next = cur->next;
            }
            cur = cur->next;
            delete del;
        } else {
            prev = cur;
            {{BLANK_3}};
        }
    }
}

void printAndFree(Node *head) {
    if (head == nullptr) {
        cout << "Empty\\n";
        return;
    }
    while (head != nullptr) {
        cout << head->data << (head->next ? " " : "\\n");
        Node *tmp = head;
        head = head->next;
        delete tmp;
    }
}

int main() {
    int a[] = {-3, 2, 7, 0, -4, 9, 12};
    Node *head = buildList(a, 7);
    delOdd(head);
    printAndFree(head);
    return 0;
}`,
      blanks: [
        {
          label: '填空 1（判断当前结点值为奇数，兼容负奇数）',
          accepted: [
            'cur->data % 2 != 0',
            'cur->data & 1',
            '(cur->data & 1) != 0',
            '(cur->data & 1) == 1',
            'cur->data % 2 == 1 || cur->data % 2 == -1'
          ],
          mode: 'cpp_expr'
        },
        {
          label: '填空 2（删除首结点时更新头指针 head）',
          accepted: ['head = cur->next', 'head = del->next'],
          mode: 'cpp_expr'
        },
        {
          label: '填空 3（保留偶数结点时推进扫描指针 cur）',
          accepted: ['cur = cur->next'],
          mode: 'cpp_expr'
        }
      ],
      explanation: '• **填空 1**：判断奇数必须兼容负奇数（如首结点 `-3`），在 C++ 中 `-3 % 2 == -1`，因此应写 `cur->data % 2 != 0` 或按位与 `cur->data & 1`。\n• **填空 2**：当 `prev == nullptr` 说明待删结点就是当前首结点，需要通过引用形参更新表头：`head = cur->next;`。\n• **填空 3**：当前结点为偶数不删除，先记录前驱 `prev = cur;`，再将 `cur` 后移：`cur = cur->next;`。\n注意删除分支中先 `cur = cur->next;` 再 `delete del;`，避免释放后悬空访问。',
      pitfall: '【南理工经典双坑】① 千万不要只写 `cur->data % 2 == 1`，否则会漏删负奇数 `-3`！② 删除首结点后 `prev` 仍保持 `nullptr`（不要误把 `prev` 移到已删除的结点上）。'
    },

    // ==================== 四、程序设计 (3题，共 30分：10分 + 10分 + 10分) ====================
    {
      id: 'ex-p1',
      paperId: 'exam-ch1-8',
      sectionKey: 'coding',
      number: 1,
      type: 'coding',
      score: 10,
      difficulty: '基础',
      topic: '第5章 函数和编译预处理',
      tags: ['自定义函数', '素数判定', '回文数', '区间枚举'],
      prompt: '如果一个正整数既是**素数**（质数），又是**回文数**（正着读和反着读完全相同，例如 `11`、`101`、`131`），则称它为“回文素数”。\n\n请编写程序，分别定义函数 `bool isPrime(int x)` 和 `bool isPalindrome(int x)`，在 `main` 函数中读入闭区间 `[L, R]`，按升序找出该区间内所有回文素数并统计个数。',
      inputFormat: '一行输入两个正整数 L 和 R（1 <= L <= R <= 100000），以空格分隔。',
      outputFormat: '第一行按升序输出区间 `[L, R]` 内所有回文素数，相邻两数之间用一个空格隔开（行末无多余空格）；若区间内不存在回文素数，则第一行输出 `None`。\n第二行输出满足条件的回文素数个数。',
      samples: [
        { input: '10 150', output: '11 101 131\n3', hint: '10~150 中的回文素数依次为 11、101、131，共 3 个' },
        { input: '14 99', output: 'None\n0', hint: '区间内不存在回文素数时第一行输出 None，第二行输出 0' }
      ],
      starterCode: `#include <iostream>
using namespace std;

bool isPrime(int x) {
    // 请实现素数判定
}

bool isPalindrome(int x) {
    // 请实现回文数判定
}

int main() {
    int L, R;
    cin >> L >> R;
    // 在此枚举区间并按要求输出

    return 0;
}`,
      referenceSolutions: p1Solutions,
      referenceAnswers: p1Solutions,
      rubric: [
        '正确封装 `isPrime(int x)`：处理 `x < 2` 返回 `false`，循环试除至 `i <= x / i`（或 `i * i <= x`）',
        '正确封装 `isPalindrome(int x)`：通过整数反转或字符串双指针准确判断回文',
        '正确枚举闭区间 `[L, R]` 并先判回文再判素数（效率更优），准确统计个数',
        '严格满足输出格式：空结果输出 `None`，非空结果空格分隔且无行末多余空格，第二行输出个数'
      ],
      explanation: '将复杂问题按第 5 章模块化思想拆分为 `isPrime` 和 `isPalindrome` 两个独立布尔函数。枚举时可先调用开销更小的 `isPalindrome(x)` 过滤掉绝大多数非回文数，再调用 `isPrime(x)` 验证素数。注意 `1` 不是素数，且边界 `L == R` 或区间无解时要输出 `None` 与 `0`。',
      pitfall: '1. 千万不要把 `1` 误判为素数（`if (x < 2) return false;` 必不可少）；\n2. 试除条件推荐 `i <= x / i`，比 `i * i <= x` 更能避免大数平方溢出。'
    },
    {
      id: 'ex-p2',
      paperId: 'exam-ch1-8',
      sectionKey: 'coding',
      number: 2,
      type: 'coding',
      score: 10,
      difficulty: '中等',
      topic: '第6章 数组与字符串',
      tags: ['字符串压缩', '双指针', '字符数组'],
      prompt: '游程编码（Run-Length Encoding）是一种经典的字符串压缩方法：将字符串中连续重复出现的相同字符，替换为「该字符 + 连续出现次数」；若某字符只连续出现 **1 次**，则保留原字符且**不附加数字 `1`**。\n\n例如：\n• `"aaabccdddd"` 压缩为 `"a3bc2d4"`\n• `"abbbbbbbbbbbc"`（连续 11 个 `b`）压缩为 `"ab11c"`\n• `"abc"` 压缩为 `"abc"`\n\n请编写程序读入一个仅由英文字母组成的非空字符串（长度不超过 1000），输出压缩后的字符串。',
      inputFormat: '一行输入一个仅包含大小写英文字母的非空字符串（长度 `1 <= len <= 1000`，不含空格）。',
      outputFormat: '一行输出压缩后的字符串。',
      samples: [
        { input: 'aaabccdddd', output: 'a3bc2d4' },
        { input: 'abbbbbbbbbbbc', output: 'ab11c', hint: '连续次数可能为两位数甚至三位数，不能只按单个数字字符处理' },
        { input: 'abc', output: 'abc', hint: '单次出现的字符不追加 1' }
      ],
      starterCode: `#include <iostream>
#include <string>
using namespace std;

string compressStr(const string &s) {
    // 请在此实现游程压缩
}

int main() {
    string s;
    cin >> s;
    cout << compressStr(s) << endl;
    return 0;
}`,
      referenceSolutions: p2Solutions,
      referenceAnswers: p2Solutions,
      rubric: [
        '正确使用双指针或计数循环统计每段连续相同字符的长度，避免数组越界',
        '正确处理单次出现字符（不输出 `1`）与连续多次出现字符（输出字符+次数）',
        '正确处理连续次数 >= 10 的多位数转换（使用 `to_string(cnt)` 或手写拆位逆序写入）',
        '正确处理末尾最后一段连续字符以及长度为 1 的单字符边界情况'
      ],
      explanation: '使用双指针 `i` 和 `j`：外层 `i` 指向当前连续段的起始位置，内层 `while (j < n && s[j] == s[i]) j++;` 扫描到首个不同字符（或串尾），段长 `cnt = j - i`。先输出 `s[i]`，若 `cnt > 1` 再拼接 `to_string(cnt)`，最后令 `i = j` 进入下一段。整个过程仅遍历一次，时间复杂度 `O(n)`。',
      pitfall: '1. 千万不要写成 `char(\'0\' + cnt)`——当连续次数 `>= 10`（如 11 次）时会产生错误 ASCII 字符！必须用 `to_string(cnt)` 或完整拆位；\n2. 如果用“相邻字符对比”写法，容易遗漏最后一段字符的输出，双指针分段法最不易出错。'
    },
    {
      id: 'ex-p3',
      paperId: 'exam-ch1-8',
      sectionKey: 'coding',
      number: 3,
      type: 'coding',
      score: 10,
      difficulty: '中等',
      topic: '第7章 结构、枚举与联合体',
      tags: ['结构体排序', '跳号并列排名', '动态数组', '原序输出'],
      prompt: '某课程需要统计学生三科成绩总分并计算**跳号并列排名**。每位学生包含：姓名（不含空格的字符串）以及高数、C++、英语三门课的整数成绩，总分为三门成绩之和。\n\n请定义结构体 `Student`，使用 `new Student[n]` 动态创建结构体数组读入 `n` 名学生信息，按以下规则计算名次并输出（程序结束前使用 `delete[]` 释放动态内存）：\n1. 按**总分降序**排定名次，最高分为第 `1` 名；\n2. 若若干名学生总分相同，则获得**相同名次**，下一位更低分学生的名次须**跳号**（等于其在降序列表中的实际位置序号，例如 3 人并列第 1 名，则下一名为第 4 名，即 `1, 1, 1, 4`）；\n3. 最终须严格按照**原始输入顺序**逐行输出每位学生的 `姓名 总分 名次`。',
      inputFormat: '第一行输入正整数 `n`（`1 <= n <= 100`）；\n接下来 `n` 行，每行依次输入姓名、高数成绩、C++ 成绩、英语成绩，以空格分隔。',
      outputFormat: '按原输入顺序输出 `n` 行，每行输出：`姓名 总分 名次`（以单个空格分隔）。',
      samples: [
        {
          input: '5\nAlice 90 95 85\nBob 80 85 90\nCarol 95 90 85\nDavid 88 92 90\nEve 70 80 80',
          output: 'Alice 270 1\nBob 255 4\nCarol 270 1\nDavid 270 1\nEve 230 5',
          hint: 'Alice、Carol、David 总分均为 270 并列第 1 名，故 Bob（255）跳号为第 4 名，Eve（230）为第 5 名，并按原输入顺序输出'
        },
        {
          input: '4\nLin 100 90 90\nZhou 80 80 80\nWu 85 75 80\nSun 60 60 60',
          output: 'Lin 280 1\nZhou 240 2\nWu 240 2\nSun 180 4',
          hint: '中间两人并列第 2 名时，最后一人跳号为第 4 名'
        }
      ],
      starterCode: `#include <iostream>
#include <string>
#include <algorithm>
using namespace std;

struct Student {
    int origIdx;
    string name;
    int math;
    int cpp;
    int eng;
    int total;
    int rank;
};

int main() {
    int n;
    cin >> n;
    // 使用 new Student[n] 动态分配，计算跳号并列排名并按原输入顺序输出

    return 0;
}`,
      referenceSolutions: p3Solutions,
      referenceAnswers: p3Solutions,
      rubric: [
        '正确定义 `struct Student`（记录三科成绩与总分），并使用 `new Student[n]` / `delete[]` 规范管理动态内存',
        '准确实现跳号并列排名逻辑（同分同名次、下名跳号为位置序号 `i + 1`，或统计严格更高分人数 `+ 1`）',
        '最终输出严格保持原始输入顺序（通过记录 `origIdx` 排回，或直接统计法保持原序）',
        '正确处理全员同分、首部并列、中部并列与 `n = 1` 等边界情况，输出格式精确无多余空格'
      ],
      explanation: '本题对标南理工 2026 作业高频压轴题型「跳号并列排名 + 按原序输出」，提供两种思路：\n• **解法 1（排序赋名次 + 原序号还原）**：为每个结构体记录原始下标 `origIdx`，先按 `total` 降序排序；遍历时若 `i > 0 && stu[i].total == stu[i-1].total` 则继承 `stu[i-1].rank`，否则赋 `i + 1`（自动实现跳号！）；最后按 `origIdx` 升序排回输出。\n• **解法 2（严格更高分计数法）**：在 `n <= 100` 时，某学生的跳号并列排名数学上恒等于「总分严格高于他的人数 + 1」，两重循环直接算出名次，天然保持原输入顺序，代码更短不易出错。',
      pitfall: '1. 千万不要把跳号排名误写成稠密排名（`1, 1, 1, 2`），跳号时新名次一定是 `i + 1` 而不是 `stu[i - 1].rank + 1`！\n2. 排序后会打乱原输入顺序，若忘记记录 `origIdx` 排回就会按成绩顺序错输出；\n3. 动态结构体数组释放必须写 `delete[] stu;`。'
    }
  ];

  window.ZHS_BANK.registerPaper(paper, questions);
})();
