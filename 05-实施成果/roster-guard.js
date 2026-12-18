// roster-guard.js 名单导入校验模块
const RosterGuard = (function () {
  const STUDENT_ID_RE = /^\d{8,12}$/;

  function validateRoster(rows) {
    const ok = [];
    const skipped = [];
    const seen = new Map();

    rows.forEach((row, idx) => {
      const lineNo = idx + 1;
      const { id, name, major } = row;

      if (!id || !STUDENT_ID_RE.test(id)) {
        skipped.push({
          line: lineNo,
          reason: `学号「${id}」格式非法（须 8–12 位数字）`,
          raw: row
        });
        return;
      }
      if (seen.has(id)) {
        skipped.push({
          line: lineNo,
          reason: `学号与第 ${seen.get(id)} 行重复，已跳过`,
          raw: row
        });
        return;
      }

      seen.set(id, lineNo);
      const majorMissing = !major || major.trim() === "";
      ok.push({
        id,
        name,
        major: majorMissing ? "未填写" : major.trim(),
        majorMissing
      });
    });

    const repeatCount = skipped.filter(s => s.reason.includes("重复")).length;
    const invalidCount = skipped.length - repeatCount;
    const majorFilledCount = ok.filter(item => item.majorMissing).length;

    const summary = {
      total: rows.length,
      success: ok.length,
      skipped: skipped.length,
      repeat: repeatCount,
      invalid: invalidCount,
      majorFilled: majorFilledCount
    };

    const summaryText =
      `共 ${summary.total} 行，成功 ${summary.success} 行，跳过 ${summary.skipped} 行` +
      `（重复 ${summary.repeat} / 非法 ${summary.invalid} / 专业缺失已补 ${summary.majorFilled}）`;

    return { ok, skipped, summary, summaryText };
  }

  return { validateRoster };
})();

if (typeof module !== "undefined") {
  module.exports = RosterGuard;
}
