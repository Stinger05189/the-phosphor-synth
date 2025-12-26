# Design Document: The Phosphor Synth

**Version:** 1.0

**Platform:** Web / Browser-based

**Core Concept:** A high-fidelity, diegetic simulation of vintage analogue laboratory equipment used for sound synthesis.

---

## 1. Product Vision & Philosophy

The **Phosphor Synth** is not just a tool; it is a simulation of an experience. It treats the user not as a "producer" but as a "lab technician." The application removes standard web UI elements (dropdowns, standard buttons, modal windows) in favor of a fully tactile, skeuomorphic interface resembling a 1970s rack-mounted oscilloscope and synthesizer unit.

**Key Design Pillars:**

* **Tactility:** Every element must feel heavy, mechanical, and physical.
* **Visual honesty:** Audio is seen as well as heard. The screen visualization is the primary feedback loop.
* **Imperfection:** The UI simulates the "drift," "warmth," and slight instability of analogue gear.

---

## 2. Visual Identity & Aesthetic

### 2.1. The "Hardware" Container

The browser window is treated as the physical chassis of the device.

* **Materials:** Brushed aluminum, battered steel, and bakelite plastic.
* **Lighting:** The interface is "lit" from within. Controls cast subtle shadows based on a simulated overhead light source.
* **Texture:** Subtle scratches, dust motes on the glass, and fingerprints on the metal add realism.

### 2.2. The CRT Display (The "Eye")

The centerpiece is a cathode-ray tube (CRT) screen.

* **Primary Color:** P3 Phosphor Green (`#39FF14`) for the active signal.
* **Grid Color:** Faded Amber or Dim Green (`opacity: 0.3`) for the measurement graticule.
* **Background:** Deep Void Black (`#050505`) with a vignette effect (darker corners).
* **Screen Effects:**
* **Bloom:** Bright lines bleed light into neighboring pixels.
* **Scanlines:** Subtle horizontal banding across the display.
* **Curvature:** The image distorts slightly at the edges to mimic convex glass.
* **Persistence:** Fast-moving objects leave a faint trail (ghosting).



### 2.3. Typography

* **Labels:** Etched directly into the metal paneling using geometric sans-serif fonts (e.g., DIN, Futura).
* **Digital Readouts:** 7-segment LED displays (Red) or VCR-style OSD fonts (Green) for numerical values.

---

## 3. Interface Layout & Navigation

The layout is single-screen (non-scrolling) to maintain immersion. It is divided into three zones.

### Zone A: The Scope (Top Center)

The visual feedback monitor. It occupies the most screen real estate.

* **State:** Always active. Even when no sound is playing, a faint "noise floor" line jitters at the center.
* **Graticule:** A 10x8 grid overlay for measuring amplitude (Y-axis) and time (X-axis).

### Zone B: The Control Rack (Surrounding/Below Scope)

Where the synthesis happens.

* **Left Panel:** Source Generation (Oscillators).
* **Center Panel:** Shaping (Filters & Envelopes).
* **Right Panel:** Effects & Output (Delay, Master Vol, Tape Deck).

### Zone C: The Input Deck (Bottom)

A "Virtual Keyboard" strip attached to the bottom of the unit.

* **Keys:** Plastic, ivory-colored keys that depress visually when clicked or when keyboard shortcuts are used.

---

## 4. Functional Modules & UX

### 4.1. Oscillator Module (V.C.O.)

The source of the sound.

* **Waveform Selector:** A heavy rotary switch with 4 distinct "clunk" positions.
* *Icons:* ~ (Sine), ⎍ (Square), Λ (Tri), N (Saw).
* *Visual:* The Scope instantly changes the shape of the green line to match.


* **Tuning Knobs:**
* **Coarse:** Large knob, semi-tones.
* **Fine:** Small knob, cents.
* *Visual:* Changing pitch compresses or expands the wave horizontally on the Scope.



### 4.2. Filter Module (V.C.F.)

The sculptor of the sound.

* **Cutoff Frequency (The "Big Knob"):** The largest control on the interface.
* *Interaction:* As the user rotates counter-clockwise (closing the filter), the waveform on the Scope rounds off. Sharp edges become smooth curves.
* *Ghost Overlay:* A dotted horizontal line appears on the Scope while touching this knob, indicating the "ceiling" of frequencies being allowed through.


* **Resonance (Peak):** A smaller knob.
* *Visual:* High resonance causes the waveform to spike or ripple at the peaks on the Scope.



### 4.3. Envelope Generators (A.D.S.R.)

Controls how the sound evolves over time (plucked vs. bowed).

* **UI Style:** A bank of 4 vertical sliders (Faders) labeled **A**ttack, **D**ecay, **S**ustain, **R**elease.
* **Visual Feedback:** A small sub-display (LED graph) shows the shape of the volume curve changing in real-time as sliders move.

### 4.4. Effects: BBD Delay (The "Echo")

* **Controls:** Time, Feedback (Regen), Mix.
* **Scope Visualization:**
* **Phosphor Persistence:** The delay is visualized using "ghost trails." The main signal is bright green; the echoes are dimmer and fuzzier, fading into the black background, creating a 3D tunnel effect.



### 4.5. The Utility Belt

* **The "TEST" Button:** A momentary push-button. Holding it down bypasses all Filters and Effects, allowing the user to compare the processed sound against the raw oscillator.
* **The "Drift" Switch:** A toggle labeled "VINTAGE." When ON, it introduces slight random fluctuations to the pitch and filter, mimicking unstable old circuits.

---

## 5. The "Tape Deck" (Save & Export)

Instead of a "Download" button, the app features a cassette tape interface on the right panel.

### The Process:

1. **Idle State:** A cassette tape is visible in the window, motionless. A mechanical counter reads `000`.
2. **Record:** User presses the physical **REC** button (Red LED lights up).
* *UX:* The tape reels begin to spin. The counter ticks up. The audio output is now being captured to a buffer.


3. **Stop:** User presses **STOP**. The reels halt with a squeak.
4. **Export:** User presses **EJECT**.
* *UX:* The "cassette door" animation opens. The browser triggers the file download (`.wav` or `.mp3`). The file is named `PHOSPHOR_TAPE_[DATE].wav`.



---

## 6. Interaction Design (Input & Behavior)

### 6.1. Mouse/Touch Behavior

* **Knobs:** Click and drag vertically. (Up = Turn Right/Increase; Down = Turn Left/Decrease). The knob graphic rotates to match.
* **Switches:** Single click to toggle. The animation frames must "snap" instantly to convey spring tension.
* **Sliders:** Drag along the track.

### 6.2. Audio-Visual Sync

Latency is the enemy of immersion. The movement of the green trace on the Scope must appear effectively instantaneous (60fps) to the audio output.

* **Lissajous Mode:** A special toggle switches the scope from "Time View" to "X-Y View," creating complex, knot-like geometrical shapes when two frequencies interact.

### 6.3. User Onboarding (The "Sticky Notes")

To avoid breaking the immersion with pop-ups:

* **Method:** A "Help" toggle places yellow, handwritten "sticky notes" over the interface elements.
* **Content:** e.g., A note over the Filter knob reads: *"Turn left to mute high buzzing sounds."*

---

## 7. Sound Design (UI Audio)

The application generates sound *outside* of the musical output. These are the sounds of the machine itself.

* **Power On:** A loud "Thunk" followed by a rising high-pitched capacitor whine (mosquito tone) that fades as the screen brightens.
* **Switches:** Heavy, mechanical clicks recorded from real hardware.
* **Idle Hum:** A barely audible 60Hz electrical hum (removable via settings) to subconsciously ground the user in the environment.