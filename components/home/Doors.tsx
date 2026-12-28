import { doors, doorsHeading } from "@/content/home";
import { DoorChooser } from "./DoorChooser";
import { GlassDoor, Shutter } from "./DoorScenes";

export function Doors() {
  return (
    <section id="doors" data-section="doors" aria-labelledby="doors-heading" className="section">
      <div className="wrap">
        <h2 id="doors-heading" className="sr-only">
          {doorsHeading}
        </h2>
        <DoorChooser
          scenes={{
            local: <Shutter kolamText={doors.local.door} />,
            startup: <GlassDoor kolamText={doors.startup.door} />,
          }}
        />
      </div>
    </section>
  );
}
