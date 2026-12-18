// fair-draw.js 可复现公平随机点名
const FairDraw = (function () {
  async function sha256Hex(text) {
    if (typeof crypto !== "undefined" && crypto.subtle) {
      const data = new TextEncoder().encode(text);
      const hashBuf = await crypto.subtle.digest("SHA-256", data);
      return Array.from(new Uint8Array(hashBuf))
        .map(b => b.toString(16).padStart(2, "0"))
        .join("");
    }
    let h = 0;
    for (let i = 0; i < text.length; i++) {
      h = (h << 5) - h + text.charCodeAt(i);
      h |= 0;
    }
    return Math.abs(h).toString(16).padStart(64, "0");
  }

  /**
   * 可复现抽取
   * @param {string} classroomId
   * @param {string} date YYYY-MM-DD
   * @param {Array} studentList [{id,name}]
   * @param {number} takeNum
   */
  async function draw(classroomId, date, studentList, takeNum) {
    const withKey = [];
    for (const s of studentList) {
      const key = await sha256Hex(`${classroomId}:${date}:${s.id}`);
      withKey.push({ ...s, sortKey: key });
    }
    withKey.sort((a, b) => a.sortKey.localeCompare(b.sortKey));
    return withKey.slice(0, takeNum);
  }

  return { draw };
})();

if (typeof module !== "undefined") {
  module.exports = FairDraw;
}
