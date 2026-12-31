const LINES = {
  walkout: [
    { speaker: "Mike", text: "Here he comes. Dead quiet in his face, locked all the way in.", intensity: "calm" },
    { speaker: "Ray", text: "Look at those shoulders \u2014 loose, breathing through the nose. That guy trained hard for this camp.", intensity: "calm" },
    { speaker: "Mike", text: "Big walkout under the lights. You can feel the floorboards shaking from ringside.", intensity: "hype" },
    { speaker: "Ray", text: "Crowd is eating it up, man. Eight weeks of cutting weight all comes down to fifteen minutes right now.", intensity: "calm" }
  ],
  fightStart: [
    { speaker: "Mike", text: "Center of the cage, touch gloves \u2014 here we go!", intensity: "hype" },
    { speaker: "Ray", text: "Watch that lead foot battle early. Whoever owns the center owns the pace.", intensity: "calm" },
    { speaker: "Mike", text: "And we are underway. Don\u2019t blink in this weight class.", intensity: "hype" }
  ],
  jab: [
    { speaker: "Mike", text: "Snaps the jab right down the pipe.", intensity: "calm" },
    { speaker: "Ray", text: "Keep pumping that left hand. It\u2019s free money and it blinds the counter.", intensity: "calm" },
    { speaker: "Mike", text: "Quick touch up top to keep him honest.", intensity: "calm" },
    { speaker: "Ray", text: "Good pop on the stick. Backing him straight toward the fence.", intensity: "calm" },
    { speaker: "Mike", text: "Clean jab! Head snapped back just a hair.", intensity: "calm" }
  ],
  heavy: [
    { speaker: "Mike", text: "OH! Big right hand right on the button!", intensity: "hype" },
    { speaker: "Ray", text: "He dropped his guard for half a second and paid full price for it!", intensity: "hype" },
    { speaker: "Mike", text: "Loaded up and swung for the fences \u2014 THAT landed flush!", intensity: "hype" },
    { speaker: "Ray", text: "You hear that crack over the crowd?! Heavy, heavy leather right there.", intensity: "hype" },
    { speaker: "Mike", text: "Huge shot upstairs! That rattled his teeth.", intensity: "hype" }
  ],
  low: [
    { speaker: "Ray", text: "Chopping right at that lead calf. That adds up fast by round two.", intensity: "calm" },
    { speaker: "Mike", text: "Thudding leg kick! His base wobbled for a split second.", intensity: "calm" },
    { speaker: "Ray", text: "He didn\u2019t check it at all. One or two more and that stance is gone.", intensity: "calm" },
    { speaker: "Mike", text: "Whips the shin low \u2014 you can see the welt forming already.", intensity: "calm" }
  ],
  block: [
    { speaker: "Ray", text: "High guard did its job. Ate it right on the forearms.", intensity: "calm" },
    { speaker: "Mike", text: "Blocked cleanly \u2014 tight shell, zero panic.", intensity: "calm" },
    { speaker: "Ray", text: "Good defense, now throw something back before he resets!", intensity: "calm" }
  ],
  specialWrestle: [
    { speaker: "Mike", text: "Changes levels and shoots straight through the hips! HUGE takedown!", intensity: "hype" },
    { speaker: "Ray", text: " textbook timing \u2014 waited for the punch and drove him straight into the canvas!", intensity: "hype" },
    { speaker: "Mike", text: "Slam! You felt that thud up here at the desk!", intensity: "hype" }
  ],
  specialSub: [
    { speaker: "Mike", text: "Hooks are in, neck is trapped \u2014 that\u2019s deep!", intensity: "hype" },
    { speaker: "Ray", text: "Once he locks his hands together like that, you\u2019re fighting the clock!", intensity: "hype" },
    { speaker: "Mike", text: "Nasty transition! Trying to pry that chin loose right now!", intensity: "hype" }
  ],
  specialKick: [
    { speaker: "Mike", text: "WHIPPED that shin straight across the jawline!", intensity: "hype" },
    { speaker: "Ray", text: "Spinning fire with zero telegraph! That\u2019s highlight-reel speed.", intensity: "hype" },
    { speaker: "Mike", text: "OH! High kick slips right past the elbow!", intensity: "hype" }
  ],
  specialStrike: [
    { speaker: "Mike", text: "THREW THE HOUSE AT HIM! What a bomb!", intensity: "hype" },
    { speaker: "Ray", text: "He sat down on the hips and unloaded everything he had!", intensity: "hype" },
    { speaker: "Mike", text: "Right on the money! That kind of power ends nights early!", intensity: "hype" }
  ],
  rocked: [
    { speaker: "Mike", text: "HE\u2019S HURT! Legs went rubbery for a second!", intensity: "hype" },
    { speaker: "Ray", text: "Stay composed! Pick your shots, don\u2019t punch yourself out chasing the finish!", intensity: "hype" },
    { speaker: "Mike", text: "One clean shot might close the curtain right here!", intensity: "hype" }
  ],
  combo: [
    { speaker: "Mike", text: "Putting it together in bunches now!", intensity: "hype" },
    { speaker: "Ray", text: "Flowing like water \u2014 head movement, angles, and follow-up shots!", intensity: "hype" },
    { speaker: "Mike", text: "Back-to-back clean connections!", intensity: "hype" }
  ],
  roundEnd: [
    { speaker: "Mike", text: "Next round! Both corners barking adjustments.", intensity: "calm" },
    { speaker: "Ray", text: "Whoever recovers quicker on the stool takes control of this next frame.", intensity: "calm" }
  ],
  ko: [
    { speaker: "Mike", text: "IT\u2019S ALL OVER! Good night, lights out, call the ringside doc!", intensity: "ko" },
    { speaker: "Ray", text: "Oh my goodness. He didn\u2019t even see it coming \u2014 pure timing and cold nerves.", intensity: "ko" },
    { speaker: "Mike", text: "STOP THE FIGHT! What a finish! The whole building just exploded!", intensity: "ko" }
  ],
  subWin: [
    { speaker: "Mike", text: "TAP! TAP! He got the tap \u2014 game over!", intensity: "ko" },
    { speaker: "Ray", text: "Masterclass on the mat. Squeeze was tight and there was nowhere left to go.", intensity: "ko" }
  ],
  decision: [
    { speaker: "Mike", text: "We go to the judges\u2019 scorecards after a gritty three-round war.", intensity: "hype" },
    { speaker: "Ray", text: "Close moments both ways, hats off to both fighters for leaving it all in there.", intensity: "calm" }
  ]
};
export class MmaCommentary {
  lastEventTime = 0;
  lastText = "";
  voiceEnabled = false;
  speak(event, fighterName, force = false) {
    const now = performance.now();
    const minGap = event === "ko" || event === "subWin" || event === "decision" ? 0 : event === "fightStart" ? 400 : 2100;
    if (!force && now - this.lastEventTime < minGap) return null;
    const pool = LINES[event];
    if (!pool || pool.length === 0) return null;
    let chosen = pool[Math.floor(Math.random() * pool.length)];
    if (pool.length > 1 && chosen.text === this.lastText) {
      chosen = pool[(pool.indexOf(chosen) + 1) % pool.length];
    }
    this.lastEventTime = now;
    this.lastText = chosen.text;
    let text = chosen.text;
    if (fighterName && (event === "ko" || event === "subWin" || event === "walkout")) {
      const last = fighterName.split(" ").slice(-1)[0];
      if (event === "walkout") text = `${last} making the walk. ${chosen.text}`;
      if (event === "ko") text = `${chosen.text} ${fighterName} gets it done!`;
      if (event === "subWin") text = `${chosen.text} ${fighterName} takes it!`;
    }
    if (this.voiceEnabled && typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.rate = chosen.intensity === "ko" ? 1.18 : chosen.intensity === "hype" ? 1.08 : 1;
        u.pitch = chosen.speaker === "Mike" ? 1.02 : 0.88;
        u.volume = 0.72;
        window.speechSynthesis.speak(u);
      } catch {
      }
    }
    return { speaker: chosen.speaker, text, intensity: chosen.intensity };
  }
  stopVoice() {
    try {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    } catch {
    }
  }
}
