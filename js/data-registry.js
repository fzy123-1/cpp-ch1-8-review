/**
 * 新标准 C++ 程序设计（第2版）第1~8章精讲与刷题复习系统
 * js/data-registry.js — 章节精讲、试卷题库与速查宝典注册中心
 */
window.ZHS_BANK = {
  chapters: [],
  papers: [],
  questions: [],
  cheatsheet: [],
  TOPICS: [
    '第1章 概述',
    '第2章 基本类型与变量',
    '第3章 运算符与表达式',
    '第4章 基本语句',
    '第5章 函数和编译预处理',
    '第6章 数组与字符串',
    '第7章 结构、枚举与联合体',
    '第8章 指针与引用'
  ],
  registerChapter: function (chapter) {
    if (!chapter || !chapter.id) return;
    var idx = -1;
    for (var i = 0; i < this.chapters.length; i += 1) {
      if (this.chapters[i].id === chapter.id) {
        idx = i;
        break;
      }
    }
    if (idx >= 0) {
      this.chapters[idx] = chapter;
    } else {
      this.chapters.push(chapter);
    }
    this.chapters.sort(function (a, b) {
      return (Number(a.number) || 99) - (Number(b.number) || 99);
    });
  },
  registerPaper: function (paper, questions) {
    if (paper && paper.id) {
      var idx = -1;
      for (var i = 0; i < this.papers.length; i += 1) {
        if (this.papers[i].id === paper.id) {
          idx = i;
          break;
        }
      }
      if (idx >= 0) {
        this.papers[idx] = paper;
      } else {
        this.papers.push(paper);
      }
    }
    if (Array.isArray(questions)) {
      var self = this;
      questions.forEach(function (q) {
        if (q && q.id) {
          self.questions.push(q);
        }
      });
    }
  },
  registerCheatsheet: function (sections) {
    if (Array.isArray(sections)) {
      var self = this;
      sections.forEach(function (s) {
        if (s) self.cheatsheet.push(s);
      });
    }
  }
};
