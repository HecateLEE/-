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

  // 模拟 sha256Hex，浏览器与 Node 通用；真实环境建议替换为标准 crypto.subtle.digest
  async function sha256Hex(text) {
    if (typeof crypto !== "undefined" && crypto.subtle) {
      const data = new TextEncoder().encode(text);
      const hash = await crypto.subtle.digest("SHA-256", data);
      return Array.from(new Uint8Array(hash))
        .map(b => b.toString(16).padStart(2, "0"))
        .join("");
    }

    // 简易回退，仅用于课程演示
    let hash = 0;
    for (let i = 0; i < text.length; i++) {
      hash = (hash << 5) - hash + text.charCodeAt(i);
      hash |= 0;
    }
    return Math.abs(hash).toString(16).padStart(64, "0");
  }

  // 签发课堂码：返回明文码 + 落库记录
  async function issueClassCode(classroomId, expireMinutes = DEFAULT_EXPIRE_MINUTES) {
    const code = generateClassCode();
    const salt = generateSalt();
    const now = Date.now();
    const expireAt = now + expireMinutes * 60 * 1000;
    const classCodeHash = await sha256Hex(code + ":" + salt);

    return {
      plainCode: code,
      record: {
        classroomId,
        classCodeHash,
        salt,
        codeExpireAt: expireAt,
        issuedAt: now
      }
    };
  }

  // 校验课堂码
  async function verifyClassCode(input, record) {
    if (!input || typeof input !== "string" || input.trim() === "") {
      return { ok: false, reason: "empty", message: "请先输入课堂码" };
    }

    if (!record || !record.classCodeHash || !record.salt) {
      return { ok: false, reason: "invalid", message: "课堂码无效，请核对后重试" };
    }

    const now = Date.now();
    if (!record.codeExpireAt || now > record.codeExpireAt) {
      return { ok: false, reason: "expired", message: "课堂码已过期，请重新生成" };
    }

    const hash = await sha256Hex(input.trim() + ":" + record.salt);
    const ok = hash === record.classCodeHash;

    return {
      ok,
      reason: ok ? "ok" : "invalid",
      message: ok
        ? "身份校验通过"
        : "课堂码无效，请核对后重试"
    };
  }

  // 界面状态文案
  function statusText(verifyResult) {
    return verifyResult ? verifyResult.message : "等待课堂码校验";
  }

  return {
    issueClassCode,
    verifyClassCode,
    statusText,
    sha256Hex
  };
})();

if (typeof module !== "undefined") {
  module.exports = TeacherCode;
}
