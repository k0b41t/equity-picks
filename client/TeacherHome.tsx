// client/TeacherHome.tsx — what a signed-in Orange USD teacher sees.
//
// Two screens, switched with the tabs in the header:
//   - Pick:    the picker (client/Picker.tsx), on the dark "stage"
//   - Classes: add and edit classes and students (client/ClassManager.tsx),
//              on light "paper"
// The chosen class and screen are remembered in this browser, so refreshing
// the page (or coming back tomorrow) opens right where the teacher left off.
import { ClassManager } from "./ClassManager";
import { Header } from "./Header";
import { Picker } from "./Picker";
import { useRemembered } from "./ui";

type Screen = "pick" | "classes";

export function TeacherHome() {
  const [classId, setClassId] = useRemembered("equity-picks:class", "");
  const [screen, setScreen] = useRemembered<Screen>("equity-picks:screen", "pick");

  const tabs = (
    <nav aria-label="Screens" class="ep-tabs">
      <ScreenButton label="Pick" current={screen === "pick"} onClick={() => setScreen("pick")} />
      <ScreenButton label="Classes" current={screen === "classes"} onClick={() => setScreen("classes")} />
    </nav>
  );

  // The outer box sets the mood: "ep-stage" (dark) or "ep-paper" (light).
  return (
    <div class={screen === "pick" ? "ep-screen ep-stage" : "ep-screen ep-paper"}>
      <Header nav={tabs} />
      {screen === "pick" ? (
        <Picker classId={classId} onClassChange={setClassId} onManageClasses={() => setScreen("classes")} />
      ) : (
        <ClassManager classId={classId} onClassChange={setClassId} />
      )}
    </div>
  );
}

// One tab. The current screen is filled in (not just a different color) and
// announced to screen readers with aria-current.
function ScreenButton(props: { label: string; current: boolean; onClick: () => void }) {
  return (
    <button type="button" aria-current={props.current ? "page" : undefined} onClick={props.onClick}>
      {props.label}
    </button>
  );
}
