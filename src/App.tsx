import ScoreBasic from "./components/ScoreBasic";
import Score from "./components/Score";

function App() {
    const CMajorScale = ["C", "D", "E", "F", "G", "A", "B", "C"];
    const CMinorScale = ["C", "D", "Eb", "F", "G", "A", "Bb", "C"];
    const CPentatonicScale = ["C", "Eb", "F", "G", "Bb", "C"];
    const CBluesScale = ["C", "Eb", "F", "F#", "G", "Bb", "C"];

    return (
        <div>
            <h1>React Vexflow Example</h1>

            <h1>Super Basic Score Example</h1>
            <ScoreBasic />

            <h4>Dynamic Score Component: C Major Scale</h4>
            <Score scale={CMajorScale} />

            <h4>Dynamic Score Component: C Minor Scale</h4>
            <Score scale={CMinorScale} />

            <h4>Dynamic Score Component: C Pentatonic Scale</h4>
            <Score scale={CPentatonicScale} />
            
            <h4>Dynamic Score Component: C Blues Scale</h4>
            <Score scale={CBluesScale} />
        </div>
    );
}

export default App;
