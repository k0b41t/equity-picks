// client/TeacherHome.tsx — what a signed-in Orange USD teacher sees.
//
// The chosen class is remembered in this browser, so refreshing the page
// (or coming back tomorrow) opens the same class.
import { ClassManager } from "./ClassManager";
import { useRemembered } from "./ui";

export function TeacherHome() {
  const [classId, setClassId] = useRemembered("equity-picks:class", "");
  return <ClassManager classId={classId} onClassChange={setClassId} />;
}
