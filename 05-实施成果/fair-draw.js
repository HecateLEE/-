// fair-draw.js 课堂随机公平抽签模块
const FairDraw = (function () {
  // Fisher-Yates 洗牌算法
  function shuffle(arr) {
    const list = [...arr];
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  }

  // 抽取 n 名学生，不重复
  function drawStudents(studentList, count) {
    if (!Array.isArray(studentList) || studentList.length === 0) {
      return [];
    }
    const shuffled = shuffle(studentList);
    return shuffled.slice(0, Math.min(count, shuffled.length));
  }

  // 带排除名单抽签（已经抽过的不再抽）
  function drawWithExclude(studentList, excludeList, count) {
    const valid = studentList.filter(s => !excludeList.includes(s));
    return drawStudents(valid, count);
  }

  return {
    shuffle,
    drawStudents,
    drawWithExclude
  };
})();

if (typeof module !== "undefined") {
  module.exports = FairDraw;
}
