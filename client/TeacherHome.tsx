// client/TeacherHome.tsx — what a signed-in Orange USD teacher sees.
//
// Two screens, switched with the buttons at the top:
//   - Pick:    the picker (client/Picker.tsx)
//   - Classes: add and edit classes and students (client/ClassManager.tsx)
// The chosen class and screen are remembered in this browser, so refreshing
// the page (or coming back tomorrow) opens right where the teacher left off.
import { ClassManager } from "./ClassManager";
import { Picker } from "./Picker";
import { useRemembered } from "./ui";

type Screen = "pick" | "classes";

export function TeacherHome() {
  const [classId, setClassId] = useRemembered("equity-picks:class", "");
  const [screen, setScreen] = useRemembered<Screen>("equity-picks:screen", "pick");

  return (
    <div class="flex flex-col gap-6">
      <nav aria-label="Screens" class="flex gap-2 border-b-2 border-line">
        <ScreenButton label="Pick" current={screen === "pick"} onClick={() => setScreen("pick")} />
        <ScreenButton label="Classes" current={screen === "classes"} onClick={() => setScreen("classes")} />
      </nav>
      {screen === "pick" ? (
        <Picker classId={classId} onClassChange={setClassId} onManageClasses={() => setScreen("classes")} />
      ) : (
        <ClassManager classId={classId} onClassChange={setClassId} />
      )}
    </div>
  );
}

// A tab-like button. The current screen is underlined and bold (not just a
// different color) and announced with aria-current.
function ScreenButton(props: { label: string; current: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-current={props.current ? "page" : undefined}
      onClick={props.onClick}
      class={
        "-mb-0.5 border-b-4 px-5 py-2 text-xl focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-accent " +
        (props.current ? "border-accent font-bold text-ink" : "border-transparent text-ink-muted")
      }
    >
      {props.label}
    </button>
  );
}
