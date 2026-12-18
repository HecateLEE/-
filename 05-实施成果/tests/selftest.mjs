import TeacherCode from "../teacher-code.js";
import FairDraw from "../fair-draw.js";

async function runTest() {
  console.log("===== TeacherCode 测试 =====");
  const token = await TeacherCode.createClassToken("T001", "信管系统分析课");
  console.log("生成课堂码：", token.code);
  const ok = await TeacherCode.verifyToken(token);
  console.log("凭证校验结果：", ok);

  console.log("\n===== FairDraw 抽签测试 =====");
  const students = ["S01", "S02", "S03", "S04", "S05"];
  const picked = FairDraw.drawStudents(students, 2);
  console.log("抽到学生：", picked);

  console.log("\n全部测试执行完毕");
}

runTest().catch(e => console.error("测试异常：", e));
