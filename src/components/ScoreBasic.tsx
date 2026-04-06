import { useEffect, useRef } from "react";
import VexFlow from "vexflow";

function ScoreBasic() {
    let rendered = false; // set a flag to prevent re-rendering if aleady rendered

    // set up a ref for the vexflow hook container
    const vexFlowContainerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        // if our ref exists, and we have not already rendered the ScoreBasic
        // then render it using the VexFlow library via a useEffect
        if (vexFlowContainerRef.current !== null && !rendered) {
            VexFlow.loadFonts("Bravura", "Academico").then(() => {
                VexFlow.setFonts("Bravura", "Academico");
                const factory = new VexFlow.Factory({
                    renderer: {
                        elementId:
                            // vanilla VexfFlow expects an id instead of a ref
                            // and so we've re-cast our ref as a string here via some Typescript trickery
                            vexFlowContainerRef.current as unknown as string,
                        width: 330,
                        height: 110,
                    },
                });
                const system = factory.System({ width: 310 });

                const notes = [
                    factory.StaveNote({
                        keys: ["A/4"],
                        duration: "q",
                    }),
                    factory
                        .StaveNote({
                            keys: ["B/4"],
                            duration: "q",
                        })
                        // then add also it using the .addModifier() method
                        .addModifier(factory.Accidental({ type: "b" })),
                ];

                const voice = factory.Voice();
                // allow any number of notes on the staff without needing to obey a time signature
                voice.setStrict(false);
                // we will now pass in the notes
                voice.addTickables(notes);
                // set up the stave
                system
                    .addStave({
                        voices: [voice],
                    })
                    .addClef("treble")
                    .addTimeSignature("4/4");
                // draw the notes
                factory.draw();
            });
            rendered = true; // Set rendered to true to prevent re-rendering
        }
        // useEffect Cleanup function to remove the all VexFlow SVG elements from out eternal ref container when the component unmounts
        return () => {
            if (vexFlowContainerRef.current) {
                vexFlowContainerRef.current.innerHTML = "";
            }
        };
    }, []);

    return (
        // container the vexflow score will render into
        <div ref={vexFlowContainerRef}></div>
    );
}
export default ScoreBasic;
