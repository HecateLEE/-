// teacher-code.js 教师一次性课堂码哈希校验模块
const TeacherCode = (function () {
  const CLASS_CODE_LENGTH = 6;
  const DEFAULT_EXPIRE_MINUTES = 30;

  // 生成 6 位数字课堂码
  function generateClassCode() {
    let code = "";
    for (let i = 0; i < CLASS_CODE_LENGTH; i++) {
      code += Math.floor(Math.random() * 10);
    }
    return code;
  }

  // 简单盐值生成
  function generateSalt() {
    const array = new Uint8Array(16);
    crypto.getRandomValues(array);
    return Array.from(array, byte => byte.toString(16).padStart(2, "0")).join("");
  }

  // sha256Hex，浏览器与 Node 通用
  async function sha256Hex(text) {
    const encoder = new TextEncoder();
    const data = encoder.encode(text);
    const hashBuffer = await crypto.subtle.digest("SHA-256", data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, "0")).join("");
  }

  // 生成带有效期的课堂凭证
  async function createClassToken(teacherId, className) {
    const code = generateClassCode();
    const salt = generateSalt();
    const expireAt = Date.now() + DEFAULT_EXPIRE_MINUTES * 60 * 1000;
    const raw = `${teacherId}|${className}|${code}|${salt}|${expireAt}`;
    const hash = await sha256Hex(raw);
    return {
      code,
      salt,
      expireAt,
      hash,
      teacherId,
      className
    };
  }

  // 校验凭证是否有效、未过期
  async function verifyToken(token) {
    if (!token || Date.now() > token.expireAt) return false;
    const raw = `${token.teacherId}|${token.className}|${token.code}|${token.salt}|${token.expireAt}`;
    const calcHash = await sha256Hex(raw);
    return calcHash === token.hash;
  }

  return {
    createClassToken,
    verifyToken,
    generateClassCode
  };
})();

if (typeof module !== "undefined") {
  module.exports = TeacherCode;
}
