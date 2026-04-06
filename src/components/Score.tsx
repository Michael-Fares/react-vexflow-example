import { useEffect, useRef } from "react";
import VexFlow from "vexflow";

function Score({ scale }: { scale: Array<string> }) {

    let rendered = false; // set a flag to prevent re-rendering if aleady rendered

    /**
     * 
     * @param notes array of notes to be renered to the score, e.g ["C", "D", "Eb", "F", "G", "G#" ...]
     * @returns array the same notes but as objects we will pass to VexFlow in a convenient format for rendering.
     * Each object contains the keys:
     * - vfnote: indivates the note name and octave in the format vexflow expects 
     * - accidental: the accidental of the note, if any. We need to keep track separately because VexFlow renders accidents through a separate method
     * Hence, assuming we are rendering to the 4th octave, "Eb" above will become: { vfnote: "E/4" , accidental: b  }. "F" will become { vfnote: "F/4" , accidental: null  }
     */
    function formatNotesForVexflowScore(notes: Array<string>) {
        const vfnotes = notes.map((note, index) => {
			const isLastNote = !notes[index + 1];
            const octave = !isLastNote ? 4 : 5;
            /**
             * format the note string in the way Vexflow expects it:
             * 
             * as "<NOTE_NAME_WITHOUT_ACCIDENTAL>/ocatve_numer"
             * e.g 
             * D => D/4 
             * F# => F/4 . For notes like F# that include an accidental, 
             * we will keep track of the it spearately and return it as the "accidental" value below ****
             */
            const vfnote = `${note[0]}/${octave}`; 
            let accidental = null;
            // *** keep track of accidentals separately
            if (note.includes("b")) {
                accidental = "b";
            }
            if (note.includes("#")) {
                accidental = "#";
            }

            return {
                vfnote, 
                accidental,
            };
        });
        return vfnotes;
    }

    const formattedNotes = formatNotesForVexflowScore(scale);

    const vexFlowContainerRef = useRef<HTMLDivElement>(null);
    const handleNoteClick = (svg: SVGElement) => {
        const noteName = svg.getAttribute("data-note-name");
        console.log("you clicked the note", noteName);
    };

    useEffect(() => {
        // if our ref exists, and we have not already rendered the score
        // then render it using the VexFlow library via a useEffect
        if (vexFlowContainerRef.current !== null && !rendered) {
 
            VexFlow.loadFonts("Bravura", "Academico").then(() => {
                VexFlow.setFonts("Bravura", "Academico");
                const factory = new VexFlow.Factory({
                    renderer: {
                        elementId:
                            vexFlowContainerRef.current as unknown as string,
                        width: 330,
                        height: 110,
                    },
                });
                const system = factory.System({ width: 310 });

                // Create the notes for the score
                const notes = formattedNotes.map((note) => {
                    const { vfnote, accidental } = note;
                    if (accidental) {
						// if the note in our formatted vexflow notes array
						// contains an accidental
                        return factory
                            .StaveNote({
                                keys: [vfnote],
                                duration: "q",
                            })
							// then add also it using the .addModifier() method
                            .addModifier(
                                factory.Accidental({ type: accidental })
                            );
                    } else {
						// otherwise, add just the note
                        return factory.StaveNote({
                            keys: [vfnote],
                            duration: "q",
                        });
                    }
                });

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
				
				// use the .getSVGElement() method to get the underlying
				// svg element for each individual note on the staff
				// so we can add our own classnames, data attributes, click event listeners etc
			
                notes.forEach((note, index) => {
                    const svg = note.getSVGElement();
                    svg?.classList.add("vf-note");
                    svg?.setAttribute("data-note-name", `${scale[index]}`);

                    if (svg) {
                        // listen to whatever event you want here
						// in this example we will log out the name of the note
						// clicked to the console
                        svg.addEventListener(
                            "click",
                            () => handleNoteClick(svg),
                            false
                        );
                    }
                });
            });
            rendered = true; // Set rendered to true to prevent re-rendering
        }
        // useEffect Cleanup function to remove the SVG elements when the component unmounts
        // and remove click event liseners we attached to each note.
        return () => {
            if (vexFlowContainerRef.current) {
                vexFlowContainerRef.current
                    .querySelectorAll(".vf-note")
                    .forEach((note) => {
                        note.removeEventListener("click", () =>
                            handleNoteClick(note as SVGElement)
                        );
                    });
                    vexFlowContainerRef.current.innerHTML = "";
            }
        };
    }, [scale]);

    return <div ref={vexFlowContainerRef}></div>;
}
export default Score;
